// The stepped houses at Lilla Glasmästaregatan: three white ones up the hill, and below them a long one like a comb with a tower
// beside it. Outlines and heights off the city's base map, steps and slopes of the roofs off its aerial photo of 2025, the colour of the walls off those of 2015 to
// 2021; docs/reference/buras.md says what is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, wall } from './facade.js';
import { piece } from './lyckholms.js';
import { at } from './school-jarntorget.js';

const PALE = paint('#cfcdc6', 'brick'), YELLOW = paint('#b5a780', 'brick'), FELT = paint('#7e736b', 18), RIM = paint('#c6c8c3', 0), WHITE = paint('#d6d5cd', 0), GLASS = paint('#9fb4b8', 0), IRON = paint('#4b4744', 0), PLANT = paint('#aeb1b0', 0), CONCRETE = paint('#a8a59c', 0);

const HILL = { origin: [1459.4, 2450.4], heading: -2 }, COURT = { origin: [1441.7, 2668.2], heading: 13.4 };
/** The car park in front of the comb: level with the lane at its upper end, a storey above the grass at the other. */
const DECK = [[8, -4.6], [54.2, -4.6], [54, 9.2], [7.7, 8.4]];
/** The comb: a point `u` along a wing and `v` in from its outer eave; the ends of each wing and of its teeth. */
const LEAN = 1.1666, WINGS = [
  { F: (u, v) => [u, -5.4 - v], ends: [0.1, 58.5], teeth: [[0.2, 15.5], [21.5, 34.7]] },
  { F: (u, v) => [u * Math.cos(LEAN) + (50.7 - v) * Math.sin(LEAN), -u * Math.sin(LEAN) + (50.7 - v) * Math.cos(LEAN)], ends: [38.5, 91.4], teeth: [[33.5, 46.4], [56.6, 67.3], [77.4, 88.8]] },
], TIP = 20.3; // how far in the teeth reach
export default [
  { ...HILL, name: 'Stepped house 1', at: [1472, 2440], door: [21, -10], build: (p, f, drop) => hill(p, f, drop, 0, 0, 45.4) },
  { ...HILL, name: 'Stepped house 2', at: [1443, 2473], door: [-29, 25], build: (p, f, drop) => hill(p, f, drop, -27.6, 30.4, 44.9) },
  { ...HILL, name: 'Stepped house 3', at: [1502, 2460], door: [54, 0], build: hillEast },
  { ...COURT, name: 'Stepped comb', at: [1500, 2620], door: [30, -3.5], deck: { ring: DECK, y: 0.3 }, solids: WINGS.flatMap(({ F, ends, teeth }) => [[...ends, 0, 9], ...teeth.map((t) => [...t, 8.5, TIP])].map(([a, b, c, d]) => [F(a, c), F(b, c), F(b, d), F(a, d)])), build: comb },
  { ...COURT, name: 'Stepped tower', at: [1440, 2620], door: [10, -34], build: tower },
];

const pane = { frame: WHITE, bar: WHITE, fw: 0.08, out: 0.02, depth: 0.12, bars: [1, 0], lit: 0.3 };

/** A box with a flat roof behind a low pale rim. */
export function flat(p, f, ring, y0, y1, wall, roof = FELT, rim = RIM, high = 0.3) {
  f.walls(ring, y0, y1, wall); p.prism(ring, y1 - 0.05, y1, wall, roof);
  for (const e of edges(ring)) piece(p, e, 0, e.len, y1 - 0.12, y1 + high, 0.22, 0.05, rim);
}
/** Balconies above each other on a wall: a slab and a front of sheet or glass. */
export function balconies(p, e, u, w, ys, front, deep = 1.4, slab = RIM) {
  for (const y of ys) {
    piece(p, e, u - w / 2, u + w / 2, y - 0.18, y, 0, deep, slab); piece(p, e, u - w / 2, u + w / 2, y, y + 1, 0.05 - deep, deep, front);
    for (const s of [-1, 1]) piece(p, e, ...[u + s * (w / 2 - 0.05), u + (s * w) / 2].sort((a, b) => a - b), y, y + 1, 0, deep - 0.05, front);
  }
}
/** Windows on several floors: `n` in a row, the sills at `ys`. */
export const floors = (f, e, n, ys, w, h, o) => { for (const y of ys) f.row(e, n, y, w, h, o); };
export const vents = (p, y, ...spots) => { for (const [x, z] of spots) p.box(0.9, 0.7, 0.9, PLANT, x, y + 0.35, z); };

