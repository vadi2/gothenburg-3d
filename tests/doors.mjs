// Street doors stand on the ground, and low houses do not sink into their slope: reads them back from the walls as the game builds them. Without a browser, in a few seconds.
// Usage: node tests/doors.mjs
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { onLimit } from '../src/buildings/tile-buffer.js';
import { BAY, BAY_BIAS, bayIn, baysOf, DOOR_SHIFT, F_RAISED, FRESH, LAMELLA, LANDSHOVDING, MODERN, STONE, TIGHT_BAY, WOOD } from '../src/buildings/styles.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const HIGH = 1.1;     // m, as far down as steps reach (stepModel in attached.js)
const HANGING = 5;    // doors above that: 1 on 25 December, 129 before entrances were sunk to the ground
const DEEP = 0.8, SUNK = 3; // m that a threshold may lie below the ground, and doors that lie deeper: 0 on 25 December, 306 before
const DOORS = 42000;  // that there must be at least: a door left out does not hang either
<<<<<<< HEAD
const LOWEST = 0.4, BURIED = 230; // share of a wall under 3 m that shows above the ground at its corners, and corners that show less: 186 on 25 December, 196 on the 26th and room for new ground, 421 while the rule in extrude.js was not that of measure_heights.py
=======
const LOWEST = 0.4, BURIED = 215; // share of a wall under 3 m that shows above the ground at its corners, and corners that show less: 181 on 26 December and room for new ground, 1148 when sheds start at their lowest corner
const TALL = 45;      // dm, from here on a house is not low
>>>>>>> origin/main
const SPECKLED = 45; // 30 on 25 December: steep, with several limits in one stretch; 1586 before tile-buffer.js moved them off

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
// Where low houses have their walls: the shader also draws the cellar windows of tall houses as a floor under 3 m, and those may lie in the ground.
const metre = (x, z) => `${Math.round(x)},${Math.round(z)}`, low = new Set();
for (const b of buildings) if (b.h < TALL) for (const r of b.r) for (let i = 0; i < r.length; i += 2) {
  const [x, y] = [r[i], r[i + 1]], k = (i + 2) % r.length, dx = r[k] - x, dy = r[k + 1] - y, n = Math.ceil(Math.hypot(dx, dy) / 10) || 1;
  for (let j = 0; j < n; j++) for (const e of [-1, 0, 1]) for (const f of [-1, 0, 1]) low.add(metre((x + dx * j / n) / 10 + e, -(y + dy * j / n) / 10 + f));
}
const { tiles } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

