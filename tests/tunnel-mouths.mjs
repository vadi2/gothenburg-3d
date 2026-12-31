// Highways and railways that sink into a cutting and enter a tunnel, checked over the whole city. No browser or build needed: node tests/tunnel-mouths.mjs
import { readFileSync } from 'node:fs';
import { cutHoles, findTrenches } from '../src/core/trenches.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const { segments } = JSON.parse(readFileSync(new URL('../public/data/roads.json', import.meta.url)));
for (const s of segments) delete s.fl; // the ground here is an invented one, and underpasses lie as deep as measured: tests/underpasses.mjs
const length = (list) => list.reduce((n, { p }) => { for (let i = 2; i < p.length; i += 2) n += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10; return n; }, 0);
const highways = () => segments.filter((s) => s.t === 'road' && (s.c === 'motorway' || s.c === 'trunk'));
const railways = () => segments.filter((s) => s.t === 'rail' && s.c === 'standard_gauge');
const before = length(highways()), tracks = length(railways());
const T = findTrenches(segments, { ground: (x, z) => 20 + x / 100 + z / 200 }), after = length(highways());
check('nearly every mouth of a tunnel gets a cutting', T.mouths > 30 && T.skipped <= 2, `${T.mouths - T.skipped} of ${T.mouths}`);
check('most railway tunnels get one too', T.rails.mouths >= 16 && T.rails.mouths - T.rails.skipped >= 0.55 * T.rails.mouths, `${T.rails.mouths - T.rails.skipped} of ${T.rails.mouths}`);
check('cutting the tracks loses none of them', Math.abs(length(railways()) - tracks) < 5, `${(length(railways()) - tracks).toFixed(1)} m of ${Math.round(tracks)}`);
check('cutting the roads loses none of them', Math.abs(after - before) < 5, `${(after - before).toFixed(1)} m of ${Math.round(before)}`);

let steepest = 0, deepest = 0, step = 0, turn = 0, odd = 0;
const ends = new Map();
for (const { s, pts } of T.runs) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z);
    if (l > 1) steepest = Math.max(steepest, Math.abs(b.depth - a.depth) / l);
    turn = Math.max(turn, Math.acos(Math.min(1, a.nx * b.nx + a.nz * b.nz)));
  }
  for (const q of pts) { deepest = Math.max(deepest, q.depth); if (!Number.isFinite(q.y + q.nx + q.nz + q.d) || Math.abs(Math.hypot(q.nx, q.nz) - 1) > 1e-6) odd++; }
  for (const [i, q] of [[0, pts[0]], [s.p.length - 2, pts.at(-1)]]) { const k = `${s.p[i]},${s.p[i + 1]}`; ends.set(k, [...(ends.get(k) ?? []), q]); }
}
for (const l of ends.values()) for (const q of l) step = Math.max(step, Math.abs(q.y - l[0].y));
check('no ramp is steeper than 14 %', steepest < 0.14, `${(100 * steepest).toFixed(1)} %`);
check('lorries fit below the ground', deepest > 5.5, `${deepest.toFixed(1)} m`);
check('one piece of road ends as high as the next begins', step < 0.05, `${step.toFixed(3)} m`);
check('no walls fold over in a bend', turn < 1, `${turn.toFixed(2)} rad`);
let widest = 0; // how much half the width changes per metre
for (const { pts } of T.runs) for (let i = 1; i < pts.length; i++) widest = Math.max(widest, Math.abs(pts[i].hw - pts[i - 1].hw) / Math.max(3, Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)));
check('a cutting changes width along a slope, not in one step', widest < 0.2, `${widest.toFixed(2)} m per m`);
let kink = 0; // how much the slope of a road changes from one sample to the next
for (const { pts, tube, rail } of T.runs) if (!tube && !rail) for (let i = 2; i < pts.length; i++) {
  const [a, b] = [i - 1, i].map((j) => (pts[j].depth - pts[j - 1].depth) / Math.max(1, Math.hypot(pts[j].x - pts[j - 1].x, pts[j].z - pts[j - 1].z)));
  kink = Math.max(kink, Math.abs(b - a));
}
check('no road goes down in steps', kink < 0.12, `the slope changes by ${(100 * kink).toFixed(1)} points at most from one sample to the next`);
check('every sample is a place with a direction', odd === 0, `${odd} odd`);

// Where the road comes up to the ground, the cutting ends level with it.
let lip = 0;
for (const { s, pts, tube } of T.runs) if (!tube) for (const [i, q] of [[0, pts[0]], [s.p.length - 2, pts.at(-1)]]) if (ends.get(`${s.p[i]},${s.p[i + 1]}`).length === 1) lip = Math.max(lip, q.depth);
check('every ramp comes up to the ground', lip < 0.1, `${lip.toFixed(2)} m`);

