// Where the floor of a garage beyond the city's border stands: level with the ground before its gates (T62).
// The game puts the floor of a low building between its lowest and its highest corner. On a slope the gates then lie in the bank, or the garage
// stands high above its drive, with gates that extrude.js stretches down to it.
// The gates are where the game puts them: garage-lanes.js and shedDoors() say so here too. Where the gates look downhill, SHOWS of the wall stays above the ground, as tests/doors.mjs asks.
// A garage dug into the bank stays level with the street all the same (`dug` in its look: toltorp-garages.js).
// For which garages: AREAS in src/buildings/districts/garage-floors.js. Keep those that have a floor from another file (floors-molndal.js) out of it.
// Usage: node pipeline/garage_floors.mjs [public/data]   (again after a change of the ground, the houses or the streets). Writes src/buildings/districts/floors-garages.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { classify, isLow, settleHeights } from '../src/buildings/classify.js';
import { findLanes } from '../src/buildings/garage-lanes.js';
import { facing, shedDoors } from '../src/buildings/openings.js';
import { wallsAhead } from '../src/buildings/party.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { isOurs } from '../src/buildings/districts/garage-floors.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { terrainField } from '../src/core/terrain-mesh.js';

const SHOWS = 0.46, EAVES = 0.55; // share of a wall above the ground at its highest corner, a little more than doors.mjs asks for: the floors are rounded; m that the eaves of a gabled one lie lower than its height says, at most; of one traced off the photo more, up to half its height, which leaves two with 34 and 37 %
const LEAST = 0.25; // m that the gates have to be off the ground, up or down

const folder = process.argv[2] || 'public/data', read = (name) => readFileSync(`${folder}/${name}`), json = (name) => JSON.parse(read(name));
const unzip = (name) => { const b = gunzipSync(read(name)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const { heightAt } = terrainField(json('terrain.json'), unzip('terrain.bin'), unzip('terrain-fine.bin'));
const { buildings } = json('buildings.json');
settleHeights({ stats: {} }, buildings); // their looks, and how high the game makes those of unknown height
findLanes(buildings, json('roads.json').segments, json('far-lanes.json').lanes);
const ahead = wallsAhead(buildings);

const rows = [];
let looked = 0;
for (const b of buildings) {
  if (!isOurs(b)) continue;
  const [x, z] = boxMiddle(b.r[0]);
  looked++;
  const r = orient(b.r[0], true), n = r.length;
  const area = b.r.reduce((sum, ring, i) => sum + signedArea(orient(ring, i === 0)), 0);
  const look = LOOKS[b.look], told = look?.gates;
  if (!(b.lane || told) || !isLow(b, classify(b, b.h / 10, area, Math.hypot(r[0], r[1]))) || look?.doors) continue; // no gates, or their side is left to chance
  const on = (i, along) => [r[i] + (r[(i + 2) % n] - r[i]) * along, r[i + 1] + (r[(i + 3) % n] - r[i + 1]) * along]; // a point along a wall, 0..1
  const clear = (i) => { // as in extrude.js: nothing right before the wall, nor within 2 m
    const [x, y] = on(i, 0.5), dx = r[(i + 2) % n] - r[i], dy = r[(i + 3) % n] - r[i + 1], l = Math.hypot(dx, dy), [u, v] = [dy / l, -dx / l];
    return !ahead(x, y, u, v) && !ahead(x + u * 2, y + v * 2, u, v);
  };
  const gates = told ? [facing(r, told)] : shedDoors(r, { garage: true, row: b.c === 'garages', area, rnd: 0, lane: b.lane, clear });
  if (!gates.length) continue;
  const corners = Array.from({ length: n / 2 }, (_, i) => heightAt(r[2 * i], -r[2 * i + 1])), low = Math.min(...corners), high = Math.max(...corners);
  const before = gates.flatMap((i) => [0.2, 0.35, 0.5, 0.65, 0.8].map((along) => on(i, along)).map(([x, y]) => heightAt(x, -y)));
  const ground = before.reduce((a, h) => a + h, 0) / before.length, game = low + (high - low) * 0.6; // as in extrude.js
  const floor = look?.dug ? ground : Math.max(ground, high - (b.h / 10 - EAVES) * (1 - SHOWS));
  if (Math.abs(floor - game) > LEAST) rows.push(`[${x.toFixed(1)}, ${z.toFixed(1)}, ${floor.toFixed(1)}]`);
}
const lines = Array.from({ length: Math.ceil(rows.length / 8) }, (_, k) => `  ${rows.slice(8 * k, 8 * k + 8).join(', ')},\n`);
writeFileSync(new URL('../src/buildings/districts/floors-garages.js', import.meta.url), `// Written by pipeline/garage_floors.mjs: the middle of a garage, x east and z south in m, and the height of its floor in the game, m.\nexport default [\n${lines.join('')}];\n`);
console.log(`${rows.length} of ${looked} garages`);
