// run-all: 6 s
// Where the kerb goes round a corner in an arc (src/core/street-corners.js): it has a kerb to go on from at both ends, the arcs of a short piece of street don't
// pass each other, and neither the arc nor its pavement lies on a street, a track, a path or a house.
// And paving that lies over other paving has a height of its own (src/core/paving-steps.js; its rules by themselves: tests/paving-steps.mjs). Without a browser.
import { registerHooks } from 'node:module';
import { readLayer } from './lib/sense.mjs';
registerHooks({ load: (url, context, next) => next(url, url.endsWith('.json') ? { ...context, importAttributes: { type: 'json' } } : context) });
const { distSqToSegment, flatToXZArray, inRings, ringBounds } = await import('../src/core/geo.js');
const { Grid } = await import('../src/core/spatial.js');
const { arcPoints, streetCorners } = await import('../src/core/street-corners.js');
const { letDown, near, overlay } = await import('../src/core/paving-steps.js');
const { bareSide, M_ALL, M_CUT, streetIndex } = await import('../src/features/street-index.js');

let bad = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad++; };
const at = (list) => list.slice(0, 5).map((c) => `(${c.x.toFixed(0)}, ${c.z.toFixed(0)})`).join(' ');

const { segments } = readLayer('roads'), houses = new Grid(40);
for (const { r } of readLayer('buildings').buildings) { const rings = r.map(flatToXZArray), b = ringBounds(rings[0]); houses.insert(inRings(rings), b.minx, b.minz, b.maxx, b.maxz); }
const house = (x, z) => houses.at(x, z).some((within) => within(x, z));
const ctx = { corners: null, blockedAt: (x, z) => (house(x, z) ? { kind: 'building' } : null) };
const corners = (ctx.corners = streetCorners(segments, house)), steps = streetIndex(ctx, segments);
let step = steps.next();
while (!step.done) step = steps.next();
const streets = step.value;

check(corners.length > 2500, `${corners.length} corners are rounded`);
const loose = corners.filter((c) => c.sides.some(({ side, cut }, k) => {
  const p = c.pieces[k];
  if (!p) return true;
  const m = cut.t * p.len, ex = -p.uz * side, ez = p.ux * side;
  return !p.kerb || bareSide(p, p.ax + p.ux * m, p.az + p.uz * m, ex, ez) === 2;
}));
check(!loose.length, `each has a kerb to go on from at both ends: ${loose.length} without ${at(loose)}`);
const crossed = corners.filter((c) => c.sides.some(({ side, cut }, k) => !cut.atEnd && c.pieces[k].corners.some((o) => o.atEnd && o.side === side && o.t < cut.t - 1e-6)));
check(!crossed.length, `the arcs at both ends of a piece of street don't pass each other: ${crossed.length} do ${at(crossed)}`);
const over = corners.filter((c) => [0.1, 1.2].some((behind) => arcPoints(c, behind, 16).some(([x, z]) => streets.covering(x, z, M_ALL, 0.15, null, false))));
check(!over.length, `none lies on another street, a track or a path: ${over.length} do ${at(over)}`);
const housed = corners.filter((c) => [0.1, 0.6].some((behind) => arcPoints(c, behind, 8).some(([x, z]) => house(x, z))));
check(!housed.length, `none lies in a house: ${housed.length} do ${at(housed)}`);
const lost = corners.filter((c) => arcPoints(c, 0.5, 4).slice(1, -1).some(([x, z]) => !streets.behindCorner(x, z).some((o) => o.c === c && Math.abs(o.behind - 0.5) < 0.01)));
check(!lost.length, `the pavement round it is found again: ${lost.length} not ${at(lost)}`);

for (const p of streets.kerbed) letDown(p, streets);
let pairs = 0, ahead = 0;
const same = [], edges = [];
for (const p of streets.kerbed) for (const q of near(p, streets)) {
  const over = q === p ? 0 : overlay(p, q), here = { x: (p.ax + p.bx) / 2, z: (p.az + p.bz) / 2 };
  if (over > 0.7) { pairs++; if (p.down === q.down) same.push(here); }
  if (over < 0) { ahead++; if (p.down !== q.down) edges.push(here); }
}
// The asphalt between tram rails (pipeline/road_medians.py) ends at the edge of a street with a track in it: beyond it stands the kerb.
const filled = new Grid(60), chink = (x, z) => filled.at(x, z).some((within) => within(x, z));
for (const flat of readLayer('road-asphalt').chinks) { const rings = flat.map(flatToXZArray), b = ringBounds(rings[0]); filled.insert(inRings(rings), b.minx, b.minz, b.maxx, b.maxz); }
const under = new Grid(30); // trams in tunnels
for (const s of segments) if (s.t === 'rail' && s.lv < 0) for (let i = 0, l = flatToXZArray(s.p); i + 3 < l.length; i += 2) under.insert([l[i], l[i + 1], l[i + 2], l[i + 3]], Math.min(l[i], l[i + 2]) - 2, Math.min(l[i + 1], l[i + 3]) - 2, Math.max(l[i], l[i + 2]) + 2, Math.max(l[i + 1], l[i + 3]) + 2);
let gone = 0, above = 0;
for (const p of streets.kerbed) for (const side of [1, -1]) for (let m = 0.25; m < p.len; m += 0.5) {
  const d = p.hw + 0.1, x = p.ax + p.ux * m - p.uz * side * d, z = p.az + p.uz * m + p.ux * side * d;
  if (!chink(x, z)) continue;
  if (!streets.trackNear(x, z, 0.35)) above += under.at(x, z).some((l) => distSqToSegment(x, z, ...l) < 1.7 ** 2) ? 0.5 : 0;
  else if (!streets.covering(x, z, M_CUT, 0.03, null, false)) gone += 0.5;
}
check(gone < 780, `asphalt beside tram tracks takes the kerb only where two streets or tracks nearly touch: ${gone} m of it`);
check(above < 40, `and none over a tunnel, but for the holes where streets meet: ${above} m`);
const share = (list, all) => (100 * list.length) / all; // %
check(pairs > 40000 && share(same, pairs) < 2, `pavements that lie over each other lie at different heights: ${share(same, pairs).toFixed(1)}% of ${pairs} don't ${at(same)}`);
check(ahead > 25000 && share(edges, ahead) < 25, `most go straight on without an edge across them: ${share(edges, ahead).toFixed(1)}% of ${ahead} have one`);
process.exit(bad ? 1 : 0);
