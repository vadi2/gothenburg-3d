// How high the eaves of every house stand over the sea in the game, for pipeline/eaves_over_sea.py (T48).
// Usage: node pipeline/eaves_over_sea.mjs OUT.json [public/data]
// Writes [x, y, dm over the sea at the eaves, of it the house itself, district, look, 1 if that look has parts higher than the eaves], x and y the middle of the box round the house in dm, one for each house of buildings.json, in its order.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { settleHeights } from '../src/buildings/classify.js';
import { colourRoofs } from '../src/buildings/roof-colours.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { LOOKS } from '../src/buildings/suburbs.js';
import { DISTRICTS } from '../src/ui/map/districts.js';
import { pointInRing } from '../src/core/geo.js';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const SEA = 2; // m: the sea lies this far under height 0
const [out, folder = 'public/data'] = process.argv.slice(2), read = (name) => readFileSync(`${folder}/${name}`), json = (name) => JSON.parse(read(name));
const unzip = (name) => { const b = gunzipSync(read(name)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const { heightAt } = terrainField(json('terrain.json'), unzip('terrain.bin'), unzip('terrain-fine.bin'));
const { buildings } = json('buildings.json'), order = [...buildings];
colourRoofs(buildings, json('roofs.json'));
settleHeights({ stats: {} }, buildings);
for (let i = 0; i < order.length; i += 4000) extruder.build({ THREE, heightAt, stats: {} }, order.slice(i, i + 4000), new Map(), []); // sets `top`
writeFileSync(out, JSON.stringify(order.map((b) => {
  const [x, y] = [0, 1].map((o) => { const all = b.r[0].filter((_, i) => i % 2 === o); return Math.floor((Math.min(...all) + Math.max(...all)) / 2); });
  return [x, y, Math.round((b.top + SEA) * 10), b.h, DISTRICTS.find(([, ring]) => pointInRing(x / 10, -y / 10, ring))?.[0] ?? null, b.look ?? '', LOOKS[b.look]?.set || LOOKS[b.look]?.tower ? 1 : 0];
})));
