// Gamla Barnhuset, Stampgatan 20: an orphanage of 1857 by A. W. Edelsvärd, lengthened westwards in 1892 in the same style, offices since 1986. Two storeys of yellow brick with round-arched windows, two gabled bays and a frieze of
// small arches under the eaves; behind the ridge a plainer half raised to three storeys. Outline and eaves are the city's base map's, the front is read off photos, the roofs off the city's aerial photo of 2025
// (docs/reference/stampgatan-barnhuset.md). Guesses: the ends, the north side's windows, and the exact heights of the raised half.
// Local frame: x along the street from the western corner, z towards the street, y = 0 at SEA metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, range, UP } from './boards.js';
import { rect } from './facade.js';

const SEA = 3.2, BRICK = paint('#cdb795', 'brick'), PLAIN = paint('#bda98a', 'brick'), HEAD = paint('#dcc7a2', 0), SHADE = paint('#a68b66', 0), PLINTH = paint('#8f8b84', 'granite'), JOINERY = paint('#6a3a2c', 0), OAK = paint('#5b3426', 'wood');
const TILE = paint('#b56c4f', 'tile'), EDGE = paint('#8a4232', 0), SHEET = paint('#a55d5b', 'roofing'), PALE = paint('#b87270', 'roofing'), STEEP = paint('#6d3f41', 'roofing'), GLASS = paint('#4a5a66', 'enamel'), WHITE = paint('#e4e6e4', 0), IRON = paint('#26282a', 0), STONE = paint('#a19b90', 'granite'), FELT = paint('#5c5f61', 'roofing');
const LEN = 58.1, BACK = -14.4, EAVE = 9.6, RIDGE = 13, TOP = -7, VALLEY = -9, OUT = 1.9;
const BAYS = [[11.2, 24.4], [33.9, 47.2]], WINGS = [[0, 11.2, [2.5, 5, 7.4, 9.9]], [24.4, 33.9, [1.3, 3.6, 5.9, 8.2]], [47.2, 58.1, [1.3, 3.8, 6.2, 8.7]]], MIDDLE = [18.3, 39], EXTRA = [[11, 18.5, -18], [36.4, 44.2, -18.2]];
const front = (z) => RIDGE - ((TOP - z) / TOP) * (RIDGE - EAVE), rear = (x, z) => (x > MIDDLE[0] && x < MIDDLE[1] ? 12.6 : 12.1) - ((VALLEY - z) / (VALLEY - BACK)) * 1.2;

/** The frieze: a course of brick that hangs over little round arches, stepping up with the edge `top(t)` above it. */
function frieze(f, P, t0, t1, top) {
  const n = Math.round((t1 - t0) / 0.52), w = (t1 - t0) / n, r = w * 0.34, d = 0.1;
  for (const i of range(n)) {
    const a = t0 + i * w, m = a + w / 2, y = Math.min(top(a), top(a + w)) - 0.5, q = [0, 1, 2, 3, 4].map((k) => { const s = Math.PI * (1 - k / 4); return [m + Math.cos(s) * r, y + Math.sin(s) * r]; }), low = y - 0.22;
    for (const [u, v] of [[a, m - r], [m + r, a + w]]) { f.quad(HEAD, P(u, low, d), P(v, low, d), P(v, top(v), d), P(u, top(u), d), P.n); f.quad(SHADE, P(u, low, 0), P(v, low, 0), P(v, low, d), P(u, low, d), DOWN); }
    for (const k of range(4)) { f.quad(HEAD, P(...q[k], d), P(...q[k + 1], d), P(q[k + 1][0], top(q[k + 1][0]), d), P(q[k][0], top(q[k][0]), d), P.n); f.quad(SHADE, P(...q[k], 0), P(...q[k + 1], 0), P(...q[k + 1], d), P(...q[k], d), DOWN); }
    for (const s of [-1, 1]) f.quad(SHADE, P(m + s * r, low, 0), P(m + s * r, low, d), P(m + s * r, y, d), P(m + s * r, y, 0), P.u.map((k) => -s * k));
    field(f, P, SHADE, m - r, m + r, low, y + r * 0.7, 0.012);
  }
}
/** A roof light on a slope given by three of its corners: from `o` along `u` and up along `v`. */
function light(f, o, u, v, hex) {
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1), N = n.map((c) => c / l), q = (a, b, d) => o.map((c, i) => c + u[i] * a + v[i] * b + N[i] * d), c = [[0, 0], [1, 0], [1, 1], [0, 1]];
  f.quad(hex, ...c.map(([a, b]) => q(a, b, 0.14)), N); f.quad(GLASS, ...c.map(([a, b]) => q(0.14 + a * 0.72, 0.12 + b * 0.76, 0.15)), N);
  c.forEach(([a, b], i) => { const [e, g] = c[(i + 1) % 4], m = [(a + e) / 2 - 0.5, (b + g) / 2 - 0.5]; f.quad(hex, q(a, b, 0), q(e, g, 0), q(e, g, 0.14), q(a, b, 0.14), u.map((k, j) => k * m[0] + v[j] * m[1])); });
}

