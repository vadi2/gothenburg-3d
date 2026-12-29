// Kronhusbodarna: the low plastered houses round Kronhuset's yard, once the workshops, stores and guardhouse of the artillery and the
// fortification office, with the walls, gates, round flower benches and the café between them. Outlines from the map; heights, roof pitches and most openings from
// the alteration drawings of 1820, 1920 and 1931 in the owner's care plan of 2017 (Higab), colours and the rest from its photos and four others (looked at only).
// Guesses: the east side of the workshops, windows hidden in the photos, how deep things stand out, tables and parasols (their number and places
// roughly after an air photo), what grows in the benches. All in Kronhuset's own frame: x along the arsenal, the yard at +z.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, threshold } from './facade.js';

const O = [-187.6, -73.1], TURN = 16.6;
const YELLOW = paint('#d6b270', 'ochre'), CREAM = paint('#dccba4', 'ochre'), COVE = paint('#dccfa9', 'ochre'), FOOT = paint('#a59d8f', 'granite'), STEP = paint('#aaa59a', 'step');
const TILES = paint('#a8674d', 'tile'), GLAZED = paint('#45474a', 'tile'), SHEET = paint('#55585b', 'copper'), VERGE = paint('#85a390', 'copper'), LEAD = paint('#4b423d', 0);
const SASH = paint('#959b9b', 0), PALE = paint('#c9c6bc', 0), GREEN = paint('#3c5a50', 0), GREYDOOR = paint('#8b9194', 'wood'), GREENDOOR = paint('#456a60', 'wood'), OAK = paint('#4a2f26', 'wood'), DARKWOOD = paint('#4b3a30', 'wood');
const PIPE = paint('#51413a', 0), STACK = paint('#6d6f70', 'ochre'), REDSTACK = paint('#6f4a40', 0), IRON = paint('#232526', 0), BENCH = paint('#577264', 0), BOWL = paint('#8f8d86', 'step'), SOIL = paint('#4a3b2f', 0);
const LEAF = paint('#5d7349', 0), LEAF2 = paint('#74865a', 0), BLOOM = paint('#cfc3c9', 0), CLOTH = paint('#cfcdc6', 0), TABLE = paint('#847566', 'wood'), BLACK = paint('#2c2d2e', 'wood'), SIGN = paint('#a98452', 'wood');

const UP = [0, 1, 0];
/** Moulding under the eaves along part of a wall, and the gutter on top of it. */
const eaves = (f, e, y, hex = COVE) => { const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; for (const [y0, y1, d, h] of [[y - 0.42, y - 0.24, 0.1, hex], [y - 0.24, y - 0.08, 0.22, hex], [y - 0.08, y + 0.05, 0.42, LEAD]]) f.block(...m, ...e.n, e.len, y0, y1, d, h); };
/** A strip of copper down a gable, from the ridge to the eaves. */
const verge = (f, top, low, n, hex = VERGE) => { const dn = (q, d) => [q[0], q[1] - d, q[2]], back = (q) => [q[0] - n[0] * 0.3, q[1], q[2] - n[1] * 0.3]; f.quad(hex, top, low, dn(low, 0.24), dn(top, 0.24), [n[0], 0, n[1]]); f.quad(hex, dn(top, 0.24), dn(low, 0.24), back(dn(low, 0.24)), back(dn(top, 0.24)), [0, -1, 0]); };
const casement = { frame: SASH, bar: SASH, fw: 0.08, out: 0.03, bars: [3, 3], thick: 0.018, depth: 0.12, sill: 0.09 };
/** Windows at distances `ts` along a wall. */
const panes = (f, e, ts, y, w, h, o = {}) => { for (const t of ts) f.window(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, y, w, h, { ...casement, ...o }); };
const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
/** Black lantern on a curled bracket: glass that widens upwards under a pointed hood. */
const lamp = (p, e, t, y) => {
  const [x, z] = at(e, t), [a, b] = at(e, t, 0.5), [c, d] = at(e, t, 0.26);
  p.limb([x, y - 0.42, z], [x, y - 0.02, z], 0.03, 0.03, IRON, 5); p.limb([x, y - 0.4, z], [c, y - 0.3, d], 0.018, 0.018, IRON, 5); p.limb([c, y - 0.3, d], [a, y - 0.06, b], 0.018, 0.018, IRON, 5); p.limb([x, y - 0.08, z], [a, y - 0.08, b], 0.018, 0.018, IRON, 5);
  p.cyl(0.13, 0.08, 0.05, 6, IRON, a, y - 0.03, b); p.cyl(0.15, 0.09, 0.32, 6, FLAME, a, y + 0.16, b); p.cyl(0.05, 0.2, 0.13, 6, IRON, a, y + 0.385, b); p.cyl(0.02, 0.05, 0.1, 6, IRON, a, y + 0.5, b);
  for (let i = 0; i < 6; i++) { const k = (i * Math.PI) / 3, r = (q) => [a + Math.cos(k) * q, b + Math.sin(k) * q], [u, v] = r(0.095), [w, h] = r(0.155); p.limb([u, y, v], [w, y + 0.32, h], 0.009, 0.009, IRON, 3); }
};
const stack = (p, x, z, y0, y1, w, d, hex) => { p.box(w, y1 - y0, d, hex, x, (y0 + y1) / 2, z); p.box(w + 0.14, 0.14, d + 0.14, hex, x, y1 - 0.18, z); p.box(w - 0.2, 0.12, d - 0.2, LEAD, x, y1 + 0.04, z); };
/** Closed wooden shutters stand open on both sides of a window. */
const shutters = (f, e, t, y, w, h, hex) => { for (const s of [-1, 1]) f.block(...at(e, t + s * (w / 2 + 0.42)), ...e.n, 0.6, y, y + h, 0.07, hex); };

