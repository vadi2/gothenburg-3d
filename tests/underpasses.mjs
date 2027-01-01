// The underpasses for bikes and walkers, and the short tunnels of streets, on the ground the game has: built where they were measured, high enough inside, and ridden down to and up again without a step.
// Needs no browser: node tests/underpasses.mjs. If it fails because heights or paths have changed: `python3 -I pipeline/underpasses.py public/data data-raw`, then level_streets.py.
import { readFileSync } from 'node:fs';
import { openPlan, packPlan } from '../src/bridges/plan.js';
import { buildShore } from '../src/bridges/shore.js';
import { cycleNetwork } from '../src/cyclists/network.js';
import { distSqToSegment } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { findTrenches } from '../src/core/trenches.js';
import { inflate } from '../src/core/unpack.js';
import { HEADROOM, STREET_HEADROOM } from '../src/core/underpasses.js';

const PATHS = new Set(['cycleway', 'path', 'footway', 'pedestrian']);
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const read = (name) => JSON.parse(readFileSync(new URL(name, data)));
const { segments } = read('roads.json'), ground = (x, z) => land.heightAt(x, z);
// The bridges come first, as in the game: some streets and tracks above an underpass are low decks.
const plan = openPlan(packPlan({ segments, shore: buildShore(read('water.json').water, read('meta.json').extent_m, ground), ground, tracks: read('beyond-rails.json').tracks }), segments), was = new Map([...plan.owned].filter((s) => PATHS.has(s.c)).map((s) => [s, s.p]));
const length = (p) => { let n = 0; for (let i = 2; i < p.length; i += 2) n += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10; return n; };
const paths = () => segments.filter((s) => s.t === 'road' && PATHS.has(s.c)).reduce((n, s) => n + length(s.p), 0);
const long = segments.filter((s) => s.fl).map((s) => length(s.p)), measured = long.length, before = paths();
const T = findTrenches(segments, { ground, owns: (s) => plan.owned.has(s) }), { runs } = T.underpasses, tubes = runs.filter((r) => r.tube);

const places = { Klippan: [-2573, 1144], Oscarsleden: [-3303, 1922], Ullevigatan: [1407, -16], Lundbyleden: [-707, -1349], Sofierogatan: [1840, 1585], 'Munkebäcks Allé': [3448, -1628] }, near = ([x, z], kind = 'path') => tubes.some((t) => t[kind] && t.pts.some((q) => Math.hypot(q.x - x, q.z - z) < 25));
const e6 = [ground(1857, 1611), ground(1874, 1677)];
const missing = Object.keys(places).filter((k) => !near(places[k]));
check('the measured underpasses are there', tubes.length >= 16 && !missing.length, `${tubes.length} of ${measured}, ${missing.length ? `without ${missing.join(', ')}` : 'the busiest among them'}`);
check('the E6 lies as high as it was measured above Sofierogatan, 12.7 m, and south of it, 13.9 m', Math.abs(e6[0] - 12.7) < 0.5 && Math.abs(e6[1] - 13.9) < 0.5, `${e6.map((y) => y.toFixed(1)).join(' and ')} m`);
// Ordinary streets: through a hill, and twice under a highway, at Banehagsgatan with the cycle path beside it. Almedalsvägen passes below a bridge on level ground, and is no tunnel.
const drives = { Solhusgatan: [3426, 3403], Otterklintsvägen: [-3930, 2430], Banehagsgatan: [-3447, 2081], 'the cycle path beside it': [-3444, 2077] }, undug = Object.keys(drives).filter((k) => !near(drives[k], k.startsWith('the') ? 'path' : 'street')), high = tubes.filter((t) => t.street).map((t) => Math.min(...t.pts.map((q) => q.depth)));
check('streets go through their short tunnels', !undug.length && high.length >= 3 && Math.min(...high) > STREET_HEADROOM + 0.1, `${undug.length ? `without ${undug.join(', ')}` : `${high.length} of them`}, ${Math.min(...high).toFixed(2)} m from the floor to the ground above at least`);
// A street lies as low under a short bridge as it was measured, and doesn't heave up between the banks (pipeline/under_bridges.py): x, z, and its height there.
const below = { 'Högsbogatan by Marklandsgatan': [-2124, 3710, 19.8], 'Högsboleden, southwards': [-1883, 3656, 13.3], 'Högsboleden, northwards': [-1893, 3655, 13.4], 'the cycle path at Per Dubbsgatan': [-843, 2277, 13.1], 'the one east of it': [-808, 2309, 15.3], 'the path at Lillkullegatan': [2532, 834, 13.5], 'the trams there': [2528, 846.3, 14], 'the cycle path at Hjalmar Brantingsplatsen': [-1305, -1489, 1.8], 'Gamlestadsvägen, southwards': [2498, -1850, 0], 'Gamlestadsvägen, northwards': [2488, -1854, 0] };
const heaved = Object.entries(below).map(([k, [x, z, y]]) => [k, ground(x, z) - y]).filter(([, by]) => Math.abs(by) > 0.5);
check('streets below short bridges do not heave up', !heaved.length, heaved.map(([k, by]) => `${k}: ${by.toFixed(1)} m off`).join(', ') || `${Object.keys(below).length} of them`);
check('Almedalsvägen goes on below the bridge', !segments.some((s) => s.n === 'Almedalsvägen' && s.tu), 'no tunnel');
// The path lies almost a metre higher than the street beside it: it may not hang over the lanes, nor leave a gap.
const shared = tubes.filter((t) => !t.street && Math.hypot(t.pts[0].x + 3444, t.pts[0].z - 2077) < 30).flatMap((t) => t.pts.filter((q) => q.d < -0.5)), aside = shared.map((q) => { const s = T.at(q.x + q.nx * -q.hw, q.z + q.nz * -q.hw, true, T.at(q.x, q.z, true)?.run, 1); return s?.run.street ? s.off - s.hw : NaN; });
check('the cycle path beside Banehagsgatan ends where the street does', shared.length > 4 && aside.every((d) => Math.abs(d) < 0.15), `${aside.map((d) => d.toFixed(2)).join(' ')} m between them`);
const bank = ground(1863, 1586), steps = ground(2243, 2450);
check('the bank lies on the underpass at Sofierogatan, and the ground by the steps at Sankt Sigfridsgatan stays up', bank > 9.5 && steps > 10, `${bank.toFixed(1)} m, at least 9.5, and ${steps.toFixed(1)} m, at least 10`);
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

