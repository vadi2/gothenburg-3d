// Stora Hamnkanalen by Residenset, where the railway tunnel is built across the canal: ground filled in between steel walls, a pit, and on the north side a concrete trough that the boats go
// through, with a working bridge and its crane at the eastern end. Places are measured in an aerial photo of 21 September 2026 to about 2 m; the trough's size is the builder's own (20 x 8 x 5 m,
// half of it under water): docs/reference/canal-dam.md. Guesses: heights, what lies under the sheet, the crane's reach. Names and signs are left out.
// Drawn with the sculptor of landmarks-river.js: u along the canal from the road bridge, v to the north from the north quay (the canal is v 0 to -33.4), y up from the water. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { hash01 } from '../core/geo.js';
import { parts, rect } from './shipyard-cranes.js';

const E = -415.4, N = -78.3, TURN = (-16 * Math.PI) / 180, COS = Math.cos(TURN), SIN = Math.sin(TURN);
/** From u, v to metres east and north. */
export const world = ([u, v]) => [E + u * COS - v * SIN, N + u * SIN + v * COS];

const QUAY = DROP, BED = -0.8; // y: the street beside it; how deep things go into the water
/** The trough: u from its western mouth to the eastern one, v of its outer sides, how thick its walls are, how high they stand and where the deck over it lies. */
export const TROUGH = { u: [8, 28], v: [-12, -4], wall: 0.55, top: 2.15, under: 2.6, deck: 3 };
/** The working bridge: from side to side, from the south to the north, its road and what carries it. */
export const BRIDGE = { u: [31.5, 42.5], v: [-31, 0.6], deck: 2.35, under: 1.7, piers: [[-1.2, 1.2], [-17.8, 1.5], [-28.6, 1.5]] };
/** The pit south of the trough, anticlockwise; the ground filled in round it, west and east end. */
export const PIT = [[6, -28], [28.7, -28], [29, -17], [6, -14.4]];
export const FILL = { north: [5.5, 31.5], south: [6, 43.5], bank: -33.6 };

const RUST = ['#66503f', '#584637', '#725a45', '#4d3f34'], BEAM = '#574437', WALL = '#b9b8b2', YELLOW = '#d9a51c', STRIPE = '#c99a1e', TIMBER = ['#b99a6c', '#a98a5f', '#c4a87c', '#9c8159'], PLANK = '#b08d5c', DECK = ['#a3967f', '#968a75', '#aea189', '#8a7f6c'];
const SHEET = ['#3268b8', '#3a70c0', '#2d60ae', '#447ac8'], EARTH = ['#4a4743', '#4e4b46', '#474440'], WET = '#2f2926', MUD = '#35332f', PUDDLE = '#2a3030', RED = '#b0302a', PALE = '#d8d5c8', STEEL = '#8c9196', DARK = '#26292b';
const JIB = '#dcb416', CAB = '#2f6cad', LAMP_RED = { hex: '#e2281c', lit: 1.3 };
const pick = (list, i) => list[Math.floor(hash01(i * 7.31 + 0.37) * list.length)];
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Steel sheet piles from a to b: folded plates, seen from both sides, with a beam along the top if `cap`. */
function piles(s, a, b, y0, y1, seed, cap = true) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.3)), d = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], w = long / n;
  const P = (t, out, y) => [a[0] + d[0] * t - d[1] * out, a[1] + d[1] * t + d[0] * out, y];
  for (const i of range(n)) {
    const k = pick(RUST, seed + i), top = y1 + (hash01(seed + i * 3) - 0.5) * 0.12, fold = [[0, 0], [0.32, 0], [0.5, 0.34], [0.82, 0.34], [1, 0]];
    for (let j = 0; j < 4; j++) { const [p, q] = [fold[j], fold[j + 1]], at = (r, y) => P((i + r[0]) * w, r[1], y), wet = 0.42 + 0.14 * hash01(seed + i); s.quad(at(p, y0), at(q, y0), at(q, wet), at(p, wet), WET, true); s.quad(at(p, wet), at(q, wet), at(q, top), at(p, top), k, true); } // dark with wet at the foot
  }
  if (cap) s.beam(P(0, 0.4, y1 - 0.45), P(long, 0.4, y1 - 0.45), 0.16, 0.16, BEAM, 4);
}

