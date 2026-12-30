// The ship "Eira" at Skeppsbron: afloat along its whole side, close to the quay, and the gravel beside it lies on land and off the path.
// No browser or build needed: node tests/eira.mjs
import { PLACE, side } from '../src/landmarks/eira.js';
import { BESIDE } from '../src/features/pitches.js';
import { openCity, readLayer } from './lib/sense.mjs';
import { clearShips } from '../src/landmarks/afloat.js';

const layers = { buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water };
clearShips(layers); // the map has an island under the ship
const city = openCity(layers);
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const [E, N, turn] = PLACE, at = (u, v) => [E + u * Math.cos(turn) - v * Math.sin(turn), -(N + u * Math.sin(turn) + v * Math.cos(turn))];
const rim = [-1, 1].flatMap((d) => Array.from({ length: 81 }, (_, i) => { const [u, w] = side(i / 40 - 1, 9); return [u, d * w]; }));
const dry = rim.filter(([u, v]) => !city.wetAt(...at(u, v)));
check('The ship is afloat', !dry.length, `${rim.length - dry.length} of ${rim.length} places along its rail over water`);
const long = Math.hypot(...[0, 1].map((k) => at(...rim[80])[k] - at(...rim[0])[k])), wide = 2 * Math.max(...rim.map((p) => p[1]));
check('It is as large as in the photo', Math.abs(long - 39) < 1.2 && Math.abs(wide - 7) < 0.3, `${long.toFixed(1)} x ${wide.toFixed(1)} m`);
let gap = 0;
while (gap < 9 && city.wetAt(...at(0, -wide / 2 - gap))) gap += 0.05;
check('It lies at the quay', gap > 0.05 && gap < 2.5, `${gap.toFixed(2)} m from it`);
const ring = BESIDE.map(([, r]) => r).find((r) => r.some(([x, z]) => Math.hypot(x + 595.2, z - 211.8) < 0.1));
const edge = ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length]; return Array.from({ length: 12 }, (_, k) => a.map((c, j) => c + ((b[j] - c) * k) / 12)); });
const wet = edge.filter(([x, z]) => city.wetAt(x, z)), lanes = edge.filter(([x, z]) => city.linesAt(x, z).length);
check('The gravel lies on land and off the path', !wet.length && !lanes.length, `${edge.length} places along its edge, ${wet.length} in the water, ${lanes.length} on a path`);
process.exit(failed ? 1 : 0);