/** Gable roof over x0..x1, z0..z1, its ridge along x or z; ends that are closed gables get a wall and a verge. */
function saddle(f, x0, x1, z0, z1, y, top, hex, wall, along, { out = 0.42, ends = [true, true], edge = VERGE } = {}) {
  const X = along === 'x', [a, b, c, d] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (c + d) / 2, P = (u, h, v) => (X ? [u, h, v] : [v, h, u]), drop = ((top - y) / ((d - c) / 2)) * out;
  const A = a - (ends[0] ? 0.22 : 0), B = b + (ends[1] ? 0.22 : 0);
  for (const v of [c - out, d + out]) f.quad(hex, P(A, y - drop + 0.12, v), P(B, y - drop + 0.12, v), P(B, top, m), P(A, top, m), UP);
  [[a, A, -1], [b, B, 1]].forEach(([u, U, s], i) => {
    if (!ends[i]) return;
    const n = X ? [s, 0] : [0, s];
    f.tri(wall, P(u, y - 0.02, c), P(u, y - 0.02, d), P(u, top, m), [n[0], 0, n[1]]);
    for (const v of [c - out, d + out]) verge(f, P(U, top + 0.03, m), P(U, y - drop + 0.15, v), n, edge);
  });
}

/** Postgatan 6, west of the yard: a low wing with the arched gateway, and a house across its end on Postgatan. */
function west(p, f, drop) {
  const Y = 3.95, T = 8.5, x0 = -38.45, x1 = -30.68, X = -21.94, z0 = 8.65, zi = 28.1, z1 = 39.18, m = (x0 + x1) / 2, zm = (zi + z1) / 2, o = 0.42;
  const ring = [[x0, z0], [x1, z0], [x1, zi], [X, zi], [X, z1], [x0, z1]], [north, yard, wing, gable, street, park] = edges(ring);
  f.walls(ring, -drop, Y, YELLOW); f.band(ring, -drop, 0.42, 0.05, FOOT);
  // One ridge height; the wing's roof meets the long one in a valley over the yard and a hip on the corner to the park.
  const J = [m, T, zm], N = [m, T, z0 - 0.22], E = [X + 0.22, T, zm], y = Y - 0.25;
  f.quad(REDTILES, [x1 + o, y, z0 - 0.22], [x1 + o, y, zi - o], J, N, UP); f.quad(REDTILES, [x0 - o, y, z0 - 0.22], [x0 - o, y, z1 + o], J, N, UP);
  f.quad(REDTILES, [x1 + o, y, zi - o], [X + 0.22, y, zi - o], E, J, UP); f.quad(REDTILES, [x0 - o, y, z1 + o], [X + 0.22, y, z1 + o], E, J, UP);
  f.tri(YELLOW, [x0, Y - 0.02, z0], [x1, Y - 0.02, z0], [m, T, z0], [0, 0, -1]); f.tri(YELLOW, [X, Y - 0.02, zi], [X, Y - 0.02, z1], [X, T, zm], [1, 0, 0]);
  for (const v of [x0 - o, x1 + o]) verge(f, [m, T + 0.03, z0 - 0.22], [v, y + 0.03, z0 - 0.22], [0, -1]);
  for (const v of [zi - o, z1 + o]) verge(f, [X + 0.22, T + 0.03, zm], [X + 0.22, y + 0.03, v], [1, 0]);
  for (const e of [yard, wing, street, park]) eaves(f, e, Y - 0.12);
  // Yard side, from the corner northwards: a small arched window, one with a rail, the gateway, four windows.
  const L = yard.len, s = (t) => L - t;
  panes(f, yard, [s(0.95), s(3.6)], 0.95, 1.2, 1.95, { arch: 0.3 }); panes(f, yard, [s(11.2), s(13.45), s(15.7), s(17.95)], 0.95, 1.3, 1.95);
  f.window(...at(yard, s(7.6)), ...yard.n, 0.02, 2.8, 2.85, { frame: YELLOW, fw: 0.16, out: 0.03, arch: 0.75, glass: SHADE, door: false, bars: [0, 0], depth: 1.9, lit: 0 });
  lamp(p, yard, s(7.6), 3.35);
  for (const k of [-1, 1]) { // its leaves stand open against the wall
    const C = (u, h) => { const q = at(yard, s(7.6) + k * (1.5 + u), 0.12 + u * 0.35); return [q[0], h, q[1]]; }, top = (u) => 2.2 + 0.62 * Math.sqrt(Math.max(0, 1 - (1 - u / 1.35) ** 2)), S = 6;
    for (let i = 0; i < S; i++) { const a = (i * 1.35) / S, b = ((i + 1) * 1.35) / S; for (const d of [1, -1]) f.quad(GREYDOOR, C(a, 0.1), C(b, 0.1), C(b, top(1.35 - b)), C(a, top(1.35 - a)), [d * yard.n[0], 0, d * yard.n[1]]); }
    if (k > 0) f.block(...at(yard, s(7.6) + 1.15), ...yard.n, 1.6, 3.0, 3.25, 0.05, SIGN); else f.block(...at(yard, s(7.6) - 1.15), ...yard.n, 1.3, 3.0, 3.25, 0.05, SIGN);
  }
  // The wing: door by the corner, two windows with flower boxes, the gable to the yard's gate, six windows to the street.
  const door = wing.n[1] < 0 && wing.a[0] < wing.b[0] ? (t) => t : (t) => wing.len - t; // from the corner outwards
  f.window(...at(wing, door(1.35)), ...wing.n, 0.1, 1.05, 2.35, { frame: SASH, fw: 0.1, out: 0.05, glass: GREYDOOR, bar: GREYDOOR, door: true, bars: [1, 0], panes: true, lit: 0 });
  panes(f, wing, [door(3.7), door(6.6)], 1.0, 1.25, 1.9);
  for (const t of [3.7, 6.6]) { const q = at(wing, door(t), 0.2); p.box(1.2, 0.2, 0.24, IRON, q[0], 0.86, q[1]); for (let i = 0; i < 26; i++) { const u = q[0] - 0.52 + i * 0.041, h = 0.14 + 0.12 * hash01(i + t * 9), o = 0.1 * (hash01(i * 5) - 0.7); for (const d of [1, -1]) f.tri(i % 3 ? LEAF : LEAF2, [u - 0.05, 0.94, q[1]], [u + 0.05, 0.94, q[1]], [u, 0.94 + h, q[1] + o], [0, 0, d]); if (i % 3 === 0) p.box(0.05, 0.05, 0.05, BLOOM, u, 0.95 + h, q[1] + o); } }
  panes(f, gable, [3.2, 8.0], 1.1, 1.15, 1.9); panes(f, gable, [gable.len / 2], 4.75, 1.0, 1.05, { bars: [1, 1] });
  panes(f, street, [1.7, 4.3, 6.9, 9.5, 12.1, 14.7], 1.0, 1.25, 1.9);
  const g = (t) => (park.a[1] < park.b[1] ? t : park.len - t);
  panes(f, park, [g(3), g(6), g(9.2), g(12), g(23.4), g(27)], 1.0, 1.2, 1.7); panes(f, park, [g(15), g(19.3)], 0.95, 1.9, 1.95, { arch: 0.35, bars: [4, 3] });
  panes(f, north, [north.len / 2 + 1], 1.0, 1.2, 1.8);
  lamp(p, gable, 1.2, 2.5); lamp(p, gable, gable.len - 1.2, 2.5); lamp(p, wing, door(2.45), 2.6); lamp(p, yard, 0.5, 2.6); lamp(p, street, 0.6, 2.6);
  for (const [e, t] of [[yard, 0.3], [street, 0.3], [street, street.len - 0.3], [park, 0.3]]) f.drain(e, t, -drop, Y - 0.1, { out: 0.06, hex: PIPE });
  stack(p, X - 4.6, zm + 0.3, 7.4, 9.75, 1.0, 0.8, REDSTACK); stack(p, m, zi + 1.5, 7.6, 9.5, 0.8, 0.8, REDSTACK); stack(p, m, 13, 7.6, 9.2, 0.5, 0.5, REDSTACK);
  // A string of bulbs under the wing's eaves.
  for (let t = 0.3; t < wing.len; t += 0.42) { const q = at(wing, t, 0.36); f.fine.block(...q, ...wing.n, 0.07, Y - 0.42, Y - 0.33, 0.07, BULB); }
}
const BULB = paint('#efe3c2', 42);

