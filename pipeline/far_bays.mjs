// What is traced off the aerial photo beyond the old edge, for far_streets.py, m, x east and y north (T45): { bays, paved }.
// bays: [[x0, y0, x1, y1], ...], both sides of the car in each painted bay in src/yards/ and in each place at the kerb, there its middle too, and what one plays on or against at Kviberg, a short dash each; paved: [[[x, y, x, y, ...], ...], ...], the paving that far-yards.js and far-paving.js lay, outlines and holes.
// Usage: node pipeline/far_bays.mjs
import { globSync, readFileSync } from 'node:fs';
import { createServer } from 'vite';

const LONG = 2.3, SIDE = 0.9; // m from the middle of a bay to its end, and of a car to its side, as in tests/far-houses.mjs
globalThis.location = { search: '' }; // some of them read the address
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const bays = [];
/** Both sides of a car in the middle of a row's bay k of n, or the lines `at` m from its middle; dx, dz: from its middle to its front. */
const sides = ([x0, z0, x1, z1, n], k, dx, dz, at = [-SIDE, SIDE]) => {
  const t = n > 1 ? k / (n - 1) : 0, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
  for (const side of at) bays.push([x - dx - (dz / LONG) * side, dz - z - (dx / LONG) * side, x + dx - (dz / LONG) * side, -dz - z - (dx / LONG) * side].map((v) => +v.toFixed(2)));
};
for (const file of globSync('src/yards/**/*.js').sort()) for (const [name, rows] of Object.entries(await vite.ssrLoadModule(`/${file}`))) {
  if (!name.endsWith('ROWS') || !Array.isArray(rows)) continue;
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 6 || !row.slice(0, 6).every(Number.isFinite)) continue; // rows of something else
    const turn = row[5], dx = Math.cos((turn * Math.PI) / 180) * LONG, dz = -Math.sin((turn * Math.PI) / 180) * LONG;
    for (let k = 0; k < row[4]; k++) sides(row, k, dx, dz);
  }
}
const { GROUND_PLAY, GROUND_THINGS } = await vite.ssrLoadModule('/src/yards/kviberg-grounds.js');
for (const [x, z] of [...GROUND_THINGS, ...GROUND_PLAY.map(([, ...at]) => at)]) bays.push([x, -z, x + 0.1, -z]);
const { COURTS, GRAVEL, PAVED, YARDS } = await vite.ssrLoadModule('/src/features/far-yards.js'), { far } = await vite.ssrLoadModule('/src/yards/far.js');
const { piecesOf } = await vite.ssrLoadModule('/src/features/far-paving.js');
for (const row of far('KERBS')) {
  const [x0, z0, x1, z1, n] = row, long = Math.hypot(x1 - x0, z1 - z0);
  for (let k = 0; k < n; k++) sides(row, k, ((x1 - x0) / long) * LONG, ((z1 - z0) / long) * LONG, [-SIDE, 0, SIDE]); // the middle too: a walk may run along the whole row
}
const north = (rings) => rings.map((ring) => ring.flatMap(([x, z]) => [x, -z]));
const paved = [...[...COURTS, ...PAVED, ...far('LINES')].map(([, ...rings]) => north(rings)), ...[...YARDS, ...GRAVEL].map(north),
  ...piecesOf(JSON.parse(readFileSync('public/data/far-paving.json', 'utf8'))).map(({ rings }) => rings.map((ring) => Array.from(ring, (v, i) => +(i % 2 ? -v : v).toFixed(2))))];
await vite.close();
console.log(JSON.stringify({ bays, paved }));