// Where the lanes of two sunk roads run together, or run on to a street on the ground, no wall may stand between them.
const walls = [];
for (const { s, pts, hw, tube, rail } of T.runs) if (!tube && !rail) for (const p of pts) {
  if (p.d < 1) continue;
  const q = T.at(p.x, p.z, false, T.runs.find((r) => r.pts === pts), hw - 0.4);
  const past = q && [q.run.pts[0], q.run.pts.at(-1)].some((e) => Math.hypot(e.x - q.x, e.z - q.z) < 0.01); // that one has ended before here
  if (q && !past && !q.run.rail && q.d > 1 && Math.abs(q.y - q.base + p.depth) > 0.3) walls.push(`${Math.round(p.x)},${Math.round(p.z)}`);
  if (p.depth > 0.3 && T.level(p.x, p.z, hw - 1.8)) walls.push(`${Math.round(p.x)},${Math.round(p.z)} ${s.n ?? ''}`);
}
check('roads that run together are equally deep', walls.length === 0, `${walls.length} places ${walls.slice(0, 5).join(' ')}`);

// No track that stays on the ground runs across the open cutting of another one.
let hanging = 0;
for (const s of railways()) if (!s.sunk && !s.tu && !s.br) for (let i = 0; i + 3 < s.p.length; i += 2) {
  const [ax, ay, bx, by] = s.p.slice(i, i + 4), n = Math.ceil(Math.hypot(bx - ax, by - ay) / 20);
  for (let k = 0; k <= n; k++) { const q = T.at((ax + (bx - ax) * k / n) / 10, -(ay + (by - ay) * k / n) / 10, false, null, 1); if (q?.run.rail && q.base - q.y > 0.5) hanging++; }
}
check('no track hangs over the cutting of another', hanging === 0, `${hanging} places`);

// Right behind a portal, above the tunnel, there is ground to ride on: also beside the middle, where the open part is as near.
let drops = 0, portals = 0;
for (const { pts } of T.runs) for (let i = 0; i + 1 < pts.length; i++) {
  const [a, b] = pts[i].d < pts[i + 1].d ? [pts[i], pts[i + 1]] : [pts[i + 1], pts[i]]; // a: further in
  if (a.d >= -0.5 || b.d < 0) continue;
  portals++;
  const l = Math.hypot(a.x - b.x, a.z - b.z), f = 1 / l;
  for (const o of [-0.6, 0, 0.6]) {
    const q = T.at(b.x + (a.x - b.x) * f + b.nx * b.hw * o, b.z + (a.z - b.z) * f + b.nz * b.hw * o);
    if (q && q.d < 0.25) drops++; // further out is the ramp of a road beside this one, which is open there
  }
}
check('nobody falls through the roof behind a portal', portals > 10 && drops === 0, `${drops} of ${portals * 3} places`);

// A hole cut into a sheet of triangles has exactly the size of its outline, and nothing is left inside it.
const pos = [], tone = [], idx = [], N = 21, at = (i, j) => i * N + j;
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { pos.push(i * 10 - 100, i * 0.5, j * 10 - 100); tone.push(i / N); }
for (let i = 0; i + 1 < N; i++) for (let j = 0; j + 1 < N; j++) idx.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
const quads = [[-33, -4, 1, -7, 3, 5, -31, 6], [1, -7, 40, 13, 36, 22, 3, 5]]; // two that share an edge
const flat = (q) => { let a = 0; for (let i = 0; i < 8; i += 2) a += q[i] * q[(i + 3) % 8] - q[(i + 2) % 8] * q[i + 1]; return Math.abs(a) / 2; };
const made = cutHoles(quads, [{ array: Float32Array.from(pos), size: 3 }, { array: Float32Array.from(tone), size: 1 }], [Uint32Array.from(idx)]);
const [p, t] = made.attrs, [list] = made.lists;
let area = 0, down = 0, off = 0;
for (let i = 0; i < list.length; i += 3) {
  const [a, b, c] = [list[i], list[i + 1], list[i + 2]], up = ((p[3 * b + 2] - p[3 * a + 2]) * (p[3 * c] - p[3 * a]) - (p[3 * b] - p[3 * a]) * (p[3 * c + 2] - p[3 * a + 2])) / 2;
  area += up;
  if (up < -1e-4) down++;
  for (const v of [a, b, c]) off = Math.max(off, Math.abs(p[3 * v + 1] - (p[3 * v] + 100) / 20), Math.abs(t[v] - (p[3 * v] + 100) / 10 / N));
}
const want = 200 * 200 - quads.reduce((n, q) => n + flat(q), 0);
check('a hole is as large as its outline', Math.abs(area - want) < 0.1, `${area.toFixed(2)} m2 left, ${want.toFixed(2)} expected`);
check('its edges keep the height and colour of the ground, facing up', down === 0 && off < 1e-3, `${down} face down, ${off.toExponential(1)} off`);
process.exit(failed ? 1 : 0);
