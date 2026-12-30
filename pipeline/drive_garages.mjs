// Small buildings that a drive runs straight into are garages, also where the map calls them sheds or nothing at all: the game gives a garage a gate, nearly always
// on the side of its drive, and any other small building a narrow door on some long side, so that the drive ended at a blank wall.
// Run after every script that puts up houses or lays drives. Running it twice changes nothing.
// Usage: node pipeline/drive_garages.mjs [public/data] [--dry]
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { readLayer } from '../tests/lib/sense.mjs';
import { driveEnds } from '../tests/lib/drive-ends.mjs';

const folder = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'public/data';
const data = readLayer('buildings', folder), { segments } = readLayer('roads', folder), { buildings } = structuredClone(data);
settleHeights({ stats: {} }, buildings);
const found = [...driveEnds(buildings, segments).keys()].filter((b) => b.c !== 'garage').map((b) => buildings.indexOf(b));
for (const i of found) { data.buildings[i].c = 'garage'; console.log(data.buildings[i].r[0].slice(0, 2).map((v, k) => (k ? -v : v) / 10).join(' ')); }
console.log(`${found.length} small buildings at the end of a drive are garages now`);
if (found.length && !process.argv.includes('--dry')) {
  writeFileSync(`${folder}/buildings.json`, JSON.stringify(data));
  execFileSync('python3', ['-I', 'pipeline/pack.py', folder], { stdio: 'inherit' });
}
