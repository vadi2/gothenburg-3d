// Every tram track goes on where it ends. The map lacks the tracks that share their line with a bus lane (pipeline/planned_tracks.py adds them), and so a whole
// street once had none: Norra Hamngatan. Tracks end at the edge of the map, in the depots' sheds and at the museum's.
// Usage: node tests/track-ends.mjs   (reads the data only)
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

const LIMIT = 80; // 69 on 26 December, most of them in depots and at the edge
const JOINED = [[588, -44], [493, -42], [467, -46], [336, -54], [332, -52], [281, -34], [83, 22], [89, 23], [-777, 772], [-720, 601]]; // where the missing ones begin and end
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
const torn = JOINED.flatMap(near), ends = (at) => tracks.filter((p) => [p.slice(0, 2), p.slice(-2)].some(([x, z]) => Math.hypot(x - at[0], z - at[1]) < 3)).length;
check('the tracks in bus lanes are there, and joined at both ends', !torn.length && JOINED.every((at) => ends(at) > 1), torn.join('; ') || JOINED.map(ends).join(' '));
check('loose ends', loose.length <= LIMIT, `${loose.length}, limit ${LIMIT}`);
process.exit(failed ? 1 : 0);
