// Houses on Hisingen whose eaves stood metres too high or low over the sea: after a change of the ground or of heights they have to be where the city's base map has them.
// The list is a sample; pipeline/eaves_over_sea.py compares them all, but needs the city's files. No browser or build needed: node tests/eaves-over-sea.mjs
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { colourRoofs } from '../src/buildings/roof-colours.js';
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
  [-2909, -2385, 23.2, 'the school huts'], [-4402, -2076, 64, 'a school in Biskopsgården'], [-3024, -1720, 32.8, 'a villa'], [-2703, -1846, 51.8, 'a villa on the slope'], [-3375, 1049, 22.4, 'the rust-red house by the dock']];

const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
colourRoofs(buildings, readLayer('roofs'));
settleHeights({ stats: {} }, buildings);
const houses = EAVES.map(([x, z]) => buildings.find((b) => pointInRing(x * 10, -z * 10, b.r[0])));
extruder.build({ THREE, heightAt, stats: {} }, houses.filter(Boolean), new Map(), []); // sets `top`, the eaves over height 0
let failed = 0;
EAVES.forEach(([x, z, real, name], i) => {
  const here = houses[i] ? houses[i].top + SEA : NaN, ok = Math.abs(here - real) <= NEAR;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} at ${x},${z} (eaves at ${here.toFixed(1)} m over the sea, ${real} in the base map)`);
  if (!ok) failed++;
});
process.exit(failed ? 1 : 0);
