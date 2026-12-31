// Five villas on top of the hill in Lorensbergs villastad, between Viktor Rydbergsgatan and Högåsplatsen. Villa Smedmark (1916) and Högåsplatsen 3 (1918, his own home), both by Ernst Torulf: a brick gable with a broken roof, and a tall block under a hipped roof
// in two steps. Viktor Rydbergsgatan 22 (1917, K S Hansson): a steep tiled roof over a stone portal. Hvilla Medici (1917, Arvid Bjerke and R O Swensson): two floors on a foot of granite and a low wing round the yard. Villa Höglund (1931, Björner Hedlund): dark brick, green dormers.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, walls and eaves from the base map, ridges, chimneys and dormers from the aerial photo of 2025.
// Guesses: every side the photographs do not show, how steep the roofs are, the doors except those of no. 22 and Hvilla Medici.
// Local frames: x to the north-east, z to the south-east (no. 22: x away from its street to the north, z along it to the east). y = 0 lies 34, 38, 41, 40 and 40 m over the sea.
import { rect } from './facade.js';
import { board, DOWN, ledge, range, UP } from './boards.js';
import { bay, BRICK, CREAM, DARKER, door, footing, gardenWall, GRANITE, GREEN, HEAD, IRON, lucarne, PIPE, plinth, roof, SASH, sides, stack, STEP, terrace, TILE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t];

const FLUSH = { depth: 0.07, sill: 0.4 }; // dormers of a roof so steep that a deep window would lie behind its tiles

/** The steep lower part of a broken roof over a rectangle, `ix` and `iz` = how far it leans in from the sides and from the fronts (0 = upright, a gable), from `y0` up to `y1`, with a low wall of `rise` on it. Returns the rectangle for the upper roof. */
function skirt(f, [x0, x1, z0, z1], y0, y1, ix, iz, { over = 0.5, rise = 0.4, hex = BRICK } = {}) {
  const kx = ix ? (y1 - y0) / ix : 0, kz = (y1 - y0) / iz, ex = ix ? over : 0.18, low = y0 - over * kz, a = rect(x0 - ex, x1 + ex, z0 - over, z1 + over), b = rect(x0 + ix - (ix ? 0 : ex), x1 - ix + (ix ? 0 : ex), z0 + iz, z1 - iz), inner = [x0 + ix, x1 - ix, z0 + iz, z1 - iz];
  const n = [[0, -1], [1, 0], [0, 1], [-1, 0]], w = rect(x0, x1, z0, z1);
  for (const i of range(4)) {
    const j = (i + 1) % 4, at = (v, y) => [v[0], y, v[1]];
    if (i % 2 && !ix) { f.quad(hex, at(w[i], y0 - 1.2), at(w[j], y0 - 1.2), at(w[j], y0), at(w[i], y0), [n[i][0], 0, 0]); const g = i === 1 ? x1 : x0; f.quad(hex, [g, y0, z0], [g, y0, z1], [g, y1, z1 - iz], [g, y1, z0 + iz], [n[i][0], 0, 0]); continue; }
    f.quad(TILE, at(a[i], low), at(a[j], low), at(b[j], y1), at(b[i], y1), [n[i][0] * kx, 1, n[i][1] * kz]);
    if (!ix) for (const x of [x0, x1]) f.tri(CREAM, [x, low - 0.13, a[i][1]], [x, low - 0.13, w[i][1]], [x, y0, w[i][1]], [x - (x0 + x1) / 2, 0, 0]); // the end of the eaves
    f.quad(PIPE, at(a[i], low - 0.13), at(a[j], low - 0.13), at(a[j], low + 0.02), at(a[i], low + 0.02), [n[i][0], 0, n[i][1]]); f.quad(CREAM, at(a[i], low - 0.13), at(a[j], low - 0.13), at(w[j], low - 0.13), at(w[i], low - 0.13), [0, -1, 0]);
    if (!ix) for (const s of [0, 1]) { const [u, v] = s ? [a[j], b[j]] : [a[i], b[i]]; f.quad(TILE, [u[0], low - 0.13, u[1]], [v[0], y1 - 0.14, v[1]], [v[0], y1, v[1]], [u[0], low, u[1]], [Math.sign(u[0] - (x0 + x1) / 2), 0, 0]); const g = u[0] < (x0 + x1) / 2 ? x0 : x1; f.quad(HEAD, [u[0], low - 0.13, u[1]], [v[0], y1 - 0.14, v[1]], [g, y1 - 0.14, v[1]], [g, low - 0.13, u[1]], DOWN); }
  }
  f.walls(rect(...inner), y1 - 0.05, y1 + rise, hex);
  return inner;
}