/** Loose ground, `high(u, v)` over the water; its southern edge v0 may be a function of u. */
function soil(s, [u0, u1], [v0, v1], high, seed, step = 1.1) {
  const south = typeof v0 === 'function' ? v0 : () => v0, nu = Math.round((u1 - u0) / step), nv = Math.max(2, Math.round((v1 - south(u0)) / step));
  const at = (i, j) => { const u = u0 + ((u1 - u0) * i) / nu, v = south(u) + ((v1 - south(u)) * j) / nv, edge = !i || !j || i === nu || j === nv, off = (n) => (edge ? 0 : hash01(seed + i * 57 + j * 131 + n) - 0.5); return [u + off(3) * step * 0.7, v + off(5) * step * 0.7, high(u, v) + off(0) * 0.2]; };
  s.grid(range(nv + 1).map((j) => range(nu + 1).map((i) => at(i, j))), (r, c) => pick(EARTH, seed + r * 91 + c * 17), true);
}
const heap = (u, v, [cu, cv, ru, rv, h]) => h * Math.max(0, 1 - Math.hypot((u - cu) / ru, (v - cv) / rv)) ** 1.15;

/** Fence of a yellow board, posts and mesh along a line of points at height y. */
function fence(s, line, y) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 2.4)), at = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y + h];
    s.quad(at(0, 0), at(1, 0), at(1, 0.2), at(0, 0.2), YELLOW, true);
    for (const h of [0.6, 1.1]) s.beam(at(0, h), at(1, h), 0.022, 0.022, YELLOW, 4);
    s.bars(at(0, 0.2), at(1, 0.2), at(1, 1.1), at(0, 1.1), YELLOW);
    for (let j = 0; j <= n; j++) s.beam(at(j / n, 0), at(j / n, 1.2), 0.035, 0.035, STEEL, 4);
  }
}

function trough(s) {
  const { u: [u0, u1], v: [v0, v1], wall: t, top, under, deck } = TROUGH, inside = [v0 + t, v1 - t];
  for (const [a, b] of [[v0, inside[0]], [inside[1], v1]]) s.box(u0, u1, a, b, BED, top, WALL);
  for (const [v, d] of [[inside[0], 1], [inside[1], -1]]) { // the yellow stripe that the helmsman sees
    const y = [0.85, 1.25], x = v + d * 0.03, p = [[u0, x, y[0]], [u1, x, y[0]], [u1, x, y[1]], [u0, x, y[1]]];
    s.poly(d < 0 ? p : p.reverse(), STRIPE);
  }
  for (const i of range(9)) { // posts and beams that carry the deck
    const u = u0 + 0.35 + ((u1 - u0 - 0.7) * i) / 8;
    for (const v of [v0 + t / 2, v1 - t / 2]) { s.box(u - 0.13, u + 0.13, v - 0.13, v + 0.13, top, under, BEAM); s.box(u - 0.25, u + 0.25, v - 0.25, v + 0.25, top, top + 0.04, STEEL); }
    s.box(u - 0.12, u + 0.12, v0 - 0.3, v1 + 0.3, under, under + 0.22, BEAM);
  }
  const [a, b, c, d] = [u0 - 0.4, u1 + 0.4, v0 - 0.45, v1 + 0.45], W = 0.14;
  s.box(a, b, c, d, under + 0.22, deck, PLANK);
  for (const r of [[a, b, c - W, c], [a, b, d, d + W], [a - W, a, c - W, d + W], [b, b + W, c - W, d + W]]) s.box(...r, under + 0.05, deck + 0.5, PLANK, TIMBER[2]); // the planks round the sheet
  const nu = 34, nv = 14, at = (i, j) => { // the blue sheet, in folds
    const edge = !i || !j || i === nu || j === nv, off = (n) => (edge ? 0 : hash01(i * 13.7 + j * 71.3 + n) - 0.5), u = a + ((b - a) * (i + off(3) * 0.9)) / nu, v = c + ((d - c) * (j + off(7) * 0.9)) / nv;
    return [u, v, deck + (edge ? 0.34 : 0.2 + 0.22 * off(0))];
  };
  s.grid(range(nv + 1).map((j) => range(nu + 1).map((i) => at(i, j))), (r, k) => pick(SHEET, r * 31 + k * 7), true);
  for (const i of range(6)) { const u = a + 1.6 + i * 3.4; s.beam([u, c, deck + 0.42], [u + 0.3, d, deck + 0.42], 0.05, 0.05, TIMBER[i % 4], 4); } // battens that hold it down
  for (const [p, q] of [[[24.6, -6.4], [25.6, -10.6]], [[18.4, -8.6], [23, -7.4]]]) ladder(s, [...p, deck + 0.5], [...q, deck + 0.5]);
  for (const [u, face] of [[u0 - 0.55, -1], [u1 + 0.55, 1]]) { // a signal for the boats at either mouth: a guess where it hangs
    const v = v1 + 0.1;
    s.box(u - 0.12, u + 0.12, v - 0.2, v + 0.2, 1.75, 2.55, DARK);
    s.beam([u + face * 0.1, v, 2.35], [u + face * 0.16, v, 2.35], 0.1, 0.1, LAMP_RED, 8);
    s.beam([u + face * 0.1, v, 1.97], [u + face * 0.16, v, 1.97], 0.1, 0.1, '#1d4a30', 8);
  }
}

