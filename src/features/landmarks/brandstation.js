// The old main fire station of 1891 on Nordhemsgatan (a food hall today) and, across Tredje Långgatan, the brick workshop with the cut-off corner
// and the row beside it. Fronts follow photographs printed in the city's planning papers of 2012 and 2024; heights and the workshop's round chimney
// were measured in them against the map's outlines. The hose tower and the roofs follow air photographs: the tower's height and head, everything
// towards the yards and the station's front on Fjärde Långgatan above its five rows of windows are guesses. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { corbels } from './masonry.js';

const UP = [0, 1, 0], DOWN = [0, -1, 0], N = [0, -1], S = [0, 1], W = [-1, 0], E = [1, 0];
const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const RED = brick('#a37b6d'), PALE = brick('#b0a090'), DEEP = brick('#93695d'), YELLOW = brick('#9c927f'), GREIGE = brick('#9d8d7f'), LEMON = brick('#a9997b');
const SHEET = sheet('#8f5a53'), LEAD = sheet('#6f7376'), FOOT = paint('#a39a90', 'granite'), STONE = paint('#8c8780', 'step'), LIME = paint('#d6d2c4', 'ochre');
const DARK = flat('#17181a'), IRON = flat('#2b2e30'), GREY = flat('#565c60'), CANVAS = flat('#42484c'), GREEN = flat('#29443a'), WHITE = flat('#c9c8c0'), SASH = flat('#4d413a'), BLUE = flat('#3b5166');
const OAK = paint('#62452f', 'wood'), AMBER = paint('#a86a2c', 'wood'), DECK = paint('#8d7a62', 'wood'), IVY = ['#3d5232', '#4b6239', '#34472c', '#566b41'].map(flat);

const frame = { origin: [-1030.2, 965.4], heading: 10.9, door: [13.2, -6] }; // one frame for both sides of the street: x along it, z south
const world = (x, z) => { const a = (10.9 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [-1030.2 + x * c + z * s, 965.4 - x * s + z * c]; };
const LEAN = rect(41.5, 58, 34.6, 37.6), TERRACES = [rect(12.7, 14.7, 1.2, 7.9), rect(12.9, 14.8, 17.2, 38.4)], PLANKS = [rect(10.1, 11.4, -30.6, -16.4), rect(15.6, 29, -13.1, -12)];

export default [
  { name: 'Old fire station, Nordhemsgatan', ...frame, at: world(21, 28), also: [world(25, 5), world(25, 50), world(29.4, 17), world(31.4, 39), world(45, 21)], solids: [LEAN, ...TERRACES], build: station },
  { name: 'Workshop of 1898, Nordhemsgatan', ...frame, at: world(22, -28), also: [world(16, -50), world(45, -18)], solids: PLANKS, build: workshop },
];

/** Point at `u` along a wall, `y` up and `d` out of it; (x, z) = the wall point, n = its normal. */
const onto = (x, z, n) => (u, y, d = 0) => [x + n[1] * u + n[0] * d, y, z - n[0] * u + n[1] * d];

/** Awning: canvas from the wall at y1 down to y0, `out` metres into the street, with a short front flap. */
function awning(f, x, z, n, w, y0, y1, out, hex) {
  const P = onto(x, z, n), h = w / 2, a = [n[0], 0, n[1]];
  for (const [d, e] of [[UP, 0], [DOWN, -0.03]]) f.quad(hex, P(-h, y1 + e, 0.05), P(h, y1 + e, 0.05), P(h, y0 + e, out), P(-h, y0 + e, out), d);
  for (const [q, d] of [[out, a], [out - 0.03, a.map((v) => -v)]]) f.quad(hex, P(-h, y0 - 0.22, q), P(h, y0 - 0.22, q), P(h, y0, q), P(-h, y0, q), d);
  for (const s of [-1, 1]) for (const k of [1, -1]) f.tri(hex, P(s * h, y1, 0.05), P(s * h, y0, 0.05), P(s * h, y0, out), [n[1] * s * k, 0, -n[0] * s * k]);
}

/** A table for two with chairs, seen from above as plain slats. */
function table(p, x, z, hex, along) {
  p.box(0.62, 0.04, 0.62, hex, x, 0.88, z); p.box(0.05, 0.72, 0.05, IRON, x, 0.5, z); p.box(0.4, 0.03, 0.4, IRON, x, 0.15, z);
  for (const s of [-1, 1]) { const cx = x + (along ? 0 : s * 0.62), cz = z + (along ? s * 0.62 : 0); p.box(0.4, 0.04, 0.4, hex, cx, 0.6, cz); p.box(along ? 0.4 : 0.04, 0.4, along ? 0.04 : 0.4, hex, cx + (along ? 0 : s * 0.2), 0.84, cz + (along ? s * 0.2 : 0)); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) p.box(0.025, 0.46, 0.025, IRON, cx + a, 0.36, cz + b); }
}

