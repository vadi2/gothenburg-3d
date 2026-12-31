// Three towers of 2022 and 2023 that the map only knows as low blocks: Kineum (110 m), a glass lens in a net of bronze diamonds;
// Draken by Järntorget (104 m), a bronze box beside the old Folkets Hus; and Gårda Vesta (97 m), two boxes of rusty steel on one base.
// Heights and storeys are published figures, walls and tops are read off photographs. The outlines come from the map; which part of each
// carries the tower follows from the photographs, the number of window bays and the published floor area. Draken's own outline, the parts of its
// block and their heights are OpenStreetMap's building parts. Guesses: what no photograph shows, which is Draken's west side, the windows of
// the lower houses behind it, the wall beside the cinema, the slabs and most entrances. Signs are left out.
// What lies on the roofs is placed after the city's aerial photo of 2025; how high it stands there is a guess.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, rect, wall } from './facade.js';
import { at } from './school-jarntorget.js';
import { GRAVEL, SEDUM, sedum } from './roof-garden.js';

const FELT = paint('#4f5254', 'roofing'), SHEET = paint('#5f6a74', 'roofing'), PLANT = paint('#8d969d', 0), PIT = paint('#1d1f21', 0), MOSS = SEDUM[7], WHITE = paint('#dcdcd6', 0), JOINT = paint('#10171c', 0), LIT = paint('#24333d', 'paneLit'), ROOM = paint('#24333d', 'paneRoom'), UNLIT = paint('#22313b', 'pane'), DARK = paint('#2a2c2d', 0);

// The ground Draken's block covers, without the pavement under the tower's north end.
const BLOCK = [[-3.6, -4.9], [18.9, -4.9], [18.6, -11.2], [33.5, -11.4], [33.5, -12.4], [50.6, -12.6], [50.6, -11.7], [62.3, -11.8], [62.7, 21.8], [59.2, 33.6], [52.4, 33.9], [52.7, 58.7], [26.2, 59.1], [26, 54.8], [7.5, 54.9], [6.1, 62.2], [1.6, 63.6], [-3.5, 63.2], [-7.2, 61.1], [-7.5, 58.5], [-7.4, 54.9], [-30.1, 54.9], [-30.2, 59.7], [-41.8, 59.4], [-42.3, 65.5], [-44.2, 65.2], [-47.1, 63.8], [-48.4, 59.2], [-49.6, 52.4], [-49.1, 22.2], [-47.4, 22.2], [-47, 11], [-43, 11.2], [-42.8, 8.4], [-40.5, 7.5], [-40.1, 5.6], [-33.8, 5.5], [-27.4, 4.1], [-3.6, 4.3]];

