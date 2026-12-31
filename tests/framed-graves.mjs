// The frames of granite round the graves (src/yards/graves.js) lie in the quarters where photos show them, not in others, and clear of each
// other, of the paths, the hedges and the stones. No browser or build needed: node tests/framed-graves.mjs
import { distSqToSegment, flatToXZArray } from '../src/core/geo.js';
import { roadWidth } from '../src/core/road-width.js';
import { Grid } from '../src/core/spatial.js';
import { area, farCemeteries } from '../src/yards/far-cemeteries.js';
import { hedgeParts, placeGraves, quarterAt, stoneParts } from '../src/yards/graves.js';
import { mappedGraves } from '../src/yards/mapped-graves.js';
import { barsOf, between } from '../src/features/elbow-room.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

// As much of the game as the graves ask for: the streets, the mapped trees and the houses; no lamps and rock.
const streets = new Grid(20);
for (const s of readLayer('roads').segments) {
  const p = flatToXZArray(s.p), seg = { width: roadWidth(s) };
  for (let i = 0; i + 3 < p.length; i += 2) streets.insert([p.slice(i, i + 4), seg], Math.min(p[i], p[i + 2]), Math.min(p[i + 1], p[i + 3]), Math.max(p[i], p[i + 2]), Math.max(p[i + 1], p[i + 3]));
}
const trees = Object.values(readLayer('trees').trees).flatMap((p) => { const q = flatToXZArray(p); return Array.from({ length: q.length / 2 }, (_, i) => ({ x: q[2 * i], z: q[2 * i + 1] })); });
const houses = new Grid(40);
for (const { r } of readLayer('buildings').buildings) { const house = area([flatToXZArray(r[0])]), b = house.box; houses.insert(house, ...b); }
const inHouse = (x, z) => houses.at(x, z).some((house) => house.has(x, z));
const ctx = {
  load: async (name) => readLayer(name),
  trees: { list: trees },
  terrain: { drawnAt: () => 0 },
  stats: {},
  blockedAt: inHouse,
  roadsNearby: () => (x, z, r) => ctx.nearestRoad(x, z, r),
  nearestRoad(x, z, r) {
    let best = null;
    for (const [p, seg] of streets.near(x, z, r)) { const dist = Math.sqrt(distSqToSegment(x, z, ...p)); if (dist < r && dist < (best?.dist ?? Infinity)) best = { dist, seg }; }
    return best;
  },
};
const work = placeGraves(ctx);
let step;
while (!(step = work.next()).done) if (step.value === undefined) await new Promise(setImmediate);
const { graves, hedges } = step.value, framed = graves.filter((g) => g.frame), quarter = quarterAt(readLayer('cemetery-quarters'));

const near = (x, z, r) => graves.filter((g) => Math.hypot(g.x - x, g.z - z) < r);
for (const [name, x, z, r, least, most] of [['Örgryte gamla kyrkogård', 1820, 958, 60, 0.6, 1], ['Östra kyrkogården, its western ring', 2660, -940, 80, 0.6, 1], ['Stampens kyrkogård', 1324, -229, 120, 0, 0.1], ['Västra kyrkogården, between narrow paths', -2775, 2725, 18, 0.35, 1], ['Kvibergs kyrkogård, in the east', 3240, -3430, 60, 0.3, 1], ['Kvibergs kyrkogård, by the entrance', 3430, -3760, 40, 0, 0], ['Nya Varvets kyrkogård', -4705, 2903, 60, 0.2, 1], ['Backa nya kyrkogård, along its hedges', 625, -4055, 40, 0, 0], ['Västra Frölunda kyrkogård, on its gravel', -1680, 6575, 45, 0.5, 1], ['Västra Frölunda kyrkogård, its southern beds', -1686, 6644, 35, 0.35, 0.9]]) {
  const there = near(x, z, r), share = there.filter((g) => g.frame).length / there.length;
  check(`${name}: ${least >= 0.5 ? 'most' : least ? 'many' : 'hardly any'} graves have a frame`, there.length > (r < 30 ? 50 : 100) && share >= least && share <= most, `${Math.round(share * 100)}% of ${there.length}`);
}
check('No grave where the photos show a car park and lawn', !graves.some((g) => quarter(g.x, g.z) === '-'), 'NO_GRAVES in grave_quarters.py');
check('No frames outside the quarters that have them', framed.every((g) => g.share || g.mapped || 'fgd'.includes(quarter(g.x, g.z))), `${framed.length} frames`);

