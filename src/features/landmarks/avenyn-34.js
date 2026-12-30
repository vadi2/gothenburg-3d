// Kungsportsavenyn 24 to 34, the long block between Kristinelundsgatan and Engelbrektsgatan. No. 34 at the southern corner (Helge Zimdal, 1962): offices and
// flats in slabs of pale polished concrete with teak windows, bays and stacks of balconies on both streets, a first floor behind upright teak posts. North of it offices of
// the same height with bands of windows. No. 34 and its neighbour are read off a photograph in the city's book on its modern buildings (docs/reference/kungsportsavenyn.md),
// bays, outline and eave come from the city's base map, roofs and yard from its aerial photo of 2025. Guesses: the white offices north of x = -21, the fronts on Lorensbergsgatan and Kristinelundsgatan, the yard, the shops. Local frame: +x along the avenue towards the north,
// z = -20 its building line, +z into the block. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { kerb, rail, shift } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, lid } from './facade.js';
import { counter } from './haga-dragonen.js';

const SLAB = paint('#b7b4ab', 0), JOINT = paint('#a19e97', 0), TEAK = paint('#7a5a3f', 'wood'), WHITE = paint('#cfcfca', 0), BEIGE = paint('#b9ad92', 0), RIB = paint('#8d8778', 0), DARK = paint('#37302c', 0), BROWN = paint('#4a4039', 0);
const GLASS = paint('#4d5c62', 'paneLit'), VOID = paint('#2a2c2e', 'pane'), OAK = paint('#4f3b2e', 'wood'), COPPER = paint('#9fc4b2', 'roofing'), GREY = paint('#7e8388', 'roofing'), PALE = paint('#b3bcc6', 'roofing'), CELLS = paint('#2f363d', 'pane'), PIPE = paint('#77736c', 0);

