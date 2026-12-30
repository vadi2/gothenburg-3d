// What stands and floats in the river by Hisingsbron and before Ringön (src/bridges/by-hisingsbron.js): in the water, clear of the bridge and of the boats that lie or sail there,
// its sides look outwards. And the bridge's towers stand on both sides of the way between its jetties.
// No browser or build needed: node tests/by-hisingsbron.mjs
import { readFileSync } from 'node:fs';
import { BY_HISINGSBRON, drawByHisingsbron } from '../src/bridges/by-hisingsbron.js';
import { liftTowers } from '../src/bridges/great.js';
import { buildShore } from '../src/bridges/shore.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { DROP } from '../src/core/low-water.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.slice(0, 6).join('; ') : all})`); if (bad.length) failed++; };
const place = ([x, , z]) => `${x.toFixed(1)},${z.toFixed(1)}`, corners = (a) => [0, 3, 6, 9].map((i) => a.slice(i, i + 3));
const shore = buildShore(readLayer('water').water, readLayer('meta').extent_m, () => 0), G = 3, SEA = G - DROP, quads = [], beams = [];
drawByHisingsbron({ quad: (...a) => quads.push(corners(a)), beam: (a, b) => beams.push([a, b]) }, () => G);
const parts = [...quads, ...beams], points = parts.flat();
check('Nothing is drawn at a broken place', points.filter((p) => p.length !== 3 || !p.every(Number.isFinite)).map(String), `${points.length} corners`);
check('All of it stands in the water', points.filter(([x, , z]) => !shore.inWater(x, z)).map(place), 'no corner on land');
check('Nothing is higher than a few metres', points.filter((p) => p[1] > SEA + 5).map(place), `the highest ${(Math.max(...points.map((p) => p[1])) - SEA).toFixed(1)} m over the water`);

// Each solid is drawn as its sides, one after another, and then its top.
const level = (q) => q.every((p) => Math.abs(p[1] - q[0][1]) < 1e-6), solids = [];
for (const [i, q] of quads.entries()) { if (!i || (!level(q) && level(quads[i - 1]))) solids.push([]); solids.at(-1).push(q); }
const normal = ([a, b, c]) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; };
check('Every solid has a top and reaches under the water', solids.filter((s) => !s.some(level) || Math.min(...s.flat().map((p) => p[1])) > SEA - 0.2).map((s) => place(s[0][0])), `${solids.length} solids`);
check('Their tops face up, their sides outwards', solids.flatMap((s) => {
  const all = s.flat(), m = [0, 2].map((i) => all.reduce((n, p) => n + p[i], 0) / all.length);
  return s.filter((q) => { const n = normal(q); return level(q) ? n[1] <= 0 : n[0] * (q[0][0] - m[0]) + n[2] * (q[0][2] - m[1]) <= 0; }).map((q) => place(q[0]));
}), `${quads.length} faces`);

// The bridge: its axis from the photo, its towers as great.js places them.
const axis = { x: 49.4, z: -865, ux: 0.5572, uz: 0.8304 }, uv = ({ x, z }) => [(x - axis.x) * axis.ux + (z - axis.z) * axis.uz, -(x - axis.x) * axis.uz + (z - axis.z) * axis.ux];
const near = points.filter(([x, , z]) => { const [u, v] = uv({ x, z }); return Math.abs(u) < 130 && v > -40 && v < 26; });
check('Nothing but the jetties lies by the bridge', near.map(place), 'clear for 13 m on both sides');
const feet = [], g = { u0: -110, u1: 107, v0: -26.3, v1: 12.5, deckY: () => 8, uv, at: (u, v) => [axis.x + axis.ux * u - axis.uz * v, axis.z + axis.uz * u + axis.ux * v] };
liftTowers(g, { beam() {}, quad: (...a) => feet.push(...corners(a).filter((p) => p[1] < 0)) });
const along = feet.map(([x, , z]) => uv({ x, z })[0]), jetties = BY_HISINGSBRON.filter((q) => q.free).map(({ p }) => { const r = [...flatToXZArray(p)], u = r.flatMap((_, i) => (i % 2 ? [] : [uv({ x: r[i], z: r[i + 1] })])).filter(([, v]) => Math.abs(v + 7) < 24).map(([n]) => n); return [Math.min(...u), Math.max(...u)]; });
const north = jetties.filter(([u]) => u < 15).map((j) => j[1]), south = jetties.filter(([u]) => u > 15).map((j) => j[0]), inside = along.filter((u) => u > Math.max(...north) && u < Math.min(...south));
check('No tower stands in the way between the jetties', [...(north.length === 2 && south.length === 2 && along.length ? [] : ['jetties or towers are missing']), ...inside.map((u) => `${u.toFixed(1)} m along`)], `free from ${Math.max(...north).toFixed(1)} to ${Math.min(...south).toFixed(1)} m along the bridge`);

// Boats, bow to stern, against all of it.
const rings = BY_HISINGSBRON.map(({ p }) => [...flatToXZArray(p)]), spots = [...points, ...parts.flatMap((q) => q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return Array.from({ length: 20 }, (_, k) => a.map((v, j) => v + ((b[j] - v) * k) / 20)); }))];
const hits = (x, z, r) => rings.some((ring) => pointInRing(x, z, ring)) || spots.some((p) => Math.hypot(p[0] - x, p[2] - z) < r);
const { moored, loop, ferries } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), LONG = [4.2, 7, 10, 18, 12, 15.5], kind = (t) => (t & 3) + ((t >> 3) << 2); // as kindOf in features/boats.js
const lying = [];
for (let i = 0; i < moored.length; i += 4) for (const t of [-0.5, -0.25, 0, 0.25, 0.5]) { const h = moored[i + 3] / 100, l = LONG[kind(moored[i])] * t, x = moored[i + 1] / 10 + Math.sin(h) * l, z = -moored[i + 2] / 10 - Math.cos(h) * l; if (hits(x, z, 1.5)) lying.push(place([x, 0, z])); }
check('No moored boat lies in it', lying, `${moored.length / 4} boats`);
const sailing = [loop, ...ferries].flatMap(({ p }) => p.flatMap((v, i) => (i % 2 ? [] : [[v / 10, 0, -p[i + 1] / 10]]))).filter(([x, , z]) => hits(x, z, 5));
check('No boat sails through it', sailing.map(place), 'the sightseeing boats and ferries keep 5 m off');
process.exit(failed ? 1 : 0);
