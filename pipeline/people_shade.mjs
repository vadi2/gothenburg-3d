// Works out how much of the sky the photographed people hide from themselves: under the chin, behind the collar, in the folds of the ears and
// around the eyes, between arm and body. Stored for every corner of the nearest level in the fourth number of _JAW (0: open, 1: quite hidden),
// for src/features/people/scanned.js. Seen in the pose at rest, arms a little away from the body, and only as far as REACH: what a pose hides besides is worked out there.
// It also tells where the inside of the mouth is. Without that this makes the shape for the distance (level2) anew: in the one of build_people.mjs it comes through the face.
// Usage, after pipeline/photographed_faces.mjs and before scripts/people-standard.mjs:
//   npm i --no-save three-mesh-bvh meshoptimizer @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
//   node pipeline/people_shade.mjs
import fs from 'node:fs';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP } from '@gltf-transform/extensions';
import { FAR, lighter } from '../scripts/people-lighter.mjs';

const DIR = 'public/cinematic/people', RAYS = 192, REACH = 0.35, OFF = 0.0015; // m
const HAIR = 0.45; // what a layer of hair keeps back: its cards are full of holes
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const read = (a) => { const size = a.getElementSize(), out = new Float32Array(a.getCount() * size), e = []; for (let i = 0; i < a.getCount(); i++) out.set(a.getElement(i, e), i * size); return out; };
// Directions over half a ball, more of them straight ahead, as light falls on something matte.
const ways = Array.from({ length: RAYS }, (_, i) => { const r = Math.sqrt((i + 0.5) / RAYS), a = i * Math.PI * (3 - Math.sqrt(5)); return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]; });

for (const { name, fine } of JSON.parse(fs.readFileSync(`${DIR}/people.json`)).people) {
  if (fine) continue; // Blender has put it into their pictures
  const doc = await io.read(`${DIR}/${name}.glb`), root = doc.getRoot(), prim = root.listMeshes().find((m) => m.getName() === 'level0').listPrimitives()[0], jaw = prim.getAttribute('_JAW');
  const pos = read(prim.getAttribute('POSITION')), nor = read(prim.getAttribute('NORMAL')), uv = read(prim.getAttribute('TEXCOORD_0')), index = Uint32Array.from(prim.getIndices().getArray()), n = pos.length / 3;
  const hair = (i) => uv[i * 2] > 2 / 3 && uv[i * 2 + 1] > 0.5, solid = [], cards = [];
  for (let k = 0; k < index.length; k += 3) (hair(index[k]) ? cards : solid).push(index[k], index[k + 1], index[k + 2]);
  const tree = (list) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(list); return new MeshBVH(g); };
  const body = tree(solid), wig = cards.length ? tree(cards) : null;
  const ray = new THREE.Ray(), N = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), hidden = new Float32Array(n);
  // One and the same place has several corners where the picture has a seam: they share the light, or the seam would show.
  const places = new Map();
  for (let i = 0; i < n; i++) { const key = [0, 1, 2].map((c) => Math.round(pos[i * 3 + c] * 5000)).join(); (places.get(key) ?? places.set(key, []).get(key)).push(i); }
  for (let i = 0; i < n; i++) {
    N.fromArray(nor, i * 3).normalize(); X.set(1, 0, 0); if (Math.abs(N.x) > 0.8) X.set(0, 1, 0); X.cross(N).normalize(); Y.crossVectors(N, X);
    let sum = 0;
    for (const [x, y, z] of ways) {
      ray.direction.set(0, 0, 0).addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(N, z);
      ray.origin.fromArray(pos, i * 3).addScaledVector(N, OFF).addScaledVector(ray.direction, OFF);
      const hit = body.raycastFirst(ray, THREE.DoubleSide, 0, REACH), near = (h) => 1 - (h.distance / REACH) ** 2;
      const a = hit ? near(hit) : 0, strands = wig && !hair(i) ? wig.raycastFirst(ray, THREE.DoubleSide, 0, REACH) : null;
      sum += strands && !(hit && hit.distance < strands.distance) ? 1 - (1 - a) * (1 - HAIR * near(strands)) : a;
    }
    hidden[i] = sum / RAYS;
  }
  for (const l of places.values()) if (l.length > 1) { const same = l.filter((i) => hair(i) === hair(l[0])), mean = same.reduce((s, i) => s + hidden[i], 0) / same.length; for (const i of same) hidden[i] = mean; }
  const out = Int8Array.from(jaw.getArray()); for (let i = 0; i < n; i++) out[i * 4 + 3] = Math.round(hidden[i] * 127);
  jaw.setArray(out);
  const far = lighter(doc, 'level0', 'level2', FAR);
  await io.write(`${DIR}/${name}.glb`, doc);
  const sorted = [...hidden].sort((a, b) => a - b); console.log(name, 'from afar', far, 'hidden, median', sorted[n >> 1].toFixed(2), 'nine in ten below', sorted[(n * 0.9) | 0].toFixed(2));
}
