// Four houses of 1915 to 1917 at the top of the western side of Lorensbergs villastad. Ekmansgatan 3 (Ebbe Crone for G Fischer, wholesaler): a steep gable over a terrace with a turret and a great arch. By Viktor Rydbergsgatan three by Arvid Bjerke and R O Swenson:
// no. 18 (for Mårten Wilhelm A:son Linto), a high gable on the street; no. 16 (for Fredrik Wilhelm Forsberg), a hipped house behind a court between two low wings; no. 14 (for Adolph J Solbu, director), a broad gable and a lower part with three eyebrow windows, and the glazed hall of 1956 behind it.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, walls and eaves from the base map, ridges, chimneys and dormers from the aerial photo of 2025.
// Guesses: the sides the photographs do not show, how steep the roofs are, most doors, the glass of the hall.
// Local frames: x along the street or to the east, z towards the street or the south. y = 0 lies 32, 38, 36 and 36 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, field, ledge, range, UP } from './boards.js';
import { bay, BRICK, DARKER, door, footing, gardenWall, GRANITE, GREEN, HEAD, IRON, lucarne, OAK, PIPE, plinth, roof, SASH, sides, stack, STEP, TILE, WHITE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t];
const SHEET = paint('#94584c', 0), WARM = paint('#b9764f', 'tile'), LAMP = paint('#e9e2cf', 'smooth'), POOL = paint('#4d666b', 0);
const RUBBLE = { thick: 0.5, hex: GRANITE, cap: STEP, step: 5 };
/** The hipped ends of a roof as roofs of their own, for dormers. */
const end = (eave, at, s, k) => ({ y: (d) => eave + (at - d) * s * k, k: () => k });
const lid = (f, hex, ring, y) => { for (const i of range(ring.length - 2)) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i + 1][0], y, ring[i + 1][1]], [ring[i + 2][0], y, ring[i + 2][1]], UP); };

