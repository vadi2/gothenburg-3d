// Kungsgatan at the corner of Västra Hamngatan: the clothes shop of 1935 by Ove Gormsen, white plaster with bands of windows from end to end, two set-back floors of green copper and a canopy of
// red-brown copper all round; and the bank of 1971 beside it by Erik Thelaus, narrow fins of pale stone, with the white metal floors of 2020-2022 on it.
// From photographs of 2022-2023 of both streets (docs/reference/kungsgatan-rebuilt.md); plans and eaves from the map, roofs from the city's aerial photo of 2025. The shop's name is left out.
// Guesses: how high the set-back floors are behind their eaves, everything towards the yards, the bank's ground floor, which was behind a scaffold, and its front on Vallgatan, drawn as the one on Västra Hamngatan.
// Local frame: x along Kungsgatan from the corner to the east, z = 0 its front, growing up Västra Hamngatan to the south.
import { paint } from '../../core/landmark-kit.js';
import { kerb, rail, wallOf } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { at, rect } from './facade.js';
import { front } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { ribbons } from './ribbons.js';

const WALL = paint('#d3d5d6', 'ochre'), FRAME = paint('#4c3732', 0), EDGE = paint('#3d3836', 0), COPPER = paint('#62766e', 'copper'), SEAM = paint('#4f625b', 0), CANOPY = paint('#80513f', 'copper'), LIP = paint('#6b3d33', 0);
const WOOD = paint('#a08e7a', 'wood'), POST = paint('#c9c7c1', 0), FOOT = paint('#b2aca2', 'step'), DOOR = paint('#4a4541', 0), STEEL = paint('#8b9190', 0), DECK = paint('#a59c92', 'paving'), ROOF = paint('#5c6468', 'roofing'), WHITE = paint('#e4e6e6', 0), GLAZED = paint('#a9b9bd', 'pane');
const FIN = paint('#b3a48e', 'step'), PANEL = paint('#857b70', 0), ROUGH = paint('#8f8271', 'granite'), METAL = paint('#d9dcdd', 0), SLOT = paint('#4b545a', 0), MOSS = paint('#7c6a4c', 0);

const N = [0, -1], W = [-1, 0], S = [0, 1], E = [1, 0], HERE = { origin: [-161, 352.3], heading: 15.95 };
const A = 18.93, B = 33.39, D = 20.8, LOW = 12.85, HIGH = 19.9; // the tall house to x = A, the low one to x = B; top of their walls
const TALL = [[0, 0], [A, 0], [19.05, 10.85], [13.86, 10.83], [13.79, D], [0, D]], SHORT = [[A, 0], [B, 0], [33.32, 21.69], [26.14, 21.72], [26.21, 10.92], [19.05, 10.85]];
const SILLS = [5.05, 7.85, 10.85, 13.85, 16.85], BAY = 1.323;
const NORTH = wallOf([0, 0], [B, 0], N), WEST = wallOf([0, 0], [0, D], W), SIDE = wallOf([A, 0], [19.05, 10.85], E);
const X = 0.75, Z1 = 51.3, X1 = 18.94, BANK = [[X, D + 0.05], [13.79, 20.89], [13.8, 16.11], [26.15, 16.21], [26.1, 25.87], [X1, 33.17], [X1, Z1], [X, Z1]];
const HAMN = wallOf([X, D + 0.05], [X, Z1], W), VALL = wallOf([X, Z1], [X1, Z1], S);

export default [
  { name: 'Strömshuset', ...HERE, at: [-146, 360], also: [[-126, 352]], door: [13.7, -0.6], fine: true, build: shop,
    shops: [counter(NORTH, [2.6, 5.6, 8.6, 11.2], 13.7, 2.65, 3.4, true), counter(NORTH, [17, 20, 23], 26, 2.65, 3.4, true), counter(WEST, [], 5.5, 2.65, 3.4, true)] },
  { name: 'Västra Hamngatan, the bank of 1971', ...HERE, at: [-141, 372], also: [[-140, 391]], door: [-0.5, 36], fine: true, build: bank },
];

