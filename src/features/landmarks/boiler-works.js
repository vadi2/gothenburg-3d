// Pannverkstaden, the boiler works of the Götaverken shipyard: the foundry of 1906 with its gable of orange plaster, the brick foundry of 1962 beside it, and the halls
// of 1973, 183 m long, whose river end and north side carry the city's largest painting since 2023.
// Plan and heights: the city's base map. Walls: the city's heritage study of Lundbyvassen and photos on goteborg.com (docs/reference/gotaverken-halls.md), used as reference only.
// The real paintings have their artists. These are of the same kind and in the same places, the order of the colours is the real one, the pictures are our own.
// Guesses: what the long south side shows beyond its first 30 m, the doors there, how high the lower halls' ridges are, the roof in the corner between the three halls. The name on the gable is invented.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rect, wall } from './facade.js';
import { UP, board, field, ledge, moved, range } from './boards.js';
import { slab, startPanes, win } from './plate-works.js';
import { capitals } from './stroke-letters.js';

const PLASTER = paint('#b8653d', 0), LINE = paint('#8f4a2c', 0), CAP = paint('#9c5030', 0), BRICK = paint('#96604c', 'brick'), FOOT = paint('#9b968d', 0), RED = paint('#8f3f3b', 0), RIB = paint('#7f3633', 0), GATE = paint('#a3443f', 0);
const FELT = paint('#5d6469', 'roofing'), EDGE = paint('#39444d', 0), STEEL = paint('#8b9294', 0), GLASS = [paint('#4c565b', 'pane'), paint('#535c60', 'pane')], BLUE = paint('#3f6187', 0), WHITE = paint('#dcdad4', 0), LIGHT = paint('#d3d8d8', 0);
const DULL = ['#77766e', '#7f7d73', '#6f7069'].map((c) => paint(c, 0)), SEAM = paint('#94928a', 0), BLACK = paint('#33353a', 0), SOOT = paint('#2a2c30', 0), INK = paint('#2f2a28', 0), PALE = paint('#d9d7d0', 0);
const SUN = paint('#d3ae3c', 0), AMBER = paint('#cb8a37', 0), CORAL = paint('#bd5038', 0), LEAF = paint('#4d8f63', 0), WATER = paint('#7596b8', 0), TEAL = paint('#3b8f93', 0), DEEP = paint('#2f4a6d', 0);

/** Fourteen steps between two colours next to each other on the wheel, each in three shades. */
const WHEEL = ['#d2b03a', '#d0742a', '#b8443b', '#92305d', '#50397a', '#2b4d84', '#2a8f9b'], STEPS = 14;
const DYE = [0.86, 0.96, 1.07].map((s) => range(WHEEL.length * STEPS).map((i) => {
  const a = WHEEL[Math.floor(i / STEPS)], b = WHEEL[(Math.floor(i / STEPS) + 1) % WHEEL.length], t = (i % STEPS) / STEPS;
  return paint(`#${[1, 3, 5].map((k) => Math.min(255, Math.round(s * (parseInt(a.slice(k, k + 2), 16) * (1 - t) + parseInt(b.slice(k, k + 2), 16) * t))).toString(16).padStart(2, '0')).join('')}`, 0);
}));
/** The colour at a place between 0 (yellow) and 7 (yellow again): orange, red, wine, violet, blue, turquoise. */
const dye = (at, shade) => DYE[shade][((Math.round(at * STEPS) % (WHEEL.length * STEPS)) + WHEEL.length * STEPS) % (WHEEL.length * STEPS)];
const swirl = (x, y) => Math.sin(x * 1.7 + 2.1 * Math.sin(y * 0.9 + x * 0.35)) * 0.6 + Math.sin(x * 0.63 - y * 1.3 + 1.7) * 0.4;
/** A value read from a list of [place, value], straight between them. */
const between = (list, x) => { const i = Math.max(1, list.findIndex(([a]) => a >= x)), [a, v] = list[i - 1], [b, w] = list[i]; return v + ((w - v) * Math.max(0, Math.min(1, (x - a) / (b - a)))); };
const NORTH = [[0, 0], [2, 1], [4, 2.5], [6, 4], [9, 5], [11.5, 6], [13, 7], [14, 8], [15.5, 9.5], [17, 11], [18, 12], [19, 13], [20, 14], [22, 13], [25, 12], [27.5, 11], [30, 10], [32, 9], [34, 8], [36, 7]]; // fields from the west
const RIVER = [[0, 0.9], [1.5, 2], [3, 3], [4, 4], [5, 5], [7, 6]]; // fields from the northern corner