const TURRET = [[11.9, 0.8], [12.95, 0.8], [13.5, 1.45], [13.5, 3.85], [12.95, 4.5], [11.9, 4.5]];
function crone(p, f, drop, ground) {
  const X0 = -7.9, X1 = 7.9, X2 = 11.9, Z0 = -7.1, Z1 = 7.1, EAVE = 7.7, HIGH = 9.6, DECK = 5.2, M = sides(X0, X1, Z0, Z1), Q = sides(X1, X2, -4.9, 4.9), ring = rect(X0, X1, Z0, Z1), east = rect(X1, X2, -4.9, 4.9), win = windows(f, ground, { ...SASH, bars: [0, 0], fw: 0.1 });
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); f.walls(east, footing(ground, east), HIGH - 0.05, BRICK);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [0, 14.45] }); roof(f, LENGTH, { t0: X1 + 0.1, t1: X2, d0: -4.9, d1: 4.9, y0: HIGH, ridge: [0, 14.75], over: 0.3 });
  stack(f, 9.8, 0, 14, 17, 1.7, 1); stack(f, 2.6, 0, 13.8, 15.9, 0.8, 0.7); stack(f, -2.6, 0, 13.8, 15.9, 0.8, 0.7);
  // To the north a small swept gable with an edge of copper, over a row of four narrow windows.
  const line = [[2.7, 7.4], [2.7, 8.7], [2.05, 9.3], [1.6, 10.2], [1.05, 10.9], [0.7, 11.9], [0, 12.35]], F = Z0 - 0.12;
  roof(f, CROSS, { t0: Z0 + 0.35, t1: -1.8, d0: -2.45, d1: 2.45, y0: 8.7, ridge: [0, 11.9], over: 0.1, wall: null });
  for (const x of [-2.45, 2.45]) f.tri(BRICK, [x, 7.6, Z0], [x, 8.68, Z0], [x, 8.68, -6], [Math.sign(x), 0, 0]); for (const x of [-3, 3.2]) f.tri(BRICK, [x, 7.6, Z1], [x, 8, Z1], [x, 8, 6.7], [Math.sign(x), 0, 0]); // the cheeks of the two small gables
  for (const i of range(6)) for (const s of [-1, 1]) { const [[x0, y0], [x1, y1]] = [line[i], line[i + 1]], N = [s * (y1 - y0), x0 - x1, 0]; for (const [z, n] of [[F, -1], [F + 0.4, 1]]) f.quad(BRICK, [0, y0, z], [s * x0, y0, z], [s * x1, y1, z], [0, y1, z], [0, 0, n]); f.quad(GREEN, [s * x0, y0, F - 0.08], [s * x1, y1, F - 0.08], [s * x1, y1, F + 0.45], [s * x0, y0, F + 0.45], N); f.quad(GREEN, [s * x0, y0 - 0.13, F - 0.08], [s * x1, y1 - 0.13, F - 0.08], [s * x1, y1, F - 0.08], [s * x0, y0, F - 0.08], [0, 0, -1]); }
  const G = board([0, F], [1, 0], [0, -1]); win(G, 0, 9.3, 1.1, 1.3);
  win(M.N, [-1.35, -0.45, 0.45, 1.35], 5.3, 0.55, 1.1, { head: null }); win(M.N, 0, 1.2, 1.9, 1.9, { bars: [3, 3] }); win(M.N, [4.4, 6.4], 4.5, 1, 1.9); win(M.N, -5.2, 4.5, 1.2, 1.7); win(M.N, [-5.2, 6.6], 1.1, 1.1, 1.6); door(f, M.N, 4.3, 1.15, 2.2); win(Q.N, 9.9, 1.2, 1.1, 1.7); win(Q.N, 9.9, 5, 1.1, 1.7); win(M.N, [-5.2, 0], -1, 1, 0.9);
  // The gable to the east: three arched windows on the terrace, a band of glass above, under it the great arch; a turret with a cap of copper at the southern corner.
  const T = rect(X2, 13.5, -4.5, 4.5), E = board([13.5, 0], [0, 1], [1, 0]), N = board([X2, -4.5], [1, 0], [0, -1]), foot = footing(ground, T);
  f.walls(T, foot, DECK, BRICK); lid(f, STEP, T, DECK); f.band(T, DECK - 0.3, DECK - 0.12, 0.1, HEAD); f.band(T, DECK - 0.12, DECK + 0.08, 0.2, TILE);
  win(Q.E, [-3.6, -2, -0.4], DECK + 0.15, 1, 2.2, { arch: true, bars: [1, 3] }); win(Q.E, -0.2, 10.1, 2.6, 0.95, { bars: [3, 0] });
  const y = ground(13.9, -1); f.window(13.5, -1, 1, 0, y + 0.05, 2.7, 3.7, { glass: DARKER, frame: HEAD, fw: 0.22, out: 0.03, arch: true, depth: 0.55, lit: 0 }); field(f, E, OAK, -1.6, -0.45, y + 0.1, y + 2.4, -0.5); win(E, 2.7, 1.4, 1.1, 1.7, { arch: true }); win(E, 2.7, -1, 0.9, 0.9);
  for (const [P, a, b] of [[E, -4.45, 0.7], [N, 0.05, 1.55]]) { ledge(f, P, IRON, a, b, DECK + 0.95, DECK + 1, -0.1, -0.15); const n = Math.round((b - a) / 0.16); for (const i of range(n)) ledge(f, P, IRON, a + 0.05 + i * 0.16, a + 0.075 + i * 0.16, DECK, DECK + 0.95, -0.11, -0.135); }
  f.walls(TURRET, DECK - 0.1, 8.3, BRICK); f.band(TURRET, 8.1, 8.32, 0.16, HEAD);
  for (const [x, z, a, b, w] of [[13.5, 2.65, 1, 0, 1.1], [13.225, 1.125, 0.763, -0.646, 0.55], [13.225, 4.175, 0.763, 0.646, 0.55]]) f.window(x, z, a, b, DECK + 0.65, w, 1.75, { ...SASH, bars: [w > 1 ? 1 : 0, 2], arch: true });
  const cap = (k, h) => TURRET.map(([x, z]) => [12.6 + (x - 12.6) * k, h, 2.65 + (z - 2.65) * k]); for (const [a, b] of [[cap(1.2, 8.32), cap(0.85, 8.72)], [cap(0.85, 8.72), cap(0.72, 9)], [cap(0.72, 9), cap(0.08, 9.45)]]) for (const i of range(6)) { const j = (i + 1) % 6; f.quad(GREEN, a[i], a[j], b[j], b[i], [(a[i][0] + a[j][0]) / 2 - 12.6, 1.2, (a[i][2] + a[j][2]) / 2 - 2.65]); } lid(f, GREEN, TURRET.map(([x, z]) => [12.6 + (x - 12.6) * 0.09, 2.65 + (z - 2.65) * 0.09]), 9.45);
  // The garden side: a round glass room under a gable; and the west.
  roof(f, CROSS, { t0: 1.2, t1: Z1, d0: -3, d1: 3.2, y0: 8, ridge: [0.1, 11.6], over: 0.2 }); const C = board([0, Z1 + 0.02], [1, 0], [0, 1]); field(f, C, BRICK, -3, 3.2, EAVE - 0.6, 8.02); win(C, 0.1, 8.15, 1.7, 1.35, { bars: [3, 2] }); win(M.S, 0.4, 5.75, 2.6, 1.2, { bars: [3, 1] });
  bay(f, M.S, -2.7, 3.6, 2.3, 8, footing(ground, [[-2.7, 7.2], [0.4, 9.4], [3.6, 7.2]]), 5.3, [[0.9, 3.4]], { slim: 0.18 });
  win(M.S, [-5.6, 5.8], 4.5, 1.2, 1.7); win(M.S, [-5.6, 5.8], 0.9, 1.2, 1.8); win(Q.S, 9.9, 5, 1.1, 1.7); win(Q.S, 9.9, 1, 1.1, 1.7);
  win(M.W, [-4.4, 0, 4.4], 4.5, 1.2, 1.7); win(M.W, [-4.4, 0, 4.4], 0.9, 1.2, 1.8); win(M.W, [-1.6, 1.6], 8.8, 1.1, 1.3);
  for (const [P, a, b] of [[M.N, X0, 3.3], [M.N, 5.3, X1], [M.W, Z0, Z1], [M.S, X0, -2.7], [M.S, 3.6, X1], [Q.N, X1, X2], [Q.S, X1, X2]]) plinth(f, ground, P, a, b, 0.45);
}

