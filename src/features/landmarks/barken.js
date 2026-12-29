// Kvarteret Barken between Tredje and Fjärde Långgatan, as it stands in December 2026.
// The police house of 1911 follows the drawings printed in the city museum's report of 2015, the corner house those of 1993, the smithy and the
// house in its yard (2024) their architects' elevations and section; the old school of 1871 and 1903 is scaled from photographs.
// The cell wing and the sheds in the yard were pulled down in 2021. The six-storey brick house going up in their place stands where the plan's model
// puts it; its windows, its scaffold and how far it has come are guesses, as are most walls towards the yard. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect, ROOM, threshold, UNLIT } from './facade.js';
import { buttress } from './masonry.js';
import { at } from './school-jarntorget.js';

const UP = [0, 1, 0], DOWN = [0, -1, 0];
const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const GRANITE = paint('#a39a90', 'granite'), WHITE = flat('#e6e4dc'), VERDIGRIS = sheet('#8fb3a2'), DARK = flat('#17181a'), OAK = paint('#62452f', 'wood'), IRON = flat('#2b2e30');
const frame = { origin: [-1030.2, 965.4], heading: 10.9 }; // one frame for the whole block: x along Tredje Långgatan, z into the yard

const HALL = rect(-13.2, 0, 0, 27.9), WING = rect(-39.1, -13.2, -2.2, 8.8), ANNEX = rect(-18.2, -13.2, 8.8, 14.7);
const PLOT = rect(-92.35, -74.5, 14.55, 27), NEW = rect(-55.5, -28, 17, 27.6), GABLE = rect(-48, -35.4, 13, 17);
const FENCES = [[[-74.3, -1.3], [-39.3, -1.9]], [[-61, 57.2], [-80, 57.2]], [[-74.4, 7.8], [-74.4, 14.4]]];
const thin = ([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = ((b[1] - a[1]) / l) * 0.15, z = (-(b[0] - a[0]) / l) * 0.15; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; };

export default [
  { name: 'Polishuset, Tredje Långgatan', ...frame, at: [-1034.4, 980.5], door: [-6.8, -0.6], open: true, solids: [HALL, WING, ANNEX, rect(-8.9, -4.7, -2.15, 0)], build: police },
  { name: 'Nordhemsgatan, corner house of 1993', ...frame, at: [-1034.4, 1006.9], door: [-3.6, 45], build: corner },
  { name: 'Fjärde Långgatan, old school', ...frame, at: [-1064.9, 1023], door: [-45, 58.2], build: school },
  { name: 'Smedjan, Tredje Långgatan', ...frame, at: [-1111.1, 984], door: [-83.4, -2.4], solids: [PLOT], build: smithy },
  { name: 'Kvarteret Barken, new house', ...frame, at: [-1083, 976.6], door: [-45, 10], open: true, solids: [NEW, GABLE, ...FENCES.map(thin)], build: newHouse },
];

/** Point at `u` along a wall, `y` up and `d` out of it; (x, z) = the wall point, n = its normal. */
const onto = (x, z, n) => (u, y, d = 0) => [x + n[1] * u + n[0] * d, y, z - n[0] * u + n[1] * d];

/** Small gable that carries a wall up through the eaves: `hw` half as wide, upright from y0 to y1, its point at y2, before a roof of pitch k. */
function wallGable(f, x, z, n, hw, y0, y1, y2, k, hex, roof, trim) {
  const P = onto(x, z, n), N = [n[0], 0, n[1]], back = (y) => -(y - y0) / k - 0.05, m = (y2 - y1) / hw, g = hw + 0.22, low = y1 - 0.22 * m + 0.12, high = y2 + 0.12;
  f.quad(hex, P(-hw, y0), P(hw, y0), P(hw, y1), P(-hw, y1), N); f.tri(hex, P(-hw, y1), P(hw, y1), P(0, y2), N);
  for (const s of [-1, 1]) {
    const S = [n[1] * s, 0, -n[0] * s];
    f.tri(hex, P(s * hw, y0), P(s * hw, y1), P(s * hw, y1, back(y1)), S);
    f.quad(roof, P(s * g, low, 0.2), P(0, high, 0.2), P(0, high, back(high) - 0.1), P(s * g, low, back(low)), UP);
    f.quad(trim, P(s * g, low, 0.2), P(0, high, 0.2), P(0, high - 0.24, 0.2), P(s * g, low - 0.2, 0.2), N);
    f.quad(trim, P(s * g, low - 0.2, 0.2), P(0, high - 0.24, 0.2), P(0, high - 0.24, 0), P(s * g, low - 0.2, 0), DOWN);
  }
}

/** Sheet-covered parapet up a gable: from (a, ya) to (b, yb) along the wall, `w` thick into the roof. */
function verge(f, P, N, a, ya, b, yb, w, hex) {
  const up = 0.3, Q = (t, v, d) => P(a + (b - a) * t, ya + (yb - ya) * t + v, d);
  f.quad(hex, Q(0, up, 0.12), Q(1, up, 0.12), Q(1, up, -w), Q(0, up, -w), UP); f.quad(hex, Q(0, -0.05, 0.12), Q(1, -0.05, 0.12), Q(1, up, 0.12), Q(0, up, 0.12), N);
  f.quad(hex, Q(0, -0.3, -w), Q(1, -0.3, -w), Q(1, up, -w), Q(0, up, -w), N.map((v) => -v)); f.quad(hex, Q(0, -0.05, 0), Q(1, -0.05, 0), Q(1, -0.05, 0.12), Q(0, -0.05, 0.12), DOWN);
}

function police(p, f, drop) {
  const BRICK = brick('#7f6d69'), DEEP = brick('#574844'), PALE = brick('#a58a6c'), TILE = paint('#c57c5c', 'tile'), DIAMOND = paint('#7d868c', 'slate'), RED = brick('#8f6f65');
  const E = 11.3, R = 21.7, X = -6.6, k = (R - E) / 6.6, Z = 27.9, B = 1.05;
  const o = { frame: WHITE, fw: 0.07, out: 0.03, lit: 0.45, depth: 0.22 };
  const stone = (x, z, n, y, w) => f.block(x, z, ...n, w + 0.3, y - 0.16, y - 0.04, 0.1, DEEP);
  const win = (x, z, n, y, w, h, q) => { f.window(x, z, ...n, y, w, h, { ...o, ...q }); stone(x, z, n, y, w); };

  // The hall: granite foot, a band of redder brick, dark brick above.
  for (const [ring, top] of [[HALL, E], [WING, 10.1]]) { f.walls(ring, -drop, B, GRANITE); f.band(ring, B - 0.1, B, 0.05, GRANITE); f.walls(ring, B, 1.7, RED); f.walls(rect(...(ring === HALL ? [-13.2, 0, 0, Z - 0.01] : [-39.1, -13.2, -2.2, 8.8])), 1.7, top, BRICK); }
  f.walls([[-13.2, Z + 0.02], [0, Z + 0.02], [0, Z + 0.01], [-13.2, Z + 0.01]], B, E, PALE);
  f.tri(BRICK, [-13.2, E, 0], [0, E, 0], [X, R, 0], [0, 0, -1]); f.tri(DIAMOND, [-13.2, E, Z + 0.02], [0, E, Z + 0.02], [X, R, Z + 0.02], [0, 0, 1]);
  f.quad(TILE, [0, E, 0.2], [0, E, Z], [X, R, Z], [X, R, 0.2], [1, 0.6, 0]); f.quad(TILE, [-13.2, E, 0.2], [-13.2, E, Z], [X, R, Z], [X, R, 0.2], [-1, 0.6, 0]);
  f.block(X, Z / 2, 1, 0, Z, R - 0.08, R + 0.12, 0.16, TILE); f.block(X, Z / 2, -1, 0, Z, R - 0.08, R + 0.12, 0.16, TILE);
  for (const [z, n] of [[0, [0, -1]], [Z + 0.02, [0, 1]]]) for (const s of [-1, 1]) verge(f, onto(X, z, n), [n[0], 0, n[1]], s * 6.75, E - 0.2, 0, R, 0.45, VERDIGRIS);

  const gym = [5.3, 9.95, 14.45].map((s) => Z - s);
  for (const s of [1, -1]) {
    const x = s > 0 ? 0 : -13.2, n = [s, 0], P = onto(x, 0, n), z0 = s > 0 ? 0 : 8.8;
    for (const z of gym) { wallGable(f, x, z, n, 1.62, E, 12.7, 15, k, BRICK, TILE, VERDIGRIS); win(x, z, n, 8, 1.6, 5, { point: true, bars: [1, 6], lit: 0.7, depth: 0.3 }); }
    // Eaves with a copper gutter, broken by the gables.
    const cuts = [z0, ...gym.slice().reverse().flatMap((z) => [z - 1.62, z + 1.62]), Z]; // gym counts from the south
    for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i], b = cuts[i + 1], Q = (z, y, d) => [x + s * d, y, z]; if (b - a < 0.05) continue;
      f.quad(TILE, Q(a, E, 0), Q(b, E, 0), Q(b, E - 0.42, 0.34), Q(a, E - 0.42, 0.34), [s * 0.5, 1, 0]); f.quad(DEEP, Q(a, E - 0.5, 0), Q(b, E - 0.5, 0), Q(b, E - 0.5, 0.4), Q(a, E - 0.5, 0.4), DOWN);
      f.block(x, (a + b) / 2, ...n, b - a, E - 0.56, E - 0.42, 0.46, VERDIGRIS);
    }
    for (const q of [2.9, 7.5, 12.1, 16.7, ...(s > 0 ? [22.7] : [])]) buttress(f, x, Z - q, ...n, 0.78, -drop, [[9.1, 0.62]], BRICK, VERDIGRIS, 1.3);
    for (const q of [5.2, 9.85, 14.4]) win(x, Z - q, n, 2.2, 1.9, 2.2, { arch: 0.85, bars: [3, 3] });
    if (s < 0) { for (const q of [18.2]) win(x, Z - q + 0.6, n, 6.5, 1.15, 2, { arch: 0.3, bars: [1, 3] }); f.drain({ a: [x, 0], b: [x, Z], n, len: Z }, Z - 7, -drop, E - 0.5, { out: 0.02, hex: VERDIGRIS }); continue; }
    for (const [q, w] of [[18.45, 1.25], [20.75, 1.25], [24.6, 1.3]]) win(x, Z - q, n, 2.35, w, 2, { arch: 0.6, bars: [1, 3] });
    for (const q of [18.2, 19.65, 21.1, 24.6]) win(x, Z - q, n, 6.5, 1.18, 2.1, { arch: 0.42, bars: [1, 3] });
    for (const q of [18.9, 20.4, 24.6]) win(x, Z - q, n, 9.6, 0.62, 0.75, { arch: 0.3, bars: [1, 0] });
    for (const t of [7.05, 11.65]) f.drain({ a: [0, Z], b: [0, 0], n, len: Z }, t, -drop, E - 0.5, { out: 0.02, hex: VERDIGRIS });
    f.drain({ a: [0, Z], b: [0, 0], n, len: Z }, 22.1, -drop, E - 0.5, { out: 0.02, hex: VERDIGRIS });
    for (const [q, y] of [[6.9, 17], [13.9, 17], [21, 17], [21, 13.2]]) f.dormer(X + (R - y) / k + 0.45, Z - q, ...n, y - 0.5, 1.05, 0.7, 1.1, VERDIGRIS, VERDIGRIS, { rise: 0, trim: 0.25, sill: 0.12, bars: [0, 0], fw: 0.03, frame: VERDIGRIS, lit: 0 });
  }
  win(-2.1, Z + 0.02, [0, 1], 2.3, 1.9, 2.1, { arch: 0.85, bars: [3, 3] });
  for (const z of [4.6, 10.9]) f.chimney(X - 0.1, z, 19.5, 23.5, 1.15, 1.35, DEEP);

  // North gable: steps to an oak door in a stepped arch, a figure over it, slender recesses climbing the gable.
  const N = [0, -1], Y = 0.95, dx = -6.8;
  buttress(f, -0.42, 0, 0, -1, 0.84, -drop, [[4.6, 0.75], [7.6, 0.4]], BRICK, VERDIGRIS, 1.3);
  for (const x of [-2.75, -10.5]) win(x, 0, N, 2.5, 1.2, 1.95, { arch: 0.6, bars: [1, 3] });
  for (const x of [-2.5, -4.1, -9.35, -10.95]) win(x, 0, N, 6.8, 1.25, 2.1, { arch: 0.42, bars: [1, 3], lit: 0.7 });
  win(-12.65, 0, N, 6.9, 0.5, 0.95, { bars: [0, 1] });
  for (const x of [-3.95, -6.8, -9.6]) for (const u of [-0.42, 0, 0.42]) win(x + u, 0, N, 10.05, 0.32, u ? 0.62 : 0.85, { arch: 0.16, bars: [0, 0], fw: 0.05 });
  const slit = { glass: DEEP, door: false, frame: BRICK, fw: 0.02, out: 0.004, bars: [0, 0], depth: 0.15 };
  for (const [u, y0, y1] of [[-0.75, 13.6, 18.2], [-0.25, 12, 19.7], [0.25, 12, 19.7], [0.75, 13.6, 18.2]]) f.window(X + u, 0, ...N, y0, 0.24, y1 - y0, slit);
  for (const s of [-1, 1]) for (const [u, y0, y1] of [[2.05, 11.6, 16.9], [2.6, 11.6, 16], [3.15, 11.6, 15.1]]) f.window(X + s * u, 0, ...N, y0, 0.24, y1 - y0, slit);
  for (const [w, h, d] of [[2.9, 3.95, 0.12], [2.45, 3.7, 0.06]]) f.window(dx, 0, ...N, Y, w, h, { glass: DARK, door: false, bars: [0, 0], arch: w / 2, frame: DEEP, fw: 0.2, out: d, depth: 0.02 });
  f.window(dx, 0, ...N, Y, 2, 3.35, { glass: OAK, arch: true, bars: [1, 1], frame: DEEP, bar: OAK, fw: 0.25, out: 0.2, depth: 0.4 });
  for (let i = 0; i < 5; i++) p.box(4.2, 0.18, 0.32, GRANITE, dx, Y - 0.26 - i * 0.17, -0.85 - i * 0.3); p.box(4.2, Y + drop, 0.7, GRANITE, dx, (Y - drop) / 2, -0.35);
  for (const s of [-1, 1]) { p.limb([dx + s * 1.95, Y + 0.95, -0.1], [dx + s * 1.95, Y + 0.95, -0.7], 0.03, 0.03, IRON, 5); p.limb([dx + s * 1.95, Y + 0.95, -0.7], [dx + s * 1.95, 0.95, -2.2], 0.03, 0.03, IRON, 5); for (const [y, z] of [[Y, -0.15], [Y, -0.7], [0, -2.2]]) p.limb([dx + s * 1.95, y - 0.1, z], [dx + s * 1.95, y + 0.95, z], 0.025, 0.025, IRON, 5); }
  f.window(dx, 0, ...N, 5.55, 0.75, 2.1, { ...slit, arch: true, fw: 0.12, frame: DEEP, out: 0.05, depth: 0.3 });
  p.box(0.9, 0.35, 0.6, GRANITE, dx, 5.35, -0.2); p.cyl(0.13, 0.24, 1.15, 8, GRANITE, dx, 6.1, -0.18); p.cyl(0.13, 0.11, 0.26, 8, GRANITE, dx, 6.82, -0.18);
  p.limb([dx - 0.22, 6.5, -0.2], [dx - 0.1, 6.05, -0.42], 0.07, 0.05, GRANITE, 6); p.limb([dx + 0.22, 6.5, -0.2], [dx + 0.1, 6.05, -0.42], 0.07, 0.05, GRANITE, 6);

  // The wing: a hipped tile roof, straight windows in pairs, an angular bay under its own gable.
  f.hip(-39.1, -13.2, -2.2, 8.8, 10.1, 17.8, TILE, { over: 0.38, end: 5 });
  f.quad(TILE, [-9.85, 16.6, 4.6], [-19, 16.6, 4.6], [-19, 10.6, 0], [-12, 10.6, 0], [0, 1, -1]); f.quad(TILE, [-9.85, 16.6, 4.6], [-19, 16.6, 4.6], [-19, 10.6, 9.2], [-12.5, 10.6, 9.2], [0, 1, 1]);
  const [north, , south, west] = edges(WING), zN = -2.2;
  for (const e of [north, south, west]) f.block(...at(e, e.len / 2), ...e.n, e.len + 0.8, 9.94, 10.12, 0.46, VERDIGRIS);
  for (const x of [-15.4, -16.95, -25.75, -27, -28.25, -31.75, -35]) win(x, zN, N, 7.25, 1.02, 1.95, { bars: [1, 2] });
  for (const x of [-15.35, -16.85, -25.9, -27.9, -31.7, -34.9]) win(x, zN, N, 4.25, 1.02, 1.6, { bars: [1, 2] });
  for (const x of [-21.6, -26.9]) win(x, zN, N, 1.25, 1.5, 1.4, { arch: 0.5, bars: [2, 2] });
  win(-34.95, zN, N, 1.2, 1, 1.35, { bars: [1, 1] });
  f.window(-31.7, zN, ...N, 0.15, 1.35, 2.95, { glass: OAK, arch: 0.5, bars: [1, 1], frame: DEEP, bar: OAK, fw: 0.22, out: 0.05, depth: 0.3 }); p.box(1.8, 0.15, 0.5, GRANITE, -31.7, 0.06, -2.4);
  f.window(-15.4, zN, ...N, 0.02, 2.5, 3.15, { glass: DARK, door: false, arch: 1.1, bars: [0, 0], frame: DEEP, fw: 0.3, out: 0.05, depth: 0.7 });
  for (let i = -3; i <= 3; i++) p.limb([-15.4 + i * 0.33, 0.1, -1.95], [-15.4 + i * 0.33, 2.7 - Math.abs(i) * 0.16, -1.95], 0.022, 0.022, IRON, 4); for (const y of [0.35, 1.5]) p.box(2.3, 0.05, 0.05, IRON, -15.4, y, -1.95);
  wallGable(f, -21.6, zN, N, 2.35, 10.1, 11.5, 14.4, 1.4, BRICK, TILE, VERDIGRIS);
  for (const u of [-0.4, 0, 0.4]) f.window(-21.6 + u, zN, ...N, 11.9, 0.2, u ? 1 : 1.4, slit);
  const bay = [[-19.75, zN], [-20.4, -3.05], [-22.8, -3.05], [-23.45, zN]], front = edges(bay);
  f.walls(bay, 3.6, 10.55, BRICK); f.band(bay, 6.15, 6.3, 0.05, DEEP); f.band(bay, 10.4, 10.6, 0.12, VERDIGRIS);
  for (let i = 0; i < 4; i++) { const g = bay.map(([x, z], j) => [x + (j < 2 ? -1 : 1) * i * 0.22, z === zN ? z : z + i * 0.2]); f.walls(g, 3.6 - (i + 1) * 0.2, 3.6 - i * 0.2, i % 2 ? BRICK : DEEP); f.quad(DEEP, ...g.map(([x, z]) => [x, 3.6 - (i + 1) * 0.2, z]), DOWN); }
  { const [a, b, c, d] = p.grow(bay, 0.14), t = [[-20.6, 11.55], [-22.6, 11.55]], L = ([x, z]) => [x, 10.6, z], T = ([x, y]) => [x, y, zN]; f.quad(VERDIGRIS, L(b), L(c), T(t[1]), T(t[0]), [0, 1, -1]); f.tri(VERDIGRIS, L(a), L(b), T(t[0]), [1, 1, -1]); f.tri(VERDIGRIS, L(d), L(c), T(t[1]), [-1, 1, -1]); }
  for (const [y, h] of [[4.25, 1.6], [7.25, 1.95]]) { for (const x of [-21, -22.2]) win(x, -3.05, N, y, 0.95, h, { bars: [1, 2] }); for (const e of [front[0], front[2]]) f.window(...at(e, e.len / 2), ...e.n, y, 0.62, h, { ...o, bars: [0, 2] }); }
  for (const x of [-19.4, -24.6, -33.4]) f.drain({ a: [x, zN], b: [x + 1, zN], n: N, len: 1 }, 0, -drop, 9.95, { out: 0.02, hex: VERDIGRIS });
  for (const [x, z] of [[-19.5, 5.6], [-23.6, 3.3], [-27.8, 3.3], [-32.1, 3.3]]) f.chimney(x, z, 15.2, 19.5, 0.9, 0.85, DEEP);
  f.dormer(-28.2, -0.1, ...N, 12.4, 1, 0.65, 1.1, VERDIGRIS, VERDIGRIS, { rise: 0, trim: 0.25, sill: 0.1, bars: [0, 0], fw: 0.03, frame: VERDIGRIS, lit: 0 });
  // Yard and west end.
  for (const x of [-21, -24.4, -27.8, -31.2, -34.6, -37.4]) for (const [y, h] of [[4.25, 1.6], [7.25, 1.95]]) win(x, 8.8, [0, 1], y, 1.05, h, { bars: [1, 2] });
  for (const x of [-22, -26.5, -36.5]) win(x, 8.8, [0, 1], 1.25, 1.4, 1.5, { arch: 0.5, bars: [2, 2] }); { const y = threshold(p, -31.5, 8.8, 0, 1, 2.6); f.window(-31.5, 8.8, 0, 1, y, 2.6, 3.1 - y, { glass: OAK, arch: 0.9, bars: [1, 1], frame: DEEP, bar: OAK, fw: 0.25, out: 0.05 }); }
  for (const z of [0.6, 3.3, 6]) for (const [y, h] of [[4.25, 1.6], [7.25, 1.95]]) win(-39.1, z, [-1, 0], y, 1.05, h, { bars: [1, 2] });
  win(-39.1, 3.3, [-1, 0], 1.1, 2.7, 2.2, { arch: 0.9, bars: [5, 3] });
  f.walls(ANNEX, -drop, 8.2, BRICK); f.quad(VERDIGRIS, [-18.5, 8.2, 8.8], [-13.2, 9.2, 8.8], [-13.2, 9.2, 15], [-18.5, 8.2, 15], UP); f.tri(BRICK, [-18.2, 8.2, 14.7], [-13.2, 8.2, 14.7], [-13.2, 9.15, 14.7], [0, 0, 1]); for (const y of [1.6, 5]) win(-18.2, 11.7, [-1, 0], y, 1.05, 1.8, { bars: [1, 2] });
  f.window(-15.6, 14.7, 0, 1, threshold(p, -15.6, 14.7, 0, 1, 1.1), 1.1, 2, { glass: OAK, bars: [1, 1], frame: DEEP, bar: OAK, fw: 0.15, out: 0.04 });
}

