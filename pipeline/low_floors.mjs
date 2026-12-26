// Lifts low sheds and annexes, and two villas on steep ground, out of their slope (T73). The survey measures their eaves above the middle of their ground, so on a steep one a roof 1 to 2 m high lies in the grass like a sheet.
// SHOWS of the wall stays above the ground at the highest corner here. That is a choice, not measured: the real ones are dug in, on ground that the game knows only every 16 m.
// To add a place: a line in AREAS, run this, and in its settle() `const floor = houseAt(FLOORS, b.r[0]); if (floor) b.floor = floor[2];`.
// Usage: node pipeline/low_floors.mjs   (from the top folder; again after a change of the ground or the houses)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { classify, isLow, settleHeights } from '../src/buildings/classify.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { boxMiddle } from '../src/buildings/districts/settle.js';
import { terrainField } from '../src/core/terrain-mesh.js';

const AREAS = { tuve: [-3250, -3565, -1000, -2538] }; // west, north, east, south, x and z in m
const LOW = 32, SHOWS = 1.1; // dm, no house is higher that is lifted; m

const read = (name) => readFileSync(`public/data/${name}`), json = (name) => JSON.parse(read(name));
const unzip = (name) => { const b = gunzipSync(read(name)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const { heightAt } = terrainField(json('terrain.json'), unzip('terrain.bin'), unzip('terrain-fine.bin'));
const { buildings } = json('buildings.json');
settleHeights({ stats: {} }, buildings); // says which are huts
for (const [name, [west, north, east, south]] of Object.entries(AREAS)) {
  const rows = [];
  for (const b of buildings) {
    const r = b.r[0], [x, z] = boxMiddle(r);
    if (!b.e || b.h > LOW || x < west || x >= east || z < north || z >= south) continue;
    const corners = Array.from({ length: r.length / 2 }, (_, i) => heightAt(r[2 * i] / 10, -r[2 * i + 1] / 10)), low = Math.min(...corners), high = Math.max(...corners), drop = high - low;
    const rings = b.r.map((ring, i) => orient(ring, i === 0)), area = rings.reduce((sum, ring) => sum + signedArea(ring), 0), [a, c] = rings[0];
    const shed = area < 60 && isLow(b, classify(b, b.h / 10, area, Math.hypot(a, c)));
    const up = drop < 2 ? drop : Math.min(Math.max(2, drop * 0.6), 5), base = low + (shed ? drop * 0.6 : b.h / 10 + up < 2.95 ? 0 : up); // as in extrude.js
    if (base + b.h / 10 - high < SHOWS - 0.1) rows.push(`[${x.toFixed(1)}, ${z.toFixed(1)}, ${(high + SHOWS - b.h / 10).toFixed(1)}]`);
  }
  const lines = Array.from({ length: Math.ceil(rows.length / 8) }, (_, k) => `  ${rows.slice(8 * k, 8 * k + 8).join(', ')},\n`);
  writeFileSync(`src/buildings/districts/floors-${name}.js`, `// Written by pipeline/low_floors.mjs: the middle of a low building, x east and z south in m, and the height of its floor in the game, m.\nexport default [\n${lines.join('')}];\n`);
  console.log(`${name}: ${rows.length}`);
}
