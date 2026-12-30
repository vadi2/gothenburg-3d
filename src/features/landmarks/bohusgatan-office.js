// The office between Bohusgatan and Skånegatan and the car park south of it. The office is a triangle of brick with a second, lower wing round a yard to the south; it steps down
// from 34 to 14 m above the sea. Outlines and heights: the city's base map. Roofs (rows of solar panels, pale terraces with dark cell fields, the round house in the yard, the parked cars):
// its aerial photo of 2025. The front towards Bohusgatan, brick with bands of windows under a top floor of pale sheet, after a photograph from Skånegatan (docs/reference/skanegatan.md).
// Guesses: the other fronts are taken to be like that one, the ground floor, the height of the round house, and how the car park's open sides look.
// Local frame: metres east and south of (1000, 400). Heights are metres above the sea.
import { ShapeUtils, Vector2 } from 'three';
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { kerb } from './avenyn-parts.js';
import { board, field, ledge, range, UP } from './boards.js';
import { car } from './kville-car-park.js';

const BRICK = paint('#86716a', 'brick'), SHEET = paint('#b9c3c4', 0), SEAM = paint('#9aa6a8', 0), GLASS = paint('#8b9ea6', 'paneLit'), LOW_GLASS = paint('#4d5d63', 'paneLit'), FRAME = paint('#d3d6d4', 0), COPING = paint('#8d5f55', 0);
const FELT = paint('#5f686e', 0), CREAM = paint('#d8d3c4', 'paving'), CELLS = paint('#232a36', 0), WHITE = paint('#e4e5e2', 0), IRON = paint('#2b2e30', 0), STEEL = paint('#7e8588', 0), GREEN = paint('#6b7450', 0), PALE = paint('#a9aaa6', 0);
const CONCRETE = paint('#bdb9ae', 'concrete'), DECK = paint('#b0a590', 'paving'), VOID = paint('#2f3233', 0), LINE = paint('#dcd9d0', 0);
const SEA = 5, Y = (s) => s - SEA, LOW = 3, O = [1000, 400], at = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const FLOOR = 3.35, TOPMOST = 30.25; // TOPMOST: where the pale top floor begins

