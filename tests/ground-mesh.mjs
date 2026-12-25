// The ground as it is drawn (terrain-mesh.js), with the real heights: nowhere above the true ground, or it would hide streets and lawns, exactly as deep
// below it as groundSink() says, for what is stood on it, without holes, and in few triangles: with every square split it was a quarter of the whole picture.
// Needs no browser.
import { readFileSync } from 'node:fs';
import { groundSink, terrainField, terrainTiles } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => inflate(Uint8Array.from(readFileSync(new URL(name, data))).buffer);
const T = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { cols, rows, cell, x0, z0, fine } = T, sink = groundSink(T), tiles = terrainTiles(T, [0, 0, 0], [1, 1, 1]);

const triangles = tiles.reduce((n, t) => n + t.index.length / 3, 0);
check('few triangles', triangles < 4.5e6, `${(triangles / 1e6).toFixed(2)} million, less than 4.5; 5.3 with all squares of a cell split where one is twisted`);
check('no triangle has a corner that is not there', tiles.every(({ position, index }) => index.every((i) => i < position.length / 3)), `${tiles.length} tiles`);

// Every triangle of each cell in turn: the points in its middle and near its corners.
const area = new Float64Array(cols * rows);
let above = -Infinity, wrong = 0;
for (const { position: p, index } of tiles) for (let k = 0; k < index.length; k += 3) {
  const [a, b, c] = [index[k] * 3, index[k + 1] * 3, index[k + 2] * 3], x = (p[a] + p[b] + p[c]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
  const u = Math.floor((x - x0) / cell), v = Math.floor((z - z0) / cell);
  if (u < 0 || v < 0 || u >= cols - 1 || v >= rows - 1) continue; // the apron
  area[v * cols + u] += ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2])) / 2;
  if (k % 7) continue; // enough of them
  for (const [s, t] of [[1 / 3, 1 / 3], [0.8, 0.1], [0.1, 0.8]]) {
    const w = 1 - s - t, at = (j) => p[a + j] * w + p[b + j] * s + p[c + j] * t, high = T.heightAt(at(0), at(2));
    above = Math.max(above, at(1) - high);
    wrong = Math.max(wrong, Math.abs(high - at(1) - sink(at(0), at(2))));
  }
}
let holes = 0;
for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) if (Math.abs(area[r * cols + c] - cell * cell) > 0.01) holes++;
check('every cell is covered once, seen from above', !holes, `${holes} of ${(cols - 1) * (rows - 1)} are not`);
check('it is always at least 9 cm below the true ground', above < -0.09, `${(-above * 100).toFixed(1)} cm`);
check('groundSink() knows how deep', wrong < 0.05, `at most ${(wrong * 100).toFixed(1)} cm off; ${fine.d.length / (fine.N + 1) ** 2} cells with corrections`);
process.exit(failed ? 1 : 0);
