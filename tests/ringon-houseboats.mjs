// The houseboats and jetties in the basin on Ringön, as they are drawn: in the water, not in one another, each house at a jetty; and of the moored
// boats just those in their way are gone. No browser or build needed: node tests/ringon-houseboats.mjs
import { readFileSync } from 'node:fs';
import { BERTHS, HOUSEBOATS, byHouseboats } from '../src/landmarks/ringon-houseboats.js';
import { planPiers } from '../src/bridges/piers.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { DROP } from '../src/core/low-water.js';
import { openCity, readLayer } from './lib/sense.mjs';

const EDGE = 0.35; // m, the quay's raised edge: COPING in src/features/bridges.js
/** Draws nothing, but keeps for each piece (all since one `at`) the rectangle round its points, in its own frame. */
const pieces = [];
const add = (...points) => { const p = pieces.at(-1); for (const [u, v] of points) { p.u.push(u); p.v.push(v); } };
HOUSEBOATS.build({
  at: (e, n, turn) => pieces.push({ e, n, turn, u: [], v: [] }),
  box: (u0, u1, v0, v1) => add([u0, v0], [u1, v1]),
  prism: (ring) => add(...ring), railing: (ring) => add(...ring), windows: (ring) => add(...ring), poly: (ring) => add(...ring),
  quad: (a, b, c, d) => { pieces.at(-1).from ??= a[2]; add(a, b, c, d); }, beam: (a, b) => add(a, b), finish() {},
});
const turned = ({ e, n, turn }, u, v) => [e + u * Math.cos(turn) - v * Math.sin(turn), n + u * Math.sin(turn) + v * Math.cos(turn)];
const rectangle = (at, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => turned(at, u, v));
const rings = pieces.map((p) => rectangle(p, Math.min(...p.u), Math.max(...p.u), Math.min(...p.v), Math.max(...p.v)));
const GANGWAYS = 2, HOUSES = 13, jetties = rings.slice(GANGWAYS, -HOUSES), houses = rings.slice(-HOUSES);

const { wetAt } = openCity({ buildings: [], segments: [], water: readLayer('water').water });
/** Points every quarter of a metre round a ring. */
const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.ceil(Math.hypot(a - x, b - y) * 4); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });
const away = ([e, n], ring) => (pointInRing(e, n, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));
const gap = (a, b) => Math.min(...along(a).map((p) => away(p, b)), ...along(b).map((p) => away(p, a)));
/** How deep one lies in the other, m. */
const depth = (a, b) => Math.max(0, ...[[a, b], [b, a]].flatMap(([p, q]) => along(p).filter(([e, n]) => pointInRing(e, n, q.flat())).map(([e, n]) => Math.sqrt(Math.min(...q.map(([x, y], i) => distSqToSegment(e, n, x, y, ...q[(i + 1) % 4])))))));
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b, j) => [i + 1, i + 2 + j, a, b]));

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.join('; ') : all})`); if (bad.length) failed++; };
const dry = (ring) => along(ring).filter(([e, n]) => !wetAt(e, -n)).length;
check('Every house lies in the water', houses.flatMap((r, i) => (dry(r) ? [`house ${i + 1}: ${dry(r)} places on land`] : [])), `${houses.length} houses`);
// A jetty may touch land with one end: its width and a metre of each side.
check('The jetties lie in the water', jetties.flatMap((r, i) => (dry(r) > 20 ? [`jetty ${i + 1}: ${dry(r)} places on land`] : [])), `${jetties.length} jetties`);
check('No house lies in another', pairs(houses).flatMap(([i, j, a, b]) => (gap(a, b) < 0.3 ? [`${i} and ${j}: ${gap(a, b).toFixed(1)} m`] : [])), 'at least 0.3 m between them');
check('No jetty lies in another', pairs(jetties).flatMap(([i, j, a, b]) => (depth(a, b) > 0.05 ? [`${i} and ${j}: ${depth(a, b).toFixed(2)} m`] : [])), 'their decks have one height');
const joints = pairs(jetties).filter(([, , a, b]) => gap(a, b) < 0.15).length;
check('Side jetties reach the one they join', joints === 3 ? [] : [`${joints} of 3 joints closed`], '3 joints');
check('Every gangway ends at a jetty', rings.slice(0, GANGWAYS).flatMap((g, i) => (jetties.some((j) => gap(g, j) < 0.15) && dry(g) && pieces[i].from > DROP + EDGE ? [] : [`gangway ${i + 1}`])), 'and begins on the quay, on top of its edge');
check('Every house lies at a jetty, not in it', houses.flatMap((r, i) => { const d = Math.min(...jetties.map((j) => gap(r, j))); return d > 0 && d < 2 ? [] : [`house ${i + 1}: ${d.toFixed(1)} m`]; }), 'less than 2 m from it');

const { moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const boats = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]), nearest = (p) => Math.min(...rings.map((r) => away(p, r)));
const stay = boats.filter(([e, n]) => !byHouseboats(e, -n)), gone = boats.filter(([e, n]) => byHouseboats(e, -n));
const names = (list) => list.map(([e, n]) => `${e}, ${n}`);
check('No boat is moored on top of them', names(stay.filter((p) => nearest(p) < 4)), `${stay.length} boats elsewhere`);
check('Only boats in their way are gone', names(gone.filter((p) => nearest(p) > 6)), `${gone.length} boats`);
const hulls = BERTHS.map(({ x, z, heading }) => rectangle({ e: x, n: -z, turn: heading - Math.PI / 2 }, -3.1, 3.1, -1.15, 1.15)); // the hull in features/boats.js, bow along its z
check('The two boats among them touch nothing', hulls.flatMap((h, i) => rings.flatMap((r, j) => (gap(h, r) < 0.1 ? [`boat ${i + 1} and piece ${j + 1}`] : []))), 'at least 0.1 m');
const shore = { inWater: (x, z) => !!wetAt(x, z) }, piers = planPiers(readLayer('furniture').lines, shore, () => null, () => 0);
check('No jetty of the map runs through them', piers.filter(({ edge }) => rings.some((r) => gap(r, Array.from({ length: edge.length / 2 }, (_, i) => [edge[2 * i], -edge[2 * i + 1]])) < 1)).map(({ edge }) => `at ${edge[0].toFixed(0)}, ${edge[1].toFixed(0)}`), `${piers.length} jetties elsewhere`);
process.exit(failed ? 1 : 0);