/** A frame as a bar with round ends that lies inside it, 5 cm from its edge. */
const barOf = ({ x, z, rot, frame: [long, wide], back }) => {
  const s = Math.sin(rot), c = Math.cos(rot), r = Math.min(long, wide) / 2 - 0.05, [a, b] = [r - back + 0.05, long - back - r - 0.05];
  return [x + s * a, z + c * a, x + s * b, z + c * b, r];
};
const bars = new Grid(4);
for (const g of framed) { const b = barOf(g); bars.insert({ g, b }, Math.min(b[0], b[2]) - b[4], Math.min(b[1], b[3]) - b[4], Math.max(b[0], b[2]) + b[4], Math.max(b[1], b[3]) + b[4]); }
const touching = (x, z, bar, not) => bars.near(x, z, 2).some(({ g, b }) => g !== not && between(bar, b) < 0);
const count = (list, hit) => list.filter(hit).length;
const overlaps = count(framed, (g) => touching(g.x, g.z, barOf(g), g));
const stones = count(graves, (g) => touching(g.x, g.z, barsOf(g, stoneParts)[0], g));
const green = count(hedges, (h) => touching(h.x, h.z, barsOf(h, hedgeParts)[0]));
const paths = count(framed, (g) => { const [ax, az, bx, bz] = barOf(g); return [0, 0.5, 1].some((t) => { const road = ctx.nearestRoad(ax + (bx - ax) * t, az + (bz - az) * t, 4); return road && road.dist < road.seg.width / 2; }); });
check('No two frames overlap', !overlaps, `${overlaps} do`);
check('No stone of another grave stands in a frame', !stones, `${stones} do`);
check('No hedge grows through a frame', !green, `${green} pieces do`);
check('No frame lies on a path', !paths, `${paths} do`);
const drives = readLayer('landuse').landuse.filter((l) => l.c === 'gravel').map((l) => area(l.r.map(flatToXZArray)));
const onGravel = count(framed, (g) => { const [ax, az, bx, bz] = barOf(g); return [0, 0.5, 1].some((t) => drives.some((d) => d.has(ax + (bx - ax) * t, az + (bz - az) * t))); });
check('No frame lies on the gravel round a chapel', !onGravel, `${onGravel} do`);
const byWall = count(graves, (g) => [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([a, b]) => inHouse(g.x + a, g.z + b)));
check('No stone stands against the wall of a house', !byWall, `${byWall} do`);
const far = (await farCemeteries(ctx)).flatMap((place) => place.paved), paved = (x, z) => far.some(({ has }) => has(x, z)), beyond = count(graves, (g) => 'share' in g);
const onPaths = count(graves, (g) => paved(g.x, g.z)) + count(framed, (g) => { const [ax, az, bx, bz] = barOf(g); return [0, 0.5, 1].some((t) => paved(ax + (bx - ax) * t, az + (bz - az) * t)); });
check('Beyond the streets no stone and no frame lies on a path', beyond > 10000 && !onPaths, `${onPaths} of ${beyond} do`);
// Neither do the rows themselves, or they would stay empty.
const metres = (await farCemeteries(ctx)).flatMap(({ rows, paved: on }) => rows.flatMap(({ line: [ax, az, bx, bz] }) => {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az));
  return Array.from({ length: n }, (_, i) => on.some(({ has }) => has(ax + (bx - ax) * (i + 0.5) / n, az + (bz - az) * (i + 0.5) / n)));
})), wasted = count(metres, (m) => m);
check('Hardly any row of graves lies on a path', metres.length > 40000 && wasted < metres.length * 0.002, `${wasted} of ${metres.length} m`);
// Close to the edge of a path stands only the single row between two of them, with its back to it: none sideways at a corner.
const close = graves.filter((g) => !('share' in g)).map((g) => [g, ctx.nearestRoad(g.x, g.z, 4)]).filter(([, road]) => road && road.dist < road.seg.width / 2 + 0.65);
const askew = count(close, ([g, road]) => (ctx.nearestRoad(g.x + Math.sin(g.rot) * 0.2, g.z + Math.cos(g.rot) * 0.2, 4)?.dist ?? 4) < road.dist + 0.12);
check('Graves close to a path have their backs to it', close.length > 500 && askew <= close.length * 0.02, `${askew} of ${close.length} have not`);
// The graves that the map knows (src/yards/mapped-graves.js) stand where it has them, and no invented ones between them.
const mapped = graves.filter((g) => g.mapped), knows = (x, z) => mapped.some((g) => Math.hypot(g.x + Math.sin(g.rot) * (g.frame[0] / 2 - g.back) - x, g.z + Math.cos(g.rot) * (g.frame[0] / 2 - g.back) - z) < 0.7);
check('Nearly every grave of the map has its place', mapped.length > 6300, `${mapped.length} of about 6700`);
check('Two of them in Västra and Mariebergs, read off the aerial photo of 2025', knows(-3279, 2776.7) && knows(-2599.5, 1562.5), 'frames within 0.7 m');
const yards = readLayer('landuse').landuse.filter((l) => l.c === 'cemetery' || l.c === 'grave_yard').map((l) => area(l.r.map(flatToXZArray)));
const asked = mappedGraves(readLayer('landuse').landuse, readLayer('graves-seen'), (x, z) => yards.some(({ has }) => has(x, z)), () => false, () => false);
while (!(step = asked.next()).done);
const { full } = step.value, within = count(graves, (g) => !g.mapped && full.some(({ has }) => has(g.x, g.z)));
check('No invented grave in a lawn where the map has them all', full.length > 50 && !within, `${within} in ${full.length} lawns`);
const dense = graves.filter((g) => !g.mapped && quarter(g.x, g.z) === 'd'), bare = count(dense, (g) => !g.frame);
check('Where frame lies against frame most of the invented ones have one too', dense.length > 1000 && bare < dense.length * 0.5, `${dense.length - bare} of ${dense.length}`);
const rows = new Grid(8);
for (const g of mapped) rows.insert(g, g.x, g.z, g.x, g.z);
const alone = count(mapped, (g) => { const next = rows.near(g.x, g.z, 3).filter((o) => o !== g && Math.hypot(o.x - g.x, o.z - g.z) < 3 && Math.abs(Math.sin(g.rot) * (o.x - g.x) + Math.cos(g.rot) * (o.z - g.z)) < 0.9); return next.length > 1 && next.every((o) => Math.cos(o.rot - g.rot) < 0.5); });
check('They face the same way as their neighbours in the row', alone < 60, `${alone} do not`);
const none = await farCemeteries({ load: async () => { throw new Error('on purpose'); } });
check('Without the layer there are no cemeteries beyond the city, and nothing waits for them', Array.isArray(none) && !none.length, `${none.length}`);
process.exit(failed ? 1 : 0);
