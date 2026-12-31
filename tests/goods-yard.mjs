// The goods wagons north of Ringön stand on tracks, each row to its end, and not in one another; what lies in the two steel yards beside them stands in no street, house or track, nor in one another.
// No browser or build needed: node tests/goods-yard.mjs
import { ROWS, wagons } from '../src/yards/goods-trains.js';
import { BLOCK, BLOCKS, CARS, GOODS, JIBS, LORRIES, MACHINES, PIPES, SCRAP, SHEDS, STACKS, STEP, TRESTLES, VANS } from '../src/yards/steel-yards.js';
import { openCity, readLayer } from './lib/sense.mjs';
import { between, goods, inside, pairs, parked, say, thing } from './lib/things.mjs';

const DEG = 180 / Math.PI;
const MACHINE = { excavator: [10.4, 2.9, 2.4], loader: [6.6, 2.4, 0.5], tractor: [3.8, 2.2, 0.2] }; // m, length, width, how far its middle lies ahead: yards/machines.js

const { segments } = readLayer('roads'), city = openCity({ buildings: readLayer('buildings').buildings, segments, water: readLayer('water').water });
const placed = wagons(segments), trains = placed.map((w) => between(w.kind, w.a, w.b, 2.95));
const yard = [
  ...Object.entries({ stack: STACKS, pipes: PIPES, trestle: TRESTLES, shed: SHEDS }).flatMap(([name, list]) => list.map((row) => thing(name, ...row.slice(0, 5)))),
  ...BLOCKS.flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => thing('block', x, z + i * STEP, 8, BLOCK, BLOCK))),
  ...SCRAP.map(([x, z, long, wide, , way]) => thing('old iron', x, z, way, 1.7 * long, 1.7 * wide)), // its foot is thin
  ...JIBS.map(([a, b, thick]) => between('jib', a, b, thick)),
  ...MACHINES.map(([kind, x, z, way]) => { const [long, wide, ahead] = MACHINE[kind]; return thing(kind, x + Math.cos(way / DEG) * ahead, z - Math.sin(way / DEG) * ahead, way, long, wide); }),
  ...parked('van', VANS, 5.6, 2.1), ...parked('car', CARS, 4.5, 1.9), ...LORRIES.map(([x0, z0, x1, z1]) => between('lorry', [x0, z0], [x1, z1], 2.55, 16)),
  ...goods(GOODS),
];

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const wanted = ROWS.reduce((n, [, sets]) => n + sets.reduce((m, [, count]) => m + count, 0), 0);
check(placed.length === wanted, `${placed.length} of ${wanted} wagons have a track under them`);
const bent = placed.filter((w) => Math.abs(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) - w.long) > 0.3);
check(!bent.length, `each is as long on its track as it is${say(bent.map((w) => ({ name: w.kind, x: w.a[0], z: w.a[1] })))}`);
const touching = pairs(trains);
check(!touching.length, `no wagon stands in another${say(touching)}`);
const mixed = pairs(yard);
check(!mixed.length, `none of ${yard.length} things in the steel yards and the crane yard stands in another${say(mixed)}`);
for (const [what, list, at] of [
  ['in a house', [...trains, ...yard], (x, z) => city.buildingsAt(x, z).length],
  ['in a street', trains, (x, z) => city.linesAt(x, z).some((e) => e.s.t !== 'rail')],
  ['in a street or on rails', yard, (x, z) => city.linesAt(x, z).length],
]) { const wrong = inside(list, at); check(!wrong.length, `none of ${list.length} stands ${what}${say(wrong)}`); }
process.exit(bad ? 1 : 0);