function corner(p, f, drop) {
  const BRICK = brick('#b38a75'), JOINT = brick('#8d6455'), RED = sheet('#8f5a53'), BLUE = flat('#4a627f'), PANEL = flat('#5b7391'), FOOT = paint('#8c8780', 'step'), SLAB = paint('#8b8983', 'step');
  const X1 = -4.3, Z1 = 57.65, X0 = -20.6, Z0 = 27.95, E = 10.9, R = 16;
  const wall = [[X0, Z0], [X1, Z0], [X1, 54.8], [-6.9, 54.8], [-6.9, Z1], [-24.75, Z1], [-24.75, 43.7], [X0, 43.7]], ring = [[X0, Z0], [X1, Z0], [X1, Z1], [-24.75, Z1], [-24.75, 43.7], [X0, 43.7]];
  f.walls(wall, -drop, 0.35, FOOT); f.walls(wall, 0.35, E, BRICK); f.band(wall, 2.4, 2.62, 0.05, JOINT); f.band(ring, E - 0.45, E - 0.2, 0.12, JOINT); f.band(ring, E - 0.2, E, 0.3, RED);
  const o = { frame: BLUE, fw: 0.09, out: 0.03, lit: 0.45 }, win = (x, z, n, y, w, h, bars = [1, 0]) => { f.window(x, z, ...n, y, w, h, { ...o, bars }); f.block(x, z, ...n, w + 0.3, y - 0.2, y - 0.09, 0.07, JOINT); };
  // Roof: hipped at the corner, straight against its neighbours.
  const lip = 0.42, xm = (X0 + X1) / 2, ze = Z1 - 8.6, y0 = E - 0.02;
  f.quad(RED, [X1 + lip, y0, Z0], [X1 + lip, y0, Z1 + lip], [xm, R, ze], [xm, R, Z0], UP); f.quad(RED, [X0 - lip, y0, Z0], [X0 - lip, y0, 43.7], [xm, R, 43.7], [xm, R, Z0], UP); f.tri(RED, [X0 - lip, y0, 43.7], [xm, R, 43.7], [xm, R, ze], UP);
  f.quad(RED, [X1 + lip, y0, Z1 + lip], [-24.75, y0, Z1 + lip], [-24.75, R, ze], [xm, R, ze], UP); f.quad(RED, [-24.75, y0, 43.7 - lip], [X0 - lip, y0, 43.7 - lip], [xm, R, ze], [-24.75, R, ze], UP);
  f.tri(BRICK, [-24.75, E, 43.7], [-24.75, E, Z1], [-24.75, R - 0.05, ze], [-1, 0, 0]); f.tri(BRICK, [X0, E, Z0], [X1, E, Z0], [xm, R - 0.05, Z0], [0, 0, -1]);
  f.quad(SLAB, [X1, E - 0.2, 54.8], [X1, E - 0.2, Z1], [-6.9, E - 0.2, Z1], [-6.9, E - 0.2, 54.8], DOWN);
  const dormer = (x, z, n) => { // a wide box of red sheet under a low hipped hood
    const P = onto(x, z, n), w = 1.35, y = E + 0.35, t = y + 2, d = 3.6, N = [n[0], 0, n[1]];
    f.quad(RED, P(-w, y), P(w, y), P(w, t), P(-w, t), N); for (const s of [-1, 1]) f.tri(RED, P(s * w, y), P(s * w, t), P(s * w, t, -3), [n[1] * s, 0, -n[0] * s]);
    const g = w + 0.2; f.tri(RED, P(-g, t, 0.2), P(g, t, 0.2), P(0, t + 0.75, -0.9), [n[0], 1, n[1]]); for (const s of [-1, 1]) f.quad(RED, P(s * g, t, 0.2), P(0, t + 0.75, -0.9), P(0, t + 0.75, -d), P(s * g, t, -d), UP); f.quad(RED, P(-g, t, 0.2), P(g, t, 0.2), P(g, t, 0), P(-g, t, 0), DOWN);
    f.window(...((q) => [q[0], q[2]])(P(0, 0)), ...n, y + 0.35, 1.9, 1.4, { ...o, bars: [2, 0] });
  };
  const eastN = [1, 0], bays = [50.6, 45.7, 40.8, 35.85, 30.9];
  for (const z of bays) {
    const b = [[X1, z - 1.45], [X1 + 0.62, z - 0.62], [X1 + 0.62, z + 0.62], [X1, z + 1.45]], [e0, e1, e2] = edges(b);
    f.walls(b, 2.85, E - 0.2, BRICK); f.quad(JOINT, ...b.map(([x, q]) => [x, 2.85, q]), DOWN); f.band(b, 2.85, 3.02, 0.05, JOINT);
    for (const y of [3.45, 6.05, 8.65]) { f.window(...at(e1, e1.len / 2), ...e1.n, y, 1.02, 1.5, { ...o, bars: [1, 0] }); for (const e of [e0, e2]) f.window(...at(e, e.len / 2), ...e.n, y, 0.62, 1.5, { ...o, fw: 0.07, depth: 0.06, bars: [0, 0] }); f.band(b, y - 0.24, y - 0.09, 0.05, JOINT); }
    win(X1, z, eastN, 0.85, 2.5, 1.3, [3, 0]); dormer(X1 - 0.35, z, eastN);
  }
  for (const y of [3.75, 6.35, 8.95]) { win(X1, 53.45, eastN, y, 1.3, 1.25); win(-8.5, Z1, [0, 1], y, 1.3, 1.25); }
  win(X1, 53.45, eastN, 0.5, 1.75, 1.75); win(-8.5, Z1, [0, 1], 0.5, 1.75, 1.75);
  for (const x of [-21.8, -17.3, -12.8]) { for (const y of [3.45, 6.05, 8.65]) { win(x, Z1, [0, 1], y, 2.3, 1.25, [3, 0]); f.block(x, Z1, 0, 1, 1.15, y - 0.75, y + 0.35, 0.12, PANEL); } dormer(x, Z1 - 0.35, [0, 1]); if (x > -20) win(x, Z1, [0, 1], 0.85, 2.4, 1.3, [3, 0]); }
  f.window(-21.8, Z1, 0, 1, 0.05, 1.15, 2.25, { glass: PANEL, door: true, frame: BLUE, bar: BLUE, fw: 0.1, out: 0.03 });
  for (const [x, z, n] of [[X1, 48.2, eastN], [X1, 38.3, eastN], [-10.6, Z1, [0, 1]]]) f.drain({ a: [x, z], b: [x + n[1], z - n[0]], n, len: 1 }, 0, -drop, E - 0.4, { out: 0.06, hex: RED });
  // The cut-out corner: glazed walls behind three balconies that swing out round it.
  for (const y of [0.1, 3.05, 5.65, 8.25]) { f.window(-5.6, 54.8, 0, 1, y, 2, 2.15, { ...o, bars: [2, 0], lit: 0.7 }); f.window(-6.9, 56.2, 1, 0, y, 2.2, 2.15, { ...o, bars: [2, 0], lit: 0.7 }); }
  p.box(0.4, E, 0.4, BRICK, X1 - 0.35, E / 2, Z1 - 0.35);
  for (const y of [2.95, 5.55, 8.15]) {
    const edge = [[X1, 53.95], [X1 + 0.95, 54.3], [X1 + 1.3, 55.6], [X1 + 0.95, 57.6], [X1 - 0.05, Z1 + 0.95], [X1 - 2, Z1 + 1.3], [-7.6, Z1 + 0.95], [-7.9, Z1]], slab = [...edge, [-6.9, Z1], [-6.9, 54.8], [X1, 54.8]];
    for (const [q, d] of [[y, UP], [y - 0.2, DOWN]]) { const c = [-5.6, q, 56]; slab.forEach((a, i) => { const b = slab[(i + 1) % slab.length]; f.tri(SLAB, c, [a[0], q, a[1]], [b[0], q, b[1]], d); }); }
    for (let i = 0; i + 1 < edge.length; i++) {
      const a = edge[i], b = edge[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], out = n[0] * (a[0] + 5.6) + n[1] * (a[1] - 56) > 0 ? n : n.map((v) => -v), N = [out[0], 0, out[1]];
      f.quad(SLAB, [a[0], y - 0.2, a[1]], [b[0], y - 0.2, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], N); p.limb([a[0], y + 1.05, a[1]], [b[0], y + 1.05, b[1]], 0.035, 0.035, BLUE, 5); p.limb([a[0], y + 0.1, a[1]], [b[0], y + 0.1, b[1]], 0.02, 0.02, BLUE, 4);
      const c = Math.round(l / 0.16); for (let j = 0; j < c; j++) { const t = j / c, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; p.limb([x, y, z], [x, y + 1.05, z], j ? 0.014 : 0.03, j ? 0.014 : 0.03, BLUE, 3); }
    }
  }
  for (const [e, n] of [[{ a: [X0, 43.7], b: [X0, 30], n: [-1, 0], len: 13.7 }, 4], [{ a: [-24.75, 43.7], b: [X0, 43.7], n: [0, -1], len: 4.15 }, 1]]) for (const y of [0.9, 3.6, 6.2, 8.8]) f.row(e, n, y, 1.5, 1.3, { ...o, bars: [1, 0] });
  for (const [x, z] of [[xm + 1.6, 33.5], [xm - 1.8, 44]]) f.chimney(x, z, 13.8, 17.1, 1, 1, BRICK);
}