function ladder(s, a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = [(-(b[1] - a[1]) / l) * 0.22, ((b[0] - a[0]) / l) * 0.22], n = Math.round(l / 0.3);
  for (const d of [-1, 1]) s.beam([a[0] + x * d, a[1] + y * d, a[2]], [b[0] + x * d, b[1] + y * d, b[2]], 0.035, 0.035, '#c9ccce', 4);
  for (let i = 1; i < n; i++) { const p = a.map((c, k) => c + ((b[k] - c) * i) / n); s.beam([p[0] - x, p[1] - y, p[2]], [p[0] + x, p[1] + y, p[2]], 0.018, 0.018, '#c9ccce', 3); }
}

/** The ground filled in on both sides, the pit, and what holds them. */
function dam(s) {
  const { north, south, bank } = FILL, { u: [t0, t1], v: [v0, v1] } = TROUGH;
  soil(s, north, [v1 - 0.02, 0.35], (u, v) => 1.62 + heap(u, v, [21, -2, 7.5, 2.3, 1.5]) - (v < v1 + 0.5 ? 0.1 : 0), 11);
  soil(s, [6, 31.5], [(u) => PIT[3][1] + ((u - 6) / 23) * (PIT[2][1] - PIT[3][1]), v0 + 0.02], (u, v) => 1.45 - 0.25 * Math.sin(u * 0.4), 211); // between the trough and the pit
  soil(s, south, [bank, PIT[0][1]], (u, v) => 1.52 + heap(u, v, [15, -31.5, 5, 2.6, 0.5]), 311);
  soil(s, [28.8, 31.5], [PIT[0][1], v0 - 0.4], () => 1.3, 411);
  // Steel walls: at the western end round both mouths of the ground, along the pit, and at the eastern end, where the boats come out between them.
  const Y = 1.95;
  piles(s, [north[0], 0.1], [north[0], v1 + 0.1], BED, Y, 20); piles(s, [north[0], v1 + 0.1], [t0, v1 + 0.1], BED, Y, 30, false);
  piles(s, [t0, v0 - 0.1], [6, v0 - 0.1], BED, Y, 35, false); piles(s, [6, v0 - 0.1], [6, PIT[3][1]], BED, Y, 40, false);
  PIT.forEach((p, i) => piles(s, PIT[(i + 1) % 4], p, BED, Y, 50 + i * 40));
  piles(s, [6, PIT[0][1]], [6, bank], BED, 1.75, 210);
  piles(s, [31.5, v1 + 0.1], [31.5, 0.1], BED, 1.6, 230, false); piles(s, [t1, v1 + 0.1], [31.5, v1 + 0.1], BED, 1.6, 240, false);
  piles(s, [31.5, v0 - 0.1], [t1, v0 - 0.1], BED, 1.6, 250, false); piles(s, [31.5, PIT[1][1]], [31.5, v0 - 0.1], BED, 1.6, 260, false);
  piles(s, [south[1], bank], [south[1], PIT[0][1]], BED, 1.6, 280); piles(s, [south[1], PIT[0][1]], [28.7, PIT[0][1]], BED, 1.6, 300, false);
  // The pit: its bottom lies about as high as the water outside. Wet mud, puddles, and a heap from filling it again.
  s.poly(PIT.map((p) => [...p, 0.22]), MUD);
  for (const [u, v, a, b] of [[12, -24, 3.4, 1.6], [20, -20.5, 3.8, 1.5], [25, -25.5, 2, 1.4], [9, -18, 1.8, 1.3]]) s.poly(range(9).map((i) => { const w = (i / 9) * 2 * Math.PI, r = 0.8 + 0.25 * hash01(i * 3 + u); return [u + a * r * Math.cos(w), v + b * r * Math.sin(w), 0.25]; }), PUDDLE);
  soil(s, [10, 21], [-21, -15.4], (u, v) => 0.1 + heap(u, v, [15.5, -17.6, 5.6, 3.6, 1.7]), 511, 0.9);
  for (const [a, b] of [[[14.2, -27.6], [6.5, -19.1]], [[10.1, -27.6], [6.4, -23.4]]]) s.beam([...a, 1.35], [...b, 1.35], 0.24, 0.24, YELLOW, 4); // struts across two of its corners
  for (const d of [3.2, 6.4]) s.beam([28.7 - d, -27.6, 1.35], [28.6, -28 + d, 1.35], 0.2, 0.2, BEAM, 4);
  for (const v of [-15, -15.9]) s.beam([11.5, v, 1.75], [26, v, 1.75], 0.16, 0.16, YELLOW, 4); // the girder along the trough
  for (const i of range(8)) s.beam([12 + i * 1.95, -15, 1.75], [12.9 + i * 1.95, -15.9, 1.75], 0.07, 0.07, YELLOW, 4);
  s.box(6.5, 11.4, -18.8, -14.7, 1.25, 1.55, DARK, '#57504a'); // what the digger stands on
  // Steel pipes drilled down to the rock, their tops standing out of the ground.
  for (const i of range(13)) pipe(s, 9.2 + i * 1.5, v0 - 1.15, 0.9, 1.95 + 0.12 * hash01(i * 5), i);
  for (const i of range(6)) pipe(s, 8.4 + i * 3.9, -29.4, 0.9, 2.15 + 0.5 * hash01(i * 11), i + 40);
  for (const i of range(3)) pipe(s, 6.6, -1 - i * 1.1, 0.9, 2.1, i + 70);
}
function pipe(s, u, v, y0, y1, i) {
  s.beam([u, v, y0], [u, v, y1], 0.4, 0.4, pick(RUST, i + 3), 10, true);
  s.poly(range(10).map((k) => [u + 0.33 * Math.cos((k / 5) * Math.PI), v + 0.33 * Math.sin((k / 5) * Math.PI), y1 + 0.03]), i % 3 ? STRIPE : DARK);
}

