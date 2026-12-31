// Four houses at the southern end of Lorensbergs villastad, by Lennart Torstenssonsgatan. No. 1 (1917, Johan Arlén for Anders Valerius Hansson): a swept gable over a round porch on four white columns, between steep tiled slopes that come down to the ground floor. No. 2 (1950, Jan Sten):
// flats of brick under a high roof full of green dormers, a lower wing with a bay. No. 4 (1923, Tor Zetterström): two plain floors under a low hipped roof, a balcony on the street. No. 6 (1917, Karl M Bengtsson for Henrik Löwenadler, director): nine windows wide, three arched glass doors in the middle.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, walls and eaves from the base map, ridges, chimneys and dormers from the aerial photo of 2025.
// Guesses: the sides the photographs do not show, how steep the roofs are, most doors. The plan calls nearly all houses here red or dark brown brick and names the exceptions, none of these four; their photographs are black and white.
// Local frames: no. 1: x to the east, z to the south, its fronts look west and south; the others: x along the street to the east or south-east, z towards the street. y = 0 lies 47, 40, 40 and 38 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';
import { balcony, bay, BRICK, CREAM, DARKER, door, footing, gardenWall, GRANITE, GREEN, IRON, lucarne, PIPE, plinth, roof, SASH, sides, stack, STEP, terrace, TILE, WHITE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t];
const DULL = paint('#93705f', 'tile'), WARM = paint('#b9764f', 'tile'), SHEET = paint('#8d4a43', 0);
const RUBBLE = { thick: 0.5, hex: GRANITE, cap: STEP, step: 5 };

/** The hipped ends of a roof as roofs of their own, for dormers: `at` = the wall, s = which way it looks, k = how steep. */
const end = (eave, at, s, k) => ({ y: (d) => eave + (at - d) * s * k, k: () => k });