function school(p, f, drop) {
  const BRICK = brick('#93695d'), YARD = brick('#9c7767'), GREY = paint('#7d7a70', 'ochre'), PALE = paint('#b3aa93', 'ochre'), STONE = paint('#b9b4a8', 'step'), SHEET = sheet('#8d5f56'), SASH = flat('#c4cdbf'), DOOR = paint('#3f5a4c', 'wood');
  const x0 = -60.75, xm = -46.4, x1 = -24.8, z0 = 43.25, z1 = 57.5, E = 8.6, ring = rect(x0, x1, z0, z1), old = rect(xm, x1, z0, z1), late = rect(x0, xm, z0, z1), N = [0, 1], B = [0, -1];
  f.walls(ring, -drop, 0.45, STONE); f.band(ring, 0.3, 0.45, 0.06, STONE);
  // 1903, to the west: grey rough plaster with bands of brick over a brick ground storey. 1871, to the east: piers of brick with plaster between.
  f.walls(late, 0.45, 2.1, BRICK); f.walls(late, 2.1, E, GREY); f.walls(rect(xm, x1, z0, z0 + 0.01), 0.45, E, YARD); f.quad(GREY, [xm, 0.45, z1], [x1, 0.45, z1], [x1, E, z1], [xm, E, z1], [0, 0, 1]);
  const west = [{ a: [x0, z1], b: [xm, z1], n: N }, { a: [x0, z0], b: [x0, z1], n: [-1, 0] }, { a: [xm, z0], b: [x0, z0], n: B }];
  for (const { a, b, n } of west) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [y, h] of [[3.95, 0.24], [4.85, 0.24], [6.75, 0.24]]) f.block(...c, ...n, l, y, y + h, 0.025, BRICK); f.block(...c, ...n, l, 7.75, E, 0.03, PALE); }
  f.band(ring, E - 0.42, E - 0.18, 0.16, BRICK); f.band(ring, E - 0.18, E, 0.32, BRICK);
  f.hip(x0, x1, z0, z1, E, 13, SHEET, { over: 0.5, end: 0, wall: GREY });
  for (const s of [-1, 1]) { const P = onto(x0, (z0 + z1) / 2, [-1, 0]), h = (z1 - z0) / 2, L = (t, v) => P(s * h * (1 - t), E + (13 - E) * t + v, 0.03); f.quad(BRICK, L(0, -0.5), L(1, -0.55), L(1, -0.05), L(0, 0), [-1, 0, 0]); f.quad(BRICK, L(0.1, -1.25), L(0.92, -1.25), L(0.96, -1.05), L(0.14, -1.05), [-1, 0, 0]); }
  const o = { frame: BRICK, bar: SASH, fw: 0.2, out: 0.04, arch: 0.22, bars: [1, 2], lit: 0.3 };
  const win = (x, z, n, y, h, w = 1.25) => { f.window(x, z, ...n, y, w, h, o); f.block(x, z, ...n, w + 0.3, y - 0.2, y - 0.02, 0.14, STONE); };
  const lower = 1.55, upper = 5.15;
  for (const x of [-58.3, -54.3, -52, -48.9]) { if (x !== -52) win(x, z1, N, lower, 2.05); win(x, z1, N, upper, 2.05); }
  win(-52, z1, N, lower + 0.6, 1.45);
  const n = 8, step = (x1 - xm) / n;
  f.block((xm + x1) / 2, z1, ...N, x1 - xm, 0.45, 1.05, 0.13, BRICK); f.block((xm + x1) / 2, z1, ...N, x1 - xm, 7.5, E - 0.4, 0.13, BRICK); f.block((xm + x1) / 2, z1, ...N, x1 - xm, 4, 4.5, 0.09, BRICK);
  for (let i = 0; i <= n; i++) { const x = xm + i * step; f.block(Math.min(x, x1 - 0.3), z1, ...N, 0.62, 0.45, E - 0.4, 0.15, BRICK); if (i === n) break; const c = x + step / 2; if (i !== 1) win(c, z1, N, lower, 2.05, 1.35); win(c, z1, N, upper, 2.05, 1.35); }
  const d = xm + step * 1.5; f.window(d, z1, ...N, 0.12, 1.3, 2.7, { glass: DOOR, frame: BRICK, bar: DOOR, fw: 0.2, out: 0.05, bars: [1, 1], arch: 0.2 });
  f.block(d, z1, ...N, 2.4, 3.05, 3.13, 1.15, DOOR); for (const s of [-1, 1]) p.limb([d + s * 1.05, 2.4, z1 + 0.1], [d + s * 1.05, 3.05, z1 + 1], 0.03, 0.03, IRON, 5);
  for (const x of [xm + 0.35, xm + step * 4 + 0.45, x0 + 0.5]) f.drain({ a: [x, z1], b: [x + 1, z1], n: N, len: 1 }, 0, -drop, E - 0.4, { out: 0.16, hex: SHEET });
  for (const x of [-58.2, -55, -51.8, -48.6]) for (const y of [lower, upper]) win(x, z0, B, y, 2, 1.25);
  for (let i = 0; i < 6; i++) { const x = xm + 1.9 + i * 3.6; for (const y of [lower, upper]) win(x, z0, B, y, 2, 1.7); if (i) f.block(x - 1.8, z0, ...B, 0.6, 0.45, E - 0.4, 0.12, YARD); }
  for (const z of [46.4, 50.4, 54]) win(x0, z, [-1, 0], upper, 1.9, 1); for (const z of [46.4, 53.6]) win(x0, z, [-1, 0], lower, 2, 1);
  f.window(x0, 50.4, -1, 0, 0.75, 1.15, 2.4, { glass: DOOR, frame: BRICK, bar: DOOR, fw: 0.18, out: 0.04, bars: [1, 1], arch: 0.2 }); for (let i = 0; i < 4; i++) p.box(0.35, 0.75 - i * 0.18 + drop, 1.9, STONE, x0 - 0.45 - i * 0.33, (0.75 - i * 0.18 - drop) / 2, 50.4);
  f.window(x0, 50.4, -1, 0, 9.7, 0.9, 1.1, { ...o, bars: [1, 1] });
  for (const x of [-52.5, -37, -30.5]) f.chimney(x, 50.4 + (x < -50 ? 1.2 : 0), 11.8, 14.3, 0.95, 0.75, BRICK);
  for (const [z, s] of [[z0, -1], [z1, 1]]) for (const x of s < 0 ? [-57.5, -52.4, -50.6, -48] : [-56, -42, -31]) { const P = (u, t) => [x + u, E + (13 - E) * t + 0.09, z - s * 7.1 * t]; f.quad(IRON, P(-0.42, 0.4), P(0.42, 0.4), P(0.42, 0.56), P(-0.42, 0.56), UP); f.quad(UNLIT, P(-0.34, 0.42), P(0.34, 0.42), P(0.34, 0.54), P(-0.34, 0.54), [0, 1, s * 0.6]); }
}

