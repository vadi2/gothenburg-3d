// Sankta Birgittas kapell in Klippan, 1856-57: red brick with dressings of yellow brick, steep slate roofs between copper copings, stepped
// gables, a rose window over three lancets and a square bell turret with an open belfry on the west gable. It stands on a rock with a
// walled forecourt; stairs, a wooden bell tower, iron lamps and a granite lift shaft lead up to it.
// Outline from the map. The west gable, the south side, the choir's east window, the turret, the tower and the shaft are read off four photos
// (looked at only), heights scaled from the outline's widths. Guesses: the north side, how high the rock stands over the lawn, the lie of the
// slope, the exact spots of the stair, the lamps and the shaft. Local frame: x along the nave, +z = south, y = 0 at the foot of the stair.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { buttress } from './masonry.js';

const RED = paint('#7e5a4c', 'brick'), PALE = paint('#9d917a', 'brick'), DRESS = paint('#a9997a', 0), CAPS = paint('#c9c5b8', 'step');
const SLATE = paint('#686763', 'slate'), COPPER = paint('#7fa996', 'copper'), RUST = paint('#97714a', 0), TRACERY = paint('#8a4f3e', 0), DOOR = paint('#6b332b', 'wood');
const IRON = paint('#26282a', 0), LEAF = ['#46602f', '#54703a', '#3b5229'].map((h) => paint(h, 0)), LAMP = paint('#d3bd8b', 'paneLit'), WALL = paint('#76736d', 'rubble'), PARAPET = paint('#9b968c', 'step'), GRAVEL = paint('#857f74', 'step');
const ROCK = ['#7d766e', '#746d65', '#867e75'].map((h) => paint(h, 'step')), TURF = ['#5b6339', '#555d35', '#626a3f'].map((h) => paint(h, 'step'));
const TAR = paint('#2f2a26', 'wood'), SHINGLE = paint('#35322f', 'slate'), SHAFT = paint('#a99d98', 'granite'), ZINC = paint('#70757a', 0), DOORS = paint('#4d5255', 0), BELL = paint('#5d6a58', 'bronze');

const F = 3, EAVE = F + 4.4, K = 1.18; // the chapel's floor over the foot of the stair; pitch of the roofs
const NAVE = [-14.8, 8.9, -0.35, 5.85], CHOIR = [8.9, 14.5, -0.15, 3.95], PORCH = [3.2, 8, -3, 2.8]; // from, to, middle, half width
const TOP = rect(-16.4, 15.8, -7.4, 13), STAIR = -1.1, HALF = 1.15;

/** Red brick gable: pointed wall, the yellow steps under its slopes, a copper coping. `s` = which way it looks; `z` = the ridge runs along z;
 * `stop` = half the width of a turret the slopes run into. */
function gable(f, l, s, mid, half, eave, k, { z = false, foot = F, steps = 10, stop = 0 } = {}) {
  const P = (d, y, u) => (z ? [mid + u, y, l + s * d] : [l + s * d, y, mid + u]), N = z ? [0, 0, s] : [s, 0, 0], top = eave + k * half;
  f.quad(RED, P(0, foot, -half), P(0, foot, half), P(0, eave, half), P(0, eave, -half), N); f.tri(RED, P(0, eave, -half), P(0, eave, half), P(0, top, 0), N);
  for (const q of [-1, 1]) {
    for (let i = 0; i < steps && half * (1 - i / steps) > stop; i++) {
      const u0 = half * (1 - i / steps), u1 = Math.max(stop, half * (1 - (i + 1) / steps)), y0 = eave + k * (half - u0), y1 = eave + k * (half - u1), b = y0 - 0.34;
      f.quad(PALE, P(0.05, b, q * u0), P(0.05, b, q * u1), P(0.05, y1, q * u1), P(0.05, y0, q * u0), N); f.quad(PALE, P(0, b, q * u0), P(0, b, q * u1), P(0.05, b, q * u1), P(0.05, b, q * u0), [0, -1, 0]);
    }
    const A = (d, h) => P(d, eave - 0.2 * k + h, q * (half + 0.2)), B = (d, h) => P(d, top - k * stop + h, q * stop), side = z ? [q, 1 / k, 0] : [0, 1 / k, q];
    f.quad(COPPER, A(0.13, 0.36), A(-0.4, 0.36), B(-0.4, 0.36), B(0.13, 0.36), side); f.quad(COPPER, A(0.13, 0.04), A(0.13, 0.36), B(0.13, 0.36), B(0.13, 0.04), N);
    f.quad(COPPER, A(-0.4, 0), A(-0.4, 0.36), B(-0.4, 0.36), B(-0.4, 0), N.map((v) => -v)); f.quad(DRESS, A(0.13, 0.04), A(0, 0.04), B(0, 0.04), B(0.13, 0.04), side.map((v) => -v));
    f.quad(COPPER, A(0.13, 0.36), A(-0.4, 0.36), A(-0.4, -0.05), A(0.13, -0.05), z ? [q, 0, 0] : [0, 0, q]);
  }
}

