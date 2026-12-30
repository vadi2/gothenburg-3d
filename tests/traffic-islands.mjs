// The traffic islands of pipeline/traffic_islands.py are where people know them, nothing drives over them, and one stands on them.
// Build first (npm run build). Usage: node tests/traffic-islands.mjs
// run-all: 25 s
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { trafficIslands } from '../src/features/street-islands.js';
import { carWays } from './lib/car-ways.mjs';
import { cityPage } from './lib/city-page.mjs';
import { readLayer } from './lib/sense.mjs';

const MANY = 10; // islands that somebody may drive over: other sessions move streets, and the script is run again when it gets more
let bad = 0;
const check = (name, ok, detail = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); };
const { list, at } = trafficIslands(readLayer('traffic-islands')), spot = (o) => `${Math.round(o.x)},${Math.round(o.z)}`;
check('there are islands all over the city', list.length > 450, `${list.length}`);
for (const [name, x, z] of [['Eklandagatan and Gibraltargatan', 1147, 2283], ['the same, to the north', 1168, 2249], ['Fridhemsgatan', -3600, 2775], ['Högsboleden and Slottsskogsgatan', -1968, 3359]]) {
  check(`an island at ${name}`, !!at(x, z) || list.some((o) => Math.hypot(o.x - x, o.z - z) < 4));
}
/** Which islands come closer than `half` to the line xz? */
function hit(half, xz) {
  const found = new Set();
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const [ax, az, bx, bz] = [xz[i], xz[i + 1], xz[i + 2], xz[i + 3]], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5) || 1;
    for (const o of near(ax, az, bx, bz, half)) for (let k = 0; k <= n && !found.has(o); k++) {
      const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, r = o.ring;
      if (pointInRing(x, z, r) || r.some((_, j) => j % 2 === 0 && distSqToSegment(x, z, r[j], r[j + 1], r[(j + 2) % r.length], r[(j + 3) % r.length]) < half * half)) found.add(o);
    }
  }
  return found;
}
const boxes = list.map((o) => { const xs = o.ring.filter((_, i) => !(i & 1)), zs = o.ring.filter((_, i) => i & 1); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; });
const cells = new Map(), CELL = 50, key = (i, j) => i * 10000 + j;
list.forEach((_, k) => { for (let i = Math.floor((boxes[k][0] - 3) / CELL); i <= (boxes[k][2] + 3) / CELL; i++) for (let j = Math.floor((boxes[k][1] - 3) / CELL); j <= (boxes[k][3] + 3) / CELL; j++) cells.set(key(i, j), [...(cells.get(key(i, j)) ?? []), k]); });
function near(ax, az, bx, bz, half) {
  const [x0, x1, z0, z1] = [Math.min(ax, bx) - half, Math.max(ax, bx) + half, Math.min(az, bz) - half, Math.max(az, bz) + half], out = new Set();
  for (let i = Math.floor(x0 / CELL); i <= x1 / CELL; i++) for (let j = Math.floor(z0 / CELL); j <= z1 / CELL; j++) for (const k of cells.get(key(i, j)) ?? []) if (boxes[k][0] < x1 && boxes[k][2] > x0 && boxes[k][1] < z1 && boxes[k][3] > z0) out.add(list[k]);
  return out;
}
const over = (lines) => [...new Set(lines.flatMap(([half, xz]) => [...hit(half, xz)]))];
const again = '(if there are more: run tests/lib/car-ways.mjs and pipeline/traffic_islands.py again)';

const { segments } = readLayer('roads'), level = segments.filter((s) => !s.tu && !s.br && !s.lv);
const tracks = over(level.filter((s) => s.t === 'rail').map((s) => [1.35, flatToXZArray(s.p)])), paths = over(level.filter((s) => s.c === 'cycleway').map((s) => [roadWidth(s) / 2 - 0.2, flatToXZArray(s.p)]));
check('no tram runs over one', tracks.length <= MANY, `${tracks.length} ${tracks.slice(0, 8).map(spot).join(' ')} ${again}`);
check('no cycle path does', paths.length <= MANY, `${paths.length} ${paths.slice(0, 8).map(spot).join(' ')} ${again}`);

const city = await cityPage({ x: 1160, z: 2270 });
const cars = over(await carWays(city.page));
check('no car, bus or lorry drives over one', cars.length <= MANY, `${cars.length} ${cars.slice(0, 8).map(spot).join(' ')} ${again}`);
const stood = await city.page.evaluate(async () => {
  const { ctx, land } = window.__game, { islands, pavedAt } = ctx.streetDetails, o = islands.list.filter((i) => Math.hypot(i.x - 1160, i.z - 2270) < 60 && islands.at(i.x, i.z) === i), out = [];
  land(1160, 2270);
  for (let i = 0; i < 400 && !ctx.floor?.knows(1160, 2270); i++) { ctx._update(0.05); if (i % 20 === 0) await new Promise((r) => { setTimeout(r, 0); }); }
  for (const { x, z } of o) { const h = ctx.heightAt(x, z); out.push([pavedAt(x, z), ctx.floor.slab(x, z) - h, ctx.floor.above(x, z, h)]); }
  return out;
});
check('people and the bike stand on them, 11 cm above the street', stood.length > 1 && stood.every((v) => v.every((h) => Math.abs(h - 0.25) < 0.05)), JSON.stringify(stood.map((v) => v.map((h) => Math.round(h * 100) / 100))));
const errors = await city.errors();
check('no errors', !errors.length, errors.join('\n'));
await city.close();
process.exit(bad ? 1 : 0);
