// The dam in Stora Hamnkanalen: it stands between the quays, the sightseeing boats get through its trough and under its working bridge with nothing in their way,
// and the building yard beside it stands in no street, house or water. No browser or build needed: node tests/canal-dam.mjs
import { readFileSync } from 'node:fs';
import { BRIDGE, CANAL_DAM, FILL, PIT, TROUGH, world } from '../src/landmarks/canal-dam.js';
import { DROP } from '../src/core/low-water.js';
import { openCity, readLayer } from './lib/sense.mjs';

const HALF = 2.1, LONG = 16.8, TALL = 1.55; // m, the sightseeing boat of features/boats.js with the people in it
const city = openCity({ buildings: readLayer('buildings').buildings, segments: readLayer('roads').segments, water: readLayer('water').water });
const { loop, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

// Build it with a sculptor that only notes down where the faces and bars are, in metres east and north and over the water.
const faces = [], soils = [];
let frame = [0, 0, 0];
const at = ([u, v, y]) => { const [e, n, a] = frame; return [e + u * Math.cos(a) - v * Math.sin(a), n + u * Math.sin(a) + v * Math.cos(a), y]; };
const note = (...points) => faces.push(points.map(at)), box = (u0, u1, v0, v1, y0, y1) => { const r = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; r.forEach((p, i) => { const q = r[(i + 1) % 4]; note([...p, y0], [...q, y0], [...q, y1], [...p, y1]); }); };
const known = {
  at: (...f) => { frame = f; }, box, quad: (a, b, c, d) => note(a, b, c, d), tri: (a, b, c) => note(a, b, c), poly: (p) => note(...p), bars: (a, b, c, d) => note(a, b, c, d),
  beam: (a, b) => note(a, b), rope: (a, b) => note(a, b), prism: (r, y0, y1) => r.forEach((p, i) => { const q = r[(i + 1) % r.length]; note([...p, y0], [...q, y0], [...q, y1], [...p, y1]); }),
  grid: (rows) => (soils.push(rows.flat().map(at)), rows).slice(1).forEach((r, i) => r.slice(1).forEach((p, j) => note(rows[i][j], rows[i][j + 1], p, r[j]))),
};
const tips = [], model = CANAL_DAM(tips), solids = model.build({ ...known, finish() {}, photo() {}, windows() {} }, null, () => DROP);

// Every face, filled with points no more than 0.4 m apart, against the water the boats sweep.
const P = Array.from({ length: loop.p.length / 2 }, (_, i) => [loop.p[2 * i] / 10, loop.p[2 * i + 1] / 10]), S = [0];
P.slice(1).forEach((p, i) => S.push(S[i] + Math.hypot(p[0] - P[i][0], p[1] - P[i][1])));
const on = (s) => { const i = S.findIndex((t) => t > s), t = (s - S[i - 1]) / (S[i] - S[i - 1]); return P[i - 1].map((c, k) => c + (P[i][k] - c) * t); };
const [near0, near1] = [-18, 75].map((u) => { const [e, n] = world([u, -8]); let best = 0; P.forEach(([x, y], i) => { if (Math.hypot(x - e, y - n) < Math.hypot(P[best][0] - e, P[best][1] - n)) best = i; }); return S[best]; });
const hulls = [];
for (let s = near0; s <= near1; s += 0.5) { const a = on(s - LONG * 0.35), b = on(s + LONG * 0.35); hulls.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])]); }
const points = faces.flatMap((f) => { const out = []; for (let i = 0; i < f.length; i++) { const a = f[i], b = f[(i + 1) % f.length], c = f[(i + 2) % f.length], n = Math.min(60, 1 + Math.ceil(Math.hypot(...b.map((x, k) => x - a[k])) / 0.4)); for (let j = 0; j <= n; j++) { const p = a.map((x, k) => x + ((b[k] - x) * j) / n); out.push(p); if (f.length > 2) for (let q = 1; q < 6; q++) out.push(p.map((x, k) => x + ((c[k] - x) * q) / 6)); } } return out; });
const low = points.filter((p) => p[2] < TALL && p[2] > -0.6);
let room = 99, where = '';
for (const [e, n, y] of low) for (const [x, z, a] of hulls) {
  const du = Math.abs((e - x) * Math.cos(a) + (n - z) * Math.sin(a)) - LONG / 2, dv = Math.abs(-(e - x) * Math.sin(a) + (n - z) * Math.cos(a)) - HALF, d = du < 0 ? dv : Math.hypot(du, Math.max(dv, 0));
  if (d < room) { room = d; where = `at ${e.toFixed(1)}, ${n.toFixed(1)}, ${y.toFixed(1)} m up`; }
}
check('The boats pass with room on both sides', hulls.length > 100 && room > 0.8, `least ${room.toFixed(2)} m ${where}, ${low.length} points beside ${hulls.length} places of the boat`);
check('The boats pass under the roof and the working bridge', TROUGH.under > TALL + 0.1 && BRIDGE.under > TALL + 0.1, `${TROUGH.under} and ${BRIDGE.under} m over the water, a boat with people ${TALL} m`);
const lane = hulls.map(([x, y]) => [x, y]), wet = ([e, n]) => city.wetAt(e, -n);
check('The boats stay on the water', lane.every(wet), `${lane.filter(wet).length} of ${lane.length} places`);