/** Slate on both slopes, a gutter under each and a copper ridge. */
function roof(p, f, l0, l1, mid, half, eave, k, z = false) {
  const over = 0.3, P = (l, y, u) => (z ? [mid + u, y, l] : [l, y, mid + u]), top = eave + k * half + 0.16, low = eave - over * k + 0.16;
  for (const q of [-1, 1]) {
    const u = q * (half + over), n = z ? [q, 1 / k, 0] : [0, 1 / k, q], out = z ? [q, 0, 0] : [0, 0, q];
    f.quad(SLATE, P(l0, low, u), P(l1, low, u), P(l1, top, 0), P(l0, top, 0), n); f.quad(IRON, P(l0, low - 0.14, u), P(l1, low - 0.14, u), P(l1, low, u), P(l0, low, u), out);
    f.quad(DRESS, P(l0, low - 0.14, u), P(l1, low - 0.14, u), P(l1, low - 0.14, q * half), P(l0, low - 0.14, q * half), [0, -1, 0]);
    p.limb(P(l0, low - 0.02, u + q * 0.07), P(l1, low - 0.02, u + q * 0.07), 0.07, 0.07, IRON, 5);
    f.quad(COPPER, P(l0, top - 0.2 * k + 0.05, q * 0.2), P(l1, top - 0.2 * k + 0.05, q * 0.2), P(l1, top + 0.06, 0), P(l0, top + 0.06, 0), n);
  }
}

/** Pointed window in a splay of yellow brick, with a mullion and red tracery. */
const lancet = (f, x, z, nx, nz, y, w, h, o = {}) => f.window(x, z, nx, nz, y, w, h, { point: true, frame: PALE, fw: 0.34, out: 0.05, depth: 0.3, bar: TRACERY, bars: [1, 0], thick: 0.045, lit: 0.5, ...o });

function rose(f, x, y, z, s) {
  const N = [s, 0, 0], P = (r, a, d) => [x + s * d, y + Math.sin(a) * r, z + Math.cos(a) * r], n = 24, A = (i) => (i * 2 * Math.PI) / n;
  for (let i = 0; i < n; i++) {
    const a = A(i), b = A(i + 1);
    f.quad(PALE, P(1.45, a, 0.06), P(1.45, b, 0.06), P(1.28, b, 0.06), P(1.28, a, 0.06), N); f.quad(PALE, P(1.28, a, 0.06), P(1.28, b, 0.06), P(1.08, b, 0.02), P(1.08, a, 0.02), N);
    f.tri(glass, P(0, 0, 0.02), P(1.08, a, 0.02), P(1.08, b, 0.02), N); f.quad(TRACERY, P(1.1, a, 0.05), P(1.1, b, 0.05), P(1.0, b, 0.05), P(1.0, a, 0.05), N);
  }
  const bar = (r0, a0, r1, a1, w = 0.035) => {
    const [, y0, z0] = P(r0, a0, 0), [, y1, z1] = P(r1, a1, 0), l = Math.hypot(y1 - y0, z1 - z0) || 1, u = (-(z1 - z0) / l) * w, v = ((y1 - y0) / l) * w, X = x + s * 0.05;
    f.quad(TRACERY, [X, y0 + u, z0 + v], [X, y0 - u, z0 - v], [X, y1 - u, z1 - v], [X, y1 + u, z1 + v], N);
  };
  for (let i = 0; i < 6; i++) { // six petals round the middle, a trefoil between their tips
    const a = Math.PI / 6 + (i * Math.PI) / 3, h = Math.PI / 6;
    bar(0.08, a, 0.95, a); bar(0.1, a + h, 0.45, a + h * 0.45); bar(0.45, a + h * 0.45, 0.72, a + h * 0.5); bar(0.72, a + h * 0.5, 0.86, a + h); bar(0.1, a + h, 0.45, a + h * 1.55); bar(0.45, a + h * 1.55, 0.72, a + h * 1.5); bar(0.72, a + h * 1.5, 0.86, a + h);
    bar(0.72, a + h * 0.5, 0.98, a + h * 0.3); bar(0.72, a + h * 1.5, 0.98, a + h * 1.7);
  }
}
const glass = paint('#3d4649', 'paneLit');

