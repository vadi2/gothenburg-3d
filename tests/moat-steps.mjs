// The sunken corner of Kungstorget (src/bridges/moat-steps.js), without a browser: the walls beside it end where it begins, and seen from above
// it is closed, so that nobody looks through the ground.
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { EDGE, HOLE, drawCorner, inCorner, lampsAbove, outside } from '../src/bridges/moat-steps.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const quads = [], pen = { quad: (...a) => quads.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }) };
drawCorner(pen, () => 2, 0.4, 0);
ok('all numbers are numbers', quads.every((q) => q.p.flat().every(Number.isFinite)), `${quads.length} pieces`);

const over = quads.filter((q) => Math.max(...q.p.map((c) => c[1])) - Math.min(...q.p.map((c) => c[1])) < 0.01).map((q) => ({ y: q.p[0][1], ring: q.p.flatMap(([x, , z]) => [x, z]) }));
const shore = buildShore(data('water').water, data('meta').extent_m, () => 2), shoreNear = shore.edges.filter((e) => Math.hypot(e.mx - EDGE[2], e.mz - EDGE[3]) < 60);
let open = 0, asked = 0, high = 0;
for (let x = 119; x < 141; x += 0.17) for (let z = 522; z < 537; z += 0.17) if (pointInRing(x, z, EDGE)) {
  const on = over.filter((o) => pointInRing(x, z, o.ring)).map((o) => o.y);
  asked++;
  if (!on.length) open++; else if (Math.max(...on) > 1.7) high++;
}
let bare = 0;
for (let x = 118; x < 142; x += 0.17) for (let z = 520; z < 538; z += 0.17) if (pointInRing(x, z, HOLE) && !pointInRing(x, z, EDGE)) {
  const beside = shoreNear.some((e) => distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < 0.56 * 0.56); // over the water, or below the slabs of the walls beside it
  if (!beside && !over.some((o) => pointInRing(x, z, o.ring))) bare++;
}
ok('nor above the step, where the ground is cut open below the slabs', bare === 0, `${bare} spots`);
ok('no hole in the floor', open < asked * 0.002, `${open} of ${asked} spots`);
ok('all of it lies below the square', high < asked * 0.01, `${high} spots do not`);

const T = [EDGE[2], EDGE[3]];
const edges = shore.edges.filter((e) => Math.hypot(e.mx - T[0], e.mz - T[1]) < 60 && !inCorner(e.mx, e.mz)), parts = shore.edges.filter((e) => Math.hypot(e.mx - T[0], e.mz - T[1]) < 60).map((e) => outside([e.ax, e.az], [e.bx, e.bz], [e.nx, e.nz], [e.nx, e.nz])).filter(Boolean);
const gap = (x, z) => Math.min(...parts.flatMap(([a, b]) => [a, b]).map((c) => Math.hypot(c[0] - x, c[1] - z)));
ok('the walls beside it reach its two ends', edges.length > 2 && gap(EDGE[0], EDGE[1]) < 0.05 && gap(EDGE[4], EDGE[5]) < 0.05, `${gap(EDGE[0], EDGE[1]).toFixed(3)} ${gap(EDGE[4], EDGE[5]).toFixed(3)}`);
ok('and none runs through it', parts.every(([a, b]) => !inCorner((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) || Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.7));
ok('its corner is that of the moat', shore.edges.some((e) => Math.hypot(e.ax - T[0], e.az - T[1]) < 0.05));
ok('the ground is cut open below all of it', [0, 2, 4].every((i) => pointInRing(EDGE[i] * 0.99 + 1.32, EDGE[i + 1] * 0.99 + 5.31, HOLE)));
const mapped = data('furniture').points.street_lamp, lamps = [...mapped];
lampsAbove(lamps);
const moved = lamps.flatMap((v, i) => (i % 2 || (v === mapped[i] && lamps[i + 1] === mapped[i + 1]) ? [] : [[v / 10, -lamps[i + 1] / 10, Math.hypot(v - mapped[i], lamps[i + 1] - mapped[i + 1]) / 10]]));
ok('its lamp stands above the step, close to where it was', moved.length === 1 && !inCorner(moved[0][0], moved[0][1]) && moved[0][2] < 2, JSON.stringify(moved));
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