function arlen(p, f, drop, ground) {
  const X0 = -9.25, X1 = 3.55, Z0 = -10.1, Z1 = 9.5, LOW = 4.6, EAVE = 7.2, IN = 1.25, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [0, 0], fw: 0.1 }), GW = 5.2, WX = X0 - 0.35; // GW = half the gable
  f.walls(ring, footing(ground, ring), LOW, BRICK); const A = X0 + IN, B = X1 - IN, mid = (A + B) / 2;
  const up = rect(A, B, Z0, Z1); f.walls(up, LOW - 0.1, EAVE - 0.05, BRICK);
  roof(f, CROSS, { t0: Z0, t1: Z1, d0: A, d1: B, y0: EAVE, ridge: [mid, 11.4], hips: [5.6, 5.6], over: 0.45 });
  // The steep lower slopes with a flared foot, and the brick at their ends.
  for (const s of [-1, 1]) {
    const at = s < 0 ? X0 : X1, line = [[0.55, -0.15], [0.1, 0.3], [-0.45, 1.15], [-0.85, 2.05], [-IN + 0.3, EAVE - LOW - 0.35]].map(([o, y]) => [at + s * o, LOW + y]);
    const spans = s < 0 ? [[Z0 - 0.2, -GW], [GW, Z1 + 0.2]] : [[Z0 - 0.2, -3.2], [2.8, Z1 + 0.2]];
    for (const [a, b] of spans) {
      for (const i of range(4)) { const [[x0, y0], [x1, y1]] = [line[i], line[i + 1]]; f.quad(TILE, [x0, y0, a], [x0, y0, b], [x1, y1, b], [x1, y1, a], [s * (y1 - y0), Math.abs(x1 - x0), 0]); for (const [z, n] of [[a, -1], [b, 1]]) { const c = Math.abs(z) > 9 ? z - n * 0.2 : z; f.quad(BRICK, [x0, y0 - 0.02, c], [x1, y1, c], [at - s * IN, y1, c], [at - s * IN, y0 - 0.02, c], [0, 0, n]); f.quad(CREAM, [x0, y0 - 0.16, z], [x1, y1 - 0.16, z], [x1, y1, z], [x0, y0, z], [0, 0, n]); f.quad(CREAM, [x0, y0 - 0.16, z], [x1, y1 - 0.16, z], [x1, y1 - 0.16, c], [x0, y0 - 0.16, c], DOWN); } }
      const [x, y] = line[0]; f.quad(PIPE, [x, y - 0.16, a], [x, y - 0.16, b], [x, y, b], [x, y, a], [s, 0, 0]); f.quad(CREAM, [x, y - 0.16, a], [x, y - 0.16, b], [at, y - 0.16, b], [at, y - 0.16, a], DOWN);
    }
  }
  // The swept gable to the west: a flat foot, steep in the middle, easier again under the top.
  const sweep = [[GW + 0.25, LOW - 0.15], [4.5, 4.95], [3.75, 5.85], [3.1, 7.05], [2.3, 8.35], [1.3, 9.35], [0, 10.05]], back = mid;
  for (const i of range(6)) {
    const [[z0, y0], [z1, y1]] = [sweep[i], sweep[i + 1]];
    for (const s of [-1, 1]) {
      f.quad(TILE, [WX, y0, s * z0], [back, y0, s * z0], [back, y1, s * z1], [WX, y1, s * z1], [0, z0 - z1, s * (y1 - y0)]);
      f.quad(BRICK, [X0 - 0.1, LOW - 0.3, s * z0], [X0 - 0.1, LOW - 0.3, s * z1], [X0 - 0.1, y1 - 0.02, s * z1], [X0 - 0.1, y0 - 0.02, s * z0], [-1, 0, 0]);
      f.quad(CREAM, [WX, y0 - 0.2, s * z0], [WX, y1 - 0.2, s * z1], [WX, y1, s * z1], [WX, y0, s * z0], [-1, 0, 0]); f.quad(CREAM, [WX, y0 - 0.2, s * z0], [WX, y1 - 0.2, s * z1], [X0 - 0.1, y1 - 0.2, s * z1], [X0 - 0.1, y0 - 0.2, s * z0], DOWN);
    }
  }
  const G = board([X0 - 0.1, 0], [0, 1], [-1, 0]); for (const s of [-1, 1]) f.quad(BRICK, [X0 - 0.1, -1.5, s * GW], [X0, -1.5, s * GW], [X0, LOW, s * GW], [X0 - 0.1, LOW, s * GW], [0, 0, s]);
  field(f, G, BRICK, -GW, GW, footing(ground, ring), LOW - 0.28); f.quad(BRICK, G(-GW, LOW - 0.3), G(GW, LOW - 0.3), G(GW, LOW - 0.28), G(-GW, LOW - 0.28), G.n);
  win(G, [-1.55, 1.55], 5.2, 0.95, 1.7, { bars: [1, 0] }); win(G, 0, 5.05, 1.05, 2, { bars: [1, 0] }); win(G, [-3.9, 3.9], 1.1, 1.1, 1.7);
  // The porch: four white columns on a half round of steps, a pale lid.
  const D = 0.55, arc = (i, r) => { const a = Math.PI * (i / 12); return [X0 - 0.1 - Math.sin(a) * r * 0.62, Math.cos(a) * r]; };
  for (const [r, y0, y1, hex] of [[3.1, -1.4, D - 0.3, STEP], [2.75, -1.2, D - 0.15, STEP], [2.4, -1, D, STEP], [2.5, 3.35, 3.8, WHITE], [2.65, 3.8, 3.95, WHITE]]) for (const i of range(12)) { const [a, b] = [arc(i, r), arc(i + 1, r)], n = [(a[0] + b[0]) / 2 - X0, 0, (a[1] + b[1]) / 2]; f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n); f.tri(y1 > 3.9 ? GREEN : hex, [X0, y1, 0], [a[0], y1, a[1]], [b[0], y1, b[1]], UP); if (y0 > 3) f.tri(hex, [X0, y0, 0], [a[0], y0, a[1]], [b[0], y0, b[1]], DOWN); }
  for (const i of [1.6, 4.4, 7.6, 10.4]) { const [x, z] = arc(i, 2.15), c = (r) => range(10).map((j) => [x + Math.cos((j / 10) * 2 * Math.PI) * r, z + Math.sin((j / 10) * 2 * Math.PI) * r]); f.walls(c(0.17), D, 3.36, WHITE); f.walls(c(0.24), D, D + 0.14, WHITE); f.walls(c(0.23), 3.22, 3.36, WHITE); f.quad(WHITE, ...[0, 3, 5, 8].map((j) => { const [a, b] = c(0.24)[j]; return [a, D + 0.14, b]; }), UP); }
  f.window(X0 - 0.1, 0, -1, 0, D + 0.02, 1.5, 2.45, { ...SASH, glass: paint('#5b3d2a', 'wood'), bars: [1, 0], depth: 0.3 });
  // The other walls. To the south two whole floors stand free, under the hip.
  win(M.W, [-8.4, -6.6, 6.6, 8.4], 1.05, 1.05, 1.75); win(M.S, [-6.6, 0.9], 4.95, 1.2, 1.5); win(M.S, 1.9, 1.1, 1.1, 1.7); win(M.N, [-6.6, 0.9], 4.95, 1.2, 1.5); win(M.N, [-7.4], 1.1, 1.1, 1.7);
  win(M.E, [4.6, 7.4], 1.1, 1.2, 1.7);
  for (const z of [-4.7, 4.9]) lucarne(f, end(EAVE, A, -1, 0.93), CROSS, z, A + 1.3, [-1, 0], 0.85, 0.8, PIPE, GREEN), lucarne(f, end(EAVE, B, 1, 0.93), CROSS, z, B - 1.3, [1, 0], 0.85, 0.8, PIPE, GREEN);
  for (const [s, z] of [[1, Z1 - 1.8], [-1, Z0 + 1.8]]) lucarne(f, end(EAVE, s > 0 ? Z1 : Z0, s, 0.75), LENGTH, mid, z, [0, s], 0.9, 0.8, PIPE, TILE); stack(f, mid, -3, 10, 12.7, 1.5, 0.9); stack(f, mid, 3.4, 10, 12.7, 1.5, 0.9);
  // To the yard a gable with a round glass room, a low wing in the north; small rooms at both ends.
  const E = board([X1, 0], [0, 1], [1, 0]); f.walls(rect(B - 1, X1, -3.2, 2.8), LOW - 0.1, EAVE + 0.2, BRICK); roof(f, LENGTH, { t0: mid, t1: X1, d0: -3.2, d1: 2.8, y0: EAVE + 0.2, ridge: [-0.2, 10.2], over: 0.35 }); win(E, [-1.7, 1.3], 5.4, 1.1, 1.5);
  bay(f, E, -2.7, 2.3, 1.75, 8, footing(ground, [[4, -2.6], [5.6, 0], [4, 2.3]]), 4.3, [[1, 2.5]], { lid: GREEN, slim: 0.15 });
  const wing = rect(X1, 8.05, -10.05, -6), W = sides(X1, 8.05, -10.05, -6); f.walls(wing, footing(ground, wing), 3, BRICK); roof(f, LENGTH, { t0: X1 - 0.6, t1: 8.05, d0: -10.05, d1: -6, y0: 3, ridge: [-8, 4.5], hips: [0, 1.9], over: 0.3, wall: null }); win(W.S, [5.8], 0.5, 1.3, 1.5); win(W.N, [5.8], 0.5, 1.3, 1.5); win(W.E, -8, 0.5, 1.3, 1.5);
  for (const [r, s] of [[rect(-4.5, 0.5, Z1, 11.15), 1], [rect(-4.85, -0.95, -11.65, Z0), -1]]) { const [x0, x1, z] = [r[0][0], r[1][0], s > 0 ? 11.15 : -11.65], Q = board([0, z], [1, 0], [0, s]); f.walls(r, footing(ground, r), 3.6, BRICK); f.band(r, 3.45, 3.65, 0.1, CREAM); f.quad(GREEN, [x0 - 0.1, 3.65, z + s * 0.1], [x1 + 0.1, 3.65, z + s * 0.1], [x1 + 0.1, 4.05, s > 0 ? Z1 : Z0], [x0 - 0.1, 4.05, s > 0 ? Z1 : Z0], [0, 4, s]); for (const [x, n] of [[x0 - 0.1, -1], [x1 + 0.1, 1]]) f.tri(CREAM, [x, 3.65, z + s * 0.1], [x, 3.65, s > 0 ? Z1 : Z0], [x, 4.05, s > 0 ? Z1 : Z0], [n, 0, 0]); win(Q, [x0 + 1.2, x1 - 1.2], 1, 1.1, 1.8); }
  for (const [P, a, b] of [[G, -GW, -3.2], [G, 3.2, GW], [M.W, Z0, -GW], [M.W, GW, Z1], [M.S, X0, -4.5], [M.S, 0.5, X1], [M.N, X0, -4.85], [M.N, -0.95, X1], [M.E, Z0, Z1]]) plinth(f, ground, P, a, b, 0.4);
  gardenWall(f, ground, [-13.6, -13], [-13.6, 13], { ...RUBBLE, high: 1.1, gates: [[13, 1.8, 'iron']] });
}

