// The underpasses for bikes and walkers, on the ground the game has: built where they were measured, high enough inside, and ridden down to and up again without a step.
// Needs no browser: node tests/underpasses.mjs. If it fails because heights or paths have changed: `python3 -I pipeline/underpasses.py public/data data-raw`, then level_streets.py.
import { readFileSync } from 'node:fs';
import { cycleNetwork } from '../src/cyclists/network.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { findTrenches } from '../src/core/trenches.js';
import { inflate } from '../src/core/unpack.js';
import { HEADROOM } from '../src/core/underpasses.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { segments } = JSON.parse(readFileSync(new URL('roads.json', data)));
const length = (p) => { let n = 0; for (let i = 2; i < p.length; i += 2) n += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10; return n; };
const PATHS = new Set(['cycleway', 'path', 'footway', 'pedestrian']), paths = () => segments.filter((s) => s.t === 'road' && PATHS.has(s.c)).reduce((n, s) => n + length(s.p), 0);
const measured = segments.filter((s) => s.fl).length, before = paths();
const T = findTrenches(segments, { ground: (x, z) => land.heightAt(x, z) }), { runs } = T.underpasses, tubes = runs.filter((r) => r.tube);

check('the measured underpasses are there', tubes.length >= 16, `${tubes.length} of ${measured}`);
check('cutting the paths loses none of them', Math.abs(paths() - before) < 5, `${(paths() - before).toFixed(1)} m of ${Math.round(before)}`);

let low = Infinity, steep = 0, step = 0, open = 0, short = 0;
const ends = new Map(), say = (q) => `${Math.round(q.x)},${Math.round(q.z)}`, at = {};
for (const r of runs) {
  const { s, pts, tube } = r;
  pts.forEach((q, i) => {
    if (tube && q.depth < low) { low = q.depth; at.low = say(q); }
    const b = pts[i + 1], l = b && Math.hypot(b.x - q.x, b.z - q.z), slope = l > 1 && Math.min(q.depth, b.depth) > 0.3 ? Math.abs(b.y - q.y) / l : 0;
    if (slope > steep) { steep = slope; at.steep = say(q); }
  });
  for (const [i, q] of [[0, pts[0]], [s.p.length - 2, pts.at(-1)]]) { const k = `${s.p[i]},${s.p[i + 1]}`; ends.set(k, [...(ends.get(k) ?? []), { q, tube, r }]); }
}
for (const [k, list] of ends) {
  for (const { q } of list) if (Math.abs(q.y - list[0].q.y) > step) { step = Math.abs(q.y - list[0].q.y); at.step = say(q); }
  if (list.length > 1 || runs.some((r) => !ends.get(k).some((e) => e.r === r) && r.pts.some((p) => Math.hypot(p.x - list[0].q.x, p.z - list[0].q.z) < 1.6 && Math.abs(p.y - list[0].q.y) < 0.3))) continue; // a path may end beside the one it joins
  if (list[0].tube) { short++; at.short = say(list[0].q); } else if (list[0].q.depth > open) { open = list[0].q.depth; at.open = say(list[0].q); }
}
check('nobody hits the ceiling', low > HEADROOM + 0.1, `${low.toFixed(2)} m from the floor to the road at least, ${at.low}`);
check('no way up is steeper than 16 %', steep < 0.16, `${(100 * steep).toFixed(1)} %, ${at.steep}`);
check('one piece of path ends as high as the next begins', step < 0.05, `${step.toFixed(3)} m, ${at.step}`);
check('every way up comes up to the ground', open < 0.1, `${open.toFixed(2)} m, ${at.open}`);
check('no mouth is without a way up', short === 0, `${short} are, ${at.short}`);

// Other cyclists ride through too.
const net = cycleNetwork(segments);
let found; do found = net.next(); while (!found.done);
const under = new Set(found.value.edges.filter((e) => e.under).map((e) => (e.xz[0] < e.xz.at(-2) ? [...e.xz.slice(0, 2)] : [...e.xz.slice(-2)]).map(Math.round).join())), rideable = tubes.filter((t) => t.s.c === 'cycleway').length;
check('cyclists ride through those on their routes', under.size >= 5, `${under.size} of ${rideable}`);
process.exit(failed ? 1 : 0);
