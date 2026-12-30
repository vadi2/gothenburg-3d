// The skate park by Svingeln (src/features/skate-park.js): what one sees is what the bike rides on, and one gets onto it without a step. No browser or build needed: node tests/skate-park.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import skatePark from '../src/features/skate-park.js';
import { CONCRETE } from '../src/yards/skate-park-edge.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const data = new URL('../public/data/', import.meta.url), json = (name) => JSON.parse(readFileSync(new URL(name, data), 'utf8'));
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const field = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const jobs = [], updates = [], colliders = [];
let raised;
const ctx = {
  THREE, terrain: field, mode: 'ride', player: { position: new THREE.Vector3(1272, 0, 538) }, scene: new THREE.Scene(), stats: {}, materials: { cover: (m) => m }, load: async (name) => json(`${name}.json`), background: (_, job) => jobs.push(job),
  onUpdate: (fn) => updates.push(fn), addCollider: (ring) => colliders.push(ring), raiseGround: (fn, box) => { raised = { fn, box }; },
};
skatePark.init(ctx);
await Promise.all(jobs);
updates.forEach((fn) => fn(0));
const flat = CONCRETE.flat(), at = (x, z) => raised.fn(x, z, field.heightAt(x, z)), { box } = raised;

const [park] = ctx.scene.children, ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
let places = 0, missing = 0, off = 0, where = '';
for (let x = box.minx + 0.13; x < box.maxx; x += 0.9) for (let z = box.minz + 0.13; z < box.maxz; z += 0.9) {
  if (![[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([a, b]) => pointInRing(x + a, z + b, flat))) continue;
  ray.set(from.set(x, 50, z), down);
  const hit = ray.intersectObject(park)[0]; // only finds faces that look up
  places++;
  if (!hit) { missing++; continue; }
  const d = Math.abs(hit.point.y - at(x, z));
  if (d > off) { off = d; where = `${x.toFixed(1)}, ${z.toFixed(1)}`; }
}
check('the concrete has no gap and is seen from above', places > 1500 && !missing, `${places} places, ${missing} without`);
check('the bike rides on what one sees', off < 0.15, `at most ${off.toFixed(2)} m apart, at ${where}`);

const edge = CONCRETE.flatMap(([x, z], i) => { const [a, b] = CONCRETE[(i + 1) % CONCRETE.length], n = Math.ceil(Math.hypot(a - x, b - z)); return Array.from({ length: n }, (_, k) => [x + ((a - x) * k) / n, z + ((b - z) * k) / n]); });
check('the bike does not sink into it', Math.abs(ctx.player.position.y - at(1272, 538)) < 1e-6, `${ctx.player.position.y.toFixed(2)} m`);
const steps = edge.map(([x, z]) => { // 0.1 m inside it, against the ground that would be there
  const inner = [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]].map(([a, b]) => [x + a, z + b]).filter(([a, b]) => pointInRing(a, b, flat));
  return { x, z, d: Math.max(...inner.map(([a, b]) => Math.abs(at(a, b) - field.heightAt(a, b)))) };
});
const worst = steps.reduce((a, b) => (b.d > a.d ? b : a));
check('no step up to it or down from it', worst.d < 0.25, `at most ${worst.d.toFixed(2)} m, at ${worst.x.toFixed(1)}, ${worst.z.toFixed(1)}`);

const outside = ctx.groundHoles.flatMap((h) => [0, 2, 4, 6].map((i) => [h[i], h[i + 1]])).filter(([x, z]) => !pointInRing(x, z, flat));
check('the ground is only open under the concrete', !outside.length, outside.slice(0, 3).join('; ') || `${ctx.groundHoles.length} pieces`);
const loose = colliders.filter((r) => !pointInRing((r[0] + r[4]) / 2, (r[1] + r[5]) / 2, flat));
check('the ledges stand on it', colliders.length === 3 && !loose.length, `${colliders.length} of them`);
process.exit(failed ? 1 : 0);