/** Timber that keeps the boats off, on posts in the water, and floating booms against what gets into it. */
function booms(s) {
  const rail = (pts) => pts.forEach((p, i) => {
    s.beam([...p, BED], [...p, 1.05], 0.16, 0.15, TIMBER[3], 7, true);
    if (i) for (const y of [0.35, 0.8]) { const q = pts[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]), o = [(-(p[1] - q[1]) / l) * 0.18, ((p[0] - q[0]) / l) * 0.18]; s.beam([q[0] + o[0], q[1] + o[1], y], [p[0] + o[0], p[1] + o[1], y], 0.13, 0.13, TIMBER[(i + (y > 0.5)) % 3], 4); }
  });
  rail([[7.6, -12.3], [4.4, -12.7], [1.2, -13.6]]); rail([[1.2, -2.6], [4.4, -3.4], [7.6, -3.75]]);
  rail([[31, -12.5], [36, -12.7], [43.5, -13.6]]); rail([[43.5, -2.4], [36, -3.2], [31, -3.6]]);
  const float = (pts, k, r) => { for (let i = 1; i < pts.length; i++) s.beam([...pts[i - 1], 0.1], [...pts[i], 0.1], r, r, k, 7, true); };
  const bent = (a, b, sag, n = 7) => range(n + 1).map((i) => { const t = i / n, l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = Math.sin(t * Math.PI) * sag + 0.18 * Math.sin(i * 2.4); return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * o, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * o]; });
  float(bent([1.4, -14.2], [4.9, -32.4], 1.1, 12), RED, 0.17); float(bent([0.8, -14.4], [4.2, -32.8], 1.5, 12), PALE, 0.13);
  float(bent([45, -32.6], [45.4, -14.4], 1.6, 12), RED, 0.17);
}

function workingBridge(s) {
  const { u: [u0, u1], v: [v0, v1], deck, under, piers } = BRIDGE;
  for (const u of [u0 + 0.2, u0 + 3.6, u1 - 3.6, u1 - 0.2]) s.box(u - 0.16, u + 0.16, v0, v1, under, deck - 0.12, BEAM);
  const n = 64;
  for (const i of range(n)) { const a = v0 + ((v1 - v0) * i) / n; s.box(u0, u1, a, a + (v1 - v0) / n - 0.035, deck - 0.14, deck + 0.02 * (hash01(i) - 0.5), pick(DECK, i)); }
  for (const [v, half] of piers) for (const u of [u0 + 1.9, u1 - 1.9]) {
    s.prism([[u - 1.3, v - half * 0.6], [u, v - half * 0.8], [u + 1.3, v - half * 0.6], [u + 1.3, v + half * 0.6], [u, v + half * 0.8], [u - 1.3, v + half * 0.6]], BED, under - 0.2, RUST[1], RUST[0]);
    s.box(u - 1.7, u + 1.7, v - 0.25, v + 0.25, under - 0.2, under, BEAM);
  }
  fence(s, [[u0 + 0.06, v0 + 0.4], [u0 + 0.06, v1]], deck); fence(s, [[u1 - 0.06, v1], [u1 - 0.06, v0]], deck);
  // From the ground up onto it, in the south; in the north it ends in a step behind its fence, as the path is close.
  s.quad([u0 + 0.6, v0 - 2.4, 1.6], [u1 - 0.6, v0 - 2.4, 1.6], [u1 - 0.6, v0, deck], [u0 + 0.6, v0, deck], EARTH[1]);
  for (const [u, d] of [[u0 + 0.6, 1], [u1 - 0.6, -1]]) { const p = [[u, v0 - 2.4, 1.5], [u, v0, 1.5], [u, v0, deck], [u, v0 - 2.4, 1.6]]; s.poly(d > 0 ? p.reverse() : p, EARTH[0]); }
  s.box(u0 + 7, u0 + 9.4, -5.4, -2.9, deck, deck + 0.9, RUST[2]); for (const i of range(4)) s.box(u0 + 7.4, u0 + 10.4, -11 + i * 0.34, -10.76 + i * 0.34, deck, deck + 0.3, BEAM); // a crate, and beams laid ready
}