/** The house as pieces with a flat roof each: outline, clockwise on the map, height and roof. Neighbours share their corners. */
const PIECES = [
  { top: 33.6, roof: FELT, ring: at([[968.4, 366.8], [997.3, 362.6], [996.1, 357], [1025, 352.7], [1023.8, 347.2], [1053.3, 342.8], [1054, 347.7], [1055.4, 361], [979.5, 372.4], [979.9, 376.3], [973.6, 377.2], [972.8, 371.1], [969.1, 371.6]]) },
  { top: 27.2, roof: FELT, ring: at([[979.5, 372.4], [1055.4, 361], [1057, 362], [1060.3, 391], [1052.8, 405.9], [1049, 411.5], [984.9, 385.1], [979.4, 382.8], [978.9, 378.9], [980.8, 378.6], [979.9, 376.3]]), hole: at([[1005.3, 372.7], [1000.7, 384.1], [1042.5, 401.1], [1047.3, 389.3], [1044.1, 367.1]]) },
  { top: 23.64, roof: CREAM, ring: at([[984.9, 385.1], [1049, 411.5], [1050.5, 416], [1044, 413.5], [989.2, 392.1], [983, 389.6]]) },
  { top: 23.61, roof: CREAM, ring: at([[1054, 347.7], [1059.5, 348], [1065.8, 391.4], [1059.5, 406.9], [1052.8, 405.9], [1060.3, 391], [1057, 362], [1055.4, 361]]) },
  { top: 20.87, roof: FELT, ring: at([[1052.8, 405.9], [1059.5, 406.9], [1056.6, 411.9], [1049, 411.5]]) },
  { top: 17.5, roof: FELT, ring: at([[1049, 411.5], [1056.6, 411.9], [1054.3, 417.3], [1047.5, 422.7], [1046, 420], [1022, 437.8], [1004.5, 414.5], [1008.5, 412.5], [1023, 431.5], [1044, 413.5], [1050.5, 416]]) },
  { top: 14, roof: CREAM, ring: at([[984.4, 398.5], [986.5, 393.4], [988.4, 394.1], [991.5, 395.3], [1004.5, 414.5], [1022, 437.8], [1046, 420], [1047.5, 422.7], [1044.6, 424.9], [1045.1, 425.5], [1020.6, 444.8]]) },
  { top: 9.26, roof: GREEN, ring: at([[1020.4, 370.5], [1044.1, 367.1], [1047.3, 389.3], [1042.5, 401.1], [1039, 399.5], [1043.3, 388.8], [1043, 386.8], [1038.3, 386.7], [1035.2, 386.1], [1031.6, 384.5], [1029.9, 383.6], [1028, 386.2], [1025, 383.6], [1022.6, 380.9], [1020.6, 377.6], [1019.5, 375.1], [1018.6, 372], [1020.6, 371.5]]), low: true },
];
const SQUARE = at([[1016, 403.2], [1028.6, 413.6], [1020.8, 421], [1009.8, 407.6]]); // planted, in the southern yard
const inside = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [d, e] = ring[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
const topAt = (x, z) => { const p = PIECES.find((q) => inside(q.ring, x, z) && !(q.hole && inside(q.hole, x, z))), y = PIECES.find((q) => q.low && inside(q.ring, x, z)); return (p ?? y)?.top ?? 0; };
/** Walls that show: each edge cut where a neighbour's corner lies on it, from the neighbour's roof (0: the ground) up. */
function wallsOf(piece) {
  const all = PIECES.flatMap((q) => [...q.ring, ...(q.hole ?? [])]), out = [];
  for (const ring of [piece.ring, piece.hole ?? []]) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n = [u[1], -u[0]]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = [m[0] + n[0] * 0.05, m[1] + n[1] * 0.05]; if (inside(piece.ring, ...q) && !(piece.hole && inside(piece.hole, ...q))) n = [-n[0], -n[1]];
    const cuts = [0, L, ...all.map((c) => [(c[0] - a[0]) * u[0] + (c[1] - a[1]) * u[1], Math.abs((c[0] - a[0]) * u[1] - (c[1] - a[1]) * u[0])]).filter(([t, d]) => d < 0.25 && t > 0.3 && t < L - 0.3).map(([t]) => t)].sort((s, t) => s - t).filter((t, k, l) => !k || t - l[k - 1] > 0.1);
    const parts = []; for (let k = 0; k + 1 < cuts.length; k++) { const t = (cuts[k] + cuts[k + 1]) / 2, base = topAt(a[0] + u[0] * t + n[0] * 0.4, a[1] + u[1] * t + n[1] * 0.4); if (base >= piece.top - 0.05) continue; const last = parts.at(-1); if (last && last.base === base && last.t1 === cuts[k]) last.t1 = cuts[k + 1]; else parts.push({ t0: cuts[k], t1: cuts[k + 1], base }); }
    if (parts.length) out.push({ P: board(a, u, n), parts });
  });
  return out;
}
const over = (f, hex, ring, s, holes = []) => { const V = (r) => r.map((v) => new Vector2(...v)), all = [ring, ...holes].flat(); for (const t of ShapeUtils.triangulateShape(V(ring), holes.map(V))) f.tri(hex, ...t.map((i) => [all[i][0], Y(s), all[i][1]]), UP); };

