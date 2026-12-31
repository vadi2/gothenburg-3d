// Two villas by Ernst Torulf in Lorensbergs villastad. Ågrenska villan, Högåsplatsen 2 (1916 to 1918, for the shipowner Fritz Sternhagen; the university's since the Ågrens gave it): dark brick under a pale cornice, a wing with a curved gable, a
// terrace over a winter garden. Högåsplatsen 4 (1915, for J C Lembke): the only one of dark wood, its steep tiled roof comes down to the ground floor on the street.
// After docs/reference/lorensbergs-villastad.md: photographs of the university and of the city's detailed plan, eaves from the base map, dormers and chimneys from the aerial photo of 2025.
// Guesses: the garden fronts of both and the east side, how steep the roofs are, the figure over Sternhagen's door (here a plain vase).
// Local frames: x along the street front, z to the garden in the south-east. y = 0 lies 39 m over the sea at no. 2 and 38 m at no. 4.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, DOWN, ledge, range, UP } from './boards.js';
import { climber } from './climber.js';
import { CREAM, DARKER, footing, gardenWall, GRANITE, GREEN, HEAD, IRON, lucarne, OAK, PIPE, plinth, roof, sides, stack, STEP, terrace, TILE, WHITE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], BROWN = paint('#6b4a42', 0), FRAME = paint('#4a3f36', 0), PLASTER = paint('#d3c7ab', 'ochre'), SHEET = paint('#7b7f83', 'roofing');

