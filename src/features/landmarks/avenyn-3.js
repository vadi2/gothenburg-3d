// Kungsportsavenyn 3 to 17, the low row between Storgatan and Vasagatan (from 1872, most fronts from the 1940s): three floors of smooth plaster
// under low sheet roofs, each house in its own pale tone, with gables at both corners. No. 3 is cream with a yellow house behind it on
// Storgatan, no. 5 yellow, no. 17 pink under green copper. The two corners are read off photographs of 2011 (docs/reference/kungsportsavenyn.md),
// nos 7 to 15 are seen only from the side there: their floors, number of windows and tones are right, their details are drawn alike.
// Outlines and eaves from the city's base map, colours of the roofs from its aerial photo of 2025. Local frame: +x along the avenue
// towards the south, z = 0.3 its building line, +z into the block. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, board, field, ledge, range, UP, DOWN } from './boards.js';
import { wallOf } from './avenyn-parts.js';
import { edges, lid } from './facade.js';
import { counter } from './haga-dragonen.js';

const CREAM = paint('#ddd5c4', 'ochre'), YELLOW = paint('#dcc797', 'ochre'), PINK = paint('#dcb9a8', 'ochre'), WHITE = paint('#dedad2', 0), STONE = paint('#aaa49b', 'granite'), PALE = paint('#d9cda8', 'ochre');
const ROW = ['#d6cdbd', '#dcd9d1', '#c9c2b6', '#d9d0bb', '#cfcac0'].map((c) => paint(c, 'ochre'));
const RED = paint('#8c4540', 'roofing'), RUST = paint('#a8664c', 'roofing'), GREY = paint('#a3a7ab', 'roofing'), COPPER = paint('#b4cfc0', 'roofing'), STACK = paint('#673a37', 0), VERDE = paint('#9dbcab', 0);
const SASH = paint('#3f3b39', 0), BLACK = paint('#262424', 0), OAK = paint('#4f3b2e', 'wood'), GLASS = paint('#4d5c62', 'paneLit'), IRON = paint('#d8d5cc', 0), GREEN = paint('#1f4a3a', 0), DARK = paint('#1d1c1b', 0), PIPE = paint('#d9d5cb', 0);

