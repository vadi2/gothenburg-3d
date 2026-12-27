// The front doors and the garage gates of houses in buildings.json, where the game draws them, for a place of mapped_places.py that is "standing". Without a browser.
// Usage, after the build or `python3 -I pipeline/far_layers.py`: node pipeline/drawn_doors.mjs <place>      writes pipeline/mapped/doors/<place>.json
import { readFileSync, writeFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { findLanes } from '../src/buildings/garage-lanes.js';
import { GARAGE_DOORS, PLAIN } from '../src/buildings/styles.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from '../tests/lib/sense.mjs';

const place = process.argv[2], { boxes } = JSON.parse(readFileSync(`pipeline/mapped/${place}.json`));
globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
findLanes(buildings, readLayer('roads').segments, JSON.parse(readFileSync('public/data/far-lanes.json')).lanes);
const { tiles, entrances } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

const here = (x, z) => boxes.some(([x0, z0, x1, z1]) => x > x0 - 10 && x < x1 + 10 && z > z0 - 10 && z < z1 + 10);
const lines = (points) => [...new Set(points.map((p) => JSON.stringify(p.map((v) => +v.toFixed(1)))))].join(',\n  ');
const doors = [], gates = new Map();
for (let i = 0; i < entrances.length; i += 2) if (here(entrances[i], entrances[i + 1])) doors.push([entrances[i], entrances[i + 1]]);
// The shader draws a gate over the whole of a wall that carries this number as its "floors": the middle of each such wall, once
for (const { position: P, aFac: F } of tiles) {
  for (let i = 0; i + 3 < P.length / 3; i += 1) {
    if ([0, 1, 2, 3].some((k) => (F[(i + k) * 4] & 15) !== PLAIN || F[(i + k) * 4 + 2] !== GARAGE_DOORS)) continue;
    const [x, z] = [0, 2].map((c) => (P[i * 3 + c] + P[i * 3 + 3 + c]) / 2);
    if (P[i * 3 + 1] === P[i * 3 + 4] ? here(x, z) && Math.hypot(P[i * 3] - P[i * 3 + 3], P[i * 3 + 2] - P[i * 3 + 5]) > 1 : false) gates.set(`${x.toFixed(1)},${z.toFixed(1)}`, [x, z]);
  }
}
writeFileSync(`pipeline/mapped/doors/${place}.json`, `{"doors": [\n  ${lines(doors)}\n],\n"gates": [\n  ${lines([...gates.values()])}\n]}\n`);
console.log(`${place}: ${doors.length} doors, ${gates.size} gates`);