const HOUSES = new Set([LANDSHOVDING, STONE, LAMELLA, WOOD]), doors = new Map(), low = [], tops = new Map(); // tops: how high each side of a house reaches at its corners
let speckled = 0;
for (const { position: P, aWall: W, aFac: F, color: C } of tiles) {
  for (let i = 0; i + 3 < P.length / 3; i++) {
    // Four corners make a piece of wall, the lower two first; the door is on it if it reaches from the threshold to over your head.
    const u = (k) => W[(i + k) * 4] / 50, v = (k) => W[(i + k) * 4 + 1] / 50;
    if (u(3) === u(0) && u(2) === u(1) && v(0) < 0 && v(1) < 0 && Math.abs(u(1) - u(0)) > 0.1 && !(F[i * 4] >> 4) && F[i * 4] >= LANDSHOVDING && (F[i * 4] <= MODERN || F[i * 4] === FRESH)) {
      const depth = (k) => (127 - C[(i + k) * 4 + 3]) / 20, L = Math.abs(W[i * 4 + 2]) / 50, bays = Math.max(1, Math.floor(L / bayIn(F[i * 4], F[i * 4 + 1], F[i * 4 + 2]) + BAY_BIAS));
      if (onLimit(u(0), depth(0), u(1), depth(1), L / bays)) speckled++;
    }
    if (u(3) !== u(0) || u(2) !== u(1)) continue;
    const sideAt = (k) => `${P[k * 3].toFixed(1)},${P[k * 3 + 2].toFixed(1)},${Math.abs(W[i * 4 + 2])}`;
    for (const [k, up] of [[i, i + 3], [i + 1, i + 2]]) tops.set(sideAt(k), Math.max(tops.get(sideAt(k)) ?? -99, P[up * 3 + 1]));
    if (Math.max(v(0), v(1)) > 0.5 || Math.min(v(2), v(3)) < 2) continue;
    const H = Math.abs(W[i * 4 + 3]) / 50;
<<<<<<< HEAD
    for (const k of [i, i + 1]) {
      const [x, y, z] = P.slice(k * 3, k * 3 + 3), top = y - W[k * 4 + 1] / 50 + H;
      if (H > 0.5 && H < 3 && (top - heightAt(x, z)) / H < LOWEST) low.push({ corner: `${x.toFixed(1)},${z.toFixed(1)}`, side: sideAt(k), top });
    }
=======
    if (H > 0.5 && H < 3) for (const k of [i, i + 1]) { const [x, y, z] = P.slice(k * 3, k * 3 + 3), shows = (y - W[k * 4 + 1] / 50 + H - heightAt(x, z)) / H; if (shows < LOWEST && low.has(metre(x, z))) buried.set(`${x.toFixed(1)},${z.toFixed(1)}`, { x, z, shows }); }
>>>>>>> origin/main
    const style = F[i * 4] & 15, floors = F[i * 4 + 2], flags = F[i * 4 + 3], door = (flags >> DOOR_SHIFT) - 1;
    if (door < 0 || flags & F_RAISED || !HOUSES.has(style)) continue;
    // The shader's own sums: a wall is cut into bays, and the door fills one of them.
    const L = Math.abs(W[i * 4 + 2]) / 50, bays = Math.floor(L / bayIn(style, 0, floors) + BAY_BIAS);
    const middle = (door + 0.5) * L / bays, at = (middle - u(0)) / (u(1) - u(0));
    if (door >= bays || !(u(1) - u(0) > 0.3 && at > 0 && at < 1)) continue;
    const [x, y, z] = [0, 1, 2].map((k) => P[i * 3 + k] + (P[i * 3 + 3 + k] - P[i * 3 + k]) * at);
    doors.set(`${x.toFixed(1)},${z.toFixed(1)}`, { x, z, rise: y - v(0) - (v(1) - v(0)) * at - heightAt(x, z) });
  }
}
const buried = new Set(low.filter((c) => tops.get(c.side) < c.top + 4).map((c) => c.corner)); // not the ground floor of a high house, drawn as a piece of its own: that may lie in the slope at the back
const hanging = [...doors.values()].filter((d) => d.rise > HIGH).sort((a, b) => b.rise - a.rise);
const deep = [...doors.values()].filter((d) => d.rise < -DEEP).sort((a, b) => a.rise - b.rise);
// The shader counts the bays of a wall with 32-bit floats: for no length and width may it come to another number than the builder.
const f = Math.fround, inShader = (n, bay) => Math.floor(f(f(f(n * f(0.02)) / f(bay)) + f(BAY_BIAS)));
const differ = [1.35, 1.6, TIGHT_BAY, 2.7, ...Object.values(BAY)].flatMap((bay) => Array.from({ length: 20000 }, (_, n) => n + 1).filter((n) => inShader(n, bay) !== baysOf(n / 50, bay)).map((n) => `${n / 50}/${bay}`));
const checks = [
  [!differ.length, `walls of every length up to 400 m have as many bays for the shader as for the builder ${differ.slice(0, 5).join(' ')}`],
  [tiles.every((T) => T.position.every(Number.isFinite)), 'every corner of a building has a place'],
  [doors.size >= DOORS, `${doors.size} street doors (at least ${DOORS})`],
  [hanging.length <= HANGING, `${hanging.length} of them more than ${HIGH} m above the ground (at most ${HANGING})`],
  [deep.length <= SUNK, `${deep.length} of them more than ${DEEP} m below it (at most ${SUNK})`],
  [buried.size <= BURIED, `${buried.size} corners of low houses with less than ${LOWEST * 100} % of the wall above the ground (at most ${BURIED})`],
  [speckled <= SPECKLED, `${speckled} stretches of wall where the ground lies right on a limit of the shader, so that cellar windows would speckle (at most ${SPECKLED})`],
];
for (const [ok, what] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
for (const { x, z, rise } of [...hanging.slice(0, 12), ...deep.slice(0, 12)]) console.log(`     (${Math.round(x)},${Math.round(z)}) ${rise.toFixed(2)} m`);
process.exit(checks.every(([ok]) => ok) ? 0 : 1);