/** The sills of the floors that fit under a roof at `top`. */
const sills = (top) => [0.9, 3.8, 6.7, 9.6, 12.5].filter((y) => y + 1.6 < top);

/** Four floors in the middle, three round it: every part has its own flat roof. `u`, `v` = where the house stands, `zero` = the ground above the sea. */
function hill(p, f, drop, u, v, zero) {
  const R = (a, b, c, d) => rect(a + u, b + u, c + v, d + v), LOW = 55.1 - zero, HIGH = 57.6 - zero, TOP = 58.3 - zero;
  const north = R(7, 19.5, -21.4, -14), wide = R(7, 19.5, -14.2, -3.9), tall = R(3.4, 15.6, -11, 5.1), west = R(-0.2, 3.5, -11, -0.9);
  flat(p, f, north, -drop, LOW, PALE); flat(p, f, west, -drop, LOW, PALE); flat(p, f, wide, -drop, HIGH, PALE); flat(p, f, tall, -drop, TOP, PALE);
  vents(p, HIGH, [u + 14.5, v - 12.6]); vents(p, TOP, [u + 5.6, v - 9.6], [u + 9.6, v - 6.8], [u + 7.5, v - 1]);
  const N = edges(north), W = edges(west), T = edges(tall), M = edges(wide);
  floors(f, N[0], 3, sills(LOW), 1.5, 1.35, { ...pane, margin: 1.5 }); floors(f, N[1], 2, sills(LOW), 1.5, 1.35, pane); floors(f, M[1], 3, sills(HIGH), 1.5, 1.35, pane);
  floors(f, W[3], 3, sills(LOW), 1.3, 1.35, { ...pane, skip: (i) => i === 1 }); floors(f, T[2], 4, sills(TOP), 1.6, 1.35, { ...pane, margin: 0.4 }); f.window(...at(T[0], 1.8), 0, -1, 9.6, 1.3, 1.35, pane);
  const slabs = [0.2, 3.1, 6];
  balconies(p, W[3], 5.6, 3.4, slabs, GLASS); balconies(p, M[2], 1.9, 3.6, [...slabs, 8.9], GLASS, 2.2); balconies(p, N[3], N[3].len - 1.9, 3.6, slabs, GLASS); balconies(p, T[1], T[1].len - 2, 3.4, [...slabs, 8.9], GLASS, 1.5);
}

/** The third of them stands the other way round. */
function hillEast(p, f, drop) {
  const zero = 43.4, LOW = 55.2 - zero, HIGH = 57.6 - zero, TOP = 58.3 - zero;
  const north = rect(41.8, 52.2, -6, 0.5), corner = rect(39.8, 48.5, -2, 5), side = rect(48.3, 52.1, 0.4, 11.6), tall = rect(39.6, 48.4, 0.4, 16.8), west = rect(32.6, 39.8, 4.4, 14.5), south = rect(36.3, 46.7, 14, 20.5);
  for (const r of [north, side]) flat(p, f, r, -drop, LOW, PALE);
  for (const r of [corner, west, south]) flat(p, f, r, -drop, HIGH, PALE);
  flat(p, f, tall, -drop, TOP, PALE); vents(p, TOP, [43, 2.2], [46.5, 3], [44, 10]);
  const N = edges(north), S = edges(south), W = edges(west), D = edges(side);
  floors(f, N[0], 3, sills(LOW), 1.5, 1.35, pane); floors(f, N[1], 2, sills(LOW), 1.5, 1.35, pane); floors(f, D[1], 3, sills(LOW), 1.5, 1.35, pane); floors(f, S[2], 3, sills(HIGH), 1.6, 1.35, pane);
  floors(f, W[3], 3, sills(HIGH), 1.5, 1.35, { ...pane, skip: (i) => i === 1 }); for (const y of sills(HIGH)) f.window(34.4, 14.5, 0, 1, y, 1.4, 1.35, pane); // the rest of that wall is behind the southern part
  const slabs = [3.1, 6, 8.9];
  balconies(p, W[3], 5, 3, slabs, GLASS); balconies(p, S[1], 4.8, 3, slabs, GLASS, 1.6); balconies(p, D[2], 1.9, 3.4, slabs, GLASS, 1.8); balconies(p, N[3], 2, 3.4, slabs, GLASS, 1.8);
}

