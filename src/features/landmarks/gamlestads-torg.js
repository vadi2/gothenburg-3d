// Gamlestads torg (2018): the white office tower of 17 floors with its wing of five, and the rust-red library beside them.
// The tower is 74 m at its north corner (published); everything else is read off photographs: the roof that falls in one slope to about
// 60 m, the north corner that leans inwards below a third of the height, the wing's 21 m and the library's 22 m. The outlines come from the
// map. Guesses: the library's top and the north part of its long wall, the doors, and what stands on the roofs. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, LIT, LIT_HALL, UNLIT, wall } from './facade.js';
import { at } from './school-jarntorget.js';

// Enamel glows a little at night: the white glass of a floor where the lamps are on. By day both sets look the same.
const glassSet = (kind, k) => ['#e6e8e9', '#cdd1d3', '#9aa0a4', '#6b7378'].map((c) => paint(c.slice(0, 6) + k, kind)), OFF = glassSet(0, '8'), ON = glassSet('enamel', '9');
const CLEAR = paint('#7f979c', 'pane'), INSIDE = paint('#7f979d', 'paneRoom'), SLABS = paint('#a8a49c', 'paving');
const LINE = paint('#33383b', 0), BLACK = paint('#1b1d1f', 0), SOFFIT = paint('#a3a5a4', 0), FELT = paint('#75777a', 'roofing'), PLANT = paint('#a9acae', 'smooth'), POST = paint('#d9dad8', 0);

export default [
  { name: 'Gamlestads torg, tower', at: [2262, -2320], origin: [2270, -2306], heading: 0, door: [2, 4], hall: true, build: tower },
  // The planting box between the houses stops the bike.
  { name: 'Gamlestads torg, library', at: [2305, -2294], origin: [2300, -2294], heading: 0, door: [-9, 3], hall: true, solids: [[[-10.5, 1.3], [-9.2, 0.9], [-7, 7.9], [-8.3, 8.3]]], build: library },
];

const FLOOR = 3.6, FOOT = 6.6, PANEL = 1.35;

/**
 * One wall of white glass: panels of upright strips, one of them clear, shifted from panel to panel.
 * P(u, y, d) is a point on it, u0(y) and u1(y) its ends, top(u) its upper edge, clear(i, k) = plain window instead of panel i on floor k.
 */
function skin(f, { len, n, P, top, u0 = () => 0, u1 = () => len, clear = () => false }, seed) {
  const cols = Math.max(1, Math.round(len / PANEL)), w = len / cols, N = [n[0], 0, n[1]], H = Math.max(top(0), top(len));
  const U = (u, y) => Math.min(u1(y), Math.max(u0(y), u)), pt = (u, y, d) => { const q = U(u, y); return P(q, Math.min(y, top(q)), d); };
  const put = (hex, a, b, y0, y1, d = 0) => {
    if (y0 >= Math.max(top(a), top(b)) || (U(a, y0) === U(b, y0) && U(a, y1) === U(b, y1))) return;
    f.quad(hex, pt(a, y0, d), pt(b, y0, d), pt(b, y1, d), pt(a, y1, d), N);
  };
  for (let k = 0; FOOT + k * FLOOR < H; k++) {
    const y = FOOT + k * FLOOR, late = hash01((seed < 5 ? 1 : 2) * 7 + k * 31) < 0.22, [WHITE, PALE, GREY, DARK] = late ? ON : OFF; // floors where people still work in the evening
    for (let i = 0; i < cols; i++) {
      const a = i * w, r = (j) => hash01(seed * 733 + k * 97 + i * 13 + j * 5), lamp = r(0) < (late ? 0.85 : 0.12), glass = lamp ? INSIDE : CLEAR;
      if (clear(i, k)) { put(glass, a, a + w, y, y + FLOOR); put(BLACK, a, a + w, y, y + 0.35, 0.02); put(BLACK, a, a + 0.09, y, y + FLOOR, 0.03); continue; }
      const m = r(1) < 0.5, s = w / 7, at1 = (q) => a + (m ? 7 - q : q) * s, col = (q0, q1, cuts) => { let v = 0; for (const [to, hex] of cuts) { put(hex, Math.min(at1(q0), at1(q1)), Math.max(at1(q0), at1(q1)), y + v * FLOOR, y + to * FLOOR); v = to; } };
      const h = 0.07 + r(2) * 0.3, g = 0.1 + r(3) * 0.5, l = 0.05 + r(4) * 0.55, deep = r(5) < (k < 2 ? 0.8 : 0.45) ? DARK : GREY;
      col(0, 2, [[1, r(6) < 0.3 ? PALE : WHITE]]);
      col(2, 3, [[g, WHITE], [g + 0.34, r(7) < 0.5 ? GREY : PALE], [1, WHITE]]);
      col(3, 5, [[h, WHITE], [h + 0.5, glass], [h + 0.62, deep], [1, WHITE]]);
      col(5, 6, [[h + 0.22, PALE], [h + 0.6, deep], [1, WHITE]]);
      col(6, 7, [[l, WHITE], [l + 0.3, GREY], [1, WHITE]]);
    }
    if (k) put(LINE, 0, len, y - 0.035, y + 0.035, 0.03);
  }
  for (let i = 1; i < cols; i++) put(LINE, i * w - 0.02, i * w + 0.02, FOOT, H, 0.025);
}
/** The upright wall over edge e. */
const plain = (e, top, more = {}) => ({ len: e.len, n: e.n, P: (u, y, d) => { const [x, z] = at(e, u); return [x + e.n[0] * d, y, z + e.n[1] * d]; }, top: (u) => top(...at(e, u)), ...more });

