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
const LANELESS = 0.08; // share of the garages that see no street within 30 m: 5 % on 26 December, 29 % while only those of roads.json counted
const STEP = 0.4, OFF = 0.004; // m from the ground to a threshold, and the share of doors that are off by more: 12 of 7382 on 26 December, 446 of 6757 while they stood at the floor
const SQUAT = 0.004; // share of doors in a wall under 1.75 m: 9 of them on 26 December, 109 while a pitched roof could take half the height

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
const garages = buildings.filter((b) => b.c === 'garage' || b.c === 'garages'), laneless = garages.filter((b) => !b.lane);
// The door of a shed is in the middle of its wall: how far its threshold lies over the ground there.
const rises = new Map();
for (const { position: P, aWall: W, aFac: F } of tiles) {
  for (let i = 0; i + 3 < P.length / 3; i++) {
    if ((F[i * 4] & 15) !== PLAIN || F[i * 4 + 2] !== SHED_DOOR) continue;
    const u = (k) => W[(i + k) * 4] / 50, v = (k) => W[(i + k) * 4 + 1] / 50, middle = Math.abs(W[i * 4 + 2]) / 100, at = (middle - u(0)) / (u(1) - u(0));
    if (u(3) !== u(0) || u(2) !== u(1) || !(at >= 0 && at <= 1) || Math.min(v(2), v(3)) < 1) continue;
    const [x, y, z] = [0, 1, 2].map((k) => P[i * 3 + k] + (P[i * 3 + 3 + k] - P[i * 3 + k]) * at);
    rises.set(`${x.toFixed(1)},${z.toFixed(1)}`, { x, z, rise: y - v(0) - (v(1) - v(0)) * at - heightAt(x, z), wall: Math.abs(W[i * 4 + 3]) / 50 });
  }
}
const off = [...rises.values()].filter((d) => Math.abs(d.rise) > STEP).sort((a, b) => Math.abs(b.rise) - Math.abs(a.rise));
const squat = [...rises.values()].filter((d) => d.wall < 1.75);
const checks = [
  [rises.size > 5000 && off.length <= OFF * rises.size, `${off.length} of ${rises.size} shed doors more than ${STEP} m above or below the ground (at most ${Math.floor(OFF * rises.size)})`],
  [squat.length <= SQUAT * rises.size, `${squat.length} of them in a wall lower than a door (at most ${Math.floor(SQUAT * rises.size)})`],
  [own.length > 3000 && !without.length, `${without.length} of ${own.length} garages, sheds and service buildings without a door (none allowed)`],
  [laneless.length <= LANELESS * garages.length, `${laneless.length} of ${garages.length} garages without a lane to look at (at most ${Math.floor(LANELESS * garages.length)})`],
];
for (const [ok, what] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
for (const { c, h, r: [o] } of without.slice(0, 12)) console.log(`     (${Math.round(o[0] / 10)},${Math.round(-o[1] / 10)}) ${c}, ${h / 10} m`);
for (const { x, z, rise } of off.slice(0, 12)) console.log(`     (${Math.round(x)},${Math.round(z)}) ${rise.toFixed(2)} m`);
process.exit(checks.every(([ok]) => ok) ? 0 : 1);
