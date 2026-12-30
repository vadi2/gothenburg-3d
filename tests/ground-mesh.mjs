// The ground as it is drawn (terrain-mesh.js), with the real heights: nowhere above the true ground, or it would hide streets and lawns, as deep below it
// as groundSink() says, to within 5 cm, for what is stood on it, without holes, and in few triangles: with every square split it was a quarter of the whole picture.
// Needs no browser.
// run-all: 8 s
import { readFileSync } from 'node:fs';
import { groundSink, terrainField, terrainTiles } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const data = new URL('../public/data/', import.meta.url), packed = (name) => inflate(Uint8Array.from(readFileSync(new URL(name, data))).buffer);
const T = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const { cols, rows, cell, x0, z0, fine } = T, sink = groundSink(T), tiles = terrainTiles(T, [0, 0, 0], [1, 1, 1]);

const triangles = tiles.reduce((n, t) => n + t.index.length / 3, 0);
// A square split once more has 8 triangles, not 2. How many would there be with every square of a cell split where one is? The ground gets finer all the time, so no limit for the number itself.
const whole = fine.fits.reduce((n, { twisted }) => { if (twisted) for (let j = 0; j < fine.N ** 2; j++) if (!(twisted >> j & 1)) n++; return n; }, 0), every = triangles + 6 * whole;
check('few triangles', triangles < 0.85 * every, `${(triangles / 1e6).toFixed(2)} million, ${Math.round(100 * triangles / every)}% of the ${(every / 1e6).toFixed(2)} with every square of a cell split where one is twisted, less than 85%`);
check('no triangle has a corner that is not there', tiles.every(({ position, index }) => index.every((i) => i < position.length / 3)), `${tiles.length} tiles`);

// The area of every triangle, and in every seventh the height in its middle and near two of its corners.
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