// Local frame: x along the halls towards the river (north-east), z across them (south-east), y = 0 on the street.
const ORIGIN = [-1117, -243], TURN = 30.34;
const WEST = -91.25, OLD = -48.1, LOW = -44, RIVERSIDE = 134.6, N = -47.05, MID = -13.25, OLD_S = -9.6, S = 9.76, NOTCH = 7, SOUTH = 26.7, STEP = -0.3, PORCH = [-9.5, STEP, NOTCH, 21.9];
const HIGH = 13.3, LOWER = 8.4, SHOP = 7.3, FIELDS = 36, RIDGE = (N + MID) / 2;
const highTop = (x, z) => HIGH + 0.6 - Math.abs(z - RIDGE) * 0.0355, lowTop = (x, z) => LOWER + 0.5 - Math.abs(z < 6.75 ? z + 3.2 : z - 16.7) * 0.05, shopTop = (x, z) => SHOP + 0.7 - Math.abs(z - 0.1) * 0.072;
const GABLE = [[-47.4, 8.8], [-31.9, 10.4], [-31.4, 11.6], [-28.5, 12.5], [-25.6, 12.3], [-25.5, 10.5], [-21.5, 9.6], [-15.4, 10.8], [OLD_S, 9]]; // the top of the plastered gable
const BLOCKS = [5, 11, 15, 19, 22, 25, 28, 31, 34].map((k) => rect(OLD + k * 5.07 - 1, OLD + k * 5.07 + 1, N - 1.7, N - 0.8));

export default [
  { name: 'Pannverkstaden', at: ORIGIN, origin: ORIGIN, heading: TURN, door: [WEST - 2, -20], build: works, solids: [rect(WEST, OLD, -47.4, S), rect(OLD, RIVERSIDE, N, NOTCH), rect(STEP, RIVERSIDE, NOTCH, SOUTH), rect(...PORCH), ...BLOCKS] },
];

/** A flat shape on a wall: corners [metres along, height] in order round a point they can all be seen from, the first of them. */
const shape = (f, P, hex, points, d) => { for (const i of range(points.length - 2)) f.tri(hex, P(...points[0], d), P(...points[i + 1], d), P(...points[i + 2], d), P.n); };
/** Part of a disc, from angle a to b in half turns, squashed to `ry`. */
const disc = (f, P, hex, t, y, rx, ry, d, a = 0, b = 2, n = 20) => shape(f, P, hex, [[t, y], ...range(n + 1).map((i) => { const w = (a + ((b - a) * i) / n) * Math.PI; return [t + rx * Math.cos(w), y + ry * Math.sin(w)]; })], d);
/** Ribs of sheet metal. */
const ribs = (f, P, hex, t0, t1, y0, y1, step = 0.6) => { for (const i of range(Math.floor((t1 - t0) / step))) field(f, P, hex, t0 + (i + 0.5) * step, t0 + (i + 0.78) * step, y0, typeof y1 === 'function' ? y1(t0 + (i + 0.6) * step) : y1, 0.04); };

