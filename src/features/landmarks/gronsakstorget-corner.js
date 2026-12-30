// The corner house at Grönsakstorget: cream plaster, three floors, a round tower on the corner that carries a dome and a ring of small windows, a carved door of red-brown
// stone on the western street, a yard under a white faceted dome. Both fronts are read off photographs in the city's planning study of the square (about 2012,
// docs/reference/gronsakstorget.md), eaves and the tower's ring come from the city's base map, the brown sheet of the roof and the white dome from its aerial photo of 2025.
// Guesses: the walls in the yard, the height of the white dome, the slopes towards the yard. Frame: metres east and south of the corner. Heights are metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { crown, shift, wallOf } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, lid } from './facade.js';

const PLASTER = paint('#ddd7c8', 'ochre'), TRIM = paint('#e6e2d8', 0), BLOCKS = paint('#d3ccbc', 'granite'), QUOIN = paint('#e0dacd', 'granite'), GRANITE = paint('#938d84', 'granite'), STONE = paint('#7f6a63', 'granite');
const SASH = paint('#4b3a33', 0), OAK = paint('#3f4a44', 'wood'), ROOF = paint('#5a5150', 'roofing'), CAP = paint('#63564f', 'copper'), EDGE = paint('#5d534f', 0), YARD = paint('#b9b4a8', 'ochre'), GREY = paint('#6f7174', 'roofing'), WHITE = paint('#e8eaea', 0), PANE = paint('#46545b', 'pane');

// The floors were first measured from a street 2 m above the sea; it lies at 3.1 there. So everything below the eaves is drawn a little lower than its number says: K times as high.
const LEVEL = 14.05, K = (LEVEL - 3.1) / (LEVEL - 2), SEA = 1.4, Y = (s) => (s < LEVEL ? LEVEL - (LEVEL - s) * K : s) - SEA, O = [-38.3, 503.4], at = (x, z) => [x - O[0], z - O[1]];
const EAVE = 15.2, RIDGE = 17.2, BACK = 15.5, LOW = 13;
const [A, B, C, D, E] = [[-51.2, 482.2], [-41.2, 502.6], [-38.3, 503.4], [-24.6, 504.5], [-20.4, 466.3]].map((q) => at(...q));
const YARDSIDE = [[-41, 476.9], [-35.7, 487.4], [-33.6, 489.2], [-23.1, 490.6]].map((q) => at(...q));
const STREET = [A, B, C, D], WEST = wallOf(A, B, [-1, 0]), SOUTH = wallOf(C, D, [0, 1]);

// The tower: its middle lies DEEP behind both fronts.
const R = 3.4, DEEP = 2.6;
const [n1, n2] = [WEST.n, SOUTH.n], det = n1[0] * n2[1] - n1[1] * n2[0], k1 = n1[0] * B[0] + n1[1] * B[1] - DEEP, k2 = n2[0] * C[0] + n2[1] * C[1] - DEEP;
const T = [(k1 * n2[1] - k2 * n1[1]) / det, (n1[0] * k2 - n2[0] * k1) / det], AIM = Math.atan2(n1[1] + n2[1], n1[0] + n2[0]), DEG = Math.PI / 180;
const round = (r, angles) => angles.map((a) => [T[0] + r * Math.cos(AIM + a * DEG), T[1] + r * Math.sin(AIM + a * DEG)]);
/** Flat pieces of 22 degrees for the windows, two of 7 between them. */
const SHAFT = range(10).flatMap((i) => [36 * i - 11, 36 * i + 11, 36 * i + 18]), DRUM = range(18).flatMap((i) => [20 * i - 6, 20 * i + 6]);

const DOOR = 9.7, W_AXES = [2, 6, DOOR, 13.4, 17], S_AXES = [3.2, 6, 8, 10, 12.35];

