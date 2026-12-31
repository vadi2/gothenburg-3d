// Three villas on the northern side of the hill in Lorensbergs villastad. Bengt Lidnersgatan 5 (1915, O Westerberg for O E Mellgren): dark boards over a white ground floor under a long saddle roof. Ekmansgatan 7 (1918, Karl Samuelsson for Johan Ekman, consul): red plaster,
// a tall gable with a loggia of windows between pale columns under a mansard full of dormers. Viktor Rydbergsgatan 20 (1921, Arvid Bjerke for Henning Beyer, captain): a plain high block of brick on the edge of the hill.
// After docs/reference/lorensbergs-villastad.md: photographs of the city's detailed plan, walls and eaves from the base map, ridges, chimneys and dormers from the aerial photo of 2025; the colours of no. 7 and 20 from photographs of the house between them.
// Guesses: the sides the photographs do not show, how steep the roofs are, most doors.
// Local frames: no. 5: x to the north-east, its street, z to the south-east; no. 7: x to the north, its street, z to the east; no. 20: x to the east, z to the south. y = 0 lies 32, 30 and 41 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { board, field, ledge } from './boards.js';
import { balcony, CROSS, door, FLUSH, footing, gardenWall, GRANITE, GREEN, HEAD, IRON, LENGTH, lucarne, PIPE, plinth, roof, SASH, sides, skirt, stack, STEP, terrace, WHITE, windows } from './lorensberg.js';

const NO = { head: null };

