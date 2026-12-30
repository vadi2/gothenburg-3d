// Seven houses of flats at Eriksberg cut along their roofs: every part is there with its height, floors and look, no part lies in another or in the water,
// and what is laid on a roof lies on that roof. No browser or build needed: node tests/eriksberg-homes.mjs
import { readFileSync } from 'node:fs';
import { LOOKS, settle } from '../src/buildings/districts/eriksberg.js';
import { groundParts } from '../src/buildings/ground-parts.js';
import { pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { openCity, readLayer } from './lib/sense.mjs';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const { buildings } = readLayer('buildings'), { segments } = readLayer('roads'), { water } = readLayer('water');
settle(buildings);

const corners = (flat, k) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i] * k, flat[2 * i + 1] * k]);
const middle = (points) => [0, 1].map((o) => points.reduce((a, p) => a + p[o] / points.length, 0));
const counted = JSON.parse(readFileSync(`${process.env.PIPELINE ?? 'pipeline'}/storeys.json`, 'utf8'));
/** The floors that pack.py gives a house: those noted within a metre of the middle of the box round its outline. */
const floorsOf = ({ r: [ring] }) => {
  const [x, y] = [0, 1].map((o) => { const all = ring.filter((_, i) => i % 2 === o); return (Math.min(...all) + Math.max(...all)) / 2; });
  return counted.find(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 10)?.[2] ?? 0;
};

// The names of the looks, how many houses have each, and their height to the eaves in metres, from and to.
// Last, their floors and how many pieces lie on the roof of each.
const PARTS = [[/^pointGrey/, 4, 19.5, 20.5, 7, 2], [/^pointWing$/, 4, 17, 17.5, 6, 0], [/^armsHouse$/, 1, 21, 23, 7, 6], [/^armsTerrace$/, 1, 12, 13, 4, 4], [/^armsLow$/, 1, 3, 4, 0, 0], [/^quay(West|Middle)$/, 2, 15, 16, 5, 4], [/^quayBay$/, 4, 12.5, 13.5, 4, 0]];
const parts = PARTS.map(([look, count, from, to, floors, pieces]) => {
  const found = buildings.filter((b) => look.test(b.look ?? ''));
  check(`${look.source}: all there, as high as they are`, found.length === count && found.every((b) => b.h >= from * 10 && b.h <= to * 10), `${found.length} of ${count}, ${found.map((b) => b.h / 10).join(' ')} m`);
  if (floors) check(`${look.source}: floors`, found.every((b) => Math.abs(floorsOf(b)) === floors), `${found.map(floorsOf).join(' ')}, wanted ${floors}`);
  check(`${look.source}: pieces on the roof`, found.every((b) => (LOOKS[b.look].works?.length ?? 0) === pieces), `${pieces} each`);
  return found;
}).flat();
// The narrow western wings of the four point houses are drawn by the look of the house, and the bike is stopped there as by any wall.
const bodies = parts.filter((b) => /^pointGrey/.test(b.look)), wings = bodies.flatMap(groundParts);
check('western wings: one to a house, a storey under its eaves', wings.length === 4 && wings.every((w, i) => bodies[i].h - w.h === 28), `${wings.map((w) => w.h / 10).join(' ')} m`);
const loose = wings.filter((w, i) => { const c = corners(w.r[0], 1); return c.filter(([x, y]) => pointInRing(x, y, bodies[i].r[0])).length !== 2; });
check('western wings: their inner end in the wall of the house', !loose.length, `${loose.length} loose`);
// Doors: none in what a look draws beside the outline, here and on the three houses with their stairs in a box. With the houses round them, whose walls count too.
const near = buildings.filter(({ r: [q] }) => q[0] > -31000 && q[0] < -26000 && q[1] > -7500 && q[1] < -3500), drawn = near.flatMap(groundParts);
const { entrances } = extruder.build({ THREE, heightAt, stats: {} }, near, new Map(), []), doors = corners(entrances, 1);
const shut = doors.filter(([x, z]) => drawn.some((o) => pointInRing(x * 10, -z * 10, o.r[0])));
check('no door behind a wing or a box of stairs', drawn.length === 7 && doors.length > 50 && !shut.length, `${doors.length} doors, ${drawn.length} parts, behind one: ${shut.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('; ') || 'none'}`);

const rings = parts.map((b) => corners(b.r[0], 0.1));
const flats = rings.map((r) => r.flat()), twice = new Set();
/** Inside by a hand's breadth: corners are rounded to whole decimetres, so walls that two parts share may cross by a few centimetres. */
const within = (x, y, ring) => [[-0.1, -0.1], [0.1, -0.1], [0.1, 0.1], [-0.1, 0.1]].every(([a, b]) => pointInRing(x + a, y + b, ring));
for (const [i, r] of rings.entries()) { // every half metre over each part, a little off its corners
  const [xs, ys] = [0, 1].map((o) => r.map((p) => p[o]));
  for (let x = Math.min(...xs) + 0.23; x < Math.max(...xs); x += 0.5) for (let y = Math.min(...ys) + 0.23; y < Math.max(...ys); y += 0.5) {
    if (within(x, y, flats[i])) flats.forEach((o, j) => { if (j > i && within(x, y, o)) twice.add(`${parts[i].look} and ${parts[j].look} at ${x.toFixed(1)},${(-y).toFixed(1)}`); });
  }
}
check('no part lies in another', !twice.size, [...twice].slice(0, 5).join('; ') || `${parts.length} parts`);

const city = openCity({ buildings, segments, water }), wet = rings.flat().filter(([x, y]) => city.wetAt(x, -y));
check('every part stands on land', !wet.length, `${wet.length} corners in the water`);

const off = parts.flatMap((b, i) => (LOOKS[b.look].works ?? []).flatMap(({ at, skin }) => {
  const points = corners(at, 1).map(([x, z]) => [x, -z]), [mx, my] = middle(points); // 0.3 m in from each corner
  return points.every(([x, y]) => { const d = 0.3 / Math.hypot(mx - x, my - y); return pointInRing(x + (mx - x) * d, y + (my - y) * d, flats[i]); }) ? [] : [`${skin} on ${b.look}`];
}));
check('what is laid on a roof lies on it', !off.length, off.join(', ') || `${parts.reduce((a, b) => a + (LOOKS[b.look].works?.length ?? 0), 0)} pieces`);
process.exit(failed ? 1 : 0);