/** The crane on tracks: blue house, yellow weights and an open boom that stands steeply over the pit's corner. */
const CRANE = { e: world([36, -17.5])[0], n: world([36, -17.5])[1], rail: TURN + Math.PI / 2, slew: 1.02, luff: 1.24, jib: JIB, legs: CAB, long: 36 };
function crane(s) {
  const c = CRANE, t = parts(s, c, () => 0), D = BRIDGE.deck;
  s.at(c.e, c.n, c.rail);
  for (const v of [-2.7, 2.7]) {
    const r = [[-4, D + 0.5], [-3.6, D + 0.01], [3.6, D + 0.01], [4, D + 0.5], [3.6, D + 1.05], [-3.6, D + 1.05]], W = 0.45;
    s.poly(r.map(([u, y]) => [u, v - W, y]), DARK); s.poly(r.map(([u, y]) => [u, v + W, y]).reverse(), DARK);
    r.forEach(([u, y], i) => { const [p, q] = r[(i + 1) % 6]; s.quad([u, v + W, y], [p, v + W, q], [p, v - W, q], [u, v - W, y], pick(['#3a3a38', '#4b4844'], i)); });
    for (const i of range(26)) { const u = -3.6 + i * 0.29; s.box(u, u + 0.12, v - W - 0.03, v + W + 0.03, D + 1.04, D + 1.09, '#55524d'); }
  }
  s.box(-1.7, 1.7, -2.4, 2.4, D + 0.45, D + 1.1, STEEL); s.prism(t.disc(1.25, 14), D + 1.1, D + 1.4, DARK, DARK);
  t.turn();
  s.box(-4.4, 1.6, -1.6, 1.6, D + 1.4, D + 1.7, DARK);
  s.box(-4, 0.6, -1.55, 1.55, D + 1.7, D + 3.3, CAB, '#285d98'); s.windows([[-4, -1.55], [0.6, -1.55], [0.6, 1.55], [-4, 1.55]], D + 2, D + 3, '#23507f', { step: 1.6, gap: 0.9, out: 0.02 });
  t.cab(0.7, 2.5, 1.65, 2.75, D + 1.45, D + 3.5, CAB);
  for (const i of range(5)) s.box(-5.7, -4.4, -2.3, 2.3, D + 1.5 + i * 0.52, D + 1.98 + i * 0.52, JIB);
  for (const v of [-2.05, 2.05]) for (const i of range(4)) { const y = D + 1.6 + i * 0.6; s.quad([-5.715, v + 0.18, y], [-5.715, v - 0.18, y], [-5.715, v - 0.18, y + 0.3], [-5.715, v + 0.18, y + 0.3], i % 2 ? PALE : RED); }
  const foot = [1.5, D + 1.75], d = [Math.cos(c.luff), Math.sin(c.luff)], P = (q, up = 0) => [foot[0] + d[0] * q - d[1] * up, foot[1] + d[1] * q + d[0] * up], cut = (q, deep, wide) => t.across(P(q), d, deep, wide), L = c.long;
  t.lattice(cut(0, 0.4, 1.5), cut(5, 1.5, 1.5), 4, JIB, 0.09, 0.045); t.lattice(cut(5, 1.5, 1.5), cut(L - 4, 1.5, 1.5), 19, JIB, 0.09, 0.04); t.lattice(cut(L - 4, 1.5, 1.5), cut(L, 0.7, 0.8), 3, JIB, 0.09, 0.045);
  for (const [q, up] of [[0, 0], [0.5, 0.4]]) { const p = P(L + q, up); s.beam([p[0], -0.35, p[1]], [p[0], 0.35, p[1]], 0.42, 0.42, JIB, 10, true); }
  const mast = [-3.6, D + 9.6], tip = P(L);
  for (const v of [-0.7, 0.7]) { t.bar([-0.6, v, D + 1.7], [mast[0], v * 0.7, mast[1]], 0.13, 0.11, JIB); t.bar([-3.9, v, D + 3.2], [mast[0], v * 0.7, mast[1]], 0.09, 0.09, JIB); for (const o of [0, 0.12]) s.rope([mast[0], v * 0.7 + o, mast[1]], [P(L - 0.6, 0.6)[0], v * 0.5 + o, P(L - 0.6, 0.6)[1]]); }
  s.beam([mast[0], -0.55, mast[1]], [mast[0], 0.55, mast[1]], 0.25, 0.25, JIB, 8, true);
  t.hook(tip[0] + 0.3, tip[1] - 0.3, 24, 0.8);
  t.tips.push([tip[0], 0, tip[1] + 0.9]);
  return t.tips.map(([u, , y]) => [c.e + u * Math.cos(c.rail + c.slew), y, c.n + u * Math.sin(c.rail + c.slew)]);
}

