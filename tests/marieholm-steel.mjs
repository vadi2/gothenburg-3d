// The steel over the bridges at Marieholm: the railway runs inside its two boxes, and neither their piers nor the feet of the arches stand in a street or on a path. The tracks into the yard's
// sheds lie on the ground. Needs no browser: node tests/marieholm-steel.mjs
import { readFileSync } from 'node:fs';
import { drawMarieholmSteel, inSteelBox } from '../src/bridges/marieholm-steel.js';
import { distSqToSegment } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { segments } = JSON.parse(readFileSync(new URL('../public/data/roads.json', import.meta.url)));
const lines = (s) => Array.from({ length: s.p.length / 2 - 1 }, (_, i) => [s.p[2 * i] / 10, -s.p[2 * i + 1] / 10, s.p[2 * i + 2] / 10, -s.p[2 * i + 3] / 10]);
const nothing = () => {}, solid = drawMarieholmSteel({ beam: nothing, quad: nothing }, () => 0, () => 0);
check('four piers and four feet stop a rider', solid.filter((s) => s.below !== undefined).length === 4 && solid.length === 8, `${solid.length} in all`);

let room = Infinity, where = '';
for (const s of segments) if (s.t === 'road') for (const [ax, az, bx, bz] of lines(s)) for (const { ring } of solid) for (let i = 0; i < 8; i += 2) for (let k = 0; k < 8; k++) {
  const t = k / 8, x = ring[i] + (ring[(i + 2) % 8] - ring[i]) * t, z = ring[i + 1] + (ring[(i + 3) % 8] - ring[i + 1]) * t, d = Math.sqrt(distSqToSegment(x, z, ax, az, bx, bz)) - roadWidth(s) / 2;
  if (d < room) { room = d; where = `${s.c} at ${x.toFixed(0)},${z.toFixed(0)}`; }
}
check('they stand beside the streets and paths', room > 0, `${room.toFixed(2)} m, ${where}`);

// A track that comes into a box leaves it at the other end, not through its side: 1.7 m on either side of it is a train.
let inside = 0, through = 0;
for (const s of segments) if (s.t === 'rail') for (const [ax, az, bx, bz] of lines(s)) {
  const l = Math.hypot(bx - ax, bz - az), nx = (bz - az) / l * 1.7, nz = (ax - bx) / l * 1.7;
  for (let d = 0; d < l; d++) {
    const x = ax + (bx - ax) * d / l, z = az + (bz - az) * d / l;
    if (!inSteelBox(x, z)) continue;
    inside++;
    if (!inSteelBox(x + nx, z + nz, 2) || !inSteelBox(x - nx, z - nz, 2)) through++;
  }
}
check('trains run inside the boxes', inside > 140 && !through, `${inside} m of track, ${through} m of it through a side`);

const yard = segments.filter((s) => s.t === 'rail' && s.tu && lines(s).some(([x, z]) => x > 3040 && x < 3720 && z < -1960 && z > -2180));
check('no track of the yard goes down into a trench before a shed', !yard.length, `${yard.length} sunk`);
process.exit(failed ? 1 : 0);
