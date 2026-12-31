// run-all: 2 s
// Every floor of src/core/square-nets.js lies on squares of the map: a point that no longer fits, because an outline was cut anew, would leave that square grey.
import { readFileSync } from 'node:fs';
import { NETS, NET_MIDDLES } from '../src/core/square-nets.js';
import { pointInRing } from '../src/core/geo.js';
import { STONE_RED, squareRed } from '../src/core/street-stone.js';

const fail = [], squares = JSON.parse(readFileSync('public/data/landuse.json', 'utf8')).landuse.filter((l) => l.c === 'plaza').map((l) => l.r[0].map((v, i) => (i % 2 ? -v : v) / 10));
const middle = (ring) => [0, 1].map((k) => ring.filter((_, i) => i % 2 === k).reduce((a, v) => a + v, 0) / (ring.length / 2));
for (const [x, z] of NET_MIDDLES) {
  const n = squares.filter((ring) => { const [a, b] = middle(ring); return Math.hypot(a - x, b - z) < 6; }); // squareRed() looks within 12 m
  if (n.length !== 1) fail.push(`${n.length} squares have their middle by ${x},${z}`);
}
const laid = squares.filter((ring) => squareRed(ring, 0.5) === STONE_RED.net);
if (laid.length !== NET_MIDDLES.length) fail.push(`squareRed() gives ${laid.length} squares a floor of their own, not ${NET_MIDDLES.length}`);
// netFloor() takes the nearest: all over a square that has to be its own.
let wrong = 0;
for (const ring of laid) {
  const [a, b] = middle(ring), own = NETS.find(({ mid, also = [] }) => [mid, ...also].some(([x, z]) => Math.hypot(a - x, b - z) < 6)), xs = ring.filter((_, i) => i % 2 === 0), zs = ring.filter((_, i) => i % 2);
  for (let x = Math.min(...xs); x < Math.max(...xs); x++) for (let z = Math.min(...zs); z < Math.max(...zs); z++) {
    if (!pointInRing(x, z, ring)) continue;
    const off = ({ mid, near = mid }) => Math.hypot(x - near[0], z - near[1]);
    if (NETS.some((n) => n !== own && off(n) < off(own))) wrong++;
  }
}
if (wrong) fail.push(`${wrong} m2 of squares get the floor of another one`);
console.log(`${laid.length} squares with the floor of the aerial photo`);
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