function station(p, f, drop) {
  const A = rect(14.9, 35.7, -1.65, 12.85), B = rect(15.2, 36.2, 43.45, 57.85), HALL = rect(15.1, 27.7, 12.85, 43.45), WING = rect(27.7, 58, 21.8, 34.6);
  const EAVE = 13.4, LINE = 5.3, LOW = 8.2, o = { frame: WHITE, fw: 0.07, out: 0.02, depth: 0.24, lit: 0.4 };
  const sill = (x, z, n, y, w) => f.block(x, z, ...n, w + 0.2, y - 0.14, y, 0.08, SHEET);
  const upper = (x, z, n, y = [6.55, 10.35], w = 1.15) => y.forEach((v) => { f.window(x, z, ...n, v, w, 2.05, { ...o, bars: [1, 1] }); sill(x, z, n, v, w); });
  const lancet = (x, z, n) => { f.window(x, z, ...n, 1.25, 1.2, 3.3, { ...o, arch: true, bars: [1, 2], lit: 0.7 }); f.block(x, z, ...n, 0.3, 4.6, 5, 0.07, PALE); };
  // Wide openings where the engines drove out: glass now, an iron screen above the awning.
  const gate = (x, z, n, w, top, door) => {
    f.window(x, z, ...n, 0.06, w, 3.65, { ...o, frame: IRON, bars: [door ? 3 : 2, 1], lit: 0.92, depth: 0.3, door: false });
    f.window(x, z, ...n, 3.8, w, top - 3.8, { glass: DARK, door: false, frame: GREY, bar: GREY, bars: [0, Math.round((top - 3.8) / 0.16)], fw: 0.06, out: 0.03, depth: 0.12 });
    awning(f, x, z, n, w + 0.1, 2.95, 3.8, 1.25, CANVAS);
  };

  for (const [ring, mirror] of [[A, 1], [B, -1]]) {
    const [n, e, s, w] = edges(ring), street = mirror > 0 ? n : s, court = mirror > 0 ? s : n, x = ring[0][0], X = ring[1][0], mid = (ring[0][1] + ring[2][1]) / 2;
    f.walls(ring, -drop, 0.95, FOOT); f.walls(ring, 0.95, EAVE, RED);
    for (const y of [1.75, 3.35, 4.72, 7.15, 8.85, 10.95]) f.band(ring, y, y + 0.17, 0.012, PALE);
    f.band(ring, LINE - 0.3, LINE, 0.1, RED); f.band(ring, LINE, LINE + 0.34, 0.2, SHEET);
    f.band(ring, 12.35, 12.5, 0.07, RED); f.band(ring, 12.95, EAVE, 0.3, RED);
    for (const q of [street, e, w]) corbels(f, q, 12.96, RED, { pitch: 0.46, w: 0.2, h: 0.42, d: 0.2 });
    f.band(ring, EAVE - 0.1, EAVE - 0.005, 0.44, SHEET); f.hip(ring[0][0], X, ring[0][1], ring[2][1], EAVE, 17.6, SHEET, { over: 0.42 });
    // Roof light on the ridge and a small gable in the slope towards the yard.
    p.box(3, 0.75, 1.9, LEAD, x + 9, 17.45, mid); p.box(2.8, 0.05, 1.7, WHITE, x + 9, 17.85, mid);
    f.dormer(X - 2.2, mid, ...E, 14.2, 1.9, 1.5, 3.2, SHEET, SHEET, { ...o, bars: [2, 0], rise: 0.7 });
    for (let i = 0; i < 5; i++) { const c = x + (X - x) * (i + 0.5) / 5; lancet(c, street.a[1], street.n); upper(c, street.a[1], street.n); }
    for (const c of [20.3, 26, 31.6]) { upper(c, court.a[1], court.n, c < 27 ? [10.35] : [6.55, 10.35]); }
    [0.214, 0.5, 0.788].forEach((t) => upper(x, mid + (t - 0.5) * 14.4, W));
    [0.197, 0.507, 0.813].forEach((t, i) => gate(x, mid + (t - 0.5) * 14.4, W, 2.95, 4.66, i === 2));
    if (mirror < 0) { for (const t of [-4.4, 0.2, 4]) upper(X, mid + t, E, t ? [6.55, 10.35] : [8.3]); for (const t of [-4.4, 4]) lancet(X, mid + t, E); f.window(X, mid + 0.2, ...E, 0.4, 1.4, 2.7, { glass: OAK, frame: DEEP, bar: OAK, bars: [1, 1], fw: 0.12, out: 0.04 }); }
    f.chimney(X - 7.5, mid + 2.2, 15.5, 18.9, 1, 0.8, RED); f.chimney(x + 5.5, mid - 2.6, 15.2, 18.6, 0.8, 0.8, RED);
    for (const [q, t] of [[w, 0.3], [w, 14.1], [street, 0.3]]) f.drain(q, t, -drop, 12.9, { out: 0.12, hex: SHEET });
  }
  // Ivy over the whole back of the northern house.
  for (let i = 0; i < 3200; i++) {
    const r = (k) => hash01(i * 7.13 + k * 31.7), z = -1.5 + r(1) * 14.2, y = 0.2 + r(2) * (12.3 - 2 * r(6)), s = 0.14 + r(3) * 0.17, d = 0.04 + r(4) * 0.2, a = (r(5) - 0.5) * 1.6, c = Math.cos(a) * s, v = Math.sin(a) * s, x = 35.72;
    f.tri(IVY[i % 4], [x + d + 0.08, y - s * 1.1, z + v], [x + d, y + v + s * 0.4, z + c], [x + d - 0.02, y - v + s * 0.4, z - c], [1, 0.3, 0]);
  }

  // The long hall between them: eight gateways, sixteen round-headed windows over them.
  const [, he, , hw] = edges(HALL), pitch = 30.6 / 8;
  f.walls(HALL, -drop, 0.5, FOOT); f.walls(HALL, 0.5, LOW, RED); f.band(HALL, LINE - 0.25, LINE, 0.1, RED); f.band(HALL, LINE, LINE + 0.2, 0.16, SHEET); f.band(HALL, 7.05, 7.18, 0.012, PALE); f.band(HALL, LOW - 0.28, LOW, 0.2, RED);
  corbels(f, hw, LOW - 0.27, RED, { pitch: 0.46, w: 0.2, h: 0.26, d: 0.14 });
  f.band(HALL, LOW - 0.1, LOW - 0.005, 0.44, SHEET); f.hip(15.1, 27.7, 12.9, 43.4, LOW, 11.3, SHEET, { over: 0.42, end: 0, wall: RED });
  for (let i = 0; i < 8; i++) {
    const z = 12.85 + (i + 0.5) * pitch; gate(15.1, z, W, 2.95, 4.72, i === 3 || i === 5);
    for (const q of [-pitch / 4, pitch / 4]) { f.window(15.1, z + q, ...W, 5.75, 1, 1.85, { ...o, arch: true, bars: [1, 1], lit: 0.7 }); }
  }
  for (const t of [0.35, 15.3, 30.2]) f.drain(hw, t, -drop, LOW - 0.3, { out: 0.12, hex: SHEET });
  for (const z of [36.5, 39.5, 15.5, 18.5]) f.window(27.7, z, ...E, 5.2, 1, 1.7, { ...o, arch: true, bars: [1, 1] });
  for (const [x, z, y] of [[23.6, 19, 10], [23.8, 37.5, 10], [24.2, 22.3, 9.8]]) p.box(1.1, 1.1, 0.9, SHEET, x, y + 0.4, z);

  // The wing into the yard, with the hose tower where it leaves the hall, and lean-tos along it.
  f.walls(WING, -drop, 0.8, FOOT); f.walls(WING, 0.8, 8.4, RED); for (const y of [4.4, 6.3]) f.band(WING, y, y + 0.17, 0.012, PALE); f.band(WING, 8.1, 8.4, 0.18, RED);
  f.band(WING, 8.3, 8.395, 0.44, SHEET); f.hip(21.6, 58, 21.8, 34.6, 8.4, 12.3, SHEET, { over: 0.42, end: 5.6 });
  for (const x of [40.2, 49.6]) for (const s of [-1, 1]) { const Q = (t, y, q) => [x + q, 8.42 + 3.88 * t + y, 28.2 + s * 6.8 * (1 - t)]; f.quad(SHEET, Q(0, 0.35, -0.2), Q(0, 0.35, 0.2), Q(1, 0.35, 0.2), Q(1, 0.35, -0.2), UP); for (const k of [-1, 1]) f.quad(RED, Q(0, 0, k * 0.2), Q(1, 0, k * 0.2), Q(1, 0.35, k * 0.2), Q(0, 0.35, k * 0.2), [k, 0, 0]); }
  for (let i = 0; i < 8; i++) { const x = 34.4 + i * 3.05; for (const [z, n] of [[34.6, S], [21.8, N]]) { f.window(x, z, ...n, 5.3, 1.1, 1.8, { ...o, bars: [1, 1] }); if (n === N ? x > 53 || x < 38 : x < 41) f.window(x, z, ...n, 1.6, 1.2, 2, { ...o, bars: [1, 1] }); } }
  for (const z of [24.4, 28.2, 32]) { f.window(58, z, ...E, 5.3, 1.1, 1.8, { ...o, bars: [1, 1] }); f.window(58, z, ...E, z === 28.2 ? 0.9 : 1.9, z === 28.2 ? 1.8 : 1.1, z === 28.2 ? 2.8 : 1.8, z === 28.2 ? { glass: OAK, frame: DEEP, bar: OAK, bars: [1, 1], fw: 0.12, out: 0.04 } : { ...o, bars: [1, 1] }); }
  const lean = (ring, y0, y1, high) => { // `high`: z of the taller side
    const [[x0, z0], [x1], [, z1]] = ring, H = (z) => (z === high ? y1 : y0), over = high === z0 ? [0, 0.3] : [-0.3, 0], k = (y1 - y0) / (z1 - z0);
    f.walls(ring, -drop, y0, RED); for (const [x, n] of [[x0, -1], [x1, 1]]) f.tri(RED, [x, y0, z0], [x, y0, z1], [x, y1, high], [n, 0, 0]);
    f.quad(SHEET, [x0 - 0.15, H(z0) + over[0] * k + 0.04, z0 + over[0]], [x1 + 0.15, H(z0) + over[0] * k + 0.04, z0 + over[0]], [x1 + 0.15, H(z1) - over[1] * k + 0.04, z1 + over[1]], [x0 - 0.15, H(z1) - over[1] * k + 0.04, z1 + over[1]], UP);
  };
  lean(LEAN, 3.2, 4.3, 34.6); lean(rect(38.9, 51.7, 18.2, 21.8), 3.2, 4.3, 21.8); lean(rect(27.7, 31.4, 12.85, 21.8), 3.4, 3.9, 21.8); lean(rect(27.7, 35, 34.6, 43.4), 3.4, 3.9, 34.6);
  for (const x of [44, 47.4, 50.8, 54.2]) f.window(x, 37.6, ...S, 1.1, 1.9, 2.1, { ...o, frame: SHEET, bars: [2, 0], sill: 0 });
  for (const x of [41.5, 45, 48.5]) f.window(x, 18.2, ...N, 1.1, 1.7, 2, { ...o, bars: [2, 0] });

  const T = rect(28.5, 32.7, 26.1, 30.3), HEAD = p.grow(T, 0.24), top = 22.6;
  f.walls(T, 7, 20, RED); for (const y of [11.8, 14.6, 17.4]) f.band(T, y, y + 0.17, 0.012, PALE);
  for (const q of edges(T)) { corbels(f, q, 20.05, RED, { pitch: 0.52, w: 0.24, h: 0.5, d: 0.24 }); f.row(q, 3, 20.45, 0.62, 1.35, { frame: RED, fw: 0.06, out: 0.03, arch: true, bars: [0, 0], glass: DARK, door: false, depth: 0.25, margin: 0.35, proud: 0.24 }); for (const y of [12.6, 15.4]) f.window(...[(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2], ...q.n, y, 0.5, 1.4, { ...o, arch: true, bars: [0, 1], lit: 0.1 }); }
  f.walls(HEAD, 20, top, RED); f.band(T, 20, 20.18, 0.26, PALE); f.band(HEAD, top - 0.3, top, 0.14, RED);
  f.band(HEAD, top - 0.08, top - 0.005, 0.32, SHEET); f.hip(HEAD[0][0], HEAD[1][0], HEAD[0][1], HEAD[2][1], top, 24.6, SHEET, { over: 0.3 }); p.limb([30.6, 24.4, 28.2], [30.6, 26.4, 28.2], 0.05, 0.02, IRON, 5);

  for (const z of [37, 40.6]) f.window(35, z, ...E, 1.2, 1.5, 1.7, { ...o, bars: [2, 0] });

  // Tables along the front, on a low deck behind an iron fence at the corner.
  const [D] = TERRACES, [[x0, z0], , [x1, z1]] = D; p.box(x1 - x0, 0.12 + drop * 0.3, z1 - z0, DECK, (x0 + x1) / 2, 0.06 - drop * 0.15, (z0 + z1) / 2);
  for (const [a, b] of [[[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.round(l / 0.16), Q = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    for (const y of [0.25, 1.08]) p.limb(Q(0, y), Q(1, y), 0.02, 0.02, IRON, 4); for (let i = 0; i <= c; i++) p.limb(Q(i / c, 0.1), Q(i / c, i % 9 ? 1.08 : 1.16), i % 9 ? 0.009 : 0.025, i % 9 ? 0.009 : 0.025, IRON, 3);
  }
  for (const z of [2.4, 4.5, 6.7]) table(p, 13.7, z, OAK, true);
  for (let i = 0; i < 9; i++) if (i % 4 !== 2) table(p, 13.95, 18.4 + i * 2.35, i % 2 ? OAK : DECK, true);
}

function workshop(p, f, drop) {
  const EAVE = 10.35, L1 = 4.05, L2 = 7.6, X = 11.55, Z = -13.25, NE = -43.35, EAST = 33.35;
  const ring = [[X, NE], [EAST, NE], [EAST, Z], [13.5, Z], [X, -15.3]], [north, , south, corner, west] = edges(ring);
  const o = { frame: SASH, fw: 0.09, out: 0.02, depth: 0.2, lit: 0.45, bars: [5, 4] };
  f.walls(ring, -drop, 0.55, STONE); f.band(ring, 0.42, 0.55, 0.05, STONE); f.walls([[X, NE + 0.01], ring[1], ring[2], ring[3], ring[4]], 0.55, EAVE, DEEP);
  f.quad(LIME, [X, 0, NE - 0.02], [22.6, 0, NE - 0.02], [22.6, EAVE, NE - 0.02], [X, EAVE, NE - 0.02], [0, 0, -1]);
  // Fields of red brick between piers and bands of yellow-grey; huge small-paned windows, pairs of smaller ones under the eaves.
  for (const [e, n] of [[west, 7], [south, 5]]) {
    const step = e.len / n, at = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len], m = at(e.len / 2);
    for (const [y0, y1, d] of [[L1 - 0.16, L1 + 0.14, 0.11], [L2 - 0.16, L2 + 0.14, 0.11], [0.55, 0.85, 0.08]]) f.block(...m, ...e.n, e.len, y0, y1, d, YELLOW);
    for (let i = 0; i <= n; i++) { const half = i === 0 || i === n ? 0.18 : 0; f.block(...at(i * step + (i === 0 ? half + 0.05 : -half - (i === n ? 0.05 : 0))), ...e.n, half ? 0.46 : 0.5, 0.55, EAVE - 0.1, 0.085, YELLOW); }
    for (let i = 0; i < n; i++) {
      const c = at((i + 0.5) * step), k = e === west ? 6 - i : 11 - i; // from the north along Nordhemsgatan, then along Tredje Långgatan
      f.window(...c, ...e.n, L1 + 0.35, 2.55, 2.45, o); for (const [y, h] of [[4.95, 0.13], [6.05, 0.13]]) for (const s of [-1, 1]) f.block(...at((i + 0.5) * step + s * 1.56), ...e.n, 0.26, y, y + h, 0.03, IRON);
      for (let j = 0; j < 9; j++) f.block(...at((i + 0.5) * step + (j - 4) * 0.34), ...e.n, 0.17, 6.98, 7.18, 0.07, YELLOW); f.block(...c, ...e.n, step - 0.5, 7.18, 7.44, 0.08, YELLOW);
      for (const s of [-0.72, 0.72]) f.window(...at((i + 0.5) * step + s), ...e.n, 8.35, 1.1, 1.45, { ...o, fw: 0.07, bars: [2, 2] });
      const paint1 = k < 3 ? BLUE : IRON;
      if (k === 1 || k === 11) f.window(...c, ...e.n, 0.1, 2.3, 2.65, { glass: k === 1 ? BLUE : AMBER, door: true, frame: paint1, bar: k === 1 ? IRON : OAK, bars: [1, 2], fw: 0.1, out: 0.03 });
      else f.window(...c, ...e.n, 0.75, 2.55, 2.3, { ...o, frame: paint1, bars: k < 3 ? [5, 3] : [3, 2], lit: 0.8 });
      if (k === 1) awning(f, ...c, e.n, 2.9, 2.75, 3.45, 0.75, SASH);
      if (k > 2 && k < 7) awning(f, ...c, e.n, 3.35, 2.85, 3.7, 1.05, GREEN);
    }
    if (e === south) awning(f, ...at(step * 3), e.n, step * 4 - 0.3, 3.15, 3.65, 1.3, GREEN);
    for (const i of e === west ? [0.02, 3.93] : [0.02, 3.93]) f.drain(e, i * step + 0.3, -drop, EAVE - 0.2, { out: 0.12, hex: SASH });
  }
  // The cut-off corner: a pair of oak doors under a small sheet roof, a window on each floor above.
  const c = [(corner.a[0] + corner.b[0]) / 2, (corner.a[1] + corner.b[1]) / 2], n = corner.n;
  for (const [y0, y1] of [[L1 - 0.16, L1 + 0.14], [L2 - 0.16, L2 + 0.14]]) f.block(...c, ...n, corner.len + 0.1, y0, y1, 0.11, YELLOW);
  for (const t of [0.24, corner.len - 0.24]) { const u = t / corner.len; f.block(corner.a[0] + (corner.b[0] - corner.a[0]) * u, corner.a[1] + (corner.b[1] - corner.a[1]) * u, ...n, 0.52, 0.55, EAVE - 0.1, 0.09, YELLOW); }
  f.window(...c, ...n, 0.12, 1.65, 2.55, { glass: OAK, frame: SASH, bar: OAK, bars: [1, 1], fw: 0.12, out: 0.04 }); f.block(...c, ...n, 1.9, -drop, 0.1, 0.45, STONE);
  { const P = onto(...c, n), a = [n[0], 0.8, n[1]]; f.quad(SHEET, P(-0.85, 3.45), P(0.85, 3.45), P(1.05, 2.85, 0.5), P(-1.05, 2.85, 0.5), a); f.quad(SASH, P(-1.05, 2.85, 0), P(1.05, 2.85, 0), P(1.05, 2.85, 0.5), P(-1.05, 2.85, 0.5), DOWN); for (const s of [-1, 1]) f.tri(SHEET, P(s * 0.85, 3.45), P(s * 1.05, 2.85), P(s * 1.05, 2.85, 0.5), [n[1] * s, 0, -n[0] * s]); }
  f.window(...c, ...n, L1 + 0.35, 1.45, 2.45, { ...o, bars: [3, 4] }); f.window(...c, ...n, 8.35, 1.45, 1.45, { ...o, bars: [3, 2] });
  f.block(...c, ...n, 1.35, 3.5, 3.8, 0.06, GREEN);
  f.band(ring, EAVE - 0.16, EAVE, 0.22, SASH);
  // Low roofs in an L, a flat one in the corner behind them, and the round chimney that stands up through it.
  { const y = EAVE - 0.01, r = 12.5, q = 0.35, a = [22.6 + q, y, NE], R0 = [17.6, r, NE], R1 = [17.6, r, -18.6], R2 = [EAST, r, -18.6];
    f.quad(SHEET, [X - q, y, NE], [X - q, y, -15.4], R1, R0, UP); f.tri(SHEET, [X - q, y, -15.4], [13.3, y, Z + q], R1, UP); f.quad(SHEET, [13.3, y, Z + q], [EAST, y, Z + q], R2, R1, UP);
    f.quad(SHEET, a, [22.6 + q, y, -23.95], R1, R0, UP); f.quad(SHEET, [22.6 + q, y, -23.95], [EAST, y, -23.95], R2, R1, UP);
    f.tri(LIME, [X, y, NE - 0.02], [22.6, y, NE - 0.02], [17.6, r - 0.02, NE - 0.02], [0, 0, -1]); f.tri(DEEP, [EAST, y, Z], [EAST, y, -23.95], [EAST, r, -18.6], E);
    for (const s of [-1, 1]) { const u = s < 0 ? X - q : 22.6 + q; f.quad(SHEET, [u, y - 0.18, NE - 0.12], [17.6, r - 0.18, NE - 0.12], [17.6, r + 0.06, NE - 0.12], [u, y + 0.06, NE - 0.12], [0, 0, -1]); f.quad(SHEET, [u, y + 0.06, NE - 0.12], [17.6, r + 0.06, NE - 0.12], [17.6, r + 0.06, NE + 0.1], [u, y + 0.06, NE + 0.1], UP); } }
  f.quad(LEAD, [22.6, 9.2, NE], [EAST, 9.2, NE], [EAST, 9.2, -23.9], [22.6, 9.2, -23.9], UP);
  p.cyl(0.95, 1.3, 13.6, 20, brick('#a08b78'), 24.3, 14.3, -36.3); for (const y of [12, 14.2, 16.4, 18.4, 20.2]) p.cyl(1.06, 1.08, 0.22, 20, DEEP, 24.3, y, -36.3); p.cyl(0.7, 0.7, 0.1, 16, DARK, 24.3, 21.12, -36.3);
  for (const z of [-40.5, -36.8, -33.1]) { f.window(EAST, z, ...E, 6.2, 1.9, 1.7, { ...o, bars: [3, 2] }); f.window(EAST, z, ...E, 2.6, 1.9, 1.7, { ...o, bars: [3, 2] }); }
  for (const e of [north]) for (const x of [26, 30]) f.window(x, NE, ...e.n, 6, 1.3, 1.6, { ...o, bars: [2, 2] });

  // The shed beside it on Nordhemsgatan: one floor of yellow brick under a dark sheet roof that leans on the white gable's plot.
  const SHED = rect(11.45, 22.6, -56.4, NE - 0.03);
  f.walls(SHED, -drop, 4.6, LEMON); f.band(SHED, 4.35, 4.6, 0.16, IRON);
  f.quad(LEAD, [11.1, 4.55, -56.4], [11.1, 4.55, NE - 0.04], [22.6, 6.3, NE - 0.04], [22.6, 6.3, -56.4], UP); for (const [z, q] of [[-56.4, -1], [NE - 0.03, 1]]) f.tri(LEMON, [11.45, 4.6, z], [22.6, 4.6, z], [22.6, 6.3, z], [0, 0, q]); f.quad(LEMON, [22.6, 4.6, -56.4], [22.6, 4.6, NE], [22.6, 6.3, NE], [22.6, 6.3, -56.4], E);
  for (const [z, w] of [[-53.4, 3.4], [-46.2, 2.2]]) { f.window(11.45, z, ...W, 1.15, w, 2.1, { ...o, frame: IRON, bars: [2, 0], lit: 0.9 }); }
  f.window(11.45, -49.6, ...W, 0.75, 1.5, 2.5, { glass: OAK, frame: IRON, bar: OAK, bars: [1, 1], fw: 0.1, out: 0.03 });
  { const P = onto(11.45, -50.8, W); f.quad(SHEET, P(-5.2, 3.75), P(5.2, 3.75), P(5.2, 3.45, 0.8), P(-5.2, 3.45, 0.8), UP); f.quad(SASH, P(-5.2, 3.7), P(5.2, 3.7), P(5.2, 3.4, 0.8), P(-5.2, 3.4, 0.8), DOWN); f.quad(SHEET, P(-5.2, 3.38, 0.8), P(5.2, 3.38, 0.8), P(5.2, 3.47, 0.8), P(-5.2, 3.47, 0.8), [-1, 0, 0]); }
  const YARD = rect(22.62, 35.2, -57, NE - 0.03); f.walls(YARD, -drop, 4.4, GREIGE); f.quad(LEAD, [22.62, 4.4, -57], [35.2, 4.4, -57], [35.2, 4.4, NE], [22.62, 4.4, NE], UP); f.band(YARD, 4.2, 4.42, 0.12, IRON);

  // Eastwards along Tredje Långgatan: a plain house of pale brown brick, three floors with eight windows in each.
  const G = rect(EAST + 0.02, 52.95, -24, Z - 0.03), top = 10.5, z = G[2][1], b = { frame: SASH, fw: 0.08, out: 0.02, depth: 0.18, lit: 0.4, bars: [1, 0] }, step = 19.6 / 8;
  f.walls(G, -drop, 1.05, STONE); f.walls(G, 1.05, top, GREIGE); f.block(43.15, z, ...S, 19.6, 3.72, 3.92, 0.08, DEEP); f.block(43.15, z, ...S, 19.6, 3.45, 3.52, 0.05, DEEP); f.band(G, top - 0.2, top, 0.24, SASH);
  for (let i = 0; i < 8; i++) for (const [y, h] of [[4.75, 1.75], [7.75, 1.7]]) for (const [q, n] of [[z, S], [-24, N]]) { const x = EAST + step * (i + 0.5); f.window(x, q, ...n, y, 1.15, h, b); f.block(x, q, ...n, 1.4, y - 0.12, y, 0.07, DEEP); }
  for (const x of [35, 38.2, 41.3]) f.window(x, z, ...S, 0.85, 2.35, 2.35, { ...b, frame: IRON, bars: [2, 1], lit: 0.9 }); awning(f, 38.2, z, S, 9, 2.95, 3.4, 0.9, IRON);
  for (const x of [47.6, 49.7]) f.window(x, z, ...S, 1.75, 1.15, 1.45, b); f.window(51.9, z, ...S, 1.12, 1.1, 2.3, { glass: AMBER, frame: SASH, bar: AMBER, bars: [1, 1], fw: 0.1, out: 0.03 });
  f.hip(G[0][0], G[1][0], G[0][1], z, top, 13, SHEET, { over: 0.24, end: 0, wall: GREIGE }); f.chimney(39, -20.4, 11.6, 14, 0.8, 0.8, DEEP); f.chimney(48, -20.4, 11.6, 14, 0.8, 0.8, DEEP);
  f.drain({ a: [G[0][0], z], b: [G[1][0], z], n: S, len: 19.6 }, 19.35, -drop, top - 0.2, { out: 0.08, hex: SASH });

  // Last a low house: brick with tall workshop windows, and a steep roof of red sheet with four dormers.
  const M = rect(53, 62.75, -28.6, -13.55), mz = M[2][1], m0 = 4.75, m1 = 8.05, cx = 57.9, slant = 1.15;
  f.walls(M, -drop, 1.75, STONE); f.walls(M, 1.75, m0, DEEP); f.block(cx, mz, ...S, 9.75, 2.2, 2.42, 0.08, STONE); f.block(cx, mz, ...S, 9.75, m0 - 0.3, m0 - 0.1, 0.12, YELLOW);
  for (const [x, w] of [[53.3, 0.5], [58.3, 0.62], [62.45, 0.55]]) f.block(x, mz, ...S, w, 1.6, m0 - 0.2, 0.08, YELLOW);
  for (const x of [54.4, 55.85, 57.3, 59.6, 61.35]) { const w = x > 58 ? 1.4 : 1.12; f.window(x, mz, ...S, 3.1, w, 1.4, { ...b, bars: [2, 2], lit: 0.7 }); f.window(x, mz, ...S, 2.42, w, 0.68, { glass: OAK, door: false, frame: SASH, bar: SASH, bars: [6, 0], fw: 0.06, out: 0.02, depth: 0.14 }); }
  for (const [q, s] of [[mz, 1], [-28.6, -1]]) {
    const e = [0, 0.35, s]; f.quad(SHEET, [53, m0, q + s * 0.42], [62.75, m0, q + s * 0.42], [62.75, m1, q - s * slant], [53, m1, q - s * slant], e); f.quad(SASH, [53, m0, q], [62.75, m0, q], [62.75, m0, q + s * 0.42], [53, m0, q + s * 0.42], DOWN);
    f.quad(SHEET, [53, m1, q - s * slant], [62.75, m1, q - s * slant], [62.75, 9, -21.1], [53, 9, -21.1], UP);
    for (const [x, k] of [[53, -1], [62.75, 1]]) { f.quad(DEEP, [x, m0, q], [x, m1, q - s * slant], [x, m1, -21.1], [x, m0, -21.1], [k, 0, 0]); f.tri(DEEP, [x, m1, q - s * slant], [x, m1, -21.1], [x, 9, -21.1], [k, 0, 0]); }
    for (let i = 0; i <= 13; i++) f.quad(SASH, ...[[-0.02, 0], [0.02, 0], [0.02, 1], [-0.02, 1]].map(([d, t]) => [53.1 + i * 0.735 + d, m0 + (m1 - m0) * t, q + s * (0.46 - (0.42 + slant) * t)]), e);
    for (const x of [54.5, 56.8, 59.1, 61.4]) f.dormer(x, q - s * 0.02, ...(s > 0 ? S : N), 5.55, 1.3, 1.95, 1.2, SHEET, SHEET, { ...b, frame: SASH, rise: 0.4, trim: 0.25, sill: 0.1, bars: [1, 0] });
  }
  f.chimney(58, -22, 8.5, 10.4, 0.8, 0.8, DEEP); f.drain({ a: [53, mz], b: [62.75, mz], n: S, len: 9.75 }, 9.6, -drop, m0, { out: 0.12, hex: SASH });

  // Plank fences round the tables outside.
  for (const [[x0, z0], , [x1, z1]] of PLANKS) {
    const westward = x1 - x0 < 3, side = westward ? [[x1, z0], [x0, z0], [x0, z1], [x1, z1]] : [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
    side.slice(1).forEach((b1, i) => { const a = side[i], l = Math.hypot(b1[0] - a[0], b1[1] - a[1]), k = Math.max(2, Math.round(l / 0.24)), Q = (t, y) => [a[0] + (b1[0] - a[0]) * t, y + 0.1, a[1] + (b1[1] - a[1]) * t], dx = Math.abs(b1[0] - a[0]) > 0.1;
      for (const y of [0.35, 0.92]) p.box(dx ? l : 0.05, 0.09, dx ? 0.05 : l, DECK, ...Q(0.5, y)); for (let j = 0; j <= k; j++) p.box(dx ? 0.09 : 0.03, 1, dx ? 0.03 : 0.09, DECK, ...Q(j / k, 0.45)); });
    const l = westward ? z1 - z0 : x1 - x0, m = Math.floor(l / 2.4); for (let i = 0; i < m; i++) { const t = (l * (i + 0.5)) / m; table(p, westward ? (x0 + x1) / 2 : x0 + t, westward ? z0 + t : (z0 + z1) / 2, DECK, westward); }
  }
}