const plain = (f, hex, a, b, n, y0, y1) => f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
const flat = (f, hex, x0, x1, z0, z1, y) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP);

function shop(p, f, drop) {
  const g = f.fine ?? f, P = along(NORTH), Q = along(WEST), R = along(SIDE);
  // Bands of windows, twelve panes on Västra Hamngatan; on Kungsgatan the lower three run on over the low house.
  const band = (y, from, to) => ({ y, h: y === SILLS[0] ? 1.35 : 1.58, from, to, step: BAY, post: 0.13, hex: FRAME, deep: 0.12, pair: 2, lit: 0.45 });
  const trims = (V, y, h, t0, t1) => { ledge(f, V, FRAME, t0, t1, y - 0.07, y, 0.05, -0.12); ledge(f, V, FRAME, t0, t1, y + h, y + h + 0.07, 0.03, -0.12); if (h > 1.4) ledge(g, V, FRAME, t0, t1, y + h - 0.36, y + h - 0.3, -0.05, -0.12); };
  const rows = (V, len, y0, y1, list, seed) => { ribbons(f, V, len, y0, y1, WALL, list, seed); for (const r of list) trims(V, r.y, r.h, r.from, r.to); };
  const T = BAY * 12, END = 30.4;
  rows(Q, D, 3.5, HIGH, SILLS.map((y) => band(y, 0, T)), 3);
  rows(P, B, 3.5, LOW, SILLS.slice(0, 3).map((y) => band(y, 0, END)), 5); rows(P, A, LOW, HIGH, SILLS.slice(3).map((y) => band(y, 0, A)), 6);
  rows(R, SIDE.len, LOW - 0.4, HIGH, SILLS.slice(3).map((y) => band(y, 0, 1.35)), 7);
  // The stairs: a column of low windows at the south end, another at the east end of the low house.
  const F = front(f, WEST), G = front(f, NORTH), slit = { frame: FRAME, bar: FRAME, bars: [0, 0], fw: 0.05, out: 0.03, depth: 0.1 };
  range(14).forEach((i) => F.window(D - 2.45, 5.3 + 1.03 * i, 1.62, 0.44, slit)); range(8).forEach((i) => G.window(32, 4.7 + 1.03 * i, 1.4, 0.44, slit));
  // What the bands do not cover: the walls towards the yards.
  for (const [a, b, n, y0, y1] of [[TALL[2], TALL[3], S, 8, HIGH], [TALL[3], TALL[4], E, 8, HIGH], [[13.79, D], [0, D], S, 0, HIGH], [SHORT[1], SHORT[2], E, 0, LOW], [SHORT[2], SHORT[3], S, 0, LOW], [SHORT[3], SHORT[4], W, 0, LOW], [SHORT[4], SHORT[5], S, 0, LOW]]) plain(f, WALL, a, b, n, y0, y1);
  for (const [V, t0, t1] of [[Q, -0.2, D], [P, -0.2, A + 0.2], [R, -0.2, SIDE.len]]) { ledge(f, V, WALL, t0, t1, HIGH - 0.3, HIGH - 0.08, 0.14); ledge(f, V, EDGE, t0, t1, HIGH - 0.08, HIGH + 0.1, 0.24, -0.3); }
  f.quad(DECK, ...TALL.slice(0, 1).concat([[A, 0], [19.05, 10.85], [0, 10.85]]).map(([x, z]) => [x, HIGH, z]), UP); flat(f, DECK, 0, 13.8, 10.8, D, HIGH);
  ground(p, f, g, drop); copper(p, f, g); short(p, f, g);
}

