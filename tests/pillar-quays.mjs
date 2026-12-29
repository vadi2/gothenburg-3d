// The two quays on pillars at the mouth of Lindholmen's old dock (src/bridges/pillar-quays.js). No browser: node tests/pillar-quays.mjs
import { readFileSync } from 'node:fs';
import { planEdges } from '../src/bridges/edges.js';
import { drawPillarQuay, drawPillars, pillarQuay, pillarsOf, POST_RADIUS, POSTS, QUAYS } from '../src/bridges/pillar-quays.js';
import { roadWidth } from '../src/core/road-width.js';
import { buildShore } from '../src/bridges/shore.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const pen = () => { const list = []; return { list, quad: (...a) => list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }) }; };
const { water } = data('water'), wet = (x, z) => water.some((w) => w.r && pointInRing(x * 10, -z * 10, w.r[0]) && !w.r.slice(1).some((h) => pointInRing(x * 10, -z * 10, h)));
const shore = buildShore(water, data('meta').extent_m, () => 0), G = 0, SEA = -1.55;
planEdges(shore, []);
for (const q of QUAYS) {
  const on = shore.edges.filter((e) => pillarQuay(e.mx, e.mz) === q), long = (l) => l.reduce((m, [a, b]) => m + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
  const want = long(q.line.slice(1).map((b, i) => [q.line[i], b])), got = long(on.map((e) => [[e.ax, e.az], [e.bx, e.bz]]));
  ok(`${q.name}: the edge of the map follows the line`, Math.abs(want - got) < 9, `${got.toFixed(0)} m of ${want.toFixed(0)}`);
  ok(`${q.name}: every piece is drawn as a deck`, on.length > 5 && on.every((e) => e.edge === 'deck'), `${on.length} pieces`);
  const posts = pillarsOf(q), gaps = posts.slice(1).map((p, i) => Math.hypot(p.x - posts[i].x, p.z - posts[i].z));
  ok(`${q.name}: pillars at even distances, land on the left`, gaps.every((g) => g > q.gap * 0.7 && g <= q.gap + 0.01) && posts.every((p) => wet(p.x - p.dz * 2, p.z + p.dx * 2) && !wet(p.x + p.dz * 2, p.z - p.dx * 2)), `${posts.length}`);
  const beam = pen(), { ax, az, bx, bz, nx, nz } = on[1];
  drawPillarQuay(beam, q, [[ax, az], [bx, bz]], [[nx, nz], [nx, nz]], G, SEA, 0.35, [true, false], [0.12, 0.5]);
  const o = (c) => (c[0] - ax) * nx + (c[2] - az) * nz, floor = beam.list.find((f) => f.p.every((c) => c[1] === SEA + 0.02)), end = beam.list.filter((f) => f.p.every((c) => Math.abs((c[0] - ax) * nz - (c[2] - az) * nx) < 1e-6));
  ok(`${q.name}: its dark floor begins where the water ends`, !!floor && Math.abs(Math.min(...floor.p.map(o))) < 1e-6);
  ok(`${q.name}: closed where the wall beside it begins, up to its kerb`, end.length === (q.cap ? 3 : 2) && Math.max(...end.flatMap((f) => f.p.map((c) => c[1]))) === 0.35 && Math.min(...end.flatMap((f) => f.p.map(o))) < -0.11);
  const faces = beam.list.filter((f) => f.kind === q.colour), low = Math.min(...faces.flatMap((f) => f.p.map((c) => c[1])));
  ok(`${q.name}: dark between the beam and the water, no wall`, beam.list.flatMap((f) => f.p.flat()).every(Number.isFinite) && Math.abs(low - SEA - q.open) < 0.05 && low > SEA + 0.3 && low < SEA + (q.name === 'eriksberg' ? 1.1 : 0.6), `${(low - SEA).toFixed(2)} m`);
}
const pillars = pen();
drawPillars(pillars, () => SEA);
ok('every pillar goes from below the water into the beam', pillars.list.length > 30 && pillars.list.every((f) => Math.min(...f.p.map((c) => c[1])) < SEA - 0.3 && Math.max(...f.p.map((c) => c[1])) >= SEA + 0.39));
// Read off the aerial photo: every fifth post on the straight front, m from its western corner.
const [, [ax, az], [bx, bz]] = QUAYS[1].line, l = Math.hypot(bx - ax, bz - az), seen = [2.3, 21.8, 40.9, 60.2, 78.6, 97.5, 116.2];
const at = POSTS.map(([x, z]) => ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l);
ok('the posts stand where the photo has them, on land', seen.every((s) => at.some((p) => Math.abs(p - s) < 1)) && POSTS.every(([x, z]) => !wet(x, z)), `${POSTS.length} posts, ${at.filter((s) => s > 0).map((s) => s.toFixed(1)).join(' ')}`);
const { segments } = data('roads'), clear = POSTS.map(([x, z]) => Math.min(...segments.filter((s) => s.t === 'road' && s.p && s.p.some((v, i) => !(i % 2) && Math.abs(v / 10 - x) < 200 && Math.abs(s.p[i + 1] / 10 + z) < 200)).map((s) => {
  let d = 1e9;
  for (let i = 0; i < s.p.length - 2; i += 2) d = Math.min(d, distSqToSegment(x, z, s.p[i] / 10, -s.p[i + 1] / 10, s.p[i + 2] / 10, -s.p[i + 3] / 10));
  return Math.sqrt(d) - roadWidth(s) / 2;
})));
ok('no post stands on a way', clear.every((d) => d > POST_RADIUS), `the closest ${Math.min(...clear).toFixed(2)} m beside one`);
process.exit(bad ? 1 : 0);
