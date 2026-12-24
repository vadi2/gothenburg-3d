// Two tall churches south of the moat: Hagakyrkan and Vasakyrkan. The third, Oscar Fredriks kyrka, is in oscar-fredrik.js.
// Plans follow the map outlines. The tower height of Hagakyrkan (49 m) is the one collected
// from the parish's page for buildings.js. Other heights, windows, buttresses and
// roof details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const VERDIGRIS = metal('#86b3a0'), SLATE = paint('#50555a', 'slate'), DOOR = paint('#46301f', 'wood'), LOUVRE = paint('#2b2d2c', 'wood');
const SAND = stone('#cfc3a8'), PALE = brick('#b9ab8b'), GRANITE = paint('#aaa598', 'granite'), GRANITE_DARK = paint('#8a867b', 'granite');

export default [
  { name: 'Hagakyrkan', at: [-275, 908], origin: [-275, 907.7], heading: -4, door: [-25, 1.4], hall: true, build: haga },
  { name: 'Vasakyrkan', at: [390, 1140], origin: [396, 1139], heading: 7, door: [2, -10.5], hall: true, build: vasa },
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

/** Vasakyrkan, 1909: rough grey granite in a heavy Romanesque manner, round apses at both ends, a copper-hooded tower. */
function vasa(p, f, drop) {
  const EAVE = 9.4, w = { arch: true, frame: GRANITE_DARK, fw: 0.3, bar: C.trim, lit: 1 };
  const body = rect(-23.4, 20.9, -9, 17.1), [north, east, south, west] = edges(body), mid = 4.05;
  f.band(body, -drop, 1, 0.3, GRANITE_DARK); f.walls(body, 1, EAVE, GRANITE); f.band(body, EAVE - 0.4, EAVE, 0.3, GRANITE_DARK);
  f.hip(-23.4, 20.9, -9, 17.1, EAVE, 21.5, VERDIGRIS, { over: 0.4, end: 0, wall: GRANITE });
  for (const e of [east, west]) { const x = e.a[0]; for (const o of [-1.5, 0, 1.5]) f.window(x, mid + o, ...e.n, 13.2 + (o ? 0 : 0.6), 0.9, 3.2, { ...w, bars: [0, 2] }); }
  for (const e of [north, south]) {
    const x0 = e === north ? -10 : -20.5, n = e === north ? 5 : 9, x1 = e === north ? 12.4 : 20;
    const run = { a: [x0, e.a[1]], b: [x1, e.a[1]], n: e.n, len: x1 - x0 };
    f.row(run, n, 3.4, 1.7, 4.4, { ...w, bars: [1, 3], skip: (i) => i === (n - 1) / 2 });
    for (let i = 0; i <= n; i++) f.pilaster(run, (run.len * i) / n, -drop, 7.4, 0.9, 0.5, GRANITE, false);
  }
  // Cross gables with the side portals.
  for (const [z, s, cx, half] of [[-9, -1, 1.2, 5.2], [17.1, 1, -0.25, 5.4]]) {
    const r = s < 0 ? rect(cx - half, cx + half, z - 0.9, z + 7) : rect(cx - half, cx + half, z - 7, z + 0.9), zf = z + s * 0.9;
    f.walls(r, -drop, 11.5, GRANITE); f.hip(r[0][0], r[1][0], r[0][1] - (s > 0 ? 6 : 0), r[2][1] + (s < 0 ? 6 : 0), 11.5, 18.2, VERDIGRIS, { over: 0.35, end: 0, wall: GRANITE });
    f.window(cx, zf, 0, s, 1, 2.4, 4, { arch: true, glass: DOOR, frame: GRANITE_DARK, fw: 0.6, out: 0.3, bars: [1, 0] });
    for (const o of [-1.9, 0, 1.9]) f.window(cx + o, zf, 0, s, 6.8 + (o ? 0 : 0.5), 1.2, 3.6, { ...w, bars: [1, 2] });
    f.window(cx, zf, 0, s, 13, 1.6, 1.6, { ...w, bars: [1, 1] });
    p.steps(cx, zf + s * 0.05, 0, s, 4.6, 1, 0.9);
  }
  for (const [x, s] of [[20.9, 1], [-23.4, -1]]) {
    const ring = f.apse(x, 2.2, s, 0, 5, -drop, 7.6, 11.6, GRANITE, VERDIGRIS, 9);
    f.band(ring, -drop, 1, 0.3, GRANITE_DARK);
    edges(ring).slice(0, 9).forEach((e, i) => i % 2 === 0 && f.row(e, 1, 3, 1, 3, { ...w, bars: [1, 2] }));
  }
  const vestry = rect(13.2, 20.9, -12.9, -8); f.walls(vestry, -drop, 5.6, GRANITE); f.hip(13.2, 20.9, -12.9, -8, 5.6, 8.4, VERDIGRIS, { over: 0.3 });
  f.row(edges(vestry)[0], 3, 1.8, 1, 2, { ...w, bars: [1, 1], lit: 0.4 });
  // The tower at the north-west corner with its round stair turret.
  const cx = -22.6, cz = -10.2, h = 4.7, TOP = 33, ring = (k) => sq(cx, cz, k);
  f.band(ring(h), -drop, 1.2, 0.35, GRANITE_DARK); p.walls(ring(h), 1.2, 22, GRANITE, ring(h - 0.25)); f.walls(ring(h - 0.25), 22, TOP, GRANITE);
  f.band(ring(h - 0.25), 22, 22.5, 0.2, GRANITE_DARK); f.band(ring(h - 0.25), TOP - 0.5, TOP, 0.4, GRANITE_DARK);
  for (const e of edges(ring(h - 0.25))) {
    f.row(e, 3, 24.2, 1.5, 5.6, { arch: true, glass: LOUVRE, frame: GRANITE_DARK, fw: 0.2, bars: [0, 7], margin: 0.9 });
    f.row(e, 1, 13, 0.8, 2.4, { ...w, bars: [0, 1], out: 0.35 }); f.row(e, 1, 6.5, 0.8, 2.2, { ...w, bars: [0, 1], out: 0.35 });
    f.clock((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, 31.1, 0.95);
  }
  p.walls(ring(h + 0.3), TOP, TOP + 3.4, VERDIGRIS, ring(3.6)); p.walls(ring(3.6), TOP + 3.4, TOP + 6, VERDIGRIS, ring(1.9));
  f.walls(ring(1.6), TOP + 5.6, TOP + 9.4, VERDIGRIS);
  for (const e of edges(ring(1.6))) f.row(e, 2, TOP + 6.5, 0.8, 2.2, { arch: true, glass: C.dark, frame: VERDIGRIS, fw: 0.08, bars: [0, 0] });
  p.walls(ring(2), TOP + 9.4, TOP + 11.4, VERDIGRIS, ring(1)); p.roof(ring(1), TOP + 11.4, TOP + 16, VERDIGRIS, 0.05); cross(p, cx, TOP + 16, cz);
  p.cyl(2.5, 2.6, 15 + drop, 14, GRANITE, -17.7, (15 - drop) / 2, -16.6); p.cyl(0.1, 2.9, 4.2, 14, VERDIGRIS, -17.7, 17.1, -16.6);
  for (const y of [4, 8, 12]) f.window(-17.7, -19.12, 0, -1, y, 0.5, 1.3, { ...w, bars: [0, 0], fw: 0.15, out: 0.15 });
}
