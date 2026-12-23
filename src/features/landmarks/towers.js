// Three towers of 2022 and 2023 that the map only knows as low blocks: Kineum (110 m), a glass lens in a net of bronze diamonds;
// Draken by Järntorget (104 m), a bronze box beside the old Folkets Hus; and Gårda Vesta (97 m), two boxes of rusty steel on one base.
// Heights and storeys are published figures, walls and tops are read off photographs. The outlines come from the map; which part of each
// carries the tower follows from the photographs, the number of window bays and the published floor area. Guesses: what no photograph
// shows, which is Draken's other three sides, the back of Folkets Hus and all entrances. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, rect, wall } from './facade.js';
import { at } from './school-jarntorget.js';

const FELT = paint('#4f5254', 'roofing'), JOINT = paint('#10171c', 0), LIT = paint('#24333d', 'paneLit'), ROOM = paint('#24333d', 'paneRoom'), UNLIT = paint('#22313b', 'pane'), DARK = paint('#2a2c2d', 0);

export default [
  { name: 'Kineum', at: [1600, 155], origin: [1600.3, 155], heading: 5, door: [7, 15], build: kineum },
  { name: 'Clarion Hotel Draken', at: [-840, 690], origin: [-847.5, 661.5], heading: 10.7, door: [3, -13], build: draken },
  { name: 'Gårda Vesta', at: [1703, -505], origin: [1717.4, -472.3], heading: 60.6, door: [18, 2], build: vesta },
];

/** Glass wall behind a net of diamonds, `n` cells wide; its upper edge follows the sloping plane top(x, z). */
function net(f, e, n, y0, top, row, seed, { bar, glass, floors = 2 }) {
  const w = e.len / n, [nx, nz] = e.n, ta = top(...e.a), tb = top(...e.b), T = (u) => ta + ((tb - ta) * u) / e.len;
  const P = (u, y, d) => { const [x, z] = at(e, u); return [x + nx * d, y, z + nz * d]; }, N = [nx, 0, nz], h = row / floors, H = Math.max(ta, tb);
  const sheet = (u0, u1, a, b, d, hex) => { if (a < Math.min(T(u0), T(u1))) f.quad(hex, P(u0, a, d), P(u1, a, d), P(u1, Math.min(b, T(u1)), d), P(u0, Math.min(b, T(u0)), d), N); };
  for (let k = 0; y0 + k * h < H; k++) {
    const y = y0 + k * h, party = hash01(k * 37 + 5) < 0.17; // whole storeys lit in the evening, the lowest always
    for (let i = 0; i < n * 2; i++) { const r = hash01(seed * 311 + k * 53 + i * 7); sheet((i * w) / 2, ((i + 1) * w) / 2, y, y + h, 0, k < 2 || (party && r > 0.12) ? LIT : r < 0.13 ? ROOM : UNLIT); }
    sheet(0, e.len, y - 0.03, y + 0.03, 0.02, JOINT);
  }
  for (let i = 1; i < n * 2; i++) sheet((i * w) / 2 - 0.03, (i * w) / 2 + 0.03, y0, H, 0.02, JOINT);
  // The bars stand out from the glass and narrow towards the front.
  const L = Math.hypot(w, row), du = w / L, dy = row / L, B = 0.6, F = 0.34, D = 0.6;
  for (let k = 0; y0 + k * row < H; k++) for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const u0 = s > 0 ? i * w : (i + 1) * w, v0 = y0 + k * row; if (v0 >= T(u0)) continue;
    let q = 1; const over = v0 + row - T(u0 + s * w); if (over > 0) { const a = T(u0) - v0; q = a / (a + over); }
    const u1 = u0 + s * w * q, v1 = v0 + row * q, E = (u, v, c, d) => P(Math.min(e.len, Math.max(0, u - s * dy * c)), v + du * c, d), side = (c) => [-nz * s * dy * c, du * c, nx * s * dy * c];
    f.quad(bar, E(u0, v0, -F, D), E(u0, v0, F, D), E(u1, v1, F, D), E(u1, v1, -F, D), N);
    for (const c of [-1, 1]) f.quad(bar, E(u0, v0, c * B, 0), E(u0, v0, c * F, D), E(u1, v1, c * F, D), E(u1, v1, c * B, 0), side(c));
  }
}

