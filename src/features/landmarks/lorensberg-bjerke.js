// Three villas by Arvid Bjerke in Lorensbergs villastad, in dark red brick. Skyttegatan 1 (1916, with R O Swensson, for the shipowner Herbert Metcalfe): broad eaves, tall chimneys, a wide leaded window in its hall. Lyckans väg 2 (1914, for Bertil Wijk): a long steep
// roof with three heavy chimneys and a round room under half a cone. Lyckans väg 4 (1913, for Axel Carlander): steep gables, a band of windows under the eaves and five round-topped dormers over the street.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, eaves, bays and annexes from the base map, ridges, chimneys and dormers from the aerial photo of 2025.
// Guesses: the garden fronts of all three, the windows of the annexes, how steep the roofs are, where at no. 4 the stone arches of one photograph stand.
// Local frames: x along the street front to the east, z to the garden. y = 0 lies 36, 32 and 32 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, field, ledge, range, UP } from './boards.js';
import { bay, BRICK, CREAM, door, footing, gardenWall, GRANITE, GREEN, HEAD, IRON, lucarne, OAK, plinth, roof, SASH, sides, stack, STEP, terrace, TILE, WHITE, windows } from './lorensberg.js';

const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t], FELT = paint('#6d6a68', 'roofing'), BROWN = paint('#6b4a42', 'copper');
const LEAD = { bars: [3, 4], thick: 0.018 }, PLAIN = { bars: [1, 0], thick: 0.04 }; // leaded panes; the panes without bars of the two houses on Lyckans väg
const flat = (f, [x0, x1, z0, z1], foot, top, hex = BRICK, lid = FELT) => { const r = rect(x0, x1, z0, z1); f.walls(r, foot, top, hex); f.band(r, top - 0.22, top + 0.06, 0.12, CREAM); f.quad(lid, ...r.map(([x, z]) => [x, top + 0.06, z]), UP); };

