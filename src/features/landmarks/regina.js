// The office block at Hvitfeldtsplatsen, between Hvitfeldtsgatan and Rosenlundsplatsen (1978 for the telephone company, rebuilt 2021-2024): red brick between bands of
// windows, glazed boxes that stand out from the wall, dark metal top floors, concrete posts round the shops, yards under glass. Fronts, floors and boxes on Hvitfeldtsplatsen
// and Hvitfeldtsgatan are read off the owner's and the architects' photographs, outline and heights come from the city's base map, roofs from its aerial photo of 2025
// (docs/reference/hvitfeldtsplatsen.md). Guesses: the southern and western fronts, the walls in the yards, the division of the shops, the terraces in the passage.
// Local frame: origin at the north-eastern corner, +x along the square towards the south, z = 0 its building line, +z into the block. Heights are metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { kerb, rail, shift } from './avenyn-parts.js';
import { board, field, ledge, range, UP } from './boards.js';
import { lid } from './facade.js';
import { counter } from './haga-dragonen.js';

const BRICK = paint('#b28a74', 'brick'), DARK = paint('#33373a', 0), SLAT = paint('#4a4f52', 0), SEAM = paint('#3b4043', 'copper'), CONCRETE = paint('#c6c0b4', 0), PALE = paint('#b9b9b2', 0);
const GLASS = paint('#4f6b70', 'paneLit'), BOX = paint('#5f7d82', 'paneLit'), ROOFGLASS = paint('#2c4655', 'pane'), BAR = paint('#d5d8d8', 0), OAK = paint('#3a3f42', 0);
const SEDUM = paint('#6d675a', 0), SHEET = paint('#7f878e', 'roofing'), FELT = paint('#666c71', 'roofing'), TERRACE = paint('#aaa69b', 'paving'), CELLS = paint('#2b323b', 0), IRON = paint('#26292b', 0);

const SEA = 7, Y = (s) => s - SEA, H = 1.55, LOW = 3; // LOW: below every street round it
const wallAt = (a, b, n) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Object.assign(board(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n), { len: l }); };
/** The front on Hvitfeldtsgatan leaves the corner at 97 degrees: Q(metres along it, metres into the house). */
const Q = (u, d = 0) => [-0.127 * u + 0.992 * d, 0.992 * u + 0.127 * d];
const END = 37.7; // the neighbour's outline on the map begins here, 4.6 m before the real end
const EAST = wallAt([0, 0], [89.7, 0], [0, -1]), NORTH = wallAt([0, 0], Q(END), [-0.992, -0.127]);
const D_EAST = wallAt([101.8, 0.2], [137.4, 0.2], [0, -1]), D_LOW = wallAt([137.3, 0.05], [161.3, 0], [0, -1]), D_SOUTH = wallAt([161.3, 0], [165, 33.85], [0.994, -0.109]);

const ROWS = [26.35, 23.4, 20.45, 17.5, 14.55, 11.6], D_ROWS = [20.3, 17.35, 14.4, 11.45]; // tops of the windows
/** Parts of the fronts between two louvres: [from, to]. */
const parts = (from, ...widths) => widths.map((w) => [from, (from += w)]);
const N_PARTS = parts(0, 5.4, 7.8, 7.8, 7.8, 7.8, 5.4, 6.2, 5.2), C_PARTS = parts(63.1, 6.65, 6.65, 6.65, 6.65), D_PARTS = parts(0, 6.4, 6.4, 6.4, 6.4), S_PARTS = parts(0, 6, 6, 6, 6);
const SIDE = [[0.5, 4.8], [5.6, 9.9], [12.2, 16.5], [17.1, 21.4], [22, 28], [28.7, 34.1], [34.7, 37.5]];

/** Shops: wall, its parts, top of the windows, which of them open. */
const SHOPS = [[EAST, N_PARTS, 11.6, [1, 2, 4, 5]], [EAST, C_PARTS, 9.4, [1, 2]], [D_EAST, D_PARTS, 8.9, [1, 2]], [D_LOW, S_PARTS, 8.9, [1, 2]]];
const doorOf = ([t0, t1]) => { const w = (t1 - t0 - 0.9) / 4; return { w, at: (i) => t0 + 0.45 + w * (i + 0.5) }; };

const YARDS = [[12.3, 25.2, 11.2, 27.5, 27.5, 20.2], [38.7, 52.1, 11.45, 28.25, 27.5, 20.2], [63.7, 77.5, 11.65, 28.6, 24.56, 17.3], [114.6, 126.6, 9.55, 26.35, 21.38, 14.2], [139.05, 150.8, 9, 26, 21.38, 14.2]]; // x, x, z, z, roof, glass