/**
 * One wing of the comb. Along the outer wall runs a slope that rises to the ridges; towards the court narrow slopes fall the other way, with an
 * upright strip of glass between them.
 */
function wing(p, f, drop, { F, ends: [u0, u1], teeth }) {
  const E = 55.8 - 41.7, rows = [-1.9, 0.95, 3.8, 6.65, 9.5, 12.2];
  const P = (u, v, y) => { const [x, z] = F(u, v); return [x, y, z]; }, S = (v) => E + 0.27 * v;
  const way = (u, v) => { const [a, b] = [F(0, 0), F(u, v)]; return [b[0] - a[0], 0, b[1] - a[1]]; };
  /** A wall from a to b, both [u, v], that looks towards `out`, also [u, v]. */
  const side = (a, b, out) => {
    const A = F(...a), B = F(...b), len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / len, (A[0] - B[0]) / len], o = way(...out);
    return n[0] * o[0] + n[1] * o[2] < 0 ? { a: B, b: A, n: n.map((q) => -q), len } : { a: A, b: B, n, len };
  };
  const roof = (a, b, v0, y0, v1, y1) => f.quad(FELT, P(a, v0, y0), P(b, v0, y0), P(b, v1, y1), P(a, v1, y1), [0, 1, 0]), rim = (a, b) => p.limb(a, b, 0.12, 0.12, RIM, 4);
  // Walls drawn with `f`, so that the windows are set back in them.
  const brick = (...e) => wall(f, side(...e), -drop, E, YELLOW);
  brick([u0, 0], [u1, 0], [0, -1]); brick([u0, 9], [u1, 9], [0, 1]); brick([u0, 0], [u0, 9], [-1, 0]); brick([u1, 0], [u1, 9], [1, 0]); roof(u0, u1, -0.3, E, 6.5, S(6.5)); roof(u0, u1, 6.5, S(6.5), 9, E + 0.5);
  for (const [v, y] of [[-0.3, E], [6.5, S(6.5)], [9, E + 0.5]]) rim(P(u0, v, y), P(u1, v, y));
  for (const [u, s] of [[u0, -1], [u1, 1]]) { f.tri(YELLOW, P(u, 0, E), P(u, 6.5, E), P(u, 6.5, S(6.5)), way(s, 0)); f.quad(YELLOW, P(u, 6.5, E), P(u, 9, E), P(u, 9, E + 0.5), P(u, 6.5, S(6.5)), way(s, 0)); }
  f.quad(YELLOW, P(u0, 9, E), P(u1, 9, E), P(u1, 9, E + 0.5), P(u0, 9, E + 0.5), way(0, 1));
  const slabs = (ys) => ys.map((y) => y - 0.75), outer = side([u0, 0], [u1, 0], [0, -1]), n = Math.round(outer.len / 3.6);
  floors(f, outer, n, rows, 1.7, 1.4, pane);
  for (let i = 1; i < n; i += 3) balconies(p, outer, ((i + 0.5) * outer.len) / n, 3.2, slabs(rows), WHITE, 1.3);
  const T = TIP, RIDGE = S(13), LIP = RIDGE - 0.8, STEP = LIP - 1.5, inner = rows.slice(1);
  teeth.forEach(([a, b], k) => {
    brick([a, T], [b, T], [0, 1]); brick([a, 8.5], [a, T], [-1, 0]); brick([b, 8.5], [b, T], [1, 0]); if (a < u0 - 0.2) brick([a, 8.5], [u0, 8.5], [0, -1]); roof(a, b, 6, S(6), 13, RIDGE); roof(a, b, 13, RIDGE, 16.6, LIP); roof(a, b, 16.6, STEP, T, E + 0.05);
    f.quad(YELLOW, P(a, 16.6, STEP), P(b, 16.6, STEP), P(b, 16.6, LIP), P(a, 16.6, LIP), way(0, 1)); f.row(side([a, 16.6], [b, 16.6], [0, 1]), 3, STEP + 0.35, 2.6, 0.85, { ...pane, bars: [2, 0] });
    for (const [v, y] of [[13, RIDGE], [16.6, LIP], [T, E + 0.05]]) rim(P(a, v, y), P(b, v, y));
    for (const [u, s] of [[a, -1], [b, 1]]) {
      for (const [v0, y0, v1, y1] of [[6.5, S(6.5), 13, RIDGE], [13, RIDGE, 16.6, LIP], [16.6, STEP, T, E + 0.05]]) { f.quad(YELLOW, P(u, v0, E), P(u, v1, E), P(u, v1, y1), P(u, v0, y0), way(s, 0)); rim(P(u, v0, y0), P(u, v1, y1)); }
      floors(f, side([u, 9.4], [u, T], [s, 0]), 3, inner, 1.3, 1.35, { ...pane, skip: (i) => i === 1 });
    }
    const tip = side([a, T], [b, T], [0, 1]); floors(f, tip, 4, inner, 1.6, 1.4, { ...pane, margin: 0.6 }); balconies(p, tip, tip.len / 2, tip.len * 0.46, slabs(inner), WHITE);
    for (let i = 0; i < 4; i++) { const v = i % 2 ? 11.4 : 8.6, [x, z] = F(a + ((i + 0.5 + (k % 2) * 0.2) * (b - a)) / 4.4, v); p.box(0.9, 0.9, 0.9, PLANT, x, S(v) + 0.3, z); }
  });
  for (let i = 0; i + 1 < teeth.length; i++) floors(f, side([teeth[i][1], 9], [teeth[i + 1][0], 9], [0, 1]), 2, inner, 1.4, 1.4, pane);
}

