// The amusement park's hotel on Södra Vägen: a star of five arms, each dressed as houses of its own. Towards the forecourt in the
// south-west tan brick on a foot of rough granite; the north arm olive and pink plaster under a green roof storey with a terrace on it; the
// south-east arm rusty steel; the east arm white and orange plaster under a hipped roof of red sheet. In the corner between the west and north
// arms a pavilion with a glass cupola (a carousel stands inside), in the one between the north and east arms a low hall over open ground.
// Heights: the city's survey (roof edges 28.7 m above the door, the north arm 27.0, the foot's ledge 7.1, the hall 6.8), with the nine storeys that
// are published: two in the foot, six of brick, one on the roof. Outline from the map, roofs from the air (2025), walls and windows off photos of
// 2023 (looked at only). Guesses: the far sides of the north and east arms, the walls of the pavilion and of the hall, how high the red roof and the
// middle rise. No names or logos: the sign only says HOTEL.
// Local frame: metres from (1604, 1716), x east, z south.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, lid, LIT, wall } from './facade.js';
import { body, leaves, shrub } from './planters.js';

const TAN = paint('#c2ae94', 'brick'), GREY = paint('#a09a92', 'brick'), ARCH = paint('#cbbba2', 0), STRING = paint('#5f574f', 0), PALE = paint('#cdc8ba', 0), CORNICE = paint('#a89c8a', 0);
const ROUGH = paint('#a3a5a7', 'granite'), SMOOTH = paint('#b9bbbc', 0), LEDGE = paint('#94928e', 0), BLIND = paint('#b1a593', 0), SASH = paint('#6f726c', 0), BLACK = paint('#1f2224', 0), IRON = paint('#85888a', 0);
const OLIVE = paint('#a9a78c', 'ochre'), LISENE = paint('#cbc8b2', 'ochre'), PINK = paint('#cfc3b9', 'ochre'), WHITE = paint('#cfccc5', 'ochre'), MANSARD = paint('#3a5850', 'copper'), PINE = paint('#2c4038', 0), WINE = paint('#6e3436', 0);
const RUST = paint('#8a5f4b', 'ochre'), SEAM = paint('#67402f', 0), ORANGE = paint('#b08a74', 'ochre'), BASE = paint('#a08f86', 'brick'), CONCRETE = paint('#a7a6a0', 0), ZINC = paint('#8d9399', 'copper'), FLAT = paint('#6c6f70', 0), SHEET = paint('#9ba19e', 'copper'), TILE = paint('#8d5b55', 'copper'), SEDUM = paint('#76704a', 0), BROWN = paint('#665348', 0), DECK = paint('#b9b0a4', 0), PATH = paint('#a08b80', 0), GOLD = paint('#dcb75c', 0), OAK = paint('#6d4634', 'wood'), RED = paint('#b03a3a', 0), LEAF = paint('#56663f', 0), EARTH = paint('#5d5347', 0), KERB = paint('#a09f9b', 0), STONE = paint('#93897f', 0);

const O = [1604, 1716], OUT = [[1614.8, 1732.9], [1628, 1750.7], [1614.7, 1760.4], [1601, 1743.3], [1586.6, 1763], [1571.2, 1751.8], [1580.2, 1739.5], [1577.2, 1730.1], [1563, 1725.4], [1568.9, 1707.5], [1584.8, 1712.5], [1591.6, 1707.7],
  [1591.9, 1664.4], [1609.9, 1664.8], [1610, 1686], [1615.4, 1686.1], [1615.4, 1691.8], [1619.9, 1690.6], [1626.1, 1710.1], [1652.9, 1701.6], [1658.4, 1718.9]].map(([x, z]) => [x - O[0], z - O[1]]);
const FOOT = 7.1, STOREY = 3.3, FLOORS = 6, TOP = 28.7, MID = [-1, 4], floor = (k) => FOOT + STOREY * k;
const EAVE = floor(5), TERRACE = 26.9; // the north arm: its top storey stands in the green roof
const local = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const PAVILION = local([[1573.1, 1708.8], [1575.1, 1702.4], [1585.2, 1695], [1591.8, 1695], [1591.6, 1707.7], [1584.8, 1712.5]]), CUPOLA = local([[1584.6, 1703.2]])[0];
const HALL = local([[1610.2, 1671.6], [1628.1, 1671.7], [1628, 1709.4], [1610.2, 1715.1]]), HALL_FLOOR = 1, HALL_TOP = 6.8, CANOPY = local([[1647.7, 1701.2], [1630.2, 1706.9], [1629.1, 1703.3], [1646.6, 1697.7]]);

/** The ring with every wall moved in by its own distance. */
function inset(ring, by) {
  const E = edges(ring).map((e, i) => ({ n: e.n, c: e.n[0] * e.a[0] + e.n[1] * e.a[1] - by(i) }));
  return ring.map((_, i) => { const a = E[(i + ring.length - 1) % ring.length], b = E[i], d = a.n[0] * b.n[1] - a.n[1] * b.n[0]; return [(a.c * b.n[1] - b.c * a.n[1]) / d, (a.n[0] * b.c - b.n[0] * a.c) / d]; });
}
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
const spread = (len, pitch, margin = 1.4) => { const n = Math.max(1, Math.round((len - margin * 2) / pitch)); return Array.from({ length: n + 1 }, (_, i) => margin + ((len - margin * 2) * i) / n); };

