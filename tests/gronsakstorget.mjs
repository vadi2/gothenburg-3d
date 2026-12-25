// Grönsakstorget: nothing solid on the café square stands on a footway, in a house or against a table (the pavilion only leaves the middle of the footways free), and every parasol has its table.
// No browser or build needed: node tests/gronsakstorget.mjs
import { CAFE_SQUARE, ORANGE, WHITE, world } from '../src/landmarks/gronsakstorget.js';
import model from '../src/features/landmarks/gronsakstorget.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });
const ROOM = 0.85; // m: from the middle of a table to the back of a chair
const round = (n, r) => ([x, z]) => Array.from({ length: n }, (_, k) => [x + r * Math.cos((k * 2 * Math.PI) / n), z + r * Math.sin((k * 2 * Math.PI) / n)]);
const [pavilion, ...solids] = model[0].solids.map((ring) => ring.map(world));
const gap = ([x, z], ring) => (pointInRing(x, z, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([a, b], i) => distSqToSegment(x, z, a, b, ...ring[(i + 1) % ring.length])))));
const along = (ring) => ring.flatMap(([a, b], i) => { const [c, d] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(c - a, d - b) / 0.3); return Array.from({ length: n }, (_, k) => [a + ((c - a) * k) / n, b + ((d - b) * k) / n]); });

const { at, along: turn, size, small, four } = CAFE_SQUARE; // back to the world as yard-cafes.js does it
const tables = [...small, ...four].map(([u, v]) => [at[0] - Math.cos(turn) * u + Math.sin(turn) * v, at[1] + Math.sin(turn) * u + Math.cos(turn) * v]);
const bare = [...ORANGE, ...WHITE].filter(([x, z]) => !tables.some(([a, b]) => Math.hypot(a - x, b - z) < 0.01));
check('Every parasol has a table under it', !bare.length, `${ORANGE.length + WHITE.length} parasols, ${tables.length} tables, none under ${JSON.stringify(bare)}`);
check('All tables lie in the yard that keeps parked cars away', [...small, ...four].every(([u, v]) => u > 0 && v > 0 && u < size[0] && v < size[1]), size.map((v) => v.toFixed(1)).join(' x '));
const points = [...solids.flatMap(along), ...tables.flatMap(round(8, 0.66))], onWay = points.filter(([x, z]) => city.linesAt(x, z).length);
check('Nothing stands on a street or footway', !onWay.length, `${onWay.length} of ${points.length} points, ${JSON.stringify(onWay.slice(0, 3))}`);
const amiss = points.filter(([x, z]) => city.buildingsAt(x, z).length || city.wetAt(x, z));
check('Nothing stands in a house or in the moat', !amiss.length, `${amiss.length} of ${points.length} points, ${JSON.stringify(amiss.slice(0, 3))}`);
const own = along(pavilion), shut = own.filter(([x, z]) => city.linesAt(x, z, -0.7).length); // people.js closes a footway with something solid on its middle
check('The pavilion leaves the footways open', !shut.length, `${shut.length} of ${own.length} points, ${JSON.stringify(shut.slice(0, 3))}`);
const house = city.buildingsAt(...model[0].at)[0], [mx, mz] = [0, 1].map((k) => (house.box[['minx', 'minz'][k]] + house.box[['maxx', 'maxz'][k]]) / 2);
check('The pavilion stands where the map has it', Math.hypot(...pavilion.reduce(([a, b], [x, z]) => [a + x / 4, b + z / 4], [-mx, -mz])) < 3.5 && pavilion.every(([x, z]) => gap([x, z], [[house.box.minx, house.box.minz], [house.box.maxx, house.box.minz], [house.box.maxx, house.box.maxz], [house.box.minx, house.box.maxz]]) < 2), `${mx.toFixed(1)}, ${mz.toFixed(1)}`);
const tight = tables.filter((t) => solids.some((ring) => gap(t, ring) < ROOM));
check('Chairs fit round every table', !tight.length, `${tight.length} too close to something solid, ${JSON.stringify(tight)}`);
const close = tables.filter((t, i) => tables.some(([a, b], k) => k < i && Math.hypot(a - t[0], b - t[1]) < 1.4));
check('No two tables in one place', !close.length, JSON.stringify(close));
process.exit(failed ? 1 : 0);
