// The passenger boats at Lilla Bommen's east quay as they are drawn: in the water, clear of each other, of the jetties one can ride on, of the ferries
// and of what is moored there. No browser or build needed: node tests/passenger-boats.mjs
import { readFileSync } from 'node:fs';
import { planPiers } from '../src/bridges/piers.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { byPassengerBoats, passengerOutlines } from '../src/landmarks/passenger-boats.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.join('; ') : all})`); if (bad.length) failed++; };
const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) * 4)); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });
const away = ([e, n], ring) => (pointInRing(e, n, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));
const gap = (a, b) => Math.min(...along(a).map((p) => away(p, b)), ...along(b).map((p) => away(p, a)));
/** From a ring to the middle of a line [x, y, ...], m. */
const toLine = (ring, p, unit = 1) => Math.min(...along(ring).map(([e, n]) => { let d = Infinity; for (let i = 2; i < p.length; i += 2) d = Math.min(d, distSqToSegment(e, n, p[i - 2] / unit, p[i - 1] / unit, p[i] / unit, p[i + 1] / unit)); return Math.sqrt(d); }));

const boats = passengerOutlines(), { wetAt } = openCity({ buildings: [], segments: [], water: readLayer('water').water });
check('Every boat lies in the water', boats.flatMap((r, i) => { const n = along(r).filter(([e, m]) => !wetAt(e, -m)).length; return n ? [`boat ${i + 1}: ${n} places on land`] : []; }), `${boats.length} boats`);
const between = boats.flatMap((a, i) => boats.slice(i + 1).map((b, j) => [`${i + 1} and ${i + 2 + j}`, gap(a, b)]));
check('No boat touches another', between.filter(([, d]) => d < 0.5).map(([n, d]) => `${n}: ${d.toFixed(2)} m`), `at least ${Math.min(...between.map(([, d]) => d)).toFixed(1)} m apart`);
const shore = { inWater: (x, z) => !!wetAt(x, z) }, piers = planPiers(readLayer('furniture').lines, shore, () => null, () => 0).map(({ edge }) => Array.from({ length: edge.length / 2 }, (_, i) => [edge[2 * i], -edge[2 * i + 1]])).filter((r) => Math.hypot(r[0][0] + 70, r[0][1] - 540) < 100);
const jetty = boats.map((r) => Math.min(...piers.map((p) => gap(r, p))));
check('No boat lies in a jetty', jetty.flatMap((d, i) => (d < 0.1 ? [`boat ${i + 1}: ${d.toFixed(2)} m`] : [])), `${piers.length} jetties, from each boat to the nearest ${jetty.map((d) => d.toFixed(1)).join(', ')} m`);
const { loop, ferries, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const courses = [loop, ...ferries].map((l) => Math.min(...boats.map((r) => toLine(r, l.p, 10))));
check('Tours and ferries pass well clear', courses.filter((d) => d < 8).map((d) => `${d.toFixed(1)} m`), `nearest ${Math.min(...courses).toFixed(0)} m`);
const small = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).filter(([e, n]) => Math.hypot(e + 70, n - 540) < 100), left = small.filter(([e, n]) => !byPassengerBoats(e, -n));
const near = left.map((p) => Math.min(...boats.map((r) => away(p, r))));
check('No small boat is left in their way', near.filter((d) => d < 2).map((d) => `${d.toFixed(1)} m from a hull`), `${small.length - left.length} of ${small.length} gave way, the nearest of the others ${Math.min(...near).toFixed(1)} m off`);
process.exit(failed ? 1 : 0);
