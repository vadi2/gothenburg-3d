// The harbour railway's tunnel at Eriksberg and Sannegården, on the ground the game has: the tracks lie as deep as measured before both mouths, the ground closes over them behind, and trains and riders fit below the plates.
// Needs no browser: node tests/harbour-tunnel.mjs. If it fails because the ground has changed: python3 -I pipeline/harbour_tunnel.py public/data (docs/reference/harbour-tunnel.md).
import { readFileSync } from 'node:fs';
import { terrainField } from '../src/core/terrain-mesh.js';
import { findTrenches } from '../src/core/trenches.js';
import { inflate } from '../src/core/unpack.js';
import { FENCES, PLATES, SLOPES } from '../src/features/harbour-tunnel.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const read = (name) => JSON.parse(readFileSync(new URL(name, data)));
const land = terrainField(read('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), ground = (x, z) => land.heightAt(x, z);
const { segments } = read('roads.json'), T = findTrenches(segments, { ground });
const WEST = [-3771, 749], EAST = [-2912, 110], ROOM = 5, CEILING = 5.9; // m above the rails: a train with its wire; OVER_TRACK in tunnel-mouths.js
const here = ([x, z], r) => T.runs.filter((run) => run.rail && run.pts.some((p) => Math.hypot(p.x - x, p.z - z) < r));

for (const [name, mouth, high] of [['west', WEST, 6.1], ['east', EAST, 1.4]]) {
  const runs = here(mouth, 12), open = runs.filter((r) => !r.tube), tubes = runs.filter((r) => r.tube);
  check(`${name}: both tracks go down to the mouth and into the hill`, open.length === 2 && tubes.length === 2, `${open.length} open, ${tubes.length} covered`);
  const y = open.flatMap((r) => r.pts).filter((p) => Math.hypot(p.x - mouth[0], p.z - mouth[1]) < 8).map((p) => p.y);
  check(`${name}: they lie as deep as measured there, ${high} m`, y.length && y.every((h) => Math.abs(h - high) < 0.4), y.map((h) => h.toFixed(1)).join(' '));
  const fronts = tubes.map((r) => r.pts.reduce((a, b) => (Math.abs(a.d) < Math.abs(b.d) ? a : b))), [a, b] = fronts, uneven = Math.abs((b.x - a.x) * a.nz - (b.z - a.z) * a.nx); // n points across the track
  check(`${name}: both enter side by side`, uneven < 0.8, `one ${uneven.toFixed(1)} m before the other; with more, a wall of the open one would stand in the tunnel of the other`);
  const cover = Math.min(...tubes.flatMap((r) => r.pts).filter((p) => { const d = Math.hypot(p.x - mouth[0], p.z - mouth[1]); return d > 5 && d < 50; }).flatMap((p) => [-1, 0, 1].map((k) => ground(p.x + p.nx * p.hw * k, p.z + p.nz * p.hw * k) - p.y)));
  check(`${name}: behind the beam no ground shows below the ceiling`, cover > CEILING, `${cover.toFixed(2)} m from the rails up to it at least, more than ${CEILING}`);
}

// A plate, a slope or a fence on a plate may hang over the tracks, but not in the way of a train.
const inside = (ring, x, z) => { let odd = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = [ring[i], ring[j]]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) odd = !odd; } return odd; };
const points = [...here(WEST, 12), ...here(EAST, 12)].flatMap((r) => r.pts);
let room = Infinity, blocked = 0;
for (const p of points) {
  for (const { top, ring } of PLATES) if (inside(ring, p.x, p.z)) room = Math.min(room, top - 1.4 - p.y);
  for (const { high, low } of SLOPES) if (inside([...high, ...low.slice().reverse()], p.x, p.z)) blocked++;
}
check('a train fits below the plates', room > ROOM && room < Infinity, `${room.toFixed(1)} m at least, more than ${ROOM}`);
check('no slope stands on the tracks', blocked === 0, `${blocked} places`);
let near = Infinity;
for (const { line, up } of FENCES) if (up === undefined) for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k <= 10; k++) {
  const x = line[i][0] + (line[i + 1][0] - line[i][0]) * k / 10, z = line[i][1] + (line[i + 1][1] - line[i][1]) * k / 10;
  for (const p of points) near = Math.min(near, Math.hypot(p.x - x, p.z - z));
}
check('no fence stands beside the rails', near > 2.5, `${near.toFixed(1)} m at least`);

// Every track comes up at its other end, and in the west goes on in the ground that has the trough itself.
let step = 0, where = '';
for (const run of T.runs) if (run.rail && !run.tube && run.s.fl) for (const p of [run.pts[0], run.pts.at(-1)]) {
  if (T.runs.some((r) => r !== run && r.rail && r.pts.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.6))) continue;
  const d = Math.abs(ground(p.x, p.z) - p.y);
  if (d > step) { step = d; where = `${Math.round(p.x)},${Math.round(p.z)}`; }
}
check('the open tracks end level with the ground', step < 0.6, `${step.toFixed(2)} m at most, ${where}`);
process.exit(failed ? 1 : 0);