export default [
  { name: 'Kineum', at: [1600, 155], origin: [1600.3, 155], heading: 5, door: [7, 15], build: kineum },
  { name: 'Clarion Hotel Draken', at: [-840, 690], origin: [-847.5, 661.5], heading: 10.7, door: [3, -13], open: true, gates: false, solids: [BLOCK], build: draken },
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

/** The inside of a parapet along a flat or sloping roof: y(x, z) is the roof, which lies `h` under the parapet's top. */
function parapet(f, ring, y, h, hex, t = 0.35) {
  for (const { a, b, n } of edges(ring)) {
    const [c, d] = [a, b].map(([x, z]) => [x - n[0] * t, z - n[1] * t]), P = ([x, z], up) => [x, y(x, z) + up, z];
    f.quad(hex, P(a, h), P(b, h), P(d, h), P(c, h), [0, 1, 0]); f.quad(hex, P(c, 0), P(d, 0), P(d, h), P(c, h), [-n[0], 0, -n[1]]);
  }
}
/** A box on a roof between x0..x1 and z0..z1. */
const unit = (p, x0, x1, z0, z1, y, h, hex) => p.box(x1 - x0, h, z1 - z0, hex, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2);

/** Kineum: six upright faces; the outline's south side, mirrored through the middle, gives the tower, the rest is the low wing. */
function kineum(p, f, drop) {
  const bar = paint('#94603f', 'enamel'), ROW = 110 / 14, o = { bar };
  const lens = [[26.5, 13.1], [-12.6, 13.1], [-26.4, 3.6], [-26.5, -13.1], [12.1, -11.2], [27.7, -0.5]], top = (x) => 110 - 0.15 * (x + 26.5);
  edges(lens).forEach((e, i) => { wall(f, e, -drop, 0, DARK); net(f, e, Math.max(2, Math.round(e.len / 5.57)), 0, top, ROW, i, o); wall(f, { ...e, a: at(e, 0), b: at(e, e.len) }, (x) => top(x) - 0.25, (x) => top(x) + 0.35, bar); });
  // The roof: a field of solar cells, a paler slope in the east, a sunken yard for the plant and the crane of the window cleaners.
  const roof = (x) => top(x) - 0.3, on = (x, z, up = 0.05) => [x, roof(x) + up, z], UP = [0, 1, 0], SLOPE = paint('#66717b', 'roofing'), CELLS = paint('#2f5078', 0);
  lid(f, lens, [0, 0], roof, SHEET); parapet(f, lens, roof, 0.65, PLANT); f.tri(SLOPE, on(12, -10.8), on(27.3, -0.5), on(26.2, 12.8), UP);
  const cell = (u, v) => { const along = (a, b) => a.map((q, i) => q + (b[i] - q) * v), [a, b] = [along([-24.5, -9.8], [-11.9, 8]), along([-15.9, -10.2], [-4.7, 5.4])]; return on(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.16); };
  for (let i = 0; i < 3; i++) for (let k = 0; k < 10; k++) f.quad(CELLS, cell(i / 3 + 0.01, k / 10 + 0.005), cell((i + 1) / 3 - 0.01, k / 10 + 0.005), cell((i + 1) / 3 - 0.01, (k + 1) / 10 - 0.005), cell(i / 3 + 0.01, (k + 1) / 10 - 0.005), UP);
  const yard = [[-5, -4.6], [7.6, -4], [7, 4.6], [-4.8, 3.8]], brim = p.grow(yard, 0.35);
  f.quad(PIT, ...yard.map((v) => on(...v)), UP); parapet(f, brim, roof, 0.5, PLANT); for (const e of edges(brim)) wall(f, e, (x) => roof(x), (x) => roof(x) + 0.5, PLANT);
  for (const [x0, x1, z0, z1] of [[-4, -1.6, -3.4, -1.6], [-1, 1.4, -3.4, -2], [5, 6.6, -2.6, 1.4]]) unit(p, x0, x1, z0, z1, roof(x0), 0.3, PLANT);
  p.cyl(0.55, 0.7, 2.4, 12, PLANT, 4, roof(4) + 1.2, -1); p.limb(on(4.8, -9, 2.6), on(2, 6.6, 2.6), 0.22, 0.22, PLANT, 4); p.box(3, 0.5, 1.3, PLANT, 2.8, roof(2.8) + 2.6, 2.4);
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
  const box = (ring, levels, top, seed, hex) => {
    edges(ring).forEach((e, i) => { steel(f, e, levels, RUST, 2.95, seed + i); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.3, levels.at(-1)[1] - 0.35, top, 0.16, RUST); });
    if (top > BASE) f.walls(ring, BASE - 0.8, BASE, RUST);
    lid(f, ring, ring.reduce((s, v) => [s[0] + v[0] / ring.length, s[1] + v[1] / ring.length], [0, 0]), top - 0.7, hex); parapet(f, ring, () => top - 0.7, 0.7, RUST);
  };
  const base = [[41.9, -60], [41.8, -22.4], [36.3, 0], [0, 0], [7.2, -27.3], [2.7, -60]];
  for (const e of edges(base)) wall(f, e, -drop, 0.4, RUST);
  box(base, [[0.4, 5.2, 1], ...[0, 1, 2, 3, 4].map((i) => [5.2 + i * 3.4, 8.6 + i * 3.4, 2])], BASE, 1, FELT);
  const tall = Array.from({ length: 18 }, (_, i) => [BASE + i * H, BASE + (i + 1) * H, i >= 3 && i < 11 ? 1 : 2]);
  box([[41.8, -22.4], [36.3, 0], [0, 0], [6, -22.4]], [...tall, [97 - 9.6, 97 - 4.6, 1]], 97, 11, SHEET);
  const less = Array.from({ length: 7 }, (_, i) => [BASE + i * 3.7, BASE + (i + 1) * 3.7, 2]), y = BASE + 25.9;
  box([[41.9, -60], [41.85, -36.5], [5.9, -36.5], [2.7, -60]], [...less, [y, y + 4.6, 1]], y + 7.6, 21, MOSS);
  // On the lower tower sedum round two paths and a raised middle, on the high one two housings for the plant and two flues; more sedum on the base between them.
  const green = y + 6.9, grey = 97 - 0.7, low = BASE - 0.7, HOUSE = [23.7, 30.5, -53, -46.2], corners = ([x0, x1, z0, z1]) => rect(x0, x1, z0, z1);
  sedum(f, [5.6, 41.4, -59.5, -37], green + 0.02, { cell: 1.7, seed: 5, free: [corners(HOUSE)] }); for (const z of [-55, -41.6]) unit(p, 5.8, 41.4, z - 0.45, z + 0.45, green, 0.26, GRAVEL);
  unit(p, ...HOUSE, green, 1.9, PLANT); sedum(f, HOUSE, green + 1.9, { cell: 1.7, seed: 9 }); unit(p, 26.6, 29.6, -48.4, -46.4, green + 1.9, 1.1, WHITE); unit(p, 21.4, 23.2, -49, -47.4, green, 1.3, WHITE); unit(p, 17.4, 18.6, -46.6, -45, green, 1, PLANT);
  unit(p, 22, 27.5, -15.7, -6.7, grey, 2.6, SHEET); unit(p, 17, 21.5, -15.8, -9, grey, 1.7, SHEET); unit(p, 24.8, 27, -10.8, -9.2, grey + 2.6, 0.8, WHITE); unit(p, 18.8, 20.4, -12.9, -11.3, grey + 1.7, 0.7, WHITE); for (const z of [-14.2, -12]) p.cyl(0.7, 0.7, 2.2, 14, PLANT, 29, grey + 1.1, z);
  sedum(f, [28, 41, -36.1, -23], low + 0.02, { cell: 1.7, seed: 13 }); unit(p, 15, 27, -34, -25, low, 0.12, PIT);
  const [, , front] = edges(base), n = front.n; for (const t of [15.2, 18.1, 21]) f.window(...at(front, t).map((v, i) => v + n[i] * 0.18), ...n, 0.05, 2.3, 3, { frame: DARK, bar: DARK, fw: 0.1, bars: [1, 0], depth: 0.02, lit: 1 });
  f.block(...at(front, 18.1), ...n, 10, 3.5, 3.8, 2.2, RUST);
}