function linto(p, f, drop, ground) {
  const X0 = -7.3, X1 = 7.5, Z0 = -8.25, Z1 = 8.05, EAVE = 8.4, RIDGE = 16.2, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [1, 0], fw: 0.1 }), mid = 0.1;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); const R = roof(f, CROSS, { t0: Z0, t1: Z1, d0: X0, d1: X1, y0: EAVE, ridge: [mid, RIDGE] }), k = R.k(0);
  for (const [z, n] of [[Z0 - 0.2, -1], [Z1 + 0.2, 1]]) for (const x of [X0 - 0.45, X1 + 0.45]) f.quad(GREEN, [x, EAVE - 0.45 * k - 0.14, z], [mid, RIDGE - 0.17, z], [mid, RIDGE + 0.03, z], [x, EAVE - 0.45 * k + 0.05, z], [0, 0, n]);
  for (const P of [M.S, M.N]) { win(P, [-3.9, 0.5, 4.3], 6.1, 1.25, 1.4); win(P, [-3.9, 0.5, 4.3], 2.2, 1.25, 1.5); win(P, [-1.7, 2.1], 9.4, 1.25, 1.4); f.window(mid, P(0, 0)[2], 0, P.n[2], 14, 0.6, 0.6, { ...SASH, bars: [0, 0], arch: true }); }
  for (const z of [-3.6, 3]) stack(f, mid + 0.9, z, 14.8, 17.6, 1, 1.5);
  // A long dormer to the west, two with red hoods to the east.
  lucarne(f, R, CROSS, -1.5, X0 + 1.9, [-1, 0], 8.4, 1.45, SHEET, SHEET, { rise: 0.12, bars: [7, 0] }); for (const z of [-3.9, 2]) lucarne(f, R, CROSS, z, X1 - 1.6, [1, 0], 2.3, 1.3, SHEET, SHEET, { round: 0.35, bars: [2, 0] });
  win(M.E, [-6, -2, 2, 6], 5.4, 1.2, 1.5); win(M.E, [-6, -2, 2, 6], 1.8, 1.2, 1.6); win(M.W, [-6, -2.6, 0.8], 5.4, 1.2, 1.5); win(M.W, [-6, -2.6, 0.8], 1.8, 1.2, 1.6);
  // The roof comes down over a bay at the south-western corner, with the door under a lid of its own.
  const A0 = -9.6, A = rect(A0, X0, 2.8, Z1), V = sides(A0, X0, 2.8, Z1), at = (x) => EAVE + 0.05 + (x - X0) * k; f.walls(A, footing(ground, A), at(A0) - 0.02, BRICK);
  f.quad(TILE, [A0 - 0.35, at(A0 - 0.35), 2.65], [A0 - 0.35, at(A0 - 0.35), Z1 + 0.18], [X0 - 0.3, at(X0 - 0.3) + 0.02, Z1 + 0.18], [X0 - 0.3, at(X0 - 0.3) + 0.02, 2.65], [-k, 1, 0]); f.quad(PIPE, [A0 - 0.35, at(A0 - 0.35) - 0.14, 2.65], [A0 - 0.35, at(A0 - 0.35) - 0.14, Z1 + 0.18], [A0 - 0.35, at(A0 - 0.35) + 0.02, Z1 + 0.18], [A0 - 0.35, at(A0 - 0.35) + 0.02, 2.65], [-1, 0, 0]);
  for (const [z, n] of [[2.8, -1], [Z1, 1]]) f.tri(BRICK, [A0, at(A0) - 0.09, z + n * 0.02], [X0, at(A0) - 0.09, z + n * 0.02], [X0 + 0.05, EAVE + 0.02, z + n * 0.02], [0, 0, n]), f.quad(GREEN, [A0 - 0.35, at(A0 - 0.35) - 0.16, z + n * 0.2], [X0 - 0.4, at(X0 - 0.4) - 0.16, z + n * 0.2], [X0 - 0.4, at(X0 - 0.4) + 0.03, z + n * 0.2], [A0 - 0.35, at(A0 - 0.35) + 0.03, z + n * 0.2], [0, 0, n]);
  win(V.W, [3.7, 5, 6.2, 7.3], 4, 0.85, 1.25, { bars: [0, 0], head: null }); win(V.S, -8.45, 4, 1.1, 1.25, { head: null }); win(V.S, -8.45, 1.3, 1.2, 1.6); door(f, V.W, 5.4, 1.2, 2.1);
  ledge(f, V.W, TILE, 3.3, 7.6, 3.55, 3.7, 1.15); f.quad(TILE, [A0 - 1.15, 3.7, 3.3], [A0 - 1.15, 3.7, 7.6], [A0, 3.95, 7.6], [A0, 3.95, 3.3], [-0.2, 1, 0]);
  for (const [P, a, b] of [[M.N, X0, X1], [M.E, Z0, Z1], [M.S, X0, X1], [M.W, Z0, 2.8], [V.S, A0, X0]]) plinth(f, ground, P, a, b, 0.5);
  // Granite along the street, with an arched door of its own beside the way in.
  gardenWall(f, ground, [-5.6, 14.4], [10.6, 14.4], { ...RUBBLE, high: 1.35 }); const y = ground(-10.6, 14.9), B = rect(-12.4, -9, 14.05, 14.75); f.walls(B, y - 0.6, y + 2.5, GRANITE); f.walls(rect(-12.5, -8.9, 13.95, 14.85), y + 2.5, y + 2.65, STEP); lid(f, STEP, rect(-12.5, -8.9, 13.95, 14.85), y + 2.65);
  f.window(-10.7, 14.75, 0, 1, y + 0.05, 1.05, 2.05, { glass: OAK, frame: STEP, fw: 0.22, out: 0.04, arch: true, depth: 0.3, lit: 0 });
}

