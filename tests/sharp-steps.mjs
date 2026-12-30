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
// The cells round one with sharp patches have patches of the other kind or none: a file that got only one of the two anew has a crack there.
const { cols, cell, x0, z0, fine } = T, ASIDE = 1e-4;
let crack = 0, cells = 0;
fine.at.forEach((at, i) => {
  if (at <= fine.sharpFrom) return;
  cells++;
  const x = x0 + (i % cols) * cell, z = z0 + Math.floor(i / cols) * cell;
  for (let a = 0.1; a < cell; a += 0.4) for (const [px, pz, dx, dz] of [[x, z + a, ASIDE, 0], [x + cell, z + a, ASIDE, 0], [x + a, z, 0, ASIDE], [x + a, z + cell, 0, ASIDE]])
    crack = Math.max(crack, Math.abs(T.heightAt(px - dx, pz - dz) - T.heightAt(px + dx, pz + dz)));
});
check('no crack round the cells with such steps', cells > 1000 && crack < 0.02, `${(crack * 100).toFixed(2)} cm at most, round ${cells} cells`);
process.exit(failed ? 1 : 0);
