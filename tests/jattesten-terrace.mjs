// The terrace before Jättesten's boiler house: over the game's ground everywhere, no drop without a wall, stairs that one can ride up, and every door reached.
// No browser or build needed: node tests/jattesten-terrace.mjs
import { readFileSync } from 'node:fs';
import { JATTESTEN_TERRACE as T, PORCH, TERRACE_BOX, floorAt, inBed, terraceFloor, terracePlants } from '../src/landmarks/jattesten-terrace.js';
import { inflate } from '../src/core/unpack.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const bin = (name) => { const b = readFileSync(`public/data/${name}.bin`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(readLayer('terrain'), await bin('terrain'), await bin('terrain-fine')), base = heightAt(T.e, -T.n);

const points = [], note = (p) => { if (Array.isArray(p)) { if (p.length === 3 && p.every((x) => typeof x === 'number')) points.push(p); else p.forEach(note); } };
const tops = [], lie = (ring, y) => tops.push({ ring: ring.flat(), y: typeof y === 'function' ? y : () => y }); // what is drawn flat, along the house's front
const DRAW = {
  cap: lie, prism: (ring, _, y) => lie(ring, y), box: (u0, u1, v0, v1, _, y) => lie([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y),
  quad: (a, b, c, d) => { // the plane through three corners; none for an upright face
    const [p, q] = [b, c].map((r) => r.map((x, i) => x - a[i])), flat = p[0] * q[1] - p[1] * q[0];
    if (Math.abs(flat) > 1e-6) lie([a, b, c, d].map(([u, v]) => [u, v]), ([u, v]) => a[2] + ((p[2] * q[1] - p[1] * q[2]) * (u - a[0]) + (p[0] * q[2] - p[2] * q[0]) * (v - a[1])) / flat);
  },
};
const pen = new Proxy({}, { get: (_, name) => (...a) => { a.forEach(note); DRAW[name]?.(...a); } });
const solids = [...T.build(pen).map((ring) => ring.flatMap(([e, n]) => [e, -n])), PORCH];
check('nothing is drawn at a broken place', points.length > 50 && points.flat().every(Number.isFinite) && solids.flat().every(Number.isFinite), `${points.length} points, ${solids.length} walls`);

const bare = [];
for (let u = 0.05; u < 44; u += 0.1) for (let v = 0.05; v < 4.9; v += 0.1) {
  const f = floorAt(u, v);
  if (f !== null && !tops.some(({ ring, y }) => pointInRing(u, v, ring) && Math.abs(y([u, v]) - f) < 0.2)) bare.push(`${u.toFixed(1)},${v.toFixed(1)}`);
}
check('paving or a step is drawn wherever one can stand', bare.length === 0, `${bare.length} bare places ${bare.filter((_, i) => i % 20 === 0).slice(0, 10).join(' ')}`);

const houses = readLayer('buildings').buildings.filter((b) => /^jattClub/.test(b.look ?? '') || Math.hypot(b.r[0][0] / 10 + 3641, b.r[0][1] / 10 - 1244) < 45).map((b) => flatToXZArray(b.r[0]));
const housed = (x, z) => houses.some((r) => pointInRing(x, z, r)), walled = (x, z) => solids.some((r) => pointInRing(x, z, r));
const at = (x, z) => { const f = terraceFloor(x, z), g = heightAt(x, z) - base; return f === null ? g : Math.max(f, g); };
let floor = 0, through = 0, worst = 0, jumps = [];
const STEP = 0.1, { minx, maxx, minz, maxz } = TERRACE_BOX;
for (let x = minx; x < maxx; x += STEP) for (let z = minz; z < maxz; z += STEP) {
  const f = terraceFloor(x, z);
  if (f === null || housed(x, z)) continue;
  floor++;
  if (f > 0.7) { const g = heightAt(x, z) - base; if (g > f) through++; worst = Math.max(worst, g - f); }
  for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
    const u = x + dx, v = z + dz;
    if (!housed(u, v) && !walled(x, z) && !walled(u, v) && ![0.1, 0.2].some((d) => walled(x + dx * d / 0.3, z + dz * d / 0.3)) && Math.abs(at(u, v) - f) > 0.35) jumps.push([x.toFixed(1), z.toFixed(1)].join());
  }
}
check('it is there', floor * STEP * STEP > 150, `${(floor * STEP * STEP).toFixed(0)} m2`);
check('no ground comes through its paving', through === 0, `${worst.toFixed(2)} m at most`);
check('no drop without a wall that stops the bike', jumps.length === 0, `${jumps.length} places ${jumps.filter((_, i) => i % 20 === 0).slice(0, 12).join(' ')}`);

// From the street one gets to every part of it: flood over what is neither wall nor house, by steps of at most 0.35 m.
const seen = new Set(), queue = [[T.e, -T.n]], key = (x, z) => `${Math.round((x - T.e) * 5)},${Math.round((z + T.n) * 5)}`;
while (queue.length) {
  const [x, z] = queue.pop(), k = key(x, z);
  if (seen.has(k) || housed(x, z) || walled(x, z) || x < minx - 3 || x > maxx + 3 || z < minz - 3 || z > maxz + 3) continue;
  seen.add(k);
  for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) if (Math.abs(at(x + dx, z + dz) - at(x, z)) < 0.25) queue.push([x + dx, z + dz]);
}
const PLACES = { 'before the house': [-3643.2, -1240], 'by the shop': [-3648.6, -1255], 'before the porch': [-3641.6, -1226.3], 'beside the porch': [-3639.9, -1230.3] };
const missed = Object.keys(PLACES).filter((name) => !seen.has(key(...PLACES[name])));
check('one gets from the street to all of it', missed.length === 0, missed.join(', ') || `${Object.keys(PLACES).length} places`);

const plants = terracePlants(base), out = plants.filter(({ x, z }) => { const f = terraceFloor(x, z); return f === null || Math.abs(f + base - 0.03 - plants[0].top) > 0.01 || walled(x, z); });
check('all shrubs stand in the bed', plants.length > 20 && out.length === 0, `${out.length} of ${plants.length} beside it`);
const poles = [20.6, 25.1, 29.6].map(inBed).filter(([x, z, y]) => terraceFloor(x, z) !== y || walled(x, z));
check('so do the flagpoles', poles.length === 0, `${poles.length} of 3 beside it`);
process.exit(failed ? 1 : 0);
