// The canal beside Feskekörka: the floating terrace, the posts and the boats lie in the water, clear of the sightseeing boats and of
// what is moored there, and every table stands on the deck. No browser or build needed: node tests/rosenlund-canal.mjs
import { readFileSync } from 'node:fs';
import { CANAL_BOATS, HULL, POSTS, STEPS, TERRACE_TABLES, atSteps, world } from '../src/landmarks/rosenlund-canal.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const inside = (e, n, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > n) !== (r[j][1] > n) && e < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const metres = (p) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, p[2 * i + 1] / 10]);
const toLine = (e, n, l) => Math.min(...l.slice(1).map(([x1, y1], i) => { const [x0, y0] = l[i], dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((e - x0) * dx + (n - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(e - x0 - t * dx, n - y0 - t * dy); }));

const { water } = readLayer('water'), { loop, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
const pools = water.filter((w) => w.r?.length).map((w) => w.r.map(metres)), wet = ([e, n]) => pools.some(([o, ...holes]) => inside(e, n, o) && !holes.some((h) => inside(e, n, h)));
const tour = metres(loop.p), berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]);

const { u0, u1, v0, v1 } = HULL, sides = [];
for (let u = u0; u <= u1; u += 0.5) sides.push(world(u, v0), world(u, v1));
for (let v = v0; v <= v1; v += 0.5) sides.push(world(u0, v), world(u1, v));
const boats = CANAL_BOATS.flatMap(({ x, z, heading: h }) => [-2.8, 0, 2.8].map((k) => [x + k * Math.sin(h), -(z + k * Math.cos(h))])), posts = POSTS.map(([u, v]) => world(u, v));
check('The barge lies in the water', sides.every(wet), `${sides.filter(wet).length} of ${sides.length} places along its sides`);
check('Boats and posts are in the water', [...boats, ...posts].every(wet), `${[...boats, ...posts].filter(wet).length} of ${boats.length + posts.length} places`);
const least = (list) => Math.min(...list.map(([e, n]) => toLine(e, n, tour)));
check('Sightseeing boats pass well clear', least(sides) > 4 && least([...boats, ...posts]) > 4, `barge ${least(sides).toFixed(1)} m, boats and posts ${least([...boats, ...posts]).toFixed(1)} m from their course`);
const near = Math.min(...berths.flatMap(([e, n]) => [...sides, ...boats].map(([x, y]) => Math.hypot(e - x, n - y))));
check('Nothing else is moored on top of them', near > 3, `nearest ${near.toFixed(1)} m`);
const deck = [[u0 + 0.6, v0 + 0.4], [u1 - 0.6, v0 + 0.4], [u1 - 0.6, v1 - 0.4], [u0 + 0.6, v1 - 0.4]].map(([u, v]) => world(u, v));
const corners = TERRACE_TABLES.map(({ e, n, turn, long }) => [-1, 1].flatMap((a) => [-1, 1].map((b) => { const u = a * (long ? 1.05 : 0.9), v = b * (long ? 0.75 : 0.35); return [e + u * Math.cos(turn) - v * Math.sin(turn), n + u * Math.sin(turn) + v * Math.cos(turn)]; })));
check('Every table stands on the deck', corners.every((c) => c.every(([e, n]) => inside(e, n, deck))), `${corners.filter((c) => c.every(([e, n]) => inside(e, n, deck))).length} of ${corners.length}`);
// The steps, measured from the quay's edge in the map: they end short of the barge, and both ends lie on the edge.
const shore = pools.flat().flatMap((r) => r.map((p, i) => [r[(i + r.length - 1) % r.length], p])), outer = 0.12 + STEPS.treads * STEPS.deep;
const room = Math.min(...sides.map(([e, n]) => Math.min(...shore.map((l) => toLine(e, n, l)))));
check('The steps to the water end before the barge', room > outer - 0.02, `${room.toFixed(2)} m of water, ${outer.toFixed(2)} m of steps`);
const heads = [STEPS.u0 + 0.1, 0, STEPS.u1 - 0.1].map((u) => { const [e, n] = world(u, -15.79 + 0.0128 * u); return atSteps(e, -n) && Math.min(...shore.map((l) => toLine(e, n, l))) < 0.1; });
check('The steps follow the edge of the quay', heads.every(Boolean), heads.join(' '));
process.exit(failed ? 1 : 0);