/** A front of tall panes in a grid of stone: P(u, v, d) gives the point at u along, v up and d out of the front; us(i, v) the grid lines. */
function lattice(f, P, N, us, n, vs, { stone, metal, col = 0.36, beam = 0.36, seed = 1, lit = 0.4 }) {
  const c = col / 2, q = (hex, a, b, d0, d1, v0, v1) => f.quad(hex, P(a(v0), v0, d0), P(b(v0), v0, d0), P(b(v1), v1, d1), P(a(v1), v1, d1), N);
  for (let k = 0; k + 1 < vs.length; k++) {
    const y0 = vs[k], y1 = vs[k + 1], b0 = y0 + beam, m = b0 + (y1 - b0) * 0.5;
    q(stone, (v) => us(0, v), (v) => us(n, v), 0, 0, y0, b0);
    f.quad(stone, P(us(0, b0), b0, 0), P(us(n, b0), b0, 0), P(us(n, b0), b0, 0.07), P(us(0, b0), b0, 0.07), UP); q(stone, (v) => us(0, v), (v) => us(n, v), 0.07, 0.07, b0 - 0.07, b0);
    for (let i = 0; i <= n; i++) q(stone, (v) => us(i, v) - (i ? c : 0), (v) => us(i, v) + (i < n ? c : 0), 0, 0, b0, y1);
    for (let i = 0; i < n; i++) {
      const l = (v) => us(i, v) + c, r = (v) => us(i + 1, v) - c, pane = hash01(seed * 31 + k * 13.7 + i * 5.3) < lit ? ROOM : UNLIT, D = -0.26, S = (s) => [P(1, 0)[0] - P(0, 0)[0], 0, P(1, 0)[2] - P(0, 0)[2]].map((v) => v * s);
      q(pane, l, r, D, D, m, y1); q(pane, l, r, D - 0.1, D - 0.1, b0, m);
      q(metal, l, r, D + 0.05, D + 0.05, m - 0.05, m + 0.05); q(metal, l, r, D + 0.02, D + 0.02, y1 - 0.06, y1); q(metal, l, r, D - 0.06, D - 0.06, b0, b0 + 0.07); f.quad(metal, P(l(m), m - 0.05, D - 0.1), P(r(m), m - 0.05, D - 0.1), P(r(m), m - 0.05, D + 0.05), P(l(m), m - 0.05, D + 0.05), DOWN);
      for (const [e, s] of [[l, 1], [r, -1]]) { f.quad(metal, P(e(b0), b0, 0), P(e(b0), b0, D - 0.1), P(e(y1), y1, D - 0.1), P(e(y1), y1, 0), S(s)); q(metal, (v) => (s > 0 ? e(v) : e(v) - 0.06), (v) => (s > 0 ? e(v) + 0.06 : e(v)), D + 0.02, D + 0.02, b0, y1); }
      f.quad(metal, P(l(b0), b0, 0), P(r(b0), b0, 0), P(r(b0), b0, D - 0.1), P(l(b0), b0, D - 0.1), UP); f.quad(stone, P(l(y1), y1, 0), P(r(y1), y1, 0), P(r(y1), y1, D - 0.1), P(l(y1), y1, D - 0.1), DOWN);
    }
  }
}