/** Postgatan 8, between the yard and Postgatan: the old guardhouse of two floors under a glazed black roof, and the wing of 1866. */
function guardhouse(p, f, drop) {
  const x0 = -15.74, x1 = 13.6, z0 = 29, z1 = 39.65, Y = 7.45, T = 14.3, ring = rect(x0, x1, z0, z1), [north, , south, west] = edges(ring), zm = (z0 + z1) / 2;
  f.walls(ring, -drop, Y, YELLOW); f.band(ring, -drop, 0.55, 0.06, FOOT);
  saddle(f, x0, x1, z0, z1, Y, T, GLAZED, YELLOW, 'x', { edge: LEAD });
  for (const e of [north, south]) { eaves(f, e, Y - 0.16); f.block(...at(e, e.len / 2), ...e.n, e.len, Y - 0.72, Y - 0.6, 0.06, COVE); }
  const S = (t) => (south.a[0] < south.b[0] ? t : south.len - t), W = (t) => (north.a[0] < north.b[0] ? t : north.len - t); // both from the west
  const bays = [2.1, 5.1, 9, 12.4, 15.2, 22.3, 26.7], back = [2.5, 6.55, 10.5, 14.7, 18.3, 22.2, 26.7];
  panes(f, south, [...bays, 18.7].map(S), 4.55, 1.15, 1.75); panes(f, south, bays.map(S), 1.25, 1.15, 1.65);
  panes(f, north, back.map(W), 4.55, 1.15, 1.75); panes(f, north, back.filter((t) => t !== 14.7).map(W), 1.25, 1.15, 1.75);
  // Street door: a stone frame with a straight hood, five steps up.
  const q = at(south, S(18.7));
  f.block(...q, ...south.n, 2.2, 0.6, 3.75, 0.08, PALE); f.block(...q, ...south.n, 2.5, 3.75, 3.86, 0.2, PALE); f.block(...q, ...south.n, 2.75, 3.86, 3.98, 0.34, PALE);
  f.window(...at(south, S(18.7), 0.08), ...south.n, 0.72, 1.4, 2.75, { frame: PALE, fw: 0.14, out: 0.06, arch: 0.35, glass: OAK, bar: OAK, door: true, bars: [1, 0], panes: true, lit: 0 });
  for (let i = 0; i < 4; i++) f.block(...q, ...south.n, 1.9 + i * 0.3, -drop, 0.7 - i * 0.175, 0.32 + i * 0.3, STEP);
  // Yard door with three wide steps and a rail, a shop behind it.
  const d = at(north, W(14.7));
  f.window(...d, ...north.n, 0.55, 1.3, 2.5, { frame: SASH, fw: 0.14, out: 0.05, glass: OAK, bar: OAK, door: true, bars: [1, 0], panes: true, lit: 0 });
  for (let i = 0; i < 3; i++) f.block(...d, ...north.n, 3.2 + i * 0.7, -drop, 0.52 - i * 0.17, 1.5 + i * 0.34, STEP);
  // West gable: a plank door up three steps, a window over it, two in the attic and one at the top.
  const u = west.a[1] < west.b[1] ? (t) => t : (t) => west.len - t, dq = at(west, u(6.4));
  f.window(...dq, ...west.n, 0.55, 1.05, 2.2, { frame: PALE, fw: 0.16, out: 0.05, glass: GREYDOOR, bar: GREYDOOR, door: true, bars: [1, 0], planks: true, lit: 0 });
  for (let i = 0; i < 3; i++) f.block(...dq, ...west.n, 1.5 + i * 0.7, -drop, 0.5 - i * 0.17, 0.5 + i * 0.34, STEP);
  panes(f, west, [u(6.4)], 4.55, 1.15, 1.75); panes(f, west, [u(4.1), u(6.4)], 8.4, 0.85, 1.15, { bars: [1, 2] }); panes(f, west, [u(5.3)], 11.2, 0.5, 0.6, { bars: [0, 0] });
  lamp(p, west, u(8.1), 2.5); lamp(p, west, u(2.2), 2.5); for (const t of [4.6, 13.2, 20.3]) lamp(p, north, W(t), 2.7);
  for (const e of [north, south]) for (const t of [0.35, 13.8, 28.9]) f.drain(e, W === S ? t : e === south ? S(t) : W(t), -drop, Y - 0.12, { out: 0.06, hex: e === south ? PALE : PIPE });
  for (const [x, o] of [[-12.6, 0.6], [-7, 1.6], [-1.4, 1.6], [4.6, 1.6], [10.4, 0.6]]) stack(p, x, zm + o, 11.4, 15.5, 1.1, 0.85, STACK);
  // Corner chains of brick showing where the plaster stops on the gable that looks over the wing.
  for (let i = 0; i < 9; i++) f.block(x1, z0 + (i % 2 ? 0.2 : 0.3), 1, 0, i % 2 ? 0.4 : 0.6, 4.3 + i * 0.34, 4.6 + i * 0.34, 0.03, QUOIN);
  for (const z of [32.5, 35.6]) f.window(x1, z, 1, 0, 9.0, 0.85, 1.15, { ...casement, bars: [1, 2] });
}
const SHADE = paint('#a3875a', 'ochre'), REDTILES = paint('#97594a', 'tile'), FLAME = paint('#dccfa8', 42);
const QUOIN = paint('#b08a5c', 'brick');
function smithy(p, f, drop) {
  const x0 = 13.6, x1 = 27.72, z0 = 31.63, z1 = 40.2, Y = 4.15, T = 8.5, ring = rect(x0, x1, z0, z1), [north, east, south] = edges(ring), S = (t) => (south.a[0] < south.b[0] ? south.len - t : t), N = (t) => (north.a[0] < north.b[0] ? north.len - t : t); // from the east
  f.walls(ring, -drop, Y, YELLOW); f.band(ring, -drop, 0.5, 0.05, FOOT);
  saddle(f, x0, x1, z0, z1, Y, T, TILES, YELLOW, 'x', { ends: [false, true] });
  eaves(f, south, Y - 0.14); eaves(f, north, Y - 0.14);
  panes(f, south, [S(2.4), S(12.6)], 1.15, 1.2, 1.9);
  const [y1, y2] = [[5.9, 2.2], [9.9, 1.3]].map(([t, w]) => threshold(p, ...at(south, S(t)), ...south.n, w));
  f.window(...at(south, S(5.9)), ...south.n, y1, 2.2, 2.95, { frame: SASH, fw: 0.12, out: 0.04, glass: GREYDOOR, bar: GREYDOOR, door: true, bars: [1, 0], lit: 0, fan: false });
  f.window(...at(south, S(9.9)), ...south.n, y2, 1.3, 2.7, { frame: SASH, fw: 0.12, out: 0.04, arch: 0.4, glass: GREYDOOR, bar: GREYDOOR, door: true, bars: [1, 0], lit: 0, fan: false });
  f.window(...at(north, N(2.6)), ...north.n, 0.05, 2.7, 2.6, { frame: SASH, fw: 0.1, out: 0.03, arch: 0.4, glass: SHUT, door: false, bars: [0, 7], bar: PALE, thick: 0.012, lit: 0, depth: 0.14 });
  panes(f, north, [N(5.9), N(12)], 1.3, 1.15, 1.6); f.window(...at(north, N(8.9)), ...north.n, 0.05, 1.05, 2.3, { frame: SASH, fw: 0.1, out: 0.04, glass: GREYDOOR, bar: GREYDOOR, door: true, bars: [1, 0], panes: true, lit: 0 });
  // The long glazed attic window to the yard, in dark boards.
  const w = 10.6, c = (x0 + x1) / 2 - 0.2, z = z0 + 0.5, P = (u, y, d) => [c + u, y, z + d], slope = (T - Y) / ((z1 - z0) / 2);
  f.quad(DARKWOOD, P(-w / 2, 4.4, 0), P(w / 2, 4.4, 0), P(w / 2, 6.3, 0), P(-w / 2, 6.3, 0), [0, 0, -1]); f.quad(TILES, P(-w / 2 - 0.15, 6.22, -0.3), P(w / 2 + 0.15, 6.22, -0.3), P(w / 2 + 0.15, 7.25, 2.75), P(-w / 2 - 0.15, 7.25, 2.75), UP);
  for (const s of [-1, 1]) f.quad(DARKWOOD, P((s * w) / 2, 4.4, 0), P((s * w) / 2, 6.3, 0), P((s * w) / 2, 6.95, 2.75), P((s * w) / 2, 4.4 + slope * 2, 2.4), [s, 0, 0]);
  for (let i = 0; i < 8; i++) f.window(c - w / 2 + ((i + 0.5) * w) / 8, z, 0, -1, 4.85, 1.05, 1.15, { frame: DARKWOOD, bar: DARKWOOD, fw: 0.06, out: 0.03, bars: [1, 1], thick: 0.02, depth: 0, lit: 0.4 });
  // Gable to the gate: a notice board between two lanterns.
  const m = at(east, east.len / 2); f.block(...m, ...east.n, 1.9, 1.1, 2.4, 0.07, IRON); f.block(...at(east, east.len / 2, 0.07), ...east.n, 1.7, 1.2, 2.3, 0.01, CLOTH); lamp(p, east, 1.6, 2.6); lamp(p, east, east.len - 1.6, 2.6);
  for (const e of [north, south]) f.drain(e, e === south ? S(0.3) : N(0.3), -drop, Y - 0.1, { out: 0.06, hex: e === south ? PALE : PIPE });
}
const SHUT = paint('#a3a6a4', 0);

