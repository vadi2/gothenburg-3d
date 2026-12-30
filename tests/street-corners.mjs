// run-all: 6 s
// Where the kerb goes round a corner in an arc (src/core/street-corners.js): it has a kerb to go on from at both ends, the arcs of a short piece of street don't
// pass each other, and neither the arc nor its pavement lies on a street, a track, a path or a house. Without a browser.
import { registerHooks } from 'node:module';
import { readLayer } from './lib/sense.mjs';
registerHooks({ load: (url, context, next) => next(url, url.endsWith('.json') ? { ...context, importAttributes: { type: 'json' } } : context) });
const { flatToXZArray, inRings, ringBounds } = await import('../src/core/geo.js');
const { Grid } = await import('../src/core/spatial.js');
const { arcPoints, streetCorners } = await import('../src/core/street-corners.js');
const { bareSide, M_ALL, streetIndex } = await import('../src/features/street-index.js');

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
process.exit(bad ? 1 : 0);