function smedmark(p, f, drop, ground) {
  const X0 = -9.4, X1 = 10.4, Z0 = -6.5, Z1 = 5.6, EAVE = 6, KNEE = 11, M = sides(X0, X1, Z0, Z1), win = windows(f, ground), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2;
  f.walls(ring, footing(ground, ring), EAVE, BRICK);
  const [, , k0, k1] = skirt(f, [X0, X1, Z0, Z1], EAVE, KNEE, 0, 2.35), R = { y: (d) => EAVE + (Z1 - d) * (5 / 2.35), k: () => 5 / 2.35 }, N = { y: (d) => EAVE + (d - Z0) * (5 / 2.35), k: () => 5 / 2.35 };
  roof(f, LENGTH, { t0: X0, t1: X1, d0: k0, d1: k1, y0: KNEE + 0.4, ridge: [mid, 14], over: 0.4 });
  // The gable over the street: an arched window at the top, a row of three with a balcony, two below.
  win(M.E, mid, 9.9, 1.3, 2.1, { arch: true }); win(M.E, [mid - 2.7, mid + 2.7], 6.1, 1.3, 1.7); f.window(X1, mid, 1, 0, 5.75, 1.2, 2.05, { ...SASH, bars: [2, 3] }); win(M.E, [mid - 2.3, mid + 2.3], 2.5, 1.25, 2.05); win(M.E, [mid - 2.3, mid + 2.3], -1, 1, 1);
  const B = [mid - 1, mid + 1]; ledge(f, M.E, STEP, B[0], B[1], 5.45, 5.65, 0.85); for (const [P, a, b, d] of [[M.E, B[0], B[1], 0.82], [board([0, B[0]], [1, 0], [0, -1]), X1, X1 + 0.82, 0], [board([0, B[1]], [1, 0], [0, 1]), X1, X1 + 0.82, 0]]) {
    ledge(f, P, IRON, a, b, 6.58, 6.63, d, d - 0.05); const k = Math.round((b - a) / 0.13); for (const i of range(k + 1)) { const t = a + ((b - a) * i) / k; ledge(f, P, IRON, t - 0.012, t + 0.012, 5.65, 6.58, d, d - 0.025); }
  }
  win(M.W, [mid - 2.7, mid + 2.7], 6.1, 1.2, 1.7); win(M.W, mid, 9.9, 1.2, 1.9, { arch: true }); win(M.W, [mid - 3, mid, mid + 3], 2.6, 1.15, 1.9);
  // Green dormers in the lower slope, the middle one broader; to the north one.
  for (const [t, w] of [[-3.7, 1.7], [0.7, 2.7], [5, 1.9]]) lucarne(f, R, LENGTH, t, 4.6, [0, 1], w, 1.7, GREEN, GREEN, { round: w > 2 ? 0.55 : 0.35, bars: [w > 2 ? 3 : 2, 2], ...FLUSH });
  lucarne(f, N, LENGTH, 0.5, -5.5, [0, -1], 2.2, 1.7, GREEN, GREEN, { round: 0.45, bars: [3, 2], ...FLUSH }); for (const t of [-5.4, 6.2]) lucarne(f, N, LENGTH, t, -5.5, [0, -1], 1.3, 1.5, GREEN, GREEN, FLUSH);
  stack(f, -4.3, mid, 13, 16.2, 1.2, 1.1); stack(f, 5.8, mid, 13, 16.2, 1.2, 1.1);
  win(M.S, [-7.4, -4.6, 3.6, 6.2, 8.6], 2.5, 1.15, 1.9); win(M.S, [6.2, 8.6], -0.6, 0.95, 0.95); win(M.N, [-7.6, -4.8, -1.8, 1.4, 4.4, 7.8], 2.5, 1.15, 1.9); win(M.N, [-4.8, 1.4, 4.4, 7.8], -0.7, 0.95, 1);
  door(f, M.S, 0.3, 1.2, 2.15);
  for (const [P, a, b] of [[M.S, X0, X1], [M.N, X0, X1], [M.E, Z0, Z1], [M.W, Z0, Z1]]) plinth(f, ground, P, a, b, 0.5);
}

