// The houseboats and jetties in the basin on Ringön lie in the water, not in one another, each at a jetty, and no boat is moored on top of them.
// No browser or build needed: node tests/ringon-houseboats.mjs
import { readFileSync } from 'node:fs';
import { byHouseboats, outlines } from '../src/landmarks/ringon-houseboats.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { openCity, readLayer } from './lib/sense.mjs';

const HOUSES = 13;
const { wetAt } = openCity({ buildings: [], segments: [], water: readLayer('water').water });
const rings = outlines(), houses = rings.slice(0, HOUSES), jetties = rings.slice(HOUSES);
const flat = (ring) => ring.flat();
/** Points every quarter of a metre round a ring. */
const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.ceil(Math.hypot(a - x, b - y) * 4); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });
const away = ([e, n], ring) => (pointInRing(e, n, flat(ring)) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));
const gap = (a, b) => Math.min(...along(a).map((p) => away(p, b)), ...along(b).map((p) => away(p, a)));

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.join('; ') : all})`); if (bad.length) failed++; };
const no = (i) => `house ${i + 1}`;
check('Every house lies in the water', houses.flatMap((r, i) => { const dry = along(r).filter(([e, n]) => !wetAt(e, -n)).length; return dry ? [`${no(i)}: ${dry} places on land`] : []; }), `${houses.length} houses`);
check('No house lies in another', houses.flatMap((a, i) => houses.slice(i + 1).flatMap((b, j) => (gap(a, b) < 0.3 ? [`${no(i)} and ${no(i + 1 + j)}: ${gap(a, b).toFixed(1)} m`] : []))), 'at least 0.3 m between them');
check('Every house lies at a jetty, not in it', houses.flatMap((r, i) => { const d = Math.min(...jetties.map((j) => gap(r, j))); return d > 0 && d < 2 ? [] : [`${no(i)}: ${d.toFixed(1)} m`]; }), 'less than 2 m from it');
const { moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const boats = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).filter(([e, n]) => !byHouseboats(e, -n));
check('No boat is moored on top of them', boats.filter((p) => rings.some((r) => away(p, r) < 4)).map(([e, n]) => `${e}, ${n}`), `${boats.length} boats elsewhere`);
process.exit(failed ? 1 : 0);
