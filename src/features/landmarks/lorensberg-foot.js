// Three villas at the western foot of Lorensbergs villastad, below the hill. Viktor Rydbergsgatan 12 (1922, R O Swenson for Sven Hylander, consul): two floors of yellow brick under a low hipped roof with broad eaves. Viktor Rydbergsgatan 10 (1915, Arvid Bjerke and R O Swenson for A Edvin Olsson):
// a long house between two steep gables, seven windows wide, a portal of stone in the middle and round-headed dormers of copper. Viktor Rydbergsgatan 8 (1928, R O Swenson for Pär Hertz, director): two floors on a cellar under a hipped roof, balconies with iron rails, and an office wing of 1958 beside it.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, walls and eaves from the base map, ridges, chimneys and dormers from the aerial photo of 2025.
// Guesses: the sides the photographs do not show, how steep the roofs are, the colour of the windows, all of the office wing but its outline and roof. Left out: the curls of iron under the eaves of no. 10.
// Local frames: no. 12: x to the south-east, z towards the street in the south-west; no. 10: x to the north-east, its front looks to -z; no. 8: x along Ekmansgatan to the east, z towards the yard. y = 0 lies 31, 26 and 26 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, ledge, range, UP } from './boards.js';
import { balcony, BRICK, CREAM, DARKER, door, footing, gardenWall, GREEN, lucarne, OAK, PIPE, plinth, roof, SASH, sides, stack, STEP, WHITE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t];
const YELLOW = paint('#bda981', 'brick'), SOLDIER = paint('#a8926b', 0), DARK = { frame: paint('#5c5044', 0) }, UMBER = { ...SASH, ...DARK }, PLASTER = paint('#c9c3b4', 'ochre'), SHEET = paint('#7f8a8d', 0), DULL = paint('#a06c59', 'tile');
/** The hipped ends of a roof as roofs of their own, for dormers. */
const end = (eave, at, s, k) => ({ y: (d) => eave + (at - d) * s * k, k: () => k });
const lid = (f, hex, ring, y) => { for (const i of range(ring.length - 2)) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i + 1][0], y, ring[i + 1][1]], [ring[i + 2][0], y, ring[i + 2][1]], UP); };

