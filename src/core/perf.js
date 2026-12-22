// Frame-rate work that needs no cooperation from features. Runs once after every feature has built its meshes:
//  1. City-wide merged meshes (roads, land use, ...) and static InstancedMeshes (lamps, trees, ...) are split
//     into square tiles, so three.js can frustum-cull them in both the main and the shadow pass.
//  2. Tiles that are lost in the fog, or whose instances would only be a few pixels big, are skipped.
//  3. Sun shadows are drawn in two cascades that move in whole texels (sun-shadow.js).
//  4. On high-DPI screens the pixel ratio drops (never below 1) while the frame rate is poor.
// Feature code keeps its own mesh: tiles are children of it that read its material and shadow flags live.
// If a feature later rewrites instance matrices/colours/count or swaps the geometry, the mesh is un-tiled.
//
// Opt out per mesh with `mesh.userData.noTile = true`. InstancedMeshes using DynamicDrawUsage, per-instance
// geometry attributes, or `frustumCulled = false` are left alone, as they may be moved by a shader.
// `?perf=off` disables everything, for A/B measurements.
import * as THREE from 'three';
import { installSunShadow } from './sun-shadow.js';

const TILE = 250;            // m
const MIN_VERTS = 15000, MIN_INSTANCES = 400;
const MIN_SPREAD = 400;      // m; smaller meshes are culled well enough as a whole
const MIN_PIXELS = 3;        // skip instances smaller than this (measured at 720 px height, 60° fov)
const PX = 720 / (2 * Math.tan(Math.PI / 6));

export function optimiseScene(ctx) {
  const stats = { tiledMeshes: 0, tiles: 0, untiled: 0 };
  ctx.stats.perf = stats;
  if (new URLSearchParams(location.search).get('perf') === 'off') return;
  const { scene, camera, renderer } = ctx;
  scene.updateMatrixWorld(true);
  installSunShadow(ctx);

  const tiled = [];  // {mesh, tiles, mask, same()}
  const culled = []; // {object, sphere, maxDist, mask}
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.userData.noTile) meshes.push(o); });
  for (const mesh of meshes) {
    const entry = mesh.isInstancedMesh ? tileInstances(mesh) : tileGeometry(mesh);
    if (entry) {
      entry.mask = mesh.layers.mask;
      mesh.layers.mask = 0; // hides only the original; children are still visited
      for (const t of entry.tiles) {
        t.object.layers.mask = entry.mask;
        mirror(t.object, mesh);
        mesh.add(t.object);
        culled.push({ ...t, mask: entry.mask });
      }
      tiled.push(entry);
      stats.tiledMeshes++; stats.tiles += entry.tiles.length;
    } else if (!mesh.isInstancedMesh && mesh.frustumCulled && usesFog(mesh)) {
      // Already-tiled things such as building blocks: only the fog distance applies.
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      const sphere = mesh.geometry.boundingSphere;
      if (sphere && sphere.radius > 50 && sphere.radius < 1000) culled.push({ object: mesh, sphere, maxDist: Infinity, mask: mesh.layers.mask });
    }
  }

  const centre = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0);
  let lastFog = -1;
  const cull = () => {
    const fog = fogLimit(scene.fog);
    if (fog === lastFog && camera.position.distanceToSquared(last) < 25) return;
    last.copy(camera.position); lastFog = fog;
    for (const c of culled) {
      centre.copy(c.sphere.center).applyMatrix4(c.object.matrixWorld);
      // 10 m margin: this only re-runs after the camera has moved 5 m.
      const d = centre.distanceTo(camera.position) - c.sphere.radius * c.object.matrixWorld.getMaxScaleOnAxis() - 10;
      c.object.layers.mask = d < Math.min(c.maxDist, fog) ? c.mask : 0;
    }
  };
  const untile = (i) => {
    const e = tiled[i], own = new Set(e.tiles.map((t) => t.object));
    e.mesh.remove(...own);
    e.mesh.layers.mask = e.mask;
    for (let k = culled.length - 1; k >= 0; k--) if (own.has(culled[k].object)) culled.splice(k, 1);
    tiled.splice(i, 1);
    stats.untiled++;
  };

  const adapt = adaptivePixelRatio(renderer);
  ctx.onUpdate(() => {
    for (let i = tiled.length - 1; i >= 0; i--) if (!tiled[i].same()) untile(i);
    nearPlane(ctx);
    cull();
    adapt();
  });
}

/** Nothing is close to the camera high up. A farther near plane stops water, ground and roads flickering through each other. */
function nearPlane({ camera, heightAt }) {
  const near = Math.max(0.3, (camera.position.y - heightAt(camera.position.x, camera.position.z)) * 0.02);
  if (Math.abs(near - camera.near) < 0.1 * camera.near && near !== 0.3 || near === camera.near) return;
  camera.near = near;
  camera.updateProjectionMatrix();
}

const materials = (mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);
const usesFog = (mesh) => materials(mesh).every((m) => m?.fog);

/** Distance beyond which everything has the flat fog colour. */
function fogLimit(fog) {
  if (fog?.isFog) return fog.far;
  if (fog?.isFogExp2 && fog.density > 0) return Math.sqrt(-Math.log(0.01)) / fog.density;
  return Infinity;
}

/** Tiles follow whatever a feature does to the original mesh's look. */
function mirror(tile, mesh) {
  for (const k of ['material', 'castShadow', 'receiveShadow', 'renderOrder', 'customDepthMaterial', 'onBeforeRender', 'onAfterRender'])
    Object.defineProperty(tile, k, { get: () => mesh[k], configurable: true });
  tile.matrixAutoUpdate = false;
}