/** The great painting on wall `P`, on sheet folded like a fan (loose ribs let the white behind them through when seen along the wall): `n` fields from t0 to t1, white posts between them, a dull band of old glass, half rounds under the roof. */
function painting(f, P, t0, t1, n, foot, colour, round, top) {
  const w = (t1 - t0) / n, COLS = 10, FROM = 9.4, TO = 11.75;
  field(f, P, WHITE, t0, t1, foot, FROM, 0.02);
  for (const k of range(n)) {
    const a = t0 + k * w, r = w / 2 - 0.2, m = a + w / 2, tongue = k % 2 === round, arc = (t) => Math.sqrt(Math.max(0, 1 - ((t - m) / r) ** 2));
    const low = (t) => (tongue ? 1 + 2.3 * (1 - arc(t)) : foot), ink = (t, y, i) => dye(between(colour, k + (t - a) / w) + 0.22 * swirl(t, y), (i % 2) + (swirl(y * 1.3 + 4, t * 0.8) > 0.35 ? 1 : 0));
    ledge(f, P, WHITE, a - 0.17, a + 0.17, foot, FROM - 0.02, 0.2);
    for (const i of range(COLS)) {
      const l = m - r + (2 * r * i) / COLS, e = l + (2 * r) / COLS, d = 0.05 + (i % 2) * 0.05, g = 0.15 - d, y = [0, 0.14, 0.3, 0.5, 0.75, 1];
      for (const q of range(5)) f.quad(ink(l, low(l) + (FROM - low(l)) * y[q], i), P(l, low(l) + (FROM - low(l)) * y[q], d), P(e, low(e) + (FROM - low(e)) * y[q], g), P(e, low(e) + (FROM - low(e)) * y[q + 1], g), P(l, low(l) + (FROM - low(l)) * y[q + 1], d), P.n);
      const over = (t) => (tongue ? top(t) : TO + 1.05 * arc(t));
      f.quad(ink(l, 12, i), P(l, TO, d), P(e, TO, g), P(e, over(e), g), P(l, over(l), d), P.n);
    }
    f.quad(WHITE, P(a, TO, 0.02), P(a + w, TO, 0.02), P(a + w, top(a + w), 0.02), P(a, top(a), 0.02), P.n);
  }
  for (const i of range(Math.round((t1 - t0) / 1.02))) { const s = (t1 - t0) / Math.round((t1 - t0) / 1.02), a = t0 + i * s; field(f, P, DULL[Math.floor(hash01(i * 3.7 + n) * 3)], a, a + s, FROM, TO, 0.12); field(f, P, SEAM, a - 0.04, a + 0.04, FROM, TO, 0.15); }
  ledge(f, P, dye(3.2, 0), t0, t1, FROM - 0.35, FROM, 0.34);
}

