// The streets beyond the edge of the map (src/core/far-streets.js): their bends are round, no line painted on one runs across another, and cutting the paint folds no piece back on
// itself, which would show as a black slit. No browser, a few seconds. Usage: node tests/far-streets.mjs
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { createServer } from 'vite';
import { distSqToSegment } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`); };
globalThis.location ??= { search: '' }; // the woods ask for the quality level
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { FROM_EDGE, LEFT, MIDDLE, RIGHT, roundBends, unpainted } = await vite.ssrLoadModule('/src/core/far-streets.js'), { mappedLines, read } = await vite.ssrLoadModule('/src/core/land-beyond.js');
const { BARE, cityEnds, streetGeometries } = await vite.ssrLoadModule('/src/features/outskirts.js');

// ---------- Bends
const circle = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * i / n; return [18 * Math.cos(a), 18 * Math.sin(a)]; });
const off = (lines) => Math.max(...lines.flatMap((l) => l.slice(1).map((p, i) => Math.abs(Math.hypot((p[0] + l[i][0]) / 2, (p[1] + l[i][1]) / 2) - 18))));
const ring = [circle(0, 2, 4), circle(2, 4.5, 5), circle(4.5, 2 * Math.PI, 4)].map((l) => l.map((p) => p.map((v) => Math.round(v * 1e6) / 1e6))); // as in the data: one street from arm to arm
const bends = roundBends(ring);
check('a roundabout of short straight pieces is round', off(ring) > 0.5 && off(bends) < 0.1, `${off(ring).toFixed(2)} m from the circle, then ${off(bends).toFixed(2)}`);
check('and goes through all of its points', ring.every((l, n) => l.every((p) => bends[n].some((q) => q[0] === p[0] && q[1] === p[1]))));
const corner = [[0, 0], [40, 0], [40, 40]], long = [[0, 0], [300, 0], [308, 3], [314, 9]];
check('a corner stays a corner', JSON.stringify(roundBends([corner])) === JSON.stringify([corner]));
{ const far = Math.max(...roundBends([long])[0].filter(([x]) => x < 300).map(([, z]) => Math.abs(z))); check('a long straight before a bend stays straight', far < 1.3, `${far.toFixed(2)} m`); }

// ---------- Paint, on made-up streets
const bare = (streets) => unpainted(streets.map((s) => ({ wide: s.line.map(() => 4), bridge: 0, rank: 4, painted: true, ...s })));
/** Metres of the first street, from its start, where that is not painted: [from, to] of each stretch. */
const gaps = (parts, what, length = 100) => { const out = []; parts[1].forEach(([at, o], k) => { if (o & what) out.push([at * length, (parts[1][k + 1]?.[0] ?? 1) * length]); }); return out.map((g) => g.map(Math.round).join('-')).join(); };
const main = { line: [[0, 0], [100, 0]] }, side = { line: [[50, 40], [50, 0]] }; // the side street comes from the south, to the right of who rides east
{ const [m, s] = bare([main, side]);
  check('where a side street joins, the line on its side stops and the others go on', `${gaps(m, RIGHT)}|${gaps(m, LEFT)}|${gaps(m, MIDDLE)}` === '47-54||', `${gaps(m, RIGHT)}|${gaps(m, LEFT)}|${gaps(m, MIDDLE)}`);
  check('and nothing of the side street is painted on the main one', [LEFT, MIDDLE, RIGHT].every((w) => /^3[67]-40$/.test(gaps(s, w, 40))), [LEFT, MIDDLE, RIGHT].map((w) => gaps(s, w, 40)).join('|')); }
check('a bridge across takes no paint away', gaps(bare([main, { ...side, bridge: 16 }])[0], RIGHT) === '');
check('nor does the street that goes on from the end', bare([main, { line: [[100, 0], [200, 0]] }]).every((s) => s[1].length === 1 && !s[1][0][1]));
check('a street without paint breaks the line at the edge, not the dashes', (([m]) => gaps(m, RIGHT) === '47-54' && !gaps(m, MIDDLE))(bare([main, { ...side, line: [[50, 40], [50, -0.1]], painted: false, rank: 7 }])));

{ const until = gaps(bare([main, { line: [[0, 6], [100, 6]], wide: [4, 2] }])[0], RIGHT); check('beside a street that grows narrow the line begins again', until === '0-43' || until === '0-44', until); }

// ---------- The real ones, on flat ground
const packed = zlib.gunzipSync(fs.readFileSync('public/data/outskirts.bin')), data = read(packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.byteLength));
const [west, south, east, north] = JSON.parse(fs.readFileSync('public/data/meta.json')).extent_m, out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const up = (x, z, to) => { to[0] = to[2] = 0; to[1] = 1; };
const streets = (await streetGeometries({ THREE, nearestRoad: () => null }, data, cityEnds(readLayer('roads').segments, out), () => 0, up, out, () => {})).filter((g) => g.name === 'streets');
const lines = []; // [x0, z0, x1, z1, length] of every piece of a line along an edge
const folded = [], quads = [], silent = []; // silent: [x, z, length], the middle of an edge without its line
let pieces = 0;
for (const { index, attributes: { position: { array: p }, lane: { array: lane } } } of streets) for (let i = 0; i < index.count; i += 6) {
  const [a, b, c] = index.array.slice(i, i + 3), d = index.array[i + 5], at = (v) => [p[v * 3], p[v * 3 + 2]], z = lane[c * 3 + 2];
  if (z >= 0) quads.push([a, b, d, c].map(at)); // not paths and beds
  if (z <= 0) continue; // no paint
  pieces++;
  const [A, B, C, D] = [a, b, c, d].map(at), turn = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]);
  if (turn(A, B, C) * turn(C, B, D) < -1e-4) folded.push(`${A.map(Math.round)}`);
  const wide = z % BARE, k = FROM_EDGE / (2 * wide), o = Math.floor(z / BARE), mix = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t];
  for (const [bit, t] of [[LEFT, k], [RIGHT, 1 - k]]) if (o & bit) { const [p, q] = [mix(A, B, t), mix(C, D, t)]; silent.push([...mix(p, q, 0.5), Math.hypot(q[0] - p[0], q[1] - p[1])]); }
  if (!(o & LEFT)) lines.push([...mix(A, B, k), ...mix(C, D, k)]);
  if (!(o & RIGHT)) lines.push([...mix(A, B, 1 - k), ...mix(C, D, 1 - k)]);
}
const bridges = [...mappedLines(data)].filter(([s]) => data.way.kind[s] & 16).flatMap(([, kind, line]) => line.slice(1).map((p, i) => [...line[i], ...p, data.widths[kind] / 2]));
const cells = new Map();
let crossings = 0;
const where = [];
lines.forEach(([a, b, c, d], n) => {
  const seen = new Set();
  for (let x = Math.floor(Math.min(a, c) / 20); x <= Math.floor(Math.max(a, c) / 20); x++) for (let z = Math.floor(Math.min(b, d) / 20); z <= Math.floor(Math.max(b, d) / 20); z++) {
    const key = `${x},${z}`, cell = cells.get(key) ?? [];
    for (const m of cell) if (!seen.has(m)) {
      seen.add(m);
      const [e, f, g, h] = lines[m], over = (c - a) * (h - f) - (d - b) * (g - e), s = ((e - a) * (h - f) - (f - b) * (g - e)) / over, t = ((e - a) * (d - b) - (f - b) * (c - a)) / over;
      // Not where two only touch, end to end.
      const lengths = [Math.hypot(c - a, d - b), Math.hypot(g - e, h - f)], inner = (v, l) => v * l > 0.5 && (1 - v) * l > 0.5;
      const x = a + (c - a) * s, y = b + (d - b) * s;
      if (inner(s, lengths[0]) && inner(t, lengths[1]) && !bridges.some(([x0, z0, x1, z1, half]) => distSqToSegment(x, y, x0, z0, x1, z1) < (half + 1) ** 2)) { crossings++; where.push(`${(a + (c - a) * s).toFixed(0)},${(b + (d - b) * s).toFixed(0)}`); }
    }
    cells.set(key, cell); cell.push(n);
  }
});
const CROSSINGS = 10, FOLDS = 25, LOST = 100; // 4 and 12 on 29 December; 130 crossings if every line were painted. What is left are hairpins and ends of streets on top of each other in the data
check('painted lines that run across each other', crossings <= CROSSINGS, `${crossings} of ${lines.length} pieces, at most ${CROSSINGS}: ${where.slice(0, 12).join(' ')}`);
check('pieces folded back on themselves', folded.length <= FOLDS && pieces > 15000, `${folded.length} of ${pieces}, at most ${FOLDS}: ${folded.slice(0, 12).join(' ')}`);
// Where a line is left out, another street must lie there. Each lies on its own street too: two.
const tiles = new Map(), holds = (quad, x, z) => { const s = quad.map(([a, b], i) => { const [c, d] = quad[(i + 1) % 4]; return (c - a) * (z - b) - (d - b) * (x - a); }); return s.every((v) => v >= 0) || s.every((v) => v <= 0); };
for (const q of quads) { const [xs, zs] = [0, 1].map((k) => q.map((p) => Math.floor(p[k] / 20))); for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let z = Math.min(...zs); z <= Math.max(...zs); z++) { const key = `${x},${z}`; if (!tiles.has(key)) tiles.set(key, []); tiles.get(key).push(q); } }
const lost = silent.filter(([x, z]) => tiles.get(`${Math.floor(x / 20)},${Math.floor(z / 20)}`).filter((q) => holds(q, x, z)).length < 2), metres = (list) => list.reduce((sum, [, , l]) => sum + l, 0);
check('lines are left out only where another street lies', metres(lost) < LOST, `${metres(lost).toFixed(0)} of ${metres(silent).toFixed(0)} m, less than ${LOST}: ${lost.sort((a, b) => b[2] - a[2]).slice(0, 8).map((p) => p.map(Math.round)).join(' ')}`);
await vite.close();
process.exit(bad ? 1 : 0);
