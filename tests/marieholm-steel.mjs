// The steel over the bridges at Marieholm: the railway runs inside its two boxes, its floor stays below the track, and neither their piers nor the arches stand in a street or on a path. The tracks into the yard's
// sheds lie on the ground. Needs no browser: node tests/marieholm-steel.mjs
import { readFileSync } from 'node:fs';
import { drawMarieholmSteel, inSteelBox, steelDecks } from '../src/bridges/marieholm-steel.js';
import { openPlan, packPlan } from '../src/bridges/plan.js';
import { buildShore } from '../src/bridges/shore.js';
import { distSqToSegment } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), json = (name) => JSON.parse(readFileSync(new URL(name, data)));
const packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { segments } = json('roads.json'), { heightAt } = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { decks } = openPlan(packPlan({ segments, shore: buildShore(json('water.json').water, json('meta.json').extent_m, heightAt), ground: heightAt, tracks: json('beyond-rails.json').tracks }), segments);
const lines = (s) => Array.from({ length: s.p.length / 2 - 1 }, (_, i) => [s.p[2 * i] / 10, -s.p[2 * i + 1] / 10, s.p[2 * i + 2] / 10, -s.p[2 * i + 3] / 10]);
const deckY = steelDecks(decks);
let highest = -Infinity, floors = 0; // of what lies across or beside the track, over it
const over = (tops) => { for (const [x, y, z] of tops) { floors++; highest = Math.max(highest, y - deckY(x, z, true)); } };
const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const solid = drawMarieholmSteel({
  beam: (a, b, w, h, colour) => { if (colour === 'girder') over([mid(a, b)].map(([x, y, z]) => [x, y + h, z])); },
  quad: (...q) => { if (q[12] === 'girder') over([mid(q.slice(0, 3), q.slice(9, 12)), mid(q.slice(0, 3), q.slice(6, 9))]); },
}, deckY, heightAt);
check('four piers, four feet and a kerb stop a rider', solid.filter((s) => s.kind === 'railing' && s.y < 2).length === 4 && solid.length === 9, `${solid.length} in all`);
check('the floor of the boxes lies below the track', floors > 100 && highest < 0, `${highest.toFixed(2)} m over it at most, ${floors} places`);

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
