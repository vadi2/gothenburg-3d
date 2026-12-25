// Johannebergskyrkan (Sigfrid Ericson, 1940): a plain hall of yellow brick with a narrow tower of 62 m at its southern corner, a higher chancel, a round apse
// to the west and a copper canopy on dark columns before the entrance in the east.
// Plan and eaves are the city's survey, heights and windows of the south side the architect's drawing of it, the rest photographs of 2017.
// Guesses: the windows of the north side. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, lid } from './facade.js';

const BRICK = paint('#ae9b74', 'brick'), TOWER = paint('#9d8b68', 'brick'), NICHE = paint('#85755a', 'brick'), PLINTH = paint('#54534f', 'step'), PATINA = paint('#6aa595', 'copper'), SHEET = paint('#a5a29d', 'copper'), PALE = paint('#a8cdc2', 'copper');
const BOARD = paint('#623531', 0), WHITE = paint('#dcdcd4', 0), GREEN = paint('#47766a', 0), DARK = paint('#1c2624', 0), LEAF = paint('#5b5049', 'copper'), COLUMN = paint('#3c3d3d', 'step'), RAIL = paint('#b9aaa3', 0);

const O = [810, 1793], K = [828.1, 1774.1], U = [0.9222, -0.3864], V = [0.3864, 0.9222];
/** u: along the nave, 0 at its eastern end; v: across it, southwards. */
const P = (u, v) => [K[0] + U[0] * u + V[0] * v - O[0], K[1] + U[1] * u + V[1] * v - O[1]];
const box = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const NAVE = box(-40.7, 0.4, -1.2, 17.9), CHOIR = box(-48.5, -40.6, 2, 15.1), SHAFT = box(-45, -39.4, 14, 19.6), BELFRY = box(-44.75, -39.65, 14.25, 19.35);
const APSE = Array.from({ length: 13 }, (_, i) => { const a = (Math.PI * i) / 12; return P(-48.4 - 3.6 * Math.sin(a), 8.5 + 4.1 * Math.cos(a)); });
const RIDGE = 8.4, TOP = 80.5, PITCH = 0.418, roofAt = (v) => TOP - Math.abs(v - RIDGE) * PITCH;
const DOOR = 61.9; // m above the sea, like every height below: the threshold, level with the ground in the east

export default [{ name: 'Johannebergskyrkan', at: O, origin: O, heading: 0, door: P(4.2, RIDGE), hall: true, build: church }];