/** The shop floor: large panes between pale posts, a strip of boards over them, the canopy. */
function ground(p, f, g, drop) {
  const O = 1.1, Y0 = 3.5, Y1 = 3.95, HEAD = 2.65, pane = { frame: POST, bar: POST, bars: [0, 0], fw: 0.09, out: 0.05, depth: 0.12, lit: 0.95 };
  const doors = { frame: DOOR, bar: DOOR, glass: DOOR, bars: [1, 1], door: true, panes: true, fw: 0.08, out: 0.04, depth: 0.35 };
  for (const [e, panes, gates] of [[NORTH, [[1.45, 2.4], [4.35, 2.7], [7.4, 2.7], [10.45, 2.7], [16.7, 2.7], [19.7, 2.6], [22.6, 2.6], [25.5, 2.6], [28.4, 2.4]], [[13.7, 1.9], [32, 1.2]]], [WEST, [[1.45, 2.4], [4.4, 2.5], [7.1, 2.5], [9.8, 2.5], [13.2, 2.5], [16.1, 2.7]], [[19.1, 1.2]]]]) {
    const F = front(f, e), V = along(e);
    f.quad(FOOT, V(0, -drop, 0), V(e.len, -drop, 0), V(e.len, 2.8, 0), V(0, 2.8, 0), V.n); field(f, V, WOOD, 0, e.len, 2.8, Y0 + 0.1, 0.02);
    for (const [t, w] of panes) { const y = p.ground(...at(e, t, 0.4)) + 0.32; F.window(t, y, w, HEAD - y, pane); }
    for (const [t, w] of gates) F.door(t, HEAD, w, doors);
  }
  // The canopy: a slope of copper down to a thin edge, mitred at the corner.
  const run = (a, b, c, d, n) => { // the wall from a to b, the edge from d to c
    f.quad(CANOPY, [a[0], Y1, a[1]], [b[0], Y1, b[1]], [c[0], Y0 + 0.14, c[1]], [d[0], Y0 + 0.14, d[1]], [n[0], 2, n[1]]);
    f.quad(LIP, [d[0], Y0, d[1]], [c[0], Y0, c[1]], [c[0], Y0 + 0.14, c[1]], [d[0], Y0 + 0.14, d[1]], [n[0], 0, n[1]]); f.quad(WOOD, [a[0], Y0, a[1]], [b[0], Y0, b[1]], [c[0], Y0, c[1]], [d[0], Y0, d[1]], [0, -1, 0]);
  };
  run([0, 0], [B, 0], [B, -O], [-O, -O], N); run([0, 0], [0, D], [-O, D], [-O, -O], W);
  for (const [q, n] of [[[[B, 0], [B, -O]], E], [[[0, D], [-O, D]], S]]) f.tri(LIP, [q[0][0], Y1, q[0][1]], [q[1][0], Y0, q[1][1]], [q[0][0], Y0, q[0][1]], [n[0], 0, n[1]]);
  range(24).forEach((i) => { const t = 1.4 * i + 0.4; g.quad(LIP, [t, Y1 + 0.02, 0], [t + 0.05, Y1 + 0.02, 0], [t + 0.05, Y0 + 0.16, -O], [t, Y0 + 0.16, -O], [0, 2, -1]); if (t < D) g.quad(LIP, [0, Y1 + 0.02, t], [0, Y1 + 0.02, t + 0.05], [-O, Y0 + 0.16, t + 0.05], [-O, Y0 + 0.16, t], [-1, 2, 0]); });
}

