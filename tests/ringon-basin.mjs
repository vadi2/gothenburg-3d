// The small boat harbour in the basin on Ringön (src/bridges/ringon-basin.js): every boat lies in the water, clear of jetties, booms, the raft and the others, and the yards beside it
// (src/yards/ringon-quays.js) keep to dry land. No browser or build needed beyond the packed layers: node tests/ringon-basin.mjs
import { readFileSync } from 'node:fs';
import { BASIN_AFLOAT, BASIN_BERTHS, BASIN_BOOMS, BASIN_PIERS, inBasin } from '../src/bridges/ringon-basin.js';
import { buildShore } from '../src/bridges/shore.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { CARS, GOODS, LORRIES, MACHINES, SMALL, VANS, WORKS } from '../src/yards/ringon-quays.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, note) => { if (bad.length) failed++; console.log(bad.length ? 'FAIL' : 'ok  ', name, `(${bad.slice(0, 8).join('; ') || note})`); };
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0);
const SIZE = [[6, 2.2], [6, 2.2], [6, 2.2], [10, 3.2]]; // m, the models in features/boats.js
/** Points along the keel and the widest part of a boat; `more`: m added on each side. */
const hull = (b, more = 0) => {
  const [l, w] = SIZE[b.kind].map((v) => v * b.size), s = Math.sin(b.heading), c = Math.cos(b.heading), out = [];
  for (const [u, half] of [[-0.48, 0.8], [-0.24, 1], [0, 1], [0.24, 0.8], [0.48, 0]]) for (const v of half ? [-half, 0, half] : [0]) { const x = v * (w / 2 + more), z = u * l; out.push([b.x + x * c + z * s, b.z - x * s + z * c]); }
  return out;
};
const inside = (b, x, z) => { const dx = x - b.x, dz = z - b.z, s = Math.sin(b.heading), c = Math.cos(b.heading), [l, w] = SIZE[b.kind].map((v) => (v * b.size) / 2); return Math.abs(dx * s + dz * c) < l && Math.abs(dx * c - dz * s) < w * 0.95; };
const name = (b) => `${b.x},${b.z}`, boats = BASIN_BERTHS;

check('Every boat lies in the water of the basin', boats.filter((b) => !inBasin(b.x, b.z) || hull(b).some(([x, z]) => !shore.inWater(x, z))).map(name), `${boats.length} boats`);
const rings = [...BASIN_PIERS.map(({ p }) => [...flatToXZArray(p)]), ...BASIN_AFLOAT.map(({ ring }) => ring.flatMap(([e, n]) => [e, -n]))];
check('None lies in a jetty or the raft', boats.filter((b) => hull(b).some(([x, z]) => rings.some((r) => pointInRing(x, z, r)))).map(name), `${rings.length} of them`);
check('None lies in another boat', boats.filter((b) => boats.some((o) => o !== b && hull(b).some(([x, z]) => inside(o, x, z)))).map(name), 'all clear');
const along = ([a, b]) => Array.from({ length: 17 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / 16, -a[1] - ((b[1] - a[1]) * i) / 16]);
check('No boom goes through a boat', BASIN_BOOMS.filter((q) => along(q).some(([x, z]) => boats.some((b) => inside(b, x, z)))).map(([a]) => a.join()), `${BASIN_BOOMS.length} booms`);

const things = [...CARS, ...VANS].flatMap(([, at]) => at).concat(GOODS.flatMap(([, , , , , ...at]) => at), SMALL, MACHINES.map(([, x, z]) => [x, z]), LORRIES.flatMap(([a, b, c, d]) => [[a, b], [c, d]]));
const yard = [...JSON.parse(readFileSync('src/yards/boat-yards.json', 'utf8')).filter(([x, z]) => x > 290 && x < 540 && z > -1480 && z < -1300)];
check('What stands in the yards beside it is on land', [...things, ...yard].filter(([x, z]) => shore.inWater(x, z)).map(([x, z]) => `${x},${z}`), `${things.length} things, ${yard.length} boats`);
check('And the yards are too', WORKS.flatMap((r) => r.flatMap((x, i) => (i % 2 || !shore.inWater(x, r[i + 1]) ? [] : [`${x},${r[i + 1]}`]))), `${WORKS.length} yards`);
process.exit(failed ? 1 : 0);