function office(p, f, drop, ground) {
  const g = f.fine ?? f, wall = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, Y(s0), Y(s1), d);
  for (const piece of PIECES) {
    const { top, ring, hole, roof, low } = piece, lid = top - 0.5; over(f, roof, ring, lid, hole ? [hole] : []);
    for (const { P, parts } of wallsOf(piece)) for (const { t0, t1, base } of parts) {
      const foot = base ? base - 0.6 : LOW, sheet = top > 33, L = t1 - t0; let floor = base ? base + 0.15 : 0; if (!base) for (const t of [t0, (t0 + t1) / 2, t1]) { const [x, , z] = P(t, 0, 0.5); floor = Math.max(floor, ground(x, z) + SEA); }
      wall(P, low ? CONCRETE : BRICK, t0, t1, foot, Math.min(top, sheet ? TOPMOST : top)); if (sheet) wall(P, SHEET, t0, t1, Math.max(foot, TOPMOST), top);
      ledge(f, P, sheet ? SEAM : low ? STEEL : COPING, t0, t1, Y(top - 0.12), Y(top + 0.04), 0.06); kerb(f, P, sheet ? SHEET : BRICK, t0, t1, Y(lid), Y(top + 0.04));
      if (L < 2.2) continue;
      if (sheet) { for (const k of range(Math.floor(L / 1.2))) field(g, P, SEAM, t0 + 1.2 * (k + 0.5), t0 + 1.2 * (k + 0.5) + 0.05, Y(Math.max(floor, TOPMOST)), Y(top - 0.12), 0.02); }
      const e = Math.min(1, L * 0.12), w = L - 2 * e, n = Math.max(1, Math.round(w / 1.45)), v = w / n;
      // A band of windows on every floor, the panes in pale frames.
      if (!low) for (let s = TOPMOST - 0.75; s > 10; s -= FLOOR) {
        if (s > top - 0.6 || s - 1.5 < floor + 0.3) continue;
        wall(P, GLASS, t0 + e, t1 - e, s - 1.5, s, 0.03); ledge(f, P, FRAME, t0 + e, t1 - e, Y(s - 1.58), Y(s - 1.47), 0.09); wall(P, FRAME, t0 + e, t1 - e, s - 0.07, s + 0.02, 0.05);
        for (const i of range(n + 1)) { const t = t0 + e + v * i; field(g, P, FRAME, t - 0.04, t + 0.04, Y(s - 1.5), Y(s), 0.05); }
      }
      // The ground floor: tall panes between piers.
      if (!base && L > 4 && 9.4 - floor > 1.6) { const m = Math.max(1, Math.round(w / 4.6)), c = w / m; for (const i of range(m)) { const a = t0 + e + c * i + 0.3, b = a + c - 0.6; wall(P, LOW_GLASS, a, b, floor + 0.45, 9.3, 0.03); for (const k of range(4)) field(g, P, IRON, a + ((b - a) * k) / 3 - 0.03, a + ((b - a) * k) / 3 + 0.03, Y(floor + 0.45), Y(9.3), 0.05); ledge(f, P, IRON, a, b, Y(9.24), Y(9.34), 0.07); } }
    }
  }

  // Roofs. A strip from a to b, with dark fields of cells on it or with rows of panels that lean south.
  const strip = (hex, a, b, w, s, from = 0, to = 1) => { const u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...u), n = [-u[1] / l, u[0] / l], q = (t, d) => [a[0] + u[0] * t + n[0] * d - O[0], Y(s), a[1] + u[1] * t + n[1] * d - O[1]]; f.quad(hex, q(from, 0), q(to, 0), q(to, w), q(from, w), UP); };
  const rows = (a, b, m, step, s, seed) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const i of range(m)) for (const k of range(Math.floor(l / 7))) { if (hash01(seed + i * 31 + k * 7) < 0.16) continue; const o = [n[0] * step * i, n[1] * step * i]; strip(CELLS, [a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], 1, s + 0.22, (k * 7) / l, (k * 7 + 6.4) / l); } };
  const [N, M, S, V] = [33.1, 26.7, 23.14, 17];
  rows([1000, 360.2], [1053, 352.3], 5, 1.75, N, 3); rows([1027, 353.9], [1052, 350.2], 1, 1.7, N, 9);
  strip(CREAM, [981, 373.1], [1055, 362], 5, M + 0.03, 0, 0.995); for (const [a, b] of [[0.33, 0.47], [0.52, 0.68], [0.7, 0.86], [0.87, 0.96]]) strip(CELLS, [981, 373.7], [1055, 362.6], 3.4, M + 0.09, a, b); strip(CELLS, [981, 374.4], [1055, 363.3], 1, M + 0.09, 0.03, 0.27);
  rows([985, 379.8], [1003, 387.2], 3, 1.4, M, 21); rows([1004, 387.8], [1044, 404.3], 3, 1.5, M, 33); rows([1057.5, 368], [1059.2, 390], 4, 2.4, M, 41);
  for (const [a, b] of [[0.06, 0.16], [0.21, 0.46], [0.49, 0.71], [0.74, 0.97]]) strip(CELLS, [986.2, 386.6], [1049.5, 412.6], 3.2, S + 0.06, a, b);
  for (const [a, b] of [[0.03, 0.24], [0.31, 0.6], [0.62, 0.88]]) strip(CELLS, [1063.2, 391], [1057.9, 350], -3.4, S + 0.06, 1 - b, 1 - a);
  rows([1027, 432.2], [1045.4, 418.4], 1, 1.5, V, 55); strip(CELLS, [1031.1, 432.7], [1041, 425.3], 2, 13.56);
  for (const [x, z, s, w, h] of [[985, 367.5, N, 1.4, 1.1], [1004, 358, N, 1.5, 1], [1011, 357, N, 1.5, 1], [1015, 356.4, N, 1.5, 1], [1022, 355.3, N, 1.5, 1], [1043.5, 357.5, N, 1.7, 1], [1050, 382, M, 2, 1.4], [1053.3, 378, M, 2.6, 1.5], [1052.6, 400.5, M, 1.5, 1.2], [1033, 400.3, M, 1.3, 1], [1009, 416, V, 1.6, 0.9], [1031.5, 428, V, 1.6, 0.9]]) p.box(w, h, w, WHITE, x - O[0], Y(s) + h / 2, z - O[1]);
  // Machines behind a screen on the northern end.
  for (const [a, b, h] of [[[1025.6, 348.6], [1051.6, 344.7], 1.6], [[1025.6, 348.6], [1026.2, 352], 1.6], [[1051.6, 344.7], [1052.2, 348.2], 1.6], [[1026.2, 352], [1052.2, 348.2], 1.2]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], A = at([a])[0]; for (const s of [1, -1]) field(f, board(A, u, [u[1] * s, -u[0] * s]), STEEL, 0, l, Y(N), Y(N + h)); }
  for (const i of range(9)) p.box(1.8, 0.9, 1.3, PALE, 28 + 2.7 * i, Y(N) + 0.5, -51.9 - 0.4 * i);
  // The round house in the northern yard, against the corner of its two wings.
  { const c = [1043, 368.6], q = range(9).map((i) => { const a = Math.PI - (i * Math.PI) / 16; return [c[0] + 15 * Math.cos(a) - O[0], c[1] + 13 * Math.sin(a) - O[1]]; }), s = 11.4, m = at([c])[0]; over(f, PALE, [m, ...q], s); const line = [m, ...q, m]; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = [a[1] - b[1], 0, b[0] - a[0]], k = n[0] * (a[0] - m[0]) + n[2] * (a[1] - m[1]); const out = i && i < line.length - 2 ? (k < 0 ? n.map((v) => -v) : n) : i ? [1, 0, 0] : [0, 0, -1]; f.quad(PALE, [a[0], Y(8.7), a[1]], [b[0], Y(8.7), b[1]], [b[0], Y(s), b[1]], [a[0], Y(s), a[1]], out); } }
  // The planted square in the southern yard: low walls round earth.
  { const q = SQUARE, s = Math.max(...q.map(([x, z]) => ground(x, z))) + SEA + 0.75; over(f, GREEN, q, s - 0.12); q.forEach((a, i) => { const b = q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], P = board(a, u, [u[1], -u[0]]); field(f, P, CONCRETE, -0.2, l + 0.2, Y(LOW), Y(s), 0.2); f.quad(CONCRETE, P(-0.2, Y(s), 0.2), P(l + 0.2, Y(s), 0.2), P(l, Y(s), 0), P(0, Y(s), 0), UP); kerb(f, P, CONCRETE, 0, l, Y(s - 0.14), Y(s)); }); }
}