/** The two set-back floors in green sheet with standing seams, and the flagpoles before them. */
function copper(p, f, g) {
  const box = (ring, y0, y1, walls) => {
    f.walls(ring, y0, y1, COPPER); f.band(ring, y1 - 0.1, y1 + 0.08, 0.08, SEAM);
    for (const e of walls) { const V = along(e), n = Math.round(e.len / 0.6); for (let i = 1; i < n; i++) if (!e.skip?.((e.len * i) / n)) ledge(g, V, SEAM, (e.len * i) / n - 0.02, (e.len * i) / n + 0.02, e.from ?? y0, y1 - 0.1, 0.05); }
  };
  const Y1 = 23.7, Y2 = 25.9, x0 = 3, x1 = 18.1, z0 = 1.3, z1 = 20.3, zm = 10.3, sash = { frame: SEAM, bar: SEAM, bars: [0, 0], fw: 0.07, out: 0.08, depth: 0.1, lit: 0.5 };
  const lower = [[x0, z0], [x1, z0], [x1, zm], [13.4, zm], [13.4, z1], [x0, z1]], left = wallOf([x0, z0], [x0, z1], W), north = wallOf([x0, z0], [x1, z0], N), right = wallOf([x1, z0], [x1, zm], E), TOP = 22.15;
  box(lower, HIGH, Y1, [left, north, right].map((e) => ({ ...e, from: TOP })));
  const L = front(f, left), M = front(f, north), O = front(f, right);
  range(10).forEach((i) => L.window(1.3 + 1.5 * i, 20.5, 1, 1.5, sash)); L.window(left.len - 1.6, 20.9, 1.3, 1.25, { ...sash, arch: true, bars: [2, 0] });
  range(10).forEach((i) => M.window(0.85 + 1.49 * i, 20.5, 1, 1.5, sash)); range(5).forEach((i) => O.window(1 + 1.75 * i, 20.5, 1.1, 1.6, sash));
  flat(f, ROOF, x0, x1, z0, zm, Y1); flat(f, ROOF, x0, 13.4, zm, z1, Y1);
  const u = rect(4.4, 14.9, 3.7, 10.3), v = [[4.4, 3.7], [14.9, 3.7], [14.9, 10.2], [13.3, 10.2], [13.3, 19.2], [4.4, 19.2]];
  box(v, Y1, Y2, [wallOf([4.4, 3.7], [4.4, 19.2], W), wallOf(u[0], u[1], N), wallOf([14.9, 3.7], [14.9, 10.2], E)]);
  flat(f, ROOF, 4.4, 14.9, 3.7, 10.2, Y2); flat(f, ROOF, 4.4, 13.3, 10.2, 19.2, Y2); p.box(2.4, 0.5, 2.4, WHITE, 9.8, Y2 + 0.25, 6.4);
  for (const [x, z] of [[3.2, 2.4], [3.2, 8.6], [3.2, 14.4], [9.5, 1.5], [15.5, 1.5]]) p.cyl(0.03, 0.06, 6.2, 6, WHITE, x, Y1 + 3.1, z);
}

/** The low house: a terrace behind the dark edge, a strip of sloping glass, steep copper with roof windows, a flat top. */
function short(p, f, g) {
  const P = along(NORTH), G = 1.5, K = 4.9, y0 = LOW + 0.35, y1 = 14.6, y2 = 18.6, x0 = A + 0.06, sl = (z) => y1 + ((y2 - y1) * (z - G - 0.15)) / (K - G - 0.15);
  ledge(f, P, EDGE, A + 0.24, B, LOW - 0.35, y0, 0.24, -0.35); kerb(f, P, EDGE, x0, B, LOW, y0, -0.35);
  flat(f, DECK, x0, B, 0, G + 0.4, y0 - 0.12); rail(p, P, x0 + 0.1, B - 0.1, y0, -0.15, STEEL);
  f.quad(GLAZED, [x0, y0 - 0.12, G - 0.35], [B, y0 - 0.12, G - 0.35], [B, y1, G], [x0, y1, G], [0, 0.2, -1]); range(12).forEach((i) => { const x = x0 + 0.05 + ((B - x0 - 0.1) * i) / 11; g.quad(SEAM, [x - 0.03, y0 - 0.12, G - 0.38], [x + 0.03, y0 - 0.12, G - 0.38], [x + 0.03, y1, G - 0.03], [x - 0.03, y1, G - 0.03], [0, 0.2, -1]); });
  f.block((x0 + B) / 2, G + 0.12, ...N, B - x0, y1 - 0.05, y1 + 0.1, 0.4, SEAM);
  f.quad(COPPER, [x0, sl(G - 0.2), G - 0.2], [B, sl(G - 0.2), G - 0.2], [B, y2, K], [x0, y2, K], [0, 1, -1]);
  range(24).forEach((i) => { const x = x0 + 0.3 + 0.6 * i; if (x < B) g.quad(SEAM, [x, sl(G) + 0.04, G], [x + 0.05, sl(G) + 0.04, G], [x + 0.05, y2 + 0.04, K], [x, y2 + 0.04, K], [0, 1, -1]); });
  for (const x of [21.2, 22.6, 26.4, 27.8]) for (const [hex, w, d, z0, z1] of [[EDGE, 1, 0.06, 2.35, 3.75], [GLAZED, 0.84, 0.09, 2.45, 3.65]]) f.quad(hex, [x - w / 2, sl(z0) + d, z0], [x + w / 2, sl(z0) + d, z0], [x + w / 2, sl(z1) + d, z1], [x - w / 2, sl(z1) + d, z1], [0, 1, -1]);
  // The gable end, the flat top and the wall to the yard.
  f.quad(COPPER, [B, y0 - 0.2, G - 0.35], [B, y0 - 0.2, K], [B, y2, K], [B, y1, G], [1, 0, 0]); plain(f, COPPER, [B, K], [B, 10.9], E, LOW - 0.1, y2);
  plain(f, WALL, [x0, 10.9], [B, 10.9], S, LOW - 0.1, y2); flat(f, DECK, x0, B, K, 10.9, y2); rail(p, along(wallOf([x0, K + 0.2], [B, K + 0.2], N)), 0, B - x0, y2, 0, STEEL);
  flat(f, DECK, 26.2, B, 10.9, 21.7, LOW);
}

