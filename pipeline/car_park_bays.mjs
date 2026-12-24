// Where the game has its parking bays, for car_park_fill.py: only the game knows which of them are free of trees, posts and houses.
//       npm run build && node pipeline/car_park_bays.mjs data-raw/car-park-bays.json
// {"rows": [{"key": [x, y, x, y] as in car-park-fill.json, "bays": [[x, z, cos, sin along the car, length, width], ...]}]}, metres, z = -north.
import { writeFileSync } from 'node:fs';
import { cityPage } from '../tests/lib/city-page.mjs';

const city = await cityPage();
const rows = await city.page.evaluate(() => {
  const { ctx } = window.__game, all = new Map(), of = (key) => all.get(key) ?? all.set(key, []).get(key);
  for (const q of ctx.bayRows) if (q.key) { // along an aisle: from under its edge to just behind the bays, 15 cm more than them all round (BAY, DEEP and fill() in parked.js)
    const long = Math.hypot(q[2] - q[0], q[3] - q[1]), deep = Math.hypot(q[6] - q[0], q[7] - q[1]);
    const ux = (q[2] - q[0]) / long, uz = (q[3] - q[1]) / long, nx = (q[6] - q[0]) / deep, nz = (q[7] - q[1]) / deep, wide = (long - 0.3) / q.bays;
    for (let i = 0; i < q.bays; i++) { const u = 0.15 + wide * (i + 0.5), n = deep - 0.15 - 2.5; of(q.key).push([q[0] + ux * u + nx * n, q[1] + uz * u + nz * n, nx, nz, 5, wide]); }
  }
  for (const r of ctx.bays.rows) for (const b of r.bays) if (b.free) of(r.key).push([b.x, b.z, r.lx, r.lz, r.long, r.wide]);
  return [...all].map(([key, bays]) => ({ key: key.split(',').map(Number), bays: bays.map((b) => b.map((v) => +v.toFixed(3))) }));
});
const errors = await city.errors();
await city.close();
if (errors.length) throw new Error(errors.join('\n'));
writeFileSync(process.argv[2], JSON.stringify({ rows }));
console.log(`${rows.length} rows, ${rows.reduce((n, r) => n + r.bays.length, 0)} bays`);
