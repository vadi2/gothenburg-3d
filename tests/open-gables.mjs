// Nobody looks in under a roof and out at the other side: houses with wings have a wall under every end of a ridge. Without a browser, in a few seconds.
// Usage: node tests/open-gables.mjs
// run-all: 10 s
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { inside, orientedBox } from '../src/buildings/shapes.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const OPEN = 0;                  // houses that one can look through; 51 on 25 December, before innerGables (wings.js) closed them
const HOUSES = 1300, PLACES = 50000; // that there must be at least
const UNDER = 0.5, STEP = 1.5, CLEAR = 0.6, HAND = 0.15, EAVES = 2; // m below the roof, between the places one looks from, from there to a wall, the least opening, and the width of eaves with some to spare

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
const { tiles } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

// The houses in question, and the triangles near each.
const CELL = 40, cells = new Map(), houses = [];
for (const b of buildings) {
  const ring = b.r[0].map((v, i) => (i & 1 ? -v : v) / 10), xs = ring.filter((_, i) => !(i & 1)), zs = ring.filter((_, i) => i & 1); // x, z
  const h = { b, ring, x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, z0: Math.min(...zs) - 1, z1: Math.max(...zs) + 1, tris: null };
  if (b.r.length === 1 && (b.gables || LOOKS[b.look]?.wings)) { h.tris = []; houses.push(h); }
  for (let i = Math.floor(h.x0 / CELL); i <= h.x1 / CELL; i++) for (let k = Math.floor(h.z0 / CELL); k <= h.z1 / CELL; k++) {
    const key = `${i},${k}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(h);
  }
}
for (const { position: P, index } of tiles) for (let t = 0; t < index.length; t += 3) {
  const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
  const x0 = Math.min(P[a], P[b], P[c]), x1 = Math.max(P[a], P[b], P[c]), z0 = Math.min(P[a + 2], P[b + 2], P[c + 2]), z1 = Math.max(P[a + 2], P[b + 2], P[c + 2]);
  const met = new Set();
  for (let i = Math.floor(x0 / CELL); i <= x1 / CELL; i++) for (let k = Math.floor(z0 / CELL); k <= z1 / CELL; k++) for (const h of cells.get(`${i},${k}`) ?? []) met.add(h);
  for (const h of met) if (h.tris && x1 > h.x0 && x0 < h.x1 && z1 > h.z0 && z0 < h.z1) h.tris.push([P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]]);
}

/** How far along the ray the triangle is hit, from either side; Infinity if it is not. */
function hit([ax, ay, az, bx, by, bz, cx, cy, cz], ox, oy, oz, dx, dy, dz) {
  const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
  const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz;
  if (Math.abs(det) < 1e-9) return Infinity;
  const sx = ox - ax, sy = oy - ay, sz = oz - az, u = (sx * px + sy * py + sz * pz) / det;
  if (u < -1e-3 || u > 1.001) return Infinity;
  const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) / det;
  if (v < -1e-3 || u + v > 1.001) return Infinity;
  const s = (vx * qx + vy * qy + vz * qz) / det;
  return s > 0.01 ? s : Infinity;
}

/** Does another house stand right behind the wall through which one looks out of `h` from x, z? */
function joined(h, x, z, dx, dz) {
  let s = Math.hypot(h.x1 - h.x0, h.z1 - h.z0);
  while (s > 0 && !inside(h.ring, x + dx * s, z + dz * s)) s -= 0.2;
  const px = x + dx * (s + 0.7), pz = z + dz * (s + 0.7);
  return (cells.get(`${Math.floor(px / CELL)},${Math.floor(pz / CELL)}`) ?? []).some((o) => o !== h && inside(o.ring, px, pz));
}

/** Does a higher house stand at x, z? */
const higher = (h, x, z) => (cells.get(`${Math.floor(x / CELL)},${Math.floor(z / CELL)}`) ?? []).some((o) => o.b.h > h.b.h + 10 && inside(o.ring, x, z));

let looked = 0;
const open = [];
for (const h of houses) {
  const { b, ring, x0, x1, z0, z1, tris } = h;
  const { ax, ay } = orientedBox(b.r[0].map((v) => v / 10)) ?? {}, through = [[], [], [], []];
  if (ax === undefined) continue;
  const ways = [[ax, -ay], [-ax, ay], [ay, ax], [-ay, -ax]];
  for (let x = x0 + STEP / 2; x < x1; x += STEP) for (let z = z0 + STEP / 2; z < z1; z += STEP) {
    if (!ways.every(([dx, dz]) => inside(ring, x + dx * CLEAR, z + dz * CLEAR))) continue;
    if (ways.some(([dx, dz]) => higher(h, x + dx * EAVES, z + dz * EAVES))) continue; // under the eaves of the house next door
    const down = Math.min(...tris.map((t) => hit(t, x, 300, z, 0, -1, 0)));
    if (down === Infinity) continue;
    const y = 300 - down - UNDER;
    const far = ways.map(([dx, dz]) => Math.min(...tris.map((t) => hit(t, x, y, z, dx, 0, dz))));
    if (Math.min(...far) < CLEAR) continue; // under the eaves in front of a gable, or in a dormer's cheek
    // An opening is at least as large as a hand: a look that only just passes along a wall or through the seam under the eaves is none.
    const out = (px, py, pz, [dx, dz]) => tris.every((t) => hit(t, px, py, pz, dx, 0, dz) === Infinity);
    const free = ways.filter((w, i) => far[i] === Infinity && out(x, y - HAND, z, w) && out(x + w[1] * HAND, y, z - w[0] * HAND, w) && out(x - w[1] * HAND, y, z + w[0] * HAND, w));
    looked++;
    // Open to three sides or all: that is above the roof, under the cap of a chimney.
    if (free.length < 3) for (const w of free) if (!joined(h, x, z, ...w)) through[ways.indexOf(w)].push([x, z]);
  }
  const most = through.sort((p, q) => q.length - p.length)[0];
  if (most.length > 1) open.push({ at: most[most.length >> 1], n: most.length }); // one alone is a dormer, whose window is a model of its own
}
const checks = [
  [houses.length >= HOUSES && looked >= PLACES, `${houses.length} houses with wings, seen from ${looked} places (at least ${HOUSES} and ${PLACES})`],
  [open.length <= OPEN, `${open.length} of them open under the roof (at most ${OPEN})`],
];
for (const [ok, what] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
for (const { at, n } of open.sort((p, q) => q.n - p.n).slice(0, 12)) console.log(`     (${at.map(Math.round)}) from ${n} places`);
process.exit(checks.every(([ok]) => ok) ? 0 : 1);
