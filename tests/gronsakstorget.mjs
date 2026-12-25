// Grönsakstorget: nothing solid on the café square stands on a footway, in a house or against a table, and every parasol has its table.
// No browser or build needed: node tests/gronsakstorget.mjs
import { BEDS, CAFE_SQUARE, DECK, HEDGE, ORANGE, SAIL, TUB, TUBS, WHITE } from '../src/landmarks/gronsakstorget.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });
const HALF = 0.34, ROOM = 0.85; // m: half the width of the hedge; from the middle of a table to the back of a chair
const round = (n, r) => ([x, z]) => Array.from({ length: n }, (_, k) => [x + r * Math.cos((k * 2 * Math.PI) / n), z + r * Math.sin((k * 2 * Math.PI) / n)]);
const [[ax, az], [bx, bz]] = HEDGE, long = Math.hypot(bx - ax, bz - az), [ox, oz] = [((az - bz) / long) * HALF, ((bx - ax) / long) * HALF];
const solids = [...TUBS.map(round(8, TUB)), ...BEDS, DECK, ...SAIL.filter((_, i) => i % 2 === 0).map(round(4, 0.06)), [[ax - ox, az - oz], [bx - ox, bz - oz], [bx + ox, bz + oz], [ax + ox, az + oz]]];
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
check('Nothing stands in a house or in the moat', !amiss.length, `${amiss.length} of ${points.length} points`);
const tight = tables.filter((t) => solids.some((ring) => gap(t, ring) < ROOM));
check('Chairs fit round every table', !tight.length, `${tight.length} too close to something solid, ${JSON.stringify(tight)}`);
const close = tables.filter((t, i) => tables.some(([a, b], k) => k < i && Math.hypot(a - t[0], b - t[1]) < 1.4));
check('No two tables in one place', !close.length, JSON.stringify(close));
process.exit(failed ? 1 : 0);
