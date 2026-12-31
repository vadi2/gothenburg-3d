// Houses on Hisingen whose eaves stood metres too high or low over the sea: after a change of the ground or of heights they have to be where the city's base map has them.
// The list is a sample; pipeline/eaves_over_sea.py compares them all, but needs the city's files. No browser or build needed: node tests/eaves-over-sea.mjs
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { colourRoofs } from '../src/buildings/roof-colours.js';
import { ENDS, STEPS } from '../src/buildings/districts/lansmansgarden-steps.js';
import { boxMiddle, houseAt } from '../src/buildings/districts/settle.js';
import { pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const SEA = 2, NEAR = 0.8; // m: the sea lies this far under height 0; as in eaves_over_sea.py
// A point inside [x, z], and the eaves in the base map in metres over the sea.
const EAVES = [[-2870, -973, 35.8, 'a brick hall at Lundby'], [-2913, -791, 39.8, 'the parking deck there'], [-2653, 523, 16.6, 'offices of the shipyard'], [-2642, 495, 13.5, 'and beside them'],
  [-4426, -532, 40.1, 'the shops at Vårväderstorget'], [-4161, -3419, 78.3, 'Länsmansgården'], [-4264, -1255, 59.9, 'Biskopsgården'], [-3847, -2246, 36.7, 'a parking deck by Långströmsgatan'],
  [-2909, -2385, 23.2, 'the school huts'], [-4402, -2076, 64, 'a school in Biskopsgården'], [-3024, -1720, 32.8, 'a villa'], [-2703, -1846, 51.8, 'a villa on the slope'], [-3375, 1049, 22.4, 'the rust-red house by the dock'],
  [-3356, 732, 23.2, 'a house by the dock with terraces a floor lower along its west side'], [-3292, 860, 22.4, 'and one behind it'],
  [-3361.7, 724, 20.2, 'its first terrace'], [-3356.2, 777, 19.5, 'a terrace at the northern end of the next one'], [-3290.8, 870.3, 18.9, 'the terrace along the south end of another'], [-3282.1, 907.9, 18.9, 'and of the last'], [-3307.6, 739.2, 19.7, 'a terrace of the long bent one'],
  // The ends of the bent slabs in Länsmansgården, step by step from the top
  ...[[-4158, -3427, 72.8], [-4157, -3432, 70], [-4155, -3437, 67.2], [-4102, -3542, 74.7], [-4101, -3550, 69.4], [-4100, -3555, 66.7], [-4099, -3560, 63.9],
    [-4127, -3447, 72.2], [-4128, -3442, 69.4], [-4130, -3437, 66.7], [-4131, -3433, 63.9]].map((place) => [...place, 'a step of a slab'])];

const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
colourRoofs(buildings, readLayer('roofs'));
settleHeights({ stats: {} }, buildings);
const houses = EAVES.map(([x, z]) => buildings.find((b) => pointInRing(x * 10, -z * 10, b.r[0])));
extruder.build({ THREE, heightAt, stats: {} }, houses.filter(Boolean), new Map(), []); // sets `top`, the eaves over height 0
/** Is [x, z], drawn 5 cm towards the middle of the house, inside its walls? A slope may end right at one. */
const within = (x, z, ring) => { const [mx, mz] = boxMiddle(ring), d = 0.05 / Math.hypot(mx - x, mz - z); return pointInRing((x + (mx - x) * d) * 10, -(z + (mz - z) * d) * 10, ring); };
let failed = 0;
EAVES.forEach(([x, z, real, name], i) => {
  const here = houses[i] ? houses[i].top + SEA : NaN, ok = Math.abs(here - real) <= NEAR;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} at ${x},${z} (eaves at ${here.toFixed(1)} m over the sea, ${real} in the base map)`);
  if (!ok) failed++;
});
const steps = buildings.filter((b) => houseAt(STEPS, b.r[0])), over = steps.flatMap(({ r: [ring], works = [] }) => works.flatMap(({ at }) => [0, 2, 4, 6].filter((i) => !within(at[i], at[i + 1], ring))));
const sloped = steps.length === STEPS.length && steps.every((b) => b.works?.length === 3) && !over.length;
// The tiles rise from the walls to the terrace, so the high side C-D is the one nearer the middle, and the first slope lies at the end of the slab.
const turned = steps.filter((b) => {
  const [mx, mz] = boxMiddle(b.r[0]), { steps: places } = ENDS.find((end) => houseAt(end.steps, b.r[0])), [ox, oz] = [0, 1].map((i) => places.at(-1)[i] - places[0][i]); // from the top step to the lowest
  const middle = (at, i) => [(at[i] + at[i + 2]) / 2 - mx, (at[i + 1] + at[i + 3]) / 2 - mz];
  const [ex, ez] = middle(b.works?.[0]?.at ?? [], 0), along = ex * ox + ez * oz, across = Math.abs(ez * ox - ex * oz);
  return !(along > across) || b.works.some(({ at, ridge }) => ridge !== 1 || Math.hypot(...middle(at, 0)) <= Math.hypot(...middle(at, 4)));
});
console.log(`${sloped ? 'ok  ' : 'FAIL'} every step of those slabs has its three slopes, none beyond its walls (${steps.length} steps, ${over.length} corners outside)`);
if (!sloped) failed++;
console.log(`${turned.length ? 'FAIL' : 'ok  '} and they rise from its walls to the terrace, the first at the end of the slab (${turned.length} turned)`);
if (turned.length) failed++;
process.exit(failed ? 1 : 0);