const BOARDS = paint('#4b372f', 'wood'), STRIP = paint('#3a2a25', 0), PLASTER = paint('#d9d5ca', 'ochre'), DUSK = paint('#6a5550', 'tile');
function mellgren(p, f, drop, ground) {
  const X0 = -5.45, X1 = 8.1, Z0 = -7.7, Z1 = 8.2, EAVE = 6.6, FLOOR = 2.75, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (X0 + X1) / 2, RIDGE = 12.1, win = windows(f, ground, { ...SASH, fw: 0.1, out: 0.04, bars: [2, 2] });
  f.walls(ring, footing(ground, ring), FLOOR, PLASTER); f.walls(ring, FLOOR, EAVE - 0.05, BOARDS); f.band(ring, FLOOR - 0.12, FLOOR + 0.06, 0.1, STRIP);
  const R = roof(f, CROSS, { t0: Z0, t1: Z1, d0: X0, d1: X1, y0: EAVE, ridge: [mid, RIDGE], over: 0.55, verge: 0.45, tile: DUSK, wall: BOARDS });
  // Upright boards: a strip over every joint, which stops at the windows. In the gables they end under the roof.
  const upper = (P, a, b, holes, top) => {
    for (const [t, y, w, h, o] of holes) win(P, t, y, w, h, { ...NO, ...o });
    for (let t = a + 0.18; t < b - 0.1; t += 0.36) { let s = FLOOR + 0.06; for (const [h, y, w, k] of holes.filter(([h, , w]) => Math.abs(h - t) < w / 2 + 0.16).sort((m, n) => m[1] - n[1])) { if (y - 0.12 > s) ledge(f, P, STRIP, t - 0.03, t + 0.03, s, y - 0.12, 0.03); s = y + k + 0.12; } if (top(t) > s + 0.1) ledge(f, P, STRIP, t - 0.03, t + 0.03, s, top(t), 0.03); }
  };
  const eave = () => EAVE - 0.35, gable = (t) => R.y(t) - 0.2;
  upper(M.E, Z0, Z1, [[-5.6, 3.95, 1.2, 1.5], [-2.7, 3, 1.2, 2.4, { bars: [2, 3] }], [1.2, 3.95, 1.2, 1.5], [5.3, 3.95, 1.2, 1.5]], eave); upper(M.W, Z0, -6.5, [], eave); upper(M.W, 0.3, Z1, [[2.4, 3.95, 1.1, 1.5], [5.8, 3.95, 1.1, 1.5]], eave);
  for (const P of [M.S, M.N]) upper(P, X0, X1, [[mid - 3.4, 3.95, 1.15, 1.5], [mid + 3.4, 3.95, 1.15, 1.5], [mid - 1.2, 7.6, 1, 1.4], [mid + 1.2, 7.6, 1, 1.4]], gable);
  balcony(f, M.E, -4.6, -0.8, 3, 1.2); for (const t of [-4.4, -1]) ledge(f, M.E, WHITE, t - 0.09, t + 0.09, ground(9.2, t) - 0.4, 2.82, 1.14, 0.96);
  win(M.E, [-5.9, 1.2, 5.3], 0.75, 1.25, 1.45, NO); win(M.E, 3.3, 1.1, 0.6, 0.6, NO); door(f, M.E, -2.7, 1.15, 1.9);
  for (const P of [M.S, M.N]) win(P, [mid - 3.4, mid, mid + 3.4], 0.75, 1.2, 1.45, NO); win(M.W, [2.4, 5.8], 0.75, 1.2, 1.45, NO);
  // The narrow bay at the back under a roof of its own.
  const B = rect(-6.35, X0, -6.4, 0.2), V = sides(-6.35, X0, -6.4, 0.2); f.walls(B, footing(ground, B), FLOOR, PLASTER); f.walls(B, FLOOR, EAVE, BOARDS); f.band(B, FLOOR - 0.12, FLOOR + 0.06, 0.1, STRIP); upper(V.W, -6.4, 0.2, [[-4.8, 3.95, 1.3, 1.5], [-1.4, 3.95, 1.3, 1.5]], eave); for (const P of [V.S, V.N]) upper(P, -6.35, X0, [], eave); win(V.W, [-4.8, -1.4], 0.75, 1.3, 1.45, NO);
  roof(f, LENGTH, { t0: -6.35, t1: mid, d0: -6.4, d1: 0.2, y0: EAVE, ridge: [-3.1, 9.7], over: 0.4, tile: DUSK, wall: BOARDS });
  lucarne(f, R, CROSS, 2.6, 6.6, [1, 0], 1.3, 1.2, WHITE, PIPE, { rise: 0.3 }); stack(f, mid, 4, 10.8, 13.7, 1, 0.8); stack(f, mid + 0.4, -4.2, 10.8, 13.7, 1, 0.8);
  for (const [P, a, b] of [[M.S, X0, X1], [M.N, X0, X1], [M.E, Z0, Z1], [M.W, 0.2, Z1], [V.W, -6.4, 0.2]]) plinth(f, ground, P, a, b, 0.4);
  gardenWall(f, ground, [12.4, -8.5], [12.4, 9], { high: 0.7, thick: 0.45, hex: GRANITE, cap: STEP, gates: [[5.8, 1.4, 'iron']], step: 5 });
}