/** Bucket n items by tile key. Returns arrays of item numbers. */
function bucket(n, xOf, zOf) {
  const map = new Map();
  for (let i = 0; i < n; i++) {
    const key = Math.floor(xOf(i) / TILE) * 100003 + Math.floor(zOf(i) / TILE);
    let b = map.get(key);
    if (!b) map.set(key, (b = []));
    b.push(i);
  }
  return map.values();
}

/** Each tile shares the original vertex buffers and has its own small index. */
function tileGeometry(mesh) {
  const g = mesh.geometry, pos = g.attributes.position;
  if (!pos?.isBufferAttribute || pos.isInterleavedBufferAttribute || pos.count < MIN_VERTS) return null;
  if (!mesh.frustumCulled || Array.isArray(mesh.material) || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return null;
  if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return null;
  if (!g.boundingSphere) g.computeBoundingSphere();
  if (!(g.boundingSphere.radius > MIN_SPREAD)) return null;

  const p = pos.array, stride = pos.itemSize, idx = g.index?.array;
  const at = idx ? (i) => idx[i] : (i) => i;
  const tris = Math.floor((idx ? idx.length : pos.count) / 3);
  const tiles = [];
  for (const list of bucket(tris, (t) => p[at(3 * t) * stride], (t) => p[at(3 * t) * stride + 2])) {
    const index = new Uint32Array(list.length * 3);
    const box = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0, k = 0; i < list.length; i++) for (let c = 0; c < 3; c++) {
      const vi = at(3 * list[i] + c);
      index[k++] = vi;
      box.expandByPoint(v.fromArray(p, vi * stride));
    }
    const tg = new THREE.BufferGeometry();
    for (const name in g.attributes) tg.setAttribute(name, g.attributes[name]);
    tg.setIndex(new THREE.BufferAttribute(index, 1));
    tg.boundingBox = box;
    tg.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    tiles.push({ object: new THREE.Mesh(tg, mesh.material), sphere: tg.boundingSphere, maxDist: Infinity });
  }
  if (!usesFog(mesh)) return null;
  return { mesh, tiles, same: () => mesh.geometry === g };
}

function tileInstances(mesh) {
  const g = mesh.geometry, im = mesh.instanceMatrix, ic = mesh.instanceColor, n = mesh.count;
  if (n < MIN_INSTANCES || !mesh.frustumCulled || mesh.morphTexture || !usesFog(mesh)) return null;
  if (im.usage !== THREE.StaticDrawUsage || (ic && ic.usage !== THREE.StaticDrawUsage)) return null;
  if (Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute)) return null;
  if (materials(mesh).some((m) => /gl_InstanceID/.test(m.vertexShader || '') || /gl_InstanceID/.test(String(m.onBeforeCompile)))) return null;
  mesh.computeBoundingSphere();
  if (!(mesh.boundingSphere.radius > MIN_SPREAD)) return null;

  if (!g.boundingSphere) g.computeBoundingSphere();
  if (!g.boundingBox) g.computeBoundingBox();
  // Apparent size: geometric mean of the two largest sides, so thin poles count for less than trees.
  const [, mid, max] = g.boundingBox.getSize(new THREE.Vector3()).toArray().sort((a, b) => a - b);
  const reach = g.boundingSphere.center.length() + g.boundingSphere.radius;

  const m = im.array, tiles = [], v = new THREE.Vector3(), mat = new THREE.Matrix4();
  for (const list of bucket(n, (i) => m[16 * i + 12], (i) => m[16 * i + 14])) {
    const t = new THREE.InstancedMesh(g, mesh.material, list.length);
    const box = new THREE.Box3();
    let scale = 0;
    list.forEach((i, k) => {
      t.instanceMatrix.array.set(m.subarray(16 * i, 16 * i + 16), 16 * k);
      scale = Math.max(scale, mat.fromArray(m, 16 * i).getMaxScaleOnAxis());
      box.expandByPoint(v.set(m[16 * i + 12], m[16 * i + 13], m[16 * i + 14]));
    });
    if (ic) {
      const s = ic.itemSize, a = new ic.array.constructor(list.length * s);
      list.forEach((i, k) => a.set(ic.array.subarray(s * i, s * i + s), s * k));
      t.instanceColor = new THREE.InstancedBufferAttribute(a, s, ic.normalized);
    }
    t.userData.shadowSize = mid * scale;
    t.boundingBox = box.expandByScalar(reach * scale);
    t.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    tiles.push({ object: t, sphere: t.boundingSphere, maxDist: (Math.sqrt(mid * max) * scale * PX) / MIN_PIXELS });
  }
  const mv = im.version, cv = ic?.version;
  return {
    mesh, tiles,
    same: () => mesh.geometry === g && mesh.count === n && mesh.instanceMatrix === im && im.version === mv
      && mesh.instanceColor === ic && ic?.version === cv,
  };
}

/** Lower the pixel ratio in steps while below ~40 FPS. Only high-DPI screens are affected. */
function adaptivePixelRatio(renderer) {
  let t0 = performance.now(), frames = 0;
  return () => {
    frames++;
    const now = performance.now(), dt = now - t0;
    if (dt < 2000) return;
    const fps = (frames * 1000) / dt;
    const slow = dt < 4000 && fps < 40; // a much longer gap means the tab was in the background
    t0 = now; frames = 0;
    const pr = renderer.getPixelRatio();
    if (slow && pr > 1 && !document.hidden) renderer.setPixelRatio(Math.max(1, pr - 0.25));
  };
}
