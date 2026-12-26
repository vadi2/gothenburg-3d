// The house of 1983 to 1985 between Linnégatan, Olivedalsgatan and the yard of block Slottsskogsledet: yellow brick, over a floor of pale plaster towards Linnégatan, a steep storey of dark red sheet,
// a front that steps out three times with a tower of glazed balconies in every corner behind the steps, and a glazed bay at the corner of Olivedalsgatan.
// Plan and eaves: the open base map (metres over the sea, less 2). Where bays, glazed towers and the yard's balconies stand: the city's aerial photo of 2025. Linnégatan: the photos in the city museum's
// report 2024:04 (pages 31, 32 and 37). The eastern 23 m of Olivedalsgatan, window by window: an estate agent's photograph from a balcony of no. 64 (what it shows: docs/reference/linnegatan.md).
// Guesses: the western half of Olivedalsgatan's front (the eastern one turned round, with one more row of windows), windows between the steps of Linnégatan, the shops' fronts and the yard's windows.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter, under } from './haga-dragonen.js';
import { slab, upright } from './haga-kanonen.js';
import { door } from './linne-east.js';
import { bay, edge, off } from './linne-row.js';
import { cross } from './linnegatan-64.js';

const flat = (h) => paint(h, 0), V = ([x, z], y) => [x, y, z];
const BRICK = paint('#c2a270', 'brick'), PLASTER = paint('#b9b09d', 'ochre'), CREAM = flat('#d3cbb8'), RED = paint('#7e3b39', 'copper'), RIM = flat('#6a302e'), BROWN = flat('#493a33'), DARK = flat('#2f3a34'), TEAL = flat('#2c4742'), PIPE = flat('#5a2b27'), WHITE = flat('#c9cac3');
const O = [-815, 1745], L = (x, z) => [x - O[0], z - O[1]];

// Street walls, left to right seen from outside. Linnégatan's last part bends a little, to the wall of the curved house (linneplatsen-1985.js).
const NW = L(-832.6, 1708.6), N = edge(L(-774.8, 1709.7), NW), W = edge(NW, L(-852.3, 1780.6)), S = edge(W.b, L(-857.5, 1804.8)), END = L(-846.3, 1807.7);
const STEPS = [[23.6, 30.7], [45.4, 52.5], [67.4, W.len]], OUT = 2.7, TOWER = 2.9;
// Floors: the first above the shops, their height, and how many there are under the eaves. The house climbs with the street, at the first step and where the chimneys' shadow falls in the south.
const FLOOR = 2.6, LOW = { base: 15.1, n: 7, roof: [33.3, 36.2, 39.3, 35.3] }, HIGH = { base: 15.1, n: 8, roof: [35.8, 38.3, 39.8, 35.4] }, TOP = { base: 16.1, n: 8, roof: [36.8, 39.3, 40.9, 36.4] };
const RISE = 12.6; // on wall S
const split = (t0, t1) => spread(t0, t1, Math.max(1, Math.round((t1 - t0) / 2.8))); // windows and doors of a shop front

// What stands outside the map's outline, which lies two metres further in along Linnégatan.
const STRIP = [W.a, W.b, S.b, off(S.b, S.n, -4), off(W.b, W.n, -4), off(W.a, W.n, -4)];
// Shops: wall, the middles of their windows, of their door, height of the floor above. The fronts are divided by shop() below.
const SHOPS = [[W, split(4, 14.2).filter((_, i) => i !== 1), split(4, 14.2)[1], LOW.base], ...[STEPS[0][1], STEPS[1][1]].map((a) => [W, split(a + 3.2, a + 14.4).filter((_, i) => i !== 2), split(a + 3.2, a + 14.4)[2], HIGH.base])];