function sten(p, f, drop, ground) {
  const X0 = -14.4, X1 = 15.5, Z0 = -7.6, Z1 = 7.45, EAVE = 8.25, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, win = windows(f, ground, { ...SASH, bars: [1, 0], fw: 0.11 }), k = 6.9 / 7.5;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 15.15], hips: [4.6, 7.2], over: 0.6, tile: WARM }), ts = [-11.6, -7.3, -3, 1.3, 5.6, 9.9];
  // Green dormers: a large one over every second window, and a row of small ones between them higher up.
  for (const s of [-1, 1]) {
    const at = (m) => (s > 0 ? Z1 - m : Z0 + m); for (const t of ts) lucarne(f, R, LENGTH, t, at(1), [0, s], 1.9, 1.35, GREEN, GREEN, { rise: 0.6, bars: [2, 0] });
    for (const t of [-5.1, -0.9, 3.4, 7.6]) lucarne(f, R, LENGTH, t, at(4), [0, s], 0.8, 0.65, GREEN, GREEN, { rise: 0.35, bars: [0, 0] });
  }
  for (const z of [-3.4, 3.3]) lucarne(f, end(EAVE, X1, 1, 6.9 / 7.2), CROSS, z, X1 - 1, [1, 0], 1.9, 1.35, GREEN, GREEN, { rise: 0.6, bars: [2, 0] });
  const all = [-12.6, -9.6, -6.3, -3, 1.3, 4.6, 7.9, 11, 13.6];
  for (const P of [M.S, M.N]) { win(P, all, 5.2, 1.35, 1.5, {}); win(P, all.filter((t) => P === M.N || t !== 1.3), 2, 1.35, 1.5, {}); } win(M.N, all, -1, 1.2, 1.1); door(f, M.S, 1.3, 1.4, 2.2);
  for (const y of [5.2, 2]) win(M.E, [-4.6, 0, 4.5], y, 1.35, 1.5); win(M.E, [-4.6, 0], -1, 1.2, 1.1); stack(f, 6.8, mid, 14, 16.9, 1.6, 0.9); stack(f, -6.6, mid, 14, 16.7, 1.1, 0.9);
  // The lower wing in the north-west, with a bay of two floors at its end.
  const W = rect(-17.15, X0, -5.05, 4.3), V = sides(-17.15, X0, -5.05, 4.3); f.walls(W, footing(ground, W), EAVE - 0.35, BRICK); roof(f, LENGTH, { t0: -17.15, t1: -10.5, d0: -5.05, d1: 4.3, y0: EAVE - 0.35, ridge: [-0.4, 11.9], hips: [4.2, 0], over: 0.55, tile: WARM, wall: null });
  bay(f, V.W, -2.6, 1.8, 1.1, 3, footing(ground, [[-17.2, -3], [-18.4, -0.4], [-17.2, 2]]), 7.2, [[4.9, 1.6], [1.7, 1.8]], { lid: GREEN, sash: { ...SASH, bars: [1, 0] } });
  for (const P of [V.S, V.N]) win(P, -15.8, 5, 1.2, 1.5), win(P, -15.8, 1.8, 1.2, 1.5);
  // The garages along the back.
  const G = rect(-7.65, 8.2, -10.75, Z0), Q = board([0, -10.75], [1, 0], [0, -1]); f.walls(G, footing(ground, G), 0.85, BRICK); f.quad(STEP, ...G.map(([x, z]) => [x, 0.85, z]), UP); f.band(G, 0.7, 0.92, 0.08, STEP); for (const t of [-5.6, -2.4, 0.8, 4, 6.9]) { const [x, , z] = Q(t, 0, 0.4), y = ground(x, z); f.window(t, -10.75, 0, -1, y + 0.05, 2.4, Math.min(2.1, 0.5 - y), { glass: PIPE, frame: WHITE, fw: 0.08, out: 0.02, bars: [0, 2], lit: 0 }); }
  for (const [P, a, b] of [[M.S, X0, X1], [M.E, Z0, Z1], [M.N, X0, -7.65], [M.N, 8.2, X1], [V.S, -17.15, X0], [V.N, -17.15, X0], [V.W, -5.05, 4.3], [M.W, 4.3, Z1], [M.W, Z0, -5.05]]) plinth(f, ground, P, a, b, 0.4);
}

