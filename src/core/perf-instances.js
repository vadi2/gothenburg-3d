// Moving or constantly refilled InstancedMeshes (trams, street furniture, people, ...) cannot be culled as a whole,
// so three.js would draw every instance in every pass. Each such mesh is hidden and drawn through three compact
// copies instead: one with the instances in view, and one per shadow cascade with those that can cast into it.
// The feature keeps writing to its own mesh; matrices, colours and per-instance attributes are copied every frame.
// `userData.elastic = true`: it may give its mesh larger or smaller arrays for these at any time.
import * as THREE from 'three';

/** Render layer of objects that exist only to cast shadows. */
export const SHADOW_LAYER = 1;
/** The same for traffic (`userData.moves`), whose shadows are drawn in every frame from the air as well: sun-shadow.js. */
export const MOVING_LAYER = 3; // 2 is for sheets that only the grass sees
const MIN_TRIS = 1500; // not worth it below this many triangles at full capacity
const ROOM = 1024;     // instances a copy has room for at first. Of 350,000 trees a few thousand are in view: room for all, three times over, was 150 MB

const sphere = new THREE.Sphere(), pv = new THREE.Matrix4(), viewFrustum = new THREE.Frustum(), world = new THREE.Matrix4();

/** Width that decides if an instance is worth drawing: thin poles count for less than bulky things. */
export function apparentSize(geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  // Asked for every instanced object in every frame, so nothing is made here.
  const { min, max } = geometry.boundingBox;
  if (max.x < min.x || max.y < min.y || max.z < min.z) return 0;
  const a = max.x - min.x, b = max.y - min.y, c = max.z - min.z, small = Math.min(a, b), large = Math.max(a, b);
  return Math.sqrt(Math.max(small, Math.min(large, c)) * Math.max(large, c));
}

/** Names of the attributes that hold one value per instance. */
const instanced = (g) => Object.keys(g.attributes).filter((k) => g.attributes[k].isInstancedBufferAttribute);

/** An empty attribute like `a`, with room for `n` instances, to be refilled all the time. */
const roomFor = (a, n) => new THREE.InstancedBufferAttribute(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized).setUsage(THREE.DynamicDrawUsage);

