// Every tram track goes on where it ends. The map lacks the tracks that share their line with a bus lane (pipeline/planned_tracks.py adds them), and so a whole
// street once had none: Norra Hamngatan. Tracks end at the edge of the map, in the depots' sheds and at the museum's.
// Usage: node tests/track-ends.mjs   (reads the data only)
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

const LIMIT = 80; // 69 on 26 December, most of them in depots and at the edge
// The added tracks: where each begins, a point on it, and where it ends.
const ADDED = [
  [[-777, 772], [-762, 714], [-720, 601]], [[588, -44], [536, -44], [493, -42]], [[493, -42], [478, -44], [467, -46]], [[467, -46], [410, -53], [336, -54]],
  [[336, -54], [334, -53], [332, -52]], [[332, -52], [182, -8], [83, 22]], [[89, 23], [176, -1], [281, -34]],
];
const tracks = readLayer('roads').segments.filter((s) => s.t === 'rail' && s.c === 'tram').map((s) => flatToXZArray(s.p));
const joins = (x, z, own) => tracks.some((p) => {
  if (p === own) return false;
  for (let i = 0; i < p.length - 2; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < 0.3 ** 2) return true;
  return false;
});
const loose = tracks.flatMap((p) => [p.slice(0, 2), p.slice(-2)].filter(([x, z]) => !joins(x, z, p)));
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const near = ([x, z]) => loose.filter((q) => Math.hypot(q[0] - x, q[1] - z) < 3).map((q) => q.join(' '));
const runs = ([from, on, to]) => tracks.some((p) => {
  const near = ([x, z], i) => Math.hypot(p.at(i) - x, p.at(i + 1) - z) < 3;
  return near(from, 0) && near(to, -2) && p.some((_, i) => i % 2 === 0 && i < p.length - 2 && distSqToSegment(...on, p[i], p[i + 1], p[i + 2], p[i + 3]) < 3 ** 2);
});
const missing = ADDED.filter((t) => !runs(t)), torn = ADDED.flatMap(([from, , to]) => [...near(from), ...near(to)]);
check('the tracks in bus lanes are there', !missing.length, missing.map((t) => t.join(' - ')).join('; ') || ADDED.length);
check('they are joined at both ends', !torn.length, torn.join('; ') || 'no loose end');
check('loose ends', loose.length <= LIMIT, `${loose.length}, limit ${LIMIT}`);
process.exit(failed ? 1 : 0);
