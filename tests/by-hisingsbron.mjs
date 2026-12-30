// What stands and floats in the river by Hisingsbron and before Ringön (src/bridges/by-hisingsbron.js): it is in the water, clear of the boats that lie or sail there, and its sides look outwards.
// No browser or build needed: node tests/by-hisingsbron.mjs
import { readFileSync } from 'node:fs';
import { AFLOAT_THERE, BREAKWATERS, drawByHisingsbron, inTheWay } from '../src/bridges/by-hisingsbron.js';
import { buildShore } from '../src/bridges/shore.js';
import { DROP } from '../src/core/low-water.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.slice(0, 6).join('; ') : all})`); if (bad.length) failed++; };
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), G = 3, quads = [], beams = [];
drawByHisingsbron({ quad: (...a) => quads.push({ p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)), kind: a[12] }), beam: (a, b) => beams.push(a, b) }, () => G);

const corners = [...quads.flatMap((q) => q.p), ...beams], broken = corners.filter((p) => p.length !== 3 || !p.every(Number.isFinite));
check('Nothing is drawn at a broken place', broken.map(String), `${corners.length} corners`);
check('All of it stands in the water', corners.filter(([x, , z]) => !shore.inWater(x, z)).map(([x, , z]) => `${x.toFixed(1)},${z.toFixed(1)}`), 'no corner on land');
check('It reaches from under the water to a few metres over it', [Math.min(...corners.map((p) => p[1])) < G - DROP - 0.2, Math.max(...corners.map((p) => p[1])) < G + 3.2].flatMap((ok, i) => (ok ? [] : [['stops above the water', 'too high'][i]])), 'at a street 3 m up');

// A quad with a level top faces up; one that stands faces away from the middle of what it belongs to.
const normal = ([a, b, c]) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; };
const level = quads.filter((q) => q.p.every((p) => Math.abs(p[1] - q.p[0][1]) < 1e-6));
check('Every deck faces up', level.filter((q) => normal(q.p)[1] <= 0).map((q) => String(q.p[0])), `${level.length} pieces`);
const inwards = AFLOAT_THERE.flatMap(({ ring }) => {
  const m = [0, 1].map((i) => ring.reduce((s, p) => s + p[i], 0) / ring.length), own = quads.filter((q) => !level.includes(q) && q.p.every(([x, , z]) => ring.some(([e, n]) => Math.hypot(e - x, n + z) < 1e-6)));
  return own.length !== ring.length ? [`${own.length} sides at ${ring[0]}`] : own.filter((q) => { const [x, , z] = normal(q.p); return x * (q.p[0][0] - m[0]) + z * (q.p[0][2] + m[1]) <= 0; }).map((q) => String(q.p[0]));
});
check('The sides of what floats look outwards', inwards, `${AFLOAT_THERE.length} hulls`);

const rings = inTheWay(), walls = BREAKWATERS.flatMap((l) => l.slice(1).map(([e, n], i) => [l[i][0], -l[i][1], e, -n]));
const off = (x, z) => Math.sqrt(Math.min(...walls.map((w) => distSqToSegment(x, z, ...w)), ...rings.map((r) => (pointInRing(x, z, r) ? 0 : Math.min(...r.flatMap((_, i) => (i % 2 ? [] : [distSqToSegment(x, z, r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length])])))))));
const { moored, loop, ferries } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url)));
const lying = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10]).filter(([x, z]) => off(x, z) < 2.5);
check('No moored boat lies in it', lying.map(String), `${moored.length / 4} boats`);
const sailing = [loop, ...ferries].flatMap(({ p }) => p.flatMap((v, i) => (i % 2 ? [] : [[v / 10, -p[i + 1] / 10]]))).filter(([x, z]) => off(x, z) < 5);
check('No boat sails through it', sailing.map(String), 'the sightseeing boats and ferries keep 5 m off');
process.exit(failed ? 1 : 0);