/** Postgatan 10, the workshops along the east side: cream plaster, dark green casements and doors, two tiled roofs, the northern one lower. */
function workshops(p, f, drop) {
  const parts = [[32.73, 41.75, 24.2, 40.42, 3.45, 7.95], [34.55, 41.6, -7.7, 22.6, 3.2, 6.55]], link = rect(35.2, 41.3, 22.6, 24.2), o = { frame: GREEN, bar: GREEN, bars: [3, 2] };
  f.walls(link, -drop, 3.1, CREAM); f.quad(TILES, [35, 3.05, 22.5], [35, 3.05, 24.3], [38.2, 4.9, 24.3], [38.2, 4.9, 22.5], UP); f.quad(TILES, [41.7, 3.05, 22.5], [41.7, 3.05, 24.3], [38.2, 4.9, 24.3], [38.2, 4.9, 22.5], UP);
  parts.forEach(([x0, x1, z0, z1, Y, T], i) => {
    const ring = rect(x0, x1, z0, z1), [north, east, south, west] = edges(ring), w = (z) => Math.abs(z - west.a[1]), e = (z) => Math.abs(z - east.a[1]);
    f.walls(ring, -drop, Y, CREAM); f.band(ring, -drop, 0.48, 0.05, FOOT); saddle(f, x0, x1, z0, z1, Y, T, TILES, CREAM, 'z');
    eaves(f, west, Y - 0.12, CREAM); eaves(f, east, Y - 0.12, CREAM);
    if (!i) {
      for (const z of [26.6, 32.2, 35.4, 38.5]) { panes(f, west, [w(z)], 1.05, 1.15, 1.35, o); if (z > 27) shutters(f, west, w(z), 1.0, 1.15, 1.45, GREEN); }
      f.window(...at(west, w(29.4)), ...west.n, 0.05, 1.05, 2.15, { frame: GREEN, fw: 0.08, out: 0.03, glass: GREENDOOR, bar: GREENDOOR, door: true, bars: [1, 0], planks: true, lit: 0 });
      const c = south.len / 2; panes(f, south, [c - 2, c + 2], 1.05, 1.15, 1.35, o); for (const s of [-2, 2]) shutters(f, south, c + s, 1.0, 1.15, 1.45, GREEN);
      f.window(...at(south, c), ...south.n, 4.7, 0.75, 1.15, { frame: GREEN, fw: 0.07, out: 0.03, arch: 0.3, glass: GREENDOOR, bar: GREENDOOR, door: false, bars: [1, 0], lit: 0, depth: 0.06 });
      lamp(p, south, c + (south.b[0] < south.a[0] ? 3.8 : -3.8), 2.5); lamp(p, west, w(30.5), 2.45); lamp(p, west, w(37), 2.45); f.block(...at(west, w(33.8)), ...west.n, 1.1, 2.55, 2.8, 0.05, SIGN);
      stack(p, (x0 + x1) / 2, z1 - 1.8, 7.1, 9.4, 0.85, 0.75, REDSTACK);
      for (const z of [26, 29.5, 33, 36.5]) panes(f, east, [e(z)], 1.15, 1.1, 1.3, o);
    } else {
      const doors = [20.4, 13.6, 6.9, 0.2];
      for (const z of doors) { f.window(...at(west, w(z)), ...west.n, 0.05, 1.05, 2.15, { frame: GREEN, fw: 0.08, out: 0.03, glass: GREENDOOR, bar: GREENDOOR, door: true, bars: [1, 0], planks: true, lit: 0 }); f.block(...at(west, w(z)), ...west.n, 0.9, 2.42, 2.62, 0.05, SIGN); lamp(p, west, w(z + 1.1), 2.4); }
      panes(f, west, [18.2, 16, 11.4, 9.2, 4.6, 2.4, -2.2, -5.2].map(w), 1.1, 1.1, 1.2, o);
      panes(f, east, [19.5, 15.4, 11.3, 7.2, 3.1, -1, -5].map(e), 1.15, 1.1, 1.2, o); panes(f, north, [north.len / 2], 1.1, 1.1, 1.3, o); panes(f, north, [north.len / 2], 4, 0.8, 0.9, { ...o, bars: [1, 1] });
      for (const z of [17, 5]) stack(p, (x0 + x1) / 2, z, 5.9, 7.5, 0.5, 0.6, REDSTACK);
    }
    f.drain(west, 0.3, -drop, Y - 0.1, { out: 0.06, hex: PIPE }); f.drain(west, west.len - 0.3, -drop, Y - 0.1, { out: 0.06, hex: PIPE });
  });
}