const BACK = [[-10.2, -1.3], [-16, -1.2], [-19.4, -6.6], [-12.7, -10.7], [-11.1, -8.1], [-5.1, -8.1], [-5.1, -1.3]];
function hylander(p, f, drop, ground) {
  const X0 = -10.2, X1 = 10.2, Z0 = -6.7, Z1 = 6.6, EAVE = 7.6, RISE = 4.4, H = 6.6, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, plain = windows(f, ground, { ...UMBER, bars: [1, 2] }), win = (P, ts, y, w, h, o) => plain(P, ts, y, w, h, { head: SOLDIER, ...o });
  f.walls(ring, footing(ground, ring), EAVE - 0.05, YELLOW); f.band(ring, EAVE - 0.34, EAVE - 0.12, 0.12, CREAM);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, EAVE + RISE], hips: [H, H], over: 0.75, tile: DULL });
  stack(f, -3.4, 0.4, 11, 14, 1.8, 1, YELLOW); stack(f, 3.6, 0.4, 11, 14, 1.8, 1, YELLOW);
  for (const x of [-2.4, 1.8]) lucarne(f, R, LENGTH, x, Z0 + 2.2, [0, -1], 1, 1, GREEN, GREEN, { ...DARK, round: 0.35 }); lucarne(f, R, LENGTH, -0.6, Z1 - 1.8, [0, 1], 0.9, 0.9, GREEN, GREEN, { ...DARK, round: 0.35 }); lucarne(f, end(EAVE, X1, 1, RISE / H), CROSS, 0.4, X1 - 2.2, [1, 0], 1, 1.05, GREEN, GREEN, { ...DARK, round: 0.4 });
  // The two sides on the corner of the streets.
  win(M.S, [-8, -4, -1.2, 1.8, 6.2], 5, 1.05, 1.55); win(M.S, [-8, -4, -1.2, 1.8], 1.5, 1.05, 1.9); const y = door(f, M.S, 6.2, 1.15, 2.2, SOLDIER); ledge(f, M.S, STEP, 5.3, 7.1, y + 2.45, y + 2.6, 0.35);
  win(M.E, [-3.6, 3], 5, 1.05, 1.55); win(M.E, 3, 1.5, 2.1, 2.1, { bars: [3, 2] }); win(M.E, -3.6, 1.5, 1.05, 1.9); ledge(f, M.E, STEP, 1.7, 4.3, 3.9, 4.05, 0.3);
  win(M.N, [-2.8, 1, 4.6, 8], 5, 1.05, 1.55); win(M.N, [-2.8, 1, 4.6, 8], 1.7, 1.05, 1.8); win(M.W, [1.2, 4.4], 5, 1.05, 1.55); win(M.W, 5.2, 1.5, 1.05, 1.9);
  // The part behind it bends with the edge of the hill: one roof goes on straight, the last one turns.
  f.walls(BACK, footing(ground, BACK), EAVE - 0.05, YELLOW); f.band(BACK, EAVE - 0.34, EAVE - 0.12, 0.1, CREAM);
  roof(f, LENGTH, { t0: -15.7, t1: -5.1, d0: -8.1, d1: -1.2, y0: EAVE, ridge: [-4.7, 9.95], hips: [3.4, 3.4], over: 0.55, tile: DULL }); const T = board([-16.05, -8.65], [0.533, 0.846], [-0.846, 0.533]); roof(f, T, { t0: 0, t1: 6.38, d0: -3.93, d1: 3.93, y0: EAVE, ridge: [0, 10.9], hips: [3.18, 3.18], over: 0.55, tile: DULL });
  const W = board([-16, -1.2], [-0.533, -0.846], [-0.846, 0.533]), N = board([-19.4, -6.6], [0.853, -0.522], [-0.522, -0.853]), S = board([0, -1.25], [1, 0], [0, 1]), B = board([0, -8.1], [1, 0], [0, -1]);
  for (const [P, ts] of [[W, [1.7, 4.7]], [N, [2, 5.8]], [S, [-13.6]], [B, [-9.4, -6.8]]]) win(P, ts, 5, 1.05, 1.55), win(P, ts, 1.6, 1.05, 1.8);
  const A = rect(-11.35, X0, -1.25, 3.8), V = sides(-11.35, X0, -1.25, 3.8); f.walls(A, footing(ground, A), 4.1, YELLOW); f.band(A, 3.9, 4.12, 0.1, CREAM); lid(f, STEP, A, 4.1); win(V.W, [0.2, 2.4], 0.9, 1.2, 2);
  for (const [P, a, b] of [[M.S, X0, 5.2], [M.S, 7.2, X1], [M.E, Z0, Z1], [M.N, -5.1, X1], [M.W, 3.8, Z1]]) plinth(f, ground, P, a, b, 0.35);
  // The plastered wall round the corner, with pillars.
  const o = { hex: PLASTER, cap: STEP, high: 1.15, thick: 0.3, step: 5 }; gardenWall(f, ground, [-10, 13], [13.4, 13], { ...o, gates: [[16.2, 1.7, 'iron']] }); gardenWall(f, ground, [13.6, 12.6], [13.6, -5], o);
  for (const [x, z] of [[-10, 13], [13.6, 13]]) { const g = ground(x, z), r = rect(x - 0.32, x + 0.32, z - 0.32, z + 0.32), c = rect(x - 0.4, x + 0.4, z - 0.4, z + 0.4); f.walls(r, g - 0.6, g + 1.6, PLASTER); f.walls(c, g + 1.6, g + 1.74, STEP); lid(f, STEP, c, g + 1.74); }
}