// Whatever lies at the height of the ground lies beside the open part, not across it.
const DRIVEN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service']);
const pit = runs.filter((r) => !r.tube).flatMap(({ pts }) => pts.flatMap((q, i) => (i && Math.min(q.depth, pts[i - 1].depth) > 0.3 ? [[pts[i - 1], q]] : []))), over = new Set();
const goesOn = (s, x, z) => [0, s.p.length - 2].some((i) => ends.has(`${s.p[i]},${s.p[i + 1]}`) && Math.hypot(s.p[i] / 10 - x, -s.p[i + 1] / 10 - z) < 2); // the end of a way up, where the path goes on
/** Whether (x, z) lies beyond the end of a street that goes on there as a way down to its own tunnel. i: where the piece asked for ends. */
const past = (s, i, x, z) => [[2, 0, 2], [s.p.length - 2, s.p.length - 2, s.p.length - 4]].some(([at, e, o]) => i === at && ends.has(`${s.p[e]},${s.p[e + 1]}`) && (x - s.p[e] / 10) * (s.p[e] - s.p[o]) - (z + s.p[e + 1] / 10) * (s.p[e + 1] - s.p[o + 1]) > 0);
for (const s of segments) if (!s.tu && !s.sunk && !s.br && (s.t === 'rail' || DRIVEN.has(s.c) || PATHS.has(s.c) || s.c === 'steps')) {
  const drive = s.t === 'rail' || DRIVEN.has(s.c), half = s.t === 'rail' ? 1 : drive ? roadWidth(s) / 2 - 0.5 : 0; // a wall may stand on the very edge of a street beside it; of a path only its middle: beside a mouth its edge may be cut off
  for (let i = 2; i < s.p.length; i += 2) {
    const [ax, az, bx, bz] = [s.p[i - 2] / 10, -s.p[i - 1] / 10, s.p[i] / 10, -s.p[i + 1] / 10], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5) || 1;
    for (const [a, b] of pit) {
      if (Math.max(Math.min(a.x, b.x) - Math.max(ax, bx), Math.min(ax, bx) - Math.max(a.x, b.x), Math.min(a.z, b.z) - Math.max(az, bz), Math.min(az, bz) - Math.max(a.z, b.z)) > 12) continue;
      if (drive) for (const [q, o] of [[a, 0], [a, a.hw], [a, -a.hw], [b, 0], [b, b.hw], [b, -b.hw]]) { if (!past(s, i, q.x + q.nx * o, q.z + q.nz * o) && distSqToSegment(q.x + q.nx * o, q.z + q.nz * o, ax, az, bx, bz) < half * half) over.add(`${s.c} ${say(q)}`); }
      for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (goesOn(s, x, z)) continue; const t = (x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z); if (t > 0 && t < (b.x - a.x) ** 2 + (b.z - a.z) ** 2 && distSqToSegment(x, z, a.x, a.z, b.x, b.z) < (a.hw - 0.3) ** 2) over.add(`${s.c} ${Math.round(x)},${Math.round(z)}`); }
    }
  }
}
check('no street, track or path hangs over a way up', over.size === 0, [...over].slice(0, 6).join('; ') || 'none');
check('a tunnel that is not built stays as long as it was drawn', segments.filter((s) => s.fl).every((s) => long.some((l) => Math.abs(length(s.p) - l) < 0.3)), `${segments.filter((s) => s.fl).length} of them`);
check('paths that belong to a bridge stay whole', [...was].every(([s, p]) => s.p === p), `${was.size} of them`);

