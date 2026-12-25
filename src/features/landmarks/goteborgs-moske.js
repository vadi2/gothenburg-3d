// Göteborgs moské below Ramberget, Björn Sahlqvist, 2011: a square prayer hall with cut corners and windows in them under a round dome, a second house
// north of it between two long walls of grey stone, joined by glass, and a square minaret of white concrete, 26 m high.
// Plan, roofs and dome: the city's aerial photos of 2021 and 2025. The east wall with its letters, the minaret and the fence: a photo from the
// road (2023). Two square volumes, the cut corners, the slats before the windows and the gilt crescent: GP's review (2011). The windows of the
// hall: photos of its inside. Heights: shadows, measured against the minaret's.
// Guesses: the stone of the hall (no photo shows it: the same as in the east), the rise of the dome, the posts under the hall's four roof
// corners, the front to the yard behind its posts, and everything on the north side.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, beam, curtain, edges, posts, rect, wall } from './facade.js';
import { DOWN, UP, along, range } from './boards.js';
import { capitals } from './stroke-letters.js';

const STONE = paint('#b4b7b6', 'granite'), WHITE = paint('#dcdcd6', 0), ROOF = paint('#c9c8c2', 0), SHEET = paint('#8596a1', 'copper'), RIM = paint('#9aa8b1', 0), LATTICE = paint('#3a3735', 0), SLATS = paint('#8a6a48', 'wood');
const STEEL = paint('#eceeee', 0), SHADE = paint('#4d5153', 0), ZINC = paint('#9ba1a3', 0), GLASS = paint('#4f7f96', 'pane'), GOLD = paint('#d9a93e', 'gold'), SLABS = paint('#a5a29d', 'paving');
/** World metres (east, north) as metres from the middle of the hall. */
const C = [-1364.1, 816.65], W = (x, y) => [x - C[0], C[1] - y];
/** The hall's own axes: `u` runs east-north-east, `v` south-south-east. */
const H = (u, v) => [0.794 * u + 0.608 * v, 0.794 * v - 0.608 * u];
const HALF = 13.65, CUT = 8, EAVES = 9, WALLS = 7.3, BOX = 6.8, ANNEX = 3.4;
const SQUARE = [H(-HALF, -HALF), H(HALF, -HALF), H(HALF, HALF), H(-HALF, HALF)];
const K = HALF - CUT, HALL = [[-K, -HALF], [K, -HALF], [HALF, -K], [HALF, K], [K, HALF], [-K, HALF], [-HALF, K], [-HALF, -K]].map((c) => H(...c));
const WEST = [W(-1363.6, 833.4), W(-1363.2, 833.4), W(-1363.2, 865.2), W(-1363.6, 865.2)], EAST = [W(-1336, 841), W(-1335.6, 841), W(-1335.6, 865.2), W(-1336, 865.2)];
const NORTH = [W(-1363.2, 833.6), W(-1361.3, 835.6), W(-1354.7, 829.4), W(-1339.6, 841), W(-1336, 841), W(-1336, 859.3), W(-1363.2, 859.3)];
const LOW = [W(-1358, 859.3), W(-1340, 859.3), W(-1340, 864.3), W(-1358, 864.3)];
const STRIPS = [[-1363.2, -1359.7, 839.4], [-1339.2, -1336, 841]].map(([x0, x1, y0]) => { const [a, z1] = W(x0, y0), [b, z0] = W(x1, 864.6); return rect(a, b, z0, z1); });
/** Flat canopies on two posts: [wall of the hall, metres out]. */
const CANOPIES = [[0, 2.5], [2, 2.5], [4, 1.3]].map(([i, d]) => { const P = along(edges(HALL)[i]), t = edges(HALL)[i].len / 2, on = (u, q) => { const v = P(t + u, 0, q); return [v[0], v[2]]; }; return { ring: [on(-2.9, 0), on(2.9, 0), on(2.9, d), on(-2.9, d)], posts: [on(-2.75, d - 0.15), on(2.75, d - 0.15)] }; });
const M = W(-1339.2, 834.2), SIDE = 3.1, TOP = 26;
const LEGS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [M[0] + a * (SIDE / 2 - 0.27), M[1] + b * (SIDE / 2 - 0.27)]);
const FENCE = [[[-1327.6, 868], [-1330.1, 831.5]], [[-1332.9, 827.1], [-1340.2, 818.6], [-1365.2, 791.6]]].map((run) => run.map((v) => W(...v)));
const strip = ([a, b], w = 0.08) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
const square = ([x, z], h) => rect(x - h, x + h, z - h, z + h);
const pairs = (run) => run.slice(1).map((b, i) => [run[i], b]);

