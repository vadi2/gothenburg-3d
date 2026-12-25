// The slipway at Lindholmen and the stones on the shore below it (src/bridges/slipway.js), without a browser.
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { BEAM_RING, drawSlipway, drawStones, noBerth, onSlipway, stonesAt } from '../src/bridges/slipway.js';
import { pointInRing } from '../src/core/geo.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const pen = () => { const list = []; return { list, quad: (...a) => list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }), beam: () => {} }; };
const G = 0, WATER = -1.55, FOOT = -2; // m, as in the game

const field = pen();
drawSlipway(field, () => G, WATER, FOOT);
ok('all numbers are numbers', field.list.every((q) => q.p.flat().every(Number.isFinite)), `${field.list.length} pieces`);
const strips = field.list.filter((q) => q.kind !== 'pier' && q.p.every((c) => c[1] > G && c[1] < G + 0.1));
ok('the strips lie inside the place that is kept free', strips.length > 200 && strips.every((q) => q.p.every(([x, , z]) => onSlipway(x, z))), `${strips.length} strips`);
const { water } = data('water'), wet = (x, z) => water.some((w) => w.r && pointInRing(x * 10, -z * 10, w.r[0]) && !w.r.slice(1).some((h) => pointInRing(x * 10, -z * 10, h)));
const tops = field.list.filter((q) => q.kind === 'pier' && q.p.every((c) => c[1] === q.p[0][1])), stumps = tops.map((q) => [(q.p[0][0] + q.p[2][0]) / 2, q.p[0][1], (q.p[0][2] + q.p[2][2]) / 2]);
ok('fourteen stumps stand in the river, above the water', stumps.length === 14 && tops.every((q) => q.p.every(([x, y, z]) => y > WATER + 0.5 && wet(x, z))), `${stumps.length}`);
ok('the beam stands beside the strips', strips.every((q) => q.p.every(([x, , z]) => !pointInRing(x, z, BEAM_RING))));

const shore = buildShore(water, data('meta').extent_m, () => G), edges = shore.edges.filter((e) => stonesAt(e.mx, e.mz)), slope = pen(), stones = [];
for (const e of edges) drawStones(slope, stones, [e.ax, e.az], [e.bx, e.bz], [e.nx, e.nz], [e.nx, e.nz], () => G, FOOT, [true, true], [0.12, 0.5, G + 0.1]);
const long = edges.reduce((l, e) => l + Math.hypot(e.bx - e.ax, e.bz - e.az), 0);
ok('stones on about 210 m of shore', long > 190 && long < 230, `${long.toFixed(0)} m, ${stones.length} stones`);
ok('no more stones than a frame can bear', stones.length < 2200);
ok('they lie between the bed of the river and the walk', stones.every(([x, y, z, s]) => [x, y, z, s].every(Number.isFinite) && y > FOOT && y < G + 0.25));
const hidden = tops.filter((q) => q.p.some(([x, y, z]) => slope.list.some((s) => s.kind === 'riprap' && Math.max(...s.p.map((c) => c[1])) > y && pointInRing(x, z, s.p.flatMap((c) => [c[0], c[2]])))));
ok('no stump is buried in the slope', hidden.length === 0, `${hidden.length}`);
const surveyed = data('plot-edges').Lindholmen.wall.flatMap(([, ...row]) => Array.from({ length: row.length / 2 - 1 }, (_, i) => row.slice(2 * i, 2 * i + 4).map((v, k) => (k % 2 ? -v : v) / 10)));
const twice = surveyed.flatMap(([ax, az, bx, bz]) => Array.from({ length: 201 }, (_, i) => [ax + ((bx - ax) * i) / 200, az + ((bz - az) * i) / 200])).filter(([x, z]) => x > -1919 && x < -1914 && z > 388.5 && z < 421 && !onSlipway(x, z));
ok('the survey does not draw the beam a second time', twice.length === 0, `${twice.length}`);
const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10]);
const by = [...edges.map((e) => [e.mx, e.mz]), ...stumps.map(([x, , z]) => [x, z])], close = berths.filter(([x, z]) => by.some(([u, v]) => Math.hypot(u - x, v - z) < 12));
ok('no boat is moored by the stones or the stumps', close.length > 0 && close.every(([x, z]) => noBerth(x, z)), `${close.length} left out`);
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