function torulf(p, f, drop, ground) {
  const X0 = -5.4, X1 = 5.6, Z0 = -9, Z1 = 9.3, EAVE = 10.6, M = sides(X0, X1, Z0, Z1), win = windows(f, ground), ring = rect(X0, X1, Z0, Z1), low = footing(ground, ring);
  f.walls(ring, low, EAVE, BRICK);
  const [a, b, c, d] = skirt(f, [X0, X1, Z0, Z1], EAVE, EAVE + 1.35, 1.9, 1.9, { over: 0.85, rise: 0.6 });
  roof(f, CROSS, { t0: c, t1: d, d0: a, d1: b, y0: EAVE + 1.95, ridge: [(a + b) / 2, EAVE + 4.4], hips: [3.6, 3.6], over: 0.5 });
  for (const z of [-3.7, 4]) stack(f, 0.1, z, 13.8, 17, 1.5, 1.1);
  // A cellar floor of rough granite under a string of dressed stone, two floors of brick over it.
  for (const [P, s, e] of [[M.S, X0, X1], [M.N, X0, X1], [M.E, Z0, Z1], [M.W, Z0, Z1]]) { ledge(f, P, GRANITE, s, e, low, 3.7, 0.1); ledge(f, P, STEP, s, e, 3.7, 3.9, 0.16); }
  win(M.S, [-2.6, 2.9], 7.95, 1.2, 1.6); win(M.S, [-2.6, 2.9], 4.85, 1.2, 1.95); win(M.N, [-3, 0.1, 3.2], 7.95, 1.15, 1.6); win(M.N, [-3, 0.1, 3.2], 4.85, 1.15, 1.95);
  win(M.E, [-7, -4, -1, 2, 4.6, 7.3], 7.95, 1.15, 1.6); win(M.E, [-7, -4, -1, 2, 4.6, 7.3], 4.85, 1.15, 1.95); win(M.W, [-6.8, -3.6, 0.1, 3.8, 7], 7.95, 1.15, 1.6);
  for (const t of [-6.8, 7]) win(M.W, t, 4.85, 1.15, 1.95); for (const t of [-3.6, 0.1, 3.8]) f.window(X0, t, -1, 0, 4.3, 1.3, 2.6, { ...SASH, bars: [2, 4] });
  for (const t of [-6.4, -2.2, 2.4, 6.6]) if (ground(X1 + 0.4, t) < 1.6) f.window(X1 + 0.1, t, 1, 0, 1.9, 1, 1, { ...SASH, bars: [2, 1], arch: true });
  // The small arched door to the street, as deep as the cellar.
  const T = board([0, Z1 + 0.1], [1, 0], [0, 1]); door(f, T, 2.9, 1.1, 1.75);
  terrace(f, ground, [[X0, Z0 + 0.2], [-8.7, Z0 + 0.2], [-8.7, Z1 - 0.4], [X0, Z1 - 0.4]], 4.1, { rail: IRON });
  gardenWall(f, ground, [-12.4, 14], [11, 14], { high: 0.95, thick: 0.5, hex: GRANITE, cap: STEP, gates: [[14.6, 1.8, 'iron']], step: 5 });
}