/** Postgatan 4, the fortification office of 1790: two floors with flat pilasters under a dark sheet roof with clipped gables. */
function office(p, f, drop) {
  const x0 = -74.5, x1 = -50.1, z0 = 29.95, z1 = 38.45, Y = 6.9, T = 11.9, ring = rect(x0, x1, z0, z1), [north, east, south, west] = edges(ring), zm = (z0 + z1) / 2, o = 0.42, CLIP = 9.7;
  f.walls(ring, -drop, Y, YELLOW); f.band(ring, -drop, 0.5, 0.05, FOOT);
  const k = (T - Y + 0.3) / ((z1 - z0) / 2 + o), hz = (T - CLIP) / k, e0 = x0 - 0.25, e1 = x1 + 0.25, back = 1.9; // the clipped ends start at CLIP and lean back
  for (const t of [-1, 1]) f.quad(SHEET, [e0, Y - 0.3, zm + t * ((z1 - z0) / 2 + o)], [e1, Y - 0.3, zm + t * ((z1 - z0) / 2 + o)], [e1, CLIP, zm + t * hz], [e0, CLIP, zm + t * hz], UP), f.quad(SHEET, [e0, CLIP, zm + t * hz], [e1, CLIP, zm + t * hz], [e1 - back, T, zm], [e0 + back, T, zm], UP);
  for (const [x, e, s] of [[x0, e0, -1], [x1, e1, 1]]) {
    f.tri(SHEET, [e, CLIP, zm - hz], [e, CLIP, zm + hz], [e - s * back, T, zm], UP); f.quad(LEAD, [e, CLIP, zm - hz], [e, CLIP, zm + hz], [x, CLIP - 0.02, zm + hz], [x, CLIP - 0.02, zm - hz], [0, -1, 0]);
    f.quad(YELLOW, [x, Y - 0.02, z0], [x, Y - 0.02, z1], [x, CLIP, zm + hz], [x, CLIP, zm - hz], [s, 0, 0]);
    for (const t of [-1, 1]) verge(f, [e, CLIP + 0.03, zm + t * hz], [e, Y - 0.27, zm + t * ((z1 - z0) / 2 + o)], [s, 0], LEAD);
  }
  for (const e of [north, south]) {
    const W = (t) => (e.a[0] < e.b[0] ? t : e.len - t), bays = [2.1, 5, 8.7, 12.1, 15.5, 19.1, 22.1];
    eaves(f, e, Y - 0.16); f.block(...at(e, e.len / 2), ...e.n, e.len, Y - 0.85, Y - 0.7, 0.07, COVE);
    for (const t of [0.35, 6.85, 10.4, 13.8, 17.3, 24.05]) f.block(...at(e, W(t)), ...e.n, 0.62, 0.5, Y - 0.85, 0.05, YELLOW);
    panes(f, e, bays.map(W), 4.05, 1.15, 1.75); panes(f, e, bays.filter((_, i) => i !== 3).map(W), 1.15, 1.15, 1.7);
    if (e === south) { f.window(...at(e, W(12.1)), ...e.n, 0.2, 1.4, 2.75, { frame: OAK, fw: 0.1, out: 0.05, arch: 0.45, glass: OAK, bar: OAK, door: true, bars: [1, 0], panes: true, lit: 0 }); f.block(...at(e, W(12.1)), ...e.n, 2.1, 3.25, 3.38, 0.3, LEAD); f.block(...at(e, W(12.1)), ...e.n, 2, -drop, 0.2, 0.5, STEP); } else { panes(f, e, [W(12.1)], 1.15, 1.3, 1.9, { arch: 0.4 }); f.block(...at(e, W(12.1)), ...e.n, 1.9, 3.4, 3.52, 0.12, COVE); }
    for (const t of [0.12, 24.25]) f.drain(e, W(t), -drop, Y - 0.12, { out: 0.06, hex: e === south ? PALE : PIPE });
  }
  const g = (t) => (west.a[1] < west.b[1] ? t : west.len - t);
  panes(f, west, [g(2.6), g(6.2)], 1.15, 1.15, 1.7); for (const e of [west, east]) panes(f, e, [e.len / 2 + (e === west ? 0 : 0.9)], 7.55, 0.8, 1.25, { bars: [1, 2] });
  f.dormer(-62.3, z0 + 1.1, 0, -1, Y - 0.3 + k * (1.1 + o) - 0.1, 1.35, 1.5, 1.5 / k + 0.1, SHEET, SHEET, { trim: 0.4, frame: SASH, bars: [1, 2], sill: 0.2, rise: 0.4 });
  for (const x of [-69.2, -62.3, -55.6]) stack(p, x, zm + (x === -62.3 ? 0 : 0.9), 10.3, 13.1, 0.95, 0.8, STACK);
}

