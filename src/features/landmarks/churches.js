// Hagakyrkan, one of the three tall churches south of the moat; the others are in vasakyrkan.js and oscar-fredrik.js.
// The plan follows the map's outline. The tower height of Hagakyrkan (49 m) is the one collected
// from the parish's page for buildings.js. Other heights, windows, buttresses and
// roof details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const SLATE = paint('#50555a', 'slate'), DOOR = paint('#46301f', 'wood'), LOUVRE = paint('#2b2d2c', 'wood');
const SAND = stone('#cfc3a8'), PALE = brick('#b9ab8b');

export default [
  { name: 'Hagakyrkan', at: [-275, 908], origin: [-275, 907.7], heading: -4, door: [-25, 1.4], hall: true, build: haga },
];

const sq = (cx, cz, h) => rect(cx - h, cx + h, cz - h, cz + h);
const part = (e, t0, t1) => { const P = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len]; return { a: P(t0), b: P(t1), n: e.n, len: t1 - t0 }; };

const bisect = (a, b) => { const x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z); return [x / l, z / l]; };

/** Stepped buttress with a sloping head. */
function buttress(f, x, z, nx, nz, w, d, y0, y1, hex, cap) {
  f.block(x, z, nx, nz, w, y0, y1 * 0.55, d, hex);
  f.block(x, z, nx, nz, w, y1 * 0.55, y1, d * 0.6, hex);
  const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], h = w / 2 + 0.05;
  f.quad(cap, P(-h, y1, d * 0.65), P(h, y1, d * 0.65), P(h, y1 + d * 0.9, 0), P(-h, y1 + d * 0.9, 0), [nx, 1, nz]);
  for (const u of [-h, h]) for (const [y, rise, q0, q1] of [[y1, d * 0.9, 0, d * 0.65], [y1 * 0.55, d * 0.5, d * 0.6, d * 1.05]]) f.tri(hex, P(u, y, q0), P(u, y, q1), P(u, y + rise, q0), [nz * u, 0, -nx * u]);
  f.quad(cap, P(-h, y1 * 0.55, d * 1.05), P(h, y1 * 0.55, d * 1.05), P(h, y1 * 0.55 + d * 0.5, d * 0.6), P(-h, y1 * 0.55 + d * 0.5, d * 0.6), [nx, 1, nz]);
}

/** Row of pointed windows with a buttress between each pair. */
function bays(f, e, n, y, w, h, o, b) {
  f.row(e, n, y, w, h, { point: true, lit: 1, ...o });
  for (let i = 0; i <= n; i++) { const t = Math.min(Math.max((e.len * i) / n, 0.45), e.len - 0.45); buttress(f, e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, 0.8, b.d, b.y0, b.y1, b.hex, b.cap); }
}

function cross(p, x, y, z, k = 1) { p.box(0.14 * k, 2 * k, 0.14 * k, C.gold, x, y + k, z); p.box(0.14 * k, 0.14 * k, 1.1 * k, C.gold, x, y + 1.35 * k, z); p.ball(0.24 * k, C.gold, x, y, z); }