function janson(p, f, drop, ground) {
  const X0 = -11.7, X1 = 7.9, Z0 = -11.4, Z1 = 1.1, EAVE = 7.9, M = sides(X0, X1, Z0, Z1), V = sides(-5.1, 3.9, Z1, 5.3), win = windows(f, ground), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2;
  f.walls(ring, footing(ground, ring), EAVE, BRICK); f.walls(rect(-5.1, 3.9, Z1, 5.3), footing(ground, rect(-5.1, 3.9, Z1, 5.3)), EAVE, BRICK);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 13.6], hips: [5.6, 5.6], over: 0.65 });
  roof(f, CROSS, { t0: mid, t1: 5.3, d0: -5.1, d1: 3.9, y0: EAVE, ridge: [-0.6, 12.2], over: 0.5 });
  for (const t of [-7, -3.4, 0.2, 3.8]) lucarne(f, R, LENGTH, t, -10.1, [0, -1], 1.2, 1.15, PIPE, TILE);
  // The front to Viktor Rydbergsgatan: a portal of pale stone under a round pediment, windows either side of it and three over them.
  win(M.W, [mid - 4.2, mid, mid + 4.2], 5.1, 1.2, 1.75); win(M.W, [mid - 4.2, mid + 4.2], 1.7, 1.25, 2.1); win(M.W, [mid - 4.2, mid + 4.2], -0.1, 0.9, 0.7);
  const y = door(f, M.W, mid, 1.5, 2.55), P = M.W; for (const s of [-1, 1]) { ledge(f, P, CREAM, mid + s * 1.3 - 0.22, mid + s * 1.3 + 0.22, y - 1.1, y + 2.75, 0.32); ledge(f, P, CREAM, mid + s * 1.3 - 0.3, mid + s * 1.3 + 0.3, y + 2.6, y + 2.78, 0.4); }
  ledge(f, P, CREAM, mid - 1.7, mid + 1.7, y + 2.78, y + 3.08, 0.42); const arc = (i, r, d) => P(mid + Math.cos((i / 12) * Math.PI) * 1.7 * r, y + 3.08 + Math.sin((i / 12) * Math.PI) * 0.8 * r, d);
  for (const i of range(12)) { f.quad(CREAM, arc(i, 0.82, 0.38), arc(i + 1, 0.82, 0.38), arc(i + 1, 1, 0.38), arc(i, 1, 0.38), P.n); f.tri(CREAM, arc(i, 0.84, 0.2), arc(i + 1, 0.84, 0.2), P(mid, y + 3.08, 0.2), P.n); const u = ((i + 0.5) / 12) * Math.PI; f.quad(CREAM, arc(i, 1, 0.38), arc(i + 1, 1, 0.38), arc(i + 1, 1, 0), arc(i, 1, 0), [P.u[0] * Math.cos(u), Math.sin(u), P.u[2] * Math.cos(u)]); }
  // The other sides; the bay at the back, and the garage under a terrace at the end.
  win(M.N, [-9.4, -6, -2.6, 0.8, 4.2], 5.1, 1.15, 1.75); win(M.N, [-9.4, -6, -2.6, 0.8, 4.2], 1.8, 1.15, 2); win(M.N, [0.8, 4.2], -1.4, 1, 1); win(M.S, [-9.8, -7], 5.2, 1.1, 1.7); win(M.S, [-9.8, -7, 6], 1.8, 1.1, 1.9);
  win(V.S, [-3.4, -0.6, 2.2], 5.2, 1.15, 1.7); for (const t of [-3.4, -0.6, 2.2]) f.window(t, 5.3, 0, 1, 1.78, 1.2, 2.5, { ...SASH, bars: [2, 4] }); win(V.S, -0.6, 9, 1.1, 1.4); win(V.E, 3.2, 5.2, 1.1, 1.7); win(V.E, 3.2, 1.8, 1.1, 1.9); win(V.W, 3.2, 5.2, 1.1, 1.7);
  bay(f, M.E, -10.4, -4.4, 1.6, 3, footing(ground, [[8, -10], [9.6, -7], [8, -4]]), 5.6, [[1.8, 2.1], [-1.4, 1.5]], { lid: TILE }); win(M.E, [-9.4, -7.4, -5.4, -1.6], 5.95, 1, 0.9); win(M.E, -1.6, 1.8, 1.1, 1.9); win(M.E, -1.6, -1.6, 1, 1.2);
  stack(f, -5, mid - 0.3, 12.4, 16.2, 1.6, 1.2); stack(f, 2.4, mid + 0.3, 12.4, 16, 1.3, 1.1);
  terrace(f, ground, [[-5, 5.3], [-5, 11.5], [-2.4, 12.4], [3.8, 11.4], [3.8, 5.3]], 1.65, { rail: IRON });
  for (const [Q, a, b] of [[M.W, Z0, Z1], [M.N, X0, X1], [M.S, X0, -5.1], [M.E, Z0, Z1], [V.E, Z1, 5.3], [V.W, Z1, 5.3]]) plinth(f, ground, Q, a, b, 0.55);
}