function olsson(p, f, drop, ground) {
  const X0 = -12.2, X1 = 12.3, Z0 = -6.3, Z1 = 6.3, EAVE = 8.6, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [1, 2] }), CX = 1, ts = range(7).map((i) => CX + (i - 3) * 3.3);
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); ledge(f, M.N, CREAM, X0, X1, EAVE - 0.4, EAVE - 0.18, 0.12);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [0, 16], over: 0.5 });
  for (const x of [-5.4, 1, 7.4]) lucarne(f, R, LENGTH, x, Z0 + 1.5, [0, -1], 1.7, 1.5, GREEN, GREEN, { round: 0.6, bars: [1, 2] }); for (const x of [-2.6, 6.2]) stack(f, x, 0, 15, 18, 1.5, 1); lucarne(f, R, LENGTH, 8.8, Z1 - 2, [0, 1], 1, 1.1, PIPE, GREEN);
  // The front: seven tall windows over smaller ones, the portal on three broad steps.
  win(M.N, ts, 5.3, 1.2, 2); win(M.N, ts.filter((t) => t !== CX), 1.95, 0.95, 1.3);
  const y = f.threshold(CX, Z0, 0, -1, 2); for (const i of range(3)) ledge(f, M.N, STEP, CX - 2.1 + i * 0.3, CX + 2.1 - i * 0.3, y - 0.4, y + 0.15 * (i + 1), 1.5 - i * 0.4);
  f.window(CX, Z0, 0, -1, y + 0.45, 1.35, 2.5, { glass: OAK, frame: STEP, fw: 0.1, out: 0.02, bars: [0, 0], depth: 0.35 }); for (const s of [-1, 1]) ledge(f, M.N, STEP, CX + s * 0.95 - 0.2, CX + s * 0.95 + 0.2, y + 0.45, y + 3.1, 0.16); ledge(f, M.N, STEP, CX - 1.2, CX + 1.2, y + 3.1, y + 3.5, 0.2); ledge(f, M.N, STEP, CX - 1.32, CX + 1.32, y + 3.5, y + 3.64, 0.34);
  // The gables.
  for (const P of [M.W, M.E]) { win(P, [-3.8, 0, 3.8], 5.3, 1, 2); win(P, [-3.8, 0, 3.8], 1.95, 1, 1.3); win(P, [-1.6, 1.6], 9.6, 1.05, 1.5); win(P, 0, 13, 0.6, 0.9, { bars: [0, 1] }); }
  // Towards the garden on the hill a glazed gallery between brick piers.
  const G = rect(-7.6, 7.5, Z1, 7.2), V = sides(-7.6, 7.5, Z1, 7.2); f.walls(G, footing(ground, G), 8.1, BRICK); f.band(G, 7.85, 8.12, 0.14, CREAM); lid(f, STEP, rect(-7.75, 7.65, Z1, 7.35), 8.14); win(V.S, range(7).map((i) => -6.3 + i * 2.08), 5, 1.5, 2.45, { bars: [1, 3], head: null }); win(M.S, [-10, 10], 5.4, 1.15, 1.9);
  for (const [P, a, b] of [[M.N, X0, CX - 2.2], [M.N, CX + 2.2, X1], [M.W, Z0, Z1], [M.E, Z0, Z1], [V.S, -7.6, 7.5]]) plinth(f, ground, P, a, b, 0.4);
}