function zetterstrom(p, f, drop, ground) {
  const X0 = -11.75, X1 = 11.8, Z0 = -6.65, Z1 = 6.25, EAVE = 6.5, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, win = windows(f, ground, { ...SASH, bars: [2, 2] }), B = -1.4;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 10.8], hips: [6.6, 6.6], over: 0.6, tile: DULL });
  stack(f, -5.2, mid, 9.6, 12.5, 1.3, 1); stack(f, 5.2, mid, 9.6, 12.5, 1.3, 1);
  // The street: a balcony on two posts before a glass door, a wide window under it.
  const ts = [-9.7, -6.2, 3.4, 6.6, 9.7]; win(M.S, ts, 3.95, 1.15, 1.6); win(M.S, ts.filter((t) => t !== 3.4), 0.65, 1.2, 1.75); f.window(B, Z1, 0, 1, 3.33, 1.4, 2.3, { ...SASH, bars: [2, 3] }); for (const t of [-1.35, 0, 1.35]) f.window(B + t, Z1, 0, 1, 0.35, 1.05, 2.1, { ...SASH, bars: [1, 3] });
  balcony(f, M.S, B - 2.2, B + 2.2, 3.25, 1.7); for (const t of [B - 2, B + 2]) { const [x, , z] = M.S(t, 0, 1.45); f.walls(rect(x - 0.14, x + 0.14, z - 0.14, z + 0.14), ground(x, z) - 0.4, 3.08, STEP); } door(f, M.S, 3.4, 1.15, 2.1);
  win(M.N, [-9.6, -5.8, -2, 1.8, 5.6, 9.4], 3.95, 1.15, 1.6); win(M.N, [-9.6, -5.8, -2, 1.8, 5.6, 9.4], 0.65, 1.2, 1.75); for (const P of [M.W, M.E]) win(P, [-3.4, 3], 3.95, 1.1, 1.6), win(P, [-3.4, 3], 0.65, 1.1, 1.75);
  // The ground behind the house lies on a wall of granite.
  terrace(f, ground, [[13.6, Z0], [13.6, -10.35], [-11.6, -10.35], [-11.6, Z0]], -0.9, { rail: IRON }); for (const [P, a, b] of [[M.S, X0, X1], [M.W, Z0, Z1], [M.E, Z0, Z1]]) plinth(f, ground, P, a, b, 0.5);
  gardenWall(f, ground, [-13.5, 14], [12.5, 13.6], { ...RUBBLE, high: 0.8, gates: [[16.6, 1.6, 'iron']] });
}