function build(p, f) {
  const g = f.fine ?? f; // what throws no shadow of its own: slats, bars, railings
  /** The highest ground before a wall from t0 to t1. */
  const high = (P, t0, t1) => SEA + Math.max(...range(5).map((i) => { const [x, , z] = P(t0 + ((t1 - t0) * i) / 4, 0, 0.6); return p.ground(x, z); }));
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const wall = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, Y(s0), Y(s1), d);
  const free = (P, t0, t1, sill) => [t0, t1].every((t) => { const [x, , z] = P(t, 0, 0.6); return p.ground(x, z) < Y(sill) - 0.25; });
  const win = (P, t0, t1, s0, s1, bars, o = {}) => { const [x, , z] = P((t0 + t1) / 2, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s0), t1 - t0, s1 - s0, { glass: GLASS, frame: DARK, bar: DARK, fw: 0.08, out: 0.03, bars: [bars, 0], thick: 0.06, ...o }); };
  /** Dark edge on top of a wall, seen from both sides. */
  const cope = (P, t0, t1, s, hex = DARK) => { course(P, hex, t0, t1, s - 0.12, s + 0.22, 0.07); kerb(f, P, hex, t0, t1, Y(s), Y(s + 0.22), -0.12); f.quad(hex, P(t0, Y(s + 0.22), -0.12), P(t1, Y(s + 0.22), -0.12), P(t1, Y(s + 0.22), 0), P(t0, Y(s + 0.22), 0), UP); };
  /** One floor of a part of a street front: louvres at its ends, pairs of panes between them. */
  const ribbon = (P, [t0, t1], top, louvre = 0.32) => {
    const a = t0 + louvre, n = Math.max(1, Math.round((t1 - t0 - 2 * louvre) / 2.45)), w = (t1 - t0 - 2 * louvre) / n;
    wall(P, DARK, t0, t1, top - H - 0.06, top + 0.06, 0.012);
    for (const i of range(n)) win(P, a + w * i + 0.1, a + w * (i + 1) - 0.1, top - H, top, 1);
    for (const t of [t0, t1 - louvre]) for (const i of range(5)) field(g, P, SLAT, t + 0.02, t + louvre - 0.02, Y(top - H + 0.08 + 0.31 * i), Y(top - H + 0.22 + 0.31 * i), 0.04);
  };
  /** A plain band of windows on a front that no photograph shows. */
  const band = (P, t0, t1, top, step = 1.25) => { if (free(P, t0, t1, top - H)) win(P, t0, t1, top - H, top, Math.max(1, Math.round((t1 - t0) / step)) - 1, { thick: 0.09, shop: false }); };
  /** A glazed box standing out from the wall on one floor, with a terrace on top; `rails`: the ends (0, 1) where its railing turns back to the wall. */
  const box = (P, t0, t1, top, rails = [0, 1]) => {
    const s0 = top - H - 0.35, d = 1.1, n = Math.round((t1 - t0) / 1.3);
    course(P, DARK, t0 - 0.03, t1 + 0.03, s0 - 0.45, s0, d + 0.04); course(P, BOX, t0, t1, s0, top + 0.2, d); course(P, DARK, t0 - 0.03, t1 + 0.03, top + 0.2, top + 0.5, d + 0.04);
    for (const i of range(n + 1)) { const t = t0 + ((t1 - t0) * i) / n; ledge(g, P, DARK, t - 0.03, t + 0.03, Y(s0), Y(top + 0.2), d + 0.03, d); }
    const y = Y(top + 0.5), m = Math.round((t1 - t0) / 0.16), up = shift(P, d - 0.06);
    ledge(g, up, IRON, t0, t1, Y(top + 1.42), Y(top + 1.47), 0.03, -0.02); for (const i of range(m)) field(g, up, IRON, t0 + 0.16 * i, t0 + 0.16 * i + 0.035, y, y + 0.94);
    for (const k of rails) p.limb(P(k ? t1 : t0, y + 0.95, 0), P(k ? t1 : t0, y + 0.95, d - 0.06), 0.02, 0.02, IRON, 4);
  };
  const flat = (hex, x0, x1, z0, z1, s) => f.quad(hex, [x0, Y(s), z0], [x1, Y(s), z0], [x1, Y(s), z1], [x0, Y(s), z1], UP);
  const block = (hex, x0, x1, z0, z1, s, h) => p.box(x1 - x0, h, z1 - z0, hex, (x0 + x1) / 2, Y(s) + h / 2, (z0 + z1) / 2);
  /** Glass over all heights of the wall, for the stairs. */
  const stairs = (P, t0, t1, s0, s1) => { wall(P, DARK, t0, t1, LOW, s1 + 0.3); win(P, t0 + 0.08, t1 - 0.08, s0, s1, 1, { bars: [1, Math.round((s1 - s0) / 1.45) - 1] }); };

  // Hvitfeldtsplatsen, the high northern half.
  wall(EAST, BRICK, 0, 53.4, 11.4, 27.5); wall(EAST, CONCRETE, 0, 53.4, LOW, 11.4); cope(EAST, 0, 53.4, 27.5);
  const inBox = (list, top, t0, t1) => list.some(([s, a, b]) => s === top && t0 < b - 0.4 && t1 > a + 0.4);
  const front = (P, list, rows, boxes) => { for (const q of list) for (const s of rows) if (!inBox(boxes, s, ...q)) ribbon(P, q, s); else { // what the box leaves free of this part
    const [, a, b] = boxes.find(([v, c, d]) => v === s && q[0] < d - 0.4 && q[1] > c + 0.4); if (a - q[0] > 1.2) ribbon(P, [q[0], a - 0.05], s); if (q[1] - b > 1.2) ribbon(P, [b + 0.05, q[1]], s); } };
  front(EAST, N_PARTS, ROWS.slice(0, 5), [[20.45, 0, 13.2], [23.4, 36.6, 48.2]]);
  box(EAST, -0.97, 13.2, 20.45, [1]); box(EAST, 36.6, 48.2, 23.4);

  // The stairs behind glass and the brick tower between the halves; the entrance is south of it.
  stairs(EAST, 53.4, 55.7, 8.2, 26.9); wall(EAST, DARK, 53.4, 55.7, 27.2, 27.5); cope(EAST, 53.4, 55.7, 27.5); course(EAST, BRICK, 55.7, 60.7, LOW, 28.4, 0.5); wall(shift(EAST, -5), BRICK, 55.7, 60.7, 24.5, 28.4); f.quad(FELT, [55.7, Y(28.4), 0], [60.7, Y(28.4), 0], [60.7, Y(28.4), 5], [55.7, Y(28.4), 5], UP);
  for (const [x, n] of [[55.7, -1], [60.7, 1]]) f.quad(BRICK, [x, Y(24.5), -0.02], [x, Y(28.4), -0.02], [x, Y(28.4), 5], [x, Y(24.5), 5], [n, 0, 0]); f.quad(BRICK, [55.7, Y(24.5), 5], [60.7, Y(24.5), 5], [60.7, Y(28.4), 5], [55.7, Y(28.4), 5], [0, 0, 1]); cope(shift(EAST, 0.5), 55.7, 60.7, 28.4);
  const REC = shift(EAST, -1); stairs(REC, 60.7, 63.1, 10, 25); block(DARK, 60.7, 63.1, 1.01, 2, 24.5, 0.8); for (const [x, n] of [[60.7, 1], [63.1, -1]]) f.quad(BRICK, [x, Y(LOW), 0], [x, Y(25.3), 0], [x, Y(25.3), 1], [x, Y(LOW), 1], [n, 0, 0]);
  win(REC, 61, 62.8, high(REC, 61, 62.8) + 0.03, 9.3, 1, { door: true, panes: true, glass: OAK }); course(REC, DARK, 60.7, 63.1, 9.5, 9.8, 1.9);

  // The southern part of this half is one floor lower.
  wall(EAST, BRICK, 63.1, 89.7, 9.4, 24.56); wall(EAST, CONCRETE, 63.1, 89.7, LOW, 9.4); cope(EAST, 63.1, 89.7, 24.56);
  front(EAST, C_PARTS, ROWS.slice(1), [[17.5, 63.4, 71.6]]); box(EAST, 63.4, 71.6, 17.5);

  // Hvitfeldtsgatan climbs along the narrow side: brick with a few small windows below, one floor more from u = 11.8, another behind dark metal from 28.3.
  wall(NORTH, BRICK, 0, END, LOW, 27.5); wall(NORTH, BRICK, 11.8, END, 27.5, 30.9); cope(NORTH, 11.8, 28.3, 30.9);
  for (const [i, q] of SIDE.entries()) { for (const s of ROWS.slice(0, 5)) if (!(s === 20.45 && i < 2) && !(s === 26.35 && (i === 4 || i === 5))) ribbon(NORTH, q, s, 0.25); if (i > 1) ribbon(NORTH, q, 29.3, 0.25); }
  box(NORTH, -0.968, 11.4, 20.45, [1]); box(NORTH, 22.2, 34.3, 26.35);
  course(NORTH, CONCRETE, 0.02, 5.6, 11.6, 12.1, 0.05); for (const t of [0.02, 5.1]) course(NORTH, CONCRETE, t, t + 0.5, LOW, 11.6, 0.05); win(NORTH, 0.7, 4.95, 8.75, 11.5, 1);
  for (const t of [11.5, 13.2, 19, 21]) win(NORTH, t, t + 0.9, 11.3, 12.1, 0); win(NORTH, 8.2, 9.2, 10.3, 11.7, 0);
  const crown = [Q(28.3, 0), Q(END, 0), Q(END, 13), Q(28.3, 13)];
  wall(NORTH, DARK, 28.3, END, 30.9, 33.8, 0.05); win(shift(NORTH, 0.05), 28.6, END - 0.2, 31.2, 32.85, 5); course(NORTH, SEAM, 28.3, END, 33, 33.8, 0.3);
  const side = (u, s0, s1, hex) => { const P = wallAt(Q(u, 0), Q(u, 13), [0.127, -0.992]); wall(P, hex, 0, 13, s0, s1); return P; };
  const step = side(11.8, 27.5, 30.9, BRICK); cope(step, 0, 13, 30.9); const glazed = side(28.3, 30.9, 33.8, DARK); win(glazed, 0.4, 12.6, 31.2, 32.85, 8); course(glazed, SEAM, 0, 13, 33, 33.8, 0.12);
  const back = wallAt(Q(11.8, 13), Q(END, 13), [0.992, 0.127]); wall(back, BRICK, 0, back.len, 24.4, 30.9); wall(back, DARK, 16.5, back.len, 30.9, 33.8); cope(back, 0, 16.5, 30.9); win(back, 17, back.len - 0.4, 31.2, 32.85, 6); for (const s of [26.35, 29.3]) for (const [a, b] of [[1, 8], [9, 16], [17, 25.3]]) win(back, a, b, s - H, s, 4);
  { const P = wallAt(Q(END, 0), Q(END, 13), [-0.127, 0.992]); wall(P, BRICK, 0, 13, LOW, 30.9); wall(P, DARK, 0, 13, 30.9, 33.8); } wall(back, BRICK, back.len - 2, back.len, LOW, 24.4); // towards the neighbour, who covers most of it
  lid(f, crown, Q(33, 6), Y(33.8), SEDUM); lid(f, [Q(11.8, 0), Q(28.3, 0), Q(28.3, 13), Q(11.8, 13)], Q(20, 6), Y(30.9), SEDUM);
  lid(f, [Q(17, 3), Q(23, 3), Q(23, 12), Q(17, 12)], Q(20, 6), Y(30.95), SHEET); lid(f, [Q(23.5, 2.5), Q(28, 2.5), Q(28, 8), Q(23.5, 8)], Q(26, 6), Y(30.95), TERRACE);

  // The glazed top floor at the corner, a metre behind the brick on the square.
  const TOP = [[-0.14, 1.1], [38, 1.1], [38, 11.1], [12.2, 11.1], [11.9, 13.4], [-1.5, 11.7]], T1 = wallAt(TOP[0], TOP[1], [0, -1]), T2 = wallAt(TOP[1], TOP[2], [1, 0]), T3 = wallAt(TOP[3], TOP[2], [0, 1]), T4 = NORTH;
  for (const [P, a, b, d] of [[T1, 0, T1.len, 0], [T2, 0, 10, 0], [T3, 0, T3.len, 0], [T4, 1.1, 11.8, 0.05]]) {
    const F = d ? shift(P, d) : P, n = Math.max(1, Math.round((b - a) / 7.6)), w = (b - a) / n; wall(P, DARK, a, b, 27.4, 30.5, d);
    for (const i of range(n)) win(F, a + w * i + 0.12, a + w * (i + 1) - 0.12, 27.85, 29.5, Math.round(w / 1.9) - 1); course(P, SEAM, a, b, 29.6, 30.5, d ? 0.35 : 0.2);
  }
  { const P = wallAt(TOP[3], TOP[4], [0.99, 0.13]); wall(P, DARK, 0, P.len, 27.4, 30.5); course(P, SEAM, 0, P.len, 29.6, 30.5, 0.2); }
  lid(f, TOP, [8, 7], Y(30.5), SEDUM); flat(TERRACE, 3, 12, 5.2, 10.9, 30.55); flat(SHEET, 12, 37.6, 4.6, 5.4, 30.55); flat(SHEET, 25, 37.6, 7, 10.9, 30.55);

  // Garden side and passage, seen from the hill.
  const WEST = wallAt([8.2, 37.3], [89.6, 37.3], [0, 1]), UPPER = wallAt([9, 34.7], [61, 34.7], [0, 1]), SOUTH = wallAt([89.65, 0], [89.65, 37.3], [1, 0]);
  wall(WEST, BRICK, 0, WEST.len, LOW, 24.4); cope(WEST, 0, WEST.len, 24.4); for (const i of range(10)) for (const s of [23.4, 20.45]) band(WEST, 1 + 8 * i, 8.2 + 8 * i, s);
  flat(FELT, 8.2, 61, 34.7, 37.3, 24.4); wall(UPPER, BRICK, 0, 52, 24.4, 27.5); cope(UPPER, 0, 52, 27.5); for (const i of range(6)) band(UPPER, 1 + 8.5 * i, 8.7 + 8.5 * i, 26.35);
  wall(SOUTH, BRICK, 0, 37.3, LOW, 24.56); cope(SOUTH, 0, 37.3, 24.56); for (const i of range(4)) for (const s of ROWS.slice(1)) band(SOUTH, 1 + 7.2 * i, 7.6 + 7.2 * i, s);
  { const P = wallAt([61, 1], [61, 34.7], [1, 0]); wall(P, BRICK, 0, 33.7, 24.4, 27.5); cope(P, 0, 33.7, 27.5); band(P, 6, 12, 26.35); band(P, 20, 32, 26.35); }

  // The southern half.
  wall(D_EAST, BRICK, 0, 25.6, 8.9, 21.38); wall(D_EAST, CONCRETE, 0, 25.6, LOW, 8.9); cope(D_EAST, 0, 25.6, 21.38); front(D_EAST, D_PARTS, D_ROWS, [[14.4, 12.9, 25.5]]); box(D_EAST, 12.9, 25.5, 14.4);
  stairs(D_EAST, 25.6, 28, 6.4, 20.9); wall(D_EAST, DARK, 25.6, 28, 21.2, 21.38); cope(D_EAST, 25.6, 28, 21.38); course(D_EAST, BRICK, 28, 33, LOW, 22.3, 0.5); cope(shift(D_EAST, 0.5), 28, 33, 22.3); block(BRICK, 129.8, 134.8, 0.22, 5, 21.3, 1); block(FELT, 129.8, 134.8, -0.3, 5, 22.28, 0.04);
  const DREC = shift(D_EAST, -0.8); stairs(DREC, 33, 35.6, 8.6, 20.9); wall(DREC, DARK, 33, 35.6, 21.2, 21.38); cope(DREC, 33, 35.6, 21.38); win(DREC, 33.4, 35.2, high(DREC, 33.4, 35.2) + 0.03, 8, 1, { door: true, panes: true, glass: OAK }); f.quad(BRICK, [134.8, Y(LOW), 0.2], [134.8, Y(21.4), 0.2], [134.8, Y(21.4), 1], [134.8, Y(LOW), 1], [1, 0, 0]); f.quad(BRICK, [137.3, Y(LOW), 0], [137.3, Y(18.4), 0], [137.3, Y(18.4), 2.3], [137.3, Y(LOW), 2.3], [-1, 0, 0]);
  { const P = wallAt([137.4, 1], [137.4, 2.3], [1, 0]); wall(P, BRICK, 0, 1.3, 18.3, 21.38); cope(P, 0, 1.3, 21.38); }
  wall(D_LOW, BRICK, 0, 24, 8.9, 18.4); wall(D_LOW, CONCRETE, 0, 24, LOW, 8.9); cope(D_LOW, 0, 24, 18.4); front(D_LOW, S_PARTS, D_ROWS.slice(1), []);
  wall(D_SOUTH, BRICK, 0, D_SOUTH.len, LOW, 18.4); cope(D_SOUTH, 0, D_SOUTH.len, 18.4); for (const i of range(5)) for (const s of D_ROWS.slice(1)) ribbon(D_SOUTH, [0.4 + 6.7 * i, 6.7 + 6.7 * i], s);
  const G1 = wallAt([137.4, 2.3], [159.3, 2.3], [0, -1]), G2 = wallAt([159.3, 2.3], [162.6, 33.85], [0.994, -0.104]);
  for (const P of [G1, G2]) { wall(P, DARK, 0, P.len, 18.3, 21.38); const n = Math.round(P.len / 7.5), w = P.len / n; for (const i of range(n)) win(P, w * i + 0.12, w * (i + 1) - 0.12, 18.75, 20.5, 3); course(P, SEAM, 0, P.len, 20.6, 21.38, 0.2); }
  flat(FELT, 137.3, 159.3, 0, 2.3, 18.4); f.quad(FELT, [159.3, Y(18.4), 0], [161.3, Y(18.4), 0], [165, Y(18.4), 33.85], [162.6, Y(18.4), 33.85], UP);
  const S2 = wallAt([162, 33.85], [162, 42.7], [1, 0]), W2 = wallAt([125.7, 42.7], [162, 42.7], [0, 1]), W3 = wallAt([101.8, 39.9], [125.8, 39.9], [0, 1]), N2 = wallAt([101.8, 0.2], [101.8, 39.9], [-1, 0]), J = wallAt([165, 33.85], [162, 33.85], [0, 1]);
  wall(J, BRICK, 0, 3, LOW, 18.4); for (const P of [S2, W2, W3, N2]) { wall(P, BRICK, 0, P.len, LOW, 21.38); cope(P, 0, P.len, 21.38); }
  for (const s of D_ROWS) { for (const i of range(4)) band(N2, 1 + 7.2 * i, 7.6 + 7.2 * i, s); for (const i of range(4)) band(W2, 1.2 + 8.8 * i, 9 + 8.8 * i, s); band(S2, 1, 7.8, s); } band(W3, 1.1, 11.1, 20.3); band(W3, 12.6, 23.1, 20.3);
  f.quad(BRICK, [125.7, Y(LOW), 39.9], [125.7, Y(21.38), 39.9], [125.7, Y(21.38), 42.7], [125.7, Y(LOW), 42.7], [-1, 0, 0]);
  const low = [[108.1, 39.9], [108.1, 44.6], [115.7, 44.4], [120.7, 48.4], [125.7, 42.7], [125.7, 39.9]];
  low.slice(0, 4).forEach((a, i) => { const b = low[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = wallAt(a, b, [(a[1] - b[1]) / l, (b[0] - a[0]) / l]); wall(P, SHEET, 0, l, LOW, 18); cope(P, 0, l, 18); if (l > 6) band(P, 0.8, l - 0.8, 17.2); }); lid(f, low, [116, 42], Y(18), PALE);

  // Roofs: brown-green sedum at the street and round the yards, grey sheet, pale terraces.
  const frame = (hex, x0, x1, z0, z1, s, holes) => { let x = x0; for (const [a, b, c, d] of holes) { flat(hex, x, a, z0, z1, s); flat(hex, a, b, z0, c, s); flat(hex, a, b, d, z1, s); x = b; } flat(hex, x, x1, z0, z1, s); };
  frame(SEDUM, 0, 60.7, 0, 34.7, 27.5, YARDS.slice(0, 2)); flat(SEDUM, 60.7, 61, 1, 34.7, 27.5); wall(wallAt([60.7, 1], [61, 1], [0, -1]), BRICK, 0, 0.3, 24.4, 27.5); f.tri(SEDUM, [0, Y(27.5), 0], [0, Y(27.5), 1.2], [-0.15, Y(27.5), 1.2], UP); frame(SEDUM, 61, 89.65, 1, 37.3, 24.56, YARDS.slice(2, 3)); flat(SEDUM, 63.1, 89.65, 0, 1, 24.56); flat(FELT, 60.7, 63.1, 1, 1.02, 25.3);
  frame(FELT, 101.8, 137.4, 1, 39.9, 21.38, YARDS.slice(3, 4)); flat(FELT, 101.8, 134.8, 0.2, 1, 21.38); frame(FELT, 137.4, 159.3, 2.3, 42.7, 21.38, YARDS.slice(4)); flat(FELT, 125.7, 137.4, 39.9, 42.7, 21.38);
  f.tri(FELT, [159.3, Y(21.38), 2.3], [162.6, Y(21.38), 33.85], [159.3, Y(21.38), 33.85], UP); flat(FELT, 159.3, 162, 33.85, 42.7, 21.38); wall(wallAt([162.6, 33.85], [162, 33.85], [0, 1]), DARK, 0, 0.6, 18.3, 21.38);
  for (const [x0, x1, z0, z1, s] of [[38.6, 48, 1.4, 11, 27.56], [63.6, 78, 1.2, 10.4, 24.62], [63.6, 77.5, 29.8, 36.8, 24.62]]) flat(TERRACE, x0, x1, z0, z1, s);
  for (const [x0, x1, z0, z1, s, h] of [[25.8, 33.2, 6, 22.4, 27.5, 2.3], [27, 31, 24, 32, 27.5, 1.2], [53, 60.2, 6, 20.5, 27.5, 2.3], [54.5, 57, 23, 33, 27.5, 1.2], [80, 82, 23, 33.5, 24.56, 1.3], [83.5, 86, 23, 35, 24.56, 1.3], [127.4, 130.8, 5.5, 22, 21.38, 2.2], [104, 108, 27, 32, 21.38, 1.8], [109, 112.5, 27.5, 34, 21.38, 1.5], [152, 160, 29, 40, 21.38, 2]]) block(SHEET, x0, x1, z0, z1, s, h);
  for (const [x0, x1, z0, z1, s] of [[79, 88.6, 1.6, 21.6, 24.56], [103, 113, 3, 24, 21.38], [113.6, 126.6, 2, 8.6, 21.38], [121, 145, 34.6, 38.4, 21.38], [131.6, 137.6, 7, 22, 21.38], [139, 158, 3.4, 8, 21.38], [152, 158.4, 9, 26.5, 21.38]]) { const n = Math.round((x1 - x0) / 1.9), w = (x1 - x0) / n; for (const i of range(n)) block(CELLS, x0 + w * i + 0.08, x0 + w * (i + 1) - 0.08, z0, z1, s, 0.16); }

  // The yards: grey walls with windows down to a low glass roof between white bars.
  for (const [x0, x1, z0, z1, top, glass] of YARDS) {
    const sides = [wallAt([x0, z0], [x1, z0], [0, 1]), wallAt([x0, z1], [x1, z1], [0, -1]), wallAt([x0, z0], [x0, z1], [1, 0]), wallAt([x1, z0], [x1, z1], [-1, 0])], m = (z0 + z1) / 2, r = glass + 1.2;
    for (const P of sides) { wall(P, PALE, 0, P.len, glass - 0.1, top); cope(P, 0, P.len, top); for (const s of (top > 24 ? ROWS : D_ROWS).filter((v) => v < top && v - H > glass + 1)) win(P, 0.6, P.len - 0.6, s - H, s, Math.round(P.len / 1.6)); }
    for (const [a, n] of [[z0, -1], [z1, 1]]) f.quad(ROOFGLASS, [x0, Y(glass), a], [x1, Y(glass), a], [x1, Y(r), m], [x0, Y(r), m], [0, 0.98, 0.15 * n]); for (const [x, n] of [[x0, -1], [x1, 1]]) f.tri(ROOFGLASS, [x, Y(glass), z0], [x, Y(glass), z1], [x, Y(r), m], [n, 0, 0]);
    const k = Math.round((x1 - x0) / 1.6); for (const i of range(k + 1)) for (const a of [z0, z1]) { const x = x0 + ((x1 - x0) * i) / k; p.limb([x, Y(glass) + 0.04, a], [x, Y(r) + 0.04, m], 0.045, 0.045, BAR, 3); }
    for (const q of [0.33, 0.66, 1]) for (const a of q === 1 ? [z0] : [z0, z1]) { const z = a + (m - a) * q, y = Y(glass + 1.2 * q) + 0.05; p.limb([x0, y, z], [x1, y, z], 0.045, 0.045, BAR, 3); }
  }

  // Shops behind glass between concrete posts.
  for (const [P, list, top, open] of SHOPS) list.forEach((q, i) => {
    const { w, at } = doorOf(q), sill = high(P, ...q) + 0.3; course(P, CONCRETE, q[0], q[1], top, top + 0.5, 0.05); for (const t of [q[0], q[1] - 0.4]) course(P, CONCRETE, t, t + 0.4, LOW, top, 0.05);
    for (const k of range(4)) if (k === 1 && open.includes(i)) win(P, at(k) - w / 2 + 0.04, at(k) + w / 2 - 0.04, high(P, at(k) - 0.6, at(k) + 0.6) + 0.03, top - 0.06, 0, { glass: OAK, door: true, panes: true }); else win(P, at(k) - w / 2 + 0.04, at(k) + w / 2 - 0.04, sill, top - 0.06, 0);
  });

  // The passage up the hill: two terraces of dark steel, a stair between them that follows the ground.
  for (const [x0, x1, end] of DECKS) {
    const under = wallAt([x0, 3.4], [x1, 3.4], [0, -1]); block(DARK, x0, x1, 2.7, end, 9.15, 0.35); flat(TERRACE, x0, x1, 2.75, end, 9.52); wall(under, DARK, 0, x1 - x0, LOW, 9.2); win(under, 0.3, x1 - x0 - 0.3, 7.85, 9, 2);
    const inner = x0 < 92 ? x1 : x0; f.quad(DARK, [inner, Y(LOW), 3.4], [inner, Y(9.2), 3.4], [inner, Y(9.2), end], [inner, Y(LOW), end], [x0 < 92 ? 1 : -1, 0, 0]);
    for (const [a, b] of [[[x0 + 0.1, 2.8], [x1 - 0.1, 2.8]], [[inner, 2.8], [inner, end - 0.1]], [[x0 + 0.1, end - 0.1], [x1 - 0.1, end - 0.1]]]) rail(p, wallAt(a, b, [0, 0]), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), Y(9.52), 0, IRON);
    p.box(0.18, 5, 0.18, DARK, inner + (x0 < 92 ? -0.15 : 0.15), Y(9.2) - 2.5, 2.9);
  }
  for (const i of range(90)) { const z = 1.4 + 0.33 * i, y = Math.max(...[94.3, 95.4, 96.5].flatMap((x) => [p.ground(x, z), p.ground(x, z + 0.33)])) + 0.04; p.box(2.3, 0.8, 0.33, SLAT, 95.4, y - 0.4, z + 0.165); }
  for (const x of [94.25, 96.55]) for (const [a, b] of range(10).map((i) => [1.5 + 2.95 * i, 1.5 + 2.95 * (i + 1)])) { const h = (z) => p.ground(x, z) + 0.08; p.limb([x, h(a) + 1, a], [x, h(b) + 1, b], 0.03, 0.03, BAR, 4); p.limb([x, h(a) - 0.1, a], [x, h(a) + 1, a], 0.025, 0.025, IRON, 4); }
}