function metcalfe(p, f, drop, ground) {
  const X0 = 3.9, XC = 22, X1 = 30.8, Z0 = -14.2, Z1 = 0.3, EAVE = 10.1, WZ = 14.3;
  const win = windows(f, ground), M = sides(X0, X1, Z0, Z1), V = sides(XC, 30.6, Z1, WZ), ring = rect(X0, X1, Z0, Z1);
  f.walls(ring, footing(ground, ring), EAVE, BRICK);
  roof(f, LENGTH, { t0: X0, t1: XC, d0: Z0, d1: Z1, y0: EAVE, ridge: [-6.95, 14.6], hips: [7, 0], over: 0.75, wall: null });
  for (const z of [Z0, Z1]) f.tri(TILE, [XC, EAVE, z], [XC, 14.6, -6.95], [26.4, 14.6, -6.95], [0, 1, Math.sign(z + 6.95) * 0.6]); // where it runs into the roof of the wing
  roof(f, CROSS, { t0: Z0, t1: Z1, d0: XC, d1: X1, y0: EAVE, ridge: [26.4, 14.6], over: 0.5 });
  const K = roof(f, CROSS, { t0: Z1 - 0.1, t1: WZ, d0: XC, d1: 30.6, y0: 6.7, y1: 6.4, ridge: [26.3, 10.9] });
  f.walls(rect(XC, 30.6, Z1, WZ), footing(ground, rect(XC, 30.6, Z1, WZ)), 6.4, BRICK); f.quad(BRICK, [XC, 6.3, Z1], [XC, 6.3, WZ], [XC, 6.75, WZ], [XC, 6.75, Z1], [-1, 0, 0]);
  for (const [P, a, b] of [[M.N, X0, X1], [M.S, X0, XC], [M.W, Z0, Z1], [M.E, Z0, Z1], [V.S, XC, 30.6], [V.W, Z1, WZ], [V.E, Z1, WZ]]) plinth(f, ground, P, a, b, 0.6);

  // Towards Skyttegatan: the hall behind its wide window, bedrooms over it, the gable of the eastern wing.
  for (const t of [11.2, 12.9, 14.6, 16.3]) win(M.N, t, 4, 1.45, 2.35, { ...LEAD, head: null }); field(f, M.N, HEAD, 10.3, 17.2, 6.43, 6.67, 0.014); ledge(f, M.N, STEP, 10.2, 17.3, 3.72, 3.88, 0.1);
  win(M.N, [6, 8.2, 11.2, 13.8, 16.4, 19.6], 7.65, 1.05, 1.5); win(M.N, [6.2, 19.6], 4.1, 1.05, 1.9); win(M.N, [7, 11.5, 15.8], 1.1, 0.95, 1);
  win(M.N, [24.4, 28.4], 7.5, 1.1, 1.55); win(M.N, [24.4, 28.4], 4.1, 1.15, 1.85); win(M.N, 26.4, 11.3, 0.95, 1.4, { arch: true }); win(M.N, [24.4, 28.4], 0.7, 1, 1.15); door(f, M.N, 20.4);
  win(M.E, [-12, -9, -6, -2.6], 7.65, 1.05, 1.5); win(M.E, [-12, -9, -6, -2.6], 4.1, 1.1, 1.8); win(M.E, [-12, -9, -2.6], 0.7, 1, 1.15);
  win(M.W, [-12.6, -9, -5.2, -1.6], 7.65, 1.05, 1.5); win(M.W, [-12.6, -1.6], 4.1, 1.05, 1.9);
  bay(f, M.W, -11, -6.7, 1, 3, ground(2, -9) - 0.5, 7, [[4.2, 2.1]], { sash: { ...SASH, ...LEAD } });
  // Towards the garden: a bay of two floors under copper beside the terrace doors.
  bay(f, M.S, 6.3, 10.5, 0.85, 3, ground(8, 1) - 0.5, 9.2, [[3.95, 2], [7.3, 1.5]]);
  win(M.S, [4.9, 12.7, 15.4, 18.1, 20.6], 7.65, 1.05, 1.5); win(M.S, 20.6, 4.1, 1.05, 1.8);
  for (const t of [12.7, 15.4, 18.1]) f.window(t, Z1, 0, 1, f.threshold(t, Z1, 0, 1, 1.4), 1.3, 2.85, { ...SASH, bars: [2, 4], arch: true });
  win(V.W, [2.8, 6, 9.2, 12.2], 4, 1.05, 1.7); win(V.S, [24.2, 28.4], 3.9, 1.1, 1.7); win(V.S, 26.3, 7.4, 1.05, 1.5, { arch: true }); win(V.S, [24.2, 28.4], 1.7, 0.9, 0.8); win(V.E, [2.8, 6, 9.2, 12.2], 3.7, 1.05, 1.6); win(V.E, [2.8, 6, 12.2], 0.4, 1, 1.4);
  for (const t of [4, 9.6]) lucarne(f, K, CROSS, t, 24, [-1, 0], 1.3, 1.2, CREAM, TILE);
  stack(f, 10.6, -6.6, 13, 18, 1.7, 1.1); stack(f, 14.4, -6.6, 13, 17.4, 1.3, 1); stack(f, 19.6, -9, 12.4, 18, 1.9, 1.2); stack(f, 29, -6, 11.6, 16.4, 1.1, 1.1);
  // The rubble wall on the street with an iron gate between tall pillars.
  gardenWall(f, ground, [-3, -18.6], [31, -18.6], { high: 1.05, thick: 0.5, hex: GRANITE, cap: STEP, gates: [[23.4, 2.6, 'iron']], step: 5 });
}