function forsberg(p, f, drop, ground) {
  const X0 = -13.4, X1 = 13.3, Z0 = -6.5, Z1 = 6.5, EAVE = 9.6, H = 7.3, RISE = 5.2, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [1, 2] }), mid = -0.4;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [0, EAVE + RISE], hips: [H, H], over: 0.6 });
  for (const x of [-5.6, 5.5]) stack(f, x, 0, 14, 16.7, 1.4, 1);
  const EYE = [0.95, 0.85, PIPE, TILE, { round: 0.4, trim: 0.22, bars: [1, 1] }];
  for (const x of [-4.4, 0, 4.4]) lucarne(f, R, LENGTH, mid + x, Z1 - 2.3, [0, 1], ...EYE); for (const x of [-6, -2, 1.2, 4.3, 7.4]) lucarne(f, R, LENGTH, x, Z0 + 2, [0, -1], ...EYE);
  for (const [s, x] of [[-1, X0], [1, X1]]) lucarne(f, end(EAVE, x, s, RISE / H), CROSS, -0.6, x - s * 2.4, [s, 0], ...EYE);
  // The court: five windows, the door in the middle, two wings with a half round light in the gable.
  win(M.S, [-5.2, -2.6, 0, 2.6, 5.2].map((t) => mid + t), 6.9, 1.15, 1.65); win(M.S, [-2.7, 2.7, 4.6].map((t) => mid + t), 3.2, 1.15, 1.8); door(f, M.S, mid, 1.3, 2.4);
  for (const [a, b, z] of [[-13.3, -5.9, 14.6], [5.2, 12.5, 14.8]]) {
    const W = rect(a, b, Z1, z), V = sides(a, b, Z1, z), c = (a + b) / 2, s = Math.sign(c); f.walls(W, footing(ground, W), 6.25, BRICK); roof(f, CROSS, { t0: Z1 - 0.1, t1: z, d0: a, d1: b, y0: 6.3, ridge: [c, 8.75], over: 0.5, verge: 0.3 });
    win(V.S, c, 6.75, 1.2, 0.85, { arch: true, bars: [1, 0] }); win(V.S, c, 2.9, 1.5, 1.8, { bars: [2, 2] }); for (const P of [V.E, V.W]) win(P, [8.7, 12], 2.9, 1.15, 1.7); if (s > 0) for (const t of [8.2, 10.4, 12.6]) { const y = (x) => 6.3 + (x - a) * (2.45 / (c - a)); f.quad(paint('#5f7c92', 'smooth'), [a + 1.2, y(a + 1.2) + 0.06, t - 0.45], [a + 1.2, y(a + 1.2) + 0.06, t + 0.45], [a + 2.2, y(a + 2.2) + 0.06, t + 0.45], [a + 2.2, y(a + 2.2) + 0.06, t - 0.45], [-0.6, 1, 0]); }
    plinth(f, ground, V.S, a, b, 0.4);
  }
  win(M.N, [-11, -7.8, -4.6, -1.4, 1.8, 5, 8.2, 11.2], 6.9, 1.15, 1.65); win(M.N, [-11, -7.8, -4.6, 1, 4, 7, 10.4], 3.2, 1.15, 1.8); win(M.N, [-11, -7.8, -4.6], 0.2, 1, 1.1); for (const P of [M.W, M.E]) win(P, [-4, 0.2, 4], 6.9, 1.15, 1.65), win(P, P === M.E ? [-4, 0.2, 4] : [1.2, 4.2], 3.2, 1.15, 1.8);
  bay(f, M.W, -5.3, -1.3, 1.25, 3, footing(ground, [[-13.4, -5.3], [-14.6, -3.3], [-13.4, -1.3]]), 5.6, [[3, 1.9]]);
  // Behind it the studio of glass on low walls.
  const L = rect(-1.1, 12.1, -12, Z0), K = sides(-1.1, 12.1, -12, Z0); f.walls(L, footing(ground, L), 2.1, DARKER); f.quad(POOL, [-1.25, 2.1, -12.15], [12.25, 2.1, -12.15], [12.25, 2.75, Z0], [-1.25, 2.75, Z0], [0, 1, -0.1]); f.band(L, 1.95, 2.12, 0.15, PIPE); win(K.N, range(6).map((i) => 0.3 + i * 2.1), -0.2, 1.8, 1.95, { bars: [1, 0], head: null }); for (const P of [K.E, K.W]) { win(P, [-10.6, -8.2], -0.1, 1.8, 1.8, { bars: [1, 0], head: null }); const x = P(0, 0)[0]; f.tri(DARKER, [x, 2.08, -12], [x, 2.08, Z0], [x, 2.74, Z0], P.n); }
  for (const [P, a, b] of [[M.S, -5.9, mid - 1.1], [M.S, mid + 1.1, 5.2], [M.W, Z0, -5.3], [M.W, -1.3, Z1], [M.E, Z0, Z1], [M.N, X0, -1.1]]) plinth(f, ground, P, a, b, 0.5);
  // The wall on the street, and its opening between two lamps.
  for (const [a, b] of [[-14.5, -4.6], [0.6, 10.5]]) gardenWall(f, ground, [a, 32], [b, 32], { ...RUBBLE, high: 1.1 });
  for (const x of [-4.4, 0.4]) { const y = ground(x, 32), r = rect(x - 0.35, x + 0.35, 31.65, 32.35); f.walls(r, y - 0.5, y + 1.4, GRANITE); f.walls(rect(x - 0.42, x + 0.42, 31.58, 32.42), y + 1.4, y + 1.52, STEP); lid(f, STEP, rect(x - 0.42, x + 0.42, 31.58, 32.42), y + 1.52); f.walls(rect(x - 0.03, x + 0.03, 31.97, 32.03), y + 1.5, y + 1.85, IRON); const l = rect(x - 0.13, x + 0.13, 31.87, 32.13); f.walls(l, y + 1.85, y + 2.15, LAMP); f.hip(x - 0.17, x + 0.17, 31.83, 32.17, y + 2.15, y + 2.3, IRON, { over: 0 }); }
}

