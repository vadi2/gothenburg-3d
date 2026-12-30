// The asphalt between the carriageways of a highway (tests/road-asphalt.mjs looks at that itself): painted arrows where ramps part and join, and none of them in a lane. Without a browser.
// Usage: node tests/highway-medians.mjs
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { flatToXZArray, inRings, ringBounds } from '../src/core/geo.js';
import { highwayLanes, isHighway, linesOf, noPavement, roadWidth } from '../src/core/road-width.js';
import { readLayer } from './lib/sense.mjs';

registerHooks({ load: (url, context, next) => (url.endsWith('.json') ? next(url, { ...context, importAttributes: { type: 'json' } }) : next(url, context)) }); // as Vite reads it
const { along, MAJOR, streetIndex } = await import('../src/features/street-index.js');
const { chevrons, forkBeside } = await import('../src/traffic/chevrons.js');
const { linesOf: roadsOf, plan } = await import('../src/features/highway-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const run = (steps) => { for (;;) { const { done, value } = steps.next(); if (done) return value; } };

const { segments } = readLayer('roads');
const strips = JSON.parse(readFileSync('public/data/road-asphalt.json')).areas.map((flat) => flat.map(flatToXZArray)).map((rings) => ({ ...ringBounds(rings[0]), within: inRings(rings) }));
const onMedian = (x, z) => strips.some((s) => x >= s.minx && x <= s.maxx && z >= s.minz && z <= s.maxz && s.within(x, z));

const ctx = { onMedian }, streets = run(streetIndex(ctx, segments)), arrows = run(chevrons(ctx, streets));
check(arrows.length > 500, `${arrows.length} strokes of arrows`);
/** m that a point lies inside the edge lines of a road there, if it does. */
const inLane = (x, z) => Math.max(0, ...streets.around(x, z).filter((o) => o.kind === MAJOR && (o.lanes || o.ramp)).map((o) => {
  const t = along(o, x, z), off = (x - o.ax) * -o.uz + (z - o.az) * o.ux, edges = o.lines.filter((l) => !l.gap).map((l) => l.off + ((l.to ?? l.off) - l.off) * t / o.len);
  return t > 0 && t < o.len ? Math.min(off - Math.min(...edges), Math.max(...edges) - off) : 0;
}));
const wrong = arrows.filter((a) => a.some(([x, z]) => inLane(x, z) > 0.3));
check(!wrong.length, `none reaches into a lane ${wrong.slice(0, 12).map(([[x, z]]) => `${x.toFixed(0)},${z.toFixed(0)}`).join(' ')}`);

// Two roads that drive east side by side, 4 m of asphalt between them, and a third that comes the other way.
const ROAD = { t: 'road', c: 'primary', n: 'Dag Hammarskjöldsleden', ow: 1, ln: 2, w: 78 };
const lay = (...list) => list.map(([y, more = {}]) => ({ ...ROAD, p: more.ow === 2 || more.west ? [3000, y * 10, 0, y * 10] : [0, y * 10, 3000, y * 10], ...more }));
const paint = (list, paved = () => true) => { const c = { onMedian: paved }, s = run(streetIndex(c, list)); return { c, s, strokes: run(chevrons(c, s)) }; };
const east = paint(lay([0], [11.8])).strokes, west = paint(lay([0, { west: true }], [11.8, { west: true }])).strokes;
check(east.length > 100 && east.every(([tip, end]) => end[0] > tip[0]) && west.length > 100 && west.every(([tip, end]) => end[0] < tip[0]), 'arrows point at those who come driving, whichever way that is');
const backwards = paint(lay([0, { ow: 2 }], [11.8, { ow: 2 }])).strokes; // drawn from the end to the start, driven from 0 to 300
check(backwards.length > 100 && backwards.every(([tip, end]) => end[0] > tip[0]), 'also where a road is drawn against its traffic');
check(!paint(lay([0], [11.8]), () => false).strokes.length, 'nothing is painted on grass');
const between = paint(lay([0], [14, { west: true }])).strokes, narrow = paint(lay([0], [11.8, { west: true }])).strokes;
check(between.length > 100 && between.every(([tip, end]) => Math.abs(tip[1] + 7) < Math.abs(end[1] + 7) && (end[0] - tip[0]) * (end[1] > -7 ? 1 : -1) > 0) && !narrow.length, 'between two directions half an arrow on either side of the barrier, where it is wide enough');
const parted = { c: 'motorway', n: undefined }, far = paint(lay([0, parted], [11.8, parted]));
const fork = paint([{ ...ROAD, ...parted, p: [0, 0, 3000, 0] }, { ...ROAD, ...parted, sc: 'link', w: 50, p: [0, 0, 400, -120, 3000, -120] }]);
const reach = Math.max(...fork.strokes.flat().map(([x]) => x)), beside = (x) => forkBeside(fork.c, fork.s, fork.s.marked.find((p) => p.lanes), x, 0, 1);
check(!far.strokes.length && fork.strokes.length > 20 && reach < 130, `on a motorway only near where a ramp leaves it, here as far as ${reach.toFixed(0)} m`);
check(beside(80) && !beside(200), 'and there no guard rail stands');

// Guard rails, on flat ground without houses: lists of posts.
const rails = (c, s) => {
  Object.assign(c, { heightAt: () => 0, blockedAt: () => null, nearestRoad: () => null });
  Object.assign(s, { busy: () => false, stopAt: () => false });
  return [...roadsOf(s.marked)].flatMap((l) => [-1, 1].flatMap((side) => plan(c, s, l, side)));
};
const across = ([a, b, c, d], p, q) => { // does the rail from p to q cross the middle line of this stroke?
  const [ux, uz] = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], [vx, vz] = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], turn = (x, z, o, w, m, k) => Math.sign((o - x) * (k - z) - (w - z) * (m - x));
  return turn(ux, uz, vx, vz, p.x, p.z) !== turn(ux, uz, vx, vz, q.x, q.z) && turn(p.x, p.z, q.x, q.z, ux, uz) !== turn(p.x, p.z, q.x, q.z, vx, vz);
};
const cells = new Map(), cell = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`;
for (const a of arrows) { const k = cell(...a[0]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(a); }
const crossed = new Set();
for (const r of rails(ctx, streets)) for (let i = 0; i + 1 < r.length; i++) for (const dx of [-20, 0, 20]) for (const dz of [-20, 0, 20]) for (const a of cells.get(cell(r[i].x + dx, r[i].z + dz)) ?? []) if (across(a, r[i], r[i + 1])) crossed.add(a);
check(crossed.size < 25, `${crossed.size} strokes lie under a guard rail ${[...crossed].slice(0, 12).map(([[x, z]]) => `${x.toFixed(0)},${z.toFixed(0)}`).join(' ')}`);
/** m along the median of two carriageways, 6 m apart, that have no rail in it; paved(x): is the median asphalt there? */
const open = (paved) => {
  const { c, s } = paint(lay([0, parted], [14, { ...parted, west: true }]), (x) => paved(x)), all = rails(c, s).filter((r) => r.every((o) => o.z < -2 && o.z > -12));
  let none = 0;
  for (let x = 6; x < 294; x++) if (!all.some((r) => Math.min(...r.map((o) => o.x)) <= x && Math.max(...r.map((o) => o.x)) >= x)) none++;
  return none;
};
const holes = [() => true, () => false, (x) => x < 100 || x > 130, (x) => x > 100 && x < 116, (x) => x > 150].map(open);
check(holes.every((m) => m <= 4), `a median has its rail all along, also where only some of it is paved: ${holes.join(', ')} m without`);

const like = segments.filter((s) => s.n === 'Dag Hammarskjöldsleden' && s.c === 'primary' && !s.br);
check(like.every((s) => linesOf(s).filter((l) => !l.gap && Math.abs(l.off) < roadWidth(s) / 2).length === 2), 'Dag Hammarskjöldsleden has edge lines');
check(like.filter(isHighway).every((s) => highwayLanes(s).lanes === s.ln), 'as many lanes as the map says, however wide its asphalt is');
check(like.filter((s) => s.np).every((s) => { for (let m = 0; m < 500; m += 10) if (noPavement(s.np, m) === 3) return false; return true; }), 'and no kerb where it has no pavement (if not: run pipeline/no_pavements.py again)');
process.exit(bad ? 1 : 0);