/** Five floors: a wing along the lane and one up the slope at an angle to it, with three teeth each; they share the one in the corner. */
function comb(p, f, drop) {
  for (const one of WINGS) wing(p, f, drop, one);
  p.prism(DECK, -drop, 0.3, CONCRETE, CONCRETE); for (const e of edges(DECK).slice(1)) { for (let u = 1; u < e.len; u += 2.4) piece(p, e, u - 0.04, u + 0.04, 0.3, 1.3, 0.14, -0.06, IRON); for (const y of [0.8, 1.28]) piece(p, e, 0, e.len, y, y + 0.06, 0.13, -0.07, IRON); }
  for (let x = 9.5; x < 53; x += 2.5) p.box(0.1, 0.012, 5, WHITE, x, 0.306, 5.8);
}

/** Six floors in two blocks that are shifted against each other, lower parts on all four sides, on a base of one floor. */
function tower(p, f, drop) {
  const zero = 41.9, TOP = 61.6 - zero, LOW = 58.8 - zero, west = rect(4.1, 14.4, -56.6, -43.7), east = rect(9.6, 17.3, -52.2, -39.9), sides = [rect(0.4, 4.2, -56, -46), rect(17.2, 21.1, -52.2, -41.6)], south = rect(5.8, 15.5, -43.8, -36.2), north = rect(4.5, 14.2, -64.2, -56.5);
  flat(p, f, west, -drop, TOP, YELLOW); flat(p, f, east, -drop, TOP + 0.4, YELLOW); for (const r of [...sides, south, north]) flat(p, f, r, -drop, LOW, YELLOW);
  for (const [r, top] of [[rect(0.6, 20.2, -71, -56.4), 44.5], [rect(6, 15, -33.3, -27.8), 46.6], [rect(8, 13, -36.3, -33.2), 45.1]]) flat(p, f, r, -drop, top - zero, YELLOW);
  vents(p, TOP, [7, -53], [6.8, -46.5]); vents(p, TOP + 0.4, [11.6, -50], [12, -46.6], [14.6, -43]);
  const rows = [0.95, 3.8, 6.65, 9.5, 12.35, 15.2], upper = rows.slice(1), slabs = rows.map((y) => y - 0.75), S = edges(south), N = edges(north), W = edges(sides[0])[3], E = edges(sides[1])[1];
  for (const e of [W, E]) { floors(f, e, 3, rows, 1.4, 1.4, { ...pane, skip: (i) => i === 1 }); balconies(p, e, e.len / 2, 3.4, slabs, WHITE); }
  for (const e of [S[2], N[0]]) floors(f, e, 3, upper, 1.5, 1.4, pane);
  for (const e of [N[1], N[3], S[1], S[3]]) floors(f, e, 2, upper, 1.2, 1.4, pane);
  balconies(p, S[2], S[2].len / 2, 3.2, slabs.slice(1), WHITE);
}