/** A plate cut out along points [u, y], anticlockwise seen from the right, from v0 to v1. If it is hollow somewhere, its first point must see all the others. */
function plate(s, v0, v1, p, k, top = k) {
  s.poly(p.map(([a, b]) => [a, v0, b]), k); s.poly(p.map(([a, b]) => [a, v1, b]).reverse(), k);
  p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; s.quad([a, v0, b], [a, v1, b], [c, v1, d], [c, v0, d], top); });
}

/** A digger of the given size, its arm along +u: rounded tracks, a house with an engine behind the cab, and a bent boom. */
function digger(s, u, v, y, turn, hex, size) {
  const [e, n] = world([u, v]), Z = (h) => y + h * size, dark = '#34424a';
  s.at(e, n, TURN + turn);
  const side = (v0, v1, pts, k, top) => plate(s, v0 * size, v1 * size, pts.map(([a, b]) => [a * size, Z(b)]), k, top);
  for (const w of [-0.95, 0.95]) side(w - 0.24, w + 0.24, [[-1.75, 0.38], [-1.45, 0.02], [1.45, 0.02], [1.75, 0.38], [1.45, 0.74], [-1.45, 0.74]], DARK, '#45433f');
  side(-0.75, 0.75, [[-0.6, 0.35], [0.6, 0.35], [0.6, 0.86], [-0.6, 0.86]], DARK); // between the tracks
  side(-1.1, 1.1, [[-1.5, 0.85], [1.1, 0.85], [1.1, 1.1], [-1.9, 1.1]], DARK);
  side(-1.15, 1.15, [[-2, 1.1], [-0.3, 1.1], [-0.3, 2], [-1.6, 2.02], [-2.05, 1.7]], hex); side(-1.12, 0.05, [[-0.3, 1.1], [1, 1.1], [0.9, 1.55], [-0.3, 1.75]], hex);
  side(0.12, 1.1, [[-0.3, 1.1], [1.05, 1.1], [1.1, 1.6], [0.8, 2.6], [-0.3, 2.65]], hex); side(0.09, 1.13, [[-0.12, 1.6], [0.98, 1.6], [0.72, 2.5], [-0.12, 2.52]], dark);
  s.quad([1.115 * size, 0.2 * size, Z(1.62)], [1.115 * size, 1.02 * size, Z(1.62)], [0.83 * size, 1.02 * size, Z(2.52)], [0.83 * size, 0.2 * size, Z(2.52)], dark, true);
  side(-0.42, -0.12, [[2.2, 2.75], [3.6, 2.95], [3.65, 3.2], [2, 3.2], [0.7, 1.2], [1.05, 1.15]], hex); // the boom, thickest at its knee
  side(-0.39, -0.15, [[3.3, 3.5], [3.45, 2.85], [4.3, 0.95], [4.55, 1], [3.85, 3.1], [3.6, 3.6]], hex);
  side(-0.8, 0.25, [[4.3, 0.98], [3.75, 0.65], [3.8, 0.2], [4.3, 0], [4.75, 0.15], [4.65, 0.95]], DARK);
  s.beam([1.3 * size, -0.27 * size, Z(1.3)], [2.35 * size, -0.27 * size, Z(2.6)], 0.07, 0.05, STEEL, 6); s.beam([2.4 * size, -0.27 * size, Z(3.3)], [3.5 * size, -0.27 * size, Z(3.5)], 0.06, 0.05, STEEL, 6);
  s.at(E, N, TURN);
}