function build(p, f, drop) {
  const foot = Math.min(-drop, Y(0.4)), g = f.fine ?? f, P = along(WEST), Q = along(SOUTH);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h * K, { frame: TRIM, bar: SASH, fw: 0.2, out: 0.09, bars: [1, 1], thick: 0.05, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const RING = [A, B, C, D, E], shaft = round(R, SHAFT), drum = round(R - 0.15, DRUM);

  // The body in its layers, with the tower in front of the corner.
  for (const [s0, s1, hex] of [[null, 2, GRANITE], [2, 5.1, BLOCKS], [5.1, 14.3, PLASTER], [14.3, EAVE, TRIM]]) { for (const e of edges(RING).slice(0, 3)) f.quad(hex, [e.a[0], s0 === null ? foot : Y(s0), e.a[1]], [e.b[0], s0 === null ? foot : Y(s0), e.b[1]], [e.b[0], Y(s1), e.b[1]], [e.a[0], Y(s1), e.a[1]], [e.n[0], 0, e.n[1]]); f.walls(shaft, s0 === null ? foot : Y(s0), Y(s1), hex); }
  for (const e of edges(RING).slice(3)) field(f, along(e), YARD, 0, e.len, foot, Y(BACK));
  for (const [s0, s1, d, hex] of [[1.95, 2.1, 0.08, GRANITE], [5, 5.3, 0.16, TRIM], [5.3, 5.55, 0.08, TRIM], [6, 6.2, 0.08, TRIM], [10.45, 10.75, 0.14, TRIM], [14.05, 14.25, 0.1, TRIM], [14.8, 15, 0.45, TRIM], [15, 15.25, 0.6, TRIM]]) {
    course(P, hex, 0, WEST.len, s0, s1, d); course(Q, hex, 0, SOUTH.len, s0, s1, d); f.band(shaft, Y(s0), Y(s1), d * (d > 0.4 ? 0.6 : 1), hex);
  }
  // Joints of the blocks below, brackets under the eaves.
  for (const [F, len] of [[P, WEST.len], [Q, SOUTH.len]]) {
    for (const s of range(6).map((i) => 2.55 + 0.45 * i)) ledge(g, F, GRANITE, 0, len, Y(s), Y(s + 0.025), 0.004);
    const n = Math.round(len / 0.62); for (const i of range(n)) ledge(g, F, TRIM, 0.2 + 0.62 * i, 0.38 + 0.62 * i, Y(14.45), Y(14.8), 0.4);
  }

  const upper = (F, t, kind) => {
    win(F, t, 6.35, 1.15, 2.15); win(F, t, 11, 1.1, 2);
    for (const s of [-0.82, 0.82]) { course(F, TRIM, t + s - 0.1, t + s + 0.1, 6.2, 8.75, 0.16); course(F, TRIM, t + s - 0.09, t + s + 0.09, 8.75, 9, 0.24); }
    course(F, TRIM, t - 0.95, t + 0.95, 8.9, 9.1, 0.26); if (kind !== 'flat') crown(f, F, t, 2.15, Y(9.1), kind === 'point' ? 0.55 : 0.5, 0.26, TRIM, TRIM, kind === 'point' ? 2 : 8);
    course(F, TRIM, t - 0.8, t + 0.8, 10.75, 10.95, 0.13); course(F, TRIM, t - 0.8, t + 0.8, 13.2, 13.36, 0.22); if (kind === 'point') crown(f, F, t, 1, Y(13.36), 0.35, 0.14, TRIM, TRIM);
  };
  const quoins = (F, t, w = 0.7) => { for (const i of range(18)) { const u = (i % 2 ? 0.36 : 0.5) * w; course(F, QUOIN, t - u, t + u, 5.6 + 0.47 * i, 6.03 + 0.47 * i, 0.07); } };

  // The western street: five windows, the first beyond a strip of blocks, the door under the third.
  for (const t of W_AXES) { upper(P, t, 'point'); if (t !== DOOR) win(P, t, 2.25, 1.35, 1.95, { arch: 0.3, fw: 0.24 }); }
  quoins(P, 4); quoins(P, 0.3, 0.55);
  { const [x, , z] = P(DOOR, 0, 0), y = p.ground(x + P.n[0] * 0.6, z + P.n[2] * 0.6) + 0.03; // in the model's own height
    f.window(x, z, P.n[0], P.n[2], y, 1.7, Y(4.15) - y, { glass: OAK, door: true, frame: STONE, bar: OAK, fw: 0.3, out: 0.2, bars: [1, 1], thick: 0.05 });
    for (const s of [-1.3, 1.3]) { course(P, STONE, DOOR + s - 0.24, DOOR + s + 0.24, 0.4, 4.3, 0.36); course(P, STONE, DOOR + s - 0.3, DOOR + s + 0.3, 4.3, 4.5, 0.44); }
    course(P, STONE, DOOR - 1.7, DOOR + 1.7, 4.5, 4.85, 0.55); crown(f, P, DOOR, 3.4, Y(4.85), 0.85, 0.5, STONE, STONE, 10); }

  // The square: one window, three close together, one more; wide shop windows below.
  S_AXES.forEach((t, i) => { upper(Q, t, i % 4 ? 'flat' : 'round'); win(Q, t, 2.1, [1.9, 1.75, 1, 1.75, 1.35][i], 2.1, { arch: 0.35, fw: 0.2, bars: [i === 2 ? 1 : 2, 0] }); });
  quoins(Q, 4.6, 0.5); quoins(Q, 11.2, 0.5); quoins(Q, SOUTH.len - 0.3, 0.55);

  // Three windows on every floor of the tower.
  for (const a of [-36, 0, 36]) {
    const c = [Math.cos(AIM + a * DEG), Math.sin(AIM + a * DEG)], r = R * Math.cos(11 * DEG), x = T[0] + c[0] * r, z = T[1] + c[1] * r, o = { frame: TRIM, bar: SASH, fw: 0.12, out: 0.07, bars: [1, 1], thick: 0.05 };
    f.window(x, z, c[0], c[1], Y(2.75), 0.95, 1.55 * K, o); f.window(x, z, c[0], c[1], Y(6.35), 0.98, 2.3 * K, { ...o, arch: true }); f.window(x, z, c[0], c[1], Y(11), 0.98, 2.1 * K, { ...o, arch: true });
  }

  // Above the eaves: a drum with small round-headed windows, a cove, a sheet ring with little dormers, the ribbed dome and its spire.
  f.walls(drum, Y(EAVE), Y(17.4), PLASTER); f.band(drum, Y(15.35), Y(15.5), 0.08, TRIM);
  for (const i of range(18)) { const c = [Math.cos(AIM + 20 * i * DEG), Math.sin(AIM + 20 * i * DEG)], r = (R - 0.15) * Math.cos(6 * DEG); f.window(T[0] + c[0] * r, T[1] + c[1] * r, c[0], c[1], Y(15.8), 0.42, 1.2, { frame: TRIM, bar: SASH, fw: 0.05, out: 0.04, bars: [0, 1], thick: 0.04, arch: true }); }
  const turn = (hex, sides, ...line) => p.lathe(line.map(([r, s]) => [r, Y(s)]), sides, hex, T[0], 0, T[1]);
  turn(TRIM, 36, [3.2, 17.35], [3.35, 17.4], [3.45, 17.65], [3.7, 17.9], [4, 18], [4, 18.15]); turn(CAP, 36, [4.05, 18.1], [4.05, 18.25], [3.75, 18.4], [3.72, 19.5], [3.9, 19.6], [3.9, 19.75], [3.35, 19.85]);
  turn(CAP, 32, [3.35, 19.8], [3.4, 20.3], [3.25, 21], [2.85, 21.8], [2.2, 22.5], [1.3, 23], [0.55, 23.2]);
  turn(CAP, 12, [0.62, 23.1], [0.62, 23.3], [0.42, 23.4], [0.42, 24], [0.6, 24.1], [0.6, 24.2], [0.3, 24.4], [0.12, 24.8], [0.05, 26], [0, 26.05]);
  for (const i of range(16)) { const a = AIM + 22.5 * i * DEG, V = (r, s) => [T[0] + r * Math.cos(a), Y(s), T[1] + r * Math.sin(a)], line = [[3.42, 20.3], [3.27, 21], [2.87, 21.8], [2.22, 22.5], [1.3, 23.02]]; line.slice(1).forEach((b, j) => p.limb(V(...line[j]), V(...b), 0.045, 0.045, EDGE, 3)); }
  for (const i of range(8)) { const a = AIM + (45 * i + 22.5) * DEG, c = [Math.cos(a), Math.sin(a)], x = T[0] + c[0] * 3.7, z = T[1] + c[1] * 3.7, F = along({ a: [x + c[1] * 0.4, z - c[0] * 0.4], b: [x - c[1] * 0.4, z + c[0] * 0.4], len: 0.8, n: c }); ledge(f, F, CAP, 0, 0.8, Y(18.45), Y(19.5), 0.3, -0.1); field(f, F, PANE, 0.17, 0.63, Y(18.65), Y(19.25), 0.31); }

  // Roof: from the eaves up to a ridge and down to the yard, dark brown sheet; closed at the two neighbours.
  const lip = STREET.map((q, i) => { const n = i < 1 ? WEST.n : i > 2 ? SOUTH.n : [(n1[0] + n2[0]) * 0.57, (n1[1] + n2[1]) * 0.57]; return [q[0] + n[0] * 0.62, q[1] + n[1] * 0.62]; }), top = STREET.map((q, i) => [q[0] + (YARDSIDE[i][0] - q[0]) * 0.42, q[1] + (YARDSIDE[i][1] - q[1]) * 0.42]);
  const V = ([x, z], s) => [x, Y(s), z];
  for (const i of range(3)) {
    f.quad(ROOF, V(lip[i], EAVE + 0.03), V(lip[i + 1], EAVE + 0.03), V(top[i + 1], RIDGE), V(top[i], RIDGE), UP); f.quad(ROOF, V(top[i], RIDGE), V(top[i + 1], RIDGE), V(YARDSIDE[i + 1], BACK), V(YARDSIDE[i], BACK), UP);
    const e = wallOf(YARDSIDE[i], YARDSIDE[i + 1], [1, -1]), F = along(e), n = Math.round(e.len / 3.2); field(f, F, YARD, 0, e.len, Y(LOW), Y(BACK)); for (const j of range(n)) if (e.len > 5) win(F, (e.len * (j + 0.5)) / n, 13.6, 1, 1.4, { fw: 0.08, out: 0.03 });
  }
  for (const [i, e] of [[0, wallOf(A, YARDSIDE[0], [-0.46, -0.89])], [3, wallOf(D, YARDSIDE[3], [1, 0])]]) for (const q of [STREET[i], YARDSIDE[i]]) f.tri(YARD, V(q, EAVE), V(top[i], EAVE), V(top[i], RIDGE), [e.n[0], 0, e.n[1]]);
  // Stairs and plant that stand on it.
  for (const [x, z, w, d, h, a] of [[-42.6, 484.6, 3.4, 4.4, 1.5, 0.456], [-39.8, 489.6, 2.2, 2.6, 1.1, 0.456], [-29.4, 494.4, 5, 2, 0.9, 0]]) { const [u, v] = at(x, z), c = Math.cos(a), s = Math.sin(a), ring = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([i, j]) => [u + (i * c + j * s) / 2, v + (-i * s + j * c) / 2]); f.walls(ring, Y(16), Y(RIDGE + h * 0.6), GREY); lid(f, ring, [u, v], Y(RIDGE + h * 0.6), GREY); }

  // The yard: a low roof of grey sheet, and on it the white dome of ten sides.
  const M = at(-29.6, 480), ring = (r, turn = 0) => range(10).map((i) => [M[0] + r * Math.cos((36 * i + turn) * DEG), M[1] + r * Math.sin((36 * i + turn) * DEG)]);
  lid(f, [...YARDSIDE, E], M, Y(LOW), GREY); f.walls(ring(6.3), Y(LOW), Y(13.9), GREY);
  [[6.6, 13.9], [5.2, 15], [3.3, 15.8], [1.4, 16.15]].forEach(([r, s], i, all) => { const next = all[i + 1]; if (next) f.slope(ring(r), ring(next[0]), Y(s), Y(next[1]), WHITE); else lid(f, ring(r), M, Y(s), WHITE); });
}

export default [{ name: 'Corner house at Grönsakstorget', at: [-35, 495], origin: O, heading: 0, sea: SEA, build, fine: true, tall: 25, open: true, unplanted: true,
  solids: [[A, B, ...round(R, [-60, -36, -11, 11, 36, 60]).reverse(), C, D, E]] }];