function medici(p, f, drop, ground) {
  const X0 = 2.2, X1 = 14.9, Z0 = -9, Z1 = 8.5, EAVE = 8.2, M = sides(X0, X1, Z0, Z1), win = windows(f, ground), ring = rect(X0, X1, Z0, Z1), mid = (X0 + X1) / 2;
  f.walls(ring, footing(ground, ring), EAVE, BRICK);
  const R = roof(f, CROSS, { t0: Z0, t1: Z1, d0: X0, d1: X1, y0: EAVE, ridge: [mid, 13], hips: [6.4, 6.4], over: 0.7 });
  for (const t of [-5.6, -1.6, 2.4]) lucarne(f, R, CROSS, t, 3.6, [-1, 0], 1, 0.9, PIPE, TILE), lucarne(f, R, CROSS, t, 13.5, [1, 0], 1, 0.9, PIPE, TILE);
  for (const [s, z] of [[1, 7.1], [-1, -7.6]]) lucarne(f, { y: (d) => EAVE + (s > 0 ? Z1 - d : d - Z0) * 0.75, k: () => 0.75 }, LENGTH, mid, z, [0, s], 1, 0.9, PIPE, TILE);
  stack(f, mid, -3, 11.8, 16.2, 1.9, 1.2); stack(f, mid, 2.6, 11.8, 16.2, 1.9, 1.2);
  // A foot of granite as high as the cellar, where the ground falls away.
  for (const [P, a, b] of [[M.S, X0, X1], [M.N, X0, X1], [M.E, Z0, Z1]]) { ledge(f, P, GRANITE, a, b, footing(ground, ring), 1.1, 0.12); ledge(f, P, STEP, a, b, 1.1, 1.25, 0.16); }
  plinth(f, ground, M.W, -0.9, Z1, 0.45);
  win(M.S, [4.4, 8.55, 12.7], 5.45, 1.15, 1.75); win(M.S, [4.4, 8.55, 12.7], 2.1, 1.15, 2.1); win(M.N, [4.4, 8.55, 12.7], 5.45, 1.15, 1.75); win(M.N, [4.4, 8.55, 12.7], 2.1, 1.15, 2.1);
  for (const [P, ts] of [[M.S, [4.4, 6.5, 10.6, 12.7]], [M.E, [-6, -2, 2, 6]]]) for (const t of ts) { const [x, , z] = P(t, 0, 0.12); if (ground(x + P.n[0], z + P.n[2]) < -0.35) f.window(x, z, P.n[0], P.n[2], -0.1, 1, 0.85, { ...SASH, bars: [3, 1] }); }
  win(M.E, [-7, -4.2, -1.4, 1.4, 4.2, 7], 5.45, 1.15, 1.75); win(M.E, [-7, -4.2, -1.4, 1.4, 4.2, 7], 2.1, 1.15, 2.1);
  // Towards the yard: the arched door under a narrow window with a small iron balcony.
  door(f, M.W, 2.6, 1.3, 2.35); win(M.W, 2.6, 5.1, 1, 2.1); ledge(f, M.W, IRON, 1.9, 3.3, 5.98, 6.03, 0.22, 0.17); for (const i of range(10)) ledge(f, M.W, IRON, 1.93 + i * 0.148, 1.955 + i * 0.148, 5.05, 5.98, 0.22, 0.2); ledge(f, M.W, STEP, 1.85, 3.35, 4.93, 5.05, 0.25);
  win(M.W, 6.3, 5.45, 1.15, 1.75); win(M.W, 6.3, 2.1, 1.15, 2.1); win(M.W, -0.6, 5.85, 1.1, 1.35);
  // The low wing: a saddle roof to the street, and at its end a lodge askew under a pyramid of tiles.
  const TOP = 4.9, W = sides(-8.6, X0, -8.8, -1.4), wing = rect(-8.6, X0, -8.8, -1.4), lodge = [[-9.3, -8.9], [-5.1, -4.4], [-6.6, 2.5], [-11.8, -0.3]];
  f.walls(wing, footing(ground, wing), TOP, BRICK); roof(f, LENGTH, { t0: -8.6, t1: X0, d0: -8.8, d1: -1.4, y0: TOP, ridge: [-5.1, 7.6], hips: [3.6, 0.01], over: 0.4, wall: null });
  f.walls(lodge, footing(ground, lodge), TOP, BRICK); const c = [-8.3, 8.4, -2.8], out = lodge.map(([x, z]) => { const v = [x - c[0], z - c[2]], l = Math.hypot(...v); return [x + (v[0] / l) * 0.6, z + (v[1] / l) * 0.6]; });
  for (const i of range(4)) { const a = out[i], b = out[(i + 1) % 4], a2 = lodge[i], b2 = lodge[(i + 1) % 4], n = [b[1] - a[1], a[0] - b[0]], s = Math.sign(n[0] * ((a[0] + b[0]) / 2 - c[0]) + n[1] * ((a[1] + b[1]) / 2 - c[2])) / Math.hypot(...n), e = TOP - 0.25; const N = [n[0] * s, 0, n[1] * s];
    f.tri(TILE, [a[0], e, a[1]], [b[0], e, b[1]], c, [N[0], 1.2, N[2]]); f.quad(PIPE, [a[0], e - 0.13, a[1]], [b[0], e - 0.13, b[1]], [b[0], e + 0.02, b[1]], [a[0], e + 0.02, a[1]], N); f.quad(CREAM, [a[0], e - 0.13, a[1]], [b[0], e - 0.13, b[1]], [b2[0], e - 0.13, b2[1]], [a2[0], e - 0.13, a2[1]], [0, -1, 0]);
    const L = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]), u = [(b2[0] - a2[0]) / L, (b2[1] - a2[1]) / L], P = board(a2, u, Math.sign(u[1] * N[0] - u[0] * N[2]) > 0 ? [u[1], -u[0]] : [-u[1], u[0]]); if (i > 1) win(P, L > 5.5 ? [L * 0.25, L * 0.5, L * 0.75] : [L * 0.3, L * 0.7], 2.3, 1, 1.6); plinth(f, ground, P, 0, L, 0.35); }
  win(W.N, [-6.4, -4, -1.6, 0.8], 2.3, 1.05, 1.6); win(W.S, [-3, -0.8, 1.2], 2.2, 1.05, 1.7); stack(f, -3.4, -5.4, 7, 9.6, 1, 0.8);
}

