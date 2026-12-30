// Where a wall holds the ground back, the step lies behind it, not on the pavement in front (pipeline/sharp_steps.py): with the real heights, at places where the pavement used to climb the wall.
// Needs no browser.
// run-all: 3 s
import { readFileSync } from 'node:fs';
import { onSharp } from '../src/core/height-field.js';
import { drape } from '../src/core/drape.js';
import drops from '../src/features/terrain-drops.js';
import { roadWidth } from '../src/core/road-width.js';
import { groundSink, terrainField } from '../src/core/terrain-mesh.js';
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
// The scan is of 2022, when the railway's pit was open at the foot of Kvarnberget: its edge must not come into the game.
const pit = Math.min(...Array.from({ length: 12 }, (_, n) => T.heightAt(-184 + 1.5 * n, -276.5)));
check('no trench where the scan shows a building pit', pit > 2.5, `${pit.toFixed(1)} m at the lowest`);
// The bike stops at the edge of a terrace without a wall, below Oscar Fredriks kyrka: it may go along it, and down by a path or on a bridge.
let road = null;
const ride = { terrain: T, nearestRoad: () => road }, EDGE = [-1133, 1304];
drops.init(ride);
const asks = (dx, dz, y = T.heightAt(...EDGE)) => ride.dropAt(...EDGE, dx, dz, y), alone = [asks(1, 0), asks(-1, 0), asks(0, 1), asks(1, 0, 30)];
road = { dist: 1, seg: { width: 2 } };
check('the bike stops at a sheer drop, from above and from below, but not along it, on a path or on a bridge', `${[...alone, asks(1, 0)]}` === 'true,true,false,false,false', [...alone, asks(1, 0)].join());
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
// Streets and paths are laid over the steps, not through them: the drawn ground would show there.
const strips = [], sink = groundSink(T);
for (const s of JSON.parse(readFileSync(new URL('roads.json', data))).segments) for (let i = 0; !s.br && !s.tu && s.t !== 'rail' && i + 3 < s.p.length; i += 2) {
  const [ax, az, bx, bz] = s.p.slice(i, i + 4).map((v, k) => (k % 2 ? -v : v) / 10), k = roadWidth(s) / 2 / (Math.hypot(bx - ax, bz - az) || 1), nx = (az - bz) * k, nz = (bx - ax) * k;
  if (onSharp(T, (ax + bx) / 2, (az + bz) / 2)) strips.push(ax + nx, 0, az + nz, ax - nx, 0, az - nz, bx + nx, 0, bz + nz, bx + nx, 0, bz + nz, ax - nx, 0, az - nz, bx - nx, 0, bz - nz);
}
const { position: p } = drape({ position: Float32Array.from(strips), lift: 0.06, tol: 0.05 }, T);
let under = 0, whole = 0;
for (let i = 0; i < p.length; i += 9) {
  const area = Math.abs((p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]) - (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i])) / 2;
  whole += area;
  for (const [a, b, c] of [[1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) {
    const [x, y, z] = [0, 1, 2].map((n) => a * p[i + n] + b * p[i + 3 + n] + c * p[i + 6 + n]);
    if (T.heightAt(x, z) - sink(x, z) > y + 0.01) under += area / 4;
  }
}
check('streets and paths follow them', whole > 5e4 && under < 0.0005 * whole, `${under.toFixed(1)} of ${whole.toFixed(0)} m² under the ground that is drawn`);
process.exit(failed ? 1 : 0);