export default [
  { name: 'Göteborgs moské', at: [-1364, -817], also: [[-1351, -844], [-1349, -862]], gone: [[-1373, -828]], origin: [C[0], -C[1]], heading: 0, door: H(HALF + 3, 0), fine: true, build, tall: TOP,
    solids: [...LEGS.map((v) => square(v, 0.27)), WEST, EAST, NORTH, LOW, ...STRIPS], fences: [...FENCE.flatMap(pairs).map((s) => strip(s)), ...CANOPIES.flatMap((c) => c.posts).map((v) => square(v, 0.08))] },
];

const up = ([x, z], y) => [x, y, z];

function build(p, f, drop) {
  const foot = -drop - 0.5;
  hall(p, f, foot);
  north(p, f, foot);
  minaret(p, f);
  yard(p, f);
}

/** Windows behind a grid of slats, in two storeys: a wide one between two narrow ones. */
function group(p, f, e, g, door) {
  for (const [t, w] of [[-2.55, 1], [0, 3.4], [2.55, 1]]) for (const [y, h] of [[0.25, 2.65], [3.5, 2.4]]) {
    const low = y < 1, opens = door && low && w > 2, sill = low ? Math.max(opens ? 0.05 : y, g + (opens ? 0.05 : 0.15)) : y;
    f.window(...at(e, e.len / 2 + t), ...e.n, sill, w, y + h - sill, { frame: SLATS, bar: SLATS, fw: 0.09, out: 0.04, depth: 0.22, bars: [Math.round(w / 0.5) - 1, opens ? 1 : 4], thick: 0.05, lit: 0.6 });
  }
}

function hall(p, f, foot) {
  edges(HALL).forEach((e, i) => {
    wall(f, e, foot, EAVES, STONE);
    const m = at(e, e.len / 2, 1), g = p.ground(...m);
    if (i % 2) { // a cut corner: a window on each floor
      if (i === 1) return; // the north house begins here
      for (const [y, h] of [[Math.max(0.2, g + 0.15), 2.8], [3.5, 2.8]]) f.window(...at(e, e.len / 2), ...e.n, y, 2.9, h, { frame: SLATS, bar: SLATS, fw: 0.09, out: 0.04, depth: 0.22, bars: [5, 4], thick: 0.05, lit: 0.6 });
      return;
    }
    group(p, f, e, g, i === 2);
  });
  for (const { ring, posts: two } of CANOPIES) {
    p.prism(ring, 3.1, 3.32, WHITE, ROOF);
    for (const [x, z] of two) { const b = p.ground(x, z) - 0.3; p.box(0.16, 3.1 - b, 0.16, WHITE, x, (3.1 + b) / 2, z); }
  }
  f.band(HALL, foot, 0.35, 0.05, ZINC);
  // The roof stays square: three of its corners stand on posts in front of the cut ones, the fourth reaches over the north house.
  p.prism(p.grow(SQUARE, 0.12), EAVES, EAVES + 0.45, WHITE, ROOF);
  for (const [i, [a, b]] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].entries()) {
    const [x, z] = H(a * (HALF - 0.25), b * (HALF - 0.25)), g = p.ground(x, z) - 0.4;
    if (i !== 1) p.cyl(0.24, 0.24, EAVES - g, 12, WHITE, x, (EAVES + g) / 2, z);
  }
  const top = EAVES + 0.45, R = 9.85, drum = range(8).map((i) => { const a = ((i + 0.5) * Math.PI) / 4, q = R / Math.cos(Math.PI / 8); return H(Math.cos(a) * q, Math.sin(a) * q); });
  f.walls(drum, top, top + 1.7, WHITE);
  for (const e of edges(drum)) for (const t of [-2.4, 0, 2.4]) f.window(...at(e, e.len / 2 + t), ...e.n, top + 0.65, 0.7, 0.7, { frame: WHITE, fw: 0.05, out: 0.02, depth: 0.15, bars: [0, 0], lit: 0.7 });
  p.prism(p.grow(drum, 0.2), top + 1.7, top + 1.9, RIM, RIM);
  const y = top + 1.9, r = 7.5, rise = 5.5, arc = range(13).map((i) => { const a = (i / 12) * (Math.PI / 2); return [r * Math.cos(a), rise * Math.sin(a)]; });
  p.lathe(arc, 32, SHEET, 0, y, 0);
  for (const i of range(32)) { const a = (i * Math.PI) / 16, q = ([d, h]) => [Math.cos(a) * d, y + h + 0.03, Math.sin(a) * d]; for (const j of range(5)) beam(p, q(arc[j * 2]), q(arc[j * 2 + 2]), 0.07, RIM); }
  p.cyl(0.05, 0.09, 1.5, 8, GOLD, 0, y + rise + 0.6, 0); p.ball(0.2, GOLD, 0, y + rise + 0.75, 0);
  const cy = y + rise + 1.85, horn = (a) => [Math.cos(a) * 0.52, cy + Math.sin(a) * 0.52, 0]; // the crescent, open to the top
  for (const i of range(12)) { const w = (k) => 0.02 + 0.09 * Math.sin((k / 12) * Math.PI), a = (k) => Math.PI * 0.7 + (k / 12) * Math.PI * 1.6; p.limb(horn(a(i)), horn(a(i + 1)), w(i), w(i + 1), GOLD, 6); }
}