/** Bell turret on the west gable: a shaft with a small arcade, an open belfry, a hollow-sided copper cap with an iron crest. */
function turret(p, f, x, z) {
  const y = (v) => EAVE + v, sq = (h) => rect(x - h, x + h, z - h, z + h), corners = (h, w, y0, y1) => { for (const a of [-1, 1]) for (const b of [-1, 1]) f.walls(rect(...[x + a * h, x + a * (h - w)].sort((m, n) => m - n), ...[z + b * h, z + b * (h - w)].sort((m, n) => m - n)), y0, y1, PALE); };
  f.walls(sq(1.13), y(4.4), y(7.3), RED); corners(1.25, 0.42, y(4.6), y(7.3));
  for (const e of edges(sq(1.13))) {
    f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, 1.66, y(6.95), y(7.3), 0.1, RED);
    for (let i = 0; i < 4; i++) { // the arcade: round heads between hanging corbels
      const u = -0.6 + i * 0.4, Q = (q, v, d) => [(e.a[0] + e.b[0]) / 2 + e.n[1] * q + e.n[0] * d, y(v), (e.a[1] + e.b[1]) / 2 - e.n[0] * q + e.n[1] * d], N = [e.n[0], 0, e.n[1]];
      for (let j = 0; j < 6; j++) { const a = (j * Math.PI) / 6, b = ((j + 1) * Math.PI) / 6; f.quad(PALE, Q(u + Math.cos(a) * 0.14, 6.7 + Math.sin(a) * 0.14, 0.1), Q(u + Math.cos(b) * 0.14, 6.7 + Math.sin(b) * 0.14, 0.1), Q(u + Math.cos(b) * 0.2, 6.97, 0.1), Q(u + Math.cos(a) * 0.2, 6.97, 0.1), N); }
      f.quad(ROCK[1], Q(u - 0.14, 6.35, 0.01), Q(u + 0.14, 6.35, 0.01), Q(u + 0.14, 6.84, 0.01), Q(u - 0.14, 6.84, 0.01), N);
      if (i) for (const [w, v0, v1, d] of [[0.13, 6.42, 6.72, 0.1], [0.09, 6.24, 6.42, 0.07]]) f.block((e.a[0] + e.b[0]) / 2 + e.n[1] * (u - 0.2), (e.a[1] + e.b[1]) / 2 - e.n[0] * (u - 0.2), ...e.n, w, y(v0), y(v1), d, PALE);
    }
  }
  f.band(sq(1.25), y(7.3), y(7.42), 0.08, IRON); f.slope(sq(1.33), sq(1.17), y(7.42), y(7.6), TRACERY); f.quad(IRON, ...sq(1.17).map(([a, b]) => [a, y(7.6), b]), [0, 1, 0]);
  corners(1.17, 0.4, y(7.6), y(10.3));
  for (const e of edges(sq(1.1))) {
    const c = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], N = [e.n[0], 0, e.n[1]], I = N.map((v) => -v), w = 0.52, r = 2 * w, spring = 8.75;
    const Q = (u, v, d) => [c[0] + e.n[1] * u + e.n[0] * d, y(v), c[1] - e.n[0] * u + e.n[1] * d];
    const arch = []; for (let i = 0; i <= 5; i++) { const a = (i / 5) * (Math.PI / 3); arch.push([-w + r * Math.cos(a), spring + r * Math.sin(a)]); } for (let i = 4; i >= 0; i--) arch.push([-arch[i][0], arch[i][1]]);
    for (const [d, n] of [[0, N], [-0.24, I]]) {
      for (const s of [-1, 1]) f.quad(RED, Q(s * w, 7.6, d), Q(s * 0.8, 7.6, d), Q(s * 0.8, spring, d), Q(s * w, spring, d), n);
      arch.forEach((a, i) => { const b = arch[i + 1]; if (b) f.quad(RED, Q(...a, d), Q(...b, d), Q(b[0] * 1.54, 10.3, d), Q(a[0] * 1.54, 10.3, d), n); });
      for (const s of [-1, 1]) f.tri(RED, Q(s * w, spring, d), Q(s * 0.8, spring, d), Q(s * 0.8, 10.3, d), n);
    }
    f.quad(DRESS, Q(-w, 7.75, 0.06), Q(w, 7.75, 0.06), Q(w, 7.8, -0.24), Q(-w, 7.8, -0.24), [0, 1, 0]); f.quad(DRESS, Q(-w, 7.6, 0.06), Q(w, 7.6, 0.06), Q(w, 7.75, 0.06), Q(-w, 7.75, 0.06), N);
    for (const s of [-1, 1]) f.quad(RED, Q(s * w, 7.6, 0), Q(s * w, 7.6, -0.24), Q(s * w, spring, -0.24), Q(s * w, spring, 0), [-s * e.n[1], 0, s * e.n[0]]);
    arch.forEach((a, i) => { const b = arch[i + 1]; if (b) { f.quad(RED, Q(...a, 0), Q(...b, 0), Q(...b, -0.24), Q(...a, -0.24), [0, -1, 0]); p.limb(Q(a[0] * 0.94, a[1], -0.06), Q(b[0] * 0.94, b[1], -0.06), 0.05, 0.05, TRACERY, 4); } });
    for (const u of [-w + 0.04, 0, w - 0.04]) p.limb(Q(u, 7.75, -0.06), Q(u, spring + 0.1, -0.06), 0.045, 0.045, TRACERY, 4);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = (k) => Q(s * (0.27 - Math.cos((k * Math.PI) / 6) * 0.27), spring + 0.1 + Math.sin((k * Math.PI) / 6) * 0.42, -0.06), h = (k) => Q(s * (0.27 + Math.cos((k * Math.PI) / 6) * 0.22), spring + 0.1 + Math.sin((k * Math.PI) / 6) * 0.42, -0.06); p.limb(g(i), g(i + 1), 0.04, 0.04, TRACERY, 4); p.limb(h(i), h(i + 1), 0.04, 0.04, TRACERY, 4); }
    for (let i = 0; i < 5; i++) f.block(...[-0.56, -0.28, 0, 0.28, 0.56].slice(i, i + 1).flatMap((u) => [c[0] + e.n[1] * u, c[1] - e.n[0] * u]), ...e.n, 0.14, y(9.95), y(10.12), 0.07, PALE);
    f.block(...c, ...e.n, 1.5, y(10.12), y(10.3), 0.07, PALE);
  }
  f.walls(sq(0.34), y(8.35), y(8.5), BELL); f.slope(sq(0.36), sq(0.17), y(8.5), y(9.1), BELL); p.limb([x, y(9.1), z], [x, y(9.6), z], 0.05, 0.05, IRON, 5); p.limb([x, y(9.55), z - 1], [x, y(9.55), z + 1], 0.07, 0.07, TAR, 5);
  f.band(sq(1.17), y(10.3), y(10.42), 0.13, IRON); f.quad(IRON, ...sq(1.17).map(([a, b]) => [a, y(10.28), b]), [0, -1, 0]);
  const cap = [[1.34, 10.42], [1.06, 10.62], [0.84, 10.95], [0.67, 11.4], [0.55, 11.95], [0.47, 12.75]];
  cap.slice(1).forEach(([h, v], i) => f.slope(sq(cap[i][0]), sq(h), y(cap[i][1]), y(v), COPPER)); f.quad(COPPER, ...sq(0.47).map(([a, b]) => [a, y(12.75), b]), [0, 1, 0]);
  for (const [s, u, w] of [[-1, -0.16, 0.1], [-1, 0.2, 0.13], [1, 0.05, 0.12]]) for (const e of [[1, 0], [0, 1]]) cap.slice(2).forEach(([h, v], i) => { // rust from the crest has run down the copper
    const [g, b] = cap[i + 1], Q = (d, q, t) => (e[0] ? [x + s * (d + 0.012), y(t), z + q] : [x + q, y(t), z + s * (d + 0.012)]), t = [0.2, 0.7, 1, 0.9][i] * w, r = [0.7, 1, 0.9, 0.6][i] * w;
    f.quad(RUST, Q(g, u - t, b), Q(g, u + t, b), Q(h, u + r, v), Q(h, u - r, v), [e[0] * s, 0.3, e[1] * s]);
  });
  const t = y(12.75), L = (a, b, r = 0.028) => p.limb(a, b, r, r, IRON, 4);
  sq(0.47).forEach(([a, b], i, all) => {
    const [c, d] = all[(i + 1) % 4], at = (q, h) => [a + (c - a) * q, t + h, b + (d - b) * q]; L(at(0, 0.08), at(1, 0.08)); L(at(0, 0.3), at(1, 0.3), 0.018); for (let k = 0; k < 4; k++) L(at(k / 4, 0), at(k / 4, k ? 0.38 : 0.62), 0.02);
    const m = (q, h) => [x + (a - x) * q, t + h, z + (b - z) * q]; L(m(1, 0.6), m(0.72, 0.95)); L(m(0.72, 0.95), m(0.2, 1.25)); L(m(0.2, 1.25), m(0, 1.55));
  });
  L([x, t + 1.4, z], [x, t + 2.9, z], 0.035); L([x, t + 2.35, z - 0.5], [x, t + 2.35, z + 0.5]); for (let i = 0; i < 10; i++) { const q = (k) => [x, t + 2.35 + Math.sin((k * Math.PI) / 5) * 0.28, z + Math.cos((k * Math.PI) / 5) * 0.28]; L(q(i), q(i + 1), 0.024); }
}