function build(p, f, drop, ground) {
  railing(p, f, ground);
  const foot = -drop, S = board([0, 0], [1, 0], [0, 1]), arch = (P, t, y, w, h, o) => { const [x, , z] = P(t, 0); f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: HEAD, bar: JOINERY, fw: 0.14, out: 0.05, sill: 0.14, bars: [1, 2], ...o }); };
  const upper = (P, t, w = 1.25, h = 2.5, y = 5) => arch(P, t, y, w, h, { arch: true }), lower = (P, t, w = 1.25, h = 2.2, y = 1.2) => arch(P, t, y, w, h, { arch: 0.22 });
  // The wings.
  for (const [a, b, axes] of WINGS) {
    field(f, S, BRICK, a, b, foot, EAVE); for (const t of axes) { upper(S, a + t); lower(S, a + t); }
    ledge(f, S, HEAD, a, b, 4.35, 4.55, 0.08); frieze(f, S, a, b, () => EAVE - 0.1); ledge(f, S, HEAD, a, b, EAVE - 0.1, EAVE, 0.18); ledge(f, S, PLINTH, a, b, foot, 0.55, 0.06);
  }
  // The bays with their gables.
  for (const [i, [a, b]] of BAYS.entries()) {
    const w = b - a, m = w / 2, P = board([a, OUT], [1, 0], [0, 1]), rake = (t) => RIDGE - (Math.abs(t - m) / m) * (RIDGE - EAVE);
    field(f, P, BRICK, 0, w, foot, EAVE); f.tri(BRICK, P(0, EAVE), P(w, EAVE), P(m, RIDGE), P.n);
    for (const [x, n] of [[a, -1], [b, 1]]) { f.quad(BRICK, [x, foot, 0], [x, foot, OUT], [x, EAVE, OUT], [x, EAVE, 0], [n, 0, 0]); const R = board([x, n < 0 ? 0 : OUT], [0, n < 0 ? 1 : -1], [n, 0]); ledge(f, R, HEAD, 0, OUT, 4.35, 4.55, 0.08); ledge(f, R, PLINTH, 0, OUT, foot, 0.55, 0.06); ledge(f, R, HEAD, 0, OUT, EAVE - 0.4, EAVE - 0.1, 0.1); }
    ledge(f, P, HEAD, 0, w, 4.35, 4.55, 0.08); ledge(f, P, PLINTH, 0, w, foot, 0.55, 0.06);
    [m - 3.4, m, m + 3.4].forEach((t, k) => {
      arch(P, t, 5.05, 1.6, 3.2, { arch: true, fw: 0.22, out: 0.09 });
      if (k === i) f.door(...[0, 2].map((j) => P(t, 0)[j]), 0, 1, 3.45, 1.7, { arch: 0.3, frame: HEAD, glass: OAK, bars: [1, 2], fw: 0.2, out: 0.09, panes: true }); else lower(P, t, 1.8, 2.3, 1.15);
    });
    for (const k of [-1, 0, 1]) arch(P, m + k * 0.85, 9.05, 0.52, k ? 1.45 : 1.9, { arch: true, fw: 0.1, bars: [0, 1] });
    ledge(f, P, HEAD, m - 1.35, m + 1.35, 8.8, 8.93, 0.12);
    frieze(f, P, 0, m, (t) => rake(t) - 0.12); frieze(f, P, m, w, (t) => rake(t) - 0.12);
    // The roof of the bay: two slopes back to the main ridge, over a brown-red edge.
    const c = a + m, half = m + 0.35, y = RIDGE - (half / m) * (RIDGE - EAVE), z = OUT + 0.4;
    for (const s of [-1, 1]) {
      const e = c + s * half;
      f.quad(TILE, [e, y, 0.35], [e, y, z], [c, RIDGE, z], [c, RIDGE, TOP], [s * 0.5, 1, 0]);
      f.quad(EDGE, [e, y - 0.24, z], [c, RIDGE - 0.24, z], [c, RIDGE, z], [e, y, z], [0, 0, 1]); f.quad(EDGE, [e, y - 0.24, z], [c, RIDGE - 0.24, z], [c, RIDGE - 0.24, OUT], [e, y - 0.24, OUT], DOWN);
      f.quad(EDGE, [e, y - 0.16, 0.35], [e, y - 0.16, z], [e, y, z], [e, y, 0.35], [s, 0, 0]); f.quad(HEAD, [e, y - 0.16, 0], [e, y - 0.16, z], [c + s * m, y - 0.16, z], [c + s * m, y - 0.16, 0], DOWN);
    }
    for (const u of [0.3, -2.1]) light(f, [c + 1.5, RIDGE - (1.5 / m) * (RIDGE - EAVE), u], [0, 0, -0.8], [0.95, (-0.95 / m) * (RIDGE - EAVE), 0], GLASS);
  }
  // The front slope between the valleys, the ridge, and the steep strip behind it down to the valley.
  const h = (BAYS[0][1] - BAYS[0][0]) / 2 + 0.35, [c1, c2] = BAYS.map(([a, b]) => (a + b) / 2), low = front(0.35);
  for (const [e0, e1, r0, r1] of [[-0.2, c1 - h, -0.2, c1], [c1 + h, c2 - h, c1, c2], [c2 + h, LEN + 0.2, c2, LEN + 0.2]]) {
    f.quad(TILE, [e0, low, 0.35], [e1, low, 0.35], [r1, RIDGE, TOP], [r0, RIDGE, TOP], [0, 1, 0.4]);
    f.quad(EDGE, [e0, low - 0.16, 0.35], [e1, low - 0.16, 0.35], [e1, low, 0.35], [e0, low, 0.35], [0, 0, 1]); f.quad(HEAD, [e0, low - 0.16, 0], [e1, low - 0.16, 0], [e1, low - 0.16, 0.35], [e0, low - 0.16, 0.35], DOWN);
  }
  f.quad(STEEP, [-0.2, RIDGE, TOP], [LEN + 0.2, RIDGE, TOP], [LEN + 0.2, 11, VALLEY], [-0.2, 11, VALLEY], [0, 1, -1]);
  p.limb([-0.2, RIDGE, TOP], [LEN + 0.2, RIDGE, TOP], 0.1, 0.1, EDGE, 6);
  const slope = (RIDGE - EAVE) / -TOP, UPHILL = [0, slope * 0.95, -0.95];
  for (const x of [2.4, 6.4, 8.4, 26.2, 28.4, 30.6, 32.4, 50.6, 53, 55.4]) light(f, [x, front(-1.1), -1.1], [0.7, 0, 0], UPHILL, WHITE);
  for (const x of [8, 11, 15, 19, 22, 26, 29, 32, 36, 41, 48, 51]) light(f, [x, 11.4, VALLEY + 0.4], [0.9, 0, 0], [0, 1, 1], STEEP);
  p.limb([21.6, 10.6, -4], [21.6, 12.9, -4], 0.12, 0.12, IRON, 6);
  // The raised half: a low wall over the valley, red sheet that falls to the north, its middle a little higher.
  const N = board([LEN, BACK], [-1, 0], [0, -1]);
  for (const [a, b, hex] of [[-0.2, MIDDLE[0], SHEET], [...MIDDLE, PALE], [MIDDLE[1], LEN + 0.2, SHEET]]) {
    const m = (a + b) / 2, y0 = rear(m, VALLEY), z1 = BACK - 0.35, y1 = rear(m, z1);
    f.quad(PLAIN, [a, 11, VALLEY], [b, 11, VALLEY], [b, y0, VALLEY], [a, y0, VALLEY], [0, 0, 1]); f.quad(hex, [a, y0, VALLEY + 0.1], [b, y0, VALLEY + 0.1], [b, y1, z1], [a, y1, z1], [0, 1, 0]);
    f.quad(EDGE, [a, y1 - 0.2, z1], [b, y1 - 0.2, z1], [b, y1, z1], [a, y1, z1], [0, 0, -1]); f.quad(HEAD, [a, y1 - 0.2, z1], [b, y1 - 0.2, z1], [b, y1 - 0.2, BACK], [a, y1 - 0.2, BACK], DOWN);
    const x0 = Math.max(0, a), x1 = Math.min(LEN, b); f.quad(PLAIN, [x0, foot, BACK], [x1, foot, BACK], [x1, rear(m, BACK), BACK], [x0, rear(m, BACK), BACK], [0, 0, -1]);
    for (let x = x0 + 1.2; x < x1 - 1.5; x += 1.7) field(f, board([x, VALLEY], [1, 0], [0, 1]), GLASS, 0, 1, 11.25, y0 - 0.2, 0.03);
  }
  for (const [x, n] of [[MIDDLE[0], -1], [MIDDLE[1], 1]]) { const y = (z, d) => rear(28, z) - d; f.quad(PALE, [x, y(VALLEY, 0.55), VALLEY + 0.1], [x, y(BACK - 0.35, 0.55), BACK - 0.35], [x, y(BACK - 0.35, 0), BACK - 0.35], [x, y(VALLEY, 0), VALLEY + 0.1], [n, 0, 0]); }
  for (const x of [2.2, 4.9, 7.5, 10.2, 45.7, 48.3, 50.9, 53.5, 55.7]) { // dormers with a flatter roof
    const [z0, z1, y0, y1, w] = [-9.9, -13.4, 11.98, 11.75, 1.75], y = rear(0, z1) - 0.02, Q = board([x + w, z1], [-1, 0], [0, -1]);
    f.quad(PALE, [x, y0, z0], [x + w, y0, z0], [x + w, y1, z1 - 0.15], [x, y1, z1 - 0.15], UP); field(f, Q, PALE, 0, w, y, y1); field(f, Q, GLASS, 0.2, w - 0.2, y + 0.12, y1 - 0.1, 0.02);
    for (const [u, n] of [[x, -1], [x + w, 1]]) f.tri(PALE, [u, y0 - 0.05, z0], [u, y, z1], [u, y1, z1], [n, 0, 0]);
  }
  for (const x of [15, 42.2]) light(f, [x, rear(0, -11.2), -11.2], [1.2, 0, 0], [0, 0.33, 1.5], GLASS);
  for (let k = 0; k < 22; k++) for (const y of [1.3, 4.6, 7.9]) { const t = 1.75 + k * 2.6, x = LEN - t; if (y < 3 && EXTRA.some(([a, b]) => x > a - 0.8 && x < b + 0.8)) continue; arch(N, t, y, 0.95, 1.35, { frame: SHADE, fw: 0.08, out: 0.03, bars: [1, 0] }); }
  ledge(f, N, PLINTH, 0, LEN, foot, 0.45, 0.05);
  // The ends.
  for (const [x, n] of [[0, -1], [LEN, 1]]) {
    const P = board([x, n < 0 ? BACK : 0], [0, n < 0 ? 1 : -1], [n, 0]), T = (z) => (n < 0 ? z - BACK : -z), side = (z0, z1, y0, y1, hex) => f.quad(hex, [x, foot, z0], [x, foot, z1], [x, y1, z1], [x, y0, z0], [n, 0, 0]);
    side(0, TOP, EAVE, RIDGE, BRICK); side(TOP, VALLEY, RIDGE, 11, BRICK); side(VALLEY, BACK, rear(0, VALLEY), rear(0, BACK), PLAIN);
    for (const z of [-2.2, -5]) { upper(P, T(z)); lower(P, T(z)); } for (const y of [1.3, 4.6, 7.9]) arch(P, T(-11.8), y, 0.95, 1.35, { frame: SHADE, fw: 0.08, out: 0.03, bars: [1, 0] });
    ledge(f, P, HEAD, ...[T(0), T(-9)].sort((a, b) => a - b), 4.35, 4.55, 0.08); ledge(f, P, PLINTH, 0, -BACK, foot, 0.55, 0.06);
    const X = x + n * 0.2, z1 = BACK - 0.35; for (const [a, ya, b, yb] of [[0.35, low, TOP, RIDGE], [TOP, RIDGE, VALLEY, 11], [VALLEY + 0.1, rear(0, VALLEY), z1, rear(0, z1)]]) { // the roof's edge and underside
      f.quad(EDGE, [X, ya - 0.16, a], [X, yb - 0.16, b], [X, yb, b], [X, ya, a], [n, 0, 0]); f.quad(HEAD, [X, ya - 0.16, a], [X, yb - 0.16, b], [x, yb - 0.16, b], [x, ya - 0.16, a], DOWN);
    }
  }
  // Two low flat rooms at the back.
  for (const [a, b, z] of EXTRA) { const r = rect(a, b, z, BACK); f.walls(r, foot, 2.7, PLAIN); f.band(r, 2.62, 2.8, 0.08, STONE); f.quad(FELT, [a, 2.8, z], [b, 2.8, z], [b, 2.8, BACK], [a, 2.8, BACK], UP); const P = board([b, z], [-1, 0], [0, -1]); for (const t of [1.6, (b - a) / 2, b - a - 1.6]) arch(P, t, 1.1, 0.95, 1.1, { frame: SHADE, fw: 0.08, out: 0.03, bars: [1, 0] }); }
}

