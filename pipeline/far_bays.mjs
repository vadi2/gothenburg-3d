// What is traced off the aerial photo beyond the old edge, for far_streets.py, m, x east and y north (T45): { bays, ways }.
// bays: [[x0, y0, x1, y1], ...], the painted bays in src/yards/, from end to end of each; ways: [[x, y, x, y, ...], ...], the outlines of the narrow strips of ground that features/far-yards.js lays: walks and lanes.
// Usage: node pipeline/far_bays.mjs
import { globSync } from 'node:fs';
import { createServer } from 'vite';

const WIDE = 5, LEAST = 12; // m: a strip is narrower than the one and longer than the other
const LONG = 2.3; // m from the middle of a bay to its end, as in tests/far-houses.mjs
globalThis.location = { search: '' }; // some of them read the address
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const bays = [];
for (const file of globSync('src/yards/**/*.js').sort()) for (const [name, rows] of Object.entries(await vite.ssrLoadModule(`/${file}`))) {
  if (!name.endsWith('ROWS') || !Array.isArray(rows)) continue;
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 6 || !row.slice(0, 6).every(Number.isFinite)) continue; // rows of something else
    const [x0, z0, x1, z1, n, turn] = row, dx = Math.cos((turn * Math.PI) / 180) * LONG, dz = -Math.sin((turn * Math.PI) / 180) * LONG;
    for (let k = 0; k < n; k++) {
      const t = n > 1 ? k / (n - 1) : 0, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      bays.push([x - dx, dz - z, x + dx, -dz - z].map((v) => +v.toFixed(2)));
    }
  }
}
const { COURTS, GRAVEL, PAVED, YARDS } = await vite.ssrLoadModule('/src/features/far-yards.js');
const ways = [...[...COURTS, ...PAVED].map(([, ring]) => ring), ...[...YARDS, ...GRAVEL].map(([ring]) => ring)].filter((ring) => {
  let twice = 0, round = 0;
  ring.forEach(([x, z], i) => { const [u, v] = ring.at(i - 1); twice += u * z - x * v; round += Math.hypot(x - u, z - v); });
  return Math.abs(twice) / round < WIDE && round / 2 > LEAST;
}).map((ring) => ring.flatMap(([x, z]) => [x, -z]));
await vite.close();
console.log(JSON.stringify({ bays, ways }));