const SEA = 6.2, Y = (s) => s - SEA;
const E3 = 20, E5 = 19.75, E17 = 20.2; // eaves: no. 3, the row, no. 17
const AVENUE = wallOf([-1.3, 0.3], [107.5, 0.3], [0, -1]), STOR = wallOf([-1.3, 0.3], [-1.1, 37], [-1, 0]), VASA = wallOf([107.5, 0.3], [107.4, 26.7], [1, 0]);
const RING3 = [[-1.1, 37], [-1.3, 0.3], [34.9, 0.3], [34.9, 12.7], [15.9, 13], [16.1, 39.5], [2.2, 40.3], [0.5, 39.7]];
const RING5 = [[34.9, 0.3], [80.6, 0.3], [80.6, 15.7], [71.6, 15.7], [71.6, 19.8], [49.3, 19.8], [49.3, 15.8], [34.9, 15.8]];
const RING17 = [[80.6, 0.3], [107.5, 0.3], [107.4, 26.7], [106, 26.7], [106, 33.4], [107.6, 34.7], [107.4, 37.7], [105.7, 39.4], [92.5, 39.4], [92.5, 38.7], [86.3, 38.6], [86.5, 30], [86, 28.3], [87.2, 26.5], [89, 26.2], [90.1, 27], [90.2, 27.6], [93.8, 27.6], [95.2, 29.1], [96.6, 29.1], [96.6, 24.4], [94.6, 24.4], [94.7, 20.3], [91.8, 20.2], [91.8, 14.4], [80.6, 14.3]];
/** Shop fronts: wall, from and to along it, panes, which of them is the door, ground there and top of the glass above it. */
const T = (x) => x + 1.3; // from local x to metres along the avenue's wall
const SHOPS = [
  [AVENUE, T(0), T(11.4), 4, 2, 6.05, 3.3], [AVENUE, T(12), T(22.4), 4, 1, 6.25, 3.3], [AVENUE, T(23.8), T(34.2), 4, 2, 6.42, 2.9],
  ...range(5).map((i) => [AVENUE, T(35.5 + 9.14 * i), T(43.4 + 9.14 * i), 3, i % 2 ? 0 : 2, 6.6 + 0.16 * i, 3]),
  [AVENUE, T(81.6), T(91.2), 4, 1, 7.33, 3.1], [AVENUE, T(92.1), T(99.8), 3, 2, 7.52, 3.1], [AVENUE, T(101.2), T(106.3), 2, null, 7.68, 3.1],
  [VASA, 1.2, 6.8, 2, null, 7.8, 3], [VASA, 7.9, 16, 3, 1, 7.88, 2.95], [VASA, 16.6, 25.6, 4, 1, 7.95, 2.9],
];
const middles = ([, t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);

function build(p, f, drop) {
  const foot = -drop;
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: WHITE, bar: SASH, fw: 0.13, out: 0.06, bars: [1, 1], thick: 0.045, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d);
  /** Upright strip of flat blocks. */
  const strip = (P, hex, t0, t1, s0, s1) => { const n = Math.round((s1 - s0) / 0.56), h = (s1 - s0) / n; range(n).forEach((i) => course(P, hex, t0, t1, s0 + h * i + 0.03, s0 + h * (i + 1) - 0.03, 0.07)); };
  const eave = (P, hex, t0, t1, s) => { course(P, hex, t0, t1, s - 0.95, s - 0.85, 0.06); course(P, hex, t0, t1, s - 0.42, s - 0.2, 0.22); course(P, hex, t0, t1, s - 0.2, s, 0.42); };
  /** Low gable across the eave, its middle at `t`, with a round window. */
  const gable = (P, t, w, s, wall, hex, roof) => { const [x, , z] = P(t, 0, 0.12); f.pediment(x, z, P.n[0], P.n[2], w, Y(s) + 0.3, 2.05, 7, wall, hex, roof, 0.36); const [a, , b] = P(t, 0, 0.18); f.window(a, b, P.n[0], P.n[2], Y(s) + 0.75, 0.7, 0.7, { arch: 0.35, frame: hex, fw: 0.09, out: 0.05, bars: [0, 0], glass: DARK }); };
  /** The two upper floors of one axis under the eave `s`. */
  const pair = (P, t, s, w = 1.15, o = {}) => { win(P, t, s - 3.55, w, 1.55, { sill: 0.14, ...o }); win(P, t, s - 7.25, w, 2.2, { sill: 0.14, ...o, ...o.low }); };
  const pipe = (P, t, s) => { const [x, , z] = P(t, 0, 0.12); f.block(x, z, P.n[0], P.n[2], 0.11, foot, Y(s - 0.3), 0.1, PIPE); };
  const [AV, ST, VA] = [AVENUE, STOR, VASA].map(along);

  // Walls. The colours change at the house boundaries, so the avenue is drawn piece by piece and the rest round the outlines.
  const skin = (P, hex, t0, t1, s0, s1) => field(f, P, hex, t0, t1, s0 === null ? foot : Y(s0), Y(s1));
  skin(AV, STONE, 0, T(23), null, E3 - 8.4); skin(AV, CREAM, 0, T(23), E3 - 8.4, E3); skin(AV, PALE, T(23), T(34.9), null, E3);
  range(5).forEach((i) => skin(AV, ROW[i], T(34.9 + 9.14 * i), T(34.9 + 9.14 * (i + 1)), null, E5)); skin(AV, PINK, T(80.6), T(107.5), null, E17);
  skin(ST, STONE, 0, 6.6, null, E3 - 8.4); skin(ST, CREAM, 0, 6.6, E3 - 8.4, E3); skin(ST, STONE, 6.6, 12.1, null, 9.6); skin(ST, CREAM, 6.6, 12.1, 9.6, E3); skin(ST, YELLOW, 12.1, STOR.len, null, E3);
  const rest = (ring, skip, hex, s) => edges(ring).forEach((e, i) => { if (!skip.includes(i)) skin(along(e), hex, 0, e.len, null, s); });
  rest(RING3, [0, 1, 2], YELLOW, E3); rest(RING5, [0], ROW[1], E5); rest(RING17, [0, 25], PINK, E17);
  field(f, along(edges(RING17)[25]), PINK, 0, 14, Y(17), Y(E17));

  // Glass of the shops, with a dark foot, a band over it and posts between the panes.
  SHOPS.forEach((shop, k) => {
    const [e, t0, t1, n, door, g, head] = shop, P = along(e), w = (t1 - t0) / n, first = k < 2, pink = k > 7, band = pink ? BLACK : first ? GREEN : DARK;
    middles(shop).forEach((t, i) => {
      if (i === door) win(P, t, g + 0.02, 1.5, head - 0.02, { glass: OAK, door: true, panes: true, fw: 0.12, frame: SASH });
      else win(P, t, g + 0.55, w - 0.45, head - 0.55, { glass: GLASS, frame: SASH, fw: 0.08, out: 0.03, bars: [w > 2.7 ? 1 : 0, 0], thick: 0.03 });
    });
    course(P, band, t0 - 0.2, t1 + 0.2, g + head + 0.12, g + head + (pink ? 0.4 : 0.55), 0.14);
    if (pink) for (const i of range(n + 1)) for (const y of range(6)) course(P, WHITE, t0 + w * i - 0.16, t0 + w * i + 0.16, g + 0.5 + 0.46 * y, g + 0.92 + 0.46 * y, 0.05);
  });

  // No. 3: the corner with its gables, on the avenue a round bay with a balcony on top.
  for (const P of [AV, ST]) { strip(P, CREAM, 0.05, 1.05, E3 - 7.9, E3 - 1); strip(P, CREAM, 6.2, 7.2, E3 - 7.9, E3 - 1); }
  course(AV, CREAM, 0, T(23), E3 - 8.3, E3 - 7.95, 0.12); course(ST, CREAM, 0, 12.1, E3 - 8.3, E3 - 7.95, 0.12);
  eave(AV, CREAM, 0, T(23), E3); eave(ST, CREAM, 0, 12.1, E3); gable(AV, 3.6, 7.2, E3, CREAM, WHITE, RED); gable(ST, 3.6, 7.2, E3, CREAM, WHITE, RED);
  {
    const t = 3.65, c = [[-1.55, 0], [-1.05, 0.75], [-0.4, 1.05], [0.4, 1.05], [1.05, 0.75], [1.55, 0]].map(([u, d]) => { const [x, , z] = AV(t + u, 0, d); return [x, z]; }), low = AV(t, 0, 0.1);
    edges([...c, [low[0], 0.8]]).slice(0, 5).forEach((e, i) => {
      const B = along(e); field(f, B, CREAM, 0, e.len, Y(E3 - 8.3), Y(E3 - 4.2));
      for (const [a, b, d] of [[E3 - 8.3, E3 - 8, 0.14], [E3 - 4.6, E3 - 4.45, 0.08], [E3 - 4.35, E3 - 4.1, 0.18]]) course(B, CREAM, -0.05, e.len + 0.05, a, b, d);
      if (i % 2 === 0 || i === 2) win(B, e.len / 2, E3 - 7.2, Math.min(0.75, e.len - 0.25), 2.2, { fw: 0.04, out: 0.02, bars: [0, 1] });
      const [a, b] = [e.a, e.b].map(([x, z]) => [x, z]); for (const h of [0.35, 0.95]) p.limb([a[0], Y(E3 - 4.1) + h, a[1]], [b[0], Y(E3 - 4.1) + h, b[1]], 0.025, 0.025, h > 0.5 ? OAK : IRON, 4);
      range(5).forEach((k) => { const [x, , z] = B((e.len * k) / 5, 0, 0); p.limb([x, Y(E3 - 4.1), z], [x, Y(E3 - 4.1) + 0.95, z], 0.015, 0.015, IRON, 3); });
      f.tri(CREAM, [e.a[0], Y(E3 - 8.3), e.a[1]], [e.b[0], Y(E3 - 8.3), e.b[1]], [low[0], Y(E3 - 9), low[2] + 0.1], [e.n[0], -1, e.n[1]]);
      f.tri(CREAM, [e.a[0], Y(E3 - 4.1), e.a[1]], [e.b[0], Y(E3 - 4.1), e.b[1]], [low[0], Y(E3 - 4.1), low[2]], UP);
    });
    win(AV, t, E3 - 4.05, 1, 2.6, { fw: 0.22, bars: [1, 2] });
  }
  for (const x of [7.6, 9.8, 12, 14.8, 16.9, 19, 21.1]) pair(AV, T(x), E3, 1.2);
  for (const t of [2.55, 4.75, 8.3, 10.7]) pair(ST, t, E3, 1.05);
  for (const t of [T(13.4), T(23)]) pipe(AV, t, E3); for (const t of [7.3, 12.1]) pipe(ST, t, E3);
  course(ST, RED, 0, 12.1, 9.75, 9.87, 0.08);
  for (const t of [4, 8.9]) { win(ST, t, 6.6, 3.4, 2.1, { frame: SASH, fw: 0.08, bars: [2, 0], glass: GLASS }); f.quad(GREEN, ST(t - 1.95, Y(9.5), 0.05), ST(t + 1.95, Y(9.5), 0.05), ST(t + 1.95, Y(8.9), 0.95), ST(t - 1.95, Y(8.9), 0.95), [-1, 1, 0]); field(f, ST, GREEN, t - 1.95, t + 1.95, Y(8.65), Y(8.9), 0.95); }

  // The yellow house on Storgatan: four axes with a stone portal, two more, a gable at the corner of Teatergatan.
  { const s = E3 - 0.15, o = { fw: 0.15 };
    [14.3, 17, 19.4, 21.8, 24.8, 26.8, 30.6, 32.9, 35.2].forEach((t, i) => { pair(ST, t, s, 1, o); if (i !== 1) win(ST, t, 9.1, 1, 1.8, o); if (i !== 1) win(ST, t, 6.55, 1.2, 1.6, { arch: 0.4, fw: 0.1 }); });
    win(ST, 17, 6.12, 1.6, 4.1, { arch: true, glass: OAK, door: true, frame: STONE, fw: 0.4, out: 0.2 }); course(ST, STONE, 15.6, 18.4, 10.7, 11.1, 0.45);
    course(ST, WHITE, 12.1, STOR.len, 8.6, 8.8, 0.1); course(ST, YELLOW, 12.1, STOR.len, E3 - 8.2, E3 - 7.95, 0.12); eave(ST, YELLOW, 12.1, STOR.len, E3);
    for (const t of [12.4, 28.4, 35.6]) strip(ST, PALE, t, t + 1, 8.9, E3 - 1); gable(ST, 32.6, 7.4, E3, YELLOW, WHITE, RUST); for (const t of [23.2, 28]) pipe(ST, t, E3);
    const T3 = along(edges(RING3)[5]); eave(T3, YELLOW, 0, 13.9, E3); for (const t of [1.6, 4.2, 6.8, 9.4, 12]) { pair(T3, t, s, 1, o); win(T3, t, 9.1, 1, 1.8, o); }
    const [YA, YB] = [3, 4].map((i) => along(edges(RING3)[i])); for (const t of [2, 5, 8, 11, 14, 17]) pair(YA, t, E3, 1.1); for (const t of [2.5, 5.5, 8.5, 11.5, 14.5, 17.5, 20.5, 23.5]) pair(YB, t, E3, 1.1); }

  // No. 5, yellow with small gables over the middle windows; then five narrow houses of three axes each.
  for (const [i, x] of [25.1, 27.7, 30.3, 32.9].entries()) { const mid = i === 1 || i === 2; win(AV, T(x), E3 - 3.55, 1.1, 1.55, { sill: 0.14 }); win(AV, T(x), E3 - 7.25, 1.1, 2.2, { sill: 0.14, hood: 0.22, pediment: mid ? 0.45 : 0 }); }
  range(5).forEach((k) => course(AV, WHITE, T(23.05), T(23.65), 6.9 + 0.62 * k, 7.45 + 0.62 * k, 0.06)); course(AV, WHITE, T(23), T(34.9), E3 - 8.2, E3 - 7.95, 0.13); eave(AV, WHITE, T(23), T(34.9), E3);
  range(5).forEach((i) => {
    const x = 34.9 + 9.14 * i, hex = [WHITE, ROW[1], WHITE, ROW[3], WHITE][i];
    for (const u of [1.75, 4.57, 7.4]) pair(AV, T(x + u), E5, i === 1 ? 1.5 : 1.15, i % 2 ? { fw: 0.09 } : { low: { hood: 0.18 } });
    course(AV, hex, T(x), T(x + 9.14), E5 - 8.15, E5 - 7.95, 0.12); eave(AV, hex, T(x), T(x + 9.14), E5); pipe(AV, T(x), E5);
    if (i === 4) for (const u of [0.05, 8.3]) strip(AV, hex, T(x + u), T(x + u + 0.75), E5 - 7.9, E5 - 1);
  });
  { const R = edges(RING5); for (const i of [2, 4, 6]) { const P = along(R[i]), n = Math.round(R[i].len / 2.9); range(n).forEach((k) => pair(P, (R[i].len * (k + 0.5)) / n, E5, 1.1)); } }

  // No. 17: pink with white corner strips, a gable to each street; over the shop window at the corner an arched one with a crown.
  for (const [P, len, strips] of [[AV, AVENUE.len, [[0, 1.1], [6.2, 7.3], [14.8, 15.7], [25.9, 26.85]].map(([a, b]) => [T(107.5) - b, T(107.5) - a])], [VA, VASA.len, [[0, 1.1], [6.7, 7.8], [16, 16.9], [25.4, 26.4]]]]) {
    const from = P === AV ? T(80.6) : 0;
    for (const [a, b] of strips) strip(P, WHITE, a, b, E17 - 7.7, E17 - 1);
    course(P, WHITE, from, len, E17 - 8, E17 - 7.75, 0.14); eave(P, WHITE, from, len, E17);
  }
  gable(AV, T(103.85), 7.3, E17, PINK, WHITE, COPPER); gable(VA, 3.9, 7.8, E17, PINK, WHITE, COPPER);
  win(AV, T(103.8), E17 - 3.6, 1.15, 1.65, { sill: 0.14 }); win(AV, T(103.8), E17 - 7.2, 0.95, 2.1, { arch: true, fw: 0.34, out: 0.16, sill: 0.3, hood: 0.4, pediment: 0.6 });
  for (const u of [8.9, 11.1, 13.3, 17.1, 19, 20.9, 22.8, 24.7]) pair(AV, T(107.5 - u), E17, 1.1);
  for (const u of [-1.36, 0, 1.36]) { win(VA, 3.9 + u, E17 - 3.6, u ? 0.7 : 1.25, 1.6, { fw: 0.17 }); win(VA, 3.9 + u, E17 - 7.2, u ? 0.7 : 1.25, 2.4, { fw: 0.17 }); }
  { const [x, , z] = VA(3.9, 0, 0); f.block(x, z, 1, 0, 3.9, Y(E17 - 4.6), Y(E17 - 4.35), 0.3, WHITE); f.pediment(x, z, 1, 0, 2.2, Y(E17 - 4.1), 0.55, 0, WHITE, WHITE, WHITE, 0.28); }
  for (const t of [9.4, 11.8, 14.2, 18.4, 20.7, 23]) pair(VA, t, E17, 1.1, { low: { hood: 0.2 } });
  { const R = edges(RING17); // the younger end on Vasagatan with its cut corner, Teatergatan, the yard
    for (const [i, ts] of [[3, [1.4, 3.6, 5.6]], [5, [1.5]], [6, [1.2]], [7, [1.6, 4.2, 6.8, 9.4, 11.9]], [9, [1.6, 4.4]], [10, [2, 5, 7.4]]]) { const P = along(R[i]); for (const t of ts) { pair(P, t, E17, 1.05); win(P, t, 8.7, 1.3, 2.1, { fw: 0.08 }); } course(P, WHITE, 0, R[i].len, E17 - 8, E17 - 7.75, 0.14); eave(P, WHITE, 0, R[i].len, E17); }
    for (const [i, ts] of [[23, [1.5, 4.2]], [24, [2, 5, 8]], [21, [2]], [22, [1.4]]]) for (const t of ts) pair(along(R[i]), t, E17, 1); }
  pipe(AV, T(107.3), E17); pipe(AV, T(80.7), E17);

  /** Ridge roof over a rectangle; x or z as its axis, `h0`, `h1` = how far the ridge stops short of both ends (0 = against the next house). */
  const roof = (x0, x1, z0, z1, s, rise, hex, h0, h1, X = true) => {
    const o = 0.45, u0 = (X ? x0 : z0) - (h0 ? o : 0), u1 = (X ? x1 : z1) + (h1 ? o : 0), v0 = (X ? z0 : x0) - o, v1 = (X ? z1 : x1) + o, m = (v0 + v1) / 2, Q = (u, y, v) => (X ? [u, Y(y), v] : [v, Y(y), u]);
    const a = Q(u0 + h0, s + rise, m), b = Q(u1 - h1, s + rise, m);
    for (const v of [v0, v1]) f.quad(hex, Q(u0, s, v), Q(u1, s, v), b, a, UP); f.quad(hex, Q(u0, s, v0), Q(u1, s, v0), Q(u1, s, v1), Q(u0, s, v1), DOWN);
    f.tri(hex, Q(u0, s, v0), Q(u0, s, v1), a, h0 ? UP : X ? [-1, 0, 0] : [0, 0, -1]); f.tri(hex, Q(u1, s, v0), Q(u1, s, v1), b, h1 ? UP : X ? [1, 0, 0] : [0, 0, 1]);
  };
  roof(-1.2, 23, 0.3, 12.9, E3, 3.1, RED, 6.5, 0); roof(23, 34.9, 0.3, 12.8, E3, 2.6, GREY, 0, 0); roof(-1.1, 16, 0.3, 39.6, E3, 3.4, RUST, 8, 8, false);
  roof(34.9, 80.6, 0.3, 15.7, E5, 3.6, RED, 0, 0); f.quad(RED, [49.3, Y(E5 + 1.9), 11.5], [71.6, Y(E5 + 1.9), 11.5], [71.6, Y(E5 + 0.02), 20.1], [49.3, Y(E5 + 0.02), 20.1], UP);
  for (const [x, n] of [[49.3, -1], [71.6, 1]]) f.tri(ROW[1], [x, Y(E5), 15.7], [x, Y(E5), 20.1], [x, Y(E5 + 1.9), 11.5], [n, 0, 0]);
  roof(80.6, 107.4, 0.3, 14.3, E17, 3.2, COPPER, 0, 7); roof(94.7, 107.4, 0.3, 39.2, E17, 3.1, COPPER, 6.5, 6.5, false); roof(86.4, 107, 28, 39.2, E17, 2.8, COPPER, 5.5, 5.5);
  f.quad(COPPER, [91.6, Y(E17), 14], [95, Y(E17), 14], [95, Y(E17), 20.5], [91.6, Y(E17), 20.5], UP); lid(f, [...RING17.slice(11, 20), [96.6, 31], [86.4, 31]], [91, 28.6], Y(E17), COPPER); // corners of the yard
  { const r = range(10).map((i) => { const a = (Math.PI * i) / 5; return [104.6 + 2.3 * Math.cos(a), 36.6 + 2.3 * Math.sin(a)]; }); f.walls(r, Y(E17), Y(E17 + 1.2), VERDE); lid(f, p.grow(r, 0.2), [104.6, 36.6], (x, z) => Y(E17 + 1.2) + 1.1 * (1 - Math.min(1, Math.hypot(x - 104.6, z - 36.6) / 2.3)), COPPER); }
  // Boxes of sheet round the chimneys, roof windows.
  for (const [x, z, w, h, hex, s] of [[11, 7.2, 2.4, 2.4, STACK, E3], [19.5, 7, 3, 1.7, STACK, E3], [7.6, 16, 1.4, 1.9, STACK, E3], [7.6, 27, 1.6, 1.9, STACK, E3], [40, 8.6, 2.2, 1.9, STACK, E5], [52, 8.8, 3.4, 1.6, STACK, E5], [61, 8.4, 1.5, 2.1, STACK, E5], [71.5, 8.6, 2.6, 2.3, STACK, E5], [78.6, 8.8, 2.6, 2, STACK, E5], [100.5, 17, 1.3, 1.6, VERDE, E17], [101, 26, 3, 1.5, VERDE, E17], [92, 7.4, 1, 1.2, VERDE, E17]]) p.box(w, h, 1.2, hex, x, Y(s + 2.7) + h / 2, z);
  const pane = paint('#5b6d74', 'pane'), sky = (x, z, s, rise, half) => { const y = (q) => Y(s) + 0.08 + rise * ((q + 0.15) / half); f.quad(pane, [x - 0.4, y(z - 0.5), z - 0.5], [x + 0.4, y(z - 0.5), z - 0.5], [x + 0.4, y(z + 0.5), z + 0.5], [x - 0.4, y(z + 0.5), z + 0.5], UP); };
  for (const x of [8.8, 10.4, 12, 17.5, 20.5]) sky(x, 3.3, E3, 3.1, 6.75); for (const x of [84, 86.4, 88.8, 91.2]) sky(x, 3.6, E17, 3.2, 7.45);
}

export default [{ name: 'Kungsportsavenyn 3-17', at: [366, 643], also: [[394, 690], [420, 716]], origin: [366, 639], heading: 307.4, sea: SEA - 0.15, build,
  shops: SHOPS.filter(([, , , , door]) => door !== null).map((s) => { const m = middles(s); return counter(s[0], m.filter((_, i) => i !== s[4]), m[s[4]], Y(s[5] + s[6]), Y(s[5] + s[6]) + 1.1, false, { y: Y(s[5] + s[6]) + 0.34, out: 0.17 }); }) }];