const RED = paint('#8a4238', 'ochre'), PALE = paint('#cfc6b6', 0), LID = paint('#55454b', 0), ORANGE = paint('#b8683f', 'tile'), LEAF = { ...SASH, frame: paint('#8fb0a6', 0) };
function ekman(p, f, drop, ground) {
  const X0 = -9.8, X1 = 10, Z0 = -7.7, Z1 = 8.05, EAVE = 8.6, KNEE = 12.2, IN = 1.45, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, k = (KNEE - EAVE) / IN, win = windows(f, ground, LEAF);
  f.walls(ring, footing(ground, ring), EAVE - 0.05, RED);
  const [, , a, b] = skirt(f, [X0, X1, Z0, Z1], EAVE, KNEE, 0, IN, { over: 0.35, rise: 0.05, hex: RED, tile: ORANGE });
  roof(f, LENGTH, { t0: X0, t1: X1, d0: a, d1: b, y0: KNEE + 0.02, ridge: [mid, 15.6], over: 0.22, tile: ORANGE, wall: RED });
  const S = { y: (d) => EAVE + (Z1 - d) * k, k: () => k }, N = { y: (d) => EAVE + (d - Z0) * k, k: () => k };
  // The long sides: a row of tall windows over a low ground floor, and between the eaves and the knee of the roof one tall dormer under a round hood over nearly every window.
  const ts = [-7.6, -4.5, -1.4, 1.7, 4.8, 7.9];
  for (const [P, R, d, s] of [[M.S, S, Z1 - 0.32, 1], [M.N, N, Z0 + 0.32, -1]]) {
    win(P, ts, 4.35, 1.3, 2.1, NO); win(P, ts, 0.95, 1.1, 1.3, NO); for (const t of [-7, -3.4, 0.2, 3.8, 7.4]) lucarne(f, R, LENGTH, t, d, [0, s], 1.35, 1.85, LID, LID, { ...LEAF, round: 0.42, bars: [2, 3], ...FLUSH });
    ledge(f, P, PALE, X0, X1, 3.2, 3.4, 0.08); ledge(f, P, PALE, X0, X1, EAVE - 1.35, EAVE - 1.2, 0.08);
  }
  // The gable to the street: three tall windows between four pale columns under a heavy lintel, three small ones over them, an oval light in the pediment.
  const P = M.E; for (const t of [-1.75, 0, 1.75]) f.window(X1, mid + t, 1, 0, 3.95, 1.25, 4.05, { ...LEAF, bars: [2, 5], depth: 0.35 });
  for (const t of [-2.63, -0.88, 0.88, 2.63]) { ledge(f, P, PALE, mid + t - 0.2, mid + t + 0.2, 3.75, 8.05, 0.24); ledge(f, P, PALE, mid + t - 0.27, mid + t + 0.27, 7.85, 8.05, 0.31); ledge(f, P, PALE, mid + t - 0.27, mid + t + 0.27, 3.75, 3.92, 0.31); }
  ledge(f, P, PALE, mid - 3.05, mid + 3.05, 8.05, 8.7, 0.34); ledge(f, P, PALE, mid - 3.2, mid + 3.2, 8.7, 8.84, 0.46); ledge(f, P, PALE, Z0, Z1, 3.3, 3.52, 0.12); ledge(f, P, PALE, mid - 3.05, mid + 3.05, 3.52, 3.75, 0.34);
  win(P, [mid - 3.7, mid, mid + 3.7], 9.5, 1, 1.35, NO); ledge(f, P, PALE, Z0 + IN - 0.2, Z1 - IN + 0.2, KNEE - 0.12, KNEE + 0.06, 0.16); f.window(X1, mid, 1, 0, 13.05, 0.8, 1.2, { ...LEAF, bars: [1, 1], arch: true });
  win(P, [mid - 5.4, mid + 5.4], 4.35, 0.8, 1.5, NO); win(P, [mid - 5.4, mid - 2.9, mid + 2.9, mid + 5.4], 0.9, 1, 1.35, NO); door(f, P, mid, 1.3, 2.2);
  win(M.W, [mid - 5, mid - 1.7, mid + 1.7, mid + 5], 4.35, 1.25, 2.1, NO); win(M.W, [mid - 3.5, mid, mid + 3.5], 9.5, 1, 1.35, NO); f.window(X0, mid, -1, 0, 13.05, 0.8, 1.2, { ...LEAF, bars: [1, 1], arch: true });
  stack(f, 3.4, mid, 14.6, 17.2, 1.2, 0.8, RED); stack(f, -3.8, mid, 14.6, 17.2, 1.2, 0.8, RED);
  for (const [Q, s, e] of [[M.S, X0, X1], [M.N, X0, X1], [M.E, Z0, Z1], [M.W, Z0, Z1]]) plinth(f, ground, Q, s, e, 0.45);
}