/** What stands on the building yard north of the quay, behind the path that stays open in the game; returns what is solid. */
function yard(s, h) {
  const solids = [], block = (u, v, du, dv, turn = 0) => { const c = Math.cos(turn), k = Math.sin(turn); solids.push(rect(0, 0, du, dv).map(([x, y]) => [u + x * c - y * k, v + x * k + y * c])); };
  const put = (u, v, turn) => { const [e, n] = world([u, v]); s.at(e, n, TURN + turn); return h(u, v); };
  // Hoardings: green boards towards the road bridge, planks on posts towards Packhusplatsen, and an open fence on blocks along the path.
  const line = (pts, tall, paint) => {
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(long / 2.4), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
      block(...at(0.5), long / 2, 0.12, turn);
      for (let j = 0; j < n; j++) paint(put(...at((j + 0.5) / n), turn), long / n / 2, i * 31 + j, tall);
    }
  };
  const boards = (paint, post) => (y, w, i, tall) => { s.box(-w, w, -0.04, 0.04, y - 0.2, y + tall, pick(paint, i)); s.box(-w - 0.05, -w + 0.05, 0.04, 0.16, y - 0.2, y + tall - 0.15, post); };
  line([[-1.5, 11], [-2.4, 24], [-6.6, 52], [-7.6, 62]], 2.2, boards(['#3f6b52', '#44705a', '#3a644c'], DARK));
  line([[29.4, 66], [30.4, 52], [31.8, 28], [31.8, 11]], 2.4, boards(TIMBER, TIMBER[3]));
  const mesh = (y, w) => {
    s.box(-w + 0.1, -w + 0.7, -0.14, 0.14, y - 0.1, y + 0.16, WALL);
    for (const x of [-w + 0.03, w - 0.03]) s.beam([x, 0, y], [x, 0, y + 1.95], 0.025, 0.025, STEEL, 4);
    for (const q of [0.2, 1.95]) s.beam([-w, 0, y + q], [w, 0, y + q], 0.02, 0.02, STEEL, 4);
    s.bars([-w, 0, y + 0.2], [w, 0, y + 0.2], [w, 0, y + 1.95], [-w, 0, y + 1.95], STEEL);
  };
  line([[-1.5, 11], [14, 11]], 0, mesh); line([[20, 11], [31.8, 11]], 0, mesh); // between them the gate, open
  // The great heap of dark gravel, as high as it looks in the photo.
  s.at(E, N, TURN);
  soil(s, [13, 28], [18, 31], (u, v) => h(u, v) - 0.12 + heap(u, v, [20.5, 24.5, 9, 7.2, 3.3]), 611, 0.6);
  block(20.5, 24.5, 5.4, 4.2);
  let y = put(8.5, 21, 0.35); block(8.5, 21, 3.9, 1.4, 0.35); // wheel loader
  for (const x of [-1.5, 1.6]) for (const v of [-0.95, 0.95]) { s.beam([x, v - 0.3, y + 0.75], [x, v + 0.3, y + 0.75], 0.75, 0.75, DARK, 12, true); s.beam([x, v - 0.32, y + 0.75], [x, v + 0.32, y + 0.75], 0.34, 0.34, YELLOW, 8, true); }
  const cut = (v0, v1, pts, k, top) => plate(s, v0, v1, pts.map(([a, q]) => [a, y + q]), k, top);
  cut(-0.85, 0.85, [[-3, 0.9], [-0.4, 0.7], [-0.4, 1.75], [-1.1, 2], [-2.8, 1.85], [-3.05, 1.5]], YELLOW); cut(-0.45, 0.45, [[-0.4, 0.6], [2, 0.6], [2.1, 1.2], [1.5, 1.75], [0.6, 1.3], [-0.4, 1.3]], YELLOW);
  cut(-0.72, 0.72, [[-1.1, 1.9], [-0.4, 1.4], [0.45, 1.4], [0.5, 2], [0.25, 3.05], [-1, 3.05]], '#34424a'); s.box(-1.1, 0.35, -0.78, 0.78, y + 3.05, y + 3.17, YELLOW);
  for (const v of [-1, 1]) for (const x of [-1.5, 1.6]) cut(v * 0.98 - 0.32, v * 0.98 + 0.32, [[x - 0.85, 1.15], [x + 0.85, 1.15], [x + 0.6, 1.62], [x - 0.6, 1.62]], DARK);
  for (const v of [-0.55, 0.55]) cut(v - 0.09, v + 0.09, [[2, 1.05], [3, 0.35], [3.1, 0.6], [2.2, 1.5], [1, 1.8], [0.9, 1.45]], YELLOW);
  cut(-1.4, 1.4, [[2.95, 0.12], [4.1, 0.05], [4.1, 0.12], [3.3, 0.3], [3.1, 0.7], [2.9, 0.75]], STEEL); cut(-1.4, 1.4, [[2.9, 0.75], [3.1, 0.7], [3.35, 1.3], [3.2, 1.35]], STEEL);
  y = put(4.5, 33, 1.75); block(4.5, 33, 4.4, 1.3, 1.75); // lorry with a white body and a blue cab
  for (const x of [-3, -1.8, 2.9]) for (const v of [-1, 1]) s.beam([x, v - 0.16, y + 0.5], [x, v + 0.16, y + 0.5], 0.5, 0.5, DARK, 12, true);
  s.box(-4.3, 4.1, -0.5, 0.5, y + 0.6, y + 0.95, DARK); s.box(-4.3, 1.7, -1.25, 1.25, y + 0.95, y + 3, PALE); s.box(2, 4.3, -1.22, 1.22, y + 0.55, y + 2.9, CAB, PALE); s.box(3.4, 4.32, -1.1, 1.1, y + 1.7, y + 2.6, '#2a343a');
  y = put(27.6, 15.6, 0.1); block(27.6, 15.6, 3.1, 1.25, 0.1); // open skip
  for (const r of [[-3, 3, -1.2, -1.1], [-3, 3, 1.1, 1.2], [-3, -2.9, -1.1, 1.1], [2.9, 3, -1.1, 1.1]]) s.box(...r, y + 0.15, y + 1.5, RUST[2]); s.box(-2.9, 2.9, -1.1, 1.1, y + 0.1, y + 0.7, EARTH[0]);
  for (const [u, v, turn, k, rib] of [[2.5, 47, 1.7, '#48688a', '#41607f'], [22.5, 47.5, 1.5, '#48688a', '#41607f'], [25.5, 47.3, 1.5, PALE, '#c6c3b6'], [22.5, 54.5, 1.5, '#b08a3a', '#9f7c33']]) { // containers, plain
    y = put(u, v, turn); block(u, v, 3.05, 1.25, turn);
    s.box(-3.03, 3.03, -1.22, 1.22, y + 0.12, y + 2.7, k); for (const i of range(13)) for (const d of [-1, 1]) { const a = -2.81 + i * 0.47, w = 0.09 * d; s.quad([a - w, -1.25 * d, y + 0.2], [a + w, -1.25 * d, y + 0.2], [a + w, -1.25 * d, y + 2.6], [a - w, -1.25 * d, y + 2.6], rib); }
  }
  y = put(12.5, 42, 0.2); block(12.5, 42, 6.2, 1.6, 0.2); // steel pipes in store
  for (const [i, [v, up]] of [[-1.2, 0], [-0.4, 0], [0.4, 0], [1.2, 0], [-0.8, 0.68], [0, 0.68], [0.8, 0.68]].entries()) s.beam([-6 + hash01(i) * 0.5, v, y + 0.5 + up], [6 - hash01(i + 9) * 0.7, v, y + 0.5 + up], 0.39, 0.39, pick(RUST, i), 10, true);
  y = put(23, 38, -0.4); block(23, 38, 2.6, 1.8, -0.4); // a rusty frame of beams
  for (const x of [-2.2, 0, 2.2]) for (const v of [-1.5, 1.5]) s.beam([x, v, y], [x, v, y + 2.6], 0.14, 0.14, BEAM, 4);
  for (const q of [0.3, 2.5]) { for (const v of [-1.5, 1.5]) s.beam([-2.5, v, y + q], [2.5, v, y + q], 0.17, 0.17, RUST[0], 4); for (const x of [-2.2, 0, 2.2]) s.beam([x, -1.7, y + q + 0.2], [x, 1.7, y + q + 0.2], 0.14, 0.14, RUST[2], 4); }
  y = put(11, 53, 0.1); block(11, 53, 4.6, 2.6, 0.1); // white tent
  const roof = (x) => [[x, -2.5, y + 2.3], [x, 0, y + 3.7], [x, 2.5, y + 2.3]], CLOTH = '#e4e5e1';
  const [f, b] = [roof(4.5), roof(-4.5)];
  s.box(-4.5, 4.5, -2.5, 2.5, y - 0.1, y + 2.3, CLOTH); s.quad(b[0], f[0], f[1], b[1], CLOTH, true); s.quad(b[1], f[1], f[2], b[2], CLOTH, true); s.tri(...f, CLOTH, true); s.tri(...b, CLOTH, true);
  return solids;
}