function railing(p, pts, y, h = 1, pitch = 0.18) {
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / pitch)); for (const v of [0.08, h]) p.limb([a[0], y + v, a[1]], [b[0], y + v, b[1]], 0.02, 0.02, IRON, 4); for (let k = 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; p.limb([x, y, z], [x, y + h, z], 0.011, 0.011, IRON, 3); } }
}
function balcony(p, f, e, t, y, w, out = 0.85) { f.block(...on(e, t), ...e.n, w, y - 0.16, y, out, LEDGE); railing(p, [on(e, t - w / 2 + 0.05), on(e, t - w / 2 + 0.05, out - 0.05), on(e, t + w / 2 - 0.05, out - 0.05), on(e, t + w / 2 - 0.05)], y); }
/** Low gable over a window. */
function gable(f, e, t, y, w) {
  const c = on(e, t), N = [e.n[0], 0, e.n[1]], P = (u, v, d) => [c[0] + e.n[1] * u + e.n[0] * d, y + v, c[1] - e.n[0] * u + e.n[1] * d];
  f.block(...c, ...e.n, w, y, y + 0.1, 0.16, PALE); f.tri(PALE, P(-w / 2, 0.1, 0.07), P(w / 2, 0.1, 0.07), P(0, 0.42, 0.07), N);
  for (const s of [-1, 1]) { f.quad(PALE, P((s * w) / 2, 0.1, 0.18), P(0, 0.42, 0.18), P(0, 0.55, 0.18), P((s * w) / 2, 0.23, 0.18), N); f.quad(PALE, P((s * w) / 2, 0.23, 0.18), P(0, 0.55, 0.18), P(0, 0.55, 0), P((s * w) / 2, 0.23, 0), [0, 1, 0]); }
}
/** Round head over a window: a blind half disc in a ring of brick. */
function head(f, e, t, y, r, hex, rim) {
  const c = on(e, t), N = [e.n[0], 0, e.n[1]], P = (i, q, d) => { const a = (Math.PI * i) / 8, u = Math.cos(a) * q; return [c[0] + e.n[1] * u + e.n[0] * d, y + Math.sin(a) * q, c[1] - e.n[0] * u + e.n[1] * d]; };
  for (let i = 0; i < 8; i++) { if (hex) f.tri(hex, P(i, r, 0.02), P(i + 1, r, 0.02), [c[0] + e.n[0] * 0.02, y, c[1] + e.n[1] * 0.02], N); f.quad(rim, P(i, r, 0.045), P(i + 1, r, 0.045), P(i + 1, r + 0.24, 0.045), P(i, r + 0.24, 0.045), N); }
}
/** HOTEL in raised gold strokes, `h` high, its middle at `t` along the wall. */
function sign(p, e, t, y, h) {
  const w = h * 0.62, gap = h * 0.24, S = { H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], O: Array.from({ length: 10 }, (_, i) => [i, i + 1].flatMap((k) => { const a = (k / 10) * Math.PI * 2; return [0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5]; })), T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], L: [[0, 0, 0, 1], [0, 0, 1, 0]] };
  [...'HOTEL'].forEach((l, i) => { const u = (i - 2) * (w + gap) - w / 2, P = (a, b) => { const q = on(e, t - (u + a * w), 0.36); return [q[0], y + b * h, q[1]]; }; for (const [a, b, c, d] of S[l]) p.limb(P(a, b), P(c, d), h * 0.09, h * 0.09, GOLD, 6); });
}

/** Six storeys of tan brick. */
function brick(p, f, e, { blind = [], balconies = [] }) {
  const T = spread(e.len, 3.15, 1.75), mid = on(e, e.len / 2);
  wall(f, e, FOOT, TOP, TAN); f.block(...mid, ...e.n, e.len, FOOT, FOOT + 1.05, 0.025, GREY);
  for (const [y, h] of [[1.35, 0.1], [1.62, 0.1], [2.05, 0.26], [2.5, 0.08]]) f.block(...mid, ...e.n, e.len, FOOT + y, FOOT + y + h, 0.02, GREY);
  f.block(...mid, ...e.n, e.len, floor(2) - 0.12, floor(2) + 0.14, 0.1, STRING); f.block(...mid, ...e.n, e.len, floor(5) + 1.4, floor(5) + 1.55, 0.02, STRING);
  for (const t of [0.3, e.len - 0.3]) f.block(...on(e, t), ...e.n, 0.6, FOOT, TOP - 0.9, 0.05, GREY);
  T.forEach((t, i) => {
    const q = on(e, t), W = 1.3, no = blind.includes(i);
    if (no) { f.block(...q, ...e.n, W, FOOT + 0.3, FOOT + 1.95, 0.035, GREY); head(f, e, t, FOOT + 1.95, W / 2, GREY, ARCH); for (const k of [1, 2, 3, 4]) { const y = floor(k) + 0.6; for (const s of [-1, 1]) { f.block(...on(e, t + s * (W / 2 + 0.05)), ...e.n, 0.1, y, y + 1.9, 0.06, PALE); f.block(...q, ...e.n, W + 0.2, y + (s > 0 ? 1.85 : 0), y + (s > 0 ? 1.95 : 0.1), 0.06, PALE); } if (k < 3) gable(f, e, t, y + 1.95, W + 0.5); } return; }
    f.window(...q, ...e.n, FOOT + 0.32, W, 1.63, { frame: ARCH, bar: SASH, fw: 0.2, out: 0.03, bars: [1, 1], depth: 0.22, lit: 0.5 }); head(f, e, t, FOOT + 1.98, W / 2, BLIND, ARCH);
    for (const k of [1, 2, 3, 4]) {
      const door = k === 4 && balconies.includes(i), y = floor(k) + (door ? 0.05 : 0.6), h = door ? 2.55 : 2;
      f.window(...q, ...e.n, y, W, h, { frame: PALE, bar: SASH, fw: 0.15, out: 0.07, bars: [1, 1], depth: 0.22, lit: 0.5 });
      if (k < 3) gable(f, e, t, y + h + 0.14, W + 0.6); else f.block(...q, ...e.n, W + 0.5, y + h + 0.12, y + h + 0.26, 0.17, PALE);
      if (door) balcony(p, f, e, t, floor(4), 1.9);
    }
    f.window(...q, ...e.n, floor(5) + 0.5, W, 1.55, { frame: SASH, bar: SASH, fw: 0.07, out: 0.03, bars: [1, 1], depth: 0.22, lit: 0.5 });
  });
}
/** The cut corners: glass doors with a balcony on every floor, between grey brick. */
function cut(p, f, e) {
  wall(f, e, FOOT, TOP, TAN); const c = e.len / 2;
  for (const s of [-1, 1]) f.block(...on(e, c + s * 1.85), ...e.n, 0.95, FOOT, TOP - 0.9, 0.04, GREY);
  for (let k = 0; k < FLOORS; k++) {
    f.window(...on(e, c), ...e.n, floor(k) + 0.05, 2.5, 2.55, { frame: SASH, bar: SASH, fw: 0.1, out: 0.04, bars: [2, 1], depth: 0.2, lit: 0.6 }); if (k > 0) balcony(p, f, e, c, floor(k), 3.3, 0.9);
    for (const s of [-1, 1]) if (e.len > 6) f.window(...on(e, c + s * 3), ...e.n, floor(k) + 0.6, 0.95, 1.85, { frame: PALE, bar: SASH, fw: 0.12, out: 0.05, bars: [1, 1], depth: 0.2, lit: 0.5 });
  }
}
const ARCHED = { frame: SMOOTH, bar: BLACK, fw: 0.3, out: 0.06, bars: [3, 2], arch: true, depth: 0.4, lit: 0.9 };
/** Granite foot with its arches: [t, width, door]. */
function foot(f, e, drop, ground, arches) {
  wall(f, e, -drop, FOOT, ROUGH); f.block(...on(e, e.len / 2), ...e.n, e.len, FOOT - 0.34, FOOT, 0.24, LEDGE); f.block(...on(e, e.len / 2), ...e.n, e.len, FOOT - 0.5, FOOT - 0.34, 0.12, LEDGE);
  for (const t of [0.35, e.len - 0.35]) for (let y = -drop; y < FOOT - 0.9; y += 0.9) f.block(...on(e, t), ...e.n, 0.7, y + 0.03, y + 0.87, 0.045, SMOOTH);
  for (const [t, w, door] of arches) { const q = on(e, t), g = Math.max(-drop, ground(...on(e, t, 0.8))), y = g + (door ? 0.05 : 0.7), top = Math.min(FOOT - 1.1, g + 4.9); f.window(...q, ...e.n, y, w, top - y, { ...ARCHED, bars: [w > 2.5 ? 4 : 2, 2] }); }
}