const PLUM = paint('#7d625c', 'brick'), BROWN = { ...SASH, frame: paint('#5a4a40', 0) };
function beyer(p, f, drop, ground) {
  const X0 = -9.4, X1 = 9.35, Z0 = -7.45, Z1 = 7.05, EAVE = 10, DECK = 1.7, M = sides(X0, X1, Z0, Z1), ring = rect(X0, X1, Z0, Z1), mid = (Z0 + Z1) / 2, win = windows(f, ground, BROWN);
  f.walls(ring, footing(ground, ring), EAVE - 0.05, PLUM);
  const R = roof(f, LENGTH, { t0: X0, t1: X1, d0: Z0, d1: Z1, y0: EAVE, ridge: [mid, 15.8], hips: [6.7, 6.7], over: 0.55 });
  for (const [t, w, r] of [[-6, 1.3, 0.45], [0, 2.5, 0.8], [5.6, 1.3, 0.45]]) lucarne(f, R, LENGTH, t, 5.6, [0, 1], w, w > 2 ? 1.2 : 1.05, PIPE, PIPE, { round: r, bars: [w > 2 ? 3 : 2, 2], depth: 0.1 });
  lucarne(f, { y: (d) => EAVE + (d - X0) * 0.86, k: () => 0.86 }, CROSS, mid, X0 + 1.6, [-1, 0], 1.1, 1.05, PIPE, GREEN, { round: 0.35, depth: 0.1 }); stack(f, -2.7, mid, 14.4, 17.6, 1.2, 1); stack(f, 2.7, mid, 14.4, 17.6, 1.2, 1);
  // Three floors towards the garden, the lowest behind a terrace; the wall to the steps in the west has only a few windows, and a balcony.
  const five = [-7.2, -3.6, 0, 3.6, 7.2];
  win(M.S, five, 6.7, 1.2, 1.7); for (const t of five) f.window(t, Z1, 0, 1, DECK + 0.12, 1.35, 2.6, { ...BROWN, bars: [2, 4] });
  win(M.N, five, 6.7, 1.2, 1.7); win(M.N, five, 3.1, 1.2, 1.9); win(M.N, [-7.2, -3.6, 3.6, 7.2], -0.5, 1.1, 1.5); door(f, M.N, 0, 1.3, 2.4);
  for (const [P, ts] of [[M.W, [-4.7, mid, 4.3]], [M.E, [-5, mid, 4.6]]]) { win(P, ts, 7.6, 1, 1.1); win(P, [ts[0], ts[2]], 3.2, 1.1, 1.8); win(P, ts, -0.6, 1, 1.4); }
  f.window(X0, mid, -1, 0, 3.05, 1.3, 2.35, { ...BROWN, bars: [2, 3] }); balcony(f, M.W, mid - 2.6, mid + 2.6, 2.95, 1.3); win(M.E, mid, 3.2, 1.1, 1.8);
  terrace(f, ground, [[X0 + 0.4, Z1], [X0 + 0.4, 11.4], [X1 - 0.4, 11.4], [X1 - 0.4, Z1]], DECK, { wall: PLUM, rail: IRON });
  const T = board([0, 11.4], [1, 0], [0, 1]); win(T, [-6.6, -3.3, 3.3, 6.6], -0.9, 1.5, 1.7); door(f, T, 0, 1.3, 2.1); field(f, T, HEAD, X0 + 0.4, X1 - 0.4, DECK - 0.24, DECK - 0.04, 0.012);
  for (const [P, a, b] of [[M.N, X0, X1], [M.E, Z0, Z1], [M.W, Z0, Z1], [T, X0 + 0.4, X1 - 0.4]]) plinth(f, ground, P, a, b, 0.5);
}

export default [
  { name: 'Bengt Lidnersgatan 5', at: [773.4, 1252.6], origin: [773.4, 1252.6], heading: 36.3, sea: 32, open: true, solids: [rect(-5.45, 8.1, -7.7, 8.2), rect(-6.35, -5.45, -6.4, 0.2), rect(12.15, 12.65, -8.5, -3.4), rect(12.15, 12.65, -2, 9), rect(9.05, 9.25, -4.5, -4.3), rect(9.05, 9.25, -1.1, -0.9)], build: mellgren },
  { name: 'Ekmansgatan 7', at: [746.6, 1255.3], origin: [746.6, 1255.3], heading: 100.3, sea: 30, open: true, solids: [rect(-9.8, 10, -7.7, 8.05)], build: ekman },
  { name: 'Viktor Rydbergsgatan 20', at: [732.8, 1288.5], origin: [732.8, 1288.5], heading: 18.4, sea: 41, open: true, solids: [rect(-9.4, 9.35, -7.45, 7.05), rect(-9, 8.95, 7.05, 11.4)], build: beyer },
];