function wijk(p, f, drop, ground) {
  const X1 = 25, Z0 = -16, Z1 = -1.5, EAVE = 8.1, M = sides(0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, ...PLAIN }), ring = rect(0, X1, Z0, Z1);
  f.walls(ring, footing(ground, ring), EAVE, BRICK);
  const R = roof(f, LENGTH, { t0: 0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [-8.75, 15.6], hips: [5.6, 5.6], over: 0.6 });
  for (const t of [6.6, 10.4, 14.2, 18]) lucarne(f, R, LENGTH, t, -4.3, [0, 1], 1.25, 1.25, BROWN, TILE);
  for (const t of [5, 8.6, 12.2, 15.8, 19.4]) lucarne(f, R, LENGTH, t, -14.8, [0, -1], 1.2, 1.2, BROWN, TILE);
  const E = { y: (d) => EAVE + (X1 - d) * (7.5 / 5.6), k: () => 7.5 / 5.6 }, W = { y: (d) => EAVE + d * (7.5 / 5.6), k: () => 7.5 / 5.6 };
  for (const t of [-11.6, -8.4, -5.4]) lucarne(f, E, CROSS, t, X1 - 1, [1, 0], 1.2, 1.2, BROWN, TILE, { depth: 0.08, sill: 0.34 }); for (const t of [-11, -7]) lucarne(f, W, CROSS, t, 1, [-1, 0], 1.2, 1.2, BROWN, TILE, { depth: 0.08, sill: 0.34 });
  for (const x of [7.4, 13.2, 18.6]) stack(f, x, -8.75, 13.6, 18.4, 2, 1.2);
  win(M.N, [2, 4.6, 7.2, 12, 14.6, 17.2, 20.4, 23], 4.9, 1.05, 1.6); win(M.N, [2, 4.6, 14.6, 17.2, 20.4, 23], 1.5, 1.1, 1.7); win(M.N, 7.4, 1.4, 1.5, 1.9, LEAD); door(f, M.N, 10.4, 1.3, 2.4); win(M.N, 9.8, 4.4, 1.4, 2.4, { ...LEAD, arch: true });
  win(M.S, [1.8, 4.8, 7.8, 10.8, 14.2, 17.2, 20.2, 23.2], 4.9, 1.1, 1.6); win(M.S, [1.8, 23.2], 1, 1.2, 1.9); for (const t of [5, 8.4, 11.8, 15.2, 18.6]) f.window(t, Z1, 0, 1, 0.05, 1.3, 2.7, { ...SASH, ...PLAIN });
  win(M.E, [-14, -10.4, -6.8, -3.4], 5, 1.1, 1.5); win(M.W, [-14.9, -3], 4.95, 0.9, 1.5); win(M.W, -3, 1, 1, 1.8); win(M.N, [3.6, 21.6], -0.4, 0.9, 0.8);

  // The western wing with its round room.
  const WING = rect(-14.8, 0, -14, -5), N = sides(-14.8, 0, -14, -5), top = 4; f.walls(WING, footing(ground, WING), top, BRICK);
  roof(f, LENGTH, { t0: -14.8, t1: 0, d0: -14, d1: -5, y0: top, ridge: [-9.5, 8.4], hips: [4.2, 0.01], over: 0.45, wall: null });
  const C = [-7.4, -5.4], RAD = 5.3, at = (i, r = RAD) => { const a = Math.PI * (1 - i / 14); return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; }, low = footing(ground, range(15).map((i) => at(i)));
  for (const i of range(14)) {
    const [a, b, a2, b2] = [at(i), at(i + 1), at(i, RAD + 0.4), at(i + 1, RAD + 0.4)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(m[0] - C[0], m[1] - C[1]), n = [(m[0] - C[0]) / l, (m[1] - C[1]) / l];
    f.quad(BRICK, [a[0], low, a[1]], [b[0], low, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], [n[0], 0, n[1]]);
    f.tri(BROWN, [a2[0], top - 0.2, a2[1]], [b2[0], top - 0.2, b2[1]], [C[0], 8.1, -9.3], [n[0], 1, n[1]]); f.quad(CREAM, [a2[0], top - 0.36, a2[1]], [b2[0], top - 0.36, b2[1]], [b2[0], top - 0.18, b2[1]], [a2[0], top - 0.18, a2[1]], [n[0], 0, n[1]]); f.quad(CREAM, [a2[0], top - 0.36, a2[1]], [b2[0], top - 0.36, b2[1]], [b[0], top - 0.36, b[1]], [a[0], top - 0.36, a[1]], [0, -1, 0]);
    const P = board(m, [n[1], -n[0]], n); if (i > 1 && i < 12) { win(P, 0, 0.75, 0.88, 2.3, { bars: [1, 2], head: null }); if (i % 2) win(P, 0, -2.6, 0.75, 1.3, { head: null }); }
    ledge(f, P, STEP, -0.62, 0.62, 0.45, 0.6, 0.07);
  }
  win(N.N, [-12.6, -9.4, -6.2, -3], 0.9, 1.1, 1.8); win(N.W, [-11.6, -7.6], 0.9, 1.1, 1.8);

  // The flat annex of 1987 in the east, and the terrace.
  flat(f, [X1, 33.4, -11, -3.2], footing(ground, rect(X1, 33.4, -11, -3.2)), 4.7); flat(f, [X1, 29, -17, -11], footing(ground, rect(X1, 29, -17, -11)), 4.66);
  win(board([0, -3.2], [1, 0], [0, 1]), [27, 29.4, 31.8], 1.4, 1.5, 1.9); win(board([0, -3.2], [1, 0], [0, 1]), [27, 29.4, 31.8], -2.4, 1.5, 1.7); win(board([33.4, 0], [0, 1], [1, 0]), [-9.2, -5.2], 1.4, 1.5, 1.9); win(board([33.4, 0], [0, 1], [1, 0]), [-9.2, -5.2], -2.4, 1.5, 1.7); win(board([0, -17], [1, 0], [0, -1]), 27, 1.4, 1.3, 1.6);
  for (const [P, a, b] of [[M.N, 0, X1], [M.W, Z0, -14], [N.N, -14.8, 0], [N.W, -14, -5.5]]) plinth(f, ground, P, a, b, 0.6);
  terrace(f, ground, [[0.2, Z1], [0.2, 1], [24.8, 1], [24.8, Z1]], 0, { rail: IRON });
}

