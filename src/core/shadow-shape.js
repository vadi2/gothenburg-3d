// Simpler shapes that only cast shadows, for detailed models near the camera. A pixel of the shadow map is several
// centimetres wide, so spokes, seams and fingers cost triangles there without changing the shadow, and materials do not
// matter at all: each mesh becomes a single draw call.
import * as THREE from 'three';
import { SHADOW_LAYER } from './perf-instances.js';

/** The triangles that are left when all corners within the same cell (m) become one. */
function merged(geometry, cell) {
  const p = geometry.attributes.position.array, from = geometry.index.array, n = p.length / 3;
  const cells = new Map(), first = new Uint32Array(n), out = [];
  for (let i = 0; i < n; i++) {
    const key = (Math.round(p[3 * i] / cell) + 512) + (Math.round(p[3 * i + 1] / cell) + 512) * 1024 + (Math.round(p[3 * i + 2] / cell) + 512) * 1048576;
    const seen = cells.get(key);
    if (seen === undefined) cells.set(key, (first[i] = i)); else first[i] = seen;
  }
  for (let t = 0; t < from.length; t += 3) {
    const a = first[from[t]], b = first[from[t + 1]], c = first[from[t + 2]];
    if (a !== b && b !== c && c !== a) out.push(a, b, c);
  }
  return out;
}

/** Let every shadow-casting mesh under `root` (indexed, up to 5 m) cast the shadow of a simpler copy instead. */
export function simplifyShadows(root, cell) {
  const shapes = new Map(), casters = [], material = new THREE.MeshBasicMaterial();
  root.traverse((o) => { if (o.isMesh && o.castShadow) casters.push(o); });
  for (const mesh of casters) {
    let shape = shapes.get(mesh.geometry);
    if (!shape) {
      shape = new THREE.BufferGeometry();
      for (const k of ['position', 'skinIndex', 'skinWeight']) if (mesh.geometry.attributes[k]) shape.setAttribute(k, mesh.geometry.attributes[k]);
      shape.setIndex(merged(mesh.geometry, cell));
      shapes.set(mesh.geometry, shape);
    }
    const copy = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(shape, material) : new THREE.Mesh(shape, material);
    if (mesh.isSkinnedMesh) { copy.bind(mesh.skeleton, mesh.bindMatrix); copy.boundingSphere = mesh.boundingSphere; }
    copy.name = 'shadow-shape';
    copy.castShadow = true;
    copy.layers.set(SHADOW_LAYER);
    mesh.castShadow = false;
    mesh.add(copy);
  }
}
