// Odinsplatsen lies a little lower than its lawns. Checks, without a browser, that every path of the map comes down into it without a step or a wall in
// the way of a bike, that the ground is opened exactly where the round is, that its gravel faces up, and that the houses it replaces are on the map and the pond is not.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit, modelSite } from '../src/core/landmark-kit.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { CAFE, DEEP, FLOOR, HUTS, OUTER, SOLID, SQUARE, STEPS, TABLE_ROOM, WALLS, buildCafe, buildHut, buildSquare, buildTables, gravel, holes, roundAt, solids, squareWater, tablesInWorld } from '../src/landmarks/odinsplatsen.js';

const layer = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const { x: X, z: Z } = SQUARE, round = holes(), walls = solids(), RAD = Math.PI / 180;
const at = (a, r) => [X + Math.sin(a * RAD) * r, Z - Math.cos(a * RAD) * r];

const BIKE = 0.45; // m, the radius it bumps with: bike.js
const near = (x, z, ring, room) => pointInRing(x, z, ring) || ring.some((_, i) => i % 2 === 0 && distSqToSegment(x, z, ring[i], ring[i + 1], ring[(i + 2) % ring.length], ring[(i + 3) % ring.length]) < room * room);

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
      assert(r > SOLID + BIKE, `a path runs through the pool at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      assert(!tablesInWorld().some(([tx, tz]) => Math.hypot(x - tx, z - tz) < TABLE_ROOM + BIKE), `a table on a path at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      assert(!walls.some((w) => near(x, z, w, BIKE)), `a wall across a path at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      before = y; walked++;
    }
  }
}
assert(walked > 1500, `only ${walked} places on paths looked at`);

// Where the land falls to the round there is a wall, a path or the steps: no edge one drops off
for (let a = 0; a < 360; a += 0.5) {
  const drop = -(roundAt(...at(a, FLOOR - 0.01)) ?? 0), on = a > 180 ? a - 360 : a;
  if (drop > 0.13 && !(on >= STEPS.from && on <= STEPS.to)) assert(WALLS.some(([b, c]) => on >= b - 0.6 && on <= c + 0.6), `an open edge of ${drop.toFixed(2)} m at ${on} degrees`);
}
assert.equal(roundAt(...at(180, SOLID + 1)), -DEEP);
assert.equal(roundAt(...at(0, STEPS.out + 0.1)), null);

// The round is laid out level, on land that is
const file = (name) => { const b = readFileSync(new URL(`../public/data/${name}`, import.meta.url)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(layer('terrain'), await file('terrain.bin'), await file('terrain-fine.bin'));
for (let a = 0; a < 360; a += 5) for (const r of [FLOOR, a > 330 || a < 30 ? STEPS.out : FLOOR]) assert(Math.abs(heightAt(...at(a, r)) - heightAt(X, Z)) < 0.12, `the land lies ${(heightAt(...at(a, r)) - heightAt(X, Z)).toFixed(2)} m off the edge of the round at ${a} degrees`);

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

// The café and the huts stand in outlines of the map, and the new ground is there
const { buildings } = layer('buildings'), { landuse } = layer('landuse'), on = (list, x, z) => list.filter((o) => pointInRing(x, z, flatToXZArray(o.r[0])));
const local = [CAFE, ...HUTS].map(([x, z]) => {
  const [b, more] = on(buildings, x, z);
  assert(b && !more, `${b ? 'two houses' : 'no house'} on the map at ${x}, ${z}`);
  const ring = flatToXZArray(b.r[0]);
  return Array.from({ length: ring.length / 2 }, (_, i) => [ring[2 * i] - x, ring[2 * i + 1] - z]);
});
for (const [c, a, r] of [['gravel', -176, 20], ['flowerbed', 40, 31.2], ['flowerbed', -50, 31.2], ['flowerbed', -100, 31.2], ['flowerbed', -150, 31.2]]) assert(on(landuse, ...at(a, r)).at(-1)?.c === c, `no ${c} ${r} m out at ${a} degrees`);

// The model builds, and nothing of it is lost in a number that is none
const model = (build) => modelSite(createKit(), () => 0, X, Z, 0, Float64Array.from([0, 0]), build).geometry.attributes.position.array;
const square = model((p) => { buildSquare(THREE, p); buildTables(p); });
for (const [name, points] of Object.entries({ square, café: model((p) => buildCafe(THREE, p, local[0], 0.3)), hut: model((p) => buildHut(THREE, p, local[1], HUTS[0][2], 0.3, true)), hut2: model((p) => buildHut(THREE, p, local[2], HUTS[1][2], 0.3, false)) })) {
  assert(points.length && points.every(Number.isFinite), `${name} has a point that is nowhere`);
}
assert(square.length / 9 < 25000, `${square.length / 9} triangles`);
assert(squareWater().list.every(Number.isFinite));

for (const w of layer('water').water) if (w.c === 'pond') assert(!pointInRing(X, Z, flatToXZArray(w.r[0])), 'the pond is back: run pipeline/odinsplatsen.py');
console.log(`ok   ${walked} places on paths, ${square.length / 9} triangles`);