function carlander(p, f, drop, ground) {
  const X0 = 0.7, X1 = 23.2, Z0 = -1, Z1 = 13.4, EAVE = 7.1, M = sides(X0, X1, Z0, Z1), win = windows(f, ground, { ...SASH, ...PLAIN }), ring = rect(X0, X1, Z0, Z1);
  f.walls(ring, footing(ground, ring), EAVE, BRICK);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, y1: EAVE + 0.3, ridge: [6.1, 15], over: 0.7 });
  const hood = { round: 0.6, rise: 0.02, arch: true, bars: [2, 3], frame: WHITE, trim: 0.35, sill: 0.25 };
  for (const t of [4.8, 8.4, 11.9, 15.4, 18.9]) lucarne(f, R, LENGTH, t, 0.45, [0, -1], 1.35, 1.75, GREEN, GREEN, hood);
  for (const t of [5.4, 10.2, 14.8]) lucarne(f, R, LENGTH, t, 11.6, [0, 1], 1.2, 1.15, GREEN, GREEN, { rise: 0 });
  stack(f, 9.4, 6.3, 13.4, 17.6, 1.9, 1.2); stack(f, 18.6, 6.3, 13.4, 17.6, 1.9, 1.2);
  // The band of windows on the street, between posts of oak.
  field(f, M.N, HEAD, 3.6, 17.8, 4.42, 4.54, 0.014); for (const i of range(9)) win(M.N, 4.5 + i * 1.6, 4.65, 1.2, 1.4, { head: null }); for (const i of range(10)) ledge(f, M.N, OAK, 3.62 + i * 1.6, 3.78 + i * 1.6, 4.54, 6.1, 0.1); ledge(f, M.N, OAK, 3.5, 18.3, 6.05, 6.19, 0.14);
  win(M.N, [2.1, 19.2], 4.6, 0.9, 1.25); win(M.N, [2.4, 6, 9.6, 13.2, 16.8], 1.6, 1, 1.5, LEAD);
  // The porch in the corner: brick, one stone pillar and a broad flat roof.
  const y = f.threshold(21.6, Z0, 0, -1, 1.6); f.window(21.6, Z0, 0, -1, y + 0.45, 1.25, 2.3, { glass: OAK, frame: HEAD, fw: 0.14, out: 0.02, depth: 0.3 });
  const deck = rect(19.9, 23.4, -3.9, Z0), top = y + 3.35; f.walls(deck, y - 0.7, y + 0.42, GRANITE); f.quad(STEP, ...deck.map(([x, z]) => [x, y + 0.42, z]), UP); f.walls(rect(19.9, 20.4, -3.9, Z0), y + 0.4, top, BRICK); f.walls(rect(22.95, 23.35, -3.85, -3.45), y + 0.4, top, STEP); for (const i of range(2)) ledge(f, board([0, -3.9], [1, 0], [0, -1]), STEP, 20.6, 22.8, y - 0.4, y + 0.28 - i * 0.14, 0.35 + i * 0.35);
  const lid = rect(19.5, 23.8, -4.4, Z0); f.walls(lid, top, top + 0.3, OAK); f.quad(OAK, ...lid.map(([x, z]) => [x, top, z]), [0, -1, 0]); f.quad(GREEN, ...lid.map(([x, z]) => [x, top + 0.3, z]), UP);

  // The western gable: three small round windows, a row under them, the veranda with its five tall panes.
  win(M.W, [4.9, 6.1, 7.3], 10.6, 0.7, 1.15, { arch: true, bars: [1, 1] }); win(M.W, [1, 2.7, 4.4, 9, 10.7], 5.2, 0.95, 1.5); win(M.W, [1.2, 3.4, 5.6], 1.4, 1.05, 1.7);
  const VER = [-2.3, X0, 8.2, 12.7]; flat(f, VER, footing(ground, rect(...VER)), 4.75, BRICK, GREEN); const VW = board([-2.3, 0], [0, 1], [-1, 0]); win(VW, [8.75, 9.6, 10.45, 11.3, 12.15], 1.5, 0.62, 2.5, { head: null, bars: [0, 2] }); win(board([0, 12.7], [1, 0], [0, 1]), [-1.4, -0.2], 1.5, 0.8, 2.5, { head: null, bars: [0, 2] });
  win(M.E, [1.4, 4.2, 8], 5.2, 1.05, 1.5); win(M.E, 6.1, 10.4, 1, 1.4); win(M.E, 8, 1.4, 1.05, 1.7);
  win(M.S, [2.4, 5, 7.6, 10.2, 12.8, 14.8], 4.65, 1.1, 1.55); win(M.S, [3, 6, 9, 12, 14.4], 1.2, 1.25, 2.2); win(M.S, [3, 9], -1.4, 0.9, 0.8);

  // The wing towards the pond, over three arches of granite.
  const WING = rect(16, 23.5, Z1, 18.2), N = sides(16, 23.5, Z1, 18.2); f.walls(WING, footing(ground, WING), 5.9, BRICK); roof(f, CROSS, { t0: Z1, t1: 18.2, d0: 16, d1: 23.5, y0: 6, ridge: [19.75, 10.6] });
  const k = 4.6 / 3.75, reach = (10.6 - R.y(Z1)) / k; for (const s of [-1, 1]) f.tri(TILE, [19.75 + s * reach, R.y(Z1), Z1], [19.75, 10.6, Z1], [19.75, 10.6, Z1 - (10.6 - R.y(Z1)) / R.k(Z1)], [s * k, 1, 0]); // its ridge runs into the main roof
  win(N.S, [17.6, 19.75, 21.9], 1.3, 1.25, 2); win(N.S, [18.6, 20.9], 4.2, 1, 1.35); win(N.S, 19.75, 7, 0.9, 1.3); win(N.W, 15.8, 1.3, 1.2, 2); win(N.E, 15.8, 1.3, 1.2, 2); win(N.E, 15.8, 3.75, 1, 1.2);
  ledge(f, N.S, GRANITE, 16, 23.5, ground(20, 18.6) - 0.6, 0.6, 0.12); for (const t of [17.6, 19.75, 21.9]) { const g = Math.max(-2.6, ground(t, 18.6) + 0.1); f.window(t, 18.2, 0, 1, g, 1.5, -0.1 - g, { frame: STEP, fw: 0.22, out: 0.16, arch: true, depth: 0.6, proud: 0.12, ...(t < 18 ? { glass: OAK, bars: [2, 0] } : { bars: [2, 2], thick: 0.022, bar: WHITE }) }); } // a door where the ground is near, glass where it falls away
  // The low annex in the east, a tiled hip in front and a flat roof behind.
  const A = [25.8, 34.7, -3.5, 5], B = [25.8, 34.7, 5, 12]; const ra = rect(...A); f.walls(ra, footing(ground, ra), 4.2, BRICK); f.hip(...A, 4.2, 7.8, TILE, { over: 0.45 }); flat(f, B, footing(ground, rect(...B)), 4.1); flat(f, [X1, 25.8, 1, 6], footing(ground, rect(X1, 25.8, 1, 6)), 3.2);
  const AN = sides(25.8, 34.7, -3.5, 12); win(AN.N, [27.6, 30.2, 32.8], 1.4, 1.1, 1.7); win(AN.E, [-1.4, 1.8, 6.6, 9.8], 1.4, 1.1, 1.7); win(AN.E, [1.8, 6.6, 9.8], -2.2, 1.1, 1.5); win(AN.S, [27.6, 30.2, 32.8], 1.4, 1.3, 1.8); win(AN.S, [27.6, 30.2, 32.8], -2.4, 1.3, 1.8); win(AN.W, 9, 1.4, 1.1, 1.7);
  for (const [P, a, b] of [[M.N, X0, 19.9], [M.W, Z0, 8.2], [M.S, X0, 16], [AN.N, 25.8, 34.7], [AN.E, -3.5, 12]]) plinth(f, ground, P, a, b, 0.6);
}