export default [
  { name: 'Linnégatan and Olivedalsgatan, house of 1985', at: [-821, 1712], origin: O, heading: 0, sea: 2, door: [-30, -5], fine: true, build,
    solids: [STRIP, ...[[W, 0, 3.7, 1.4], [W, 14.5, 18.5, 1], ...STEPS.map(([a, b]) => [W, a, b, OUT]), ...STEPS.slice(0, 2).map(([, b]) => [W, b, b + TOWER, OUT + 0.35]), [S, 0, TOWER, OUT + 0.35], [S, 18.2, 23.9, 1.2]].map(([e, a, b, d]) => bay(null, e, a, b, d).ring)],
    shops: SHOPS.map(([e, ts, door, base]) => counter(e, ts, door, base - 1.15, 33.3, true)) },
];

// The roof in section: edge over the street, top of the steep storey, ridge, edge over the yard.
const DEEP = [-0.25, 1.7, 6.6, 13.5], YARD = 13.3;
const cut = (e, t) => DEEP.map((d) => off(at(e, t), e.n, -d)), miter = (e, g) => DEEP.map((d) => cross(e, d, g, d));
const LAST = [-0.25, 1.7, 5.9, 11.8].map((d) => [S.b[0] + ((END[0] - S.b[0]) * d) / 11.57, S.b[1] + ((END[1] - S.b[1]) * d) / 11.57]);
const YN = edge(cross(N, YARD, W, YARD), off(N.a, N.n, -YARD)), YS = edge(END, cross(W, YARD, S, YARD)), YW = edge(YS.b, YN.a); // walls to the yard
const YRISE = YS.len * (1 - RISE / S.len); // where the roof over YS steps down

const o = { frame: BROWN, bar: BROWN, bars: [1, 0], fw: 0.07, out: 0.03, depth: 0.14, lit: 0.42 }, glass = { ...o, frame: DARK, bar: DARK, bars: [1, 1], depth: 0.05, thick: 0.03, fw: 0.06, lit: 0.35 };
const on = (e, x, z) => { const q = L(x, z); return ((q[0] - e.a[0]) * (e.b[0] - e.a[0]) + (q[1] - e.a[1]) * (e.b[1] - e.a[1])) / e.len; };