// The car park: a deck of sand-coloured slabs with a white-topped rim, open storeys below it. The rim's height is the base map's at every corner.
const RIM = [[1026.5, 452.8, 18.3], [1053.7, 431.6, 17.4], [1072.2, 455.4, 17.4], [1068.5, 458.6, 17.4], [1074.1, 465.8, 17], [1075.2, 468.1, 17], [1075, 471.7, 17], [1073.4, 473.9, 17.6], [1069.3, 477.5, 17.9], [1076.7, 489.4, 17.9], [1072.3, 493, 17.9], [1078.2, 500.5, 17.9], [1079.3, 503, 17.9], [1078.9, 505.5, 17.9], [1077.3, 507.9, 17.9], [1072.4, 512.1, 17.9]].map(([x, z, s]) => [x - O[0], z - O[1], s]);
const TOPDECK = 16.6;
const STAIRS = [[1031.3, 452.2, 5.4, 4, -0.66], [1071.8, 476.2, 6, 4, -0.66], [1075.4, 510.6, 5.4, 4, -0.66]]; // middle, width, depth, turn
const stairRing = ([x, z, w, d, turn]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x - O[0] + (i * w * Math.cos(turn) - j * d * Math.sin(turn)) / 2, z - O[1] + (i * w * Math.sin(turn) + j * d * Math.cos(turn)) / 2]);
function deck(p, f, drop, ground) {
  const g = f.fine ?? f, ring = RIM.map(([x, z]) => [x, z]), S5 = Y; over(f, DECK, ring, TOPDECK);
  RIM.forEach((a, i) => {
    const b = RIM[(i + 1) % RIM.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = board(a, u, [u[1], -u[0]]), slope = (t) => a[2] + ((b[2] - a[2]) * t) / L;
    let floor = 0; for (const t of [0, L / 2, L]) { const [x, , z] = P(t, 0, 0.5); floor = Math.max(floor, ground(x, z) + SEA); }
    field(f, P, VOID, 0, L, S5(LOW), S5(TOPDECK - 0.7), -0.5);
    f.quad(CONCRETE, P(0, S5(TOPDECK - 1), 0), P(L, S5(TOPDECK - 1), 0), P(L, S5(slope(L)), 0), P(0, S5(slope(0)), 0), P.n); f.quad(CONCRETE, P(0, S5(TOPDECK), -0.25), P(L, S5(TOPDECK), -0.25), P(L, S5(slope(L)), -0.25), P(0, S5(slope(0)), -0.25), P.n.map((v) => -v)); f.quad(LINE, P(0, S5(slope(0)), -0.25), P(L, S5(slope(L)), -0.25), P(L, S5(slope(L)), 0), P(0, S5(slope(0)), 0), UP);
    f.quad(CONCRETE, P(0, S5(TOPDECK - 1), -0.5), P(L, S5(TOPDECK - 1), -0.5), P(L, S5(TOPDECK - 1), 0), P(0, S5(TOPDECK - 1), 0), [0, -1, 0]);
    for (const s of [TOPDECK - 3, TOPDECK - 6]) if (s > floor + 0.4) ledge(f, P, CONCRETE, 0, L, S5(s - 0.95), S5(s + 1), 0, -0.5);
    ledge(f, P, CONCRETE, 0, L, S5(LOW), S5(floor + 0.5), 0.04, -0.5);
    const n = Math.max(1, Math.round(L / 5)); if (L > 3) for (const k of range(n + 1)) { const t = Math.min(L - 0.4, Math.max(0, (L * k) / n - 0.2)); ledge(f, P, CONCRETE, t, t + 0.4, S5(LOW), S5(TOPDECK - 0.9), 0.02, -0.5); }
  });
  // Bays, their lines and the cars as they stood; a low wall between the two halves.
  const y = Y(TOPDECK), rowOf = (a, b, back, taken, seed) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1] * back, u[0] * back], n0 = Math.floor(L / 2.5), q = (t, d) => [a[0] + u[0] * t + n[0] * d - O[0], y + 0.02, a[1] + u[1] * t + n[1] * d - O[1]];
    for (const i of range(n0 + 1)) g.quad(LINE, q(i * 2.5 - 0.05, 0.3), q(i * 2.5 + 0.05, 0.3), q(i * 2.5 + 0.05, 4.9), q(i * 2.5 - 0.05, 4.9), UP);
    for (const i of taken) if (i < n0) car(g, (x, h, v) => { const o = q(i * 2.5 + 1.25 + x, 2.7 + v); return [o[0], y + 0.03 + h, o[2]]; }, seed + i);
  };
  rowOf([1055, 434], [1071.3, 455], 1, [0, 1, 3], 11); rowOf([1032, 458.6], [1070.5, 508.4], -1, [0, 2, 3, 5, 7, 11, 14, 17, 20, 21, 24, 26], 31); rowOf([1045, 447], [1067.5, 476.5], 1, [0, 2, 4, 5, 7], 71); rowOf([1045, 447], [1067.5, 476.5], -1, [3, 13], 91); rowOf([1070, 479], [1076, 488.6], 1, [0], 101);
  { const a = [45, 47], b = [68.3, 77.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = board([a[0] + u[1] * -0.1, a[1] + u[0] * 0.1], u, [u[1], -u[0]]); ledge(f, P, CONCRETE, 0, L, y, y + 0.9, 0.2); field(f, P, CONCRETE, 0, L, y, y + 0.9); kerb(f, P, CONCRETE, 0, L, y, y + 0.9); for (const t of [0.4, 12, 24, 36]) { const [x, , z] = P(t, 0, 0.1); p.box(0.1, 5, 0.1, STEEL, x, y + 2.5, z); p.box(0.9, 0.1, 0.25, STEEL, x, y + 5, z); } }
  // The stair houses with their hipped roofs of pale sheet.
  for (const [x, z, w, d, turn] of STAIRS) {
    const cos = Math.cos(turn), sin = Math.sin(turn), q = (i, j, h) => [x - O[0] + i * cos - j * sin, h, z - O[1] + i * sin + j * cos], c = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], n = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    c.forEach((a, i) => { const b = c[(i + 1) % 4], o = q(0, 0, 0), m = q(...n[i], 0).map((v, k) => v - o[k]); f.quad(CONCRETE, q(...a, Y(LOW)), q(...b, Y(LOW)), q(...b, y + 2.6), q(...a, y + 2.6), m); f.tri(SHEET, q(a[0] * 1.08, a[1] * 1.08, y + 2.6), q(b[0] * 1.08, b[1] * 1.08, y + 2.6), q(0, 0, y + 3.9), [m[0], 1, m[2]]); });
  }
}

export default [
  { name: 'Offices, Bohusgatan', at: [1030, 392], origin: O, heading: 0, sea: SEA - 0.15, fine: true, open: true, unplanted: true, solids: [...PIECES.map((q) => q.ring), SQUARE], build: office },
  { name: 'Car park, Skånegatan', at: [1040, 470], also: [[1070, 495]], origin: O, heading: 0, sea: SEA - 0.15, fine: true, solids: [RIM.map(([x, z]) => [x, z]), ...STAIRS.map(stairRing)], build: deck },
];
