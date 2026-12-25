// Between the two halves of a street that leads to ramps lies an island, and it keeps out of the lanes. Without a browser, in a second.
// Usage: node tests/ramp-islands.mjs
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { plan } from '../src/features/ramp-islands.js';
import { readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const { segments } = readLayer('roads'), runs = plan(segments);
const metres = (name) => runs.filter((r) => r[0].s.n === name).reduce((sum, r) => sum + r.length - 1, 0);
for (const [name, least] of [['Leråkersmotet', 50], ['Cassiopejagatan', 100]]) check(metres(name) >= least, `${name} has ${metres(name)} m of island between its halves (if not: run pipeline/road_widths.py again)`);

const roads = segments.filter((s) => s.t === 'road' && !s.tu).map((s) => ({ s, xz: flatToXZArray(s.p), half: roadWidth(s) / 2 }));
const inLane = [], twice = [], all = runs.flat();
for (const q of all) {
  for (const { s, xz, half } of roads) {
    if (Math.abs((s.lv ?? 0) - (q.s.lv ?? 0)) > 0) continue;
    let d = Infinity;
    for (let i = 0; i + 3 < xz.length; i += 2) if (Math.min(xz[i], xz[i + 2]) < q.x + 15 && Math.max(xz[i], xz[i + 2]) > q.x - 15) d = Math.min(d, distSqToSegment(q.x, q.z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]));
    if (Math.sqrt(d) + 0.6 < half + q.w / 2) inLane.push(`${s.n ?? s.c} at ${q.x.toFixed(0)},${q.z.toFixed(0)}: ${(half + q.w / 2 - Math.sqrt(d)).toFixed(1)} m`);
  }
}
runs.forEach((a, i) => runs.slice(i + 1).forEach((b) => { if (a.some((p) => b.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 0.8))) twice.push(`${a[0].x.toFixed(0)},${a[0].z.toFixed(0)}`); }));
check(!inLane.length, `no island reaches into a road by more than 0.6 m${inLane.slice(0, 12).map((t) => `\n       ${t}`).join('')}`);
check(!twice.length, `none is laid twice ${twice.join(' ')}`);
process.exit(bad ? 1 : 0);