function agrenska(p, f, drop, ground) {
  const DARK = { frame: FRAME, fw: 0.08, out: 0.02, bars: [1, 2], thick: 0.025, lit: 0.4 }, win = windows(f, ground, DARK);
  const X1 = 25.2, Z0 = -12.6, MAIN = rect(0.2, X1, Z0, 0), W0 = 11.1, W1 = 18.4, WZ = -16.4, EAVE = 8.2;
  const M = sides(0.2, X1, Z0, 0), G = sides(W0, W1, WZ, Z0);
  f.walls(MAIN, footing(ground, MAIN), EAVE, DARKER); f.walls(rect(W0, W1, WZ, Z0), footing(ground, rect(W0, W1, WZ, Z0)), EAVE, DARKER);
  for (const [P, a, b] of [[M.N, 0.2, W0], [M.N, W1, X1], [M.S, 0.2, X1], [M.W, Z0, 0], [M.E, Z0, 0], [G.W, WZ, Z0], [G.E, WZ, Z0]]) { ledge(f, P, CREAM, a, b, 6.98, 7.48, 0.08); ledge(f, P, CREAM, a, b, 7.48, 7.61, 0.26); plinth(f, ground, P, a, b, 0.5); }
  const R = roof(f, LENGTH, { t0: 0.2, t1: X1, d0: Z0, d1: 0, y0: EAVE, ridge: [-6.3, 13.9], hips: [7.4, 7.4], over: 0.5 });
  const hood = { rise: 0.02, round: 0.55, arch: true, bars: [1, 1], frame: WHITE, lit: 0.3, sill: 0.3 };
  for (const t of [7.6, 13.2, 19.4]) lucarne(f, R, LENGTH, t, -2.6, [0, 1], 1.5, 1.2, BROWN, BROWN, hood);
  for (const t of [5.2, 8.8, 20.4]) lucarne(f, R, LENGTH, t, -10.9, [0, -1], 1.5, 1.2, BROWN, BROWN, hood);
  const WEST = { y: (d) => EAVE + (d - 0.2) * (5.7 / 7.4), k: () => 5.7 / 7.4 }, EAST = { y: (d) => EAVE + (X1 - d) * (5.7 / 7.4), k: () => 5.7 / 7.4 };
  lucarne(f, WEST, (t, y, d) => [d, y, t], -6.3, 2, [-1, 0], 1.5, 1.2, BROWN, GREEN, hood); lucarne(f, EAST, (t, y, d) => [d, y, t], -6.3, X1 - 1.8, [1, 0], 1.5, 1.2, BROWN, GREEN, hood);
  stack(f, 8.2, -6.6, 12.2, 16.2, 1.9, 1.3, DARKER); stack(f, 17.4, -6.6, 12.2, 16.2, 1.9, 1.3, DARKER); f.walls(rect(9.1, 16.5, -6.75, -5.85), 13.4, 14.35, BROWN); f.quad(BROWN, ...rect(9.1, 16.5, -6.75, -5.85).map(([x, z]) => [x, 14.35, z]), UP);
  curved(f, (W0 + W1) / 2, WZ, (W1 - W0) / 2, EAVE);

  // The street front with the wing and its stone doorway.
  win(M.N, 2.9, 4.95, 1.5, 1.75, { bars: [2, 2] }); win(M.N, 6.5, 5.05, 0.75, 1.5, { arch: true, bars: [1, 2] }); win(M.N, 9.5, 5, 0.95, 1.6);
  win(M.N, 2.9, 1.1, 1.5, 1.9, { bars: [2, 2] }); win(M.N, [6.5, 9.6], 1.6, 1, 1.2);
  win(M.N, [19.8, 23.2], 5, 1.05, 1.6); win(M.N, [19.8, 23.2], 1.1, 1.05, 1.8); win(M.N, 23.2, -2, 1, 1.2);
  win(G.W, -14.4, 5, 0.85, 1.2, { arch: true, bars: [1, 2] }); win(G.W, -14.4, 1.5, 0.8, 1, { bars: [1, 1] }); win(G.E, -14.4, 5, 0.9, 1.5);
  const c = (W0 + W1) / 2, y = f.threshold(c, WZ, 0, -1, 2);
  win(G.N, c, 4.6, 1.1, 2, { bars: [1, 3] }); win(G.N, [c - 2.3, c + 2.3], 1.5, 0.5, 1.1, { bars: [0, 1] });
  for (const s of [-1, 1]) f.quad(HEAD, G.N(c + s * 0.85, 6.85, 0.04), G.N(c, 7.2, 0.04), G.N(c, 7.42, 0.04), G.N(c + s * 0.95, 7.02, 0.04), G.N.n);
  f.window(c, WZ, 0, -1, y + 0.3, 1.25, 2.35, { glass: OAK, frame: HEAD, fw: 0.06, out: 0.02, depth: 0.35 });
  for (const i of range(2)) ledge(f, G.N, STEP, c - 1.2, c + 1.2, y - 0.4, y + 0.15 * (i + 1), 0.9 - i * 0.4);
  for (const s of [-1, 1]) { const [a, b] = [c + s * 0.72, c + s * 1.08].sort((m, n) => m - n); ledge(f, G.N, STEP, a, b, y + 0.3, y + 2.75, 0.22); ledge(f, G.N, STEP, a - 0.06, b + 0.06, y + 1.45, y + 1.6, 0.28); ledge(f, G.N, STEP, a - 0.06, b + 0.06, y + 2.5, y + 2.75, 0.3); }
  ledge(f, G.N, STEP, c - 1.25, c + 1.25, y + 2.75, y + 3.08, 0.34); ledge(f, G.N, STEP, c - 0.8, c + 0.8, y + 3.08, y + 3.28, 0.26);
  for (const [y0, w] of [[0, 0.16], [0.18, 0.3], [0.5, 0.36], [0.8, 0.22]]) ledge(f, G.N, STEP, c - w, c + w, y + 3.28 + y0, y + 3.28 + y0 + (y0 ? 0.3 : 0.18), 0.24);

  // The west side: a window, and a glass bay under green copper with a small iron balcony over it.
  win(M.W, -9.9, 4.95, 1.5, 1.75, { bars: [2, 2] }); win(M.W, -9.9, 1, 1.1, 2); win(M.W, -7, 1, 1.1, 2);
  const b0 = -4.6, b1 = -1.6, low = ground(-0.9, -3) - 0.3; ledge(f, M.W, GRANITE, b0, b1, low, 0.55, 0.9); ledge(f, M.W, BROWN, b0, b1, 0.55, 3.1, 0.86); ledge(f, M.W, GREEN, b0 - 0.2, b1 + 0.2, 3.1, 3.3, 1.1);
  for (const t of [-4.05, -3.1, -2.15]) f.window(0.2 - 0.86, t, -1, 0, 0.75, 0.75, 2.15, { ...DARK, fw: 0.04, depth: 0.08 });
  f.window(0.2, -3.1, -1, 0, 4.1, 1.15, 2.6, { ...DARK, bars: [1, 3] }); ledge(f, M.W, IRON, b0 + 0.4, b1 - 0.4, 3.95, 4.05, 0.75); for (const h of [4.2, 4.95]) ledge(f, M.W, IRON, b0 + 0.4, b1 - 0.4, h, h + 0.05, 0.75, 0.7);
  for (const i of range(16)) { const t = b0 + 0.45 + i * 0.14; ledge(f, M.W, IRON, t, t + 0.025, 4.05, 4.95, 0.74, 0.715); }

  // The eastern pavilion under a pointed roof.
  const E0 = X1 - 0.1, OCT = [[E0, -12.4], [29.2, -12.4], [31, -10.6], [31, -6.4], [29.2, -4.6], [E0, -4.6]]; f.walls(OCT, footing(ground, OCT), 5.1, DARKER); f.band(OCT, 4.6, 5.1, 0.1, CREAM);
  const tip = [27.7, 8.2, -8.5], lip = p.grow(OCT, 0.4); lip.forEach((a, i) => { const b = lip[(i + 1) % lip.length], n = [b[1] - a[1], a[0] - b[0]], s = Math.sign(n[0] * (a[0] - 27.7) + n[1] * (a[1] + 8.5)); f.tri(TILE, [a[0], 5.05, a[1]], [b[0], 5.05, b[1]], tip, [n[0] * s, 6, n[1] * s]); });
  f.quad(CREAM, ...[0, 1, 4, 5].map((i) => [lip[i][0], 5.04, lip[i][1]]), DOWN); f.quad(CREAM, ...[1, 2, 3, 4].map((i) => [lip[i][0], 5.04, lip[i][1]]), DOWN);
  const EE = board([31, 0], [0, 1], [1, 0]); for (const v of [1.6, -2.2]) { win(EE, [-9.6, -7.4], v, 1, 1.9); win(board([0, -4.6], [1, 0], [0, 1]), 27.2, v, 1, 1.9); win(board([0, -12.4], [1, 0], [0, -1]), 27.2, v, 1, 1.9); }
  win(M.E, -2.3, 5, 1.05, 1.6); win(M.E, -2.3, 1, 1.05, 1.9); win(M.E, [-2.3], -2.6, 1, 1.3);

  // The terrace over the winter garden, and the glass doors to it.
  win(M.S, [2.4, 6, 9.6, 13.2, 16.8, 20.4, 23.4], 4.95, 1.15, 1.7); win(M.S, [2.4, 23.4], 0.9, 1.15, 1.9); for (const t of [6, 9.6, 13.2, 16.8, 20.4]) f.window(t, 0, 0, 1, 0.05, 1.25, 2.85, { ...DARK, frame: WHITE, bars: [1, 4] });
  const bow = range(7).map((i) => { const a = Math.PI * (1 - i / 6); return [12.6 + Math.cos(a) * 5.4, 2.9 + Math.sin(a) * 1.5]; }), TERRACE = [[0.6, 0], [0.6, 2.9], ...bow, [24.6, 2.9], [24.6, 0]];
  terrace(f, ground, TERRACE, 0, { wall: PLASTER, floor: paint('#a9837a', 'paving'), rail: IRON, post: PLASTER });
  const arched = (x, z, nx, nz) => { if (ground(x + nx * 0.5, z + nz * 0.5) < -2.2) f.window(x, z, nx, nz, Math.max(-2.95, ground(x + nx * 0.5, z + nz * 0.5) + 0.25), 1.35, -0.55 - Math.max(-2.95, ground(x + nx * 0.5, z + nz * 0.5) + 0.25), { ...DARK, frame: PLASTER, fw: 0.14, arch: true, bars: [2, 2] }); };
  for (const x of [2.4, 5, 20.2, 22.8]) arched(x, 2.9, 0, 1);
  for (const i of range(6)) { const [a, b] = [bow[i], bow[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1.7) arched((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l); }
  // Creeper on the corner towards the square, as in the photographs.
  const greens = ['#38502a', '#3f5a2c', '#4b6a33', '#5c7a3f'].map((v) => paint(v, 0)), up = (tops) => (t, y1) => tops.some(([a, b, y0]) => t > a && t < b && y1 < y0 - 0.5 * Math.sin(t * 5));
  climber(f, (t, y1, d) => [t, y1, Z0 - d], [0, 0, -1], [0.3, 11, -0.2, 6], up([[0.2, 1.9, 4.6], [4, 5.7, 3.8], [7.2, 8.4, 5]]), greens, 3);
  climber(f, (t, y1, d) => [W0 - d, y1, t], [-1, 0, 0], [WZ + 0.1, Z0, -0.2, 6], up([[WZ, -15.1, 5.4], [-13.6, Z0, 3.6]]), greens, 5);

  // The granite wall with its pillars on the square.
  gardenWall(f, ground, [-3.6, -4], [-3.6, -17.6], { high: 0.75, thick: 0.5, hex: GRANITE, cap: STEP, step: 5 }); gardenWall(f, ground, [-3.6, -17.6], [22, -20.4], { high: 0.75, thick: 0.5, hex: GRANITE, cap: STEP, gates: [[18.4, 2.2, 'iron']], step: 5 });
}

/** The gable of the wing: a flat curve like a bell, in brick within a broad pale border under an edge of sheet, and the tiled roof behind it. */
function curved(f, c, z, half, eave) {
  const line = [[-1.1, -0.12], [-1.05, 0.35], [-0.96, 1.15], [-0.8, 2], [-0.58, 2.75], [-0.3, 3.3], [0, 3.55], [0.3, 3.3], [0.58, 2.75], [0.8, 2], [0.96, 1.15], [1.05, 0.35], [1.1, -0.12]].map(([u, v]) => [u * half, v]);
  const at = (i, d, k = 1, drop = 0) => [c + line[i][0] * k, eave + line[i][1] * k - drop, d], back = (i) => (eave + line[i][1] - 8.2) / 0.905 - 12.6 + 0.3, N = [0, 0, -1];
  for (const i of range(line.length - 1)) {
    const [a, b] = [line[i], line[i + 1]], up = [a[1] - b[1], b[0] - a[0], 0];
    f.tri(DARKER, [c, eave - 0.1, z - 0.005], at(i, z - 0.005, 0.86), at(i + 1, z - 0.005, 0.86), N);
    f.quad(CREAM, at(i, z - 0.08, 0.84), at(i + 1, z - 0.08, 0.84), at(i + 1, z - 0.08), at(i, z - 0.08), N); f.quad(CREAM, at(i, z - 0.08, 0.84), at(i + 1, z - 0.08, 0.84), at(i + 1, z, 0.84), at(i, z, 0.84), up.map((v) => -v));
    f.quad(CREAM, at(i, z - 0.3, 0.95), at(i + 1, z - 0.3, 0.95), at(i + 1, z - 0.3), at(i, z - 0.3), N); f.quad(CREAM, at(i, z - 0.3, 0.95), at(i + 1, z - 0.3, 0.95), at(i + 1, z - 0.08, 0.95), at(i, z - 0.08, 0.95), up.map((v) => -v));
    f.quad(SHEET, at(i, z - 0.34, 1.03), at(i + 1, z - 0.34, 1.03), at(i + 1, z + 0.25, 1.03), at(i, z + 0.25, 1.03), up); f.quad(SHEET, at(i, z - 0.34, 0.985), at(i + 1, z - 0.34, 0.985), at(i + 1, z - 0.34, 1.03), at(i, z - 0.34, 1.03), N);
    f.quad(TILE, at(i, z + 0.2), at(i + 1, z + 0.2), at(i + 1, Math.max(back(i + 1), -12.7)), at(i, Math.max(back(i), -12.7)), up);
  }
  for (const s of [-1, 1]) { const x = c + s * half; f.block(x - s * 0.35, z, 0, -1, 1.1, eave - 1.22, eave - 0.1, 0.3, CREAM); f.quad(PIPE, [x + s * 0.42, eave - 0.2, z], [x + s * 0.42, eave - 0.2, -13.1], [x + s * 0.42, eave - 0.05, -13.1], [x + s * 0.42, eave - 0.05, z], [s, 0, 0]); }
  f.window(c, z, 0, -1, eave + 0.75, 0.75, 1.25, { frame: CREAM, fw: 0.14, out: 0.06, bars: [1, 1], arch: 0.375, lit: 0.3 }); // the oval light
}

const WOOD = paint('#4a332a', 'wood'), STRIP = paint('#38261f', 0), TRIM = paint('#cfc8b8', 0);
function lembke(p, f, drop, ground) {
  const W = 18, Z = -13.3, MAIN = rect(0, W, Z, 0), M = sides(0, W, Z, 0), TOP = 7.1, LIP = 4.45, BACK = -11.9, G0 = 4.7, G1 = 13.1, C = 8.9;
  const win = windows(f, ground, { frame: TRIM, fw: 0.09, out: 0.04, bars: [2, 3], thick: 0.022, lit: 0.4 }), o = { head: null };
  f.walls(MAIN, footing(ground, MAIN), LIP, WOOD);
  const upper = rect(0, W, BACK, 0); f.walls(upper, LIP - 0.1, TOP, WOOD);
  // Upright boards: a strip over every joint. They stop where a window is.
  const strips = (P, a, b, y0, y1, holes) => { for (let t = a + 0.2; t < b - 0.1; t += 0.34) { let s = y0; for (const [h, w, y, k] of [...holes].filter(([h, w]) => Math.abs(h - t) < w / 2 + 0.16).sort((m, n) => m[2] - n[2])) { if (y - 0.12 > s) ledge(f, P, STRIP, t - 0.03, t + 0.03, s, y - 0.12, 0.03); s = y + k + 0.12; } if (y1 > s) ledge(f, P, STRIP, t - 0.03, t + 0.03, s, y1, 0.03); } };
  const wall = (P, a, b, y0, y1, holes) => { for (const [t, w, y, h, x] of holes) win(P, t, y, w, h, { ...o, ...x }); strips(P, a, b, y0, y1, holes); };
  const floor = 2.1;
  wall(M.N, 0, W, floor, LIP - 0.1, [[2.6, 2.1, 2.55, 1.45, { bars: [4, 3] }], [6.1, 0.95, 2.45, 1.7, { arch: true }], [11.6, 0.95, 2.45, 1.7, { arch: true }], [15.4, 1.2, 2.55, 1.45], [8.9, 1.6, 2, 2.3, { glass: OAK, bars: [0, 0], frame: STRIP }]].filter(([t]) => t !== 8.9));
  const y = f.threshold(C, Z, 0, -1, 2); f.window(C, Z, 0, -1, y + 0.15, 1.2, 2.15, { glass: OAK, frame: STRIP, fw: 0.1, out: 0.06, depth: 0.3 });
  for (const s of [-1, 1]) { ledge(f, M.N, WOOD, C + s * 1.35 - 0.16, C + s * 1.35 + 0.16, y - 0.4, LIP + 0.15, 0.95, 0.63); f.quad(WOOD, M.N(C + s * 1.35 - 0.16, y - 0.4, 0.63), M.N(C + s * 1.35 + 0.16, y - 0.4, 0.63), M.N(C + s * 1.35 + 0.16, LIP, 0.63), M.N(C + s * 1.35 - 0.16, LIP, 0.63), [0, 0, 1]); }
  ledge(f, M.N, STRIP, C - 1.6, C + 1.6, LIP + 0.05, LIP + 0.3, 1.05); for (const t of [C - 1.55, C + 1.5]) ledge(f, M.N, WOOD, t, t + 0.06, LIP + 0.3, LIP + 1.25, 1); ledge(f, M.N, WOOD, C - 1.55, C + 1.55, LIP + 0.38, LIP + 1.15, 1, 0.95); ledge(f, M.N, TRIM, C - 1.58, C + 1.58, LIP + 1.15, LIP + 1.23, 1.03, 0.92); f.quad(WOOD, M.N(C - 1.55, LIP + 0.3, 0.94), M.N(C + 1.55, LIP + 0.3, 0.94), M.N(C + 1.55, LIP + 1.15, 0.94), M.N(C - 1.55, LIP + 1.15, 0.94), [0, 0, 1]);
  const ends = [[-3, 1.2, 2.5, 1.5], [-7, 1.2, 2.5, 1.5], [-10.4, 1, 2.5, 1.5], [-3, 1.2, 4.9, 1.4], [-6.6, 1.2, 4.9, 1.4], [-9.8, 0.9, 4.9, 1.4]];
  for (const P of [M.W, M.E]) { wall(P, Z, 0, 1, LIP, ends.slice(0, 3)); wall(P, BACK, 0, LIP, TOP - 0.1, ends.slice(3)); }
  wall(M.S, 0, W, 0.4, TOP - 0.1, [...[2.2, 5.4, 9, 12.6, 15.8].map((t) => [t, 1.3, 4.9, 1.45]), ...[2.2, 15.8].map((t) => [t, 1.5, 2.4, 1.6]), ...[6.6, 9, 11.4].map((t) => [t, 1.25, 1.55, 2.5, { bars: [2, 4], arch: true }])]);
  for (const P of [M.S, M.N]) plinth(f, ground, P, 0, W, 0.35); for (const P of [M.W, M.E]) plinth(f, ground, P, Z, 0, 0.35);

  // The upper roof, hipped, and under it on the street the steep lower one with its flared foot and pale boards at the ends.
  const R = roof(f, LENGTH, { t0: 0, t1: W, d0: BACK, d1: 0, y0: TOP, ridge: [-6.1, 12.3], hips: [5.6, 5.6], over: 0.5, tile: TILE });
  const curve = [[Z - 0.55, LIP - 0.1], [Z + 0.05, LIP + 0.45], [Z + 0.6, LIP + 1.3], [Z + 1.05, LIP + 2.2], [BACK - 0.38, TOP - 0.42]];
  for (const i of range(4)) {
    const [[z0, y0], [z1, y1]] = [curve[i], curve[i + 1]], n = [0, z1 - z0, -(y1 - y0)];
    for (const [a, b] of [[-0.35, G0], [G1, W + 0.35]]) f.quad(TILE, [a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], n);
    for (const [x, s] of [[-0.36, -1], [W + 0.36, 1]]) { f.quad(TRIM, [x, y0 - 0.3, z0 + 0.1], [x, y1 - 0.3, z1 + 0.16], [x, y1, z1], [x, y0, z0], [s, 0, 0]); f.quad(WOOD, [x - s * 0.36, y0 - 0.1, z0 + 0.3], [x - s * 0.36, y1, z1], [x - s * 0.36, y1, BACK + 0.3], [x - s * 0.36, y0 - 0.1, BACK + 0.3], [s, 0, 0]); f.quad(TRIM, [x, y0 - 0.3, z0 + 0.1], [x, y1 - 0.3, z1 + 0.16], [x - s * 0.36, y1 - 0.3, z1 + 0.16], [x - s * 0.36, y0 - 0.3, z0 + 0.1], DOWN); }
  }
  for (const [a, b] of [[-0.35, G0], [G1, W + 0.35]]) { f.quad(PIPE, [a, LIP - 0.24, Z - 0.55], [b, LIP - 0.24, Z - 0.55], [b, LIP - 0.08, Z - 0.55], [a, LIP - 0.08, Z - 0.55], [0, 0, -1]); f.quad(TRIM, [a, LIP - 0.24, Z - 0.55], [b, LIP - 0.24, Z - 0.55], [b, LIP - 0.24, Z], [a, LIP - 0.24, Z], DOWN); }

  // The broad gable over the entrance.
  const APEX = 11.4, ya = 6.6; for (const [x, s] of [[G0, -1], [G1, 1]]) f.quad(WOOD, [x, LIP - 0.1, Z], [x, LIP - 0.1, BACK + 0.3], [x, ya, BACK + 0.3], [x, ya, Z], [s, 0, 0]), f.quad(TRIM, [x, LIP - 0.24, Z - 0.55], [x, LIP - 0.1, Z - 0.55], [x, LIP + 0.45, Z + 0.05], [x, LIP - 0.24, Z + 0.05], [-s, 0, 0]);
  f.quad(WOOD, M.N(G0, LIP - 0.1), M.N(G1, LIP - 0.1), M.N(G1, ya), M.N(G0, ya), M.N.n); f.tri(WOOD, M.N(G0, ya), M.N(G1, ya), M.N(C, APEX - 0.05), M.N.n);
  wall(M.N, G0, G1, LIP + 0.1, ya, [[6.6, 1.15, 4.95, 1.55], [8.9, 1.15, 4.8, 1.75], [11.2, 1.15, 4.95, 1.55]]); win(M.N, C, 8.3, 0.85, 1.35, { ...o, arch: true, bars: [1, 2] });
  const k = (APEX - ya) / (G1 - C), behind = BACK + (APEX - TOP) / R.k(BACK + 1);
  for (const s of [-1, 1]) {
    const e = C + s * (G1 - C + 0.4), v = ya - 0.4 * k; f.quad(TILE, [e, v, Z - 0.45], [C, APEX, Z - 0.45], [C, APEX, behind], [e, v, BACK + 0.2], [s * k, 1, 0]);
    f.quad(TRIM, [e, v - 0.22, Z - 0.45], [C, APEX - 0.24, Z - 0.45], [C, APEX, Z - 0.45], [e, v, Z - 0.45], [0, 0, -1]); f.quad(STRIP, [e, v - 0.2, Z - 0.44], [C, APEX - 0.22, Z - 0.44], [C, APEX - 0.22, Z], [e, v - 0.2, Z], DOWN);
    f.quad(STRIP, [C + s * (G1 - C), v - 0.02, Z], [e, v - 0.02, Z], [e, v - 0.02, BACK + 0.2], [C + s * (G1 - C), v - 0.02, BACK + 0.2], DOWN);
    f.quad(PIPE, [e, v - 0.14, Z - 0.45], [e, v - 0.14, BACK], [e, v + 0.02, BACK], [e, v + 0.02, Z - 0.45], [s, 0, 0]);
  }
  for (const t of [8, 10, 12]) lucarne(f, R, LENGTH, t, -3.4, [0, 1], 1, 0.9, TRIM, GREEN, { trim: 0.2 });
  stack(f, 6.2, -6.6, 10.6, 14.6, 1.3, 1.3); stack(f, 12.4, -6.6, 10.6, 14.6, 1.3, 1.3);

  // The terrace to the garden, with a bowed flight of granite.
  const T = 1.35; terrace(f, ground, [[-0.6, 0], [-0.6, 2.3], [18.6, 2.3], [18.6, 0]], T, { floor: STEP });
  for (const i of range(STEPS)) { const y1 = T - 0.02 - i * 0.27, r = 3.3 + i * 0.36, ring = range(13).map((j) => { const a = Math.PI * (1 - j / 12); return [9 + Math.cos(a) * r, 2.3 + Math.sin(a) * (r - 2)]; }); for (const j of range(12)) { const [a, b] = [ring[j], ring[j + 1]]; f.quad(GRANITE, [a[0], y1 - 1.6, a[1]], [b[0], y1 - 1.6, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [(a[0] + b[0]) / 2 - 9, 0, (a[1] + b[1]) / 2 - 2.3]); f.tri(STEP, [9, y1, 2.3], [a[0], y1, a[1]], [b[0], y1, b[1]], UP); } }
  gardenWall(f, ground, [-1.5, -17.2], [19.5, -17.2], { high: 1.15, thick: 0.5, hex: GRANITE, cap: STEP, gates: [[10.4, 1.7, 'iron']], step: 5 });
}

const STEPS = 10, FLIGHT = range(9).map((i) => { const a = Math.PI * (1 - i / 8), r = 3.3 + (STEPS - 1) * 0.36; return [9 + Math.cos(a) * r, 2.3 + Math.sin(a) * (r - 2)]; }); // the steps of Högåsplatsen 4
const strip = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az), u = ((bz - az) / l) * 0.25, v = (-(bx - ax) / l) * 0.25; return [[ax + u, az + v], [bx + u, bz + v], [bx - u, bz - v], [ax - u, az - v]]; };
export default [
  { name: 'Ågrenska villan', at: [864.6, 1303.3], covers: [[874.6, 1292.7]], origin: [858.4, 1316.1], heading: 37.8, sea: 39, fine: true, open: true,
    solids: [rect(0.2, 25.2, -12.6, 0), rect(11.1, 18.4, -16.4, -12.6), rect(25.1, 31, -12.4, -4.6), rect(-0.7, 0.2, -4.6, -1.6), [[0.6, 0], [0.6, 2.9], [7.2, 2.9], [9.9, 4.2], [12.6, 4.4], [15.3, 4.2], [18, 2.9], [24.6, 2.9], [24.6, 0]], strip([-3.6, -4], [-3.6, -17.6]), strip([-3.6, -17.6], [22, -20.4])], build: agrenska },
  { name: 'Högåsplatsen 4', at: [837.1, 1325.4], origin: [834.1, 1336.1], heading: 37.6, sea: 38, open: true,
    solids: [rect(0, 18, -13.3, 0), rect(-0.6, 18.6, 0, 2.3), FLIGHT, strip([-1.5, -17.2], [19.5, -17.2])], build: lembke },
];
