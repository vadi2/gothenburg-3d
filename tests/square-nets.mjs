// run-all: 2 s
// Every floor of src/core/square-nets.js lies on squares of the map: a point that no longer fits, because an outline was cut anew, would leave that square grey.
import { readFileSync } from 'node:fs';
import { NETS, hasNet } from '../src/core/square-nets.js';
import { STONE_RED, squareRed } from '../src/core/street-stone.js';

const fail = [], squares = JSON.parse(readFileSync('public/data/landuse.json', 'utf8')).landuse.filter((l) => l.c === 'plaza').map((l) => l.r[0].map((v, i) => (i % 2 ? -v : v) / 10));
const middle = (ring) => [0, 1].map((k) => ring.filter((_, i) => i % 2 === k).reduce((a, v) => a + v, 0) / (ring.length / 2));
for (const { mid, also = [] } of NETS) for (const [x, z] of [mid, ...also]) {
  const n = squares.filter((ring) => { const [a, b] = middle(ring); return Math.hypot(a - x, b - z) < 6; }); // squareRed() looks within 12 m
  if (n.length !== 1) fail.push(`${n.length} squares have their middle by ${x},${z}`);
}
const laid = squares.filter((ring) => hasNet(...middle(ring)));
if (laid.length !== NETS.reduce((a, { also = [] }) => a + 1 + also.length, 0)) fail.push(`${laid.length} squares have a floor of their own`);
if (laid.some((ring) => squareRed(ring, 0.5) !== STONE_RED.net)) fail.push('squareRed() gives one of them another paving');
console.log(`${laid.length} squares with the floor of the aerial photo`);
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