/** Plain storeys: windows at `at` in every floor, `o` as they look. */
function storeys(f, e, at, from, to, w, h, sill, o) { for (let k = from; k <= to; k++) for (const t of at) f.window(...on(e, t), ...e.n, floor(k) + sill, w, h, { fw: 0.08, out: 0.03, depth: 0.2, lit: 0.5, bars: [1, 1], ...o }); }
/** Part of a wall, from t0 to t1. */
const part = (e, t0, t1) => ({ a: on(e, t0), b: on(e, t1), n: e.n, len: t1 - t0 });

function olive(p, f, e, drop) {
  wall(f, e, -drop, EAVE, OLIVE); f.block(...on(e, e.len / 2), ...e.n, e.len, -drop, 0.9, 0.06, CONCRETE); f.block(...on(e, e.len / 2), ...e.n, e.len, FOOT - 0.3, FOOT, 0.1, LISENE);
  const bays = Math.max(1, Math.round(e.len / 6.6)), w = e.len / bays, green = { frame: OLIVE, bar: PINE, bars: [1, 3], fw: 0.06 };
  for (let i = 0; i <= bays; i++) f.block(...on(e, Math.min(e.len - 0.35, Math.max(0.35, i * w))), ...e.n, 0.7, FOOT, EAVE - 0.3, 0.07, LISENE);
  for (let i = 0; i < bays; i++) {
    const m = (i + 0.5) * w, at = [m - w * 0.22, m + w * 0.22]; storeys(f, e, at, -1, 4, 1.2, 1.8, 0.8, green);
    if (i % 2 === 1 || bays < 3) { const k = i % 4 === 1 ? 3 : 1; balcony(p, f, e, m, floor(k) + 0.3, w * 0.72, 0.8); for (const t of at) head(f, e, t, floor(4) - 0.65, 0.62, null, LISENE); }
  }
  if (e.len > 15) { const c = (Math.floor(bays / 2) + 0.5) * w, P = (u, y, d) => { const q = on(e, c + u, d); return [q[0], y, q[1]]; }, N = [e.n[0], 0, e.n[1]], h = w * 0.95; // painted gable over the middle
    f.quad(OLIVE, P(-h, EAVE - 0.1, 0.35), P(h, EAVE - 0.1, 0.35), P(h, EAVE + 0.55, 0.35), P(-h, EAVE + 0.55, 0.35), N); f.tri(OLIVE, P(-h, EAVE + 0.55, 0.35), P(h, EAVE + 0.55, 0.35), P(0, EAVE + 1.5, 0.35), N); f.block(...on(e, c), ...e.n, h * 2, EAVE - 0.3, EAVE - 0.1, 0.42, LISENE);
    for (const s of [-1, 1]) { f.quad(LISENE, P(s * h, EAVE + 0.5, 0.42), P(0, EAVE + 1.45, 0.42), P(0, EAVE + 1.7, 0.42), P(s * h, EAVE + 0.75, 0.42), N); f.quad(MANSARD, P(s * h, EAVE + 0.76, 0.42), P(0, EAVE + 1.71, 0.42), P(0, EAVE + 1.71, -1.4), P(s * h, EAVE + 0.76, -1.4), [0, 1, 0]); for (let k = 0; k < 9; k++) { const u = s * (0.7 + k * 0.42), v = EAVE + 0.52 + Math.sin(k * 1.1) * 0.2, V = s * (0.7 + (k + 1) * 0.42), b = EAVE + 0.52 + Math.sin((k + 1) * 1.1) * 0.2; if (Math.abs(V) < h - 1.2) p.limb(P(u, v, 0.38), P(V, b, 0.38), 0.07, 0.05, LISENE, 5); } }
  }
}
function pink(f, e, drop, top = EAVE) {
  wall(f, e, -drop, top, PINK); f.block(...on(e, e.len / 2), ...e.n, e.len, -drop, 0.9, 0.06, CONCRETE);
  if (e.len > 3) storeys(f, e, spread(e.len, 3.2, Math.min(1.8, e.len / 2 - 0.01)), -1, top > EAVE ? 5 : 4, 1.2, 1.8, 0.8, { frame: WHITE, fw: 0.2, bar: WINE, bars: [1, 1] });
}
function rusty(f, e, drop, blind) {
  wall(f, e, -drop, TOP + 0.5, RUST); f.block(...on(e, e.len / 2), ...e.n, e.len, -drop, 1.1, 0.05, CONCRETE);
  for (let y = 2.6; y < TOP; y += STOREY / 2) f.block(...on(e, e.len / 2), ...e.n, e.len, y, y + 0.03, 0.012, SEAM);
  const at = spread(e.len, 3.4, 2); for (const t of at) for (const d of [-1.1, 1.1]) f.block(...on(e, Math.min(e.len - 0.1, t + d)), ...e.n, 0.03, 1.1, TOP + 0.4, 0.012, SEAM);
  if (!blind) storeys(f, e, at, -1, 5, 1.35, 1.85, 0.75, { frame: SEAM, bar: PALE, bars: [1, 2], fw: 0.06 });
}
function white(f, e, drop, ground, hex = WHITE) {
  wall(f, e, -drop, 3.4, BASE); wall(f, e, 3.4, TOP, hex); f.block(...on(e, e.len / 2), ...e.n, e.len, 3.3, 3.55, 0.14, LEDGE); f.block(...on(e, e.len / 2), ...e.n, e.len, TOP - 0.3, TOP + 0.05, 0.4, WINE);
  const at = spread(e.len, 3.3, 1.9); storeys(f, e, at, -1, 5, 1.25, 1.85, 0.8, { frame: hex, bar: WINE, fw: 0.08 });
  for (const y of [0.9, -2.4]) for (const t of at) if (ground(...on(e, t, 0.8)) < y - 0.7) f.window(...on(e, t), ...e.n, y, 1.35, 1.6, { frame: BASE, bar: BLACK, fw: 0.05, out: 0.02, bars: [1, 1], depth: 0.25, lit: 0.5 });
}