const SEA = 9, Y = (s) => s - SEA, E = 29.8, SHOP = 13.1, ROWS = [17.55, 20.6, 23.65, 26.7];
const RING = [[-62.7, -19.5], [59.9, -20.3], [59.9, 19], [-60.1, 19.8], [-62.9, 17.1]];
const YARD = [[-51.7, -7.2], [38.5, -7.2], [38.5, 0.5], [2, 0.5], [-8, 3.3], [-51.7, 3.3]];
const W = edges(RING), AV = W[0], KR = W[1], LO = W[2], EN = W[4], T = (x) => x + 62.7;
/** Shops: wall, from and to along it, panes, which of them is the door, ground there. */
const SHOPS = [
  [AV, T(-61.5), T(-52.5), 4, 1, 9.55], [AV, T(-51.5), T(-43.5), 4, 2, 9.55], [AV, T(-42.5), T(-34.5), 4, 1, 9.55], [AV, T(-33.2), T(-22), 4, 2, 9.5], ...range(5).map((i) => [AV, T(-20.6 + 16.1 * i), T(-6.4 + 16.1 * i), 5, i % 2 ? 1 : 3, [9.2, 9.27, 9.17, 9.17, 9.0][i]]),
  [KR, 2, 13, 4, 2, 8.75], [EN, 6, 16.5, 4, 1, 9.0], [EN, 24, 35.5, 4, 2, 9.5],
];
const middles = ([, t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);

function build(p, f, drop) {
  const foot = Math.min(-drop, -1.2), [A, K, L, , N] = W.map(along);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: TEAK, bar: TEAK, fw: 0.07, out: 0.02, bars: [0, 0], thick: 0.05, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  /** A piece of wall standing `d` out from s0 to s1, with its sides, underside and top; returns its front, the distances along it counted as on the wall. */
  const bay = (P, t0, t1, d, s0, s1, hex) => { course(P, hex, t0, t1, s0, s1, d); return shift(P, d); };
  /** Band of windows from t0 to t1, one pane every `step` metres. */
  const band = (P, t0, t1, s, h, step, hex) => win(P, (t0 + t1) / 2, s, t1 - t0, h, { frame: hex, bar: hex, bars: [Math.max(1, Math.round((t1 - t0) / step)) - 1, 0], thick: 0.07 });
  /** Shade lines between the slabs: level ones at the floors, upright ones every `step`. */
  const slabs = (P, t0, t1) => { for (const s of [16.95, ...ROWS.flatMap((r) => [r - 0.25, r + 2.0])]) if (s < E) course(P, JOINT, t0, t1, s, s + 0.035, 0.008); };

  field(f, A, DARK, 0, AV.len, foot, Y(SHOP)); field(f, A, SLAB, 0, T(-33.8), Y(SHOP), Y(E)); field(f, A, BEIGE, T(-33.8), T(-21.4), Y(SHOP), Y(E - 0.25)); field(f, A, WHITE, T(-21.4), AV.len, Y(SHOP), Y(E));
  field(f, N, DARK, 0, EN.len, foot, Y(SHOP)); field(f, N, SLAB, 0, EN.len, Y(SHOP), Y(E));
  for (const [P, e] of [[K, KR], [L, LO], [along(W[3]), W[3]]]) { field(f, P, DARK, 0, e.len, foot, Y(SHOP)); field(f, P, WHITE, 0, e.len, Y(SHOP), Y(E)); }

  // Glass of the shops under a brown band.
  SHOPS.forEach((shop) => {
    const [e, t0, t1, n, door, g] = shop, P = along(e), w = (t1 - t0) / n;
    middles(shop).forEach((t, i) => (i === door ? win(P, t, g + 0.02, 1.5, 2.6, { glass: OAK, door: true, panes: true, frame: BROWN, fw: 0.1 }) : win(P, t, g + 0.4, w - 0.3, 2.25, { glass: GLASS, frame: BROWN, bar: BROWN })));
    course(P, BROWN, t0 - 0.4, t1 + 0.4, g + 2.8, g + 3.4, 0.14);
  });

  // No. 34 on the avenue: a small window; a bay of two steps; a double window; two windows on a shallow step; a window round the corner of a deeper one; balconies; a blank corner.
  const low = 17.05, high = E - 0.02;
  const a1 = bay(A, T(-39.7), T(-37.7), 0.45, low, high, SLAB), a2 = bay(A, T(-42.8), T(-39.7), 0.95, low, high, SLAB), a3 = bay(A, T(-52.6), T(-47.6), 0.45, low, high, SLAB), a4 = bay(A, T(-55.2), T(-52.6), 1, low, high, SLAB);
  for (const s of ROWS) {
    win(A, T(-35.6), s, 1.2, 1.7); win(a1, T(-38.7), s, 1.1, 1.75, { glass: VOID }); win(a2, T(-40.85), s, 1.9, 1.75); win(A, T(-45.2), s, 3.3, 1.7, { bars: [1, 0] });
    win(a3, T(-49.0), s, 2, 1.7); win(a3, T(-51.5), s, 1.35, 1.7); win(a4, T(-53.75), s, 2.1, 1.85);
    win(A, T(-56.45), s - 0.4, 2, 2.35, { glass: VOID, bars: [1, 0] });
  }
  for (const s of [...ROWS, E + 0.15]) { course(A, SLAB, T(-57.7), T(-55.2), s - 0.62, s - 0.45, 1); if (s < E) { ledge(f, shift(A, 0.9), SLAB, T(-57.7), T(-55.2), Y(s - 0.45), Y(s + 0.55), 0.1, 0); for (const t of [-57.7, -57.62]) { f.quad(SLAB, A(T(t), Y(s - 0.45), 0), A(T(t), Y(s - 0.45), 1), A(T(t), Y(s + 0.55), 1), A(T(t), Y(s + 0.55), 0), [t < -57.65 ? -1 : 1, 0, 0]); } } }
  slabs(A, 0, T(-57.7)); slabs(A, T(-47.6), T(-42.8)); slabs(A, T(-37.7), T(-33.8));
  for (const [x0, x1] of [[-57, -52.9], [-52.2, -47.9], [-47.1, -43.1], [-41, -37.1]]) { win(A, T((x0 + x1) / 2), 13.75, x1 - x0, 2.85, { bars: [0, 1], out: 0.02 }); const n = Math.round((x1 - x0) / 0.5); for (const i of range(n - 1)) course(A, TEAK, T(x0 + ((x1 - x0) * (i + 1)) / n) - 0.05, T(x0 + ((x1 - x0) * (i + 1)) / n) + 0.05, 13.8, 16.55, 0.1); }

  // The same on Engelbrektsgatan, then five floors of offices behind bands of windows. `V` turns the local z into metres along this wall.
  const V = (z) => EN.len * ((17.1 - z) / 36.6);
  const e1 = bay(N, V(-10.8), V(-13.5), 0.5, low, high, SLAB), e2 = bay(N, V(-4.3), V(-7.9), 0.4, low, high, SLAB);
  for (const s of ROWS) {
    win(N, V(-15.7), s, 1.5, 1.7); win(e1, V(-12.15), s, 2, 1.8); win(N, V(-9.35), s - 0.4, 2.2, 2.35, { glass: VOID, bars: [1, 0] }); win(e2, V(-6.1), s, 1.4, 1.7); band(N, 0.9, V(-3.2), s, 1.55, 0.95, TEAK);
  }
  for (const s of [...ROWS, E + 0.15]) { course(N, SLAB, V(-7.9), V(-10.8), s - 0.62, s - 0.45, 1.1); if (s < E) { ledge(f, shift(N, 1), SLAB, V(-7.9), V(-10.8), Y(s - 0.45), Y(s + 0.55), 0.1, 0); for (const z of [-7.9, -10.8]) for (const q of [-1, 1]) f.quad(SLAB, N(V(z) + 0.02 * q, Y(s - 0.45), 0), N(V(z) + 0.02 * q, Y(s - 0.45), 1.1), N(V(z) + 0.02 * q, Y(s + 0.55), 1.1), N(V(z) + 0.02 * q, Y(s + 0.55), 0), [0, 0, -q]); } }
  slabs(N, V(-13.5), EN.len); slabs(N, V(-4.3), V(-3.6)); win(N, V(-9), 13.75, 7, 2.85, { bars: [0, 1] }); for (const i of range(13)) course(N, TEAK, V(-9) - 3 + 0.5 * i - 0.05, V(-9) - 3 + 0.5 * i + 0.05, 13.8, 16.55, 0.1);
  band(N, 0.9, V(-3.2), 13.75, 2.6, 0.95, TEAK);
  course(A, SLAB, 0, T(-33.8), E - 0.02, E + 0.3, 0.05); course(N, SLAB, 0, EN.len, E - 0.02, E + 0.3, 0.05);

  // The beige neighbour: a band of windows on every floor between thin ribs, glass on the first floor.
  for (const s of ROWS) band(A, T(-33.3), T(-21.9), s, 1.75, 1.15, DARK); band(A, T(-33.3), T(-21.9), 13.8, 2.6, 2.3, DARK);
  for (const i of range(11)) course(A, RIB, T(-33.3 + 1.14 * i) - 0.04, T(-33.3 + 1.14 * i) + 0.04, 16.9, E - 0.3, 0.16); // 0.16: the cutter of the windows takes what stands less than 0.14 out
  course(A, COPPER, T(-33.8), T(-21.3), E - 0.25, E + 0.3, 0.2);
  { const [x, , z] = A(T(-33.8), 0, 0); f.block(x, z, A.n[0], A.n[2], 0.14, foot, Y(E - 0.2), 0.12, PIPE); }

  // The white offices up to Kristinelundsgatan: seven parts, bands of windows over white fields; the southernmost stands forward under a higher edge.
  course(A, WHITE, T(-21.3), T(-2.8), 16.9, E + 0.75, 0.5);
  const parts = [[-20.9, -3.2, 0.5], ...range(6).map((i) => [-2.3 + 10.35 * i, 7.6 + 10.35 * i, 0])];
  for (const [x0, x1, d] of parts) {
    const P = d ? shift(A, d) : A; for (const s of ROWS) { band(P, T(x0), T(x1), s, 1.75, 1.45, DARK); course(P, SLAB, T(x0), T(x1), s - 0.85, s - 0.08, 0.03); }
    band(A, T(x0), T(x1), 13.8, 2.5, 2.4, DARK);
  }
  course(A, WHITE, T(-2.8), AV.len, E - 0.02, E + 0.3, 0.12);

  course(along(W[3]), WHITE, 0, W[3].len, E - 0.02, E + 0.3, 0.12);
  for (const [P, len] of [[K, KR.len], [L, LO.len]]) {
    const n = Math.round(len / 9.8), w = len / n;
    for (const i of range(n)) for (const s of [13.95, ...ROWS]) band(P, w * i + 0.5, w * (i + 1) - 0.5, s, s < 14 ? 1.9 : 1.6, 1.4, DARK);
    course(P, WHITE, 0, len, E - 0.02, E + 0.3, 0.12);
  }
  for (const i of range(16)) win(L, 5 + 7.3 * i, i % 4 === 2 ? [8.07, 8.16, 8.43, 8.64][(i - 2) / 4] : 8.75, i % 4 === 2 ? 3.4 : 2.4, i % 4 === 2 ? 2.6 : 1.7, { frame: BROWN, bar: BROWN, glass: i % 4 === 2 ? BROWN : GLASS, bars: [1, 0], shop: false });

  // Yard: walls with bands of windows, a floor of felt over the garage.
  const roof = E + 0.15;
  edges(YARD).forEach((e) => { const P = along({ ...e, n: [-e.n[0], -e.n[1]] }); field(f, P, WHITE, 0, e.len, Y(12.6), Y(roof)); const n = Math.round(e.len / 8); if (e.len > 9) for (const i of range(n)) for (const s of [14, ...ROWS]) band(P, (e.len / n) * i + 0.6, (e.len / n) * (i + 1) - 0.6, s, 1.5, 1.5, DARK); });
  lid(f, [YARD[0], YARD[1], YARD[2], YARD[3], YARD[4], YARD[5]], [-6, -2], Y(12.6), GREY);

  // Roof: a flat strip at the edge, then copper rising from the avenue to the yard; grey and pale sheet to the east; copper round the southern end.
  const V3 = (x, s, z) => [x, Y(s), z], q = (hex, a, b, c, d) => f.quad(hex, V3(...a), V3(...b), V3(...c), V3(...d), UP);
  q(GREY, [-62.8, roof, -19.5], [59.9, roof, -20.3], [59.9, roof, -7.2], [-62.8, roof, -7.2]); q(GREY, [38.5, roof, -7.2], [59.9, roof, -7.2], [59.9, roof, 19], [38.5, roof, 19.1]);
  q(GREY, [2, roof, 0.5], [38.5, roof, 0.5], [38.5, roof, 19.1], [2, roof, 19.4]); q(GREY, [-51.7, roof, 3.3], [-8, roof, 3.3], [-8, roof, 19.5], [-51.7, roof, 19.8]); q(GREY, [-8, roof, 3.3], [2, roof, 0.5], [2, roof, 19.4], [-8, roof, 19.5]);
  q(GREY, [-62.8, roof, -7.2], [-51.7, roof, -7.2], [-51.7, roof, 17.1], [-62.9, roof, 17.1]); f.quad(GREY, V3(-62.9, roof, 17.1), V3(-51.7, roof, 17.1), V3(-51.7, roof, 19.8), V3(-60.1, roof, 19.8), UP);
  for (const [P, a, b, top] of [[A, 0, T(-33.8), 0.3], [N, 0, EN.len, 0.3], [A, T(-33.8), T(-21.3), 0.3], [along(W[3]), 0, W[3].len, 0.3], [A, T(-21.3), T(-2.8), 0.75], [A, T(-2.8), AV.len, 0.3], [K, 0, KR.len, 0.3], [L, 0, LO.len, 0.3]]) kerb(f, P, P === N || b === T(-33.8) ? SLAB : WHITE, a, b, Y(roof), Y(E + top));
  /** A sheet roof with one slope, from (x0..x1) at the front z0 up to z1, and the walls below its high side and its ends. */
  const slope = (hex, side, x0, x1, z0, z1, s0, s1) => { q(hex, [x0, s0, z0], [x1, s0, z0], [x1, s1, z1], [x0, s1, z1]); const d = Math.sign(z1 - z0); f.quad(side, V3(x0, roof, z1), V3(x1, roof, z1), V3(x1, s1, z1), V3(x0, s1, z1), [0, 0, d]); f.quad(side, V3(x0, roof, z0), V3(x1, roof, z0), V3(x1, s0, z0), V3(x0, s0, z0), [0, 0, -d]);
    for (const [x, n] of [[x0, -1], [x1, 1]]) f.quad(side, V3(x, roof, z0), V3(x, roof, z1), V3(x, s1, z1), V3(x, s0, z0), [n, 0, 0]); };
  slope(COPPER, COPPER, -60.6, 54, -17.7, -8.2, roof + 0.7, roof + 3.1); slope(PALE, PALE, -20, 50, 15.4, 10.4, roof + 0.3, roof + 2.7);
  p.box(48, 2.65, 9, GREY, 26, Y(roof) + 1.3, 5.9); p.box(22, 2.65, 6.9, GREY, -9, Y(roof) + 1.3, 6.95); slope(COPPER, COPPER, -60.6, -53, 16, 9, roof + 0.6, roof + 2.3); p.box(7.4, 1.2, 14, GREY, -56.9, Y(roof) + 0.6, 1.5); p.box(6.4, 0.1, 12, CELLS, -56.9, Y(roof) + 1.26, 1.5);
  for (const x of [-27, -36]) p.box(7.6, 0.12, 6, CELLS, x, Y(roof) + 0.06, 13.5); p.box(4, 2.6, 4.6, WHITE, 52.5, Y(roof) + 1.3, 12.5);
  for (const [x, z, w, d, h] of [[31, -9.6, 5, 3.6, 1.6], [16, -9.6, 5, 3.6, 1.6], [-7, -9.6, 5, 3.6, 1.6], [-30, -9.4, 4, 3, 1.4], [30, 3.4, 2.4, 2, 1.2], [23, 4, 3, 2.4, 1.4], [10, 4.4, 2.4, 2.4, 1.2], [-16, 7, 4, 3, 1.2]]) p.box(w, h, d, x > -20 && z > 0 ? PALE : COPPER, x, Y(roof) + (z < 0 ? 2.9 : 2.6) + h / 2, z);
  rail(p, A, 0.3, T(-34.2), Y(roof), -0.3, PIPE); rail(p, N, V(-3), EN.len - 0.3, Y(roof), -0.3, PIPE); rail(p, L, 0.5, LO.len - 0.5, Y(roof), -0.3, PIPE);
}

export default [{ name: 'Kungsportsavenyn 24-34', at: [600, 822], origin: [615, 859], heading: 127.4, sea: SEA - 0.15, build,
  shops: SHOPS.map((s) => { const m = middles(s); return counter(s[0], m.filter((_, i) => i !== s[4]), m[s[4]], Y(s[5] + 2.65), Y(SHOP) + 0.3, false, { y: Y(s[5] + 3.1), out: 0.17 }); }) }];