/** Kineum: six upright faces; the outline's south side, mirrored through the middle, gives the tower, the rest is the low wing. */
function kineum(p, f, drop) {
  const bar = paint('#94603f', 'enamel'), ROW = 110 / 14, o = { bar };
  const lens = [[26.5, 13.1], [-12.6, 13.1], [-26.4, 3.6], [-26.5, -13.1], [12.1, -11.2], [27.7, -0.5]], top = (x) => 110 - 0.15 * (x + 26.5);
  edges(lens).forEach((e, i) => { wall(f, e, -drop, 0, DARK); net(f, e, Math.max(2, Math.round(e.len / 5.57)), 0, top, ROW, i, o); wall(f, { ...e, a: at(e, 0), b: at(e, e.len) }, (x) => top(x) - 0.25, (x) => top(x) + 0.35, bar); });
  lid(f, lens, [0, 0], (x) => top(x) - 0.3, FELT);
  p.box(9, 2, 6, DARK, -4, top(-4) - 1.4, 0);
  const wing = [[-26.5, -13.1], [-30.3, -18.2], [-10.6, -32.2], [2.3, -23.4], [2.2, -17.9], [12.1, -11.2]], low = (x) => 29 - 0.3 * (x + 10.6 > 0 ? x + 10.6 : (-x - 10.6) * 0.5);
  edges(wing).forEach((e, i) => { if (i === 5) return; wall(f, e, -drop, 0, DARK); net(f, e, Math.max(1, Math.round(e.len / 5.57)), 0, low, ROW, i + 9, o); });
  lid(f, wing, [-10.6, -20], (x) => low(x), FELT);
  // Entrance in the long front.
  const [front] = edges(lens), [x, z] = at(front, 19.5), n = front.n; f.block(x, z, ...n, 9, 3.6, 3.9, 2.6, bar);
  for (const u of [-2, 0, 2]) f.window(x + n[1] * u + n[0] * 0.6, z - n[0] * u + n[1] * 0.6, ...n, 0.02, 1.8, 3.4, { frame: DARK, bar: DARK, fw: 0.08, bars: [1, 0], depth: 0.02, lit: 1 });
}

/** Storeys of windows between bands and piers of steel. levels: [y of the sill band, y of the next, windows per bay]. */
function steel(f, e, levels, hex, bay, seed) {
  const n = Math.max(1, Math.round(e.len / bay)), mid = at(e, e.len / 2); let run = 0;
  levels.forEach(([y0, y1, k], j) => {
    const m = n * k, w = e.len / m, sill = y0 + 0.75; f.block(...mid, ...e.n, e.len, y0 - 0.35, sill, 0.16, hex);
    for (let i = 0; i < m; i++) { const a = at(e, i * w), b = at(e, (i + 1) * w); wall(f, { ...e, a, b }, sill, y1 - 0.35, hash01(seed * 401 + j * 71 + (i >> 1) * 13) < 0.33 ? ROOM : UNLIT); }
    if (j + 1 < levels.length && levels[j + 1][2] === k) return;
    for (let i = 0; i <= m; i++) f.block(...at(e, Math.min(e.len - 0.12, Math.max(0.12, i * w))), ...e.n, i % k ? 0.34 : 0.5, levels[run][0], y1, 0.11, hex); // piers through all storeys of one pattern
    run = j + 1;
  });
}