/** Cast-iron lamp post with a tapering lantern. */
function lamp(p, f, x, y, z) {
  p.limb([x, y - 0.4, z], [x, y + 0.75, z], 0.12, 0.1, IRON, 6); p.limb([x, y + 0.75, z], [x, y + 2.75, z], 0.055, 0.04, IRON, 6); p.box(0.3, 0.12, 0.3, IRON, x, y + 0.06, z); p.limb([x - 0.26, y + 2.4, z], [x + 0.26, y + 2.4, z], 0.02, 0.02, IRON, 4);
  const sq = (h) => rect(x - h, x + h, z - h, z + h); f.slope(sq(0.12), sq(0.2), y + 2.78, y + 3.22, LAMP); f.band(sq(0.2), y + 3.2, y + 3.25, 0.04, IRON); f.slope(sq(0.25), sq(0.07), y + 3.25, y + 3.42, IRON); p.box(0.1, 0.14, 0.1, IRON, x, y + 3.47, z);
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.limb([x + a * 0.12, y + 2.76, z + b * 0.12], [x + a * 0.2, y + 3.22, z + b * 0.2], 0.018, 0.018, IRON, 4);
}

/** Free-standing bell tower, 1977: four tarred legs leaning inwards, a boarded box and a shingled hood. */
function belltower(p, f, x, z, y) {
  const at = (a, b, h, v) => [x + a * h, y + v, z + b * h], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], sq = (h) => rect(x - h, x + h, z - h, z + h), r = (v) => 1.2 - (0.42 * v) / 2.9;
  C.forEach(([a, b], i) => {
    const [c, d] = C[(i + 1) % 4]; p.limb(at(a, b, 1.3, -0.7), at(a, b, 0.78, 2.9), 0.12, 0.1, TAR, 5); p.box(0.34, 0.5, 0.34, ROCK[0], ...at(a, b, 1.22, -0.12));
    p.limb(at(a, b, r(1.5), 1.5), at(c, d, r(1.5), 1.5), 0.07, 0.07, TAR, 4); p.limb(at(a, b, r(0.9), 0.9), at((a + c) / 2, (b + d) / 2, r(1.5), 1.5), 0.06, 0.06, TAR, 4); p.limb(at(c, d, r(0.9), 0.9), at((a + c) / 2, (b + d) / 2, r(1.5), 1.5), 0.06, 0.06, TAR, 4);
    p.limb(at(a, b, 1.0, 2.2), at(a, b, 1.4, 3.35), 0.06, 0.06, TAR, 4);
  });
  f.band(sq(0.9), 2.15 + y, 2.6 + y, 0.12, TAR); f.quad(TAR, ...sq(1).map(([a, b]) => [a, y + 2.2, b]), [0, 1, 0]); f.quad(TAR, ...sq(1).map(([a, b]) => [a, y + 2.16, b]), [0, -1, 0]);
  f.walls(sq(0.3), y + 2.62, y + 2.72, BELL); f.slope(sq(0.32), sq(0.16), y + 2.72, y + 3.2, BELL);
  f.quad(TAR, ...sq(1.5).map(([a, b]) => [a, y + 3.3, b]), [0, -1, 0]); f.walls(sq(1.5), y + 3.3, y + 3.42, TAR);
  f.slope(sq(1.62), sq(1.02), y + 3.36, y + 4.1, SHINGLE); f.slope(sq(1.02), sq(0.08), y + 4.1, y + 5.85, SHINGLE); p.limb([x, y + 5.7, z], [x, y + 6.5, z], 0.035, 0.02, IRON, 5); p.limb([x - 0.2, y + 6.25, z], [x + 0.2, y + 6.25, z], 0.02, 0.02, IRON, 4);
}