function works(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5;
  const alongX = (z, s) => board([0, z], [1, 0], [0, s]), alongZ = (x, s) => board([x, 0], [0, 1], [s, 0]); // walls measured in x, or in z
  const wallX = (z, s, x0, x1, y0, y1, hex) => wall(f, { a: [x0, z], b: [x1, z], n: [0, s], len: x1 - x0 }, y0, y1, hex);
  const wallZ = (x, s, cuts, y0, y1, hex) => { for (const i of range(cuts.length - 1)) wall(f, { a: [x, cuts[i]], b: [x, cuts[i + 1]], n: [s, 0], len: cuts[i + 1] - cuts[i] }, y0, y1, hex); };

  // The high hall.
  wallX(N, -1, OLD, RIVERSIDE, foot, HIGH, WHITE); wallX(MID, 1, OLD, RIVERSIDE, SHOP, HIGH, RED); ribs(f, alongX(MID, 1), RIB, OLD, RIVERSIDE, LOWER, HIGH - 0.1, 0.9);
  wallZ(OLD, -1, [-47.05, RIDGE, MID], SHOP, highTop, RED); ribs(f, alongZ(OLD, -1), RIB, N, MID, SHOP, (z) => highTop(0, z) - 0.1); wallZ(RIVERSIDE, 1, [N, RIDGE, MID], foot, highTop, WHITE);
  slab(f, OLD, RIVERSIDE, N, MID, RIDGE, highTop, FELT, [0.15, 0.15, 0.2, 0.2], PALE);
  painting(f, alongX(N, -1), OLD, RIVERSIDE, FIELDS, foot, NORTH, 1, () => HIGH); painting(f, board([RIVERSIDE, N], [0, 1], [1, 0]), 0, MID - N, 7, foot, RIVER, 1, (t) => highTop(0, N + t));
  const north = alongX(N, -1), river = alongZ(RIVERSIDE, 1);
  for (const [a, b] of [[OLD + 5, OLD + 21], [24, 40], [108, 124]]) ledge(f, north, dye(1.6, 0), a, b, 6.1, 6.4, 0.4); // rails of the great gates
  ledge(f, river, dye(3, 0), N + 2.5, N + 24, 9, 9.35, 0.6); field(f, river, dye(0.8, 0), N + 1.6, N + 2.6, 0, 2.2, 0.13);
  for (const b of BLOCKS) { const i = (b[0][0] - OLD) / 5.07; p.block(b[0][0], b[1][0], foot, 0.85, b[0][1], b[2][1], dye(between(NORTH, i) + 0.4, 1)); }

  // Two lower halls side by side, black towards the river, with two white gates.
  for (const [z0, z1, mid, x] of [[MID, 6.75, -3.2, LOW], [6.75, SOUTH, 16.7, STEP]]) { wallZ(RIVERSIDE - 0.2, 1, [z0, mid, z1], foot, lowTop, BLACK); slab(f, x, RIVERSIDE - 0.2, z0, z1, mid, lowTop, FELT, [0.15, 0.15, 0, z1 === SOUTH ? 0.2 : 0.35], EDGE); }
  p.block(OLD, LOW, 7, 9.15, MID, OLD_S, RED); f.quad(FELT, [OLD, 9.17, MID], [LOW, 9.17, MID], [LOW, 9.17, OLD_S], [OLD, 9.17, OLD_S], UP); // the corner between the halls of 1906, 1962 and 1973
  wallZ(LOW, -1, [MID, -3.2, 6.75], 7, lowTop, RED); ribs(f, alongZ(LOW, -1), RIB, MID, 6.75, 7, (z) => lowTop(0, z) - 0.1);
  const R = alongZ(RIVERSIDE - 0.2, 1); ribs(f, R, SOOT, MID, SOUTH, foot, (z) => lowTop(0, z) - 0.4);
  for (const z of [-3.6, 15.6]) {
    field(f, R, WHITE, z - 5.6, z + 5.6, foot, 7.9, 0.08); ledge(f, R, PALE, z - 5.9, z + 5.9, 5.5, 6, 0.9); field(f, R, SEAM, z - 0.04, z + 0.04, 0, 5.4, 0.2);
    if (z < 0) for (const [r, hex, k] of [[4.6, CORAL, 0], [3.7, WHITE, 1], [2.8, CORAL, 2], [1.9, WHITE, 3], [1, CORAL, 4]]) disc(f, R, hex, z, 0.7, r, r, 0.1 + k * 0.012, 0, 1, 18);
    else for (const [hex, points] of [[DEEP, [[-4.9, 0.7], [-1.2, 0.7], [-1.2, 5]]], [TEAL, [[1, 1], [4.8, 1], [4.8, 4.9], [3.4, 4.9]]], [CORAL, [[-4.9, 5], [-4.9, 2.8], [-2.8, 5]]]]) shape(f, R, hex, points.map(([t, y]) => [z + t, y]), 0.1);
  }

  // Their south side, painted from end to end.
  wallX(NOTCH, 1, LOW, PORCH[0], foot, 8.38, SUN); wallX(NOTCH, 1, PORCH[0], STEP, 5.2, 8.38, SUN); wallX(SOUTH, 1, STEP, RIVERSIDE - 0.2, foot, 8.38, WHITE); wallZ(STEP, -1, [6.75, 16.7, SOUTH], foot, lowTop, SUN);
  const Q = alongX(NOTCH, 1), x = (t) => LOW + t;
  field(f, Q, CORAL, x(0), x(8), 0, 8.2, 0.02); disc(f, Q, AMBER, x(12), 4.6, 5.8, 3.6, 0.03, 0, 1); disc(f, Q, PALE, x(24), 4.4, 5, 3.7, 0.03, 0, 1);
  field(f, Q, WATER, x(0), x(34.5), 1.7, 3.6, 0.05); field(f, Q, LEAF, x(0), x(34.5), foot, 1.7, 0.05); disc(f, Q, LEAF, x(31), 1.6, 6, 2.6, 0.06, 0.55, 1); disc(f, Q, DEEP, x(5), 3.6, 4, 2.6, 0.06, 1, 2);
  shape(f, Q, DEEP, [[x(15), 2.4], [x(20.5), 2.4], [x(21.6), 3.3], [x(13.8), 3.3]], 0.07); shape(f, Q, PALE, [[x(17.6), 3.4], [x(20.8), 3.4], [x(17.6), 7.2]], 0.07); shape(f, Q, CORAL, [[x(17.3), 3.4], [x(17.3), 6.4], [x(14.8), 3.4]], 0.07); // a boat
  ledge(f, Q, BLACK, x(1.2), x(15.5), 5.4, 6.1, 0.7, 0.4); for (const i of range(14)) field(f, Q, STEEL, x(1.5 + i), x(1.62 + i), 5.45, 6.05, 0.72); field(f, Q, BLACK, x(1.4), x(5.4), 0, 5, 0.1); field(f, Q, TEAL, x(1.6), x(5.2), 0.1, 4.8, 0.12); // a gate under its rail
  ribs(f, Q, AMBER, x(8.2), x(34.4), 7.2, 8.1, 1.2);

  const L = alongX(SOUTH, 1), PANELS = [[SUN, LEAF], [CORAL, DEEP], [WATER, TEAL], [PALE, CORAL], [LEAF, SUN], [AMBER, CORAL], [DEEP, WATER], [PALE, TEAL]], W = (RIVERSIDE - 0.2 - STEP) / PANELS.length;
  PANELS.forEach(([ground, motif], i) => {
    const a = STEP + i * W, m = a + W / 2, next = PANELS[(i + 1) % PANELS.length][0];
    field(f, L, ground, a, a + W, 0.9, 8.3, 0.02); disc(f, L, motif, i % 2 ? a + W * 0.3 : m, i % 2 ? 8.2 : 0.9, W * 0.42, i % 2 ? 4.6 : 4.2, 0.03, i % 2 ? 1 : 0, i % 2 ? 2 : 1); if (i < 7) disc(f, L, next, a + W, 4.6, 3.4, 3.4, 0.035, 0.5, 1.5);
    field(f, L, STEEL, a, a + W, foot, 0.9, 0.05); ribs(f, L, i % 2 ? SEAM : FOOT, a, a + W, foot, 0.9, 1.4);
    if (i % 3 === 1) { field(f, L, STEEL, m - 2.7, m + 2.7, 0, 4.5, 0.08); for (const s of [0, 1]) field(f, L, PALE, m - 2.6 + s * 2.65, m - 0.05 + s * 2.65, 0.05, 4.4, 0.1); ledge(f, L, STEEL, m - 2.9, m + 5.5, 4.55, 4.8, 0.35); }
  });
  for (const i of range(3)) for (const y of [2.1, 4.3]) win(f, moved(L, 0.03), STEP + 5 + i * 3.1, y, 1, 0.9, 1, 1, BLUE, GLASS); for (const i of range(5)) win(f, moved(L, 0.03), STEP + 3 + i * 0.8, 6.9, 0.5, 0.8, 1, 1, BLUE, GLASS);
  const E = alongZ(STEP, -1); disc(f, E, LEAF, 22, 6.2, 3.4, 1.9, 0.03); field(f, E, WHITE, 24.6, SOUTH, foot, 8.1, 0.04); field(f, E, LEAF, 21.9, 24.6, foot, 3.4, 0.04); field(f, E, CORAL, 21.9, 24.6, foot, 2.4, 0.05); field(f, E, STEEL, 22.6, 24.4, 0, 2.3, 0.08);

  // The porch between them: stripes, red sheet above, trees on its western side.
  const [px0, px1, pz0, pz1] = PORCH, roof = 5.7, F = alongX(pz1, 1), T = alongZ(px0, -1);
  wallX(pz1, 1, px0, px1, foot, roof, RED); wallZ(px0, -1, [pz0, pz1], foot, roof, RED); slab(f, px0, px1, pz0, pz1, null, () => roof - 0.1, FELT, [0.1, 0, 0, 0.1], EDGE); ribs(f, F, RIB, px0, px1, 3.7, 5.4); ribs(f, T, RIB, pz0, pz1, 3.7, 5.4);
  field(f, F, CORAL, px0, px1, 0.6, 2.4, 0.03); field(f, F, WHITE, px0, px1, foot, 0.6, 0.04); for (const i of range(13)) field(f, F, i % 2 ? TEAL : SUN, px0 + (i * 9.2) / 13, px0 + ((i + 1) * 9.2) / 13, 2.4, 3.7, 0.045);
  for (const t of [-7.6, -4.6, -1.9]) win(f, moved(F, 0.03), t, 4, 1.5, 1.2, 2, 1, WHITE, GLASS);
  field(f, T, PALE, pz0, pz1, foot, 3.6, 0.03); for (const [t, r, h, hex] of [[9, 1.5, 1.9, LEAF], [11.6, 1.3, 1.6, SUN], [14.2, 1.6, 2, CORAL], [17, 1.4, 1.7, LEAF], [19.9, 1.6, 1.9, SUN]]) { disc(f, T, hex, t, 1.9, r, h, 0.04 + (t % 2) * 0.004); field(f, T, INK, t - 0.09, t + 0.09, foot, 1.7, 0.05); }
  for (const t of [8.8, 12, 15.2, 18.4]) win(f, moved(T, 0.03), t, 4.05, 1.5, 1.1, 2, 1, WHITE, GLASS);

  // The hall of 1906. Its northern side is boxed in with red sheet, posts and all, on a foot of concrete.
  const oldN = (z) => 8.8 + (z + 47.4) * 0.1, oldS = (z) => 10.4 - (z + 25.5) * 0.1, O = alongX(-47.4, -1), OUT = moved(O, 0.03);
  wallX(-47.4, -1, WEST, OLD, foot, 8.6, RED); wallZ(OLD, 1, [-47.4, N], foot, 8.6, RED); field(f, O, FOOT, WEST, OLD, foot, 1.3, 0.06); ribs(f, O, RIB, WEST + 0.6, OLD, 1.3, 8.4, 0.42); field(f, O, PLASTER, WEST, WEST + 0.6, foot, 8.6, 0.1);
  for (const i of range(9)) {
    const a = WEST + 0.7 + i * 4.85, b = a + 4.85; if (i) { ledge(f, O, RED, a - 0.55, a + 0.55, 1.3, 8.3, 0.75); ledge(f, O, FOOT, a - 0.6, a + 0.6, foot, 1.3, 0.8); for (const s of [-0.3, 0, 0.3]) field(f, O, RIB, a + s - 0.04, a + s + 0.04, 1.3, 8.3, 0.77); }
    if (i === 8) break;
    const m = (a + b) / 2 + (i ? 0 : 0.3); field(f, O, CORAL, a + 0.55, b - 0.55, 8.25, 8.5, 0.07); win(f, OUT, m, 7, 3.2, 1.15, 3, 1, BLUE, GLASS);
    const wide = i < 1 ? 1.6 : 1.1; for (const s of [-1, 1]) { win(f, OUT, m + s * 1.1, 4.5, wide, i < 1 ? 1.5 : 1.2, 1, 1, BLUE, GLASS); win(f, OUT, m + s * 1.1, 1.45, wide, 1.5, 1, 1, BLUE, GLASS); }
  }
  f.quad(FELT, [WEST + 0.4, 8.75, -47.6], [OLD, 8.75, -47.6], [OLD, oldN(-30.4), -30.4], [WEST + 0.4, oldN(-30.4), -30.4], UP); ledge(f, O, PALE, WEST, OLD, 8.5, 8.75, 0.2);
  f.quad(FELT, [WEST + 0.4, oldS(-26.6), -26.6], [OLD, oldS(-26.6), -26.6], [OLD, oldS(OLD_S), OLD_S], [WEST + 0.4, oldS(OLD_S), OLD_S], UP); wallX(OLD_S, 1, WEST + 0.5, OLD, 7, oldS(OLD_S), RED);
  p.block(WEST + 0.4, OLD - 0.1, 9.5, 11.6, -30.4, -26.6, RED); p.block(WEST + 0.3, OLD - 0.1, 11.6, 11.85, -30.7, -26.3, LIGHT); // the narrow lantern
  for (const [z, s] of [[-30.4, -1], [-26.6, 1]]) for (const i of range(8)) win(f, alongX(z, s), WEST + 3.6 + i * 5.2, 10.75, 4.4, 0.7, 6, 1, WHITE, GLASS);
  p.block(WEST + 0.4, -67, 8.8, 10.45, -21.6, -11, FELT); field(f, alongX(-11, 1), GATE, WEST + 0.6, -67.1, 9.1, 10.3, 0.03);

  // Its gable: plaster, a moulding along the top, two small windows, lamps, the name.
  const G = alongZ(WEST, -1);
  GABLE.slice(1).forEach(([z1, y1], i) => {
    const [z0, y0] = GABLE[i];
    f.quad(PLASTER, G(z0, foot), G(z1, foot), G(z1, y1), G(z0, y0), G.n); f.quad(PLASTER, G(z0, 7, -0.5), G(z1, 7, -0.5), G(z1, y1, -0.5), G(z0, y0, -0.5), [1, 0, 0]);
    f.quad(CAP, G(z0, y0 + 0.06, 0.18), G(z1, y1 + 0.06, 0.18), G(z1, y1 + 0.06, -0.55), G(z0, y0 + 0.06, -0.55), UP); f.quad(CAP, G(z0, y0 - 0.12, 0.18), G(z1, y1 - 0.12, 0.18), G(z1, y1 + 0.06, 0.18), G(z0, y0 + 0.06, 0.18), G.n);
    if (Math.abs(z1 - z0) > 1) f.quad(LINE, G(z0, y0 - 0.62, 0.02), G(z1, y1 - 0.62, 0.02), G(z1, y1 - 0.54, 0.02), G(z0, y0 - 0.54, 0.02), G.n);
  });
  wallX(-47.4, -1, WEST, WEST + 0.5, 8, 8.8, PLASTER); wallX(OLD_S, 1, WEST, WEST + 0.5, 6.9, 9, PLASTER);
  for (const z of [-46.6, OLD_S - 1.7]) field(f, G, LINE, z - 0.04, z + 0.04, 0.4, z < -40 ? 8.2 : 8.8, 0.02);
  field(f, G, FOOT, -47.4, OLD_S, foot, 0.35, 0.05); for (const y of [6.8, 3.7]) win(f, G, -38.6, y, 0.6, 1, 1, 1, PALE, GLASS); field(f, G, RED, -41, -40, 0, 2.1, 0.07); ledge(f, G, RED, -41.4, -39.6, 2.3, 2.4, 0.8);
  for (const z of [-44.3, -34.8, -25.8, -16.1]) armLamp(p, G, z);
  capitals(f, (u, v, d) => [WEST - 0.04 - d, 6.4 + v, -29 + u], 'HAMNHALLEN', 0.17, 0.05, INK);

  // The brick foundry of 1962: a window band shut with red sheet to the west, an open one along the whole south side.
  const B = board([0, S], [1, 0], [0, 1]);
  wallZ(WEST, -1, [OLD_S, 0.1, S], foot, shopTop, BRICK); wallX(S, 1, WEST, LOW, foot, shopTop(0, S), BRICK); wallZ(LOW, 1, [NOTCH, S], foot, shopTop(0, S), BRICK); slab(f, WEST, LOW, OLD_S, S, 0.1, shopTop, FELT, [0.25, 0.1, 0, 0.3], EDGE);
  field(f, G, GATE, -7.7, 6.9, 2.7, 4.85, 0.05); ribs(f, board([WEST - 0.03, 0], [0, 1], [-1, 0]), RED, -7.7, 6.9, 2.75, 4.8, 0.3); ledge(f, G, RED, -7.8, 7, 4.85, 4.95, 0.12);
  field(f, G, GATE, -5.6, -3.4, 0, 2.7, 0.07); for (const z of [-5.6, -4.5, -3.4]) field(f, G, STEEL, z - 0.05, z + 0.05, 0, 2.7, 0.09); field(f, G, GATE, -8.4, -7.3, 0, 2.1, 0.06);
  const span = (LOW - WEST) / 5;
  for (const i of range(5)) {
    const a = WEST + i * span + (i ? 0 : 0.9), n = 10, w = (WEST + (i + 1) * span - a - 0.15) / n; field(f, B, RED, a, a + n * w, 2.65, 5.05, 0.03);
    for (const k of range(n)) if (i !== 1 || k < 8) field(f, B, k === n - 2 && i < 3 ? TEAL : GLASS[hash01(i * 11 + k * 3.1) < 0.4 ? 1 : 0], a + k * w + 0.05, a + (k + 1) * w - 0.05, 2.75, 4.95, 0.05);
    if (i) ledge(f, B, INK, WEST + i * span - 0.06, WEST + i * span + 0.06, 0, 7.1, 0.12);
  }
  ledge(f, B, RED, WEST + 0.8, LOW - 0.1, 5.05, 5.15, 0.15);
  for (const [a, b, leaves] of [[WEST + 1, WEST + 5, 4], [WEST + 14.5, WEST + 18, 4], [LOW - 4.3, LOW - 0.8, 3]]) { field(f, B, STEEL, a - 0.1, b + 0.1, 0, 2.75, 0.06); for (const k of range(leaves)) field(f, B, GATE, a + ((b - a) * k) / leaves + 0.04, a + ((b - a) * (k + 1)) / leaves - 0.04, 0.05, 2.65, 0.08); ledge(f, B, STEEL, a - 0.3, b + 0.3, 2.78, 2.9, 0.3); }
  for (const x0 of [WEST + 24, WEST + 33]) field(f, B, GATE, x0, x0 + 1, 0, 2.1, 0.06);
  for (const [P, a, b] of [[G, OLD_S, S], [B, WEST, LOW]]) field(f, P, FOOT, a, b, foot, 0.35, 0.03);

  // On the roofs: curved strips of light, dark lanterns across the brick foundry, two white boxes.
  for (const [x0, x1, z, top] of [[OLD + 0.3, 131, RIDGE, highTop], [-40, 75.4, -3.2, lowTop], [80.8, 131, -3.2, lowTop], [4.6, 75.4, 16.7, lowTop], [80.8, 131, 16.7, lowTop]]) {
    const cut = [[-1.7, 0], [-1.2, 0.6], [-0.45, 0.85], [0.45, 0.85], [1.2, 0.6], [1.7, 0]].map(([d, h]) => [z + d, top(0, z) + h]);
    for (const i of range(5)) { const [[z0, y0], [z1, y1]] = [cut[i], cut[i + 1]]; f.quad(LIGHT, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], [0, z1 - z0, y0 - y1]); }
    for (const [x1x, s] of [[x0, -1], [x1, 1]]) shape(f, alongZ(x1x, s), PALE, cut, 0);
  }
  for (const [x0, z0, z1] of [[-84.3, -8, 8], [-75.2, -8, -1.4], [-75.2, 0.6, 7], [-64, -8, -1.6], [-64, 1, 7.4], [-54, -8, 8.2]]) p.block(x0 - 1.3, x0 + 1.3, 7.2, 8.9, z0, z1, EDGE);
  p.block(LOW + 0.2, LOW + 3.8, 8, 10.2, -11.5, -4.2, LIGHT); p.block(77.2, 80, 8, 10, -11.4, -4.6, LIGHT);
}
/** A lamp on an arm. */
function armLamp(p, G, z) { p.limb(G(z, 5.1, 0), G(z, 5.35, 0.9), 0.03, 0.03, STEEL, 4); p.limb(G(z, 5.35, 0.8), G(z, 5.3, 1.35), 0.1, 0.12, INK, 6); }