/** Same vertices, but room for its own per-instance values. */
function ownInstances(g, names, capacity) {
  const own = new THREE.BufferGeometry();
  for (const k in g.attributes) {
    const a = g.attributes[k];
    own.setAttribute(k, names.includes(k) ? roomFor(a, capacity) : a);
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
  return mesh.userData.moves || ((g.index ?? g.attributes.position).count / 3) * mesh.instanceMatrix.count >= MIN_TRIS;
}

/**
 * pixels: skip instances that would look smaller than this many pixels; px: pixels per metre at 1 m distance.
 * Returns {view(camera), cascade(i, frustum), restore()}.
 */
export function compactInstances(mesh, mirror, { pixels, px }) {
  const g = mesh.geometry, matrix = mesh.instanceMatrix, { elastic } = mesh.userData, mask = mesh.layers.mask, layer = mesh.userData.moves ? MOVING_LAYER : SHADOW_LAYER;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const names = instanced(g), all = Object.entries(g.attributes).filter(([k]) => !elastic || !names.includes(k));
  // A shader that reads per-instance values may swing parts (legs, wheels) a little outside the resting shape.
  const reach = (g.boundingSphere.center.length() + g.boundingSphere.radius) * (names.length ? 1.15 : 1), size = apparentSize(g);

  const first = Math.min(ROOM, matrix.count);
  const copy = (shadow) => {
    const m = new THREE.InstancedMesh(names.length ? ownInstances(g, names, first) : g, mesh.material, first);
    mirror(m, mesh);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.count = 0;
    m.userData.noTile = true;
    if (shadow) { m.layers.set(layer); m.frustumCulled = true; } // culled by CascadeFrustum
    else { m.layers.mask = mask; Object.defineProperty(m, 'castShadow', { value: false }); }
    mesh.add(m);
    return m;
  };
  const inView = copy(false), casters = [copy(true), copy(true)];
  casters.forEach((m, i) => { m.userData.cascade = i; });
  mesh.layers.mask = 0; // hides only the original; children are still visited

  const copied = new Map(); // copy -> [from, to] of each value per instance that goes with its matrix
  function pairsOf(out) {
    const col = mesh.instanceColor;
    if (col && !out.instanceColor) out.instanceColor = roomFor(col, out.instanceMatrix.count);
    const pairs = names.map((k) => [g.attributes[k], out.geometry.attributes[k]]);
    if (col) pairs.push([col, out.instanceColor]);
    copied.set(out, { col, pairs, of: mesh.instanceMatrix });
    return pairs;
  }
  /** Room for twice as many, with what is in it already. */
  function grow(out) {
    const room = Math.min(mesh.instanceMatrix.count, 2 * out.instanceMatrix.count), larger = (a) => { const b = roomFor(a, room); b.array.set(a.array); return b; };
    out.dispose(); // the old matrices and colours on the graphics card; the browser clears away the few others
    out.instanceMatrix = larger(out.instanceMatrix);
    if (out.instanceColor) out.instanceColor = larger(out.instanceColor);
    for (const k of names) out.geometry.setAttribute(k, larger(out.geometry.attributes[k]));
    return pairsOf(out);
  }
  // Now, not when first filled: the program that is prepared for a copy depends on whether it has colours.
  for (const m of [inView, ...casters]) pairsOf(m);
  const sent = (a, n) => {
    const r = a.updateRanges;
    if (r.length === 1) { r[0].start = 0; r[0].count = n * a.itemSize; } else { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); }
    a.needsUpdate = true;
  };

  function fill(out, frustum, eye, minSize) {
    const src = mesh.instanceMatrix.array, known = copied.get(out);
    let dst = out.instanceMatrix.array, pairs = known && known.col === mesh.instanceColor && known.of === mesh.instanceMatrix ? known.pairs : pairsOf(out);
    // Tens of thousands of instances a frame: plain numbers, or every one of them leaves garbage behind.
    const m = world.elements, { center } = sphere, ex = eye ? eye.x : 0, ey = eye ? eye.y : 0, ez = eye ? eye.z : 0;
    let n = 0;
    for (let i = 0, o = 0; i < mesh.count; i++, o += 16) {
      const s = Math.sqrt(Math.max(
        src[o] ** 2 + src[o + 1] ** 2 + src[o + 2] ** 2, src[o + 4] ** 2 + src[o + 5] ** 2 + src[o + 6] ** 2,
        src[o + 8] ** 2 + src[o + 9] ** 2 + src[o + 10] ** 2));
      if (!(s > 0) || size * s < minSize) continue;
      const u = src[o + 12], v = src[o + 13], w = src[o + 14];
      const x = m[0] * u + m[4] * v + m[8] * w + m[12], y = m[1] * u + m[5] * v + m[9] * w + m[13], z = m[2] * u + m[6] * v + m[10] * w + m[14];
      if (eye && Math.sqrt((x - ex) * (x - ex) + (y - ey) * (y - ey) + (z - ez) * (z - ez)) - reach * s > (size * s * px) / pixels) continue;
      center.x = x; center.y = y; center.z = z;
      sphere.radius = reach * s;
      if (!frustum.intersectsSphere(sphere)) continue;
      if (16 * n === dst.length) { pairs = grow(out); dst = out.instanceMatrix.array; }
      for (let k = 0; k < 16; k++) dst[16 * n + k] = src[o + k];
      for (let j = 0; j < pairs.length; j++) {
        const from = pairs[j][0], a = from.array, b = pairs[j][1].array, c = from.itemSize;
        for (let k = 0; k < c; k++) b[c * n + k] = a[c * i + k];
      }
      n++;
    }
    out.count = n;
    out.visible = n > 0;
    if (!n) return;
    sent(out.instanceMatrix, n);
    for (let j = 0; j < pairs.length; j++) sent(pairs[j][1], n);
  }

  return {
    mesh,
    same: () => mesh.geometry === g && (elastic || mesh.instanceMatrix === matrix) && all.every(([k, a]) => g.attributes[k] === a),
    view(camera) {
      if (mesh.userData.shadowOnly) { inView.visible = false; return; } // something else stands in for it in the picture
      viewFrustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      world.copy(mesh.matrixWorld);
      fill(inView, viewFrustum, camera.position, 0);
    },
    /** frustum.minSize: smallest instance worth drawing into this cascade, m; layers: mask of those drawn now. */
    cascade(i, frustum, layers) {
      if (!(layers & (1 << layer))) return;
      if (!mesh.castShadow) { casters[i].visible = false; return; }
      world.copy(mesh.matrixWorld);
      fill(casters[i], frustum, null, frustum.minSize);
    },
    restore() { mesh.remove(inView, ...casters); mesh.layers.mask = mask; for (const m of [inView, ...casters]) m.dispose(); },
  };
}
