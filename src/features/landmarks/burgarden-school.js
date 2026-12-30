// Burgårdens gymnasium on Skånegatan: the school of the 1990s along the street, three houses of light yellow brick that step up by a storey towards Scandinavium, a street under glass behind them
// and lower wings round the yard; the aula and the long classroom house of 1938 close it to the north and east.
// Outlines and heights: the city's base map. Roofs: its aerial photo of 2025. Fronts to the street, the north and the yard: an aerial view from the north-west on Wikimedia Commons, taken before the solar cells.
// Guesses: the fronts to the south and to the park, the pitch of the classroom house, and all measures of windows (docs/reference/skanegatan.md).
// Local frame: x from the street, z along it from the northern corner. Heights are metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { wallOf } from './avenyn-parts.js';
import { along, field, ledge, range, DOWN, UP } from './boards.js';
import { rect } from './facade.js';

const YELLOW = paint('#c3b69e', 'brick'), OLD = paint('#a08c6c', 'brick'), BASE = paint('#8f8b84', 'granite'), SHEET = paint('#4d5256', 0), SEAM = paint('#3e4346', 0), SLATE = paint('#575b5e', 'slate'), PALE = paint('#a5a6a3', 0);
const TEAL = paint('#3c4f4e', 0), WHITE = paint('#dfe3e1', 0), GLASS = paint('#5d7078', 'paneLit'), SKY = paint('#4a6f8c', 'pane'), CELLS = paint('#232a36', 0), COPPER = paint('#8fb5a2', 'copper'), STEEL = paint('#6d7376', 0), FRAME = paint('#d5d2c6', 0), CREAM = paint('#d3cfc2', 0);
const SEA = 5, Y = (s) => s - SEA, LOW = 3;
const STEPS = [[0, 37, 21.45], [37, 79, 24.7], [79, 101.8, 27.96]]; // the three houses on the street: from, to, eaves
const DEEP = 12, RISE = 3.1, TILT = RISE / DEEP;

