// The painted bays that src/yards/ traces off the aerial photo beyond the old edge, for far_streets.py: [[x0, y0, x1, y1], ...], from end to end of each, m, x east and y north (T45).
// Usage: node pipeline/far_bays.mjs
import { globSync } from 'node:fs';
import { createServer } from 'vite';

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
await vite.close();
console.log(JSON.stringify(bays));