/** Hagakyrkan, 1859: English-looking neo-Gothic in pale brick, a slim west tower with a slate spire. */
function haga(p, f, drop) {
  const EAVE = 8.4, w = { frame: SAND, fw: 0.2, bars: [1, 3], bar: C.trim }, b = { d: 0.9, y0: -drop, y1: 6.6, hex: PALE, cap: SAND };
  const hall = (r, eave, ridge, o) => { f.band(r, -drop, 0.7, 0.14, C.granite); f.walls(r, 0.7, eave, PALE); f.band(r, eave - 0.35, eave, 0.18, SAND); f.hip(r[0][0], r[1][0], r[0][1], r[2][1], eave, ridge, SLATE, { over: 0.35, end: 0, wall: PALE, ...o }); };
  const nave = rect(-16.1, 17.3, -6.9, 9.5), [north, , south, west] = edges(nave);
  hall(nave, EAVE, 18);
  hall(rect(-0.1, 8.5, 1.3, 16.85), 8.4, 14.5); hall(rect(-0.05, 17.35, -11.4, -6), 4.6, 7);
  bays(f, part(south, 0, 8.8), 2, 2.4, 1.5, 5, w, b); bays(f, part(south, 17.4, 33.4), 4, 2.4, 1.5, 5, w, b); bays(f, part(north, 0, 16), 4, 2.4, 1.5, 5, w, b);
  f.row({ a: [-0.1, 16.85], b: [8.5, 16.85], len: 8.6, n: [0, 1] }, 1, 3.5, 2.5, 4.3, { point: true, ...w, bars: [2, 3], lit: 1 });
  f.window(4.2, 16.85, 0, 1, 0.75, 1.5, 2.5, { point: true, glass: DOOR, frame: SAND, bars: [1, 0] }); f.window(4.2, 16.85, 0, 1, 10, 0.8, 1.7, { point: true, ...w, bars: [0, 1] }); p.steps(4.2, 16.9, 0, 1, 2.4, 0.72, 0.8);
  f.row({ a: [-0.05, -11.4], b: [17.35, -11.4], len: 17.4, n: [0, -1] }, 5, 1.6, 1, 2.2, { point: true, ...w, bars: [1, 1] });
  for (const s of [-1, 1]) for (const o of [4.9]) f.window(-16.1, 1.3 + s * o, -1, 0, 2.4, 1.3, 4.4, { point: true, ...w, lit: 1 });
  // Chancel.
  const ch = rect(17.3, 21, -3, 5.4); f.walls(ch, -drop, 6.8, PALE); f.hip(17.3, 21, -3, 5.4, 6.8, 11.5, SLATE, { over: 0.3, end: 0, wall: PALE });
  const ap = f.apse(20.8, 1.2, 1, 0, 3.6, -drop, 6.4, 10.4, PALE, SLATE, 5);
  f.band(ch, -drop, 0.7, 0.14, C.granite); f.band(ap, -drop, 0.7, 0.14, C.granite);
  edges(ap).slice(0, 5).forEach((e, i) => i % 2 === 0 && f.row(e, 1, 2, 1.1, 3.6, { point: true, ...w, lit: 1 }));
  // Tower: square shaft with corner buttresses, belfry, four pinnacles and an octagonal spire.
  const cx = -19.6, cz = 1.35, h = 3.25, tw = sq(cx, cz, h), TOP = 27;
  f.band(tw, -drop, 0.9, 0.16, C.granite); f.walls(tw, 0.9, TOP, PALE);
  for (const y of [8.8, 16.6, TOP - 0.5]) f.band(tw, y, y + 0.35, 0.16, SAND);
  for (const e of edges(tw)) {
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2;
    for (const t of [0.5, e.len - 0.5]) buttress(f, e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, 0.8, 0.85, -drop, 15.5, PALE, SAND);
    f.window(x, z, ...e.n, 19, 1.5, 5.4, { point: true, glass: LOUVRE, frame: SAND, bars: [1, 5], fw: 0.24 });
    f.window(x, z, ...e.n, 11, 0.9, 3, { point: true, ...w, bars: [0, 2] });
    f.clock(x, z, ...e.n, 25.7, 0.55);
    f.tri(PALE, [x - e.n[1] * 2, TOP, z + e.n[0] * 2], [x + e.n[1] * 2, TOP, z - e.n[0] * 2], [x, TOP + 3.4, z], [e.n[0], 0, e.n[1]]); // gablets at the foot of the spire
  }
  for (const [x, z] of tw) f.pinnacle(x + Math.sign(cx - x) * 0.45, z + Math.sign(cz - z) * 0.45, TOP - 0.5, TOP + 2.4, 2.6, 0.9, PALE, SLATE);
  p.cyl(0.08, 3.1, 20.2, 8, SLATE, cx, TOP + 10.1, cz); cross(p, cx, TOP + 20.2, cz, 0.9);
  f.window(cx - h, cz, -1, 0, 0.9, 1.9, 3.7, { point: true, glass: DOOR, frame: SAND, fw: 0.35, bars: [1, 0], out: 0.2 });
  p.steps(cx - h - 0.05, cz, -1, 0, 3, 0.9, 0.8);
}