function bengtsson(p, f, drop, ground) {
  const X0 = -10.2, X1 = 11.65, Z0 = -7.35, Z1 = 7.95, EAVE = 9.35, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, cx = (X0 + X1) / 2, win = windows(f, ground, { ...SASH, bars: [1, 2] }), k = 5.9 / 7.65;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, DARKER); f.band(ring, EAVE - 0.5, EAVE - 0.22, 0.14, CREAM);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 15.25], hips: [6.2, 6.2], over: 0.55, tile: WARM });
  for (const s of [-1, 1]) {
    for (const t of [-5.4, -2.7, 0, 2.7, 5.4]) lucarne(f, R, LENGTH, cx + t, s > 0 ? Z1 - 1.7 : Z0 + 1.7, [0, s], 1.25, 1.2, SHEET, SHEET, { round: 0.3 });
    for (const z of [mid - 2, mid + 2]) lucarne(f, end(EAVE, s > 0 ? X1 : X0, s, 5.9 / 6.2), CROSS, z, s > 0 ? X1 - 1.6 : X0 + 1.6, [s, 0], 1.25, 1.2, SHEET, SHEET, { round: 0.3 });
  }
  stack(f, cx - 4.4, mid, 14, 17.3, 1.5, 1); stack(f, cx + 4.4, mid, 14, 17.3, 1.5, 1);
  // The street: three windows, three narrower ones close together, three windows; under the middle three arched glass doors to a small terrace.
  const outer = [-9.2, -6.9, -4.3, 4.3, 6.9, 9.2].map((t) => cx + t), inner = [-1.75, 0, 1.75].map((t) => cx + t);
  win(M.S, outer, 6.2, 1.15, 1.9); win(M.S, inner, 6.2, 0.9, 1.9); win(M.S, outer, 2.45, 1.15, 1.75); for (const t of inner) f.window(t, Z1, 0, 1, 1.95, 1.15, 3, { ...SASH, bars: [2, 4], arch: true });
  ledge(f, M.S, STEP, cx - 3, cx + 3, 0.6, 1.85, 1.5); ledge(f, M.S, STEP, cx - 3, cx + 3, 0.6, 1.62, 1.85);
  win(M.N, outer, 6.2, 1.15, 1.9); win(M.N, inner, 6.2, 0.9, 1.9); win(M.N, outer, 2.3, 1.15, 1.9); win(M.N, outer, -0.5, 1, 1.2); win(M.W, [-4.6, mid, 5.2], 6.2, 1.15, 1.9); win(M.W, [-4.6, 5.2], 2.3, 1.15, 1.9); door(f, M.W, mid, 1.3, 2.4); win(M.E, [4.4, 6.6], 2.45, 1.1, 1.75); win(M.E, [-4.6, mid, 5.2], 6.65, 1.15, 1.5);
  bay(f, M.N, cx - 3.3, cx + 2.5, 1.35, 8, footing(ground, [[-2.6, -7.4], [0.5, -8.8], [3.2, -7.4]]), 6.1, [[2.3, 2.4], [-0.5, 1.3]], { wall: DARKER, slim: 0.15 });
  // The link of 1992 to the house in the east.
  const L = rect(X1, 15.4, -7.2, 2.1), Q = sides(X1, 15.4, -7.2, 2.1); f.walls(L, footing(ground, L), 6.2, DARKER); f.band(L, 6, 6.25, 0.1, SHEET); f.quad(SHEET, ...L.map(([x, z]) => [x, 6.25, z]), UP); win(Q.S, 13.5, 2.45, 1.8, 2.2); win(Q.N, 13.5, 2.45, 1.8, 2.2); win(Q.E, -2.5, 2.45, 1.8, 2.2);
  for (const [P, a, b] of [[M.S, X0, cx - 3], [M.S, cx + 3, X1], [M.W, Z0, Z1], [M.E, 2.1, Z1], [M.N, X0, cx - 3.3], [M.N, cx + 2.5, X1], [Q.S, X1, 15.4], [Q.N, X1, 15.4]]) plinth(f, ground, P, a, b, 0.5);
  gardenWall(f, ground, [-12.5, 12], [11.2, 11.6], { ...RUBBLE, high: 1.25, gates: [[13.2, 1.8, 'iron']] });
}

