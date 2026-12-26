// The water play at the top of Avenyn, without a browser: every jet comes out of a slab, no slab lies on another, the deck is seen from every side and
// carries wheels and feet.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { deckGeometry, islandGeometry, waterPlayFloor, waterPlayJets, waterPlaySlabs } from '../src/features/landmarks-city/water-play.js';

const jets = waterPlayJets(), slabs = waterPlaySlabs();
const over = (u, v) => slabs.filter(([u0, u1, a0, a1, b0, b1]) => { const t = (u - u0) / (u1 - u0); return t >= 0 && t < 1 && v >= a0 + (a1 - a0) * t && v < b0 + (b1 - b0) * t; }).length;
assert.equal(jets.length, 74);
for (const [u, v] of jets) assert.equal(over(u, v), 1, `the jet at ${u.toFixed(2)}, ${v} does not come out of one slab`);
for (let u = -11.15; u < 11; u += 0.13) for (let v = -3.4; v < 2.9; v += 0.11) assert.equal(over(u, v), 1, `${over(u, v)} slabs at ${u.toFixed(2)}, ${v.toFixed(2)}`);

const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3());
for (const { attributes: { position, normal } } of [deckGeometry(THREE, () => 0), islandGeometry(THREE, () => 0)]) for (let i = 0; i < position.count; i += 3) {
  [a, b, c].forEach((p, k) => p.fromBufferAttribute(position, i + k)); n.fromBufferAttribute(normal, i);
  const face = b.clone().sub(a).cross(c.clone().sub(a));
  assert(face.length() < 1e-6 || face.normalize().dot(n) > 0.9, `triangle ${i / 3} of ${position.count / 3} faces away from who looks at it`);
}
assert.equal(waterPlayFloor(722.6, 1066.4), 0.27, 'wheels sink into the deck');
assert.equal(waterPlayFloor(713, 1055), 0.255, 'wheels sink into the setts at the end');
assert.equal(waterPlayFloor(728, 1062), 0, 'the deck reaches into the street');

console.log(`ok   ${jets.length} jets out of ${slabs.length} slabs`);