function hoglund(p, f, drop, ground) {
  const X0 = -11.4, X1 = 7.3, Z0 = -2.5, Z1 = 10, EAVE = 8.3, M = sides(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, bars: [2, 2] }), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2;
  f.walls(ring, footing(ground, ring), EAVE, DARKER);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 13.2], hips: [6.3, 6.3], over: 0.65 }), k = 4.9 / 6.3;
  for (const t of [-5.4, -2, 1.4]) lucarne(f, R, LENGTH, t, 8.2, [0, 1], 0.95, 1, GREEN, GREEN, { rise: 0.35 });
  lucarne(f, R, LENGTH, -2, -1, [0, -1], 2, 1.5, GREEN, GREEN, { rise: 0.5, bars: [3, 2] });
  lucarne(f, { y: (d) => EAVE + (d - X0) * k, k: () => k }, CROSS, mid, X0 + 1.7, [-1, 0], 0.95, 1, GREEN, GREEN, { rise: 0.35 }); lucarne(f, { y: (d) => EAVE + (X1 - d) * k, k: () => k }, CROSS, mid, X1 - 1.7, [1, 0], 0.95, 1, GREEN, GREEN, { rise: 0.35 });
  stack(f, -5, mid, 11.8, 15.2, 1.1, 0.9, DARKER); stack(f, 1, mid, 11.8, 15.2, 1.1, 0.9, DARKER);
  win(M.W, [mid - 3.4, mid, mid + 3.4], 5.5, 1.2, 1.6); bay(f, M.W, mid - 2.6, mid + 2.6, 0.9, 3, ground(-12, 4) - 0.5, 4.5, [[2.15, 1.65]], { wall: DARKER, sash: { ...SASH, bars: [2, 2] } }); win(M.W, [mid - 4.6, mid + 4.6], 2, 1.1, 1.8);
  win(M.S, [-9.3, -5.7, -2, 1.7, 5.3], 5.5, 1.2, 1.6); win(M.S, [-9.3, -5.7, 1.7, 5.3], 2, 1.25, 1.8); door(f, M.S, -2, 1.2, 2.2); win(M.E, [0, mid, 7.5], 5.5, 1.2, 1.6); win(M.E, [0, mid, 7.5], 2, 1.2, 1.8);
  win(M.N, [-9.4, -6.2, -2, 1.8, 5.2], 5.75, 1.15, 1.4); win(M.N, [-9.4, -6.2], 2, 1.15, 1.8);
  // The garden room in the north under a flat lid.
  const G = rect(-2.7, 6.9, -4.6, Z0), N = sides(-2.7, 6.9, -4.6, Z0); f.walls(G, footing(ground, G), 5.1, DARKER); f.band(G, 4.95, 5.2, 0.12, CREAM); f.quad(GREEN, ...G.map(([x, z]) => [x, 5.2, z]), UP); win(N.N, [-1.3, 0.8, 2.9, 5], 2, 1.4, 2.1, { head: null });
  for (const [P, a, b] of [[M.S, X0, X1], [M.W, Z0, Z1], [M.E, Z0, Z1], [M.N, X0, -2.7], [N.N, -2.7, 6.9]]) plinth(f, ground, P, a, b, 0.5);
  gardenWall(f, ground, [-17, 13.6], [9.5, 13.6], { high: 0.9, thick: 0.45, hex: GRANITE, cap: STEP, gates: [[15, 1.6, 'iron']], step: 5 }); gardenWall(f, ground, [-17, -3], [-17, 13.6], { high: 0.9, thick: 0.45, hex: GRANITE, cap: STEP, step: 5 });
}