function build(p, f, drop, ground) {
  const g = f.fine ?? f, W = (a, b, n) => wallOf(a, b, n), N = [0, -1], S = [0, 1], E = [1, 0], O = [-1, 0];
  const low = (e) => Math.max(...[0.1, 0.5, 0.9].map((k) => ground(e.a[0] + (e.b[0] - e.a[0]) * k + e.n[0] * 0.5, e.a[1] + (e.b[1] - e.a[1]) * k + e.n[1] * 0.5))) + SEA;
  /** A wall from the ground or s0 to its top, which may slope from s1 at `a` to s2 at `b`. */
  const wall = (hex, e, s1, s2 = s1, s0 = LOW) => { f.quad(hex, [e.a[0], Y(s0), e.a[1]], [e.b[0], Y(s0), e.b[1]], [e.b[0], Y(s2), e.b[1]], [e.a[0], Y(s1), e.a[1]], [e.n[0], 0, e.n[1]]); if (s0 === LOW) { const s = low(e) + 0.5; ledge(f, along(e), BASE, 0, e.len, Y(LOW), Y(s), 0.05); } return e; };
  const roof = (hex, ...q) => f.quad(hex, ...q.map(([x, z, s]) => [x, Y(s), z]), UP);
  const seams = (x0, x1, z0, z1, s, step = 0.6) => { for (const i of range(Math.floor((z1 - z0) / step))) { const z = z0 + step * (i + 0.5); g.quad(SEAM, [x0, Y(s(x0)) + 0.03, z - 0.03], [x1, Y(s(x1)) + 0.03, z - 0.03], [x1, Y(s(x1)) + 0.03, z + 0.03], [x0, Y(s(x0)) + 0.03, z + 0.03], UP); } };
  const pane = { frame: TEAL, fw: 0.05, out: 0.03, bars: [1, 1], bar: TEAL, depth: 0.12, lit: 0.5 };
  /** Rows of windows along a wall: how many, sills, height; m: free at both ends. */
  const rows = (e, n, sills, h, m = 0.8, w = 1.45, o = {}) => { for (const s of sills) if (s > low(e) + 0.4) f.row(e, n, Y(s), w, h, { ...pane, ...o, margin: m }); };

  // The three houses on the street, each under one slope of dark sheet that rises from the street.
  for (const [k, [z0, z1, eave]] of STEPS.entries()) {
    const s = (x) => eave + TILT * x, front = wall(YELLOW, W([0, z0], [0, z1], O), eave), n = Math.round((z1 - z0) / 2.95), P = along(front), corner = k === 2;
    if (!corner) { roof(SHEET, [-0.5, z0 - 0.3, s(-0.5)], [DEEP, z0 - 0.3, s(DEEP)], [DEEP, z1, s(DEEP)], [-0.5, z1, s(-0.5)]); seams(-0.5, DEEP, z0, z1, s); }
    f.quad(SHEET, [-0.5, Y(s(-0.5)) - 0.2, z0 - (k ? 0 : 0.3)], [-0.5, Y(s(-0.5)) - 0.2, z1], [-0.5, Y(s(-0.5)), z1], [-0.5, Y(s(-0.5)), z0 - (k ? 0 : 0.3)], [-1, 0, 0]); f.quad(CREAM, [-0.5, Y(s(-0.5)) - 0.2, z0], [0, Y(eave) - 0.2, z0], [0, Y(eave) - 0.2, z1], [-0.5, Y(s(-0.5)) - 0.2, z1], DOWN);
    wall(YELLOW, W([0, z0], [DEEP, z0], N), eave, s(DEEP), k ? STEPS[k - 1][2] - 0.2 : LOW); wall(YELLOW, W([DEEP, z0], [DEEP, corner ? 103.6 : z1], E), s(DEEP), s(DEEP), 19);
    const top = eave - 2.35; rows(front, n, k ? range(k + 3).map((i) => 10.3 + ((top - 0.55 - 10.3) * i) / (k + 2)) : [14.5, top], 1.6); if (!k) rows(front, n, [10.1], 2.6);
    if (k) for (const i of range(n)) { const t = 0.8 + ((front.len - 1.6) * (i + 0.5)) / n; field(f, P, TEAL, t - 0.2, t + 0.2, Y(eave - 0.75), Y(eave - 0.4), 0.02); }
    // Ground floor: broad openings between piers.
    const m = Math.round((z1 - z0) / 5.6), c = (z1 - z0) / m, y = low(front) + 0.25; for (const i of range(m)) f.window(0, z0 + c * (i + 0.5), -1, 0, Y(y), c - 1.5, 9 - y, { ...pane, frame: TEAL, fw: 0.08, bars: [4, 1], lit: 1 });
    for (const i of range(4)) f.drain(front, 0.4 + ((front.len - 0.8) * i) / 3, Y(LOW), Y(eave - 0.3), { out: 0.12, hex: STEEL });
    if (k) { field(f, P, GLASS, 0.05, 0.95, Y(low(front) + 0.6), Y(eave - 0.3), 0.03); for (const i of range(k + 5)) field(g, P, TEAL, 0.05, 0.95, Y(8 + 3 * i), Y(8.12 + 3 * i), 0.05); const q = along(W([0, z0], [DEEP, z0], N)); field(f, q, GLASS, DEEP - 1.5, DEEP - 0.05, Y(STEPS[k - 1][2] + 0.4), Y(eave + 0.1), 0.03); const e = W([0, z0], [DEEP, z0], N), Q = along(e), b = STEPS[k - 1][2]; f.quad(SHEET, Q(0, Y(b) + 0.02, 0.05), Q(DEEP, Y(b + RISE) + 0.02, 0.05), Q(DEEP, Y(b + RISE) + 0.25, 0.05), Q(0, Y(b) + 0.25, 0.05), Q.n); }
  }
  wall(YELLOW, W([DEEP, 0], [DEEP, 3.4], E), 19); // beside the northern door of the glass street
  { const e = W([0, 0], [DEEP, 0], N), P = along(e); field(f, P, GLASS, 6.3, 7.3, Y(low(e) + 0.6), Y(22.6), 0.03); for (const i of range(9)) field(g, P, TEAL, 6.3, 7.3, Y(7.5 + 1.7 * i), Y(7.6 + 1.7 * i), 0.05); for (const s of [13, 17]) f.window(3.2, 0, 0, -1, Y(s), 0.7, 0.8, pane); } // the northern gable: one upright band of glass
  { const P = along(W([0, 0], [0, 37], O)); ledge(f, P, STEEL, 2, 33, Y(9.5), Y(9.62), 1.9); for (const i of range(9)) { const [x, , z] = P(2.3 + 3.8 * i, 0, 1.8); p.limb([x, Y(9.5), z], P(2.3 + 3.8 * i, Y(11), 0.02), 0.03, 0.03, STEEL, 4); } } // canopy

  // The southern corner is cut off; the southern wing steps down again towards the east.
  const EAVE = 27.96, TOP = EAVE + 1.2, cut = wall(YELLOW, W([0, 101.8], [12.1, 117], [-0.78, 0.62]), EAVE), south = wall(YELLOW, W([12.1, 117], [50, 117], S), EAVE), end = wall(YELLOW, W([50, 117], [77.6, 117], S), 21.64);
  { const ring = [[-0.5, 78.8], [DEEP, 78.8], [DEEP + 0.2, 103.4], [50.2, 103.4], [50.2, 117.4], [11.9, 117.4], [-0.5, 102]], q = ring.map(([x, z]) => [x, Y(x < 0 ? EAVE - 0.5 * TILT : z > 116 ? EAVE : TOP + 1.9), z]);
    f.quad(SHEET, q[0], q[1], q[2], q[6], UP); f.tri(SHEET, q[2], q[5], q[6], UP); f.quad(SHEET, q[2], q[3], q[4], q[5], UP);
    wall(YELLOW, W([DEEP, 103.6], [50, 103.6], N), TOP + 1.85, TOP + 1.85, 19); f.quad(YELLOW, [50, Y(21), 103.6], [50, Y(21), 117], [50, Y(EAVE), 117], [50, Y(TOP + 1.85), 103.6], [1, 0, 0]); f.quad(YELLOW, [50, Y(LOW), 103.6], [50, Y(LOW), 117], [50, Y(21), 117], [50, Y(21), 103.6], [1, 0, 0]);
    for (const [a, b] of [[q[6], q[5]], [q[5], q[4]]]) f.quad(SHEET, [a[0], a[1] - 0.25, a[2]], [b[0], b[1] - 0.25, b[2]], b, a, a[0] < 0 ? [-0.78, 0, 0.62] : [0, 0, 1]); }
  rows(cut, 6, range(5).map((i) => 10.3 + 3.8 * i), 1.6); rows(south, 13, range(5).map((i) => 10.3 + 3.8 * i), 1.6); rows(end, 9, [10.3, 14.1, 17.9], 1.6);
  for (const [e, m] of [[cut, 3], [south, 7], [end, 5]]) f.row(e, m, Y(low(e) + 0.25), e.len / m - 1.5, 9 - low(e) - 0.25, { ...pane, fw: 0.08, bars: [4, 1], margin: 0.2, lit: 1 });
  roof(PALE, [50, 108.6, 21.64], [77.6, 108.6, 21.64], [77.6, 117, 21.64], [50, 117, 21.64]); roof(PALE, [50, 103.6, 23.7], [77.9, 103.6, 23.7], [77.9, 108.6, 23.7], [50, 108.6, 23.7]); wall(YELLOW, W([50, 108.6], [77.6, 108.6], S), 23.7, 23.7, 21.5); wall(YELLOW, W([77.6, 103.6], [77.6, 108.6], E), 23.7); wall(YELLOW, W([77.6, 108.6], [77.6, 117], E), 21.64); wall(YELLOW, W([50, 103.6], [77.6, 103.6], N), 23.7, 23.7, 18);
  for (const x of [60, 63.6, 68, 71.6]) p.box(2.9, 1.3, 2.6, STEEL, x, Y(23.7) + 0.7, 106);

  // The street under glass, north to south and then east, between the houses on the street and the lower wings round the yard.
  const glazed = (e, s0, s1, s2, step = 1.25) => { wall(GLASS, e, s1, s2, s0); const P = along(e), n = Math.round(e.len / step), m = Math.round((s1 - s0) / 1.3); for (const i of range(n + 1)) { const t = Math.min(e.len - 0.08, (e.len * i) / n), h = s1 + ((s2 - s1) * t) / e.len; field(g, P, WHITE, t, t + 0.08, Y(s0), Y(h), 0.04); } for (const j of range(m + 1)) { const s = Math.min(s0 + 1.3 * j, Math.min(s1, s2) - 0.1); field(g, P, WHITE, 0, e.len, Y(s), Y(s + 0.08), 0.05); } };
  glazed(W([DEEP, 3.4], [18.7, 3.4], N), LOW, 19.3, 19.3); glazed(W([18.7, 3.4], [23.7, 3.4], N), LOW, 22.47, 20.19); glazed(W([18.7, 3.4], [18.7, 99.5], O), 19.3, 22.47, 22.47, 1.9); glazed(W([18.7, 99.6], [74.2, 99.6], S), 18.7, 22.47, 22.47, 1.9); glazed(W([74.2, 94.6], [74.2, 99.6], E), LOW, 20.19, 22.47);
  roof(SHEET, [DEEP, 3.4, 19.3], [18.7, 3.4, 19.3], [18.7, 103.6, 19.3], [DEEP, 103.6, 19.3]); roof(SHEET, [18.7, 99.6, 18.8], [77.6, 99.6, 18.8], [77.6, 103.6, 18.8], [18.7, 103.6, 18.8]); wall(YELLOW, W([77.6, 99.6], [77.6, 103.6], E), 18.8); wall(YELLOW, W([74.2, 99.6], [77.6, 99.6], N), 18.8);
  roof(SKY, [18.7, 3.4, 22.47], [23.7, 3.4, 20.19], [23.7, 94.6, 20.19], [18.7, 99.6, 22.47]); roof(SKY, [18.7, 99.6, 22.47], [23.7, 94.6, 20.19], [74.2, 94.6, 20.19], [74.2, 99.6, 22.47]);
  wall(WHITE, W([23.7, 3.4], [23.7, 94.6], E), 20.19, 20.19, 19.8); wall(WHITE, W([23.7, 94.6], [70.7, 94.6], N), 20.19, 20.19, 19.8); // its low edge above the wings
  { const s = (d) => 22.5 - 0.456 * d; for (const i of range(52)) { const z = 3.4 + 1.78 * i; g.quad(WHITE, [18.7, Y(s(0)), z], [23.7, Y(s(5)), z], [23.7, Y(s(5)), z + 0.12], [18.7, Y(s(0)), z + 0.12], UP); } for (const i of range(29)) { const x = 24 + 1.76 * i; g.quad(WHITE, [x, Y(s(0)), 99.6], [x, Y(s(5)), 94.6], [x + 0.12, Y(s(5)), 94.6], [x + 0.12, Y(s(0)), 99.6], UP); }
    for (const d of [0, 1.65, 3.3, 4.85]) { g.quad(WHITE, [18.7 + d, Y(s(d)), 3.4], [18.82 + d, Y(s(d)), 3.4], [18.82 + d, Y(s(d)), 99.6 - d], [18.7 + d, Y(s(d)), 99.6 - d], UP); g.quad(WHITE, [18.7 + d, Y(s(d)), 99.6 - d], [74.2, Y(s(d)), 99.6 - d], [74.2, Y(s(d)), 99.48 - d], [18.7 + d, Y(s(d)), 99.48 - d], UP); } }

  // The lower wings: along the yard's western and southern sides, and the flat link to the aula.
  roof(SHEET, [23.7, 1.9, 19.9], [33.7, 1.9, 18.5], [33.7, 94.6, 18.5], [23.7, 94.6, 19.9]); seams(23.7, 33.7, 2, 85, (x) => 19.9 - 0.14 * (x - 23.7)); roof(SHEET, [33.7, 84.9, 18.5], [70.9, 84.9, 18.5], [70.9, 94.6, 19.9], [33.7, 94.6, 19.9]);
  const west = wall(YELLOW, W([33.3, 25], [33.3, 85.3], E), 18.5), yard = wall(YELLOW, W([33.3, 85.3], [70.7, 85.3], N), 18.5), north = wall(YELLOW, W([23.7, 1.9], [33.3, 1.9], N), 19.9, 18.5); wall(YELLOW, W([33.3, 1.9], [33.3, 5], E), 18.5); wall(YELLOW, W([33.3, 5], [33.3, 25], E), 18.5, 18.5, 17.5); wall(YELLOW, W([70.7, 85.3], [70.7, 94.6], E), 18.5, 19.9); wall(YELLOW, W([70.7, 94.6], [74.2, 94.6], N), 20.19); wall(YELLOW, W([23.7, 1.9], [23.7, 3.4], O), 19.9);
  rows(west, 16, [7.2, 11.2, 15.2], 1.5, 1.5); rows(yard, 10, [7.2, 11.2, 15.2], 1.5, 1.5); rows(north, 2, [7.6, 11.4], 1.5, 1.2);
  const link = [W([33.3, 5], [43.2, 5], N), W([33.3, 25], [43.2, 25], S)]; for (const e of link) { wall(YELLOW, e, 17.6); f.row(e, 3, Y(low(e) + 0.2), 2.2, 2.8, { ...pane, bars: [2, 1], margin: 0.4, lit: 1 }); rows(e, 4, [13], 1.5, 0.8); } roof(SHEET, [33.3, 5, 17.6], [43.2, 5, 17.6], [43.2, 25, 17.6], [33.3, 25, 17.6]);
  p.box(3, 1, 2.2, STEEL, 38, Y(17.6) + 0.5, 14); p.box(1.4, 0.9, 1.4, CREAM, 37, Y(17.6) + 0.45, 8.5);

  // 1938: the aula under its low pitched roof, tall narrow windows in both long sides.
  { const x0 = 43.2, x1 = 80.4, z0 = 4, z1 = 25, m = 14.5, e0 = 18.28, r = 21.42, n = wall(OLD, W([x0, z0], [x1, z0], N), e0), s = wall(OLD, W([x0, z1], [x1, z1], S), e0);
    f.tri(OLD, [x0, Y(e0), z0], [x0, Y(e0), z1], [x0, Y(r), m], [-1, 0, 0]); f.quad(OLD, [x0, Y(LOW), z0], [x0, Y(LOW), z1], [x0, Y(e0), z1], [x0, Y(e0), z0], [-1, 0, 0]); wall(OLD, W([x1, z0], [x1, m], E), e0, r); wall(OLD, W([x1, m], [x1, 16], E), r, r - ((r - e0) * (16 - m)) / (z1 - m)); 
    roof(SLATE, [x0 - 0.3, z0 - 0.4, e0 - 0.1], [x1 + 0.3, z0 - 0.4, e0 - 0.1], [x1 + 0.3, m, r + 0.03], [x0 - 0.3, m, r + 0.03]); roof(SLATE, [x0 - 0.3, m, r + 0.03], [x1 + 0.3, m, r + 0.03], [x1 + 0.3, z1 + 0.4, e0 - 0.1], [x0 - 0.3, z1 + 0.4, e0 - 0.1]);
    for (const [z, d] of [[z0, -1], [z1, 1]]) { f.quad(COPPER, [x0 - 0.3, Y(e0) - 0.3, z + 0.4 * d], [x1 + 0.3, Y(e0) - 0.3, z + 0.4 * d], [x1 + 0.3, Y(e0) - 0.08, z + 0.4 * d], [x0 - 0.3, Y(e0) - 0.08, z + 0.4 * d], [0, 0, d]); f.quad(CREAM, [x0, Y(e0) - 0.3, z], [x1, Y(e0) - 0.3, z], [x1, Y(e0) - 0.3, z + 0.4 * d], [x0, Y(e0) - 0.3, z + 0.4 * d], DOWN); f.quad(COPPER, [x0 - 0.32, Y(e0) - 0.3, z + 0.4 * d], [x0 - 0.32, Y(e0) - 0.08, z + 0.4 * d], [x0 - 0.32, Y(r) + 0.05, m], [x0 - 0.32, Y(r) - 0.18, m], [-1, 0, 0]); }
    f.row(n, 10, Y(10), 1.05, 6.4, { ...pane, frame: FRAME, bar: FRAME, bars: [1, 5], margin: 3 }); f.row(s, 10, Y(10), 1.05, 6.4, { ...pane, frame: FRAME, bar: FRAME, bars: [1, 5], margin: 3 }); f.window(x0, 11, -1, 0, Y(17.9), 0.9, 0.9, { ...pane, frame: FRAME }); for (const [x, z] of [[50, 17], [73, 12.5]]) p.box(1.3, 1.5, 1.3, COPPER, x, Y(21) + 0.3, z); }

  // 1938: the classroom house along the park, five storeys of brown-yellow brick under a pitched roof.
  { const x0 = 80.4, x1 = 100.6, z0 = 15.8, z1 = 91.2, m = 90.5, e = 25.81, r = 29.2, a = wall(OLD, W([x0, z0], [x0, z1], O), e), b = wall(OLD, W([x1, z0], [x1, z1], E), e);
    for (const [z, d] of [[z0, N], [z1, S]]) { const q = wall(OLD, W([x0, z], [x1, z], d), e); f.tri(OLD, [x0, Y(e), z], [x1, Y(e), z], [m, Y(r), z], [0, 0, d[1]]); rows(q, 3, range(5).map((i) => 8.9 + 3.42 * i), 1.75, 5, 1.6, { frame: FRAME, bar: FRAME }); f.window(m, z, 0, d[1], Y(26.2), 2.2, 2.6, { ...pane, arch: true, frame: FRAME, bar: FRAME, bars: [2, 2] });
      for (const [u, v] of [[x0, m], [x1, m]]) { const k = Math.sign(u - v) * 0.45, t = z + 0.33 * d[1]; f.quad(COPPER, [u + k, Y(e) - 0.4, t], [v, Y(r) - 0.15, t], [v, Y(r) + 0.06, t], [u + k, Y(e) - 0.18, t], [0, 0, d[1]]); } }
    for (const [x, d] of [[x0, -1], [x1, 1]]) { roof(SLATE, [x + 0.45 * d, z0 - 0.3, e - 0.17], [m, z0 - 0.3, r + 0.03], [m, z1 + 0.3, r + 0.03], [x + 0.45 * d, z1 + 0.3, e - 0.17]); f.quad(COPPER, [x + 0.45 * d, Y(e) - 0.4, z0 - 0.3], [x + 0.45 * d, Y(e) - 0.4, z1 + 0.3], [x + 0.45 * d, Y(e) - 0.17, z1 + 0.3], [x + 0.45 * d, Y(e) - 0.17, z0 - 0.3], [d, 0, 0]); f.quad(CREAM, [x, Y(e) - 0.38, z0], [x, Y(e) - 0.38, z1], [x + 0.45 * d, Y(e) - 0.38, z1], [x + 0.45 * d, Y(e) - 0.38, z0], DOWN); }
    // The entrance from the yard under a slab, with the row of windows broken there.
    const at = 56, door = (i, n) => Math.abs((i + 0.5) / n * (z1 - z0 - 2) + z0 + 1 - at) < 2.3, w = { ...pane, frame: FRAME, bar: FRAME, bars: [1, 1] };
    for (const [q, face] of [[a, 1], [b, 0]]) for (const i of range(6)) f.row(q, 20, Y(i ? 8.95 + 3.42 * (i - 1) : 7.05), 1.85, i ? 1.85 : 0.8, { ...w, margin: 1, skip: (k) => face && (k + 0.5) * ((z1 - z0 - 2) / 20) + z0 + 1 < (i < 4 ? 26 : i < 5 ? 20 : 0) || (face && i < 2 && door(k, 20)) });
    f.window(x0, at, -1, 0, Y(low(a) + 0.15), 3.2, 3.1, { ...pane, frame: FRAME, bars: [3, 1], lit: 1 }); f.block(x0, at, -1, 0, 5.4, Y(10.7), Y(11), 2.2, COPPER); p.steps(x0 - 0.03, at, -1, 0, 4.2, 0.15, 1.2);
    for (const i of range(4)) f.drain(a, 1 + ((a.len - 2) * i) / 3, Y(LOW), Y(e) - 0.4, { out: 0.12, hex: COPPER });
    for (const [z, h] of [[27, 6], [47, 2.4], [63, 2.2], [81, 3.4]]) { p.box(2, 1.9, h, COPPER, m + (h > 3 ? 1.2 : 0), Y(r) - 0.2, z); } for (const z of [32, 38, 44, 58, 64]) { const x = 84.2, y = (v) => Y(e) - 0.17 + ((v - x0 + 0.45) * (r - e + 0.2)) / (m - x0 + 0.45) + 0.08; g.quad(SKY, [x - 1, y(x - 1), z - 1], [x + 1, y(x + 1), z - 1], [x + 1, y(x + 1), z + 1], [x - 1, y(x - 1), z + 1], [-0.4, 1, 0]); } }

  // Solar cells as they lay in 2025, on the slopes towards the street and the south.
  const cells = (x0, x1, z0, z1, s) => { const n = Math.round((z1 - z0) / 1.75); for (const i of range(n)) { const a = z0 + ((z1 - z0) * i) / n, b = a + (z1 - z0) / n - 0.08; f.quad(CELLS, [x0, Y(s(x0)) + 0.14, a], [x1, Y(s(x1)) + 0.14, a], [x1, Y(s(x1)) + 0.14, b], [x0, Y(s(x0)) + 0.14, b], UP); } };
  seams(-0.4, DEEP, 79, 101.8, (x) => EAVE + TILT * x);
  { const fall = (z) => 31.06 - (3.1 * (z - 103.4)) / 14; for (const [a, b] of [[17, 31], [36, 48]]) for (const i of range(Math.round((b - a) / 1.1))) { const x = a + 1.1 * i; f.quad(CELLS, [x, Y(fall(106)) + 0.14, 106], [x + 1.03, Y(fall(106)) + 0.14, 106], [x + 1.03, Y(fall(116)) + 0.14, 116], [x, Y(fall(116)) + 0.14, 116], UP); }
    const c = (t, d) => [-0.4 + 0.624 * t + 0.782 * d, Y(EAVE + 0.345 * d) + 0.14, 102 + 0.782 * t - 0.624 * d]; for (const i of range(8)) f.quad(CELLS, c(5.4 + 1.1 * i, 0.8), c(6.43 + 1.1 * i, 0.8), c(6.43 + 1.1 * i, 4.8), c(5.4 + 1.1 * i, 4.8), UP); } // the cut corner and the southern wing
  const slope = (k) => (x) => STEPS[k][2] + TILT * x; cells(1, 8.6, 8, 21.6, slope(0)); cells(1, 8.6, 22, 35.6, slope(0)); cells(1, 4.4, 43, 56, slope(1)); cells(4.6, 8.4, 51.6, 56, slope(1)); cells(1, 8.6, 57, 66, slope(1)); cells(1, 8.6, 66.6, 74, slope(1));
}

// The map's outlines are up to 3.7 m smaller than the base map's houses.
const SOLIDS = [rect(0, DEEP, 0, 101.8), rect(DEEP, 23.7, 3.4, 103.6), rect(23.7, 33.3, 1.9, 94.6), rect(33.3, 70.7, 85.3, 94.6), rect(33.3, 43.2, 5, 25), rect(43.2, 80.4, 4, 25), rect(74.2, 77.6, 99.6, 103.6), rect(80.4, 100.6, 15.8, 91.2)];

export default [{ name: 'Burgårdens gymnasium', at: [1165, 700], also: [[1165, 770], [1240, 730]], origin: [1147.2, 672.4], heading: 6.94, sea: SEA - 0.15, fine: true, solids: SOLIDS, build }];
