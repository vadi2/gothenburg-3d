// The breakwater and piers off Nya Varvet and the tankers' jetty (src/bridges/harbour-mouth.js): all are planned, stand in the water and hang together with the land.
// No browser or build needed: node tests/harbour-mouth.mjs
import { HARBOUR_MOUTH, HUT_RING, drawTankerJetty } from '../src/bridges/harbour-mouth.js';
import { planPiers } from '../src/bridges/piers.js';
import { buildShore } from '../src/bridges/shore.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), piers = planPiers([], shore, () => null, () => 0);
check('every pier of the photo is planned', piers.length === HARBOUR_MOUTH.length, `${piers.length} of ${HARBOUR_MOUTH.length}`);

const sides = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1], r[(2 * i + 2) % r.length], r[(2 * i + 3) % r.length]]);
const walk = (r) => sides(r).flatMap(([ax, az, bx, bz]) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); return Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); });
const touch = (p, q) => walk(p.edge).some(([x, z]) => pointInRing(x, z, q.edge) || sides(q.edge).some((s) => distSqToSegment(x, z, ...s) < 0.1 ** 2));
const onLand = (p) => walk(p.edge).some(([x, z]) => [[0, 0], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]].some(([a, b]) => !shore.inWater(x + a, z + b)));
const reached = new Set(piers.filter(onLand)), first = reached.size;
for (let more = true; more;) { more = false; for (const p of piers) if (!reached.has(p) && [...reached].some((q) => touch(p, q) || touch(q, p))) { reached.add(p); more = true; } }
const loose = piers.filter((p) => !reached.has(p)).map((p) => p.edge.slice(0, 2).map(Math.round).join(', '));
check('one can ride on to every one, from land or from another', !loose.length, `${first} from land, not reached: ${loose.join('; ') || 'none'}`);

const seen = [], pen = { quad: (...a) => { a.pop(); for (let i = 0; i < 12; i += 3) seen.push(a.slice(i, i + 3)); }, beam: (a, b) => seen.push(a, b) };
drawTankerJetty(pen, 0.2, -2);
check("the tankers' pipes and hut are where the jetty is", seen.length > 100 && seen.every(([x, y, z]) => Number.isFinite(x + y + z) && x > -4190 && x < -4120 && z > 1755 && z < 1820 && y > -2.01 && y < 3), `${seen.length} corners`);
const way = piers.find((p) => pointInRing(-4160, 1782, p.edge)), pipes = [];
drawTankerJetty({ quad() {}, beam: (a, b, w) => { if (w > 0.25) for (let i = 0; i <= 60; i++) pipes.push([a[0] + ((b[0] - a[0]) * i) / 60, a[2] + ((b[2] - a[2]) * i) / 60]); } }, 0.2, -2);
check('the pipes run beside the way, not over it', !!way && pipes.length > 500 && !pipes.some(([x, z]) => pointInRing(x, z, way.edge)), `${pipes.filter(([x, z]) => way && pointInRing(x, z, way.edge)).length} of ${pipes.length} spots over it`);
const head = piers.find((p) => pointInRing(-4129, 1807, p.edge));
check('the hut stands on the head', !!head && [0, 2, 4, 6].filter((i) => pointInRing(HUT_RING[i], HUT_RING[i + 1], head.edge)).length >= 3, `${[0, 2, 4, 6].map((i) => pointInRing(HUT_RING[i], HUT_RING[i + 1], head?.edge ?? []))}`);
process.exit(failed ? 1 : 0);