export default [
  { name: 'Villa Smedmark', at: [789.7, 1275.7], origin: [789.7, 1275.7], heading: 38, sea: 34, open: true, solids: [rect(-9.4, 10.4, -6.5, 5.6)], build: smedmark },
  { name: 'Högåsplatsen 3', at: [811, 1294.5], origin: [811, 1294.5], heading: 37.6, sea: 38, open: true, solids: [rect(-5.4, 5.6, -9, 9.3), rect(-8.7, -5.4, -8.8, 8.9), rect(-12.4, 11, 13.75, 14.25)], build: torulf },
  { name: 'Viktor Rydbergsgatan 22', at: [773.5, 1299], origin: [773.5, 1299], heading: 72.3, sea: 41, open: true,
    solids: [rect(-11.7, 7.9, -11.4, 1.1), rect(-5.1, 3.9, 1.1, 5.3), [[-5, 5.3], [-5, 11.5], [-2.4, 12.4], [3.8, 11.4], [3.8, 5.3]], [[7.9, -10.4], [9.5, -9.2], [9.5, -5.6], [7.9, -4.4]]], build: janson },
  { name: 'Hvilla Medici', at: [814.9, 1340.1], origin: [808.2, 1345.6], heading: 38.5, sea: 40, open: true, solids: [rect(2.2, 14.9, -9, 8.5), rect(-8.6, 2.2, -8.8, -1.4), [[-9.3, -8.9], [-5.1, -4.4], [-6.6, 2.5], [-11.8, -0.3]]], build: medici },
  { name: 'Villa Höglund', at: [791, 1314.9], origin: [791, 1314.9], heading: 37.9, sea: 40, open: true, solids: [rect(-11.4, 7.3, -2.5, 10), rect(-2.7, 6.9, -4.6, -2.5), rect(-12.3, -11.4, 1.2, 6.3), rect(-17, 9.5, 13.35, 13.85), rect(-17.25, -16.75, -3, 13.6)], build: hoglund },
];
