// The map data ends at a straight line, and so did the river. The height grid reaches about a kilometre further and shows its
// valley at y = 0: this draws the river on from where it leaves the map, as far as the ground is drawn.
// Run after build_city.py and build_terrain.py. Running it twice changes nothing: it replaces what it added before ("n": "beyond").
// Usage: node pipeline/extend_water.mjs [public/data]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { terrainField } from '../src/core/terrain-mesh.js';
import { area, openCity, readLayer } from '../tests/lib/sense.mjs';

const folder = process.argv[2] || 'public/data';
const LEVEL = 0.3;     // m: ground below this is river
const CELL = 8;        // m
const APRON = 1600;    // m the ground goes on beyond the height grid (terrain-mesh.js)
const LEAST = 100;     // m: narrower water simply ends, it cannot be seen from the edge
const SMOOTH = 3;      // m a shore may be simplified by

const head = readLayer('terrain', folder), bin = readFileSync(`${folder}/terrain.bin`);
const raw = Uint8Array.from(bin[0] === 0x1f && bin[1] === 0x8b ? gunzipSync(bin) : bin);
const T = terrainField(head, raw.buffer);
const data = readLayer('water', folder);
data.water = data.water.filter((w) => w.n !== 'beyond');
const city = openCity({ buildings: [], segments: [], water: data.water }), river = (x, z) => city.wetAt(x, z)?.c === 'river';
const [west, south, east, north] = readLayer('meta', folder).extent_m;

const x0 = T.x0 - APRON, z0 = T.z0 - APRON, x1 = T.x0 + (T.cols - 1) * T.cell + APRON, z1 = T.z0 + (T.rows - 1) * T.cell + APRON;
const W = Math.floor((x1 - x0) / CELL), H = Math.floor((z1 - z0) / CELL), at = (i, k) => [x0 + (i + 0.5) * CELL, z0 + (k + 0.5) * CELL];
const inMap = (x, z, by = 0) => x > west + by && x < east - by && z > -north + by && z < -south - by;
const low = (i, k) => { const [x, z] = at(i, k); return i >= 0 && k >= 0 && i < W && k < H && (!inMap(x, z) || (!inMap(x, z, CELL) && river(x, z))) && T.heightAt(x, z) < LEVEL; };

// Where a wide enough river crosses the edge of the map, fill from there.
const wet = new Uint8Array(W * H), todo = [];
const sides = [[(t) => [west + 3, t], -north, -south, -1, 0], [(t) => [east - 3, t], -north, -south, 1, 0], [(t) => [t, -north + 3], west, east, 0, -1], [(t) => [t, -south - 3], west, east, 0, 1]];
for (const [place, from, to, dx, dz] of sides) {
  let start = null;
  for (let t = from + 3; t <= to; t += 3) {
    const on = t < to - 3 && river(...place(t));
    if (on) { start ??= t; continue; }
    if (start !== null && t - start >= LEAST) {
      const [x, z] = place((start + t) / 2);
      console.log(`river leaves the map at ${Math.round(x)}, ${Math.round(z)}, ${Math.round(t - start)} m wide`);
      todo.push([Math.floor((x + dx * 20 - x0) / CELL), Math.floor((z + dz * 20 - z0) / CELL)]);
    }
    start = null;
  }
}
while (todo.length) {
  const [i, k] = todo.pop();
  if (!low(i, k) || wet[k * W + i]) continue;
  wet[k * W + i] = 1;
  todo.push([i + 1, k], [i - 1, k], [i, k + 1], [i, k - 1]);
}

// Outline of the filled cells: walk their edges with the water on the left.
const is = (i, k) => i >= 0 && k >= 0 && i < W && k < H && wet[k * W + i] === 1, next = new Map(), id = (i, k) => k * (W + 1) + i;
const edge = (a, b) => (next.get(a) ?? next.set(a, []).get(a)).push(b);
for (let k = 0; k < H; k++) for (let i = 0; i < W; i++) {
  if (!is(i, k)) continue;
  if (!is(i, k - 1)) edge(id(i, k), id(i + 1, k));
  if (!is(i + 1, k)) edge(id(i + 1, k), id(i + 1, k + 1));
  if (!is(i, k + 1)) edge(id(i + 1, k + 1), id(i, k + 1));
  if (!is(i - 1, k)) edge(id(i, k + 1), id(i, k));
}
const loops = [];
for (const [first] of next) while (next.get(first)?.length) {
  const loop = [];
  for (let p = first; ;) { const q = next.get(p).pop(); loop.push([x0 + (p % (W + 1)) * CELL, z0 + Math.floor(p / (W + 1)) * CELL]); if (q === first || !next.get(q)?.length) break; p = q; }
  loops.push(loop);
}
/** Midpoints of the steps, then Douglas-Peucker, so the shore is not a staircase. */
function shore(loop) {
  const mid = loop.map(([x, z], i) => { const [a, b] = loop[(i + 1) % loop.length]; return [(x + a) / 2, (z + b) / 2]; });
  const simple = (a, b) => {
    let far = 0, m = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, pz] = mid[a], [qx, qz] = mid[b], [x, z] = mid[i], l = Math.hypot(qx - px, qz - pz);
      const d = l ? Math.abs((qx - px) * (z - pz) - (qz - pz) * (x - px)) / l : Math.hypot(x - px, z - pz);
      if (d > far) { far = d; m = i; }
    }
    return far > SMOOTH ? [...simple(a, m), ...simple(m, b)] : [mid[a]];
  };
  const half = mid.length >> 1;
  return [...simple(0, half), ...simple(half, mid.length - 1), mid.at(-1)].flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]);
}
const rings = loops.map(shore).filter((r) => r.length >= 8), size = (r) => area(r) / 100;
const outer = rings.filter((r) => size(r) > 2000).filter((r) => !rings.some((o) => o !== r && size(o) > size(r) && has(o, r)));
function has(o, r) { let odd = false; for (let i = 0, j = o.length - 2; i < o.length; j = i, i += 2) if ((o[i + 1] > r[1]) !== (o[j + 1] > r[1]) && r[0] < ((o[j] - o[i]) * (r[1] - o[i + 1])) / (o[j + 1] - o[i + 1]) + o[i]) odd = !odd; return odd; }
for (const o of outer) {
  const holes = rings.filter((r) => r !== o && size(r) > 400 && has(o, r));
  data.water.push({ r: [o, ...holes], c: 'river', n: 'beyond' });
  console.log(`added ${(size(o) / 1e6).toFixed(2)} km2, ${o.length / 2} corners, ${holes.length} islands`);
}
writeFileSync(`${folder}/water.json`, JSON.stringify(data));
const meta = readLayer('meta', folder);
meta.counts.water = data.water.length;
writeFileSync(`${folder}/meta.json`, JSON.stringify(meta));
execFileSync('python3', ['-I', 'pipeline/pack.py', folder], { stdio: 'inherit' });