/** Where the line a-b meets the line c-d. */
function cross(a, b, c, d) { const [ux, uz, vx, vz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]], t = ((c[0] - a[0]) * vz - (c[1] - a[1]) * vx) / (ux * vz - uz * vx); return [a[0] + ux * t, a[1] + uz * t]; }

/** The north arm: a storey behind steep green sheet, a terrace on it; `N` is its ring from the south-west corner on. */
function northRoof(p, f, N) {
  const rim = inset(N, (i) => (i === 3 ? 0 : -0.45)), up = inset(N, (i) => (i === 3 ? 0 : 1)), top = TERRACE + 0.12, open = edges(N).slice(0, 3);
  open.forEach((e, i) => { const j = i + 1, q = (h, a, b, y, v, n) => f.quad(h, [a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], v, b[j][1]], [b[i][0], v, b[i][1]], n); q(MANSARD, rim, up, EAVE + 0.12, top, [e.n[0], 0.5, e.n[1]]); q(PINE, N, rim, EAVE - 0.1, EAVE - 0.1, [0, -1, 0]); q(PINE, rim, rim, EAVE - 0.1, EAVE + 0.12, [e.n[0], 0, e.n[1]]); });
  f.quad(DECK, ...up.map(([x, z]) => [x, TERRACE, z]), [0, 1, 0]); const [w, , e] = up, z0 = up[1][1], x = (w[0] + e[0]) / 2 - 2.6;
  f.quad(PATH, [x - 1, TERRACE + 0.02, z0 + 1], [x + 1, TERRACE + 0.02, z0 + 1], [x + 1, TERRACE + 0.02, z0 + 30], [x - 1, TERRACE + 0.02, z0 + 30], [0, 1, 0]);
  railing(p, [up[0], up[1], up[2], up[3]], top - 0.05, 1.05, 0.9);
  const box = (ring, h, hex, lidHex) => { const r = local(ring), c = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2]; f.walls(r, TERRACE, TERRACE + h, hex); lid(f, r, c, TERRACE + h, lidHex); };
  box([[1602.8, 1672.2], [1608.6, 1672.2], [1608.6, 1680.4], [1602.8, 1680.4]], 3, WHITE, SHEET); box([[1598, 1690.6], [1601.7, 1690.6], [1601.7, 1699.6], [1598, 1699.6]], 2.8, WHITE, SHEET); // bar, stairs
  for (const [a, b] of local([[1594, 1696.4], [1607.2, 1698.6], [1606, 1691.8]])) { p.limb([a, TERRACE, b], [a, TERRACE + 0.7, b], 0.9, 1.15, OAK, 10); p.box(0.9, 0.9, 0.8, LEAF, a, TERRACE + 1.15, b); }
  const east = [1, 2.8, 17.5, 18.75, 20, 28.7, 29.8, 31.1]; // between the bar, the stairs and the tubs
  for (let i = 0; i < 20; i++) { const west = i < 12, a = west ? w[0] + 1.2 + (i % 2) * 2 : e[0] - 1.6 - (i % 2) * 2.2, b = z0 + 2 + (west ? i * 2.5 : east[i - 12]); p.box(0.7, 0.05, 0.7, WHITE, a, TERRACE + 0.72, b); p.box(0.08, 0.7, 0.08, BLACK, a, TERRACE + 0.35, b); for (const s of [-1, 1]) p.box(0.45, 0.45, 0.45, i % 5 < 2 ? RED : BLACK, a, TERRACE + 0.23, b + s * 0.72); }
  f.quad(PINK, ...[[N[0], EAVE], [N[3], EAVE], [N[3], TOP + 0.3], [N[0], TOP + 0.3]].map(([[x, z], y]) => [x, y, z]), [0, 0, -1]); // the step up to the middle
  // Lean-to of red sheet against it.
  const [sw, se] = [N[0], N[3]], at = (q, z, y) => [q[0] + (q === sw ? 0.9 : -0.9), y, z - O[1]], [lo, hi] = [TERRACE + 3.2, TOP + 3.7];
  f.quad(ZINC, at(sw, 1702, TERRACE), at(se, 1702, TERRACE), at(se, 1702, lo), at(sw, 1702, lo), [0, 0, -1]); f.quad(TILE, at(sw, 1701.7, lo), at(se, 1701.7, lo), at(se, 1710.2, hi), at(sw, 1710.2, hi), [0, 1, -0.3]);
  for (const [q, n] of [[sw, -1], [se, 1]]) f.quad(ZINC, at(q, 1702, TERRACE), at(q, 1710.2, TERRACE), at(q, 1710.2, hi), at(q, 1702, lo), [n, 0, 0]);
}
/** The east arm: red sheet with standing seams, hipped at the far end, with hatches in both slopes. */
function eastRoof(p, f, E) {
  const [n, e, s] = [E[13], E[14], E[15]], O1 = 0.5, y0 = TOP + 0.08, rise = 5, half = e.len / 2;
  const g = cross(on(n, 0, O1), on(n, 1, O1), on(e, 0, O1), on(e, 1, O1)), h = cross(on(e, 0, O1), on(e, 1, O1), on(s, 0, O1), on(s, 1, O1)), west = s.len - 0.5, a = on(n, n.len - west, O1), d = on(s, west, O1);
  const mid = (u) => on(e, half, -u), hip = mid(half), end = mid(west), P = ([x, z], y) => [x, y, z], top = y0 + rise;
  f.quad(TILE, P(a, y0), P(g, y0), P(hip, top), P(end, top), [n.n[0], 1.5, n.n[1]]); f.quad(TILE, P(d, y0), P(h, y0), P(hip, top), P(end, top), [s.n[0], 1.5, s.n[1]]); f.tri(TILE, P(g, y0), P(h, y0), P(hip, top), [e.n[0], 1.5, e.n[1]]); f.tri(ZINC, P(a, y0), P(d, y0), P(end, top), [-e.n[0], 0, -e.n[1]]);
  for (const [q, r] of [[a, g], [g, h], [h, d]]) p.limb(P(q, y0), P(r, y0), 0.09, 0.09, WINE, 5); p.limb(P(hip, top), P(end, top), 0.1, 0.1, WINE, 5); for (const q of [g, h]) p.limb(P(q, y0), P(hip, top), 0.08, 0.08, WINE, 5);
  for (const [x, z] of [[1616.5, 1719], [1622, 1721], [1633, 1714], [1634.4, 1717.5], [1638, 1712.5], [1640.4, 1717], [1619.5, 1729], [1628, 1727], [1636, 1724.2]].map(([x, z]) => [x - O[0], z - O[1]])) {
    const north = (n.a[0] - x) * n.n[0] + (n.a[1] - z) * n.n[1], south = (s.a[0] - x) * s.n[0] + (s.a[1] - z) * s.n[1], y = y0 + (rise * (Math.min(north, south) + O1)) / (half + O1), w = north < south ? n.n : s.n;
    f.block(x, z, ...w, 1.5, y - 0.6, y + 0.75, 1.1, ZINC); f.quad(ZINC, ...[[-1, -0.6], [1, -0.6], [1, 0.75], [-1, 0.75]].map(([u, v]) => [x + w[1] * u * 0.75, y + v, z - w[0] * u * 0.75]), [-w[0], 0, -w[1]]); f.window(x + w[0] * 1.1, z + w[1] * 1.1, ...w, y - 0.35, 1.1, 0.9, { frame: ZINC, bar: BLACK, fw: 0.06, out: 0.02, bars: [1, 0], depth: 0.05, lit: 0.4 });
  }
}
/** The storey of grey sheet over the middle, the pale block where the red roof begins, and what stands on the rusty arm. */
function middle(p, f, E) {
  const PENT = local([[1613.6, 1731.8], [1616.2, 1736.8], [1605.6, 1745.6], [1601, 1741], [1594.4, 1748.6], [1583.4, 1740.6], [1585.7, 1737.4], [1583.6, 1731], [1579.6, 1729.6], [1584.4, 1714.6], [1592.6, 1716.4], [1592.6, 1710.2], [1609.1, 1710.2], [1609.4, 1716.4]]);
  f.walls(PENT, TOP + 0.3, TOP + 3.7, ZINC); f.band(PENT, TOP + 3.55, TOP + 3.85, 0.2, IRON); lid(f, PENT, MID, TOP + 3.82, FLAT);
  for (const [i, e] of edges(PENT).entries()) if (i > 0 && i < 10 && e.len > 3) f.window(...on(e, e.len / 2), ...e.n, TOP + 1.05, Math.min(3, e.len - 1), 2.1, { frame: OAK, bar: OAK, fw: 0.14, out: 0.05, bars: [1, 0], depth: 0.3, lit: 0.8 });
  const c1 = E[1], c2 = E[2], block = (r, y0, y1, hex, top) => { const c = [0, 1].map((k) => r.reduce((a, v) => a + v[k], 0) / r.length); f.walls(r, y0, y1, hex); lid(f, r, c, y1, top); };
  block(local([[1601.4, 1717.6], [1609.4, 1715], [1614.8, 1732], [1607, 1734.6]]), TOP + 3.7, TOP + 5.5, SHEET, SHEET);
  block([on(c1, 0), on(c1, c1.len), on(c1, c1.len, -3.6), on(c1, 0, -3.6)], TOP + 0.3, TOP + 4, RUST, FLAT); block([on(c2, 3.6, -0.3), on(c2, 17, -0.3), on(c2, 17, -8.6), on(c2, 3.6, -8.6)], TOP + 0.3, TOP + 4.9, ZINC, FLAT);
  f.quad(DECK, ...[on(c2, 3.6, -8.7), on(c2, 17, -8.7), on(c2, 17, -16), on(c2, 3.6, -16)].map(([x, z]) => [x, TOP + 0.35, z]), [0, 1, 0]);
  for (const [x, z, a, b, c] of [[-8, 2, 1.6, 0.9, 1.2], [-1, 18, 1.2, 0.7, 1.8]]) p.box(a, b, c, ZINC, x, TOP + 3.8 + b / 2, z);
}
/** The carousel's pavilion: granite and arches as the foot, a brown roof, a round cupola of glass. */
function pavilion(p, f, drop, ground) {
  const W = edges(PAVILION).slice(0, 3), arches = [[[3.4, 3.4]], [[2.4, 3], [6.3, 3], [10.2, 3]], [[3.2, 3.4]]]; W.forEach((e, i) => foot(f, e, drop, ground, arches[i]));
  lid(f, PAVILION, CUPOLA, FOOT - 0.02, BROWN); const N = 16, [x, z] = CUPOLA, P = (i, r, y) => { const a = (i / N) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }, R = [[4.4, FOOT + 0.7], [3.7, FOOT + 1.9], [2.2, FOOT + 2.8], [0.35, FOOT + 3.2]];
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2, n = [Math.cos(a), 0, Math.sin(a)]; f.quad(CONCRETE, P(i, 4.5, FOOT - 0.05), P(i + 1, 4.5, FOOT - 0.05), P(i + 1, 4.5, FOOT + 0.7), P(i, 4.5, FOOT + 0.7), n);
    for (let k = 0; k < 3; k++) { const [[r, y], [q, v]] = [R[k], R[k + 1]]; f.quad(LIT, P(i, r, y), P(i + 1, r, y), P(i + 1, q, v), P(i, q, v), [n[0], 0.4 + k, n[2]]); p.limb(P(i, r, y), P(i, q, v), 0.05, 0.05, PALE, 4); p.limb(P(i, r, y), P(i + 1, r, y), 0.05, 0.05, PALE, 4); } }
  p.limb([x, FOOT + 3.1, z], [x, FOOT + 3.7, z], 0.4, 0.1, PALE, 8);
}
/** The low hall between the north and the east arm: its block stands back under it, the rest of it on posts. A canopy beside it. */
function hall(p, f, arm, low, drop, ground) {
  for (const i of [14, 15, 16, 17]) wall(f, low[i], -drop, HALL_FLOOR, BASE); const [n, e] = edges(HALL), P = (y) => HALL.map(([x, z]) => [x, y, z]);
  f.quad(CONCRETE, ...P(HALL_FLOOR), [0, -1, 0]); f.quad(SEDUM, ...P(HALL_TOP - 0.15), [0, 1, 0]);
  for (const g of [n, e]) { wall(f, g, HALL_FLOOR, HALL_TOP, ZINC); f.block(...on(g, g.len / 2), ...g.n, g.len, HALL_TOP - 0.25, HALL_TOP + 0.1, 0.08, PALE); f.block(...on(g, g.len / 2), ...g.n, g.len, HALL_FLOOR, HALL_FLOOR + 0.35, 0.06, CONCRETE); }
  for (const t of spread(e.len, 4.2, 2.6)) f.window(...on(e, t), ...e.n, 2.5, 3.2, 2.6, { frame: BLACK, bar: BLACK, fw: 0.08, out: 0.03, bars: [3, 1], depth: 0.2, lit: 0.6 }); for (const t of [10.5, 14.5]) f.window(...on(n, t), ...n.n, 2.5, 3.2, 2.6, { frame: BLACK, bar: BLACK, fw: 0.08, out: 0.03, bars: [3, 1], depth: 0.2, lit: 0.6 });
  for (const [x, z] of POSTS) p.limb([x, ground(x, z) - 0.3, z], [x, HALL_FLOOR, z], 0.22, 0.22, CONCRETE, 10);
  f.window(...on(n, 2.4), ...n.n, 1.65, 1.6, 2.4, { frame: BLACK, bar: BLACK, fw: 0.08, out: 0.03, bars: [1, 0], depth: 0.2, lit: 0.8 });
  for (const t of [20, 25.5, 31, 36.5]) { const w = arm, P = (d, y) => { const q = on(w, t, d); return [q[0], y, q[1]]; }; p.limb(P(0, -0.75), P(5.4, -0.75), 0.08, 0.08, IRON, 4); p.limb(P(0, 1), P(4.6, -0.75), 0.04, 0.04, IRON, 4); } // it hangs from the wall
  const c = [0, 1].map((k) => CANOPY.reduce((a, v) => a + v[k], 0) / 4); f.walls(CANOPY, -1.05, -0.8, IRON); lid(f, CANOPY, c, -0.8, SHEET); f.quad(IRON, ...CANOPY.map(([x, z]) => [x, -1.05, z]), [0, -1, 0]);
}
const POSTS = [...spread(37, 5.6, 1.2).map((t) => [23.7, -43.9 + t]), [18, -44]];