/** The iron railing along the pavement: three stretches between square posts, with gaps for the paths to the doors. */
const RAILS = [[-0.2, 12.9], [16.2, 38.9], [42.2, 57.9]], LINE = 11;
function railing(p, f, ground) {
  for (const [a, b] of RAILS) {
    const n = Math.round((b - a) / 3.2), y = (x) => ground(x, LINE), w = (b - a) / n;
    for (const i of range(n + 1)) { const x = a + i * w; p.box(0.2, 1.5, 0.2, IRON, x, y(x) + 0.55, LINE); p.box(0.28, 0.08, 0.28, IRON, x, y(x) + 1.33, LINE); }
    for (const i of range(n)) {
      const u = a + i * w, v = u + w, m = Math.round(w / 0.16); for (const h of [0.15, 1]) p.limb([u, y(u) + h, LINE], [v, y(v) + h, LINE], 0.022, 0.022, IRON, 4);
      for (let k = 1; k < m; k++) { const x = u + (w * k) / m, g = y(x); for (const s of [-1, 1]) f.quad(IRON, [x - 0.01, g + 0.1, LINE], [x + 0.01, g + 0.1, LINE], [x + 0.01, g + 1.12, LINE], [x - 0.01, g + 1.12, LINE], [0, 0, s]); }
    }
  }
}

export default [{ name: 'Gamla Barnhuset', at: [784, -72], origin: [755.1, -63.45], heading: 0.54, sea: SEA, door: [14.4, OUT + 1], solids: [rect(0, LEN, BACK, 0), ...BAYS.map(([a, b]) => rect(a, b, 0, OUT)), ...EXTRA.map(([a, b, z]) => rect(a, b, z, BACK))], fences: RAILS.map(([a, b]) => rect(a, b, LINE - 0.1, LINE + 0.1)), build }];