function church(p, f, drop) {
  const up = p.ground(...P(4.2, RIDGE)) - DOOR + 0.12, Y = (alt) => alt + up;
  const [north, east, south] = edges(NAVE), long = { frame: WHITE, fw: 0.09, out: 0.02, bars: [3, 10], arch: true, thick: 0.025, lit: 1 };
  const plinth = (ring) => f.band(ring, -drop, Y(62.05), 0.05, PLINTH);
  const E3 = ([x, z], y) => [x, y, z];

  // ---- nave and chancel under one ridge
  f.walls(NAVE, -drop, Y(roofAt(17.9)), BRICK); plinth(NAVE);
  f.walls(CHOIR, -drop, Y(roofAt(15.1)), BRICK); plinth(CHOIR);
  for (const [u, v0, v1, s] of [[0.4, -1.2, 17.9, 1], [-40.7, -1.2, 17.9, -1], [-48.5, 2, 15.1, -1]]) f.tri(BRICK, E3(P(u, v0), Y(roofAt(v1)) - 0.01), E3(P(u, v1), Y(roofAt(v1)) - 0.01), E3(P(u, RIDGE), Y(TOP)), [U[0] * s, 0, U[1] * s]);
  for (const [u0, u1, v0, v1] of [[-41.1, 0.85, -1.75, 18.45], [-48.9, -41.1, 1.45, 15.65]]) for (const [v, hex] of [[v0, PATINA], [v1, SHEET]]) {
    const corners = (d) => [E3(P(u0, v), Y(roofAt(v)) - d), E3(P(u1, v), Y(roofAt(v)) - d), E3(P(u1, RIDGE), Y(TOP) - d), E3(P(u0, RIDGE), Y(TOP) - d)];
    const [a, b, c, d] = corners(-0.12), [a1, b1, c1, d1] = corners(0.1), side = v < RIDGE ? -1 : 1;
    f.quad(hex, a, b, c, d, [0, 1, 0]); f.quad(BOARD, a1, b1, c1, d1, [0, -1, 0]);
    f.quad(BOARD, a, b, b1, a1, [V[0] * side, 0, V[1] * side]);
    f.quad(v < RIDGE ? PATINA : BOARD, b, c, c1, b1, [U[0], 0, U[1]]); f.quad(BOARD, a, d, d1, a1, [-U[0], 0, -U[1]]);
  }
  for (const u of [-33.3, -26.5, -19.6, -12.7, -6]) f.window(...P(u, 17.9), ...south.n, Y(65.7), 1.7, 7.5, long);
  for (const u of [-23.5, -16.7, -9.9, -3.1]) f.window(...P(u, -1.2), ...north.n, Y(65.7), 1.7, 7.5, long);
  const pipe = (e, t, top) => f.drain(e, t, p.ground(...at(e, t, 0.2)), Y(top), { hex: PATINA, out: 0.06 });
  for (const u of [-9.4, -29.9]) pipe(south, 0.4 - u, 76.2);
  for (const t of [13.7, 30]) pipe(north, 40.7 - t + 0.4, 76.2);
  { const e = edges(CHOIR)[2]; if (p.ground(...at(e, 6, 0.3)) < Y(60.5)) f.window(...at(e, 6), ...e.n, Y(60.6), 1.3, 1.1, { frame: WHITE, fw: 0.05, bars: [4, 4], glass: UNLIT, thick: 0.02 }); }
  for (const u of [0.55, -40.9]) cross(p, P(u, RIDGE), Y(TOP), 2.9);

  // ---- the entrance front: a round window of small panes, a canopy like a shallow vault, doors clad in copper
  rose(f, P(0.4, RIDGE - 0.05), east.n, Y(73.4), 2.2);
  for (const v of [2.6, 14.2]) f.window(...P(0.4, v), ...east.n, Y(62.9), 1, 1, { frame: WHITE, fw: 0.06, bars: [2, 2], glass: UNLIT, thick: 0.025 });
  f.window(...P(0.4, RIDGE - 0.1), ...east.n, Y(DOOR), 2.4, 2.4, { glass: LEAF, frame: PLINTH, fw: 0.14, bars: [1, 1], door: true, fan: false });
  f.window(...P(0.4, RIDGE - 0.1), ...east.n, Y(64.6), 2.4, 1.3, { frame: WHITE, fw: 0.07, bars: [7, 3], thick: 0.025, glass: ROOM });
  const N = 8, arc = Array.from({ length: N + 1 }, (_, i) => { const s = (2 * i) / N - 1; return [RIDGE - 0.1 + s * 2.35, 66.75 + 0.6 * (1 - s * s)]; });
  for (let i = 0; i < N; i++) {
    const [[v0, y0], [v1, y1]] = [arc[i], arc[i + 1]], q = (u, v, y) => E3(P(u, v), Y(y));
    f.quad(PATINA, q(0.4, v0, y0 + 0.24), q(3.75, v0, y0 + 0.24), q(3.75, v1, y1 + 0.24), q(0.4, v1, y1 + 0.24), [0, 1, 0]);
    f.quad(BOARD, q(0.4, v0, y0), q(3.75, v0, y0), q(3.75, v1, y1), q(0.4, v1, y1), [0, -1, 0]);
    f.quad(PATINA, q(3.75, v0, y0), q(3.75, v1, y1), q(3.75, v1, y1 + 0.24), q(3.75, v0, y0 + 0.24), [U[0], 0, U[1]]);
  }
  for (const s of [0, N]) { const [v, y] = arc[s], side = s ? 1 : -1; f.quad(PATINA, E3(P(0.4, v), Y(y)), E3(P(3.75, v), Y(y)), E3(P(3.75, v), Y(y + 0.24)), E3(P(0.4, v), Y(y + 0.24)), [V[0] * side, 0, V[1] * side]); }
  for (const u of [0.95, 3.35]) for (const v of [6.35, 10.25]) { const [x, z] = P(u, v); p.cyl(0.21, 0.26, Y(66.95) - p.ground(x, z) + 0.1, 8, COLUMN, x, (Y(66.95) + p.ground(x, z) - 0.1) / 2, z); }

  // ---- apse: a half drum with a flat cone of copper
  f.walls(APSE, -drop, Y(75.6), BRICK); plinth(APSE);
  { const lip = p.grow(APSE, 0.4), top = E3(P(-48.4, 8.5), Y(77.3)); f.band(APSE, Y(75.4), Y(75.62), 0.4, BOARD); for (let i = 0; i < 12; i++) f.tri(PATINA, E3(lip[i], Y(75.63)), E3(lip[i + 1], Y(75.63)), top, [0, 1, 0]); }

  tower(p, f, drop, Y, south.n);
}