function hotel(p, f, drop, ground) {
  const IN = inset(OUT, (i) => (i > 2 && i < 11 ? { 4: 2.7, 6: 2.6, 8: 2.7 }[i] ?? 1 : 0)), low = edges(OUT); // the brick stands back from the ledge
  // The tall house: the foot's cut corner in the north-west and the hall's block in the north-east are no part of it.
  const RING = [...IN.slice(0, 10), cross(IN[9], IN[10], IN[11], IN[12]), IN[12], IN[13], HALL[3], IN[19], IN[20]], E = edges(RING);
  // Forecourt side: granite foot, ledge, brick.
  const L = (i) => low[i].len;
  foot(f, low[3], drop, ground, [[4, 3], [9, 1.9], [14, 3], [19.5, 3]]); foot(f, low[4], drop, ground, [[3.7, 4], [9.5, 3.4, true], [15.3, 4]]); foot(f, low[5], drop, ground, [[4.2, 3.6], [10.6, 1.8]]);
  foot(f, low[6], drop, ground, [[L(6) / 2, 3.1, true], [L(6) / 2 - 3.1, 1.8], [L(6) / 2 + 3.1, 1.8]]); foot(f, low[7], drop, ground, [[4.4, 1.8], [10.8, 3.6]]); foot(f, low[8], drop, ground, [[3.6, 3.6], [9.4, 3.6], [15.2, 3.6]]); foot(f, low[9], drop, ground, [[2.1, 1.8]]);
  for (let i = 3; i < 10; i++) { const a = OUT[i], b = OUT[i + 1], c = IN[i + 1], d = IN[i]; f.quad(LEDGE, [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [c[0], FOOT, c[1]], [d[0], FOOT, d[1]], [0, 1, 0]); }
  f.quad(BROWN, ...[OUT[10], OUT[11], RING[10], IN[10]].map(([x, z]) => [x, FOOT - 0.02, z]), [0, 1, 0]); // the pavilion's roof goes on into the corner
  for (const i of [4, 8]) railing(p, [on(low[i], 0.15, -0.12), on(low[i], L(i) - 0.15, -0.12)], FOOT, 0.95, 0.2);
  brick(p, f, E[3], { balconies: [1, 4], blind: [3] }); brick(p, f, E[4], { balconies: [1, 3] }); brick(p, f, E[5], { balconies: [0, 2, 3], blind: [1] }); brick(p, f, E[7], { balconies: [1, 2, 4], blind: [3] }); brick(p, f, E[8], { balconies: [1, 3] }); brick(p, f, E[9], { balconies: [1, 3], blind: [2] });
  cut(p, f, E[6]);
  for (const [i, t] of [[5, 0.95], [5, E[5].len - 0.5], [7, 0.5], [7, E[7].len - 0.95], [9, 0.95], [3, E[3].len - 0.95]]) f.drain(E[i], t, FOOT, TOP - 0.7, { out: 0.12, hex: IRON });

  // The other arms. The north one: the first metres belong to the middle, which is higher.
  const [c0, c1, c2] = E, A = E[10], B = E[12], SOUTH = 12.5; rusty(f, c0, drop); rusty(f, c1, drop, true); rusty(f, c2, drop);
  pink(f, part(A, 0, SOUTH), drop, TOP + 0.3); pink(f, part(A, SOUTH, 24), drop); olive(p, f, part(A, 24, A.len), drop); olive(p, f, E[11], drop); olive(p, f, part(B, 0, 21.2), drop); pink(f, part(B, 21.2, B.len - SOUTH), drop); pink(f, part(B, B.len - SOUTH, B.len), drop, TOP + 0.3);
  white(f, E[13], drop, ground); white(f, E[14], drop, ground); const s = E[15]; white(f, part(s, 0, 29), drop, ground); white(f, part(s, 29, s.len), drop, ground, ORANGE);

  // Hollow cornice along the brick, flat roof with a kerb, the green mansard, the stair tower of rust.
  const BR = E.slice(3, 10), run = (d) => inset(RING, () => -d).slice(3, 11), prof = [[0.02, TOP - 0.95], [0.1, TOP - 0.95], [0.1, TOP - 0.7], [0.2, TOP - 0.45], [0.42, TOP - 0.18], [0.72, TOP], [0.72, TOP + 0.22], [-0.2, TOP + 0.42]].map(([d, y]) => [run(d), y]);
  for (let k = 0; k + 1 < prof.length; k++) BR.forEach((e, i) => { const [g, y] = prof[k], [h, v] = prof[k + 1]; f.quad(k > 4 ? LEDGE : CORNICE, [g[i][0], y, g[i][1]], [g[i + 1][0], y, g[i + 1][1]], [h[i + 1][0], v, h[i + 1][1]], [h[i][0], v, h[i][1]], k === 6 ? [0, 1, 0] : k === 0 ? [0, -1, 0] : [e.n[0], k > 2 && k < 5 ? -0.5 : 0, e.n[1]]); });
  const cutN = [on(A, SOUTH), on(B, B.len - SOUTH)]; lid(f, [...RING.slice(0, 11), ...cutN, ...RING.slice(13)], MID, TOP + 0.3, FLAT);
  for (const k of [3, 7]) { const [a, b, c, d] = RING.slice(k, k + 4); f.quad(SHEET, ...[a, b, c, d].map(([x, z]) => [x, TOP + 0.36, z]), [0, 1, 0]); } // the two brick arms, pale from the air
  northRoof(p, f, [cutN[0], RING[11], RING[12], cutN[1]]); eastRoof(p, f, E); middle(p, f, E);
  pavilion(p, f, drop, ground); hall(p, f, E[13], low, drop, ground);

  BEDS.forEach((b, i) => bed(p, f, ground, b, 11 + i * 50));
  // The entrance: sign on a frame with climbing plants, two tubs, two flags without a mark.
  const g = low[6], m = g.len / 2, W = 4.1, at = (t, y, d) => { const q = on(g, t, d); return [q[0], y, q[1]]; }; sign(p, g, m, FOOT + 0.35, 1.3);
  for (const y of [FOOT + 0.15, FOOT + 1.85]) p.limb(at(m - W / 2 - 0.5, y, 0.27), at(m + W / 2 + 0.5, y, 0.27), 0.025, 0.025, BLACK, 4); for (const s of [-1, 1]) { p.limb(at(m + s * (W / 2 + 0.5), ground(...on(g, m + s * 2.3, 0.7)), 0.3), at(m + s * (W / 2 + 0.5), FOOT + 1.85, 0.27), 0.03, 0.03, BLACK, 4); for (let i = 0; i < 70; i++) { const a = i * 2.4, y = 0.9 + (i / 70) * 5.2, r = 0.18 + 0.12 * Math.sin(i * 1.7), q = at(m + s * (W / 2 + 0.5) + Math.cos(a) * r, y, 0.36 + Math.sin(a) * 0.1); f.fine.tri(LEAF, q, [q[0] + 0.14, q[1] + 0.03, q[2] + 0.05], [q[0] + 0.03, q[1] + 0.17, q[2]], [g.n[0], 0.4, g.n[1]]); } }
  for (const s of [-1, 1]) { const [x, z] = TUBS[s < 0 ? 0 : 1], h = ground(x, z); p.box(0.9, 0.75, 0.9, BLACK, x, h + 0.36, z); p.box(0.8, 0.06, 0.8, LEAF, x, h + 0.77, z); const [a, b] = FLAGS[s < 0 ? 0 : 1], y = ground(a, b); p.limb([a, y, b], [a, y + 8.6, b], 0.07, 0.04, SMOOTH, 8); f.quad(RED, [a + 0.05, y + 8.3, b], [a + 0.75, y + 7.5, b + 0.25], [a + 0.7, y + 5.9, b + 0.2], [a + 0.05, y + 6.2, b], [0, 0, 1]); f.quad(RED, [a + 0.05, y + 8.3, b], [a + 0.75, y + 7.5, b + 0.25], [a + 0.7, y + 5.9, b + 0.2], [a + 0.05, y + 6.2, b], [0, 0, -1]); }
}
/** Bed in front of the restaurants: gravel, boulders, shrubs, a low black fence between it and the wall. */
function bed(p, f, ground, [e, t0, t1], seed) {
  const low = (t, d) => { const q = on(e, t, d); return [q[0], ground(...q), q[1]]; }, n = Math.round((t1 - t0) / 1.05);
  for (let i = 0; i < n; i++) { const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n, up = (q) => [q[0], q[1] + 0.12, q[2]]; f.quad(EARTH, up(low(a, 2.4)), up(low(b, 2.4)), up(low(b, 4.6)), up(low(a, 4.6)), [0, 1, 0]); f.quad(KERB, low(a, 4.6), low(b, 4.6), up(low(b, 4.6)), up(low(a, 4.6)), [e.n[0], 0, e.n[1]]);
    const [x, y, z] = low(a, 2.3), [x1, y1, z1] = low(b, 2.3); for (const h of [0.35, 0.85]) p.limb([x, y + h, z], [x1, y1 + h, z1], 0.02, 0.02, BLACK, 4); p.limb([x, y, z], [x, y + 0.95, z], 0.03, 0.03, BLACK, 5); for (let k = 1; k < 6; k++) { const u = k / 6, X = x + (x1 - x) * u, Y = y + (y1 - y) * u, Z = z + (z1 - z) * u; p.limb([X, Y + 0.35, Z], [X, Y + 0.85, Z], 0.01, 0.01, BLACK, 3); }
    const r = (k) => hash01(seed + i * 7.3 + k * 3.7), o = low((a + b) / 2, 3 + r(1) * 1.1), k = (o[1] += 0.1, i % 3); if (k === 1) { const w = 0.28 + r(2) * 0.25; body(f, o, w * 1.1, (h) => w * Math.sqrt(1 - h * h * 0.8), [0, 0.35, 0.75, 1], r(3) > 0.5 ? STONE : KERB); f.fine.quad(STONE, [o[0] - w * 0.4, o[1] + w * 1.04, o[2] - w * 0.4], [o[0] + w * 0.4, o[1] + w * 1.04, o[2] - w * 0.4], [o[0] + w * 0.4, o[1] + w * 1.04, o[2] + w * 0.4], [o[0] - w * 0.4, o[1] + w * 1.04, o[2] + w * 0.4], [0, 1, 0]); } else shrub(f, o, k ? 0.5 + r(4) * 0.4 : 0.9 + r(4) * 0.7, k ? 0.38 : 0.5, [0, 2, 3][Math.floor(r(5) * 3)], seed + i * 13);
  }
}
const door = edges(OUT)[6], BEDS = [[edges(OUT)[5], 0.8, 9.6], [edges(OUT)[7], 5.4, 14.2]], TUBS = [-2.35, 2.35].map((t) => on(door, door.len / 2 + t, 0.75)), FLAGS = [-4.6, 4.6].map((t) => on(door, door.len / 2 + t, 3.6));
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

export default [{ name: 'Park hotel', at: [1604, 1720], origin: O, heading: 0, door: on(door, door.len / 2, 1), build: hotel, fine: true, solids: [...BEDS.map(([e, a, b]) => [on(e, a, 2.3), on(e, b, 2.3), on(e, b, 4.6), on(e, a, 4.6)]), ...TUBS.map((c) => square(c, 0.45)), ...FLAGS.map((c) => square(c, 0.1)), PAVILION, ...POSTS.map((c) => square(c, 0.22))], roofs: [{ ring: HALL, under: HALL_FLOOR, top: HALL_TOP }, { ring: CANOPY, under: -1.05, top: -0.8 }] }];