/** The terraces in the passage: from x to x, and where the hill meets them. */
const DECKS = [[89.7, 94.1, 7.9], [96.7, 101.8, 10.8]];
const SOLID_N = [[0, 0], [55.7, 0], [55.7, -0.5], [60.7, -0.5], [60.7, 1], [63.1, 1], [63.1, 0], [89.65, 0], [89.65, 37.3], [8, 37.3], Q(END, 13), Q(END)];
const SOLID = [[101.8, 0.2], [129.8, 0.2], [129.8, -0.3], [134.8, -0.3], [134.8, 1], [137.3, 1], [137.3, 0], [161.3, 0], [165, 33.8], [162, 33.9], [162, 42.7], [125.7, 42.7], [120.7, 48.4], [115.7, 44.4], [108.1, 44.6], [108.1, 39.9], [101.8, 39.9]];
export default [{
  name: 'Offices at Hvitfeldtsplatsen', at: [-325, 560], covers: [[-350, 530], [-337, 612], [-350, 650]], gone: [[-350, 625]], origin: [-319.3, 536.7], heading: 256.17, sea: SEA - 0.15, build, fine: true, open: true, unplanted: true, tall: 17, // the map's outlines stand up to 3 m off, so only the rings below stop a bike
  solids: [SOLID_N, SOLID, ...DECKS.map(([a, b, end]) => [[a, 3.4], [b, 3.4], [b, end], [a, end]])],
  fences: [94.25, 96.55].map((x) => [[x - 0.05, 1.5], [x + 0.05, 1.5], [x + 0.05, 31], [x - 0.05, 31]]),
  shops: SHOPS.flatMap(([P, list, top, open]) => open.map((i) => { const { at } = doorOf(list[i]), e = { a: [P(0, 0)[0], P(0, 0)[2]], b: [P(P.len, 0)[0], P(P.len, 0)[2]], len: P.len, n: [P.n[0], P.n[2]] };
    return counter(e, [0, 2, 3].map(at), at(1), Y(top - 0.06), Y(Math.max(top + 0.6, 11.1)), false, { y: Y(top + 0.25), out: 0.1 }); })),
}];