function build(p, f, drop) {
  const wall = (hex, e, y0, y1, t0 = 0, t1 = e.len) => f.quad(hex, V(at(e, t0), y0), V(at(e, t1), y0), V(at(e, t1), y1), V(at(e, t0), y1), [e.n[0], 0, e.n[1]]);
  const g = (e, t) => p.ground(...at(e, t, 0.4)), shopTop = (P) => P.base - 0.4;

  // ---- walls, roof ----
  const roof = (e, A, B, { roof: y }) => {
    for (let i = 0; i < 3; i++) slab(f, RED, V(A[i], y[i]), V(B[i], y[i]), V(B[i + 1], y[i + 1]), V(A[i + 1], y[i + 1]));
    const back = (q, d) => off(q, e.n, d);
    f.quad(RIM, V(A[0], y[0] - 0.3), V(B[0], y[0] - 0.3), V(B[0], y[0]), V(A[0], y[0]), [e.n[0], 0, e.n[1]]); under(f, RIM, y[0] - 0.3, A[0], B[0], back(B[0], -0.3), back(A[0], -0.3));
    f.quad(RIM, V(A[3], y[3] - 0.25), V(B[3], y[3] - 0.25), V(B[3], y[3]), V(A[3], y[3]), [-e.n[0], 0, -e.n[1]]); under(f, RIM, y[3] - 0.25, A[3], B[3], back(B[3], 0.3), back(A[3], 0.3));
  };
  /** End of a roof above what stands beside it. */
  const end = (n, Q, { roof: y }, foot) => upright(f, BRICK, n, V(Q[2], foot), V(Q[3], foot), V(Q[3], y[3]), V(Q[2], y[2]), V(Q[1], y[1]), V(Q[0], y[0]), V(Q[0], foot));
  const corner = miter(N, W), first = cut(W, STEPS[0][0]), bend = miter(W, S), rise = cut(S, RISE).map((q, i) => (i < 3 ? q : at(YS, YRISE))), south = [W.n[1], -W.n[0]], north = south.map((v) => -v);
  roof(N, cut(N, 0), corner, LOW); roof(W, corner, first, LOW); roof(W, first, bend, HIGH); roof(S, bend, rise, HIGH); roof(S, rise, LAST, TOP);
  end([1, 0], cut(N, 0), LOW, 30); end(north, first, HIGH, 33); end(north, rise, TOP, 35); end(south, LAST, TOP, 33);
  wall(BRICK, N, -drop, LOW.roof[0]);
  for (const [e, P, t0, t1] of [[W, LOW, 0, STEPS[0][0]], [W, HIGH, STEPS[0][0], W.len], [S, HIGH, 0, RISE], [S, TOP, RISE, S.len]]) { wall(PLASTER, e, -drop, P.base, t0, t1); wall(BRICK, e, P.base, P.roof[0], t0, t1); }
  wall(BRICK, YN, -drop, LOW.roof[3]); wall(BRICK, YW, -drop, HIGH.roof[3]); wall(BRICK, YS, -drop, TOP.roof[3], 0, YRISE); wall(BRICK, YS, -drop, HIGH.roof[3], YRISE);
  { const [a, b] = [11, YARD].map((d) => off(N.a, N.n, -d)); upright(f, BRICK, [1, 0], V(a, -drop), V(b, -drop), V(b, 30), V(a, 30)); } // beside the neighbour, whose yard wall stands further in

  const F = { N: front(f, N), W: front(f, W), S: front(f, S) }, sill = (P, k) => P.base + k * FLOOR + 0.75, all = (P, from = 0) => Array.from({ length: P.n - from }, (_, i) => i + from);
  /** A column of windows on the floors `ks`; `tall` = down to the floor, with a rail. */
  const column = (G, P, t, w = 1, { ks = all(P), tall = false, bars = w > 1.5 ? 2 : w < 0.7 ? 0 : 1 } = {}) => {
    for (const k of ks) { const y = sill(P, k); if (tall) { G.window(t, y - 0.6, w, 1.95, { ...o, bars: [bars, 0] }); for (const v of [0, 0.25, 0.5]) G.block(t, w + 0.1, y - 0.2 + v, y - 0.15 + v, 0.1, BROWN); } else { G.window(t, y, w, 1.35, { ...o, bars: [bars, 0] }); G.block(t, w + 0.15, y - 0.13, y - 0.05, 0.08, BROWN); } }
  };
  /** `n` windows side by side in a box in the steep storey. */
  const attic = (e, { roof: [y] }, t, n = 3) => { const [x, z] = off(at(e, t), e.n, 0.02), w = n * 0.95 + 0.2; f.block(x, z, ...e.n, w, y + 0.3, y + 2.5, 0.02, RED); f.dormer(x, z, ...e.n, y + 0.3, w, 2.2, 1.75, RED, RED, { ...o, rise: 0.06, frame: RIM, bar: RIM, bars: [n - 1, 0], thick: 0.12, trim: 0.25, sill: 0.4, lit: 0.45 }); };

  // ---- Olivedalsgatan ----
  const half = (turn) => {
    const T = turn ? (t) => N.len - t : (t) => t, ks = all(LOW, turn ? 0 : 1), G = F.N;
    if (!turn) for (const t of [3.4, 4.1, 4.9]) column(G, LOW, t, 0.42, { ks }); else column(G, LOW, T(5.4), 1.5, { ks });
    if (!turn) column(G, LOW, 5.9, 0.8, { ks }); for (const t of [11.7, 13.4]) column(G, LOW, T(t), 0.7, { ks }); column(G, LOW, T(12.55), 0.42, { ks }); for (const t of [15.6, 17]) column(G, LOW, T(t), 0.85, { ks });
    // Canted bay under the eaves, on a pale ledge.
    const [b0, b1] = [T(8.1), T(10.7)].sort((a, b) => a - b), B = bay(f, N, b0, b1, 0.8, 0.55), y0 = sill(LOW, 1) - 0.75;
    f.walls(B.ring, y0, LOW.roof[0] - 0.3, BRICK); under(f, CREAM, y0, ...B.ring); f.band(B.ring, LOW.roof[0] - 0.5, LOW.roof[0] + 0.1, 0.12, RIM); p.prism(p.grow(B.ring, 0.12), LOW.roof[0] + 0.1, LOW.roof[0] + 0.2, RED, RED);
    for (const e of [B.left, B.face, B.right]) for (const k of all(LOW, 1)) front(f, e).window(e.len / 2, sill(LOW, k), e.len - 0.12, 1.35, { ...o, bars: [e === B.face ? 1 : 0, 0], depth: 0.05 });
    // A part that stands half a metre forward.
    const [q0, q1] = [T(18), T(26)].sort((a, b) => a - b), Q = bay(f, N, q0, q1, 0.5), H = front(f, Q.face), u = (t) => (turn ? 26 - t : t - 18);
    f.walls(Q.ring, -drop, LOW.roof[0] - 0.3, BRICK); f.band(Q.ring, LOW.roof[0] - 0.3, LOW.roof[0] + 0.1, 0.12, RIM); p.prism(p.grow(Q.ring, 0.12), LOW.roof[0] + 0.1, LOW.roof[0] + 0.18, RED, RED);
    column(H, LOW, u(18.75), 0.9, { ks }); column(H, LOW, u(22.1), 2, { ks });
    // Dark green windows under pale ledges, below them brick: in the east right under the first row of brown ones, in the west, where the pavement lies lower, a floor further down.
    for (const [G1, t, w] of [[G, T(9.4), 2.6], [G, T(12.55), 2.3], [G, T(16.3), 2.1], [H, u(20.4), 2.4], [H, u(23.6), 2.4]]) { const s = turn ? Math.max(g(G1.e, t) + 0.9, 12.4) : 14.9, top = turn ? 14.9 : 17.1; G1.window(t, s, w, top - s, { ...o, frame: TEAL, bar: TEAL, bars: [2, 0], lit: 0.6 }); }
    G.block(T(9.4), 4, y0 - 0.45, y0, 0.55, CREAM); H.block(4, 8.1, ...(turn ? [15.2, 15.6] : [17.2, 17.6]), 0.3, CREAM); if (turn) column(G, LOW, T(9.4), 2, { ks: [0] });
    attic(N, LOW, T(6.9), 1); attic(N, LOW, T(9.6), 1); for (const t of [12.6, 16.4]) attic(N, LOW, T(t)); if (!turn) attic(N, LOW, 4, 3); attic(N, LOW, T(21), 2); attic(N, LOW, T(25), 2);
    f.drain(N, T(14.3), -drop, LOW.roof[0] - 0.2, { out: 0.08, hex: PIPE });
  };
  half(false); half(true); column(F.N, LOW, N.len / 2, 1.6); door(p, F.N, N.len / 2, 1.5, 14.6, { frame: TEAL, bar: TEAL, glass: TEAL }); attic(N, LOW, N.len / 2, 2);
  // The gate at the eastern end, dark, with small panes above it.
  { const s = g(N, 1.4) + 0.05; F.N.window(1.4, s, 1.9, 2.6, { ...o, frame: DARK, bar: DARK, glass: DARK, door: true, bars: [1, 1] }); F.N.window(1.4, s + 2.8, 1.9, Math.min(1.7, 17.6 - s - 2.8), { ...glass, bars: [2, 2] }); }

  // ---- Linnégatan ----
  /** Shop front in the plaster between t0 and t1. */
  const shop = (G, P, t0, t1, way) => { const y = shopTop(P) - 0.75; for (const [i, t] of split(t0, t1).entries()) { const s = g(G.e, t); if (i === way) door(p, G, t, 1.3, Math.min(shopTop(P) - 0.2, s + 2.9), { frame: DARK, bar: DARK, glass: DARK }); else G.window(t, s + 0.55, 2, y - s - 0.55, { ...o, frame: DARK, bar: DARK, bars: [1, 0], lit: 0.8, depth: 0.25 }); } G.block((t0 + t1) / 2, t1 - t0, shopTop(P), P.base - 0.05, 0.14, CREAM); };
  /** Tower of glazed balconies on wall e: dark frames, a pale strip down the southern edge, pale floors. */
  const tower = (e, P, t0, t1, d) => {
    const B = bay(f, e, t0, t1, d), foot = P.base - 0.25, top = P.base + P.n * FLOOR; f.walls(B.ring, -drop, foot, PLASTER); f.walls(B.ring, foot, top, DARK); p.prism(p.grow(B.ring, 0.08), top, top + 0.14, WHITE, WHITE);
    shop(front(f, B.face), P, 0.2, B.face.len - 0.2, -1);
    for (const q of [B.left, B.face, B.right]) { const G = front(f, q), strip = q === B.left ? 0 : 0.35; for (const k of all(P)) { const y = P.base + k * FLOOR; G.block(q.len / 2, q.len, y - 0.12, y + 0.02, 0.05, WHITE); if (q.len - strip > 0.7) G.window((q.len - strip) / 2, y + 0.12, q.len - strip - 0.14, FLOOR - 0.35, { ...glass, bars: [q.len > 2 ? 2 : 1, 1] }); } if (strip) G.block(q.len - strip / 2, strip, foot, top, 0.06, WHITE); }
  };
  /** Part that steps out of wall W and has the steep storey on its own front. Returns its front. */
  const stepOut = (P, t0, t1, d) => {
    const B = bay(f, W, t0, t1, d), [y0, y1] = P.roof, top = y1 + 0.35, e = B.face, G = front(f, e); f.walls(B.ring, -drop, P.base, PLASTER); f.walls(B.ring, P.base, y0, BRICK);
    const S0 = (t, k) => off(at(W, t), W.n, k), lip = [t0 - 0.12, t1 + 0.12].map((t) => S0(t, d + 0.25)), high = [t0 - 0.12, t1 + 0.12].map((t) => S0(t, d - 1.7)), back = [t0 - 0.12, t1 + 0.12].map((t) => S0(t, -2.8));
    f.quad(RIM, V(lip[0], y0 - 0.3), V(lip[1], y0 - 0.3), V(lip[1], y0), V(lip[0], y0), [W.n[0], 0, W.n[1]]); under(f, RIM, y0 - 0.3, lip[0], lip[1], S0(t1 + 0.12, -0.1), S0(t0 - 0.12, -0.1));
    slab(f, RED, V(lip[0], y0), V(lip[1], y0), V(high[1], y1), V(high[0], y1)); slab(f, RED, V(high[0], y1), V(high[1], y1), V(back[1], top), V(back[0], top));
    for (const i of [0, 1]) upright(f, RED, i ? south : north, V(lip[i], y0 - 0.3), V(lip[i], y0), V(high[i], y1), V(back[i], top), V(back[i], y0 - 0.3));
    return { G, e, B };
  };
  // The corner of Olivedalsgatan: a glazed bay that ends in a room of red sheet under a hip.
  { const y = LOW.roof[0], B = bay(f, W, 0.05, 3.7, 1.4, 0.6), ring = p.grow(B.ring, 0.2), tip = off(at(W, 1.9), W.n, -2.2);
    f.walls(B.ring, -drop, LOW.base - 0.3, PLASTER); f.walls(B.ring, LOW.base - 0.3, y, CREAM); f.walls(ring, y, y + 2.6, RED); under(f, RIM, y, ...ring); f.band(ring, y + 2.45, y + 2.65, 0.15, RIM);
    for (const q of [B.left, B.face, B.right]) { const G = front(f, q); for (let k = 0; k < LOW.n; k++) G.window(q.len / 2, LOW.base + k * FLOOR + 0.3, q.len - (q === B.face ? 0.2 : 0.5), 2.05, { ...glass, bars: [q === B.face ? 2 : 0, 1] }); G.window(q.len / 2, 11.5, q.len - 0.3, 2.6, { ...glass, bars: [q === B.face ? 1 : 0, 0], lit: 0.7 }); }
    for (const e of ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]))) { slab(f, RED, V(off(e.a, e.n, 0.15), y + 2.65), V(off(e.b, e.n, 0.15), y + 2.65), V(tip, y + 4.6)); if (e.n[0] * W.n[0] + e.n[1] * W.n[1] > 0.3) front(f, e).window(e.len / 2, y + 0.7, e.len - 0.35, 1.5, { ...glass, frame: RIM, bar: RIM, bars: [e.len > 2 ? 2 : 0, 0] }); } }
  for (const [t, w, tall] of [[5.3, 1.2], [8, 0.9, true], [10.6, 1.2], [13.1, 0.9], [20.1, 1.2], [22.4, 0.9, true]]) column(F.W, LOW, t, w, { tall });
  shop(F.W, LOW, 4, 14.2, 1); shop(F.W, LOW, 18.8, 23.4, -1); attic(W, LOW, 6.6); attic(W, LOW, 11.6); attic(W, LOW, 21, 2);
  { const { G, e } = stepOut(LOW, 14.5, 18.5, 1); for (const t of [1.1, 2.9]) column(G, LOW, t, 0.9); shop(G, LOW, 0.2, e.len - 0.2, -1); attic(e, LOW, 2, 2); }
  STEPS.forEach(([t0, t1], i) => {
    const { G, e, B } = stepOut(HIGH, t0, t1, OUT); column(G, HIGH, 1.8, 1.7); column(front(f, B.left), HIGH, 1.4, 0.8); shop(G, HIGH, 0.3, e.len - 0.3, i % 2); attic(e, HIGH, 3.5, i === 1 ? 3 : 2);
    const y = Math.max(13.4, g(e, 2.1) + 2.5); awning(f, at(e, 2.1), e.n, 3.4, y, y + 0.6, 1.4, i === 1 ? CREAM : RIM);
    if (i < 2) tower(W, HIGH, t1, t1 + TOWER, OUT + 0.35); else tower(S, HIGH, 0.15, TOWER, OUT + 0.35);
  });
  for (const a of [STEPS[0][1], STEPS[1][1]]) { for (const [t, w, tall] of [[4.8, 1.2], [7.6, 0.9, true], [10.4, 1.2], [13, 0.9]]) column(F.W, HIGH, a + t, w, { tall }); shop(F.W, HIGH, a + 3.2, a + 14.4, 2); attic(W, HIGH, a + 6); attic(W, HIGH, a + 11); f.drain(W, a + 9, -drop, HIGH.roof[0] - 0.2, { out: 0.08, hex: PIPE }); }
  for (const [P, t, w, tall] of [[HIGH, 4.8, 1.2], [HIGH, 7.6, 0.9, true], [HIGH, 10.6, 1.2], [TOP, 14.2, 1.2], [TOP, 16.8, 0.9, true]]) column(F.S, P, t, w, { tall });
  shop(F.S, HIGH, 3.2, RISE, 2); shop(F.S, TOP, RISE, 18, -1); attic(S, HIGH, 7); attic(S, TOP, 16); attic(S, TOP, 21); tower(S, TOP, 18.2, 23.9, 1.2); f.drain(S, RISE + 0.1, -drop, HIGH.roof[0] - 0.2, { out: 0.08, hex: PIPE }); f.drain(W, 19, -drop, LOW.roof[0] - 0.2, { out: 0.08, hex: PIPE });

  // ---- yard: brick parts that stand out, and between them the balconies, glazed, under pale lids ----
  const rows = (e, P, t0, t1) => { const G = front(f, e); for (const t of spread(t0, t1, Math.max(1, Math.round((t1 - t0) / 2.8)))) for (let k = -1; k < 8; k++) { const y = sill(P, k); if (y > g(e, t) + 0.6 && y + 1.6 < P.roof[3]) G.window(t, y, 1.2, 1.35, { ...o, depth: 0 }); } };
  const part = (e, P, t0, t1, d) => { const B = bay(f, e, t0, t1, d), y = P.roof[3] - 0.25, s = [e.b[0] - e.a[0], e.b[1] - e.a[1]].map((v) => v / e.len), Q = (t, k, h) => V(off(at(e, t), e.n, k), h); f.walls(B.ring, -drop, y - 0.4, BRICK); rows(B.face, P, 0.2, B.face.len - 0.2);
    slab(f, RED, Q(t0 - 0.1, d + 0.2, y - 0.4), Q(t1 + 0.1, d + 0.2, y - 0.4), Q(t1 + 0.1, -0.8, y + 0.65), Q(t0 - 0.1, -0.8, y + 0.65)); under(f, RIM, y - 0.4, ...[[t0 - 0.1, d + 0.2], [t1 + 0.1, d + 0.2], [t1 + 0.1, 0], [t0 - 0.1, 0]].map(([t, k]) => off(at(e, t), e.n, k)));
    for (const [t, k] of [[t0 - 0.1, -1], [t1 + 0.1, 1]]) upright(f, RED, s.map((v) => v * k), Q(t, d + 0.2, y - 0.4), Q(t, -0.8, y - 0.4), Q(t, -0.8, y + 0.65)); };
  const balconies = (e, P, t0, t1, d) => { const B = bay(f, e, t0, t1, d), G = front(f, B.face), n = Math.round((t1 - t0) / 5.5), foot = P.base - FLOOR + 1.6, top = P.roof[3] - 1; f.walls(B.ring, foot, top, WHITE); under(f, WHITE, foot, ...B.ring); p.prism(p.grow(B.ring, 0.1), top, top + 0.12, WHITE, WHITE);
    for (let k = 0; P.base + k * FLOOR + 2 < top; k++) { const y = P.base + k * FLOOR; for (const t of spread(0, B.face.len, n)) G.window(t, y + 0.95, B.face.len / n - 0.3, 1.45, { ...o, frame: WHITE, bar: WHITE, bars: [4, 0], fw: 0.05, depth: 0.04 }); } };
  const box = (e, [x0, z0], [x1, z1]) => [on(e, x0, z0), on(e, x1, z1)].sort((a, b) => a - b), parts = [[[-822.9, 1735.6], [-825.6, 1745]], [[-828.8, 1757], [-831.6, 1766.2]]].map(([a, b]) => box(YW, a, b)), last = on(YS, -838.6, 1787.6);
  for (const [a, b] of parts) part(YW, HIGH, a, b, 2.2);
  part(YS, HIGH, last, YS.len, 2.2); part(YW, HIGH, -0.04, 5.4, 2.2); // one part, round the bend of the wall
  balconies(YW, HIGH, 5.6, parts[1][0] - 0.2, 2); balconies(YW, HIGH, parts[1][1] + 0.2, parts[0][0] - 0.2, 2); balconies(YS, TOP, 4.5, last - 0.2, 1.8); rows(YW, HIGH, parts[0][1] + 0.4, YW.len - 0.3);
  const NP = [box(YN, [-813.8, 1722.8], [-804.7, 1722.8]), box(YN, [-793.2, 1722.8], [-783.7, 1722.8])];
  for (const [a, b] of NP) part(YN, LOW, a, b, 3.6); rows(YN, LOW, 0.4, NP[0][0] - 0.2); balconies(YN, LOW, NP[0][1] + 0.4, NP[1][0] - 0.4, 1.8); rows(YN, LOW, NP[1][1] + 0.3, YN.len - 0.4);
  // Chimneys and vents.
  for (const [e, t, y] of [[N, 12, 38.3], [N, 28, 38.3], [N, 45, 38.3], [W, 12, 38.3], [W, 33, 38.8], [W, 55, 38.8], [S, 5, 38.8], [S, 17, 39.8]]) f.chimney(...at(e, t, -5.2), y, y + 2, 1.1, 0.8, RED);
}
