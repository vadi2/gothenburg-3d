// Runs the game's own light solver for game_grid.py, which calls it: node game-grid.mjs dir job
import { readFileSync, writeFileSync } from 'node:fs';
import { solve } from '../../src/core/street-light.js';
import { sunAt } from '../../src/features/sky-model.js';

const [dir, text] = process.argv.slice(2), { width, depth, grid, hours } = JSON.parse(text);
const heights = new Float32Array(readFileSync(`${dir}/heights`).buffer.slice(0)), ground = new Float32Array(heights.length);
// The game knows its terrain. Here: the lowest place within 12 m.
for (let z = 0; z < depth; z++) for (let x = 0; x < width; x++) {
  let low = Infinity;
  for (let b = Math.max(0, z - 12); b <= Math.min(depth - 1, z + 12); b += 3) for (let a = Math.max(0, x - 12); a <= Math.min(width - 1, x + 12); a += 3) low = Math.min(low, heights[b * width + a]);
  ground[z * width + x] = low;
}
const parts = hours.map((t) => solve({ heights, ground, width, depth, grid, sun: sunAt(t) }));
writeFileSync(`${dir}/grid`, Buffer.concat([parts[0].sky, ...parts.map((p) => p.sun)]));