function smithy(p, f, drop) {
  const LIME = paint('#d9d4c6', 'ochre'), CREAM = paint('#d8cdb6', 'ochre'), BLACK = sheet('#33383a'), SASH = flat('#8b8071'), PALE = brick('#d6cbb9'), BROWN = paint('#73503f', 'wood'), WARM = flat('#4a3630'), STONE = paint('#aaa79f', 'step'), BRONZE = flat('#6d5f47'), DEEP = sheet('#6c7674'), FOOT = paint('#9a958b', 'step');
  const x0 = -92.3, x1 = -74.55, z0 = -1.5, z1 = 7.6, E = 3.45, M = 6.3, R = 7.25, Y = 6, zm = z0 + 1.45, zr = 3.2, N = [0, -1];
  // The smithy: one storey of lime plaster under a steep black roof, two storeys of pale painted brick towards the yard.
  f.walls(rect(x0, x1, z0, z1), -drop, 0.3, FOOT); f.quad(LIME, [x0, 0.3, z0], [x1, 0.3, z0], [x1, E, z0], [x0, E, z0], [0, 0, -1]); f.quad(PALE, [x0, 0.3, z1], [x1, 0.3, z1], [x1, Y, z1], [x0, Y, z1], [0, 0, 1]);
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const G = [[z0, 0.3], [z1, 0.3], [z1, Y], [zr, R], [zm, M], [z0, E]]; for (let i = 1; i + 1 < G.length; i++) f.tri(CREAM, [x, G[0][1], G[0][0]], [x, G[i][1], G[i][0]], [x, G[i + 1][1], G[i + 1][0]], [s, 0, 0]); }
  const roof = [[z0 - 0.3, E - 0.12], [zm, M], [zr, R], [z1 + 0.35, Y - 0.12]], g = 0.12; for (let i = 0; i < 3; i++) { const [a, b] = [roof[i], roof[i + 1]]; f.quad(BLACK, [x0 - 0.02, a[1] + g, a[0]], [x1 + 0.15, a[1] + g, a[0]], [x1 + 0.15, b[1] + g, b[0]], [x0 - 0.02, b[1] + g, b[0]], i ? [0, 1, 0] : [0, 0.5, -1]); f.quad(BLACK, [x1 + 0.15, a[1] - 0.1, a[0]], [x1 + 0.15, b[1] - 0.1, b[0]], [x1 + 0.15, b[1] + g, b[0]], [x1 + 0.15, a[1] + g, a[0]], [1, 0, 0]); f.quad(BLACK, [x1 + 0.15, a[1] - 0.1, a[0]], [x1 + 0.15, b[1] - 0.1, b[0]], [x1, b[1] - 0.1, b[0]], [x1, a[1] - 0.1, a[0]], DOWN); }
  for (const [a, b] of [[x0, -85.25], [-81.6, x1]]) { f.block((a + b) / 2, z0, ...N, b - a, E - 0.35, E, 0.2, LIME); f.block((a + b) / 2, z0, ...N, b - a, E - 0.14, E + 0.02, 0.36, BLACK); } f.block((x0 + x1) / 2, z1, 0, 1, x1 - x0, Y - 0.2, Y - 0.02, 0.4, BLACK);
  const c = -83.42, o = { frame: LIME, bar: SASH, fw: 0.16, out: 0.05, bars: [2, 2], lit: 0.5 };
  for (const u of [-6.9, -3.35, 3.35, 6.9]) { f.window(c + u, z0, ...N, 1.05, 1.45, 1.75, o); f.block(c + u, z0, ...N, 1.9, 0.78, 0.9, 0.14, FOOT); }
  for (const u of [-6.9, -3.45, 0, 3.45, 6.9]) f.dormer(c + u, z0 + 0.18, ...N, 3.85, 1.6, 1.8, 1.25, BLACK, BLACK, { rise: 0.6, trim: 0.55, sill: 0.3, frame: BLACK, bar: SASH, bars: [1, 2], fw: 0.06, lit: 0.5 });
  f.window(c, z0, ...N, 0.05, 1.9, 2.55, { glass: BROWN, frame: LIME, bar: BROWN, fw: 0.12, out: 0.1, bars: [1, 1], panes: true }); f.block(c, z0, ...N, 2.4, 2.75, 4.05, 0.28, LIME); f.block(c, z0, ...N, 2.7, 3.95, 4.12, 0.36, FOOT); f.back(c, z0, ...N, 2.4, E, 4.05, LIME);
  for (const s of [-1, 1]) { const x = c + s * 1.5; p.box(0.62, 2.5, 0.62, LIME, x, 3.3, z0 - 0.16); p.box(0.74, 0.1, 0.74, FOOT, x, 2.1, z0 - 0.16); p.box(0.74, 0.1, 0.74, FOOT, x, 3.5, z0 - 0.16); const q = 0.4, t = [x, 5.25, z0 - 0.16], r = rect(x - q, x + q, z0 - 0.16 - q, z0 - 0.16 + q); r.forEach((a, i) => { const b = r[(i + 1) % 4]; f.tri(BLACK, [a[0], 4.5, a[1]], [b[0], 4.5, b[1]], t, UP); }); }
  f.drain({ a: [x1 - 0.3, z0], b: [x1, z0], n: N, len: 0.3 }, 0, -drop, E, { out: 0.02, hex: BLACK });
  const back = { a: [x0, z1], b: [x1, z1], n: [0, 1], len: x1 - x0 };
  for (let i = 0; i <= 5; i++) f.block(...at(back, Math.min(back.len - 0.35, Math.max(0.35, (i * back.len) / 5))), 0, 1, 0.7, 0.3, Y - 0.2, 0.16, PALE); f.block((x0 + x1) / 2, z1, 0, 1, back.len, 5.45, Y - 0.2, 0.16, PALE);
  for (let i = 0; i < 5; i++) { const q = at(back, ((i + 0.5) * back.len) / 5), w = { frame: WARM, bar: WARM, fw: 0.08, out: 0.03, lit: 0.5 }; if (i !== 2) f.window(...q, 0, 1, 0.1, 2.6, 2.25, { ...w, bars: [5, 3] }); else f.window(...q, 0, 1, 0.05, 1.7, 2.3, { glass: DARK, door: false, bars: [0, 0], frame: PALE, fw: 0.05, out: 0.02, depth: 0.8 }); f.window(...q, 0, 1, 3.6, 1.4, 1.5, { ...w, bars: [3, 3] }); }

  // The house in the yard: seven storeys of stone frames over a dark ground storey; the two upper ones lean back.
  const G = 2.35, H = 2.68, T = G + 7 * H, L = G + 5 * H, top = T + 0.35, vs = Array.from({ length: 8 }, (_, i) => G + i * H), lean = (v, by) => (v > L ? ((v - L) / (T - L)) * by : 0), W = -92.35, xs = -83.1, zf = 16.45, zo = 14.55, zb = 27, opt = { stone: STONE, metal: BRONZE };
  const east = x1 - 0.1;
  lattice(f, (u, v, d) => [east - u, v, zf + lean(v, 1.85) - d], [0, 0, -1], (i) => (i * (east - xs)) / 4, 4, vs, { ...opt, seed: 3 });
  lattice(f, (u, v, d) => [xs - u, v, zo - d], [0, 0, -1], (i, v) => (i === 4 ? xs - W - lean(v, 1.5) : (i * (xs - W)) / 4), 4, vs, { ...opt, seed: 5 });
  lattice(f, (u, v, d) => [W + lean(v, 1.5) - d, v, zo + u], [-1, 0, 0], (i) => (i * (zb - zo)) / 9, 9, vs, { ...opt, seed: 9, col: 0.34 });
  // Narrow stone slabs where the front steps back, dark sheet on the blind sides.
  const S1 = (v) => zf + lean(v, 1.85); f.quad(STONE, [xs, G, zo], [xs, G, zf], [xs, L, zf], [xs, L, zo], [1, 0, 0]); f.quad(STONE, [xs, L, zo], [xs, L, zf], [xs, top, S1(T)], [xs, top, zo], [1, 0, 0]);
  for (let z = zo + 0.42; z < zf - 0.1; z += 0.42) f.block(xs, z, 1, 0, 0.03, G, T, 0.012, FOOT); for (const v of vs) f.block(xs, (zo + zf) / 2, 1, 0, zf - zo, v - 0.02, v + 0.02, 0.014, FOOT);
  f.quad(DEEP, [east, -drop, zf], [east, -drop, zb], [east, L, zb], [east, L, zf], [1, 0, 0]); f.quad(DEEP, [east, L, zf], [east, L, zb], [east, top, zb], [east, top, S1(T)], [1, 0, 0]); f.quad(DEEP, [W, -drop, zb], [east, -drop, zb], [east, top, zb], [W + 1.5, top, zb], [0, 0, 1]); f.tri(DEEP, [W, -drop, zb], [W, L, zb], [W + 1.5, top, zb], [0, 0, 1]);
  const t = [[xs, zo], [xs, S1(T)], [east, S1(T)], [east, zb], [W + 1.5, zb], [W + 1.5, zo]]; f.quad(paint('#77787a', 'roofing'), ...[t[1], t[2], t[3], [xs, zb]].map(([x, z]) => [x, top - 0.1, z]), UP); f.quad(paint('#77787a', 'roofing'), ...[t[0], [xs, zb], t[4], t[5]].map(([x, z]) => [x, top - 0.1, z]), UP);
  for (const [a, b, n] of [[t[0], t[5], [0, -1]], [t[5], t[4], [-1, 0]], [t[1], t[2], [0, -1]]]) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]); f.block(...m, ...n, l, T, top, 0.05, STONE); f.back(m[0], m[1], ...n, l, top - 0.1, top, STONE); }
  f.walls(rect(east - 11, east - 1.5, 23.4, zb - 0.1), top - 0.1, top + 0.9, DEEP); f.quad(DEEP, [east - 11, top + 0.9, 23.4], [east - 1.5, top + 0.9, 23.4], [east - 1.5, top + 0.9, zb - 0.1], [east - 11, top + 0.9, zb - 0.1], UP);
  // Ground storey: set back under the western half, on dark sheet with glazed doors.
  f.quad(DARK, [W, G, zo], [xs, G, zo], [xs, G, zf], [W, G, zf], DOWN); const low = { a: [W, zf], b: [east, zf], n: N, len: east - W }; f.quad(flat('#4a443b'), [W, -drop, zf], [east, -drop, zf], [east, G, zf], [W, G, zf], [0, 0, -1]); f.quad(DEEP, [W, -drop, zo], [W, -drop, zb], [W, G, zb], [W, G, zo], [-1, 0, 0]);
  for (let i = 0; i < 8; i++) f.window(...at(low, 1.1 + i * 2.23), ...N, 0.08, i < 4 ? 1.1 : 1.7, 2.1, { frame: BRONZE, fw: 0.07, out: 0.03, bars: [i < 4 ? 0 : 2, 0], lit: 0.7 });
  // The paved yard between the two, with a planted bed and two bicycles' worth of racks along the wall.
  const SETT = paint('#96938b', 'paving'); f.quad(SETT, [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, zf], [x0, 0.05, zf], UP); p.box(4.5, 0.4, 2.6, STONE, -79.5, 0.2, 11.5); p.box(4.2, 0.1, 2.3, flat('#4a4035'), -79.5, 0.42, 11.5);
  for (let i = 0; i < 26; i++) p.cyl(0.12, 0.26, 0.22 + hash01(i) * 0.22, 6, flat(['#4d5a3a', '#606a42', '#6d5a3c'][i % 3]), -81.3 + (i % 13) * 0.3, 0.55, (i < 13 ? 10.9 : 11.9) + hash01(i * 7) * 0.7); p.limb([-84.6, 0, 10.2], [-84.6, 4, 10.2], 0.06, 0.05, IRON, 6); p.cyl(0.36, 0.36, 0.09, 10, IRON, -84.6, 4.05, 10.2); p.cyl(0.32, 0.32, 0.03, 10, paint('#ffe9c0', 'enamel'), -84.6, 3.99, 10.2);
}

