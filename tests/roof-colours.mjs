// Nearly every house finds its roof colour, read off the aerial photo. If this fails after houses have changed: run pipeline/roof_colours.py again.
import { readFileSync } from 'node:fs';
import { near } from './lib/near.mjs';
import { colourRoofs } from '../src/buildings/roof-colours.js';

const read = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
const { buildings } = read('buildings'), n = colourRoofs(buildings, read('roofs')), all = buildings.length, share = n / all;
console.log(`${n} of ${all} roofs have a measured colour`);
near('roofs without a measured colour (pipeline/roof_colours.py --missing gives them one)', all - n, 0.05 * all);
if (share < 0.95) { console.error(`only ${(share * 100).toFixed(1)}%, expected 95%`); process.exit(1); }
