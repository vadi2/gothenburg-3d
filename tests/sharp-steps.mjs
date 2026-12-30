// Where a wall holds the ground back, the step lies behind it, not on the pavement in front (pipeline/sharp_steps.py): with the real heights, at places where the pavement used to climb the wall.
// Needs no browser.
// run-all: 2 s
import { readFileSync } from 'node:fs';
import { onSharp } from '../src/core/height-field.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => inflate(Uint8Array.from(readFileSync(new URL(name, data))).buffer);
const T = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));

const LEVEL = 0.9, BACK = 3, FRONT = 5; // m that the ground may differ in front of the wall, how far behind its foot the step has to be done, and how far in front it is looked at
// The foot of the wall, x and z; which way the street lies; how high the terrace behind is at least.
for (const [name, x, z, dx, dz, step] of [
  ['Kastellgatan, by the corset factory', -597.2, 1316.6, 0.795, 0.607, 4],
  ['the path west of Viktoriagatan', -45, 1259, 0, -1, 4],
  ['Skräddaregatan', -419, 220, 1, 0, 2.5],
  ['Gamla Ullevi, the eastern stand', 857.4, 75, 1, 0, 2.5],
  ['Andra Långgatan, by the long building', -1500, 971, 0, -1, 0],
  ['Rosenlundsgatan, before the shops', -648, 596.5, -0.65, 0.75, 0],
]) {
  const at = (m) => T.heightAt(x + dx * m, z + dz * m), front = Array.from({ length: 2 * FRONT + 1 }, (_, n) => at(n / 2)), off = Math.max(...front) - Math.min(...front), up = at(-BACK) - at(0);
  check(name, onSharp(T, x, z) && off < LEVEL && up > step, `${off.toFixed(2)} m of difference over ${FRONT} m in front, ${up.toFixed(1)} m up behind`);
}
process.exit(failed ? 1 : 0);