/** Builder; `tips` collects where the red lamps go, as in shipyard-cranes.js. */
export const canalDam = (tips) => (s, _ring, ground) => {
  s.at(E, N, TURN);
  s.finish([...RUST, BEAM], 0.75); s.finish([YELLOW, STRIPE, CAB], 0.45); s.finish([...SHEET], 0.4); s.finish([...EARTH], 0.95); s.finish([PUDDLE], 0.12); s.finish([MUD], 0.4); s.finish([RED, PALE], 0.5); s.finish([STEEL], 0.5);
  s.photo([WALL], 'concrete'); s.photo([...TIMBER, ...DECK, PLANK], 'wood-panel');
  dam(s); trough(s); booms(s); workingBridge(s);
  digger(s, 22.1, -31.2, 1.55, 2.5, '#3b4044', 1.1); digger(s, 9, -16.8, 1.55, -0.9, '#c8562c', 0.85);
  fence(s, [[1, 0.2], [BRIDGE.u[0], 0.2]], QUAY + 0.05); fence(s, [[BRIDGE.u[0], 0.5], [BRIDGE.u[1], 0.5]], BRIDGE.deck);
  const solids = yard(s, (u, v) => ground(...world([u, v])));
  tips.push(...crane(s));
  s.at(E, N, TURN);
  return solids.map((r) => r.map(world));
};
export const CANAL_DAM = (tips) => { const [e, n] = world([20, 3]); return { name: 'Stora Hamnkanalen, the dam', e, n, afloat: true, build: canalDam(tips) }; };