// ---- What stands between the houses ----
/** Plastered wall with a cap of tiles, from a to b. */
function wallTo(f, a, b, y0, h, caps = TILES) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-d[1] * 0.19, d[0] * 0.19], r = [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]];
  f.walls(r, y0, h, YELLOW); f.band(r, h - 0.02, h + 0.08, 0.09, caps);
  const P = (q, s, y) => [q[0] + n[0] * 1.5 * s, y, q[1] + n[1] * 1.5 * s], N = [n[0], 0.1, n[1]];
  f.quad(caps, P(a, 1, h + 0.08), P(b, 1, h + 0.08), P(b, 0, h + 0.27), P(a, 0, h + 0.27), N); f.quad(caps, P(a, -1, h + 0.08), P(b, -1, h + 0.08), P(b, 0, h + 0.27), P(a, 0, h + 0.27), [-n[0], 0.1, -n[1]]);
  for (const q of [a, b]) { const s = q === a ? -1 : 1; f.tri(YELLOW, P(q, 0.66, h + 0.05), P(q, -0.66, h + 0.05), P(q, 0, h + 0.25), [d[0] * s, 0, d[1] * s]); }
}
/** Iron railing: two bars and pointed uprights, a stronger post every few metres. Follows the ground. */
function railing(p, f, a, b, h = 1.7, base = 0.15) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.4)), k = Math.round(l / 0.14), Q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, y = (t) => p.ground(...Q(t));
  for (let i = 0; i <= n; i++) { const [x, z] = Q(i / n), g = y(i / n); p.box(0.08, h + 0.25, 0.08, IRON, x, g + (h + 0.25) / 2 - 0.1, z); p.ball(0.07, IRON, x, g + h + 0.2, z); if (i < n) for (const v of [base, h - 0.18]) { const q = Q((i + 1) / n); p.limb([x, g + v, z], [q[0], y((i + 1) / n) + v, q[1]], 0.02, 0.02, IRON, 4); } }
  for (let i = 1; i < k; i++) { const [x, z] = Q(i / k), g = y(i / k); f.fine.quad(IRON, [x - nz * 0.01, g + base, z + nx * 0.01], [x + nz * 0.01, g + base, z - nx * 0.01], [x + nz * 0.01, g + h, z - nx * 0.01], [x - nz * 0.01, g + h, z + nx * 0.01], [nx, 0, nz]); f.fine.quad(IRON, [x - nz * 0.01, g + base, z + nx * 0.01], [x + nz * 0.01, g + base, z - nx * 0.01], [x + nz * 0.01, g + h, z - nx * 0.01], [x - nz * 0.01, g + h, z + nx * 0.01], [-nx, 0, -nz]); }
}
const RINGS = [[-22.4, 11.9], [-2.1, 24.4], [-10.2, 24.4]], KIOSK = [5.4, 9.9, 17.6, 20.4], TABLES = [];
for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (!(i === 4 && j === 2)) TABLES.push([13.2 + i * 3.6, 16.9 + j * 3.4]);
function yard(p, f) {
  const g = p.ground;
  // Round benches of green boards about a concrete bowl of flowers.
  RINGS.forEach(([x, z], k) => {
    const y = g(x, z);
    p.lathe([[0.55, 0], [0.75, 0.05], [1.02, 0.42], [1.06, 0.56], [0.94, 0.56], [0.9, 0.48]], 20, BOWL, x, y, z); p.cyl(0.92, 0.92, 0.04, 16, SOIL, x, y + 0.48, z);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, b = ((i + 0.94) * Math.PI) / 8, P = (q, r, h) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r];
      for (const [r0, r1] of [[1.1, 1.23], [1.25, 1.38], [1.4, 1.53]]) { f.quad(BENCH, P(a, r0, 0.45), P(b, r0, 0.45), P(b, r1, 0.45), P(a, r1, 0.45), UP); }
      f.quad(BENCH, P(a, 1.53, 0.38), P(b, 1.53, 0.38), P(b, 1.53, 0.45), P(a, 1.53, 0.45), [Math.cos(a), 0, Math.sin(a)]);
      if (i % 2 === 0) { const [lx, , lz] = P(a + 0.18, 1.32, 0); p.box(0.07, 0.4, 0.07, BENCH, lx, y + 0.2, lz); }
    }
    // Low plants: leaves that lean every way out of thirty tufts, small pale flowers on some.
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4 + k, r = 0.84 * Math.sqrt((i + 0.5) / 30), c = [x + Math.cos(a) * r, z + Math.sin(a) * r], tall = 0.2 + 0.16 * hash01(i + k * 40) + (1 - r) * 0.12;
      for (let j = 0; j < 9; j++) { const q = j * 0.7 + i, o = 0.1 + 0.1 * hash01(i * 9 + j + k * 300), h = tall * (0.55 + 0.45 * hash01(j * 31 + i)), w = 0.045, tip = [c[0] + Math.cos(q) * o, y + 0.48 + h, c[1] + Math.sin(q) * o], [dx, dz] = [-Math.sin(q) * w, Math.cos(q) * w], mid = [c[0] + Math.cos(q) * o * 0.6, y + 0.48 + h * 0.62, c[1] + Math.sin(q) * o * 0.6], L = [mid[0] - dx, mid[1], mid[2] - dz], R = [mid[0] + dx, mid[1], mid[2] + dz], hex = (i + j) % 3 ? LEAF : LEAF2; for (const v of [UP, [0, -1, 0]]) { f.tri(hex, [c[0], y + 0.48, c[1]], L, R, v); f.tri(hex, L, R, tip, v); } }
      if (i % 3 === 1) for (let j = 0; j < 4; j++) { const q = j * 1.6 + i; f.fine.block(c[0] + Math.cos(q) * 0.09, c[1] + Math.sin(q) * 0.09, 0, 1, 0.055, y + 0.48 + tall, y + 0.53 + tall, 0.055, BLOOM); }
    }
  });
  // The café: a black hut, long tables with benches, folded parasols.
  const [x0, x1, z0, z1] = KIOSK, y = g((x0 + x1) / 2, (z0 + z1) / 2), hut = rect(x0, x1, z0, z1), [, right] = edges(hut);
  f.walls(hut, y - 0.4, y + 2.35, BLACK); f.band(hut, y + 2.3, y + 2.42, 0.08, IRON); f.quad(IRON, [x0, y + 2.42, z0], [x1, y + 2.42, z0], [x1, y + 2.42, z1], [x0, y + 2.42, z1], UP);
  f.window(...at(right, 1.4), ...right.n, y + 1.0, 1.8, 1.1, { frame: BLACK, fw: 0.08, out: 0.03, bars: [0, 0], lit: 1 }); f.block(...at(right, 1.4), ...right.n, 2, y + 0.94, y + 1.0, 0.35, TABLE);
  TABLES.forEach(([x, z], i) => {
    const h = g(x, z);
    p.box(1.8, 0.05, 0.72, TABLE, x, h + 0.74, z); for (const s of [-1, 1]) { p.box(1.8, 0.05, 0.27, TABLE, x, h + 0.45, z + s * 0.62); p.box(0.05, 0.72, 0.5, IRON, x + s * 0.7, h + 0.36, z); p.box(0.05, 0.05, 1.45, IRON, x + s * 0.7, h + 0.4, z); }
    if (i % 2 === 0) { const q = [x + 1.35, z]; p.cyl(0.28, 0.32, 0.08, 10, IRON, q[0], h + 0.04, q[1]); p.limb([q[0], h, q[1]], [q[0], h + 2.75, q[1]], 0.025, 0.025, PALE, 6); p.lathe([[0.17, 1.15], [0.2, 1.3], [0.12, 1.55], [0.15, 1.9], [0.09, 2.5], [0.03, 2.85]], 8, CLOTH, q[0], h, q[1]); }
  });
}
/** Walls and gates: to Postgatan on both sides of the guardhouse, to the park, and along Kronhusgatan. */
const FENCES = [[[-35.4, -7.62], [-38.6, -7.65]], [[-38.6, -7.65], [-38.7, -3.2]], [[-38.7, 0.2], [-38.6, 8.55]]], WALLS = [[[-23.5, -7.45], [-30.6, -7.5]], [[-50.1, 38.55], [-45.95, 38.7]], [[-43.35, 38.78], [-38.45, 38.95]]];
function enclosure(p, f, drop) {
  for (const [a, b] of WALLS) wallTo(f, a, b, -drop, Math.max(p.ground(...a), p.ground(...b)) + (a === WALLS[0][0] ? 2.0 : 2.75));
  for (const [a, b] of FENCES) railing(p, f, a, b);
  const post = (x, z, h = 2.5) => { const y = p.ground(x, z); p.box(0.45, h + 0.4, 0.45, FOOT, x, y + h / 2 - 0.2, z); p.box(0.58, 0.14, 0.58, STEP, x, y + h + 0.05, z); };
  post(-30.85, -7.55); post(-35.15, -7.6); // the way in from Kronhusgatan
  // Iron gates stand open against the houses.
  for (const [a, b] of [[[-21.7, 39.0], [-21.55, 36.3]], [[-16.0, 39.4], [-16.15, 36.7]], [[27.95, 40.0], [28.05, 37.4]], [[32.5, 40.2], [32.4, 37.6]], [[-45.9, 38.5], [-45.95, 37.2]], [[-43.4, 38.6], [-43.35, 37.3]]]) railing(p, f, a, b, 2.05, 0.12);
  // Blind panels along the street side of the wall.
  for (const x of [-48.6, -47.2, -41.9, -40.2]) f.block(x, x < -44 ? 38.8 : 39.05, 0, 1, 0.95, 0.45, 2.3, 0.05, COVE);
  yard(p, f);
}
const thick = ([a, b], w = 0.2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
const round = ([x, z], r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * r, z + Math.sin((i * Math.PI) / 4) * r]);

const frame = { origin: O, heading: TURN, gates: false, fine: true };
export default [
  { name: 'Postgatan 6', at: [-206.5, -33.5], ...frame, door: [-29, 20], build: west },
  { name: 'Postgatan 8', at: [-178, -40], ...frame, door: [0, 27.5], build(p, f, drop) { guardhouse(p, f, drop); smithy(p, f, drop); }, also: [[-157, -44.5]] },
  { name: 'Postgatan 10', at: [-142.5, -52], ...frame, door: [31.5, 18], build: workshops },
  { name: 'Postgatan 4', at: [-237.5, -22.5], ...frame, door: [-62, 40], build(p, f, drop) { office(p, f, drop); enclosure(p, f, drop); },
    solids: [...WALLS.map((w) => thick(w)), ...FENCES.map((w) => thick(w, 0.1)), ...RINGS.map((q) => round(q, 1.6)), rect(...KIOSK), ...TABLES.map(([x, z]) => rect(x - 1, x + 1, z - 0.8, z + 0.8))] },
];
