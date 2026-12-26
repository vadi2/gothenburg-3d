// Odinsplatsen lies a little lower than its lawns. Checks, without a browser, that every path of the map comes down into it without a step or a wall in
// the way, that the ground is opened exactly where the round is, that its gravel can be seen from above, and that the pond stays away.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { pointInRing } from '../src/core/geo.js';
import { DEEP, FLOOR, OUTER, SOLID, SQUARE, STEPS, WALLS, buildSquare, gravel, holes, roundAt, solids } from '../src/landmarks/odinsplatsen.js';

const layer = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const { x: X, z: Z } = SQUARE, round = holes(), walls = solids(), RAD = Math.PI / 180;
const at = (a, r) => [X + Math.sin(a * RAD) * r, Z - Math.cos(a * RAD) * r];

// Paths: walk along each that comes near, 10 cm at a time
let walked = 0;
for (const s of layer('roads').segments) {
  if (s.t !== 'road') continue;
  for (let i = 0; i + 3 < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1);
    if (Math.min(Math.hypot(ax - X, az - Z), Math.hypot(bx - X, bz - Z)) > 60) continue;
    let before = null;
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, r = Math.hypot(x - X, z - Z), y = roundAt(x, z) ?? 0;
      if (r > OUTER.r + 1) { before = null; continue; }
      assert(before === null || Math.abs(y - before) < 0.13, `a step of ${(y - before).toFixed(2)} m on a path at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      assert(r > SOLID, `a path runs through the pool at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      assert(!walls.some((w) => pointInRing(x, z, w)), `a wall across a path at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      before = y; walked++;
    }
  }
}
assert(walked > 1500, `only ${walked} places on paths looked at`);

// Where the land falls to the round there is a wall, a path or the steps: no edge one drops off
for (let a = 0; a < 360; a += 0.5) {
  const drop = -(roundAt(...at(a, FLOOR - 0.01)) ?? 0), on = a > 180 ? a - 360 : a;
  if (drop > 0.13 && !(on >= STEPS.from && on <= STEPS.to)) assert(WALLS.some(([b, c]) => on >= b - 3 && on <= c + 3), `an open edge of ${drop.toFixed(2)} m at ${on} degrees`);
}
assert.equal(roundAt(...at(180, SOLID + 1)), -DEEP);
assert.equal(roundAt(...at(0, STEPS.out + 0.1)), null);

// The holes are where the round is
for (let r = 0.3; r < 20; r += 0.5) for (let a = 1; a < 360; a += 4) {
  const [x, z] = at(a, r), open = round.some((h) => pointInRing(x, z, h));
  assert.equal(open, roundAt(x, z) !== null, `the ground is ${open ? 'open beside' : 'closed over'} the round, ${r} m out at ${a} degrees`);
}

// Gravel: seen from above, and as high as one stands on it
const g = gravel();
for (let i = 0; i < g.length; i += 9) {
  const [ax, ay, az, bx, by, bz, cx, cy, cz] = g.slice(i, i + 9);
  assert((bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0, 'gravel that faces down');
  const mx = (ax + bx + cx) / 3, mz = (az + bz + cz) / 3, y = roundAt(X + mx, Z + mz);
  if (Math.hypot(mx, mz) < STEPS.at[0]) assert(Math.abs((ay + by + cy) / 3 - y) < 0.05, `gravel ${((ay + by + cy) / 3 - y).toFixed(2)} m from the feet`);
}

// The model builds, and nothing of it is lost in a number that is none
const { geometry } = modelSite(createKit(), () => 0, X, Z, 0, Float64Array.from([0, 0]), (p) => buildSquare(THREE, p));
assert(geometry.attributes.position.array.every(Number.isFinite));
assert(geometry.attributes.position.count / 3 < 25000, `${geometry.attributes.position.count / 3} triangles`);

for (const w of layer('water').water) if (w.c === 'pond') assert(!pointInRing(X, Z, w.r[0].map((v, i) => (i % 2 ? -v : v) / 10)), 'the pond is back: run pipeline/odinsplatsen.py');
console.log(`ok   ${walked} places on paths, ${geometry.attributes.position.count / 3} triangles`);