export default [
  { name: 'Skyttegatan 1', at: [844.5, 1269], origin: [836, 1283], heading: 38.4, sea: 36, open: true,
    solids: [rect(3.9, 30.8, -14.2, 0.3), rect(22, 30.6, 0.3, 14.3), rect(2.9, 3.9, -11, -6.7), rect(6.3, 10.5, 0.3, 1.15), rect(-3, 31, -18.85, -18.35)], build: metcalfe },
  { name: 'Lyckans väg 2', at: [901, 1322.8], covers: [[885.1, 1335.2], [887.4, 1339]], origin: [896.7, 1336.2], heading: 43.5, sea: 32, open: true,
    solids: [rect(0, 25, -16, -1.5), rect(0.2, 24.8, -1.5, 1), rect(-14.8, 0, -14, -5), [[-12.7, -5], [-11.9, -2.6], [-9.7, -0.6], [-7.4, -0.1], [-5.1, -0.6], [-2.9, -2.6], [-2.1, -5]], rect(25, 33.4, -11, -3.2), rect(25, 29, -17, -11)], build: wijk },
  { name: 'Carlanderska villan', at: [866.8, 1365.2], origin: [853.1, 1376.6], heading: 58.9, sea: 32, open: true,
    solids: [rect(0.7, 23.2, -1, 13.4), rect(19.9, 23.4, -3.9, -1), rect(-2.3, 0.7, 8.2, 12.7), rect(16, 23.5, 13.4, 18.2), rect(25.8, 34.7, -3.5, 12), rect(23.2, 25.8, 1, 6)], build: carlander },
];
