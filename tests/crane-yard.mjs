// What lies in the crane firm's yard by Minelundsvägen and in the yard of blue containers west of the creek stands in no street or house, nor in one another.
// No browser or build needed: node tests/crane-yard.mjs
import { BOXES, CRANES, GOODS, IRON, JIBS, LATTICE, LIFTS, LORRIES, ROW, TANK, TRAILERS, VANS } from '../src/yards/crane-yard.js';
import { openCity, readLayer } from './lib/sense.mjs';
import { between, goods, inside, pairs, parked, say, thing } from './lib/things.mjs';

const { segments } = readLayer('roads'), city = openCity({ buildings: readLayer('buildings').buildings, segments, water: readLayer('water').water });
const yard = [
  ...Object.entries({ 'mast section': LATTICE, jib: JIBS, trailer: TRAILERS, box: BOXES, 'dark row': [ROW], iron: IRON, lift: LIFTS }).flatMap(([name, list]) => list.map((row) => thing(name, ...row.slice(0, 5)))),
  thing('tank', TANK[0], TANK[1], 0, 2 * TANK[2], 2 * TANK[2]), ...CRANES.map(({ from, to }) => between('crane', from, to, 2.6)), ...LORRIES.map(([a, b]) => between('lorry', a, b, 2.45)),
  ...goods(GOODS), ...parked('van', VANS, 5.6, 2.1),
];
let bad = 0;
const check = (wrong, what) => { if (wrong.length) bad++; console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${what}${say(wrong)}`); };
check(pairs(yard), `none of ${yard.length} things stands in another`);
check(inside(yard, (x, z) => city.buildingsAt(x, z).length), 'none stands in a house');
check(inside(yard, (x, z) => city.linesAt(x, z).length), 'none stands in a street');
process.exit(bad ? 1 : 0);