/** Gårda Vesta. +z looks south-east. Six storeys fill the outline, 8 more stand on the north-west half and 19 on the south-east one. */
function vesta(p, f, drop) {
  const RUST = paint('#58433b', 'copper'), BASE = 22.7, H = (97 - 4.6 - BASE - 5) / 18;
  const box = (ring, levels, top, seed, skip) => {
    edges(ring).forEach((e, i) => { if (skip?.includes(i)) return; steel(f, e, levels, RUST, 2.95, seed + i); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.3, levels.at(-1)[1] - 0.35, top, 0.16, RUST); });
    p.prism(p.grow(ring, 0.15), top - 0.02, top + 0.06, DARK, FELT);
  };
  const base = [[41.9, -60], [41.8, -22.4], [36.3, 0], [0, 0], [7.2, -27.3], [2.7, -60]];
  for (const e of edges(base)) wall(f, e, -drop, 0.4, RUST);
  box(base, [[0.4, 5.2, 1], ...[0, 1, 2, 3, 4].map((i) => [5.2 + i * 3.4, 8.6 + i * 3.4, 2])], BASE, 1);
  const tall = Array.from({ length: 18 }, (_, i) => [BASE + i * H, BASE + (i + 1) * H, i >= 3 && i < 11 ? 1 : 2]);
  box([[41.8, -22.4], [36.3, 0], [0, 0], [6, -22.4]], [...tall, [97 - 9.6, 97 - 4.6, 1]], 97, 11);
  const less = Array.from({ length: 7 }, (_, i) => [BASE + i * 3.7, BASE + (i + 1) * 3.7, 2]), y = BASE + 25.9;
  box([[41.9, -60], [41.85, -36.5], [5.9, -36.5], [2.7, -60]], [...less, [y, y + 4.6, 1]], y + 7.6, 21);
  p.box(8, 2.4, 6, DARK, 22, y + 8.6, -48); p.box(10, 1.6, 8, DARK, 20, 97.4, -11); p.box(6, 1.8, 10, DARK, 22, BASE + 0.8, -30);
  const [, , front] = edges(base), n = front.n; for (const t of [15.2, 18.1, 21]) f.window(...at(front, t).map((v, i) => v + n[i] * 0.18), ...n, 0.05, 2.3, 3, { frame: DARK, bar: DARK, fw: 0.1, bars: [1, 0], depth: 0.02, lit: 1 });
  f.block(...at(front, 18.1), ...n, 10, 3.5, 3.8, 2.2, RUST);
}

