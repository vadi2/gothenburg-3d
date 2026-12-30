// The fields of café tables on Kungstorget and before Palacehuset: nothing of them stands in a house, in the moat, in a lane or in the way through between them, and no two in one place.
// No browser or build needed: node tests/market-tables.mjs
import { LOUNGES, REACH, TABLES, TUBS } from '../src/yards/market-tables.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, of) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length} of ${of}${bad.length ? ': ' + JSON.stringify(bad.slice(0, 4)) : ''})`); if (bad.length) failed++; };
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });
const things = [...TABLES.map(({ x, z }) => [x, z, REACH]), ...LOUNGES.map(([x, z]) => [x, z, 0.95]), ...TUBS.map(([x, z]) => [x, z, 0.55])];
const round = ([x, z, r]) => Array.from({ length: 8 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 4), z + r * Math.sin((k * Math.PI) / 4)]);

check('Every field has its tables', TABLES.length < 180 ? [TABLES.length] : [], TABLES.length);
check('None in a house', things.filter((t) => round(t).some(([x, z]) => city.buildingsAt(x, z).length)), things.length);
check('None in the water', things.filter((t) => round(t).some(([x, z]) => city.wetAt(x, z))), things.length);
check('None on a street, a lane or a footway', things.filter((t) => round(t).some(([x, z]) => city.linesAt(x, z).length)), things.length);
check('No two in one place', things.filter(([x, z, r], i) => things.some(([a, b, q], k) => k < i && Math.hypot(a - x, b - z) < (r + q) * 0.95)), things.length);
process.exit(failed ? 1 : 0);