const HALL = [[-8.9, -7.25], [-8.9, -11.2], [-4, -16.4], [11.1, -16.3], [12.2, -15.2], [12.2, -7.25]];
function solbu(p, f, drop, ground) {
  const X0 = -11.4, X1 = 2.6, X2 = 11.3, Z0 = -7.25, Z1 = 7.25, EAVE = 6.9, RX = -4.2, RY = 14.3, M = sides(X0, X2, Z0, Z1), ring = rect(X0, X2, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [1, 2] }), TOP = 11.4;
  f.walls(ring, footing(ground, ring), EAVE - 0.05, BRICK); field(f, M.W, BRICK, Z0, Z1, EAVE - 0.1, 8.15);
  const R = roof(f, CROSS, { t0: Z0, t1: Z1, d0: X0, d1: X1, y0: 8.2, y1: EAVE, ridge: [RX, RY], over: 0.4, tile: WARM }), Q = roof(f, LENGTH, { t0: X1, t1: X2, d0: Z0, d1: Z1, y0: EAVE, ridge: [0, TOP], over: 0.45, tile: WARM });
  const back = X1 - (TOP - EAVE) / R.k(0); for (const z of [Z0, Z1]) f.tri(WARM, [X1, EAVE, z], [back, TOP, 0], [X1, TOP, 0], [0, 1, Math.sign(z) * 0.6]); // up to the other roof
  for (const P of [M.S, M.N]) field(f, P, BRICK, X1 - 0.1, X1 + 0.5, 6.1, EAVE - 0.1, 0.015);
  for (const x of [4.6, 6.8, 9]) lucarne(f, Q, LENGTH, x, Z1 - 2.4, [0, 1], 1, 0.55, PIPE, WARM, { round: 0.42, sill: 0.12, trim: 0.2, bars: [1, 0] }); lucarne(f, Q, LENGTH, 4.4, Z0 + 3, [0, -1], 1.6, 1.3, GREEN, GREEN, { rise: 0.3 }); lucarne(f, R, CROSS, -1.4, X0 + 1.7, [-1, 0], 0.9, 0.8, PIPE, WARM);
  stack(f, 5.6, -0.4, 10.8, 14.2, 1.1, 0.9); stack(f, 1.7, -0.8, 9.5, 12.9, 0.8, 0.8);
  // The street: a band of glass and one window in the gable, large windows below.
  win(M.S, -6.9, 8.1, 2.7, 1.25, { bars: [5, 1] }); win(M.S, -2.1, 8.2, 0.9, 1.1); win(M.S, [-9.4, -6.6, -3.6, -0.6], 5.2, 1.15, 1.35); win(M.S, [-9.4, -6.6, -3.6, -0.6], 2.55, 1.25, 1.75); win(M.S, [4.6, 6.9, 9.4], 5.1, 1.1, 1.25); win(M.S, [6.9, 9.4], 2.5, 1.15, 1.7); door(f, M.S, 4.2, 1.2, 2.1);
  win(M.N, [-9, -6, -2.6, 0.6, 5, 8.6], 4.4, 1.15, 1.6); win(M.N, [-5.8, -2.6], 8.1, 1.15, 1.4); win(M.E, [-4.4, 0, 4.4], 4.6, 1.15, 1.6); win(M.E, [-4.4, 0, 4.4], 1.9, 1.15, 1.7); win(M.E, 0, 8, 1.1, 1.2); win(M.W, [1.4, 4.8], 5, 1.15, 1.6); win(M.W, [1.4, 4.8], 2, 1.15, 1.7);
  const B = rect(-13.7, X0, -5.2, -0.6), V = sides(-13.7, X0, -5.2, -0.6); f.walls(B, footing(ground, B), 7, BRICK); f.band(B, 6.85, 7.05, 0.12, GREEN); lid(f, GREEN, B, 7.03); win(V.W, -2.9, 4.6, 2.4, 1.7, { bars: [3, 2] }); win(V.W, -2.9, 1.5, 2.4, 1.8, { bars: [3, 2] }); for (const P of [V.S, V.N]) win(P, -12.6, 4.6, 1, 1.7), win(P, -12.6, 1.5, 1, 1.8);
  // The hall of 1956: panes from the floor up under a flat roof of dark sheet.
  const foot = footing(ground, HALL); f.walls(HALL, foot, 3.35, PIPE); f.band(HALL, 3.1, 3.4, 0.2, POOL); lid(f, POOL, HALL, 3.38);
  for (const i of range(5)) { const [a, b] = [HALL[i], HALL[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]], m = Math.max(1, Math.round(len / 2)); if (len > 1.2) for (const j of range(m)) { const t = (len * (j + 0.5)) / m, x = a[0] + u[0] * t, z = a[1] + u[1] * t; f.window(x, z, -n[0] * side(n, x, z), -n[1] * side(n, x, z), Math.max(ground(x, z) + 0.15, -0.9), len / m - 0.22, 2.85 - Math.max(ground(x, z) + 0.15, -0.9), { frame: WHITE, fw: 0.06, out: 0.02, bars: [0, 1], thick: 0.03 }); } }
  for (const [P, a, b] of [[M.S, X0, 3.2], [M.S, 5.2, X2], [M.E, Z0, Z1], [M.W, -0.6, Z1], [V.W, -5.2, -0.6]]) plinth(f, ground, P, a, b, 0.45);
  gardenWall(f, ground, [-10.5, 14.6], [9.5, 14.6], { ...RUBBLE, high: 0.75, gates: [[14.7, 1.6, 'iron']] });
}
/** Which way out of the hall is: 1 if `n` looks at its middle. */
const side = ([a, b], x, z) => (a * (1.6 - x) + b * (-11.8 - z) > 0 ? 1 : -1);