/** Draken and Folkets Hus. +z looks south; the old house stands east (+x) of the tower, with a glazed passage between them. */
function draken(p, f, drop) {
  const BRONZE = paint('#77604c', 'copper'), LIGHT = paint('#836a54', 'copper'), FIN = paint('#1f1b19', 0), STONE = paint('#b9babb', 'step'), BRICK = paint('#a9a597', 'brick'), TRIM = paint('#9c9584', 'step'), GREEN = paint('#6f877b', 'copper'), WHITE = paint('#dcdcd6', 0), PLUM = paint('#4a3a37', 'copper');
  const X0 = -8.9, X1 = 13.6, Z0 = -11.1, Z1 = 11.9, FOOT = 9, HANG = 18.8, CROWN = 91.6, TOP = 104, FLOORS = 23, h = (CROWN - HANG) / FLOORS;
  // The tower's four walls: twelve bays, a window and a steel panel in each, a dark fin beside some of them for a few storeys.
  const shaft = edges(rect(X0, X1, Z0, Z1));
  shaft.forEach((e, s) => {
    const n = 12, w = e.len / n, N = e.n, glassy = s === 2 ? (i) => i > 9 : s === 3 ? (i) => i < 2 : () => false; // the south-west corner is all glass
    const put = (u, wide, y0, y1, d, hex) => f.block(...at(e, u), ...N, wide, y0, y1, d, hex);
    const from = s === 2 ? FOOT + 4 : HANG, blank = 4 + s;
    for (let k = s === 2 ? -2 : 0; k < FLOORS; k++) {
      const y = HANG + k * h; for (let i = 0; i < n; i++) wall(f, { ...e, a: at(e, i * w), b: at(e, (i + 1) * w) }, y, y + h, hash01(s * 977 + k * 61 + i * 17) < 0.36 ? ROOM : UNLIT);
      put(e.len / 2, e.len, y - 0.14, y + 0.14, 0.13, LIGHT);
      const b = blank + (hash01(s * 7 + (k >> 2)) < 0.4 ? 1 : 0); put((b + 0.5) * w, w * 0.62, y, y + h, 0.08, PLUM);
    }
    for (let i = 0; i < n; i++) if (!glassy(i)) put(i * w + (i ? 0 : w * 0.22), w * (i ? 0.46 : 0.3), from, CROWN, 0.16, i % 2 ? BRONZE : LIGHT); else put(i * w, 0.12, from, CROWN, 0.1, BRONZE);
    put(e.len - w * 0.08, w * 0.16, from, CROWN, 0.16, BRONZE);
    for (let i = 1; i < n; i++) for (let k = Math.floor(hash01(s * 13 + i) * 5); k < FLOORS; k += 5 + Math.floor(hash01(s * 31 + i * 5 + k) * 7)) {
      if (glassy(i) || glassy(i - 1)) break; const y = HANG + k * h; put(i * w + w * 0.27, 0.17, y, Math.min(CROWN, y + h * (2 + Math.floor(hash01(k * 3 + i * 11 + s) * 5))), 0.24, FIN);
    }
    // Two high storeys of glass, then the crown.
    for (const [y0, y1] of [[CROWN + 0.8, CROWN + 4.6], [CROWN + 5.2, CROWN + 9]]) for (let i = 0; i < n; i += 2) wall(f, { ...e, a: at(e, i * w), b: at(e, (i + 2) * w) }, y0, y1, hash01(i + s * 5) < 0.75 ? LIT : UNLIT);
    put(e.len / 2, e.len, CROWN, CROWN + 0.8, 0.16, BRONZE); put(e.len / 2, e.len, CROWN + 4.6, CROWN + 5.2, 0.12, FIN); put(e.len / 2, e.len, CROWN + 9, TOP, 0.16, BRONZE);
    for (let i = 0; i <= n; i++) { put(Math.min(e.len - 0.06, Math.max(0.06, i * w)), 0.1, CROWN + 0.8, CROWN + 9, 0.1, BRONZE); if (i && i < n) put(i * w, 0.12, CROWN + 9, TOP, 0.24, FIN); }
  });
  p.prism(p.grow(rect(X0, X1, Z0, Z1), 0.14), TOP - 0.02, TOP + 0.05, DARK, FELT); p.box(9, 1.2, 9, DARK, 2, TOP + 0.4, 0);
  // Under the overhang to the north: three storeys set back, on two of pale stone.
  f.quad(LIGHT, [X0, HANG, Z0], [X1, HANG, Z0], [X1, HANG, Z1], [X0, HANG, Z1], [0, -1, 0]);
  for (const [i, e] of edges(rect(X0 + 1.2, X1 - 1.6, Z0 + 4, Z1 - 0.1)).entries()) {
    if (i === 2) continue; wall(f, e, FOOT, HANG, BRONZE);
    for (const y of [FOOT + 0.5, FOOT + 3.7, FOOT + 6.9]) f.row(e, 9, y, 1, 2.4, { frame: FIN, fw: 0.05, out: 0.03, depth: 0.12, bars: [0, 0], lit: 0.4 });
  }
  const stone = [[X0 + 0.1, -11], [12.1, -11.1], [12.1, 0], [X0 + 0.1, 0]]; f.walls(stone, -drop, FOOT, STONE); p.prism(stone, FOOT - 0.05, FOOT + 0.02, STONE, FELT);
  const [north] = edges(stone), glass = { frame: DARK, bar: DARK, fw: 0.08, out: 0.03, depth: 0.12, bars: [1, 0], lit: 1 };
  for (const [t, y, w, hh] of [[2.4, 3.4, 1, 3.6], [8, 3.4, 1, 3.6], [4.6, 0.3, 3.6, 2], [9.5, 0.05, 1.8, 2.5], [12, 0.05, 1.8, 2.5]]) f.window(...at(north, north.n[1] < 0 && north.a[0] < north.b[0] ? north.len - t : t), ...north.n, y, w, hh, glass);

  // Folkets Hus: yellow-grey brick, five storeys of square white windows, a green top storey set back; lower wings behind it.
  const o = { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.04, depth: 0.16, bars: [1, 0], lit: 0.35 }, shop = { ...glass, bars: [2, 0], lit: 0.8 };
  const house = [[18.9, -4.9], [18.6, -11.2], [33.5, -11.4], [33.5, -12.4], [50.6, -12.6], [50.6, -11.7], [62.3, -11.8], [62.7, 21.8], [60.4, 28.3], [59.2, 33.6], [52.4, 33.9], [52.7, 58.7], [26.2, 59.1], [26, 54.8], [18.9, 54.8]];
  const wings = [[18.9, 54.8], [7.5, 54.9], [6.1, 62.2], [1.6, 63.6], [-3.5, 63.2], [-7.2, 61.1], [-7.5, 58.5], [-30.2, 58.3], [-30.2, 59.7], [-41.8, 59.4], [-42.3, 65.5], [-44.2, 65.2], [-48.3, 62.3], [-49.3, 59.2], [-50.9, 59.2], [-50.7, 52.4], [-49.6, 52.4], [-49.1, 22.2], [-47.5, 22.3], [-47.1, 11], [-43, 11.2], [-42.8, 8.4], [-40, 5.6], [-27.4, 4], [-8.8, 4.2], [-8.8, -0.5], [18.9, -0.5]];
  for (const [ring, floors, inner] of [[house, 5, (e) => e.a[0] < 19 && e.b[0] < 19], [wings, 4, (e) => e.a[0] > 18.5 && e.b[0] > 18.5 || e.a[1] < 0 || e.b[1] < 0]]) {
    const eave = 0.9 + floors * 3.45 + 0.5; f.walls(ring, -drop, eave, BRICK); f.band(ring, eave, eave + 0.4, 0.15, TRIM); p.prism(ring, eave + 0.1, eave + 0.2, TRIM, FELT);
    for (const e of edges(ring)) {
      if (inner(e) || e.len < 2.4) continue; const n = Math.max(1, Math.round(e.len / 3.3));
      for (let k = 1; k < floors; k++) f.row(e, n, 1.75 + k * 3.45, 1.75, 1.75, o);
      if (e.len > 9 && (e.n[0] > 0.5 || e.n[1] > 0.5)) f.row(e, Math.round(n / 1.5), 0.55, 3.2, 2.6, shop); else f.row(e, n, 1.5, 1.6, 1.6, o);
    }
  }
  const attic = [[22, -8.5], [59, -8.5], [59.3, 20], [56, 30], [49, 30.5], [49, 55.5], [29.5, 55.5], [29.5, 50], [22, 50]]; f.walls(attic, 18, 21.6, GREEN); p.prism(p.grow(attic, 0.4), 21.5, 21.8, GREEN, FELT);
  for (const e of edges(attic)) if (e.len > 5) f.row(e, Math.round(e.len / 3.3), 19.2, 1.75, 1.5, o);
  p.box(12, 2.6, 7, GREEN, 40, 23, 2); p.box(5, 1.8, 5, DARK, 38, 22.6, 38); p.box(7, 1.8, 5, DARK, -30, 16.1, 32);
  // The glazed passage.
  const pass = { a: [12.1, -4.9], b: [18.7, -4.9], len: 6.6, n: [0, -1] }; wall(f, pass, 0, 10.5, LIT); f.grid(pass, 0, 10.5, 1.65, 4, DARK, 0.09); f.quad(FELT, [12.1, 10.5, -4.9], [18.9, 10.5, -4.9], [18.9, 10.5, -0.5], [12.1, 10.5, -0.5], [0, 1, 0]);
}