/** Glass round the ground floor, two storeys high, between dark posts. */
function glazed(f, ring, y1, drop, hex = LIT_HALL, step = 1.8) {
  for (const e of edges(ring)) { wall(f, e, -drop, 0.12, BLACK); wall(f, e, 0.12, y1, hex); f.grid(e, 0.12, y1, step, 2, BLACK, 0.1); }
}
const under = (f, ring, c, y, hex) => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; f.tri(hex, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [0, -1, 0]); });

/** Slabs under the overhang, lying on the sloping ground. */
function pave(p, f, ring, [cx, cz], drop) {
  const Y = (x, z) => p.ground(x, z) + 0.05;
  for (const e of edges(ring)) for (let i = 0; i < 8; i++) {
    const a = at(e, (e.len * i) / 8), b = at(e, (e.len * (i + 1)) / 8), g = (v, t) => { const x = v[0] + (cx - v[0]) * t, z = v[1] + (cz - v[1]) * t; return [x, Y(x, z), z]; };
    wall(f, { ...e, a, b }, -drop, Y, SLABS); for (const t of [0, 0.25, 0.5]) f.quad(SLABS, g(a, t), g(b, t), g(b, t + 0.25), g(a, t + 0.25), [0, 1, 0]);
  }
}

function tower(p, f, drop) {
  const N = [-6, -39.9], E = [20.9, -11.9], SE = [11.8, 1.6], SW = [-12, -2.4], A = [-4.1, -1.1], KINK = 33;
  const roof = (x, z) => 60 + ((-2.4 - z) * 14) / 37.5;
  const [ne, se, south, west] = edges([N, E, SE, SW]);
  // Below the kink the north corner moves back along the west wall, so the north-east wall twists.
  const back = (y) => (y < KINK ? (6 * (KINK - y)) / (KINK - FOOT) : 0), corner = (y) => at(west, west.len - back(y));
  skin(f, plain(west, roof, { u1: (y) => west.len - back(y) }), 1);
  skin(f, { len: ne.len, n: ne.n, top: (u) => roof(...at(ne, u)), P: (u, y, d) => { const c = corner(y), t = u / ne.len; return [c[0] + (E[0] - c[0]) * t + ne.n[0] * d, y, c[1] + (E[1] - c[1]) * t + ne.n[1] * d]; } }, 2);
  skin(f, plain(se, roof, { clear: (i) => i > 0 && i < 4 }), 3);
  const cs = Math.round(south.len / PANEL); skin(f, plain(south, roof, { clear: (i, k) => (i >= cs - 3 && i < cs - 1) || (k < 4 && i >= 4 && i < 13) }), 4);
  const ring = [N, E, SE, SW]; lid(f, ring, [3, -14], (x, z) => roof(x, z) - 0.25, FELT);
  for (const e of [ne, se, south, west]) wall(f, { ...e, a: at(e, 0).map((v, i) => v + e.n[i] * 0.04), b: at(e, e.len).map((v, i) => v + e.n[i] * 0.04) }, (x, z) => roof(x, z) - 0.3, (x, z) => roof(x, z) + 0.12, PLANT);
  p.box(9, 2.2, 8, PLANT, 3, roof(3, -13) + 0.3, -13);
  // The foot: dark glass, set back under the white walls.
  const foot = [corner(FOOT), E, SE, SW]; under(f, foot, [2, -13], FOOT, SOFFIT); pave(p, f, [N, E, SE, A, [-5.3, 6.9], [-13.3, 5.4]], [-4, -10], drop); p.bare([-6, -41], [22.5, -12], [12, 3], [-13, -2]);
  glazed(f, [[-6.9, -31.6], [18.6, -11.9], [10.9, 0], [-10.6, -3.4]], FOOT, drop, UNLIT);
  for (const [x, z] of [[-1.2, -1.5], [5, -0.4]]) p.cyl(0.3, 0.3, FOOT, 12, POST, x, FOOT / 2, z);

  // The link: four floors of clear glass over the way in.
  const B = [-5.3, 6.9], W0 = SW, W1 = [-13.3, 5.4], TOP = 20.2;
  for (const e of edges([W0, A, B, W1])) {
    if (Math.abs(e.n[1]) > 0.7) continue; // its ends lean on the two houses
    for (let k = 0; k < 4; k++) { const y = FOOT + (k * (TOP - FOOT)) / 4, n = 6; for (let i = 0; i < n; i++) wall(f, { ...e, a: at(e, (e.len * i) / n), b: at(e, (e.len * (i + 1)) / n) }, y, y + (TOP - FOOT) / 4, hash01(k * 17 + i * 5) < 0.5 ? LIT : UNLIT); f.block(...at(e, e.len / 2), ...e.n, e.len, y - 0.2, y + 0.25, 0.05, BLACK); }
    f.grid(e, FOOT, TOP, 1.35, 1, BLACK, 0.09, 0.06); f.block(...at(e, e.len / 2), ...e.n, e.len, TOP - 0.1, TOP + 0.3, 0.08, PLANT);
  }
  lid(f, [W0, A, B, W1], [-8.7, 2.2], TOP, FELT); under(f, [W0, A, B, W1], [-8.7, 2.2], FOOT, SOFFIT);
  for (const [a, b, n] of [[[-6.8, -2.9], [-7.8, 7.2], [0.995, 0.1]], [[-11, -3.4], [-12.2, 6.4], [-0.99, -0.1]]]) {
    const e = { a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; wall(f, e, -drop, 0.05, BLACK); wall(f, e, 0.05, FOOT, LIT_HALL); f.grid(e, 0.05, FOOT, 1.7, 2, BLACK, 0.1);
    f.block(...at(e, e.len / 2), ...n, 3.8, 2.6, 2.9, 0.7, BLACK); for (const u of [-1.8, -0.6, 0.6, 1.8]) f.block(...at(e, e.len / 2 + u), ...n, 0.12, 0.05, 2.6, 0.12, BLACK);
  }

  // The wing: four white floors that stand out over a foot of glass; a window two floors high goes round the south-east corner.
  const wing = [[5.4, 8.9], [1.7, 38.6], [-18.1, 35.4], [-13.3, 5.4]], HIGH = FOOT + 4 * FLOOR;
  const [east, front, rear, north] = edges(wing), n = (e) => Math.round(e.len / PANEL);
  const big = 6, wide = (e) => (big * e.len) / n(e);
  skin(f, plain(east, () => HIGH, { clear: (i, k) => (k === 1 || k === 2) && i >= n(east) - big }), 5);
  skin(f, plain(front, () => HIGH, { clear: (i, k) => (k === 1 || k === 2) && i < big }), 6);
  skin(f, plain(rear, () => HIGH), 7); skin(f, plain(north, () => HIGH), 8);
  for (const [e, u] of [[east, east.len - wide(east) / 2], [front, wide(front) / 2]]) {
    const w = wide(e), y0 = FOOT + FLOOR, y1 = y0 + 2 * FLOOR, far = e === east ? u - w / 2 : u + w / 2, near = e === east ? e.len - 0.3 : 0.3, q = (t, ww, a, b, d) => f.block(...at(e, t), ...e.n, ww, a, b, d, BLACK);
    q(u, w, y0 - 0.12, y0 + 0.2, 0.12); q(u, w, y1 - 0.2, y1 + 0.12, 0.12); q(u, w, y0 + FLOOR - 0.35, y0 + FLOOR + 0.3, 0.08); q(far, 0.28, y0 - 0.12, y1 + 0.12, 0.12); q(near, 0.7, y0, y1, 0.1);
  }
  p.prism(wing, HIGH - 0.02, HIGH + 0.3, PLANT, FELT); p.box(8, 2, 13, PLANT, -7, HIGH + 1.2, 23);
  under(f, wing, [-6, 22], FOOT, SOFFIT); pave(p, f, wing, [-6, 22], drop); p.bare([7, -2], [2.5, 40], [-19.5, 36.5], [-13, -2]);
  glazed(f, [[1.2, 8.4], [-2.1, 35.9], [-16.8, 33.1], [-12.2, 5.6]], FOOT, drop);
  for (let i = 0; i < 5; i++) { const [x, z] = at(east, east.len - 0.6 - i * 7); p.cyl(0.28, 0.28, FOOT + drop, 12, POST, x - east.n[0] * 0.55, (FOOT - drop) / 2, z - east.n[1] * 0.55); }
  const door = edges([[-2.1, 35.9], [-16.8, 33.1], [-10, 20]])[0]; for (const u of [4, 5.2, 6.4]) f.block(...at(door, u), ...door.n, 0.12, 0, 2.6, 0.14, BLACK);
  f.block(...at(door, 5.2), ...door.n, 2.6, 2.55, 2.75, 0.5, BLACK);
}

/** The library: a triangle wrapped in upright fins of rusty steel, on a foot of clear glass. */
function library(p, f, drop) {
  const RUST = paint('#8e5636', 'copper'), DEEP = paint('#6f4129', 'copper'), BACK = paint('#2b1711', 0), SLAB = paint('#33383f', 0), YELLOW = paint('#d99a1c', 0), LEAF = paint('#5d6b3a', 0);
  const ring = [[-1.4, -15.8], [22.5, 9], [1.2, 16.2], [-7.1, -10]], Y0 = 3.9, TOP = 22, ROOF = 20.6, D = 0.32, C = [3.5, 1];
  const [long, short, square, tip] = edges(ring), inner = ring.map((v, i) => { // the dark wall stands behind the fins
    const a = [tip, long, short, square][i].n, b = [long, short, square, tip][i].n, k = D / (1 + a[0] * b[0] + a[1] * b[1]); return [v[0] - (a[0] + b[0]) * k, v[1] - (a[1] + b[1]) * k];
  });
  f.walls(inner, Y0, ROOF, BACK); lid(f, inner, C, ROOF - 0.6, FELT); f.walls(inner, ROOF - 0.6, ROOF, BACK, true); under(f, ring, C, Y0, SOFFIT);
  const back = edges(inner), pitch = 0.42, STOREY = 4.05;
  // Windows behind the fins: [wall, from, to (parts of its length), sill, height].
  const windows = [[2, 0.2, 0.95, 16.9, 1.9], [2, 0.68, 0.97, 5.2, 3], [2, 0.68, 0.97, 9.2, 3], [2, 0.68, 0.97, 13, 3], [2, 0.08, 0.62, 5.5, 1.3], [2, 0.08, 0.62, 9.5, 1.3], [2, 0.08, 0.62, 13.3, 1.3], [0, 0.05, 0.3, 5.1, 2.3], [1, 0.3, 0.8, 9.4, 1.5], [1, 0.3, 0.8, 13.3, 1.5]];
  for (const [i, a, b, y, h] of windows) {
    const e = back[i], w = (b - a) * e.len, m = Math.round(w / 1.3);
    for (let j = 0; j < m; j++) wall(f, { ...e, a: at(e, a * e.len + (w * j) / m).map((v, q) => v + e.n[q] * 0.03), b: at(e, a * e.len + (w * (j + 1)) / m).map((v, q) => v + e.n[q] * 0.03) }, y, y + h, hash01(i * 91 + y * 7 + j) < 0.45 ? LIT : UNLIT);
  }
  [long, short, square, tip].forEach((e, s) => {
    const m = Math.round(e.len / pitch), over = (u) => windows.some(([i, a, b, , h]) => i === s && h === 3 && u > a * e.len && u < b * e.len);
    for (let i = 0; i <= m; i++) {
      const u = Math.min(e.len - 0.05, Math.max(0.05, (i * e.len) / m)), [x, z] = at(e, u), put = (y0, y1) => f.block(x - e.n[0] * D, z - e.n[1] * D, ...e.n, 0.09, y0, y1, D, hash01(i * 7 + s * 131) < 0.35 ? DEEP : RUST);
      if (over(u) && i % 3) { put(Y0, 5); put(16.2, TOP); } else put(Y0, TOP); // fewer fins in front of the large window
    }
    for (let y = Y0; y < TOP; y += STOREY / 2) f.block(...at(e, e.len / 2).map((v, q) => v - e.n[q] * D), ...e.n, e.len, y, y + 0.07, D * 0.6, DEEP);
    f.block(...at(e, e.len / 2).map((v, q) => v - e.n[q] * D), ...e.n, e.len, TOP - 0.12, TOP, D, DEEP);
  });
  // Smooth sheet on the two sides of the sharp corner.
  f.block(...at(long, long.len - 0.4), ...long.n, 0.8, Y0, TOP, 0.03, RUST); f.block(...at(short, 0.4), ...short.n, 0.8, Y0, TOP, 0.03, RUST);
  p.box(6, 1.8, 5, BLACK, 4, ROOF + 0.3, 0);
  pave(p, f, ring, C, drop); p.bare([-1.4, -17], [24, 9.2], [0.8, 17.4], [-8.2, -10]);
  const foot = [[-1.2, -13], [18.2, 7.4], [1.9, 13.4], [-5.2, -8.9]]; glazed(f, foot, Y0, drop, LIT_HALL, 1.6);
  const e = edges(foot)[0]; f.block(...at(e, e.len * 0.42), ...e.n, e.len * 0.42, -drop, Y0, 0.12, SLAB); // the closed part towards the tracks
  const door = edges(foot)[2]; for (const u of [-1.2, 0, 1.2]) f.block(...at(door, door.len * 0.45 + u), ...door.n, 0.12, 0, 2.5, 0.12, BLACK); f.block(...at(door, door.len * 0.45), ...door.n, 2.8, 2.5, 2.7, 0.6, BLACK);
  // Planting box of the same steel with a yellow seat.
  const box = [[-10.5, 1.3], [-9.2, 0.9], [-7, 7.9], [-8.3, 8.3]]; p.prism(box, -drop, 0.55, DEEP, LEAF);
  p.prism([[-9.2, 0.9], [-8.75, 0.76], [-6.55, 7.76], [-7, 7.9]], 0.36, 0.46, YELLOW, YELLOW);
}
