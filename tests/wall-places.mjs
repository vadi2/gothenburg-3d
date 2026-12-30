// Glass and brick know their place on the wall. The shader draws rooms, frames and courses from it: with one place for a whole face, a pane is
// white by day with black squares at night, and brick is one even tone. Without a browser, in a few seconds.
// Usage: node tests/wall-places.mjs
// run-all: 40 s
import { readFileSync } from 'node:fs';
import { settleHeights } from '../src/buildings/classify.js';
import { F_BRICK, LAMELLA, MODERN } from '../src/buildings/styles.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

const LEAST = 0.02;                       // m2: smaller faces nobody sees
const UPRIGHT = 0.3;                      // of a face's area seen from above, at most: tops of brick walls and parapets are plain on purpose
const PANES = 10000, BRICKS = 100000;     // triangles there must be at least, or this looks at nothing

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { extruder } = await import('../src/buildings/extrude.js');
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const { heightAt } = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { buildings } = readLayer('buildings');
settleHeights({ stats: {} }, buildings);
const { tiles } = extruder.build({ THREE, heightAt, stats: {} }, buildings, new Map(), []);

const kinds = { glass: { seen: 0, lost: [] }, brick: { seen: 0, lost: [] } };
for (const { position: P, aWall: W, aFac: F, index: I } of tiles) for (let t = 0; t < I.length; t += 3) {
  const [a, b, c] = [I[t], I[t + 1], I[t + 2]], style = F[a * 4] & 15;
  const kind = style === MODERN ? kinds.glass : style === LAMELLA && F[a * 4 + 3] & F_BRICK ? kinds.brick : null;
  if (!kind) continue;
  kind.seen++;
  if ([b, c].some((i) => W[a * 4] !== W[i * 4] || W[a * 4 + 1] !== W[i * 4 + 1])) continue;
  const [ux, uy, uz, vx, vy, vz] = [b, c].flatMap((i) => [0, 1, 2].map((k) => P[i * 3 + k] - P[a * 3 + k]));
  const up = uz * vx - ux * vz, area = Math.hypot(uy * vz - uz * vy, up, ux * vy - uy * vx) / 2;
  if (area > LEAST && Math.abs(up) / 2 < UPRIGHT * area) kind.lost.push([P[a * 3], P[a * 3 + 2], area]);
}
let ok = true;
const check = (good, what) => { ok &&= good; console.log(`${good ? 'ok  ' : 'FAIL'} ${what}`); };
for (const [name, { seen, lost }] of Object.entries(kinds)) {
  const least = name === 'glass' ? PANES : BRICKS;
  check(seen >= least, `${seen} triangles of ${name} (at least ${least})`);
  check(!lost.length, `${lost.length} upright ones do not know their place on the wall (none may)`);
  for (const [x, z, area] of lost.sort((p, q) => q[2] - p[2]).slice(0, 12)) console.log(`     (${Math.round(x)},${Math.round(z)}) ${area.toFixed(1)} m2`);
}
process.exit(ok ? 0 : 1);
