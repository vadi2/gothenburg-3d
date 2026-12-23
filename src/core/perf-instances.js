// Moving or constantly refilled InstancedMeshes (trams, street furniture, people, ...) cannot be culled as a whole,
// so three.js would draw every instance in every pass. Each such mesh is hidden and drawn through three compact
// copies instead: one with the instances in view, and one per shadow cascade with those that can cast into it.
// The feature keeps writing to its own mesh; matrices, colours and per-instance attributes are copied every frame.
import * as THREE from 'three';

/** Render layer of objects that exist only to cast shadows. */
export const SHADOW_LAYER = 1;
const MIN_TRIS = 1500; // not worth it below this many triangles at full capacity

const sphere = new THREE.Sphere(), pv = new THREE.Matrix4(), viewFrustum = new THREE.Frustum(), world = new THREE.Matrix4();

/** Width that decides if an instance is worth drawing: thin poles count for less than bulky things. */
export function apparentSize(geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  const [, mid, max] = geometry.boundingBox.getSize(new THREE.Vector3()).toArray().sort((a, b) => a - b);
  return Math.sqrt(mid * max);
}

/** Names of the attributes that hold one value per instance. */
const instanced = (g) => Object.keys(g.attributes).filter((k) => g.attributes[k].isInstancedBufferAttribute);

/** Same vertices, but room for its own per-instance values. */
function ownInstances(g, names, capacity) {
  const own = new THREE.BufferGeometry();
  for (const k in g.attributes) {
    const a = g.attributes[k];
    own.setAttribute(k, !names.includes(k) ? a
      : new THREE.InstancedBufferAttribute(new a.array.constructor(capacity * a.itemSize), a.itemSize, a.normalized).setUsage(THREE.DynamicDrawUsage));
  }
  own.setIndex(g.index);
  own.groups = g.groups;
  own.boundingSphere = g.boundingSphere;
  own.boundingBox = g.boundingBox;
  return own;
}

export function canCompact(mesh) {
  const g = mesh.geometry;
  if (!mesh.isInstancedMesh || mesh.morphTexture || (mesh.frustumCulled && mesh.instanceMatrix.usage === THREE.StaticDrawUsage)) return false;
  // Per-instance attributes may place instances by shader, unless the matrices are refilled all the time as well.
  if (instanced(g).length && (mesh.instanceMatrix.usage === THREE.StaticDrawUsage || mesh.geometry.isInstancedBufferGeometry)) return false;
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  if (mats.some((m) => /gl_InstanceID/.test((m.vertexShader || '') + String(m.onBeforeCompile)))) return false;
  return ((g.index ?? g.attributes.position).count / 3) * mesh.instanceMatrix.count >= MIN_TRIS;
}

/**
 * pixels: skip instances that would look smaller than this many pixels; px: pixels per metre at 1 m distance.
 * Returns {view(camera), cascade(i, frustum), restore()}.
 */
export function compactInstances(mesh, mirror, { pixels, px }) {
  const g = mesh.geometry, matrix = mesh.instanceMatrix, capacity = matrix.count, mask = mesh.layers.mask;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const names = instanced(g), attributes = names.map((k) => g.attributes[k]);
  // A shader that reads per-instance values may swing parts (legs, wheels) a little outside the resting shape.
  const reach = (g.boundingSphere.center.length() + g.boundingSphere.radius) * (names.length ? 1.15 : 1), size = apparentSize(g);

  const copy = (shadow) => {
    const m = new THREE.InstancedMesh(names.length ? ownInstances(g, names, capacity) : g, mesh.material, capacity);
    mirror(m, mesh);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.count = 0;
    m.userData.noTile = true;
    if (shadow) { m.layers.set(SHADOW_LAYER); m.frustumCulled = true; } // culled by CascadeFrustum
    else { m.layers.mask = mask; Object.defineProperty(m, 'castShadow', { value: false }); }
    mesh.add(m);
    return m;
  };
  const inView = copy(false), casters = [copy(true), copy(true)];
  casters.forEach((m, i) => { m.userData.cascade = i; });
  mesh.layers.mask = 0; // hides only the original; children are still visited

  function fill(out, frustum, eye, minSize) {
    const src = matrix.array, dst = out.instanceMatrix.array, col = mesh.instanceColor;
    if (col && !out.instanceColor) {
      out.instanceColor = new THREE.InstancedBufferAttribute(new col.array.constructor(capacity * col.itemSize), col.itemSize, col.normalized);
      out.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    const pairs = names.map((k, j) => [attributes[j], out.geometry.attributes[k]]);
    if (col) pairs.push([col, out.instanceColor]);
    let n = 0;
    for (let i = 0, o = 0; i < mesh.count; i++, o += 16) {
      const s = Math.sqrt(Math.max(
        src[o] ** 2 + src[o + 1] ** 2 + src[o + 2] ** 2, src[o + 4] ** 2 + src[o + 5] ** 2 + src[o + 6] ** 2,
        src[o + 8] ** 2 + src[o + 9] ** 2 + src[o + 10] ** 2));
      if (!(s > 0) || size * s < minSize) continue;
      sphere.center.set(src[o + 12], src[o + 13], src[o + 14]).applyMatrix4(world);
      sphere.radius = reach * s;
      if (eye && sphere.center.distanceTo(eye) - sphere.radius > (size * s * px) / pixels) continue;
      if (!frustum.intersectsSphere(sphere)) continue;
      for (let k = 0; k < 16; k++) dst[16 * n + k] = src[o + k];
      for (const [from, to] of pairs) for (let k = 0, c = from.itemSize; k < c; k++) to.array[c * n + k] = from.array[c * i + k];
      n++;
    }
    out.count = n;
    out.visible = n > 0;
    if (n) for (const a of [out.instanceMatrix, ...pairs.map((q) => q[1])]) {
      a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true;
    }
  }

  return {
    mesh,
    same: () => mesh.geometry === g && mesh.instanceMatrix === matrix && names.every((k, j) => g.attributes[k] === attributes[j]),
    view(camera) {
      if (mesh.userData.shadowOnly) { inView.visible = false; return; } // something else stands in for it in the picture
      viewFrustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      world.copy(mesh.matrixWorld);
      fill(inView, viewFrustum, camera.position, 0);
    },
    /** frustum.minSize: smallest instance worth drawing into this cascade, m. */
    cascade(i, frustum) {
      if (!mesh.castShadow) { casters[i].visible = false; return; }
      world.copy(mesh.matrixWorld);
      fill(casters[i], frustum, null, frustum.minSize);
    },
    restore() { mesh.remove(inView, ...casters); mesh.layers.mask = mask; for (const m of [inView, ...casters]) m.dispose(); },
  };
}
