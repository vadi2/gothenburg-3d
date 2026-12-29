// The water play at the top of Avenyn and the channel in the rose garden, without a browser: every jet comes out of a slab, no slab lies on another, the deck is seen from every side and
// carries wheels and feet, and nobody walks in the channel.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { deckGeometry, islandGeometry, waterPlayFloor, waterPlayJets, waterPlaySlabs } from '../src/features/landmarks-city/water-play.js';
import { CHANNEL } from '../src/features/landmarks-city/rose-channel.js';
import { CHANNEL_LAWN, inside } from '../src/yards/park.js';
import { distSqToSegment } from '../src/core/geo.js';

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

const { x, z, rot, long, wide } = CHANNEL, half = [Math.cos(rot) * long / 2, -Math.sin(rot) * long / 2], ends = [x - half[0], z - half[1], x + half[0], z + half[1]];
assert(inside(CHANNEL_LAWN, x, z), 'the channel is not in the lawn kept free of roses');
for (const s of JSON.parse(readFileSync(new URL('../public/data/roads.json', import.meta.url))).segments) for (let i = 0; i + 3 < s.p.length; i += 2) {
  const px = (s.p[i] + s.p[i + 2]) / 20, pz = -(s.p[i + 1] + s.p[i + 3]) / 20;
  assert(Math.sqrt(distSqToSegment(px, pz, ...ends)) > wide / 2 || Math.hypot(px - x, pz - z) > long / 2 - 1, `a ${s.c} runs in the water at ${px}, ${pz}`);
}
console.log(`ok   ${jets.length} jets out of ${slabs.length} slabs; the channel is free`);
