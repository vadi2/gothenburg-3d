// Every garage, shed and service building without a look of its own has its door, and garages look towards their lane, also beyond the streets of roads.json. Without a browser.
// Usage: node tests/shed-doors.mjs
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { findLanes } from '../src/buildings/garage-lanes.js';
import { GARAGE_DOORS, PLAIN, SHED_DOOR } from '../src/buildings/styles.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const KINDS = new Set(['garage', 'garages', 'shed', 'service']), SMALL = 60; // decimetres, as isLow() in classify.js
const LANELESS = 110; // garages that see no street within 30 m: 93 on 26 December, 580 while only those of roads.json counted

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
findLanes(buildings, readLayer('roads').segments, JSON.parse(readFileSync('public/data/far-lanes.json')).lanes);
const { tiles } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

// The shader puts the doors on walls that carry one of two numbers as their "floors": remember the corners of those.
const spot = (x, y) => `${Math.round(x * 5)},${Math.round(y * 5)}`, doored = new Set();
for (const { position: P, aFac: F } of tiles) {
  for (let i = 0; i < P.length / 3; i++) if ((F[i * 4] & 15) === PLAIN && [GARAGE_DOORS, SHED_DOOR].includes(F[i * 4 + 2])) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) doored.add(spot(P[i * 3] + a * 0.2, -P[i * 3 + 2] + b * 0.2));
}
const own = buildings.filter((b) => KINDS.has(b.c) && b.h < SMALL && !b.look && !b.mh && !b.open);
const without = own.filter(({ r: [o] }) => !o.some((v, i) => i % 2 === 0 && doored.has(spot(v / 10, o[i + 1] / 10))));
const laneless = buildings.filter((b) => (b.c === 'garage' || b.c === 'garages') && !b.lane);
const checks = [
  [own.length > 3000 && !without.length, `${without.length} of ${own.length} garages, sheds and service buildings without a door (none allowed)`],
  [laneless.length <= LANELESS, `${laneless.length} garages without a lane to look at (at most ${LANELESS})`],
];
for (const [ok, what] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
for (const { c, h, r: [o] } of without.slice(0, 12)) console.log(`     (${Math.round(o[0] / 10)},${Math.round(-o[1] / 10)}) ${c}, ${h / 10} m`);
process.exit(checks.every(([ok]) => ok) ? 0 : 1);