/** Ivy on a wall between `t0` and `t1`: thick at the foot, thinning out towards a ragged top. */
function ivy(f, e, t0, t1, ground, top, seed) {
  const [nx, nz] = e.n, w = t1 - t0, n = Math.round(w * 34);
  for (let i = 0; i < n; i++) {
    const r = (k) => hash01(seed * 9173 + i * 31 + k * 7), t = r(1) * w, x = e.a[0] + ((e.b[0] - e.a[0]) * (t0 + t)) / e.len, z = e.a[1] + ((e.b[1] - e.a[1]) * (t0 + t)) / e.len, g = ground(x + nx, z + nz);
    const high = (top - g) * Math.sin((Math.PI * t) / w) ** 0.5 * (0.72 + 0.28 * Math.sin(t * 1.9 + seed) * Math.sin(t * 0.8 + 2 * seed)), y = g + high * r(2) ** 1.2, s = 0.17 + 0.13 * r(3), d = 0.06 + 0.24 * r(4) * (1 - (y - g) / (high + 0.5)), a = r(5) * 6.28;
    const P = (k, o) => { const u = Math.cos(a + k) * s, v = Math.sin(a + k) * s; return [x + nz * u + nx * (d + o), y + v, z - nx * u + nz * (d + o)]; };
    f.quad(LEAF[Math.floor(r(6) * 3)], P(0, 0.08 * r(7)), P(1.4, 0.1), P(3.1, 0.02), P(4.7, 0.09 * r(8)), [nx, 0.2, nz]);
  }
}

