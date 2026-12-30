// The breakwater and piers off Nya Varvet and the tankers' jetty (src/bridges/harbour-mouth.js), the jetties at Bellevue, the deck at Eriksberg and the piers by Hisingsbron: all are planned, stand in the water and hang together with the land.
// No browser or build needed: node tests/harbour-mouth.mjs
import { HARBOUR_MOUTH, JETTIES, drawJettyPipes } from '../src/bridges/harbour-mouth.js';
import { BELLEVUE_JETTIES } from '../src/bridges/bellevue-jetties.js';
import { ERIKSBERG_DECK } from '../src/bridges/eriksberg-deck.js';
import { BY_HISINGSBRON } from '../src/bridges/by-hisingsbron.js';
import { planPiers } from '../src/bridges/piers.js';
import { buildShore } from '../src/bridges/shore.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), piers = planPiers([], shore, () => null, () => 0), all = planPiers(readLayer('furniture').lines, shore, () => null, () => 0);
check('every pier of the photo is planned', piers.length === HARBOUR_MOUTH.length + BELLEVUE_JETTIES.length + ERIKSBERG_DECK.length + BY_HISINGSBRON.length, `${piers.length} of ${HARBOUR_MOUTH.length} here, ${BELLEVUE_JETTIES.length} at Bellevue, ${ERIKSBERG_DECK.length} at Eriksberg and ${BY_HISINGSBRON.length} by Hisingsbron`);

const own = new Set(piers.map((p) => p.edge.join())), under = all.filter((p) => !own.has(p.edge.join()) && piers.some((q) => { for (let i = 0; i < p.edge.length; i += 2) if (pointInRing(p.edge[i], p.edge[i + 1], q.edge)) return true; return false; }));
check('no pier of the map lies in one of them', all.length > piers.length + 100 && !under.length, `${under.map((p) => p.edge.slice(0, 2).map(Math.round).join(', ')).join('; ') || 'none'}`);

const sides = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1], r[(2 * i + 2) % r.length], r[(2 * i + 3) % r.length]]);
const walk = (r) => sides(r).flatMap(([ax, az, bx, bz]) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); return Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); });
const touch = (p, q) => walk(p.edge).some(([x, z]) => pointInRing(x, z, q.edge) || sides(q.edge).some((s) => distSqToSegment(x, z, ...s) < 0.1 ** 2));
const onLand = (p) => walk(p.edge).some(([x, z]) => [[0, 0], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]].some(([a, b]) => !shore.inWater(x + a, z + b)));
const reached = new Set(piers.filter(onLand)), first = reached.size;
for (let more = true; more;) { more = false; for (const p of piers) if (!reached.has(p) && [...reached].some((q) => touch(p, q) || touch(q, p))) { reached.add(p); more = true; } }
const loose = piers.filter((p) => !p.free && !reached.has(p)).map((p) => p.edge.slice(0, 2).map(Math.round).join(', '));
check('one can ride on to every one, from land or from another', !loose.length, `${first} from land, not reached: ${loose.join('; ') || 'none'}`);

for (const j of JETTIES) {
  const seen = [], pipes = [], head = piers.find((p) => pointInRing(...j.at, p.edge)), near = ([x, y, z]) => Math.hypot(x - j.at[0], z - j.at[1]) < 115 && y > -2.01 && y < 6;
  const deck = (x, z) => all.some((p) => pointInRing(x, z, p.edge));
  const legs = drawJettyPipes(j, { quad: (...a) => { for (let i = 0; i < 12; i += 3) seen.push(a.slice(i, i + 3)); }, beam: (a, b, w, h, c) => {
    seen.push(a, b);
    if (c === 'alu' && a[1] < 2) for (let i = 0; i <= 60; i++) pipes.push([a[0] + ((b[0] - a[0]) * i) / 60, a[2] + ((b[2] - a[2]) * i) / 60]); // those of the blue bridge are overhead
  } }, 0.2, -2);
  check(`the jetty at ${j.at}: what stands on it is there`, !!head && seen.length > 100 && seen.every(near), `${seen.length} corners, ${seen.filter((p) => !near(p)).length} astray`);
  const over = pipes.filter(([x, z]) => deck(x, z)).length;
  if (j.pipes) check('  its low pipes run beside the way, not over it', over === 0, `${over} of ${pipes.length} spots over a deck`);
  if (j.huts.length) check('  its huts stand on it', j.huts.every((h) => h.filter(([x, z]) => pointInRing(x, z, head.edge)).length >= 3), j.huts.map((h) => h.map(([x, z]) => +pointInRing(x, z, head.edge)).join('')).join(' '));
  if (j.truss) check('  its bridge stands on four legs, none on the way', legs.length === 4 && !legs.some(({ x, z }) => pointInRing(x, z, piers.find((p) => pointInRing(-4645, 1870, p.edge)).edge)) && legs.filter(({ x, z }) => shore.inWater(x, z)).length === 2, legs.map(({ x, z }) => `${x.toFixed(1)}, ${z.toFixed(1)}`).join('; '));
}
process.exit(failed ? 1 : 0);