// Other cyclists ride through too.
const net = cycleNetwork(segments);
let found; do found = net.next(); while (!found.done);
const under = new Set(found.value.edges.filter((e) => e.under).map((e) => (e.xz[0] < e.xz.at(-2) ? [...e.xz.slice(0, 2)] : [...e.xz.slice(-2)]).map(Math.round).join())), rideable = tubes.filter((t) => t.s.c === 'cycleway').length;
check('cyclists ride through those on their routes', under.size >= 3, `${under.size} of ${rideable}`);

// Two tunnels that share a path, whichever way it is drawn: one is built, or both, but never across each other. Made up, as the city has none today.
{
  const road = (c, p, more = {}) => ({ t: 'road', c, p: p.map((v) => Math.round(v * 10)), ...more }), tunnel = (p) => road('cycleway', p, { tu: 1, lv: -1, fl: [20, 20] });
  const highway = () => [road('motorway', [-3000, 0, -2800, 0], { tu: 1, lv: -1 }), road('motorway', [-2800, 0, -2000, 0])]; // without one, trenches.js has nothing to do
  const dig = (list) => findTrenches(list, { ground: () => 5 }).underpasses.runs;
  let bad = 0, worst = 0, built = 0;
  for (const back of [false, true]) for (const street of [10, 2, 0.5]) for (let gap = 30; gap <= 90; gap += 5) {
    const b = 20 + gap, list = [...highway(), road('cycleway', [-100, 0, 0, 0]), tunnel([0, 0, 20, 0]), road('cycleway', back ? [b, 0, 20, 0] : [20, 0, b, 0]), tunnel([b, 0, b + 20, 0]), road('cycleway', [b + 20, 0, b + 120, 0]),
      road('residential', [10, -100, 10, 100]), road('residential', [b + street, -100, b + street, 100])];
    const at = new Map();
    for (const { s, pts, tube } of dig(list)) { if (tube) built++; for (const [i, q] of [[0, pts[0]], [s.p.length - 2, pts.at(-1)]]) at.set(`${s.p[i]},${s.p[i + 1]}`, [...(at.get(`${s.p[i]},${s.p[i + 1]}`) ?? []), q]); }
    if (list.some((s) => s.p.length < 4) || [...at.values()].some((l) => (l.length > 1 ? Math.abs(l[0].y - l[1].y) > 0.05 : l[0].depth > 0.1))) bad++;
  }
  for (const back of [false, true]) for (const street of [10, 0.5]) for (const { tube, pts } of dig([...highway(), road('cycleway', [-100, 0, 0, 0]), tunnel([0, 0, 20, 0]), road('cycleway', back ? [120, 0, 20, 0] : [20, 0, 120, 0]),
    road('residential', [20 - street, -100, 20 - street, 20]), tunnel([75, 20, 75, 40]), road('cycleway', [75, 20, 75, -80]), road('cycleway', [75, 40, 75, 140]), road('residential', [30, 30, 200, 30])])) {
    if (!tube) for (const q of pts) if (Math.abs(q.x - 75) < 1 && Math.abs(q.z) < 4) worst = Math.max(worst, q.depth);
  }
  let loops = 0;
  for (const back of [false, true]) for (let far = 50; far <= 90; far += 10) { // one path from mouth to mouth, across the street further on
    const p = [0, 0, 0, far, 20, far, 20, 0], list = [...highway(), tunnel([0, 0, 20, 0]), road('cycleway', back ? [20, 0, 20, far, 0, far, 0, 0] : p), road('residential', [10, -200, 10, 200])];
    try { dig(list); if (list.some((s) => s.p.length < 4)) loops++; } catch { loops++; }
  }
  check('a path from one mouth round to the other is not dug twice', loops === 0, `${loops} of 10 layouts`);
  check('two tunnels in a row never dig up the path between them', built > 0 && bad === 0, `${bad} of 78 layouts, ${built} tunnels`);
  check('and no way up runs below a path that leads away from the other tunnel', worst < 0.3, `${worst.toFixed(2)} m`);
}
process.exit(failed ? 1 : 0);
