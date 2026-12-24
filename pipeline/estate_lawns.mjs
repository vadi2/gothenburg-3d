// Lawn instead of paving between the post-war blocks of the suburbs. build_terrain.py paves wherever houses stand close
// together: right for the old town, wrong for housing estates, which stand in grass up to the shrubs along their walls
// (docs/reference/suburbs.md, "Between the houses").
// Only the "how paved" half of the map in terrain.bin changes: see build_terrain.py for the format. Run after it, and after
// clear_streets.mjs; running it again changes nothing.
// Usage: node pipeline/estate_lawns.mjs [public/data]
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { chance, classify } from '../src/buildings/classify.js';
import { LAMELLA, MODERN, PLAIN } from '../src/buildings/styles.js';
import { orient, signedArea } from '../src/buildings/shapes.js';
import { settleSuburbs } from '../src/buildings/suburbs.js';
import { TYPES, typeFor } from '../src/features/shops/catalog.js';
import { hash01 } from '../src/core/geo.js';
import { readLayer } from '../tests/lib/sense.mjs';

const TOWN = 1500;            // m from Gustaf Adolfs torg: closer in, yards are paved (as in src/yards/place.js)
const NEAR = 28, REACH = 70;  // m: how much a wall counts at a distance; none beyond
const FROM = 0.5, TO = 0.8;   // share of the walls around that belong to post-war homes: paved as before, all lawn
const SHOP = 40;              // m around a shop or a restaurant that stay as they are: people walk up to its windows, and tables stand outside
const HOMES = new Set([undefined, null, 'apartments', 'residential', 'dormitory']);
const PAVED_LAND = new Set(['industrial', 'commercial', 'retail', 'railway', 'construction', 'brownfield']); // as in build_terrain.py
// Left as they are: new districts on old shipyards and factories, whose courts stand on decks and quays; Chalmers, Guldheden and Högsbo. [x0, z0, x1, z1]
const SKIP = [[-4100, 120, -600, 1000], [-4700, 120, -3000, 1500], [-1345, -1838, -1045, -1555], [-500, 1400, 1000, 2700], [-4100, 2700, -1200, 4200]];

const folder = process.argv[2] || 'public/data';
const head = JSON.parse(readFileSync(`${folder}/terrain.json`)), bytes = gunzipSync(readFileSync(`${folder}/terrain.bin`));
const { cols, rows, step } = head.paved, start = head.cols * head.rows * 2, side = head.cell * step;

const all = new Float64Array(cols * rows), homes = new Float64Array(cols * rows);
const { buildings } = readLayer('buildings', folder);
settleSuburbs(buildings, chance);
for (const b of buildings) {
  if (b.open || b.mh) continue;
  const rings = b.r.map((r, i) => orient(r, i === 0)), r = rings[0], area = rings.reduce((a, q) => a + signedArea(q), 0);
  const style = classify(b, b.h / 10, area, Math.hypot(r[0], r[1]));
  if (style === PLAIN) continue; // sheds and garages stand on either kind of ground
  const home = HOMES.has(b.c) && (style === LAMELLA || style === MODERN);
  for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) { // the walls, a point every 10 m at most
    const dx = r[i] - r[k], dy = r[i + 1] - r[k + 1], long = Math.hypot(dx, dy), parts = Math.ceil(long / 10);
    for (let p = 0; p < parts; p++) {
      const x = r[k] + (dx * (p + 0.5)) / parts, z = -r[k + 1] - (dy * (p + 0.5)) / parts, u = (x - head.x0) / side, v = (z - head.z0) / side, n = REACH / side;
      for (let j = Math.max(0, Math.ceil(v - n)); j <= Math.min(rows - 1, v + n); j++) for (let c = Math.max(0, Math.ceil(u - n)); c <= Math.min(cols - 1, u + n); c++) {
        const w = (long / parts) * Math.exp(-(((c - u) ** 2 + (j - v) ** 2) * side * side) / (NEAR * NEAR));
        all[j * cols + c] += w;
        if (home) homes[j * cols + c] += w;
      }
    }
  }
}

const inRing = (x, y, r) => { let odd = false; for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) if (r[i + 1] > y !== r[k + 1] > y && x < ((r[k] - r[i]) * (y - r[i + 1])) / (r[k + 1] - r[i + 1]) + r[i]) odd = !odd; return odd; };
const kept = readLayer('landuse', folder).landuse.filter((l) => PAVED_LAND.has(l.c)).map(({ r: [r] }) => ({ r, box: r.reduce((b, v, i) => { b[i % 2] = Math.min(b[i % 2], v); b[2 + (i % 2)] = Math.max(b[2 + (i % 2)], v); return b; }, [Infinity, Infinity, -Infinity, -Infinity]) }));
const shops = new Uint8Array(cols * rows), reach = SHOP / side;
for (const [n, [px, py, what]] of readLayer('places', folder).places.entries()) {
  const type = typeFor(what, hash01('t' + n)); // drawn as in shops.js
  if (!type || ['office', 'gym', 'waiting'].includes(TYPES[type].front)) continue; // these have a door and a sign only
  const u = (px / 10 - head.x0) / side, v = (-py / 10 - head.z0) / side;
  for (let j = Math.max(0, Math.ceil(v - reach)); j <= Math.min(rows - 1, v + reach); j++) for (let c = Math.max(0, Math.ceil(u - reach)); c <= Math.min(cols - 1, u + reach); c++) if (Math.hypot(c - u, j - v) < reach) shops[j * cols + c] = 1;
}
let cells = 0, lawn = 0;
for (let j = 0; j < rows; j++) for (let c = 0; c < cols; c++) {
  const i = j * cols + c, x = head.x0 + c * side, z = head.z0 + j * side;
  if (!all[i] || shops[i] || Math.hypot(x, z) < TOWN || SKIP.some(([a, b, d, e]) => x > a && x < d && z > b && z < e)) continue;
  const X = x * 10, Y = -z * 10;
  if (kept.some(({ r, box }) => X > box[0] && X < box[2] && Y > box[1] && Y < box[3] && inRing(X, Y, r))) continue;
  const t = Math.min(1, Math.max(0, (homes[i] / all[i] - FROM) / (TO - FROM))), most = Math.round(15 * (1 - t * t * (3 - 2 * t)));
  const was = bytes[start + i] >> 4;
  if (was <= most) continue;
  bytes[start + i] = most * 16 + (bytes[start + i] & 15);
  cells++;
  lawn += (was - most) / 15;
}
writeFileSync(`${folder}/terrain.bin`, gzipSync(bytes, { level: 9 }));
console.log(`${cells} squares of ${side} m changed: ${((lawn * side * side) / 1e4).toFixed(0)} ha of lawn between post-war blocks`);
