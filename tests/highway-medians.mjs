// The strips between the carriageways of a highway: paved where the aerial photo shows asphalt, with painted arrows where ramps part and join, and none of them in a lane. Without a browser.
// Usage: node tests/highway-medians.mjs
import { registerHooks } from 'node:module';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { linesOf, noPavement, roadWidth } from '../src/core/road-width.js';
import { readLayer } from './lib/sense.mjs';

registerHooks({ load: (url, context, next) => (url.endsWith('.json') ? next(url, { ...context, importAttributes: { type: 'json' } }) : next(url, context)) }); // as Vite reads it
const { along, MAJOR, streetIndex } = await import('../src/features/street-index.js');
const { chevrons, forkBeside } = await import('../src/traffic/chevrons.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const run = (steps) => { for (;;) { const { done, value } = steps.next(); if (done) return value; } };

const { segments } = readLayer('roads');
const strips = readLayer('landuse').landuse.filter((l) => l.yard === 25).map((l) => l.r.map(flatToXZArray)).map((rings) => {
  let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < rings[0].length; i += 2) { x0 = Math.min(x0, rings[0][i]); x1 = Math.max(x1, rings[0][i]); z0 = Math.min(z0, rings[0][i + 1]); z1 = Math.max(z1, rings[0][i + 1]); }
  return { rings, x0, z0, x1, z1 };
});
const onMedian = (x, z) => strips.some((s) => x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && s.rings.reduce((inside, r) => inside !== pointInRing(x, z, r), false));
check(strips.length > 300, `${strips.length} strips are paved (if not: run pipeline/highway_medians.py again)`);
for (const [x, z, where] of [[1690, 870, 'the middle of the E6 at Liseberg'], [-1686, 4080, 'the middle of Dag Hammarskjöldsleden'], [-1706, 4120, 'where two of its roads join']]) check(onMedian(x, z), `paved: ${where}`);
for (const [x, z, where] of [[-1711, 4040, 'the bushes between its ramps'], [-1665, 4075, 'the slope below its bridge']]) check(!onMedian(x, z), `planted: ${where}`);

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
const lay = (...list) => list.map(([y, more]) => ({ ...ROAD, p: more?.ow === 2 || more?.west ? [3000, y * 10, 0, y * 10] : [0, y * 10, 3000, y * 10], ...more }));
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
const reach = Math.max(...fork.strokes.flat().map(([x]) => x)), beside = (x) => forkBeside(fork.c, fork.s, fork.s.marked.find((p) => p.lanes), x, 0);
check(!far.strokes.length && fork.strokes.length > 20 && reach < 130, `on a motorway only near where a ramp leaves it, here as far as ${reach.toFixed(0)} m`);
check(beside(80) && !beside(200), 'and there no guard rail stands');

const like = segments.filter((s) => s.n === 'Dag Hammarskjöldsleden' && s.c === 'primary' && !s.br);
check(like.every((s) => linesOf(s).filter((l) => !l.gap && Math.abs(l.off) < roadWidth(s) / 2).length === 2), 'Dag Hammarskjöldsleden has edge lines');
check(like.filter((s) => s.np).every((s) => { for (let m = 0; m < 500; m += 10) if (noPavement(s.np, m) === 3) return false; return true; }), 'and no kerb where it has no pavement (if not: run pipeline/no_pavements.py again)');
process.exit(bad ? 1 : 0);