const mid = (r) => [(r.u[0] + r.u[1]) / 2, (r.v[0] + r.v[1]) / 2], corners = (r) => r.u.flatMap((u) => r.v.map((v) => [u, v]));
const wetUv = [...corners(TROUGH), mid(TROUGH), ...PIT, mid(BRIDGE), [FILL.south[0], FILL.bank + 1.2], [FILL.south[1], FILL.bank + 1.2]];
check('Trough, pit and bridge lie between the quays', wetUv.every((p) => wet(world(p))), `${wetUv.filter((p) => wet(world(p))).length} of ${wetUv.length} places in the canal`);
const ashore = [[FILL.north[0], 0.6], [FILL.north[1], 0.6], [FILL.south[0], FILL.bank - 0.6], [FILL.south[1], FILL.bank - 0.6], [BRIDGE.u[0], 1], [BRIDGE.u[1], 1]];
check('The filled ground and the bridge reach the quays', ashore.every((p) => !wet(world(p))), `${ashore.filter((p) => !wet(world(p))).length} of ${ashore.length} places just beyond them on land`);

const berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]), nearest = Math.min(...berths.map(([e, n]) => low.reduce((d, p) => Math.min(d, Math.hypot(p[0] - e, p[1] - n)), 1e9)));
check('No boat is moored in it', nearest > 4, `nearest ${nearest.toFixed(1)} m`);

const spots = solids.map((r) => Array.from({ length: 121 }, (_, i) => { const a = (i % 11) / 10, b = Math.floor(i / 11) / 10; return [0, 1].map((k) => (r[0][k] * (1 - a) + r[1][k] * a) * (1 - b) + (r[3][k] * (1 - a) + r[2][k] * a) * b); }));
const bad = (test) => spots.filter((r) => r.some(([e, n]) => test(e, -n))).map((r) => r[60].map(Math.round).join(','));
for (const [name, test] of [['a street', (x, z) => city.linesAt(x, z).length > 0], ['a house', (x, z) => city.buildingsAt(x, z).length > 0], ['water', (x, z) => city.wetAt(x, z)]]) check(`Nothing on the yard stands in ${name}`, solids.length > 15 && !bad(test).length, `${solids.length} things${bad(test).length ? ': ' + bad(test).join('; ') : ''}`);
const things = spots.filter((_, i) => Math.hypot(...solids[i][0].map((c, k) => c - solids[i][3][k])) > 1), hit = things.flatMap((a, i) => things.slice(i + 1).filter((b) => a.some((p) => b.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.4))).map((b) => `${a[60].map(Math.round)} and ${b[60].map(Math.round)}`));
check('Nothing on the yard stands in another thing', !hit.length, `${things.length} things${hit.length ? ': ' + hit.join('; ') : ''}`);
// In the dam's own frame again: things stand on what is under them.
const O = world([0, 0]), A = world([1, 0]).map((c, i) => c - O[i]), own = ([e, n, y]) => [(e - O[0]) * A[0] + (n - O[1]) * A[1], (n - O[1]) * A[0] - (e - O[0]) * A[1], y];
const heads = faces.filter((f) => f.length === 10).map((f) => own(f[0])), through = heads.filter(([u, v]) => u > BRIDGE.u[0] - 0.4 && u < BRIDGE.u[1] && v < 0 && v > BRIDGE.v[0]);
const lip = soils.flat().map(own).filter(([u, v]) => v > 0.3 && v < 0.4 && u < 32).map((p) => p[2]);
check('The filled ground ends level with the quay', lip.length > 20 && Math.max(...lip) < DROP + 0.1 && Math.min(...lip) > DROP - 0.1, `${lip.length} places, ${Math.min(...lip).toFixed(2)} to ${Math.max(...lip).toFixed(2)} m, the quay ${DROP}`);
check('No pipe comes up through the bridge', heads.length > 20 && !through.length, `${heads.length} pipes, ${through.length} under it`);
const tracks = faces.filter((f) => f.length === 6).map((f) => f.map(own)).filter(([[u]]) => u > BRIDGE.u[0]), gap = Math.min(...tracks.flat().map((q) => q[2])) - BRIDGE.deck; // the outlines of its tracks
check('The crane stands on the bridge', tracks.length === 4 && gap > 0 && gap < 0.03, `${(gap * 100).toFixed(1)} cm over the deck`);
check('The crane has its red lamp at the top', tips.length === 1 && tips[0][1] > 30, `${tips.map((t) => t[1].toFixed(1))} m over the water`);
process.exit(failed ? 1 : 0);