/** Low roof over a ring: `h(x, z)` gives its height; `c` = a point on the ridge from where the whole ring is in sight. */
function topped(f, ring, y0, h, c, side, top) { for (const e of edges(ring)) wall(f, e, y0, h, side); lid(f, ring, c, h, top); }

/** Draken and Folkets Hus. +z looks south; the old house stands east (+x) of the tower, with a glazed passage between them. */
function draken(p, f, drop, ground) {
  const BRONZE = paint('#77604c', 'copper'), LIGHT = paint('#836a54', 'copper'), FIN = paint('#1f1b19', 0), STONE = paint('#b9babb', 'step'), BRICK = paint('#a9a597', 'brick'), TRIM = paint('#9c9584', 'step'), GREEN = paint('#6f877b', 'copper'), PLUM = paint('#4a3a37', 'copper'), SPOT = paint('#fff0d1', 42);
  const X0 = -8.9, X1 = 12.1, Z0 = -11.1, Z1 = 32, IN = -3.6, BACK = -4.9, YARD = 23.65, FOOT = 9, HANG = 18.8, CROWN = 91.6, TOP = 104, FLOORS = 23, h = (CROWN - HANG) / FLOORS, h0 = (HANG - FOOT) / 3;
  // The tower's walls: a window and a steel panel in each bay of a metre and a half, a dark fin beside some of them for a few storeys.
  // It is a slab with its long side to the east. The west side stands back behind its south end; the north end hangs out over the pavement.
  const shaft = edges([[IN, Z0], [X1, Z0], [X1, BACK], [X1, Z1], [X0, Z1], [X0, YARD], [IN, YARD], [IN, BACK]]), over = [0, 1, 7];
  shaft.forEach((e, s) => {
    const n = Math.round(e.len / 1.54), w = e.len / n, N = e.n, hangs = over.includes(s), glassy = s === 3 ? (i) => i > n - 4 : s === 4 ? (i) => i < 2 : () => false; // the south-west corner is all glass
    const put = (u, wide, y0, y1, d, hex) => f.block(...at(e, u), ...N, wide, y0, y1, d, hex);
    const from = hangs ? HANG : FOOT, low = hangs ? 0 : -3, level = (k) => HANG + k * (k < 0 ? h0 : h);
    const blank = (i, k) => n > 7 && (i - 4 - s - (hash01(s * 7 + i * 3 + (k >> 2)) < 0.4 ? 1 : 0)) % 9 === 0;
    for (let k = low; k < FLOORS; k++) {
      const y = level(k), y1 = level(k + 1);
      for (let i = 0; i < n; i++) {
        wall(f, { ...e, a: at(e, i * w), b: at(e, (i + 1) * w) }, y, y1, hash01(s * 977 + k * 61 + i * 17) < 0.36 ? ROOM : UNLIT);
        if (!glassy(i) && blank(i, k)) put((i + 0.5) * w, w * 0.62, y, y1, 0.08, PLUM);
      }
      if (hangs && !k) put(e.len / 2, e.len, y, y + 0.95, 0.14, BRONZE); else put(e.len / 2, e.len, y - 0.14, y + 0.14, 0.13, LIGHT);
    }
    for (let i = 0; i < n; i++) if (!glassy(i)) put(i * w + (i ? 0 : w * 0.15), w * (i ? 0.46 : 0.3), from, CROWN, 0.16, i % 2 ? BRONZE : LIGHT); else put(i * w, 0.12, from, CROWN, 0.1, BRONZE);
    put(e.len - w * 0.08, w * 0.16, from, CROWN, 0.16, BRONZE);
    for (let i = 1; i < n; i++) for (let k = low + Math.floor(hash01(s * 13 + i) * 5); k < FLOORS; k += 5 + Math.floor(hash01(s * 31 + i * 5 + k) * 7)) {
      if (glassy(i) || glassy(i - 1)) break; put(i * w + w * 0.27, 0.17, level(k), Math.min(CROWN, level(k + 2 + Math.floor(hash01(k * 3 + i * 11 + s) * 5))), 0.24, FIN);
    }
  });
  // Two high storeys of glass over the whole outline, so they stick out over the west side; then a brown band.
  const crown = rect(X0, X1, Z0, Z1), soffit = (hex, y, x0, x1, z0, z1) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0]);
  edges(crown).forEach((e, s) => {
    const n = Math.round(e.len / 1.54), w = e.len / n, put = (u, wide, y0, y1, d, hex) => f.block(...at(e, u), ...e.n, wide, y0, y1, d, hex);
    for (const [y0, y1] of [[CROWN + 0.8, CROWN + 4.6], [CROWN + 5.2, CROWN + 9]]) for (let i = 0; i < n; i += 2) wall(f, { ...e, a: at(e, i * w), b: at(e, Math.min(n, i + 2) * w) }, y0, y1, hash01(i + s * 5) < 0.75 ? LIT : UNLIT);
    put(e.len / 2, e.len, CROWN, CROWN + 0.8, 0.16, BRONZE); put(e.len / 2, e.len, CROWN + 4.6, CROWN + 5.2, 0.12, FIN); put(e.len / 2, e.len, CROWN + 9, TOP, 0.16, BRONZE);
    for (let i = 0; i <= n; i++) { put(Math.min(e.len - 0.06, Math.max(0.06, i * w)), 0.1, CROWN + 0.8, CROWN + 9, 0.1, BRONZE); if (i && i < n) put(i * w, 0.12, CROWN + 9, TOP, 0.24, FIN); }
  });
  soffit(LIGHT, CROWN, X0 - 0.14, IN, Z0 - 0.14, YARD);
  // The roof is white: joints across it, the rail of the window cleaners' crane, plant in the north-east and a sunken yard behind the east side.
  const PALE_ROOF = paint('#c9cdce', 'roofing'), GREY = paint('#8a9298', 0), deck = TOP - 0.7, block = (x0, x1, z0, z1, h, hex = WHITE) => unit(p, x0, x1, z0, z1, deck, h, hex);
  lid(f, crown, [1.6, 10], deck, PALE_ROOF); parapet(f, crown, () => deck, 0.7, BRONZE);
  for (const z of [-5, 6.7, 17.3]) block(X0 + 0.35, 2.2, z - 0.06, z + 0.06, 0.08, GREY); for (const x of [-0.4, 2.2]) block(x - 0.06, x + 0.06, -10.4, 31.4, 0.1, GREY);
  block(0.2, 1.6, -9, -5.6, 2, GREY); block(0.4, 1.4, -3.6, -1.4, 1.2, GREY); block(4.4, 11.4, -9.6, -6.4, 0.9); block(5.2, 6.8, -8.8, -7.2, 1.7, GREY); block(8.4, 9.8, -8.6, -7.4, 1.6, GREY); block(4.4, 11.4, -2.6, 4.8, 0.7);
  const yard = rect(4.6, 11.6, 6.4, 16.2); f.quad(PIT, ...yard.map(([x, z]) => [x, deck + 0.04, z]), [0, 1, 0]); block(5.4, 10.6, 6.9, 7.9, 0.3, GREY); block(6, 7.6, 9, 11.4, 0.3, GREY);
  block(4, 11.5, 19.4, 28.4, 1.2); block(-8.3, -1.6, 26.4, 31.4, 1); block(-7.6, -6.6, 24.6, 25.4, 0.7, GREY); block(-4.4, -3.4, 24.8, 25.6, 0.7, GREY);
  // Under the overhang to the north: three storeys of the same steel set back, flush with the stone below; small lamps in the ceiling.
  soffit(LIGHT, HANG, IN, X1, Z0, BACK);
  for (let i = 0; i < 5; i++) for (const z of [-9.6, -6.6]) p.box(0.22, 0.04, 0.22, SPOT, -2 + i * 3.1, HANG - 0.02, z);
  const inner = { a: [IN, BACK], b: [X1, BACK], len: X1 - IN, n: [0, -1] }; wall(f, inner, FOOT, HANG, BRONZE);
  for (const y of [FOOT + 0.45, FOOT + 3.7, FOOT + 6.95]) f.row(inner, 10, y, 0.75, 2.4, { frame: FIN, fw: 0.05, out: 0.03, depth: 0.12, bars: [0, 0], lit: 0.4 });
  // The foot: smooth pale stone up to the old house, few openings.
  const stone = [[IN, BACK], [18.95, BACK], [18.95, 35.8], [X0, 35.8], [X0, YARD], [IN, YARD]], glass = { frame: DARK, bar: DARK, fw: 0.08, out: 0.03, depth: 0.12, bars: [1, 0], lit: 1 };
  f.walls(stone, -drop, FOOT, STONE); lid(f, stone, [5, 28], FOOT, FELT); f.band([[X1, BACK], [18.95, BACK], [18.95, 35.8], [X1, 35.8]], FOOT, FOOT + 0.25, 0.02, STONE);
  for (const [x, y, w, hh, bars] of [[4.35, 3.3, 0.9, 3.7, 0], [-0.45, 3.3, 0.9, 3.7, 0], [3.2, 1, 3.3, 1.5, 0], [-0.4, 0.05, 0.9, 2.2, 0], [6.4, 0.05, 1.1, 2.4, 1], [8.2, 0.05, 0.9, 2.4, 0], [14.2, 0.05, 1.5, 2.6, 1], [17, 0.05, 3.4, 2.6, 3], [17, 4, 3.2, 3.9, 2]]) f.window(x, BACK, 0, -1, y, w, hh, { ...glass, bars: [bars, 0] });
  for (let x = IN + 1.4; x < 18; x += 1.4) f.block(x, BACK, 0, -1, 0.02, 7.95, FOOT, 0.005, DARK); f.block(7.7, BACK, 0, -1, 22.5, 7.93, 7.95, 0.005, DARK); f.block(4.8, BACK, 0, -1, 16.8, 2.75, 2.77, 0.005, DARK);
  // Slabs under the overhang, as far as the old house stands out.
  const SLAB = paint('#b4b3ae', 'paving'), low = Z0 - 0.4, y = (x, z) => ground(x, z) + 0.05; p.bare([X0, low], [18.7, low], [18.9, BACK], [X0, BACK]);
  for (let i = 0; i < 18; i++) for (let k = 0; k < 4; k++) {
    const a = X0 + (i * (18.7 - X0)) / 18, b = X0 + ((i + 1) * (18.7 - X0)) / 18, c = low + (k * (BACK - low)) / 4, d = low + ((k + 1) * (BACK - low)) / 4;
    f.quad(SLAB, [a, y(a, c), c], [b, y(b, c), c], [b, y(b, d), d], [a, y(a, d), d], [0, 1, 0]);
  }

  // Folkets Hus: yellow-grey brick, five storeys of square white windows, a green top storey set back.
  const PALE = paint('#b4a583', 'ochre'), SAND = paint('#c8bd9e', 'ochre'), MINT = paint('#a9c0b4', 'copper'), METAL = paint('#c6cbcc', 0), ZINC = paint('#868d8a', 'roofing');
  const o = { frame: WHITE, bar: WHITE, fw: 0.09, out: 0.04, depth: 0.16, bars: [1, 0], lit: 0.35 }, shop = { ...glass, bars: [2, 0], lit: 0.8 };
  const windows = (ring, floors, step, seen, street) => {
    for (const e of edges(ring)) {
      if (e.len < 2.4 || !seen(e)) continue; const n = Math.max(1, Math.round(e.len / 3.3));
      for (let k = 1; k < floors; k++) f.row(e, n, 1.75 + k * step, 1.75, 1.75, o);
      if (street?.(e)) f.row(e, Math.max(1, Math.round(n / 1.5)), 0.55, 3.2, 2.6, shop); else f.row(e, n, 1.5, 1.6, 1.6, o);
    }
  };
  const flat = (ring, y, side) => { f.walls(ring, -drop, y, side); f.band(ring, y, y + 0.4, 0.15, TRIM); p.prism(ring, y + 0.1, y + 0.2, TRIM, FELT); };
  const house = [[18.9, -4.9], [18.6, -11.2], [33.5, -11.4], [33.5, -12.4], [50.6, -12.6], [50.6, -11.7], [62.3, -11.8], [62.7, 21.8], [18.95, 22.4]];
  flat(house, 18, BRICK); windows(house, 5, 3.45, (e) => e.n[1] < 0.5 && (e.n[0] > -0.5 || e.a[1] < -4.8 && e.b[1] < -4.8), (e) => e.n[0] > 0.5);
  for (const e of edges(house)) if (e.n[1] > 0.5) for (let k = 3; k < 5; k++) f.row(e, 13, 1.75 + k * 3.45, 1.75, 1.75, o); // over the low roof behind it
  const attic = [[22, -8.5], [59, -8.5], [59.3, 19.2], [22, 19.6]]; f.walls(attic, 18, 21.6, GREEN); p.prism(p.grow(attic, 0.4), 21.5, 21.8, GREEN, FELT);
  for (const e of edges(attic)) f.row(e, Math.round(e.len / 3.3), 19.2, 1.75, 1.5, o);
  p.box(14, 2.6, 7, GREEN, 40, 23, 2);
  // Two storeys between it and the high house, whose nine storeys carry a white machine room.
  const shops = [[18.95, 22.4], [62.7, 21.8], [59.2, 33.6], [52.4, 33.9], [25.9, 34.3], [25.9, 35.7], [18.95, 35.8]]; flat(shops, 9.6, BRICK); windows(shops, 2, 4.4, (e) => e.n[0] > 0.5, () => true);
  const high = [[25.9, 34.3], [52.4, 33.9], [52.7, 58.7], [26.2, 59]]; flat(high, 30.6, PALE);
  edges(high).forEach((e, s) => {
    const n = Math.round(e.len / 3.1), first = [3, 0, 0, 5][s];
    for (let k = first; k < 9; k++) if (k) f.row(e, n, 1.35 + k * 3.35, 2.1, 1.7, { ...o, bars: [1, 0] }); else f.row(e, Math.round(n / 1.5), 0.55, 3.2, 2.5, shop);
  });
  f.walls(rect(33, 45.8, 40, 50.6), 30.6, 34, METAL); p.prism(rect(32.8, 46, 39.8, 50.8), 33.9, 34.1, METAL, FELT);
  // West of it four storeys, and on their middle a shallow roof of pale green sheet.
  const wide = [[26, 35.8], [26, 54.8], [7.5, 54.9], [6.1, 62.2], [1.6, 63.6], [-3.5, 63.2], [-7.2, 61.1], [-7.5, 58.5], [-7.4, 54.9], [-30.1, 54.9], [-29.6, 35.8]];
  flat(wide, 15.2, PALE); windows(wide, 4, 3.55, (e) => e.n[1] > 0.2 || e.len < 8 && e.a[1] > 54, (e) => e.len > 9);
  const hall = [[25.9, 36.4], [25.9, 51.9], [-26, 51.9], [-26, 36.4]], ridge = (y, z0, z1, rise) => (x, z) => y + rise * (1 - Math.abs(z - (z0 + z1) / 2) / ((z1 - z0) / 2));
  for (const half of [[hall[0], [25.9, 44.15], [-26, 44.15], hall[3]], [[25.9, 44.15], hall[1], hall[2], [-26, 44.15]]]) topped(f, half, 15.2, ridge(17, 36.4, 51.9, 1.6), [0, 44.15], MINT, MINT);
  // The two storeys along the west street, a lean-to, and the four storeys at their north end.
  const west = [[-47.4, 18.8], [-29, 19.5], [-30.2, 59.7], [-48.4, 59.2]], top = [[-42, 25], [-34.5, 25], [-35.6, 53.5], [-43, 53.5]];
  f.walls(west, -drop, 9, SAND); f.slope(p.grow(west, 0.25), top, 8.95, 12, ZINC); lid(f, top, [-39, 40], 12, ZINC); windows(west, 2, 4.2, (e) => e.n[0] < -0.5 || e.n[1] > 0.5);
  const lean = [[-49.1, 22.2], [-47.4, 22.2], [-48.2, 52.3], [-49.6, 52.4]]; for (const e of edges(lean)) wall(f, e, -drop, 3.4, SAND); lid(f, p.grow(lean, 0.1), [-48.6, 37], (x) => 3.45 + (x + 49.6) * 0.3, MINT);
  const corner = [[-48.4, 59.2], [-41.8, 59.4], [-42.3, 65.5], [-44.2, 65.2], [-47.1, 63.8]]; flat(corner, 3.6, SAND);
  const north = [[-47, 11], [-28.7, 11.7], [-29, 19.5], [-47.3, 18.8]]; flat(north, 16, SAND); windows(north, 4, 3.75, (e) => e.n[1] < -0.5 || e.n[0] < -0.5);
  for (const e of edges(north)) if (e.n[1] > 0.5) f.row(e, 5, 13, 1.75, 1.75, o); else if (e.n[0] > 0.5) f.row(e, 2, 13.2, 1.75, 1.6, o);
  // The cinema: brick under a gable roof of the same pale green, two low roofs behind it, and a wall across the gap to the tower.
  const pitch = (x, z) => 13 - (z < 12 ? (12 - z) * 0.36 : (z - 12) * 0.4), a = [-8.9, 12], b = [-28.8, 12];
  topped(f, [b, [-43, 11.6], [-42.8, 8.4], [-40.5, 7.5], [-40.1, 5.6], [-33.8, 5.5], [-27.4, 4.1], [-8.9, 4.3], a], -drop, pitch, [-26, 12], BRICK, MINT);
  topped(f, [b, a, [-8.9, 19.3], [-29, 19.5]], 5, pitch, [-20, 12], BRICK, MINT);
  for (const [x, z, n, len] of [[-18.2, 4.2, 5, 18]]) f.row({ a: [x - len / 2, z], b: [x + len / 2, z], len, n: [0, -1] }, n, 1.4, 1.6, 1.4, o);
  topped(f, [[-8.9, 19.3], [-8.95, 35.8], [-29.6, 35.8], [-29, 19.5]], 5, () => 9.4, [-20, 28], BRICK, ZINC);
  const gate = { a: [X0, 4.3], b: [IN, 4.3], len: IN - X0, n: [0, -1] }; wall(f, gate, -drop, 4, BRICK); f.block(...at(gate, 2.65), 0, -1, 5.3, 4, 4.2, 0.12, TRIM); f.window(...at(gate, 2.65), 0, -1, 0, 1.7, 2.4, { frame: TRIM, fw: 0.1, out: 0.03, depth: 0.14, bars: [0, 0], lit: 0 });
  f.quad(FELT, [X0, 3.9, 4.3], [IN, 3.9, 4.3], [IN, 3.9, YARD], [X0, 3.9, YARD], [0, 1, 0]);
}