export default [
  { name: 'Ekmansgatan 3', at: [681.1, 1268.2], origin: [681.1, 1268.2], heading: -7.35, sea: 32, open: true, solids: [rect(-7.9, 7.9, -7.1, 7.1), rect(7.9, 11.9, -4.9, 4.9), rect(11.9, 13.5, -4.5, 4.5), [[-2.7, 7.1], [3.6, 7.1], [2.4, 9.1], [-1.5, 9.1]]], build: crone },
  { name: 'Viktor Rydbergsgatan 18', at: [702.2, 1297.9], origin: [702.2, 1297.9], heading: 23.9, sea: 38, open: true, solids: [rect(-7.3, 7.5, -8.25, 8.05), rect(-9.6, -7.3, 2.8, 8.05), rect(-5.6, 10.6, 14.15, 14.65), rect(-12.4, -9, 14.05, 14.75)], build: linto },
  { name: 'Viktor Rydbergsgatan 16', at: [662.9, 1300.3], covers: [[661.1, 1291.6], [662.8, 1316], [676.7, 1303.8]], origin: [662.9, 1300.3], heading: 41.7, sea: 36, open: true,
    solids: [rect(-13.4, 13.3, -6.5, 6.5), rect(-13.3, -5.9, 6.5, 14.6), rect(5.2, 12.5, 6.5, 14.8), rect(-1.1, 12.1, -12, -6.5), rect(-14.5, -13.4, -4.6, -2), rect(-14.5, -4.05, 31.7, 32.3), rect(0.05, 10.5, 31.7, 32.3)], build: forsberg },
  { name: 'Viktor Rydbergsgatan 14', at: [649.3, 1338.9], origin: [649.3, 1338.9], heading: 47.4, sea: 36, open: true, solids: [rect(-11.4, 11.3, -7.25, 7.25), rect(-13.7, -11.4, -5.2, -0.6), HALL, rect(-10.5, 3.4, 14.35, 14.85), rect(5, 9.5, 14.35, 14.85)], build: solbu },
];
