// Nearly every house finds its roof colour, read off the aerial photo. If this fails after houses have changed: run pipeline/roof_colours.py again.
import { readFileSync } from 'node:fs';
import { colourRoofs } from '../src/buildings/roof-colours.js';

const read = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
const { buildings } = read('buildings'), n = colourRoofs(buildings, read('roofs')), share = n / buildings.length;
console.log(`${n} of ${buildings.length} roofs have a measured colour`);
if (share < 0.95) { console.error(`only ${(share * 100).toFixed(1)}%, expected 95%`); process.exit(1); }
