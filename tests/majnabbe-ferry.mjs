// The big ferry at Majnabbe as it is drawn: afloat, clear of the quay, the pier and the courses of the boats, its ropes tied up on land, and no small boat of the map left in it.
// No browser or build needed: node tests/majnabbe-ferry.mjs
import { readFileSync } from 'node:fs';
import { planPiers } from '../src/bridges/piers.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { B, L, MAJNABBE_FERRY, SPEC, byFerry } from '../src/landmarks/majnabbe-ferry.js';
import { hull as plating } from '../src/landmarks/ship-parts.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.slice(0, 6).join('; ') : all})`); if (bad.length) failed++; };
const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) * 2)); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });
const away = ([e, n], ring) => (pointInRing(e, n, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));

// Every point that is drawn, in the ship's own frame, but for ropes and the bollards they end on.
let at = [0, 0, 0], corners = 0;
const drawn = [], ropes = [], put = (...p) => { corners += p.length; drawn.push(...p); };
const flat = (ring, y) => put(...ring.map(([u, v]) => [u, v, y]));
const panes = []; // what is laid on the plating
const [hull] = MAJNABBE_FERRY.build(new Proxy({
  at: (...a) => { at = a; }, rope: (...r) => ropes.push(r), quad: (a, b, c, d) => { put(a, b, c, d); if (a[2] < 15) panes.push(a, b, c, d); }, poly: (r) => put(...r), grid: (rows) => rows.forEach((r) => put(...r)), prism: (r, a, b) => { flat(r, a); flat(r, b); }, loft: (l) => l.forEach(([r, y]) => flat(r, y)),
  box: (a, b, c, d, y0, y1) => { if (d <= -15) return; /* the quay's fenders */ flat([[a, c], [b, c], [b, d], [a, d]], y0); flat([[a, c], [b, c], [b, d], [a, d]], y1); }, beam: (a, b) => { if (a[2] !== 1.5) put(a, b); },
}, { get: (d, k) => d[k] ?? (() => {}) }));
const [E, N, turn] = at, world = ([u, v]) => [E + u * Math.cos(turn) - v * Math.sin(turn), N + u * Math.sin(turn) + v * Math.cos(turn)];
const { plate } = plating({ grid() {}, quad() {} }, L, B, SPEC), beyond = panes.map(([u, v, y]) => { const [e, w] = plate(Math.sign(u), y); return Math.max(Math.abs(u) - Math.abs(e), u < 0 && u < e + 0.2 ? Math.abs(v) - w : 0); });
check('What lies on the plating ends with it', beyond.filter((d) => d > 0.1).map((d) => `${d.toFixed(2)} m`), `${panes.length} corners, at most ${Math.max(...beyond).toFixed(2)} m beyond`);
const { water } = readLayer('water'), { wetAt } = openCity({ buildings: [], segments: [], water }), wet = ([e, n]) => !!wetAt(e, -n), shore = { inWater: (x, z) => !!wetAt(x, z) };

const far = Math.max(...hull.map((a) => Math.max(...hull.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))));
check('As long as on the photo', far > 236 && far < 243 ? [] : [`${far.toFixed(0)} m`], `${far.toFixed(0)} m`);
check('It lies in the water', along(hull).filter((p) => !wet(p)).map((p) => p.map((v) => v.toFixed(0)).join()), 'all round');
const bridge = Math.max(...drawn.map((p) => p[2]));
check('Every point is a number', drawn.flat().some((v) => !Number.isFinite(v)) ? ['NaN'] : [], `${corners} points up to ${bridge.toFixed(0)} m`);
const low = drawn.filter((p) => p[2] > 0 && p[2] < 17), out = low.map((p) => away(world(p), hull));
check('Nothing low sticks out over the quay', out.filter((d) => d > 0.3).map((d) => `${d.toFixed(2)} m`), `at most ${Math.max(...out).toFixed(2)} m`);
const piers = planPiers(readLayer('furniture').lines, shore, () => null, () => 0).map(({ edge }) => Array.from({ length: edge.length / 2 }, (_, i) => [edge[2 * i], -edge[2 * i + 1]])).filter((r) => Math.hypot(r[0][0] - E, r[0][1] - N) < 200);
const near = piers.map((r) => Math.min(...along(r).map((p) => away(p, hull)), ...along(hull).map((p) => away(p, r))));
check('The pier beside it stays clear', near.filter((d) => d < 0.3).map((d) => `${d.toFixed(2)} m`), `${piers.length} pieces, the nearest ${Math.min(...near).toFixed(1)} m off`);
check('Ropes end on land', ropes.map(([, b]) => world(b)).filter(wet).map((p) => p.map((v) => v.toFixed(0)).join()), `${ropes.length} ropes`);
const { loop, ferries, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const course = Math.min(...[loop, ...ferries].flatMap(({ p }) => hull.map(([e, n]) => { let d = Infinity; for (let i = 2; i < p.length; i += 2) d = Math.min(d, distSqToSegment(e, n, p[i - 2] / 10, p[i - 1] / 10, p[i] / 10, p[i + 1] / 10)); return Math.sqrt(d); })));
check('Tours and ferries pass well clear', course < 20 ? [`${course.toFixed(0)} m`] : [], `${course.toFixed(0)} m`);
const small = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).filter(([e, n]) => !byFerry(e, -n)).map((p) => away(p, hull));
check('No small boat of the map is left in its way', small.filter((d) => d < 4).map((d) => `${d.toFixed(1)} m`), `the nearest ${Math.min(...small).toFixed(0)} m off`);
const text = (f) => readFileSync(new URL(`../src/features/${f}.js`, import.meta.url), 'utf8').replace(/^import .*$/gm, '');
check('The game draws it and leaves the small boats out', [...(text('landmarks-river').includes('MAJNABBE_FERRY') ? [] : ['landmarks-river.js']), ...(text('boats').includes('!byFerry(') ? [] : ['boats.js'])], 'landmarks-river.js and boats.js');
process.exit(failed ? 1 : 0);
