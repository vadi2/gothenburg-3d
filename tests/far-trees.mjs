// The trees outside the woods beyond the edge of the map (pipeline/far_trees.py): surveyed, or seen from space. Without a browser, in a few seconds.
// Usage: node tests/far-trees.mjs
// run-all: 6 s
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { inReal, STREETS } from '../src/core/beyond-edge.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { Grid } from '../src/core/spatial.js';
import { inflate } from '../src/core/unpack.js';
import { FAR_HEDGES } from '../src/yards/far-hedges.js';
import { readLayer } from './lib/sense.mjs';

globalThis.location ??= { search: '' }; // the woods ask for the quality level
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { takenAt } = await vite.ssrLoadModule('/src/features/outskirts.js'), { read } = await vite.ssrLoadModule('/src/core/land-beyond.js');
const { far } = await vite.ssrLoadModule('/src/yards/far.js'), eklanda = await vite.ssrLoadModule('/src/yards/far/eklanda.js');
const { gapsBetween, readTrees } = await vite.ssrLoadModule('/src/features/trees/singles.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer), data = read(await packed('outskirts.bin'));
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));

const list = readTrees(await packed('far-trees.bin')), within = (x0, z0, x1, z1) => list.filter((t) => t.x > x0 && t.x < x1 && t.z > z0 && t.z < z1);
check(list.length > 60000 && list.every((t) => out(t.x, t.z) > 0 && !inReal(t.x, t.z)), `${list.length} single trees beyond the map, none where the city's own data has them`);
check(list.every((t) => t.high < 45) && list.some((t) => t.needle && t.surveyed) && list.some((t) => !t.surveyed), 'heights as of trees, conifers among them, and crowns seen from space');
check(within(-4390, 5590, -4310, 5650).length >= 40, `the square by the ball court south-west of Grimmered has its trees (${within(-4390, 5590, -4310, 5650).length})`);
const wood = list.filter((t) => { const c = Math.floor((t.x - data.x0) / data.pixel), r = Math.floor((t.z - data.z0) / data.pixel); return (data.ground[r * data.width + c] & 7) === 1; });
check(wood.length < list.length * 0.001, `none in a wood, which is filled up anyway (${wood.length})`); // rounding to half a metre
const felled = new Set(far('FELLED').map(String)); // outskirts.js leaves these out
const streets = await takenAt(data, new Map(), out, async () => {}), shut = list.filter((t) => streets(t.x, t.z) && !felled.has(`${t.x},${t.z}`) && ![...STREETS, [-4180, 2785, -3970, 3034]].some(([x0, z0, x1, z1]) => t.x >= x0 && t.x <= x1 && t.z >= z0 && t.z <= z1));
// Between the real streets (see REAL_STREETS in outskirts.js) those are not drawn.
check(!shut.length, `none in a street, path or hedge as they are drawn there${shut.slice(0, 5).map((t) => ` ${t.x},${t.z}`)} (if some: node pipeline/far_trees_aside.mjs)`);
const ROOM = 10; // for houses and streets added since that script last ran: the game leaves out a tree that stands in one
const real = new Grid(20), ways = segments.filter((s) => s.t === 'road' && !s.tu);
for (const s of ways) for (let i = 2, r = roadWidth(s) / 2 + 0.25, { p } = s; i < p.length; i += 2) {
  const [a, b, c, d] = [p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10];
  if (out(a, b) || out(c, d)) real.insert([a, b, c, d, r], Math.min(a, c) - r, Math.min(b, d) - r, Math.max(a, c) + r, Math.max(b, d) + r);
}
const { unit, hedges } = json('far-hedges.json');
for (const line of [...FAR_HEDGES, ...eklanda.HEDGES, ...hedges.map((h) => { let x = 0, z = 0; return Array.from({ length: h.length / 2 }, (_, i) => [(x += h[2 * i]) * unit, (z += h[2 * i + 1]) * unit]); })]) for (let i = 1, r = 0.6; i < line.length; i++) {
  const [[a, b], [c, d]] = [line[i - 1], line[i]];
  real.insert([a, b, c, d, r], Math.min(a, c) - r, Math.min(b, d) - r, Math.max(a, c) + r, Math.max(b, d) + r);
}
const run = list.filter((t) => !felled.has(`${t.x},${t.z}`) && real.at(t.x, t.z).some(([a, b, c, d, r]) => distSqToSegment(t.x, t.z, a, b, c, d) < r * r));
check(real.at(-4403, -2644.5).length && run.length <= ROOM, `nor, but for ${run.length}, in one of the real streets or garden hedges out there${run.slice(0, 5).map((t) => ` ${t.x},${t.z}`)}`);
let told = '';
try { readTrees(new TextEncoder().encode('<!DOCTYPE html><title>Not here</title>').buffer); } catch (e) { told = e.message; }
check(told, 'a server that answers with its start page is found out');
const houses = [...readLayer('buildings').buildings, ...json('far-houses.json').buildings].map((b) => b.r[0].map((v, i) => (i % 2 ? -v : v) / 10)).filter((r) => out(r[0], r[1]) > 0), at = new Map();
for (const t of list) { const k = `${Math.floor(t.x / 50)} ${Math.floor(t.z / 50)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(t); }
const inside = houses.reduce((n, r) => {
  const xs = r.filter((_, i) => !(i % 2)), zs = r.filter((_, i) => i % 2);
  for (let i = Math.floor(Math.min(...xs) / 50); i <= Math.max(...xs) / 50; i++) for (let j = Math.floor(Math.min(...zs) / 50); j <= Math.max(...zs) / 50; j++) n += (at.get(`${i} ${j}`) ?? []).filter((t) => !felled.has(`${t.x},${t.z}`) && pointInRing(t.x, t.z, r)).length;
  return n;
}, 0);
check(houses.length > 5000 && inside <= ROOM, `hardly any in one of ${houses.length} houses (${inside}; if more: run pipeline/far_trees.py again)`);
const row = Array.from({ length: 4 }, (_, i) => ({ x: i * 10, z: 0, surveyed: true })), gap = gapsBetween([...row, { x: 200, z: 0, surveyed: false }]);
check(!gap(15, 20) && gap(15, 60) && !gap(203, 0) && gap(210, 0), 'small trees are made up only where the ground is not surveyed, and clear of the crowns that are known');

await vite.close();
process.exit(bad ? 1 : 0);