function north(p, f, foot) {
  for (const r of [WEST, EAST]) {
    f.walls(r, foot, WALLS, STONE);
    p.prism(p.grow(r, 0.08), WALLS, WALLS + 0.28, WHITE, WHITE);
  }
  f.band(EAST, foot, p.ground(...EAST[1]) + 0.35, 0.05, WHITE);
  const E = edges(NORTH);
  p.prism(NORTH, BOX - 0.35, BOX, WHITE, ROOF);
  // Towards the yard: glass in two storeys, with white posts in front.
  for (const i of [2, 3]) { wall(f, E[i], foot, 0.15, ZINC); curtain(f, E[i], 0.15, BOX - 0.35, 3.15, 1.4, [UNLIT, ROOM], WHITE, { solid: 0.12, seed: 5 + i }); posts(f, E[i], 0.15, BOX - 0.35, 2.8, 0.16, 0.14, WHITE); }
  // The passage between the houses: glass at both ends, a flat roof as high as the north house's.
  p.prism([HALL[1], HALL[2], NORTH[2], NORTH[1], NORTH[0]], BOX - 0.35, BOX, WHITE, ROOF);
  for (const [a, b, n] of [[HALL[2], NORTH[2], [0, 1]], [NORTH[0], HALL[1], [-0.49, -0.87]]]) {
    const e = { a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    wall(f, e, foot, 0.15, ZINC); curtain(f, e, 0.15, BOX - 0.35, 3.15, 1.4, [UNLIT, ROOM], WHITE, { solid: 0.12, seed: 9 });
  }
  const back = E[5]; // between the two walls, over the annex
  wall(f, back, foot, BOX - 0.35, WHITE);
  for (const t of range(6)) f.window(...at(back, 5.6 + t * 3.2), ...back.n, 4, 1.8, 1.3, { frame: ZINC, fw: 0.06, out: 0.03, depth: 0.15, bars: [1, 0], lit: 0.5 });
  // Strips of glass roof just inside the long walls, as far as the walls go.
  for (const [i, ring] of STRIPS.entries()) {
    const [[a, z0], , [b, z1]] = ring, y = BOX + 0.2;
    f.walls(ring, BOX - 0.35, y, WHITE);
    f.quad(GLASS, [a, y + 0.02, z0], [b, y + 0.02, z0], [b, y + 0.02, z1], [a, y + 0.02, z1], UP);
    for (const k of range(16)) p.box(b - a, 0.07, 0.07, WHITE, (a + b) / 2, y + 0.04, z0 + ((z1 - z0) * k) / 15);
    const [, zn] = W(0, 859.3), end = { a: [a, z0], b: [b, z0], len: b - a, n: [0, -1] }, inner = i === 0 ? { a: [b, z0], b: [b, zn], n: [1, 0] } : { a: [a, z0], b: [a, zn], n: [-1, 0] };
    wall(f, end, foot, BOX - 0.35, WHITE); wall(f, inner, foot, BOX - 0.35, WHITE);
    f.window(...at(end, end.len / 2), ...end.n, Math.max(0.05, p.ground(...at(end, end.len / 2, 0.5)) + 0.05), 1.8, 2.3, { frame: ZINC, fw: 0.07, out: 0.03, depth: 0.15, bars: [1, 0], lit: 0.7 });
  }
  const low = edges(LOW);
  for (const e of low) wall(f, e, foot, ANNEX, WHITE);
  p.prism(p.grow(LOW, 0.1), ANNEX, ANNEX + 0.2, WHITE, ROOF);
  const front = low.find((e) => e.n[1] < -0.5);
  for (const t of range(5)) f.window(...at(front, 2.6 + t * 3.2), ...front.n, 1, 1.8, 1.4, { frame: ZINC, fw: 0.06, out: 0.03, depth: 0.15, bars: [1, 0], lit: 0.5 });
  // GÖTEBORGS MOSKÉ in steel on the east wall, read from the road.
  const side = edges(EAST).find((e) => e.n[0] > 0.5), P = along(side), s = Math.sign(side.a[1] - side.b[1]), mid = s > 0 ? 5.65 : side.len - 5.65;
  for (const [d, hex, o] of [[0.03, SHADE, 0.05], [0.12, STEEL, 0]]) capitals(f.fine, (u, v, q) => P(mid + s * (u + o), 5.2 - o + v, q), 'GÖTEBORGS MOSKÉ', 0.095, d, hex);
}

/** Four white posts tied by beams, open below and at the top, with a dark lattice in between. */
function minaret(p, f) {
  const [x, z] = M, h = SIDE / 2, sides = edges(rect(x - h, x + h, z - h, z + h)), g = p.ground(x, z) - 0.4;
  for (const [a, b] of LEGS) p.box(0.54, TOP - g, 0.54, WHITE, a, (TOP + g) / 2, b);
  const tie = (y0, y1) => { for (const s of [-1, 1]) { p.box(SIDE - 1.08, y1 - y0, 0.44, WHITE, x, (y0 + y1) / 2, z + s * (h - 0.27)); p.box(0.44, y1 - y0, SIDE - 1.08, WHITE, x + s * (h - 0.27), (y0 + y1) / 2, z); } };
  tie(3.3, 3.8); tie(6.3, 7); tie(22.6, 23.1); tie(TOP - 0.55, TOP);
  p.box(SIDE - 0.2, 0.12, SIDE - 0.2, WHITE, x, TOP - 0.5, z);
  for (const e of sides) {
    const P = along(e), t0 = 0.54, t1 = SIDE - 0.54, n = f.fine;
    for (const i of range(6)) { const t = t0 + ((t1 - t0) * (i + 0.5)) / 6; for (const d of [-0.2, -0.27]) n.quad(LATTICE, P(t - 0.03, 7, d), P(t + 0.03, 7, d), P(t + 0.03, 22.6, d), P(t - 0.03, 22.6, d), d < -0.25 ? P.n.map((v) => -v) : P.n); }
    for (const i of range(39)) { const y = 7.2 + i * 0.4; for (const d of [-0.18, -0.25]) n.quad(LATTICE, P(t0, y - 0.03, d), P(t1, y - 0.03, d), P(t1, y + 0.03, d), P(t0, y + 0.03, d), d < -0.22 ? P.n.map((v) => -v) : P.n); }
  }
  // Two beams tie it to the house, with a light roof between them.
  const [, z1] = W(0, 841);
  for (const [a] of LEGS.slice(0, 2)) p.box(0.4, 0.5, z - h - z1 + 0.2, WHITE, a, 5.6, (z - h + z1) / 2);
  for (const way of [UP, DOWN]) f.quad(GLASS, [x - h, 5.9, z1], [x + h, 5.9, z1], [x + h, 5.9, z - h], [x - h, 5.9, z - h], way);
}

/** Grey slabs between the two houses and the road, and the steel fence along the pavement. */
function yard(p, f) {
  const V = ([x, z]) => [x, p.ground(x, z) + 0.05, z];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], N = 6;
  // Each piece between two sides, given from south to north: hall and minaret, minaret and road.
  for (const [inner, outer] of [[[W(-1345.2, 815), W(-1354.7, 829.4)], [W(-1333.4, 827.2), W(-1339.6, 841)]], [[W(-1333.4, 827.2), W(-1339.6, 841)], [W(-1330.6, 830.8), W(-1335.6, 841)]]]) {
    const Q = (i, j) => mix(mix(...inner, j / N), mix(...outer, j / N), i / N);
    for (const i of range(N)) for (const j of range(N)) { const r = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)]; f.quad(SLABS, ...r.map(V), UP); p.bare(...r); }
  }
  const n = f.fine;
  for (const [a, b] of FENCE.flatMap(pairs)) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), bays = Math.round(len / 2.6), on = (t) => mix(a, b, t), y = (t) => p.ground(...on(t));
    for (const i of range(bays + 1)) { const [x, z] = on(i / bays), g = y(i / bays); p.box(0.14, 1.5, 0.14, ZINC, x, g + 0.6, z); p.cyl(0.01, 0.1, 0.12, 4, ZINC, x, g + 1.41, z); }
    for (const i of range(bays)) {
      const t0 = i / bays, t1 = (i + 1) / bays;
      for (const h of [0.15, 1.12]) beam(p, up(on(t0), y(t0) + h), up(on(t1), y(t1) + h), 0.07, ZINC);
      for (const k of range(9)) {
        const t = t0 + ((t1 - t0) * (k + 1)) / 10, [x, z] = on(t), g = y(t), dx = ((b[0] - a[0]) / len) * 0.011, dz = ((b[1] - a[1]) / len) * 0.011;
        for (const s of [1, -1]) {
          const N2 = [dz * s, 0, -dx * s];
          n.quad(ZINC, [x - dx, g + 0.15, z - dz], [x + dx, g + 0.15, z + dz], [x + dx, g + 1.12, z + dz], [x - dx, g + 1.12, z - dz], N2);
          n.tri(ZINC, [x - dx * 3, g + 1.2, z - dz * 3], [x + dx * 3, g + 1.2, z + dz * 3], [x, g + 1.38, z], N2);
        }
      }
    }
  }
}