// In cells with corrections, where one square is split and the one beside it is not, the edge between them must have the same paving and light on both sides.
const side = cell / fine.N, onGrid = (v) => Math.abs(v / side - Math.round(v / side)) < 1e-3;
let edges = 0, uneven = 0, pairs = 0, unlike = 0;
for (const { position: p, normal, paved: short, index } of tiles) {
  const paved = Float32Array.from(short, (v) => v / 32767); // as the graphics card reads it
  const ends = new Map(), key = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`; // the middle of a whole side -> its two ends
  const isSide = (a, b) => Math.abs(Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 2] - p[b * 3 + 2]) - side) < 1e-3 && (p[a * 3] === p[b * 3] || p[a * 3 + 2] === p[b * 3 + 2]);
  const isFine = (a) => [-1, 1].every((i) => [-1, 1].every((j) => fine.at[Math.floor((p[a * 3 + 2] + j - z0) / cell) * cols + Math.floor((p[a * 3] + i - x0) / cell)])); // on both sides, if it is on a border
  for (let k = 0; k < index.length; k += 3) for (let j = 0; j < 3; j++) {
    const a = index[k + j], b = index[k + (j + 1) % 3];
    if (isSide(a, b) && onGrid(p[a * 3] - x0) && onGrid(p[a * 3 + 2] - z0)) ends.set(key((p[a * 3] + p[b * 3]) / 2, (p[a * 3 + 2] + p[b * 3 + 2]) / 2), [a, b]);
  }
  const met = new Map(); // where two split squares meet, the middle of the edge is there twice
  for (let m = 0; m < p.length / 3; m++) {
    const here = key(p[m * 3], p[m * 3 + 2]), [a, b] = ends.get(here) ?? [], other = met.get(here);
    met.set(here, m);
    if (other !== undefined && isFine(m) && onGrid(p[m * 3] - x0) !== onGrid(p[m * 3 + 2] - z0)) {
      pairs++;
      if ([0, 1, 2].some((j) => Math.abs(normal[m * 3 + j] - normal[other * 3 + j]) > 0.01) || [0, 1].some((j) => Math.abs(paved[m * 2 + j] - paved[other * 2 + j]) > 0.01)) unlike++;
    }
    if (a === undefined || !isFine(m)) continue;
    edges++;
    const off = (list, n) => Math.max(...Array.from({ length: n }, (_, j) => Math.abs(list[m * n + j] - (list[a * n + j] + list[b * n + j]) / 2)));
    if (off(paved, 2) > 0.01 || off(normal, 3) > 0.01) uneven++;
  }
}
check('no edge shows between a split square and a whole one', edges > 50000 && !uneven, `${uneven} of ${edges}`);
check('nor between two split ones', pairs > 50000 && !unlike, `${unlike} of ${pairs}`);

// How the light falls on it: the true slope in every corner, only a little off where an edge is evened out as above. The sum over a corner's three numbers.
let slope = 0;
const n = [0, 0, 0];
for (const { position: p, normal } of tiles) for (let i = 0; i < p.length; i += 3) {
  T.normalAt(p[i], p[i + 2], n, 0);
  slope = Math.max(slope, Math.abs(n[0] - normal[i]) + Math.abs(n[1] - normal[i + 1]) + Math.abs(n[2] - normal[i + 2]));
}
check('the light falls on it as on the true ground', slope < 1, `at most ${slope.toFixed(2)} off`);

// A short slope beside a levelled street in the middle of town stays paved; a hillside does not, however much of the ground round it is paved.
const paving = (list) => list.map(([x, z]) => T.pavedAt(x, z));
const square = paving([[190.4, 364]]), hillside = paving([[-357, 595], [-2555, -659]]);
check('no scrap of grass between the slabs of Kungsportsplatsen', square.every((v) => v > 0.9), `paved ${square.map((v) => v.toFixed(2)).join(', ')}`);
check('Kungshöjd and the bank by Regulusgatan stay green', hillside.every((v) => v < 0.45), `paved ${hillside.map((v) => v.toFixed(2)).join(', ')}`);

// Shores: 100 ponds of 25 x 25 m, 40 m apart, where the most cells have corrections. The ground is cut out there, no more and no less, and does not stand up round them.
let most = -1, X = 0, Z = 0;
for (let r = 5; r < rows - 45; r += 20) for (let c = 5; c < cols - 45; c += 20) {
  let many = 0;
  for (let i = 0; i < 1600; i++) if (fine.at[(r + Math.floor(i / 40)) * cols + c + i % 40]) many++;
  if (many > most) [most, X, Z] = [many, x0 + c * cell + 3, z0 + r * cell + 3];
}
const ponds = Array.from({ length: 100 }, (_, i) => [X + (i % 10) * 40, Z + Math.floor(i / 10) * 40]).map(([x, z]) => [Float64Array.of(x, z, x + 25, z, x + 25, z + 25, x, z + 25)]);
/** The area of all ground, and how far the middle of a triangle near the ponds is above the true ground. */
function shore(list) {
  let all = 0, up = -Infinity;
  for (const { position: p, index } of list) for (let k = 0; k < index.length; k += 3) {
    const [a, b, c] = [index[k] * 3, index[k + 1] * 3, index[k + 2] * 3], x = (p[a] + p[b] + p[c]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
    all += ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2])) / 2;
    if (x > X - 20 && x < X + 420 && z > Z - 20 && z < Z + 420) up = Math.max(up, (p[a + 1] + p[b + 1] + p[c + 1]) / 3 - T.heightAt(x, z));
  }
  return [all, up];
}
const [wet, up] = shore(terrainTiles(T, [0, 0, 0], [1, 1, 1], ponds)), cut = shore(tiles)[0] - wet;
check('water is cut out of it, as large as it is', Math.abs(cut - 62500) < 625 && up < 0.3, `${cut.toFixed(0)} of 62500 m², at most ${up.toFixed(2)} m above the true ground at the shore`);

let holes = 0;
for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) if (Math.abs(area[r * cols + c] - cell * cell) > 0.01) holes++;
check('every cell is covered once, seen from above', !holes, `${holes} of ${(cols - 1) * (rows - 1)} are not`);
check('it is always at least 9 cm below the true ground', above < -0.09, `${(-above * 100).toFixed(1)} cm`);
check('groundSink() knows how deep', wrong < 0.05, `at most ${(wrong * 100).toFixed(1)} cm off; ${fine.d.length / (fine.N + 1) ** 2} cells with corrections`);
process.exit(failed ? 1 : 0);