const round = (x, z0, z1, out) => range(9).map((i) => { const a = (i / 8) * Math.PI; return [x + Math.sin(a) * out, (z0 + z1) / 2 - (Math.cos(a) * (z1 - z0)) / 2]; });
export default [
  { name: 'Lennart Torstenssonsgatan 1', at: [780.8, 1474.6], origin: [780.8, 1474.6], heading: -11.1, sea: 47, open: true,
    solids: [rect(-9.35, 3.55, -10.1, 9.5), round(-9.35, -2.5, 2.5, -1.6), round(3.55, -2.7, 2.3, 1.75), rect(3.55, 8.05, -10.05, -6), rect(-4.5, 0.5, 9.5, 11.15), rect(-4.85, -0.95, -11.65, -10.1), rect(-13.85, -13.35, -13, -0.9), rect(-13.85, -13.35, 0.9, 13)], build: arlen },
  { name: 'Lennart Torstenssonsgatan 2', at: [818.2, 1439.6], origin: [818.2, 1439.6], heading: -46.7, sea: 40, open: true, solids: [rect(-14.4, 15.5, -7.6, 7.45), rect(-17.15, -14.4, -5.05, 4.3), rect(-18.2, -17.15, -2.4, 1.6), rect(-7.65, 8.2, -10.75, -7.6)], build: sten },
  { name: 'Lennart Torstenssonsgatan 4', at: [855, 1461.8], origin: [855, 1461.8], heading: -20.7, sea: 40, open: true, solids: [rect(-11.75, 11.8, -6.65, 6.25), rect(-11.6, 13.6, -10.35, -6.65), [[-13.5, 13.75], [2.2, 13.5], [2.2, 14], [-13.5, 14.25]], [[4, 13.45], [12.5, 13.35], [12.5, 13.85], [4, 13.95]]], build: zetterstrom },
  { name: 'Lennart Torstenssonsgatan 6', at: [889, 1468], origin: [889, 1468], heading: -3.1, sea: 38, open: true, solids: [rect(-10.2, 11.65, -7.35, 7.95), rect(11.65, 15.4, -7.2, 2.1), rect(-2.3, 3, -8.6, -7.35), [[-12.5, 11.75], [-0.2, 11.55], [-0.2, 12.05], [-12.5, 12.25]], [[1.6, 11.5], [11.2, 11.35], [11.2, 11.85], [1.6, 12]]], build: bengtsson },
];