/** The bank: slim windows, each beside a fin of pale stone, dark fields between the floors; from the fifth bay on white metal takes over above the fourth row. */
function bank(p, f, drop) {
  const g = f.fine ?? f, ROWS = [5.5, 8.4, 11.35, 14.2, 17.1], H = 1.58, T0 = 16.45, T1 = 19.55, T2 = 22.7, T3 = 25.2, STEP = 1.23;
  f.walls(BANK, -drop, T0, PANEL);
  for (const [e, stone] of [[HAMN, 4], [VALL, 0]]) {
    const F = front(f, e), G = front(g, e), V = along(e), n = Math.floor(e.len / STEP), s = e.len / n, cut = stone * s;
    range(n).forEach((i) => ROWS.slice(0, i < stone ? 5 : 4).forEach((y, k) => {
      const t = s * i + (k % 2 ? 0.02 : 0.1); // the fins jump a little from floor to floor
      F.window(t + 0.83, y, 0.56, H, { frame: SLOT, bar: SLOT, bars: [0, 0], fw: 0.04, out: 0.02, depth: 0.1, lit: 0.4 });
      F.block(t + 0.27, 0.46, k ? y - 0.95 : 4.4, y + H + 0.02, 0.16, FIN); G.block(t + 0.3, 0.6, y + H + 0.02, y + H + 0.42, 0.24, ROUGH);
    }));
    if (stone) { field(f, V, PANEL, 0, cut, T0, T1); ledge(f, V, METAL, 0, cut, T1 - 0.08, T1 + 0.1, 0.1); }
    // White metal, two floors: tall narrow windows between broad posts.
    const metal = (y0, y1, from, bay) => {
      const m = Math.round((e.len - from) / bay), b = (e.len - from) / m; field(f, V, METAL, from, e.len, y0, y1, 0.02);
      range(m).forEach((i) => F.window(from + b * (i + 0.5), y0 + 0.3, 0.52, y1 - y0 - 0.55, { frame: SLOT, bar: SLOT, bars: [0, 0], fw: 0.02, out: 0.03, depth: 0, lit: 0.45 }));
      range(m + 1).forEach((i) => G.block(Math.min(e.len - 0.15, Math.max(from + 0.15, from + b * i)), 0.3, y0 + 0.1, y1 - 0.1, 0.16, WHITE)); ledge(f, V, WHITE, from, e.len, y0 - 0.06, y0 + 0.12, 0.2); ledge(f, V, WHITE, from, e.len, y1 - 0.14, y1, 0.2);
    };
    metal(T0, T1, cut, STEP); metal(T1, T2, 0, 1.6);
    ledge(f, V, WHITE, 0, e.len, T2, T2 + 0.2, 0.12, -0.3); field(f, V, GLAZED, 0, e.len, T2 + 0.2, T2 + 1.05, -0.12); kerb(f, V, GLAZED, 0, e.len, T2 + 0.2, T2 + 1.05, -0.14);
    // The ground floor: glass in dark frames under a flat canopy.
    const k = Math.round(e.len / 3), w = e.len / k, way = stone ? Math.floor(k / 2) : k - 1;
    range(k).forEach((i) => { const t = w * (i + 0.5); if (i === way) return F.door(t, 2.7, 1.8, { frame: DOOR, bar: DOOR, glass: DOOR, bars: [1, 1], door: true, panes: true, fw: 0.08, out: 0.04, depth: 0.3 }); const y = p.ground(...at(e, t, 0.4)) + 0.4; F.window(t, y, w - 0.55, 3 - y, { frame: DOOR, bar: DOOR, bars: [1, 0], fw: 0.08, out: 0.04, depth: 0.1, lit: 0.8 }); });
    if (stone) ledge(f, V, EDGE, 0.4, e.len - 0.4, 3.85, 4.1, 1.6);
  }
  // Walls to the yards, flat roofs at three heights, and the floor that stands back behind the terrace.
  for (const [a, b, n] of [[BANK[1], BANK[2], W], [BANK[2], BANK[3], N], [BANK[3], BANK[4], E], [BANK[5], BANK[6], E]]) plain(f, METAL, a, b, n, T0, b === BANK[2] || a === BANK[5] ? T2 : T0 + 0.01);
  plain(f, METAL, BANK[0], [16.5, D + 0.05], N, T0, T2); plain(f, METAL, [16.5, D + 0.05], [16.5, 34], E, T0, T2); plain(f, METAL, [16.5, 34], [X1, 34], N, T0, T2);
  flat(f, DECK, X, 16.5, D + 0.05, Z1, T2); flat(f, DECK, 16.5, X1, 34, Z1, T2); f.quad(ROOF, ...[[13.8, 16.1], [26.15, 16.2], [26.1, 25.87], [13.8, 25.9]].map(([x, z]) => [x, T0, z]), UP); f.tri(ROOF, ...[[13.8, 25.9], [26.1, 25.87], [X1, 33.2]].map(([x, z]) => [x, T0, z]), UP); f.tri(ROOF, ...[[13.8, 25.9], [X1, 33.2], [13.8, 34]].map(([x, z]) => [x, T0, z]), UP);
  flat(f, MOSS, X + 1.6, X + 2.5, 22, Z1 - 4.6, T2 + 0.06); flat(f, MOSS, X + 3, X1 - 1, Z1 - 3.4, Z1 - 2.4, T2 + 0.06);
  const C = rect(5.6, 16.4, D + 0.2, 46.8); f.walls(C, T2, T3, METAL); flat(f, ROOF, 5.6, 16.4, D + 0.2, 46.8, T3); f.band(C, T3 - 0.12, T3 + 0.1, 0.15, WHITE);
  for (const e of [wallOf(C[0], C[3], W), wallOf(C[3], C[2], S)]) { const F = front(f, e), n = Math.round(e.len / 2.4); range(n).forEach((i) => F.window((e.len * (i + 0.5)) / n, T2 + 0.3, 2.05, 1.95, { frame: WHITE, bar: WHITE, bars: [1, 0], fw: 0.06, out: 0.03, depth: 0, lit: 0.45 })); }
  for (const [x, z] of [[8.5, 36], [12, 41], [9, 25]]) p.box(1.8, 0.7, 1.8, STEEL, x, T3 + 0.35, z);
}