function newHouse(p, f, drop) {
  const BRICK = brick('#b98d78'), JOINT = brick('#9b705e'), ROOF = sheet('#6f5048'), FRAME = flat('#3a3f3d'), STEEL = flat('#9aa0a2'), PLANK = paint('#b59a6b', 'wood'), GRAVEL = paint('#7a746a', 'ochre'), PLY = flat('#a9aaa4'), RAW = paint('#a9a69d', 'concrete'), WRAP = flat('#cfd3d2');
  const [x0, x1, z0, z1] = [-55.5, -28, 17, 27.6], [g0, g1, zg] = [-48, -35.4, 13], F = 2.95, E = 6 * F - 0.6, R = E + 4.4, gm = (g0 + g1) / 2, RG = E + 4.6;
  const ring = [[x0, z0], [g0, z0], [g0, zg], [g1, zg], [g1, z0], [x1, z0], [x1, z1], [x0, z1]];
  f.walls(ring, -drop, 0.35, RAW); f.walls(ring, 0.35, E, BRICK); f.band(ring, F + 0.2, F + 0.4, 0.05, JOINT);
  f.hip(x0, x1, z0, z1, E, R, ROOF, { over: 0.25, end: 0, wall: BRICK });
  // The gable towards the lane: still board and battens at the top, where the brick has not come.
  f.tri(BRICK, [g0, E, zg], [g1, E, zg], [gm, RG, zg], [0, 0, -1]); for (const s of [-1, 1]) { const x = s < 0 ? g0 - 0.2 : g1 + 0.2; f.quad(ROOF, [x, E - 0.1, zg - 0.15], [gm, RG + 0.08, zg - 0.15], [gm, RG + 0.08, 22.3], [x, E - 0.1, z0 + 0.4], UP); f.quad(FRAME, [x, E - 0.35, zg - 0.15], [gm, RG - 0.2, zg - 0.15], [gm, RG + 0.08, zg - 0.15], [x, E - 0.1, zg - 0.15], [0, 0, -1]); }

  const o = { frame: FRAME, fw: 0.06, out: 0.02, lit: 0, depth: 0.24, bars: [1, 0] }, es = edges(ring), wins = [[0, 2], [1, 1], [2, 4], [3, 1], [4, 2], [5, 3], [6, 7], [7, 3]];
  for (const [i, n] of wins) for (let q = 0; q < 6; q++) f.row(es[i], n, q ? q * F + 0.75 : 0.25, q ? 1.35 : 1.9, q ? 1.75 : 2.45, { ...o, bars: q ? [1, 0] : [2, 0], margin: 0.4 });
  for (const u of [-1.4, 1.4]) f.window(gm + u, zg, 0, -1, E + 0.55, 1.2, 1.7, o);

  // Scaffold round the gable and the northern front, with boarded lifts, ladders and a wrapped top.
  const run = [[x0 - 0.35, z0 - 0.35], [g0 - 0.35, z0 - 0.35], [g0 - 0.35, zg - 0.35], [g1 + 0.35, zg - 0.35], [g1 + 0.35, z0 - 0.35], [x1, z0 - 0.35]], lifts = 9, H = 2;
  for (let i = 0; i + 1 < run.length; i++) {
    const a = run[i], b = run[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [t[1], -t[0]], m = Math.max(1, Math.round(l / 2.6)), P = (u, y, d) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d], top = i === 2 ? lifts + 2 : lifts, W = 0.95;
    for (let j = 0; j <= m; j++) for (const d of [0, W]) p.limb(P((j * l) / m, -drop * 0.5, d), P((j * l) / m, top * H + 1, d), 0.026, 0.026, STEEL, 4);
    for (let y = 1; y <= top; y++) {
      const [u, v] = [P(0, y * H, 0), P(l, y * H, W)], c = P(l / 2, y * H, W / 2); p.box(Math.abs(u[0] - v[0]) || W, 0.06, Math.abs(u[2] - v[2]) || W, PLANK, c[0], y * H, c[2]);
      for (const h of [0.55, 1.05]) p.limb(P(0, y * H + h, W), P(l, y * H + h, W), 0.02, 0.02, STEEL, 3); const q = P(l / 2, 0, W); f.block(q[0], q[2], ...n, l, y * H, y * H + 0.16, 0.03, PLANK);
      if (y < top && m > 1) { const j = (y + i) % m; p.limb(P((j * l) / m, y * H, W), P(((j + 1) * l) / m, (y + 1) * H, W), 0.02, 0.02, STEEL, 3); }
    }
    for (let j = 0; j < m; j++) p.limb(P((j * l) / m, 0, W), P(((j + 1) * l) / m, H, W), 0.02, 0.02, STEEL, 3);
    if (i === 2 || i === 4) for (let j = 0; j < m; j++) { if (hash01(i * 7 + j * 3.1) < 0.35) continue; const u0 = (j * l) / m + 0.05, u1 = ((j + 1) * l) / m - 0.05, y0 = (i === 2 ? 5 : 3) * H + 0.1, y1 = lifts * H + 0.9; for (const s of [1, -1]) f.quad(WRAP, P(u0, y0, W + s * 0.02), P(u1, y0, W + s * 0.02), P(u1, y1, W + s * 0.02), P(u0, y1, W + s * 0.02), [n[0] * s, 0, n[1] * s]); }
  }

  // The site: gravel from street to street, hoardings, cabins on two floors, pallets of brick, a skip.
  const patch = (hex, ring2, y) => { for (let i = 1; i + 1 < ring2.length; i++) { const V = (q) => [q[0], Math.max(p.ground(...q) + 0.04, y), q[1]]; f.tri(hex, V(ring2[0]), V(ring2[i]), V(ring2[i + 1]), UP); } };
  for (let x = -74; x < -39.6; x += 4) for (let z = -1; z < 16.5; z += 4) { const X = Math.min(-39.4, x + 4), Z = Math.min(16.6, z + 4); patch(GRAVEL, rect(x, X, z, Z), -9); } for (let z = 16.6; z < 57; z += 4) for (let x = -79.6; x < -61; x += 4.6) { const a = z < 28 ? Math.max(x, -74) : x, b = x + 4.6; if (b > a) patch(GRAVEL, rect(a, b, z, Math.min(57, z + 4)), -9); }
  for (const [a, b] of FENCES) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [t[1], -t[0]], m = Math.round(l / 1.25); for (let i = 0; i < m; i++) { const c = [a[0] + t[0] * (i + 0.5) * (l / m), a[1] + t[1] * (i + 0.5) * (l / m)], g = p.ground(...c); for (const s of [1, -1]) f.block(c[0], c[1], n[0] * s, n[1] * s, l / m - 0.012, g - 0.2, g + 2.25, 0.02, PLY); if (i % 2) p.box(0.1, 2.3, 0.1, PLANK, c[0] - n[0] * 0.08, g + 1, c[1] - n[1] * 0.08); } }
  for (const [i, y] of [[0, 0.15], [1, 0.15], [0, 2.95], [1, 2.95]]) { const r = rect(-72.8 + i * 3.1, -69.8 + i * 3.1, 1, 8.4), g = p.ground(-71, 5) + y, e = edges(r); f.walls(r, g, g + 2.65, WRAP); f.band(r, g, g + 0.14, 0.04, FRAME); f.band(r, g + 2.5, g + 2.67, 0.05, FRAME); f.quad(WRAP, ...r.map(([a, b]) => [a, g + 2.66, b]), UP); f.window(...at(e[0], 1.5), ...e[0].n, g + 0.95, 1.7, 1.1, { ...o, lit: 0.6 }); f.window(...at(e[1], 2), ...e[1].n, g + 0.12, 0.95, 2.1, { frame: FRAME, bar: FRAME, glass: FRAME, door: true, fw: 0.05, out: 0.02 }); f.window(...at(e[1], 5), ...e[1].n, g + 0.95, 1.6, 1.1, { ...o, lit: 0.6 }); }
  for (const [x, z, h] of [[-58.5, 10.5, 1], [-57.1, 10.6, 1.3], [-58.4, 12, 0.7], [-52, 9.6, 1.2], [-64, 38, 1.2], [-65.4, 38.2, 0.9]]) { const g = p.ground(x, z); p.box(1.2, 0.14, 0.9, PLANK, x, g + 0.09, z); p.box(1.1, h, 0.82, BRICK, x, g + 0.16 + h / 2, z); }
  { const x = -63.5, z = 13.5, g = p.ground(x, z), r = rect(x - 2.6, x + 2.6, z - 1, z + 1), q = flat('#8a3f2c'); f.walls(r, g + 0.1, g + 1.5, q); f.walls(p.grow(r, -0.06), g + 1, g + 1.5, q, true); f.quad(PLY, ...p.grow(r, -0.06).map(([a, b], i) => [a, g + 1 + (i % 2) * 0.3, b]), UP); f.band(r, g + 1.4, g + 1.52, 0.06, q); }
}