function hertz(p, f, drop, ground) {
  const X0 = -10.2, X1 = 10.35, Z0 = -7.85, Z1 = 7.85, EAVE = 8.8, RISE = 5.7, H = 6.4, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [1, 2] }), ts = [-8.2, -5.2, -2, 1.4, 4.8, 7.9];
  f.walls(ring, footing(ground, ring), EAVE - 0.05, DARKER); const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [0, EAVE + RISE], hips: [H, H], over: 0.6 });
  for (const x of [-3.9, 4]) stack(f, x, 0, 13.6, 16.8, 1.6, 1.1, DARKER);
  lucarne(f, R, LENGTH, -0.6, Z1 - 2, [0, 1], 1.3, 1.15, PIPE, GREEN, { rise: 0.4 }); for (const x of [-3.6, 3]) lucarne(f, R, LENGTH, x, Z0 + 2, [0, -1], 1.2, 1.1, PIPE, PIPE, { rise: 0.35 }); lucarne(f, end(EAVE, X1, 1, RISE / H), CROSS, 0, X1 - 2.2, [1, 0], 1.2, 1.1, PIPE, PIPE, { rise: 0.35 });
  win(M.S, ts.filter((t) => t !== 1.4), 6, 1.2, 1.75); win(M.S, ts.filter((t) => t !== 1.4), 2.5, 1.2, 2.05); win(M.S, ts, 0.25, 1, 0.75, { bars: [1, 0] });
  for (const y of [2.05, 5.6]) { f.window(1.4, Z1, 0, 1, y + 0.05, 1.5, 2.35, { ...SASH, bars: [1, 3] }); balcony(f, M.S, -0.6, 3.4, y, 1.25); }
  win(M.W, [-4.8, 0, 4.8], 6, 1.2, 1.75); win(M.W, [-4.8, 0, 4.8], 2.5, 1.2, 2.05); win(M.W, [-4.8, 4.8], 0.3, 1, 0.75, { bars: [1, 0] }); win(M.E, [-7, 5.1], 6, 1, 1.75); win(M.E, 5.1, 2.5, 1.2, 2.05);
  win(M.N, [-8, -5], 6, 1.2, 1.75); win(M.N, [-8, -5], 2.5, 1.2, 1.9); win(M.N, 7.4, 6, 1.2, 1.75); win(M.N, 7.4, 2.5, 1.2, 1.9); win(M.N, [-0.6, 1, 2.6], 6, 1, 1.75); const y = door(f, M.N, 1, 1.4, 2.5); ledge(f, M.N, STEP, -2.2, 4.1, 5.3, 5.6, 0.85); balcony(f, M.N, -2.2, 4.1, 5.6, 0.85); win(M.N, [-1.3, 3.3], y + 0.7, 0.8, 1.6);
  // The offices of 1958: a glazed link under sheet, then a wing across it with a long dormer.
  const L = rect(X1, 17.6, -6.25, 2.4), K = sides(X1, 17.6, -6.25, 2.4), W = rect(17.6, 25, -15.8, 2.6), V = sides(17.6, 25, -15.8, 2.6), NEW = { frame: WHITE, bars: [1, 0], head: null };
  f.walls(L, footing(ground, L), 6.95, DARKER); f.band(L, 6.75, 7, 0.12, SHEET); lid(f, SHEET, rect(X1, 17.6, -6.35, 2.5), 7); for (const P of [K.N, K.S]) for (const y of [4.1, 0.9]) win(P, [11.75, 14, 16.2], y, 1.9, 2.2, NEW);
  f.walls(W, footing(ground, W), 7.05, BRICK); const Q = roof(f, CROSS, { t0: -15.8, t1: 2.6, d0: 17.6, d1: 25, y0: 7.1, ridge: [21.3, 10.6], hips: [3.6, 3.6], over: 0.45 });
  lucarne(f, Q, CROSS, -7, 18.8, [-1, 0], 8, 1.35, PIPE, SHEET, { rise: 0.1, bars: [7, 0] }); lucarne(f, Q, CROSS, -1.4, 23.6, [1, 0], 1.3, 1.1, PIPE, SHEET, { rise: 0.2 });
  for (const y of [4.3, 1]) { win(V.E, range(7).map((i) => -14.2 + i * 2.5), y, 1.5, 1.6, NEW); win(V.S, [19.4, 23.2], y, 1.5, 1.6, NEW); win(V.N, [19.4, 23.2], y, 1.5, 1.6, NEW); win(V.W, [-14.2, -11.7, -9.2], y, 1.5, 1.6, NEW); }
  for (const [P, a, b] of [[M.S, X0, X1], [M.W, Z0, Z1], [M.N, X0, 0], [M.N, 2, X1], [V.E, -15.8, 2.6], [V.S, 17.6, 25], [V.N, 17.6, 25]]) plinth(f, ground, P, a, b, 0.4);
}

export default [
  { name: 'Viktor Rydbergsgatan 12', at: [612.6, 1345], origin: [612.6, 1345], heading: -60.7, sea: 31, open: true, solids: [rect(-10.2, 10.2, -6.7, 6.6), BACK, rect(-11.35, -10.2, -1.25, 3.8), rect(-10.3, 5.3, 12.75, 13.25), rect(7.1, 13.9, 12.75, 13.25), rect(13.4, 13.8, -5, 12.7)], build: hylander },
  { name: 'Viktor Rydbergsgatan 10', at: [620.5, 1297.2], origin: [620.5, 1297.2], heading: 60, sea: 26, open: true, solids: [rect(-12.2, 12.3, -6.3, 6.3), rect(-7.6, 7.5, 6.3, 7.2)], build: olsson },
  { name: 'Viktor Rydbergsgatan 8', at: [635.1, 1255.7], covers: [[647.9, 1262.4], [656.7, 1261.2]], origin: [635.1, 1255.7], heading: -29.8, sea: 26, open: true, solids: [rect(-10.2, 10.35, -7.85, 7.85), rect(10.35, 17.6, -6.25, 2.4), rect(17.6, 25, -15.8, 2.6)], build: hertz },
];