/** Iron railing along a line of [x, y, z] points: posts, a hand rail and a knee rail. */
function railing(p, line, h = 0.95) {
  line.slice(1).forEach((b, i) => {
    const a = line[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.7)), at = (k, v) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + v, a[2] + (b[2] - a[2]) * k];
    for (const v of [h, h / 2]) p.limb(at(0, v), at(1, v), 0.025, 0.025, IRON, 4); for (let k = 0; k <= n; k++) p.limb(at(k / n, 0), at(k / n, h), 0.025, 0.025, IRON, 4);
  });
}

function chapel(p, f, drop, ground) {
  // The rock: a walled top, and on the south a slope of bare rock and turf with the stair in it.
  const [north, east, south, west] = edges(TOP); f.walls(TOP, -drop - 0.5, F, WALL); f.quad(GRAVEL, ...rect(-16.4, 15.8, 5.2, 13).map(([a, b]) => [a, F, b]), [0, 1, 0]); f.quad(TURF[0], ...rect(-16.4, 15.8, -7.4, 5.2).map(([a, b]) => [a, F, b]), [0, 1, 0]);
  for (const [e, t0, t1, seed] of [[north, 3, 13, 1], [north, 17, 29, 2], [west, 0.5, 9, 3], [west, 11.5, 19, 4], [east, 4, 15, 5]]) ivy(f, e, t0, t1, ground, F + 0.1, seed);
  for (const e of [north, east, west]) { f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len + 0.3, F - 0.1, F + 0.12, 0.15, PARAPET); f.back((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, F, F + 0.12, PARAPET); }
  for (const [a, b] of [[-16.4, STAIR - HALF], [STAIR + HALF, 15.8]]) { const m = (a + b) / 2; f.block(m, 12.7, 0, 1, b - a, F - 0.4, F + 0.36, 0.4, PARAPET); f.back(m, 12.7, 0, 1, b - a, F, F + 0.36, PARAPET); railing(p, [[a + 0.1, F + 0.36, 12.9], [b - 0.1, F + 0.36, 12.9]], 0.8); }
  railing(p, [[-16.3, F + 0.12, 12.8], [-16.3, F + 0.12, -7.3], [15.7, F + 0.12, -7.3], [15.7, F + 0.12, 12.8]]);
  const run = (a) => (a < 3.4 ? 6.4 : a > 6 ? 3.4 : 6.4 - ((a - 3.4) * 3) / 2.6), side = (a) => Math.max(0, Math.min(1, (a + 19.4) / 4, (18.6 - a) / 3.4));
  const wave = (a, c) => Math.sin(a * 0.9 + 1.3 * Math.sin(c * 0.55)) * Math.sin(c * 0.95 - a * 0.35 + 0.8), fine = (a, c) => Math.sin(a * 2.7 + c * 1.1) * Math.sin(c * 2.3 - a * 1.4);
  const height = (a, c) => {
    const g = ground(a, c), s = Math.max(0, Math.min(1, 1 - (c - 13) / run(a))) * side(a), wild = a > 3.4 || a < -9 ? 1 : 0.5;
    return s <= 0 ? g - 0.4 : g + (F - 0.2 - g) * s + 4 * s * (1 - s) * wild * (0.42 * wave(a, c) + 0.1 * fine(a, c));
  };
  const rocky = (a, c) => wave(a, c) + 0.45 * fine(a, c) + (a > 3 ? 0.55 : a < -10.5 ? 0.4 : -0.35) - (c > 18 ? 0.5 : 0) > 0.12;
  const cut = [STAIR - HALF - 0.06, STAIR + HALF + 0.06], as = [], STEP = 0.55; for (let a = cut[0]; a > -20; a -= STEP) as.unshift(a); for (let a = cut[1]; a < 19.4; a += STEP) as.push(a);
  for (let i = 0; i + 1 < as.length; i++) for (let j = 0; j < 13; j++) {
    const a = as[i], b = as[i + 1], c = 13 + j * STEP, d = c + STEP; if (a === cut[0]) continue;
    const y = [height(a, c), height(b, c), height(b, d), height(a, d)], q = [[a, y[0], c], [b, y[1], c], [b, y[2], d], [a, y[3], d]];
    if (y.every((v, n) => v < ground(q[n][0], q[n][2]) - 0.3)) continue;
    for (const [m, n, o] of [[0, 1, 2], [0, 2, 3]]) { const u = (q[m][0] + q[n][0] + q[o][0]) / 3, v = (q[m][2] + q[n][2] + q[o][2]) / 3; f.tri((rocky(u, v) ? ROCK : TURF)[Math.floor(1.5 + 1.4 * Math.sin(u * 0.8 + v * 1.7))], q[m], q[n], q[o], [0, 1, 0]); }
    if (b === cut[0] || a === cut[1]) { const [m, n] = b === cut[0] ? [1, 2] : [0, 3], low = (v) => [v[0], ground(v[0], v[2]) - 0.5, v[2]]; f.quad(PARAPET, low(q[m]), low(q[n]), q[n], q[m], [b === cut[0] ? 1 : -1, 0, 0]); }
    if (!j && (a < -16.4 || b > 15.8)) f.quad(ROCK[1], q[0], q[1], [b, ground(b, c) - 0.5, c], [a, ground(a, c) - 0.5, c], [0, 0, -1]);
  }
  p.steps(STAIR, 13, 0, 1, 2 * HALF, F, 0.4); p.bare([-19, 12], [19, 12], [19, 20], [-19, 20]);

  // The chapel.
  const [x0, x1, m, h] = NAVE, [c0, c1, cm, ch] = CHOIR, [z0, z1, pm, ph] = PORCH, N = m - h, S = m + h;
  const sides = (l0, l1, mid, half, eave) => { for (const s of [-1, 1]) f.quad(RED, [l0, F, mid + s * half], [l1, F, mid + s * half], [l1, eave, mid + s * half], [l0, eave, mid + s * half], [0, 0, s]); };
  sides(x0, x1, m, h, EAVE); sides(c0, c1, cm, ch, EAVE); for (const s of [-1, 1]) f.quad(RED, [pm + s * ph, F, S], [pm + s * ph, F, z1], [pm + s * ph, F + 2.7, z1], [pm + s * ph, F + 2.7, S], [s, 0, 0]);
  roof(p, f, x0, x1, m, h, EAVE, K); roof(p, f, c0, c1, cm, ch, EAVE, K); roof(p, f, z0, z1, pm, ph, F + 2.7, 1.42, true);
  gable(f, x0, -1, m, h, EAVE, K, { stop: 1.25 }); gable(f, x1, 1, m, h, EAVE, K, { foot: EAVE - 0.5 }); gable(f, c1, 1, cm, ch, EAVE, K, { steps: 7 }); gable(f, z1, 1, pm, ph, F + 2.7, 1.42, { z: true, steps: 6 });
  f.quad(RED, [x1, F, N], [x1, F, S], [x1, EAVE, S], [x1, EAVE, N], [1, 0, 0]);
  for (const r of [rect(x0, x1, N, S), rect(c0, c1, cm - ch, cm + ch)]) f.band(r, F, F + 0.45, 0.1, CAPS);
  for (const u of [-1.7, 0, 1.7]) lancet(f, x0, m + u, -1, 0, F + 1.1, 1, 3.55);
  rose(f, x0, EAVE + 2.6, m, -1); turret(p, f, x0 + 1.07, m);
  for (const u of [-1.3, 0, 1.3]) lancet(f, c1, cm + u, 1, 0, F + 1.5, 0.72, u ? 2.9 : 3.3, { fw: 0.28, bars: [0, 0] });
  for (const x of [-7.6, 2.5, 6.3]) lancet(f, x, S, 0, 1, F + 1, 0.8, 2.65); for (const x of [-12, -7.6, -3.2, 1.2, 5.6]) lancet(f, x, N, 0, -1, F + 1, 0.8, 2.65);
  for (const s of [-1, 1]) lancet(f, 11.7, cm + s * ch, 0, s, F + 1, 1.2, 2.75);
  lancet(f, pm, z1, 0, 1, F + 0.12, 1.75, 3.1, { door: true, glass: DOOR, bar: DOOR, fw: 0.5, bars: [1, 1], lit: 0 }); f.block(pm, z1, 0, 1, 2.9, F, F + 0.14, 0.7, CAPS);
  for (const s of [-1, 1]) { // buttresses with stone caps at the corners
    buttress(f, x0 + 0.42, m + s * h, 0, s, 0.84, F, [[EAVE - 1.7, 0.62]], PALE, CAPS, 0.62); buttress(f, x1 - 0.42, m + s * h, 0, s, 0.84, F, [[EAVE - 1.7, 0.55]], PALE, CAPS, 0.62);
    buttress(f, c1 - 0.4, cm + s * ch, 0, s, 0.8, F, [[EAVE - 1.7, 0.5]], PALE, CAPS, 0.62); buttress(f, pm + s * (ph - 0.3), z1, 0, 1, 0.6, F, [[F + 1.15, 0.42]], CAPS, CAPS, 1);
    f.block(x0, m + s * (h - 0.3), -1, 0, 0.6, F + 0.45, EAVE - 0.34, 0.05, PALE); f.block(x1 - 0.5, m + s * h, 0, s, 0.3, F, EAVE - 0.3, 0.09, PALE);
  }
  f.chimney(-10.6, N + 0.55, EAVE - 0.2, EAVE + 2.5, 0.75, 0.75, PALE);
  const spike = (x, y, z, along, k) => { p.limb([x, y - 0.2, z], [x, y + 1.5 * k, z], 0.045, 0.045, RUST, 5); p.limb([x - along[0] * 0.38 * k, y + 1.05 * k, z - along[1] * 0.38 * k], [x + along[0] * 0.38 * k, y + 1.05 * k, z + along[1] * 0.38 * k], 0.04, 0.04, RUST, 5); };
  spike(pm, F + 2.7 + 1.42 * ph + 0.3, z1 - 0.1, [1, 0], 1); spike(c1 - 0.1, EAVE + K * ch + 0.3, cm, [0, 1], 1.1);

  // Round the forecourt.
  lamp(p, f, STAIR + 1.75, F, 12.1); lamp(p, f, STAIR - 1.75, F, 12.1); const l1 = height(STAIR - 1.9, 16.6), l2 = height(STAIR + 2.1, 18.6); lamp(p, f, STAIR - 1.9, l1, 16.6); lamp(p, f, STAIR + 2.1, l2, 18.6);
  belltower(p, f, -6.4, 16.2, height(-6.4, 16.2) + 0.1);
  const L = rect(8.6, 11.2, 13.05, 15.7), foot = ground(9.9, 15.7), lift = F + 2.9; // the lift shaft, its door at the foot of the rock
  f.walls(L, foot - 0.8, lift, SHAFT); f.band(L, lift, lift + 0.14, 0.06, ZINC); f.quad(ZINC, ...L.map(([a, b]) => [a, lift + 0.13, b]), [0, 1, 0]);
  f.block(9.9, 15.7, 0, 1, 1.5, foot - 0.4, foot + 2.35, 0.06, IRON); f.block(9.9, 15.7, 0, 1, 1.1, foot, foot + 2.15, 0.1, DOORS); f.block(9.9, 13.05, 0, -1, 1.1, F, F + 2.15, 0.08, IRON);
}

export default [{ name: 'Sankta Birgittas kapell', at: [-3398, 1788], origin: [-3400.6, 1786.6], heading: 7.05, door: [STAIR, 20.5],
  solids: [TOP, [[-18.2, 13], [STAIR - HALF, 13], [STAIR - HALF, 18.6], [-15, 18.6]], [[STAIR + HALF, 13], [17.6, 13], [15.5, 15.9], [5.5, 15.9], [3.4, 18.6], [STAIR + HALF, 18.6]]], build: chapel }];