function tower(p, f, drop, Y, [sx, sz]) {
  f.walls(SHAFT, -drop, Y(101.5), TOWER); f.band(SHAFT, -drop, Y(62.05), 0.05, PLINTH); f.band(SHAFT, Y(101.5), Y(101.75), 0.22, PLINTH); lid(f, SHAFT, P(-42.2, 16.8), Y(101.74), PLINTH);
  f.walls(BELFRY, Y(101.7), Y(115.6), TOWER);
  for (const e of edges(SHAFT)) {
    const m = at(e, e.len / 2), n = e.n;
    for (const y of [68.2, 73.2, 78.2, 83.3, 93.3, 98.3]) if (y > 81 || n[0] * sx + n[1] * sz > 0.9) f.window(...m, ...n, Y(y - 0.2), 0.42, 0.42, { frame: PLINTH, fw: 0.05, bars: [0, 0], glass: DARK });
    clock(p, f, m, n, Y(88.6));
    for (let i = 0; i <= 12; i++) f.block(...at(e, e.len / 2 - 1.4 + i * 0.2333, 0.12), ...n, 0.05, Y(101.75), Y(102.9), 0.04, RAIL);
    for (const y of [101.95, 102.4, 102.85]) f.block(...at(e, e.len / 2, 0.12), ...n, 2.85, Y(y), Y(y + 0.05), 0.05, RAIL);
  }
  for (const e of edges(BELFRY)) { // a tall niche in each side, and louvres of copper in it
    f.window(...at(e, e.len / 2), ...e.n, Y(101.76), 2.75, 12.1, { arch: true, glass: TOWER, frame: TOWER, fw: 0, bars: [0, 0], depth: 0.34 });
    f.window(...at(e, e.len / 2, -0.33), ...e.n, Y(101.8), 2.05, 11.65, { arch: true, glass: DARK, frame: TOWER, fw: 0.05, bar: GREEN, bars: [0, 34], thick: 0.1 });
  }
  f.band(BELFRY, Y(115.55), Y(115.8), 0.42, BOARD); lid(f, p.grow(BELFRY, 0.44), P(-42.2, 16.8), (x, z) => Y(Math.hypot(x - P(-42.2, 16.8)[0], z - P(-42.2, 16.8)[1]) < 0.1 ? 117.2 : 115.81), PALE);
  { const [x, z] = P(-42.2, 16.8); p.cyl(0.12, 0.16, 1.4, 8, PATINA, x, Y(117.6), z); p.ball(0.64, PATINA, x, Y(118.8), z); cross(p, [x, z], Y(119.4), 3.4); }
  // The door at its foot, deep in an arch, with a round window over it.
  const e = edges(SHAFT)[2], t = e.len / 2, sill = Y(62), [x, z] = at(e, t, -0.85);
  f.window(...at(e, t), ...e.n, sill, 2.7, 5.35, { arch: true, glass: NICHE, frame: TOWER, fw: 0, bars: [0, 0], depth: 0.88 });
  f.window(x, z, ...e.n, sill, 1.75, 2.6, { glass: LEAF, frame: PLINTH, fw: 0.08, bars: [1, 1], door: true, fan: false });
  rose(f, [x, z], e.n, Y(65.55), 0.56, 3);
  p.steps(...at(e, t, 0.05), ...e.n, 5.4, sill, 1.15);
}

/** Twelve studs and two hands, straight on the brick. */
function clock(p, f, [x, z], n, y) {
  const q = (r, a, d) => [x + n[1] * r * Math.sin(a) + n[0] * d, y + r * Math.cos(a), z - n[0] * r * Math.sin(a) + n[1] * d];
  for (let i = 0; i < 12; i++) { const [a, b, c] = q(2, (i * Math.PI) / 6, 0); f.block(a, c, ...n, 0.24, b - 0.12, b + 0.12, 0.2, GREEN); }
  for (const [a, l] of [[-1.05, 1.3], [1.12, 1.85]]) p.limb(q(-0.3, a, 0.26), q(l, a, 0.26), 0.09, 0.05, DARK, 4);
}

/** A round window of square panes. */
function rose(f, [x, z], n, y, R, bars = 7) {
  const N = 24, dir = [n[0], 0, n[1]], q = (u, v, d) => [x + n[1] * u + n[0] * d, y + v, z - n[0] * u + n[1] * d], on = (r, i, d) => q(r * Math.cos((i * 2 * Math.PI) / N), r * Math.sin((i * 2 * Math.PI) / N), d);
  for (let i = 0; i < N; i++) { f.tri(ROOM, q(0, 0, 0.03), on(R, i, 0.03), on(R, i + 1, 0.03), dir); f.quad(WHITE, on(R - 0.04, i, 0.07), on(R + 0.09, i, 0.07), on(R + 0.09, i + 1, 0.07), on(R - 0.04, i + 1, 0.07), dir); }
  for (let i = 1; i <= bars; i++) {
    const u = -R + (2 * R * i) / (bars + 1), h = Math.sqrt(R * R - u * u), w = 0.03;
    f.quad(WHITE, q(u - w, -h, 0.05), q(u + w, -h, 0.05), q(u + w, h, 0.05), q(u - w, h, 0.05), dir); f.quad(WHITE, q(-h, u - w, 0.05), q(h, u - w, 0.05), q(h, u + w, 0.05), q(-h, u + w, 0.05), dir);
  }
}

function cross(p, [x, z], y, h) {
  const a = h * 0.27, v = y + h * 0.72;
  p.limb([x, y - 0.2, z], [x, y + h, z], 0.08, 0.07, PATINA, 4); p.limb([x - V[0] * a, v, z - V[1] * a], [x + V[0] * a, v, z + V[1] * a], 0.07, 0.07, PATINA, 4);
}
