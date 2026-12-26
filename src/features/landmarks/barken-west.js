// Kvarteret Barken, the west half: the corner houses of 1905 (Tredje Långgatan) and 1904 (Fjärde Långgatan) towards Värmlandsgatan, and the telegraph works of 1919 beside the second.
// Rows of windows, bays, gables and heights are measured off the first drawings of both corner houses; colours, and what differs from the drawings today, are read off the photos of 2014. Both are in the
// city museum's report on the block (barken-report in docs/reference/photos.md). The plans follow the map. The telegraph works' heights are scaled from its photos.
// Seen only from the air (2025): roofs over the yards and the round stair towers there. Guesses: the windows in the yards. The café's sign, the year and the house numbers are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, corner, onto } from './corner-turrets.js';
import { edges, wall } from './facade.js';
import { front, yard } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { inner } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { gallery } from './linneaborg.js';
import { corbels } from './masonry.js';
import { at, balcony, round } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0), stone = (h) => paint(h, 'step');
const RED = sheet('#8f5a53'), IRON = flat('#2b2e30'), CHIMNEY = brick('#93695d'), FOOT = stone('#8e8880'), CREAM = plaster('#c9bea6'), YARD_SASH = flat('#8a8378');

const O = [-1166, 1020], from = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
// Every plan begins with a street front and goes round against the clock as seen from above; both corners are cut off.
const NORTH = from([[-1186.63, 994.9], [-1181.8, 1022.3], [-1153.9, 1017.1], [-1155, 1011.4], [-1170.2, 1014.2], [-1172.3, 1003], [-1157.5, 999.85], [-1159.9, 987.85], [-1184.8, 992.47]]);
const SOUTH = from([[-1181.8, 1022.3], [-1176.51, 1050.38], [-1174.86, 1051.51], [-1151.1, 1047.1], [-1153.6, 1035.1], [-1166.9, 1037.6], [-1168.9, 1025.9], [-1155.6, 1023.4], [-1156.4, 1017.6]]);
const WORKS = from([[-1151.2, 1046.8], [-1120.1, 1041], [-1123.8, 1021.3], [-1133.7, 1023.2], [-1132.5, 1029.6], [-1149.2, 1032.7], [-1150.3, 1027.3], [-1154.9, 1028.2]]);
const CUT = edges(NORTH)[8];

export default [
  { name: 'Barken, corner of Tredje Långgatan', at: [-1180, 1005], origin: O, heading: 0, door: [-20.6, -26.8], build: north, shops: [counter(CUT, [], CUT.len / 2, 3.1, 13.7, true)] },
  { name: 'Barken, corner of Fjärde Långgatan', at: [-1166, 1048], origin: O, heading: 0, door: [-9.6, 32], build: south },
  { name: 'Barken, telegraph works', at: [-1138, 1040], origin: O, heading: 0, door: [31, 25], build: works },
];

const part = (e, t0, t1) => ({ ...edge(at(e, t0), at(e, t1)), n: e.n });
const V = ([x, z], y) => [x, y, z];

/** Brick arch standing `d` out of the wall: from (t - half) to (t + half), springing at y and `rise` high. */
export function bow(f, e, t, y, half, rise, thick, hex, d = 0.04, K = 10) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], q = (i, o) => { const a = (i * Math.PI) / K; return [Math.cos(a) * (half + o), y + Math.sin(a) * (rise + o)]; };
  for (let i = 0; i < K; i++) {
    const [a, b, c, g] = [q(i, 0), q(i + 1, 0), q(i + 1, thick), q(i, thick)], u = c[0] + g[0], v = c[1] + g[1] - 2 * y;
    f.quad(hex, P(...a, d), P(...b, d), P(...c, d), P(...g, d), N); f.quad(hex, P(...g, d), P(...c, d), P(...c, 0), P(...g, 0), [e.n[1] * u, v, -e.n[0] * u]); f.quad(hex, P(...a, d), P(...b, d), P(...b, 0), P(...a, 0), [-e.n[1] * u, -v, e.n[0] * u]);
  }
}
/** Gable or dormer: half its outline from below, [half width, height], stands `d` out of the wall and runs `back` metres into the roof under a cap of sheet with a rim. */
export function crown(f, e, t, half, d, back, face, rim, cap) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], base = half[0][1], top = half.at(-1)[1], w = half[0][0], mid = [0, base];
  const line = [...half, ...half.filter(([u]) => u > 0).reverse().map(([u, y]) => [-u, y])], shrunk = line.map(([u, y]) => [u * (1 - 0.13 / w), y - 0.13 * ((y - base) / (top - base))]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, a1, b1] = [line[i], line[i + 1], shrunk[i], shrunk[i + 1]], u = Math.abs(a[0] - b[0]) < 1e-6 ? a[0] : 0, side = u !== 0, s = a[0] + b[0];
    f.tri(face, P(...a, d), P(...b, d), P(...mid, d), N);
    f.quad(side ? face : cap, P(...a, side ? d : d + 0.14), P(...b, side ? d : d + 0.14), P(...b, -back), P(...a, -back), side ? [e.n[1] * s, 0, -e.n[0] * s] : [e.n[1] * s * 0.4, 1, -e.n[0] * s * 0.4]);
    if (!side) { f.quad(rim, P(...a, d + 0.12), P(...b, d + 0.12), P(...b1, d + 0.12), P(...a1, d + 0.12), N); f.quad(rim, P(...a1, d + 0.12), P(...b1, d + 0.12), P(...b1, d), P(...a1, d), [-e.n[1] * s, -1, e.n[0] * s]); }
  }
}
/** Panel of crossed bricks, sunk into the wall. */
function lattice(f, F, t, w, y0, y1, hex, dark, d = 0) {
  F.window(t, y0, w, y1 - y0, { glass: dark, door: false, frame: hex, fw: 0.05, out: 0.015, bars: [0, 0], depth: 0.09, proud: d });
  const P = onto(...at(F.e, t), F.e.n), N = [F.e.n[0], 0, F.e.n[1]], h = y1 - y0, rows = Math.max(1, Math.round(h / 0.34)), n = Math.round((w * rows) / h), a = w / n, b = h / rows, r = 0.035;
  for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) for (const s of [-1, 1]) { const u = -w / 2 + (i + 0.5) * a, v = y0 + (k + 0.5) * b; f.quad(hex, P(u - (s * a) / 2, v - b / 2 - r, d - 0.015), P(u - (s * a) / 2, v - b / 2 + r, d - 0.015), P(u + (s * a) / 2, v + b / 2 + r, d - 0.015), P(u + (s * a) / 2, v + b / 2 - r, d - 0.015), N); }
}
/** Mansard over a plan: insets of each wall at the knee and at the top. Walls numbered in `gables` go straight up. */
function mansard(p, f, ring, gables, [eave, knee, ridge], mid, up, hex, side) {
  const E = edges(ring), own = (d) => inner(E, d.map((v, i) => (gables.includes(i) ? 0 : v))), rings = [own(mid.map(() => -0.05)), own(mid), own(up)], ys = [eave, knee, ridge];
  for (const k of [0, 1]) E.forEach(({ n }, i) => {
    const j = (i + 1) % E.length, gone = gables.includes(i), [a, b] = [rings[k], rings[k + 1]], cut = gone && k ? 0.05 : 0, y = ys[k + 1] - cut; // the lid has an edge of its own: a party wall ends below it, its corners on the slopes
    const down = (m) => b[m].map((v, c) => v + ((a[m][c] - v) * cut) / (ys[k + 1] - ys[k]));
    f.quad(gone ? side : hex, V(a[i], ys[k]), V(a[j], ys[k]), V(down(j), y), V(down(i), y), [n[0], gone ? 0 : 1, n[1]]);
  });
  p.prism(rings[2], ridge - 0.05, ridge, hex, hex);
}
/** The low wing along the neighbour: roof from the party wall a-b down to the yard wall c-d; the four points go round like the plan. */
function lean(f, [a, b, c, d], eave, top, hex, side) {
  const e = edge(c, d), n = [e.n[0], 0, e.n[1]], [c1, d1] = [off(c, e.n, 0.3), off(d, e.n, 0.3)], y = eave - 0.12, run = (b[0] - c[0]) * e.n[0] + (b[1] - c[1]) * e.n[1], low = y + ((top - y) * 0.3) / (0.3 - run); // low: the roof right above the yard wall
  f.quad(hex, V(a, top), V(b, top), V(c1, y), V(d1, y), [n[0], 2, n[2]]); f.quad(side, V(a, eave - 0.1), V(b, eave - 0.1), V(b, top), V(a, top), [-n[0], 0, -n[2]]);
  f.quad(hex, V(c, y - 0.1), V(d, y - 0.1), V(d1, y), V(c1, y), [n[0], -1, n[2]]); for (const [v, w, q] of [[b, c, b], [d, a, a]]) { const m = edge(v, w).n; for (const g of [[V(v, eave - 0.1), V(w, eave - 0.1), V(q, top)], [V(q === v ? w : v, eave - 0.1), V(q === v ? w : v, low), V(q, top)]]) f.tri(side, ...g, [m[0], 0, m[1]]); }
}
/** Round stair tower in a yard under a low cone. */
function stairs(p, f, x, z, r, y0, y1, side, o) {
  const c = [x - O[0], z - O[1]], ring = (q) => round(...c, [1, 0], q, 12); f.walls(ring(r), y0, y1, side); f.walls(ring(r + 0.2), y1 - 0.02, y1 + 0.1, RED); p.walls(ring(r + 0.2), y1 + 0.1, y1 + 1.2, RED, ring(0.05));
  for (const e of edges(ring(r))) if (e.n[0] > 0.8) for (let y = 2.9; y < y1 - 1.6; y += 3.3) f.window(...at(e, e.len / 2), ...e.n, y, 0.62, 1.3, { ...o, bars: [0, 1] });
}
/** Walls of a plan: the numbered street walls in `face` over a foot, all others in `plain`. */
function shell(f, ring, streets, drop, foot, eave, face, plain) {
  edges(ring).forEach((e, i) => { const s = streets.includes(i); wall(f, e, -drop, s ? foot : 0.6, FOOT); wall(f, e, s ? foot : 0.6, eave, s ? face : plain); });
}
/** Cellar window in the foot, where the pavement leaves room for one. */
function cellar(p, F, t, w, top) { const y = p.ground(...at(F.e, t)) + 0.28; if (top - y > 0.28) F.window(t, y, w, Math.min(0.5, top - y), { frame: FOOT, fw: 0.03, out: 0.01, bars: [1, 0], bar: IRON, depth: 0.16, lit: 0.1 }); }
/** Level of a door's sill at `t`. */
const sill = (p, F, t) => p.ground(...at(F.e, t)) + 0.08;
const YARD = { frame: YARD_SASH, bar: YARD_SASH, fw: 0.05, out: 0.02, bars: [1, 1] };

/** 1905: gables with a clipped top at both ends of each front, windows of two floors under one round arch, three balconies on the cut corner. */
function north(p, f, drop) {
  const WALL = brick('#b09c89'), RIM = brick('#a38c78'), BAND = brick('#875347'), SHADE = brick('#96836f'), SASH = flat('#74302c'), OAK = paint('#493a32', 'wood'), WINE = flat('#6d2831');
  const EAVE = 13.7, FOOTTOP = 0.93, all = edges(NORTH), W = all[0], N = all[7], C = all[8], o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: -0.02, depth: 0.2, lit: 0.4 };
  const BLIND = { glass: SHADE, door: false, frame: RIM, fw: 0.05, out: 0.015, bars: [0, 0] }; // sunk panel or arch of brick; the thin frame is what gives it sides
  shell(f, NORTH, [0, 7, 8], drop, FOOTTOP, EAVE, WALL, CREAM);
  const column = (F, t, w, d) => { // the three upper floors
    F.window(t, 5.1, w, 2.05, { ...o, proud: d }); F.window(t, 7.45, w - 0.1, 0.72, { ...BLIND, depth: 0.07, proud: d });
    F.window(t, 8.4, w, 1.95, { ...o, proud: d }); F.window(t, 10.42, w, w / 2, { ...BLIND, arch: true, depth: 0.1, proud: d }); bow(f, F.e, t, 10.42, w / 2 + 0.06, w / 2 + 0.06, 0.2, RIM, 0.03); F.window(t, 11.45, w, 1.65, { ...o, proud: d });
    for (const y of [5.1, 8.4, 11.45]) F.block(t, w + 0.24, y - 0.13, y, d + 0.08, RIM);
  };
  const street = (e, bays, axes, low, pipe) => {
    const F = front(f, e);
    for (const [t0, t1, ts] of bays) { // the ends stand out a little and rise above the eaves
      const m = (t0 + t1) / 2, h = (t1 - t0) / 2, d = 0.3, S = part(e, t0, t1), A = off(S.a, e.n, d), B = off(S.b, e.n, d), G = front(f, { ...S, a: A, b: B });
      for (const g of [edge(S.a, A), G.e, edge(B, S.b)]) wall(f, g, 4.35, EAVE, WALL);
      crown(f, e, m, [[h, EAVE], [h, 14.4], [h * 0.64, 15.75], [h * 0.24, 16.4]], d, 3.2, WALL, RIM, RED); f.window(...at(G.e, h), ...e.n, 14.55, 0.62, 0.62, o);
      for (const t of ts) column(G, t - t0, 1.1, 0); G.lines([4.6, 10.36], 0.14, BAND);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const k = (i + 0.5) / 5; F.block(m + s * h * (0.93 - 0.32 * k), 0.16, 14.28 + 1.3 * k - 0.16, 14.28 + 1.3 * k + 0.12, d + 0.07, RIM); }
      F.keep(t0, t1, 4.3, 17);
    }
    for (const [t, w = 1.1] of axes) column(F, t, w, 0);
    for (const [t, w, kind] of low) {
      const y = sill(p, F, t);
      if (kind === 'shop') F.window(t, 1.35, w, 2.4, { ...o, bars: [1, 0], lit: 0.9, fw: 0.09 });
      else if (kind === 'gate') F.window(t, y, w, 3.45 - y, { ...o, glass: OAK, bar: OAK, bars: [1, 2], door: true, panes: true });
      else { F.window(t, 1.87, w, 1.95, { ...o, arch: 0.12 }); F.block(t, w + 0.24, 1.74, 1.87, 0.08, RIM); cellar(p, F, t, 0.75, FOOTTOP); }
    }
    F.lines([1.3, 2, 2.7, 3.4], 0.13, BAND); F.lines([4.6, 10.36], 0.14, BAND);
    F.block(e.len / 2, e.len, FOOTTOP - 0.02, FOOTTOP + 0.06, 0.06, FOOT); F.block(e.len / 2, e.len, 4.08, 4.35, 0.32, RIM); // the belt carries the bays
    const [a, b] = [bays[0][1], bays[1][0]], S = part(e, a, b); corbels(f, S, 13.4, RIM, { pitch: 0.42, w: 0.2, h: 0.26, d: 0.14 }); F.block((a + b) / 2, b - a, 13.4, 13.55, 0.2, RIM); F.block((a + b) / 2, b - a, 13.55, 13.74, 0.36, RED);
    F.drain(pipe, -drop, 13.5, IRON, 0.1);
  };
  street(W, [[0, 3.97, [1.97]], [23.55, W.len, [24.85, 26.7]]], [[5], [7], [9.8, 1.5], [12.5], [14.95], [17.65, 1.5], [20.5], [22.4]], [[1.97, 2.1, 'shop'], [5, 1.1], [7, 1.1], [9.8, 1.5], [12.5, 1.35, 'gate'], [14.95, 1.1], [17.65, 1.5], [20.5, 1.1], [22.4, 1.1], [24.85, 1.1], [26.7, 1.1]], 13.75);
  street(N, [[0, 4.55, [1.45, 3.28]], [21.45, N.len, [23.3]]], [[5.96], [8.3], [10.65], [13.1], [15.5], [17.85], [20.2]], [[1.3, 1.9, 'gate'], [3.62, 1.1], [5.96, 1.1], [8.3, 1.1], [10.65, 1.1], [13.1, 1.1], [15.5, 1.1], [17.85, 1.1], [20.2, 1.1], [23.1, 2.1, 'shop']], 14.3);
  for (const [e, t] of [[W, 1.97], [N, 23.1]]) awning(f, at(e, t), e.n, 3.1, 2.75, 3.75, 1.25, WINE);
  // The cut corner.
  const K = front(f, C), m = C.len / 2, y0 = sill(p, K, m); K.window(m, y0, 1.25, 3.2 - y0, { ...o, glass: SASH, bars: [1, 1], door: true, panes: true });
  for (const y of [4.6, 7.95, 11.15]) {
    K.window(m, y, 1.3, y > 11 ? 2.25 : 2.55, { ...o, bars: [1, 2] }); balcony(f, ...at(C, m), C.n, y - 0.02, 1.38, 1.15, IRON, IRON, IRON, false);
    for (const s of [-1.25, 1.25]) { const q = at(C, m + s), r = off(q, C.n, 1); p.limb(V(off(q, C.n, 0.05), y - 1.9), V(r, y - 0.28), 0.035, 0.035, IRON, 5); }
  }
  K.lines([10.36], 0.14, BAND); K.block(m, C.len, 4.08, 4.35, 0.12, RIM); for (const q of [part(C, 0, m - 0.8), part(C, m + 0.8, C.len)]) corbels(f, q, 13.4, RIM, { pitch: 0.42, w: 0.2, h: 0.26, d: 0.14 }); K.block(m, C.len, 13.4, 13.55, 0.2, RIM); K.block(m, C.len, 13.55, 13.74, 0.36, RED);
  // Roofs, dormers, chimneys, yard.
  const L = [NORTH[0], NORTH[1], ...from([[-1169.1, 1019.93]]), NORTH[5], NORTH[6], NORTH[7], NORTH[8]];
  mansard(p, f, L, [1, 4], [EAVE, 16, 17.5], [1.6, 0, 1.6, 1.6, 0, 1.6, 1.6], [5.2, 0, 5.2, 5.2, 0, 5.2, 6.2], RED, CREAM);
  lean(f, [...from([[-1171, 1020.29]]), NORTH[2], NORTH[3], NORTH[4]], EAVE, 16.6, RED, CREAM);
  for (const [e, ts] of [[W, [6, 9.8, 13.75, 17.65, 21.4]], [N, [7.1, 11.9, 16.7, 20.2]], [C, [m]]]) for (const t of ts) {
    crown(f, e, t, [[0.58, 14.3], [0.58, 15.35], [0, 15.85]], -0.4, 2.6, RED, RED, RED); f.window(...off(at(e, t), e.n, -0.4), ...e.n, 14.5, 0.66, 0.8, { ...o, out: 0.03, depth: 0.08 });
  }
  for (const [x, z, w] of [[-1179.5, 1003.5, 1.1], [-1178, 1010.5, 0.9], [-1176.5, 1018, 1.3], [-1173.5, 996.8, 1], [-1167.5, 995.6, 0.9], [-1160.7, 995, 0.9]]) f.chimney(x - O[0], z - O[1], 16.8, 18.7, w, 0.7, CHIMNEY);
  yard(f, all, [3, 5], [1.7, 5.1, 8.4, 11.5], YARD);
  yard(f, [part(all[4], 0, 3.7), part(all[4], 7.6, all[4].len)], [0, 1], [1.7, 5.1, 8.4, 11.5], YARD); // beside the stair tower
  stairs(p, f, -1162.5, 1012.3, 1.8, -drop, 12.9, CREAM, YARD); stairs(p, f, -1171.2, 1008.6, 1.8, -drop, 12.9, CREAM, YARD);
}

/** 1904: an eight-sided tower with three curved balconies on the corner, two flat bays with rounded tops on each front. */
function south(p, f, drop) {
  const WALL = brick('#b8a591'), RIM = brick('#a89280'), DEEP = brick('#7a685a'), SASH = flat('#b39468'), SILLS = flat('#c4a263'), OAK = paint('#493a32', 'wood'), HOOD = sheet('#b9bec0'), LEAD = sheet('#4b5558');
  const EAVE = 13.5, FOOTTOP = 0.62, all = edges(SOUTH), W = all[0], S = all[2], o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: -0.02, depth: 0.2, lit: 0.4 };
  shell(f, SOUTH, [0, 1, 2], drop, FOOTTOP, EAVE, WALL, CREAM);
  const pane = (F, t, y, w, h, arch = 0.16) => { F.window(t, y, w, h, { ...o, arch, bars: [w > 1.4 ? 2 : 1, 1] }); F.block(t, w + 0.16, y - 0.12, y, 0.09, SILLS); if (arch) bow(f, F.e, t, y + h - arch, w / 2 + 0.07, arch + 0.05, 0.2, RIM); };
  const street = (e, bays, axes, top, low, attics, pipes) => {
    const F = front(f, e);
    for (const [t0, t1] of bays) {
      const m = (t0 + t1) / 2, h = (t1 - t0) / 2, d = 0.28, q = part(e, t0, t1), A = off(q.a, e.n, d), B = off(q.b, e.n, d), G = front(f, { ...q, a: A, b: B });
      for (const g of [edge(q.a, A), G.e, edge(B, q.b)]) wall(f, g, 3.95, EAVE - 0.2, WALL); f.quad(RIM, V(q.a, 3.95), V(q.b, 3.95), V(B, 3.95), V(A, 3.95), [0, -1, 0]); corbels(f, part(e, t0 + 0.8, t1 - 0.8), 3.95, RIM, { pitch: 0.3, w: 0.14, h: 0.16, d: 0.2 });
      for (const s of [-0.75, 0.75]) { pane(G, h + s, 4.75, 1.1, 1.9); pane(G, h + s, 7.95, 1.1, 1.95); } for (const s of [-1, 0, 1]) pane(G, h + s, 11.2, 0.66, 1.95, 0.2);
      bow(f, G.e, h, 9.95, 1.55, 0.42, 0.2, RIM, 0.07); lattice(f, G, h, 2.75, 7.0, 7.62, WALL, DEEP); lattice(f, G, h, 2.75, 4.15, 4.48, WALL, DEEP);
      crown(f, e, m, [[h + 0.12, EAVE - 0.2], [h + 0.12, 13.72], [h - 0.2, 13.95], [h * 0.8, 14.45], [h * 0.58, 14.88], [h * 0.3, 15.16], [0, 15.26]], d + 0.02, 3, WALL, RIM, RED);
      const X = off(at(e, m), e.n, d + 0.02), s = [e.n[1], -e.n[0]]; for (const [u, w, v, a] of [[-0.86, 0.6, 0.62, 0.3], [0, 0.6, 0.85, 0], [0.86, 0.6, 0.62, 0.3]]) f.window(X[0] + s[0] * u, X[1] + s[1] * u, ...e.n, 13.9, w, v, { ...o, arch: a || false, bars: [0, 0] });
      F.keep(t0, t1, 3.9, 16);
    }
    for (const [t, w = 1.1] of axes) for (const [y, h] of [[4.75, 1.9], [7.95, 1.95]]) pane(F, t, y, w, h);
    for (const [t, w] of top) pane(F, t, 11.15, w, 1.78, false);
    for (const [t, w, gate] of low) { const y = sill(p, F, t); if (gate) F.window(t, y, w, 3.3 - y, { ...o, glass: OAK, bar: OAK, arch: 0.2, bars: [1, 2], door: true, panes: true }); else { pane(F, t, 1.35, w, 1.95); cellar(p, F, t, Math.min(w, 0.9), FOOTTOP); } if (gate) bow(f, e, t, 3.1, w / 2 + 0.07, 0.25, 0.2, RIM); }
    // Belts and eaves run from bay to bay.
    let s = 0; for (const [a, b] of [...bays, [e.len, e.len]]) { if (a - s > 0.3) { const m = (a + s) / 2, l = a - s; for (const y of [4.3, 10.85]) { F.block(m, l, y, y + 0.12, 0.07, RIM); F.block(m, l, y + 0.12, y + 0.22, 0.13, RIM); } F.block(m, l, 13.18, 13.32, 0.18, RIM); F.block(m, l, 13.32, 13.54, 0.36, RED); corbels(f, part(e, s, a), 13.18, RIM, { pitch: 0.55, w: 0.16, h: 0.22, d: 0.12 }); } s = b; }
    F.block(e.len / 2, e.len, FOOTTOP - 0.02, FOOTTOP + 0.06, 0.05, FOOT); for (const t of pipes) F.drain(t, -drop, 13.3, RED, 0.08);
    for (const t of attics) { crown(f, e, t, [[0.72, 13.95], [0.72, 14.75], [0.6, 15.06], [0.34, 15.27], [0, 15.34]], -0.3, 2.4, RED, RED, RED); f.window(...off(at(e, t), e.n, -0.3), ...e.n, 14.12, 0.9, 1.05, { ...o, arch: 0.35, out: 0.03, depth: 0.08 }); }
    return F;
  };
  const F = street(W, [[3.9, 8.37], [20.1, 24.55]], [[1.25, 0.85], [2.5, 0.85], [10.1, 1.7], [13.2], [15.3], [18.4, 1.7], [25.8, 1]], [[1.25, 0.85], [2.5, 0.85], [9.65, 0.7], [10.55, 0.7], [13.05, 0.8], [14.25, 1], [15.45, 0.8], [17.95, 0.7], [18.85, 0.7], [25.8, 1]],
    [[1.9, 1.9], [6.13, 2.1, 'gate'], [10.1, 1.7], [13.2, 1.1], [15.3, 1.1], [18.4, 1.45, 'door'], [21.6, 1.1], [23.1, 1.1], [25.8, 1.1]], [10.1, 14.25, 18.4], [0.3, 11.7, 24.9]);
  street(S, [[3.93, 8.48], [19.1, 23.7]], [[2.75, 1], [10.5, 1.7], [14], [17.5, 1.7]], [[2.75, 1], [10.05, 0.7], [10.95, 0.7], [14, 1.1], [17.05, 0.7], [17.95, 0.7]], [[2.75, 1.1], [5.45, 1.1], [6.95, 1.1], [10.5, 1.7], [14, 1.1], [17.5, 1.7], [20.65, 1.1], [22.15, 1.1]], [10.5, 14, 17.5], [3.62, 12.4]);
  for (const y of [4.65, 7.85, 11.05]) { balcony(f, ...at(W, 14.25), W.n, y - 0.02, 1.75, 0.95, IRON, IRON, IRON, false); for (const s of [-1.55, 1.55]) { const q = at(W, 14.25 + s); p.limb(V(off(q, W.n, 0.05), y - 1), V(off(q, W.n, 0.8), y - 0.28), 0.04, 0.04, IRON, 5); } }
  for (const y of [4.75, 7.95]) F.keep(12.4, 16.1, y - 0.4, y);
  // The tower: its outer faces lie in the lines of both fronts.
  const FLUSH = 2.45, r = FLUSH / Math.cos(Math.PI / 8), c = corner(W, S, 2.4 * Math.SQRT2), T = around(p, c, 8), ring = T.ring(r);
  f.walls(ring, -drop, FOOTTOP, FOOT); f.walls(ring, FOOTTOP, 16.75, WALL); for (const y of [4.3, 10.85]) { f.band(ring, y, y + 0.12, 0.07, RIM); f.band(ring, y + 0.12, y + 0.22, 0.13, RIM); }
  f.band(ring, 14.42, 14.6, 0.1, RIM); f.band(ring, 16.4, 16.6, 0.14, RIM); f.band(ring, 16.6, 16.8, 0.42, RED);
  T.faces(r, -0.1, (e, q) => {
    const G = front(f, e), m = e.len / 2, out = e.b.map((v, i) => v - e.a[i]).reduce((v, d, i) => v + d * (W.n[i] + S.n[i]), 0);
    for (const s of [-0.38, 0.38]) if (q > 0.5 || s * out > 0) { // beside the roof only the outer one is clear
      G.window(m + s, 14.85, 0.5, 1.2, { ...o, arch: true, bars: [1, 0], thick: 0.02 }); bow(f, e, m + s, 15.8, 0.3, 0.3, 0.1, RIM, 0.04, 6);
    }
    if (q > 0.5) lattice(f, G, m, 1.6, 13.72, 14.24, WALL, DEEP);
    if (q > 0.98) { pane(G, m, 1.35, 1.1, 1.95); for (const y of [4.65, 7.85, 11.05]) { G.window(m, y, 1.15, 2.3, { ...o, arch: y < 11 ? 0.16 : false, bars: [1, 2] }); if (y < 11) bow(f, e, m, y + 2.14, 0.65, 0.21, 0.2, RIM); } }
  });
  for (const y of [4.56, 7.8, 11]) gallery(p, f, c, FLUSH, y, 1.1, IRON);
  T.stack([[r + 0.42, 16.8], [r + 0.12, 17.05], [r + 0.02, 17.9], [r - 0.3, 18.5], [1.25, 19.05]], HOOD); T.stack([[1.3, 18.95], [1.3, 19.15], [1.05, 19.2], [1.05, 20.6], [1.35, 20.65], [1.3, 20.8], [0.85, 21.1], [0.35, 21.4], [0.1, 21.55]], LEAD);
  for (const e of edges(T.ring(1.05))) f.window(...at(e, e.len / 2), ...e.n, 19.4, 0.42, 1, { frame: LEAD, bar: LEAD, arch: true, bars: [0, 0], fw: 0.05, out: 0.03, depth: 0.05, lit: 0 });
  p.limb([c.x, 21.4, c.z], [c.x, 22.5, c.z], 0.05, 0.03, IRON, 5); p.ball(0.17, LEAD, c.x, 22.1, c.z);
  // Roofs, chimneys, yard.
  const L = [SOUTH[0], SOUTH[1], SOUTH[2], SOUTH[3], SOUTH[4], SOUTH[5], ...from([[-1169.6, 1020.04]])];
  mansard(p, f, L, [3, 6], [EAVE, 16.3, 17.6], [1.6, 1.6, 1.6, 0, 1.6, 1.6, 0], [5, 6.2, 5, 0, 5, 5, 0], RED, CREAM);
  lean(f, [SOUTH[8], ...from([[-1171, 1020.3]]), SOUTH[6], SOUTH[7]], EAVE, 16.6, RED, CREAM);
  for (const [x, z, w] of [[-1176.5, 1024.5, 1.1], [-1175, 1031, 1.3], [-1173.8, 1038.5, 1.1], [-1168.5, 1044.8, 0.9], [-1161.5, 1043.5, 1.1], [-1154.4, 1042, 0.9]]) f.chimney(x - O[0], z - O[1], 16.9, 18.9, w, 0.7, CHIMNEY);
  yard(f, all, [4, 5, 6], [1.4, 4.75, 7.95, 11.1], YARD); stairs(p, f, -1160.4, 1036.2, 1.9, -drop, 12.7, CREAM, YARD); stairs(p, f, -1168.5, 1029.6, 1.8, -drop, 12.7, CREAM, YARD);
}

/** 1919: white-painted brick, tall arches with iron grilles, flat pilasters that end in urns, a strip of dormers over a low slope of tiles. */
function works(p, f, drop) {
  const WALL = brick('#d5d3cd'), ARCH = brick('#c4c1b9'), GRANITE = stone('#94756a'), GREEN = sheet('#7fa394'), TILE = paint('#a9543f', 'tile'), ORANGE = paint('#bd7a52', 'tile'), PALE = plaster('#cfc6ba'), SASH = flat('#30383c'), OAK = paint('#493a32', 'wood');
  const EAVE = 12.5, all = edges(WORKS), e = all[0], F = front(f, e), step = e.len / 8, o = { frame: SASH, bar: SASH, bars: [0, 1], fw: 0.06, out: -0.02, depth: 0.16, lit: 0.35 };
  all.forEach((w) => { wall(f, w, -drop, 0.45, GRANITE); wall(f, w, 0.45, EAVE, WALL); });
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) * step, gate = i === 7, w = gate ? 2.5 : 1.85, top = 4.05, y = gate ? sill(p, F, t) - 0.06 : 0.8, spring = top - w / 2;
    if (gate) F.window(t, y, w, top - y, { glass: OAK, bar: OAK, door: true, planks: true, frame: GRANITE, fw: 0.05, out: 0.02, arch: true, bars: [1, 0], depth: 0.5 }); else { F.window(t, y, w, top - y, { ...o, arch: true, bars: [6, 9], thick: 0.014, fw: 0.05 }); F.block(t, w + 0.3, y - 0.16, y, 0.1, GRANITE); }
    bow(f, e, t, spring, w / 2 + (gate ? 0.3 : 0.02), w / 2 + (gate ? 0.3 : 0.02), 0.3, ARCH, 0.06, 14);
    if (gate) { // granite frame, rounded blocks on the jambs, iron rays above the leaves
      bow(f, e, t, spring, w / 2, w / 2, 0.3, GRANITE, 0.12, 14); for (const s of [-1, 1]) { F.block(t + s * (w / 2 + 0.24), 0.5, y - 0.3, 0.95, 0.24, GRANITE); for (let k = 0; k < 4; k++) F.block(t + s * (w / 2 + 0.24), 0.46, 0.97 + k * 0.42, 1.36 + k * 0.42, 0.2, GRANITE); F.block(t + s * (w / 2 + 0.24), 0.54, 2.66, 2.8, 0.26, GRANITE); }
      const P = onto(...at(e, t), e.n), R = (a, q) => P(Math.cos(a) * q, spring + Math.sin(a) * q, -0.2); for (let k = 0; k <= 10; k++) p.limb(R((k * Math.PI) / 10, 0.12), R((k * Math.PI) / 10, w / 2), 0.014, 0.014, IRON, 4);
      for (const q of [0.45, 0.85]) for (let k = 0; k < 10; k++) p.limb(R((k * Math.PI) / 10, q), R(((k + 1) * Math.PI) / 10, q), 0.012, 0.012, IRON, 4); p.limb(P(-w / 2, spring, -0.2), P(w / 2, spring, -0.2), 0.04, 0.04, IRON, 4);
    }
    // Keystone: a block with a scroll above and below.
    const s = [e.n[1], -e.n[0]], [x, z] = at(e, t), k0 = top + (gate ? 0.05 : -0.08); F.block(t, 0.34, k0, k0 + 0.55, 0.2, GRANITE); for (const [v, d, r] of [[k0 + 0.55, 0.17, 0.16], [k0 + 0.03, 0.15, 0.11]]) { const [a, b] = [-0.2, 0.2].map((u) => [x + s[0] * u + e.n[0] * d, v, z + s[1] * u + e.n[1] * d]); p.limb(a, b, r, r, GRANITE, 10); }
    F.window(t, 5.75, 1.4, 2.1, o); F.window(t, 9, 1.45, 1.95, o); F.block(t, 1.65, 8.88, 9, 0.08, SASH); bow(f, e, t, 10.98, 0.78, 0.2, 0.16, ARCH, 0.04);
    if (i) { const m = i * step; F.block(m, 0.95, 5.3, 10.7, 0.1, WALL); F.block(m, 1.1, 10.7, 10.84, 0.18, GRANITE); const [ux, uz] = off(at(e, m), e.n, 0.02); p.lathe([[0.24, 0], [0.15, 0.1], [0.3, 0.26], [0.37, 0.46], [0.36, 0.56], [0.27, 0.74], [0.2, 0.78], [0.02, 0.8]], 12, GRANITE, ux, 10.84, uz); }
  }
  const ledge = (y0, y1, d, hex) => F.block(e.len / 2, e.len, y0, y1, d, hex);
  ledge(4.95, 5.2, 0.16, GRANITE); ledge(5.2, 5.28, 0.22, GREEN); ledge(11.85, 11.98, 0.1, WALL); ledge(12.2, 12.42, 0.3, GRANITE); corbels(f, e, 12.2, GRANITE, { pitch: 1.32, w: 0.16, h: 0.2, d: 0.2 }); for (const t of [0.22, e.len - 0.2]) F.drain(t, -drop, 12.2, IRON, 0.18);
  // Roof of the long house: tiles, the strip of dormers, a flat ridge, and one long slope to the yard; the two stubs behind it have roofs of their own.
  const M = [WORKS[0], WORKS[1], ...from([[-1122.55, 1027.75], [-1153.9, 1033.57]])], E = edges(M), moved = (a, b) => inner(E, [a, 0, b, 0]), RING = [moved(-0.35, -0.3), moved(0.95, 9), moved(0.95, 9), moved(4.2, 7)], Y = [12.42, 13.15, 14.75, 15.35];
  const strip = (hex, i, a, ya, b, yb, up) => { const j = (i + 1) % 4; f.quad(hex, V(a[i], ya), V(a[j], ya), V(b[j], yb), V(b[i], yb), [E[i].n[0], up, E[i].n[1]]); };
  strip(TILE, 0, RING[0], Y[0], RING[1], Y[1], 1); strip(PALE, 0, RING[1], Y[1], RING[2], Y[2], 0); strip(ORANGE, 0, inner(E, [0.75, 0, 9, 0]), Y[2], RING[3], Y[3], 1); strip(ORANGE, 2, RING[0], 12.35, RING[3], Y[3], 1); f.quad(PALE, ...RING[3].map((v) => V(v, Y[3])), [0, 1, 0]);
  { const q = edges(RING[1])[0], G = front(f, q); for (let i = 0; i < 8; i++) G.window((i + 0.5) * step, 13.5, 2.5, 0.95, { ...o, bars: [2, 0], out: 0.02, depth: 0.1 }); }
  for (const [i, a, b] of [[1, 1, 2], [3, 0, 3]]) { // side walls up to the roof: a = the corner on the street, b = the one in the yard
    const q = [V(M[a], EAVE - 0.15), ...[1, 2, 3].map((k) => V(RING[k][a], Y[k])), V(RING[3][b], Y[3]), V(M[b], EAVE - 0.15)]; for (let k = 1; k + 1 < q.length; k++) f.tri(WALL, q[0], q[k], q[k + 1], [E[i].n[0], 0, E[i].n[1]]);
  }
  for (const [q, y] of [[from([[-1132.5, 1029.6], [-1122.55, 1027.75], [-1123.8, 1021.3], [-1133.7, 1023.2]]), 13.6], [from([[-1153.9, 1033.57], [-1149.2, 1032.7], [-1150.3, 1027.3], [-1154.9, 1028.2]]), 13.4]]) { const g = edges(q); f.slope(inner(g, [0, -0.25, -0.25, -0.25]), inner(g, [0, 2, 2, 2]), EAVE - 0.05, y, ORANGE); p.prism(inner(g, [0, 2, 2, 2]), y - 0.05, y, ORANGE, ORANGE); }
  yard(f, all, [2, 3, 4, 5, 6], [1.6, 5.75, 9], { ...YARD, w: 1.3 }); for (const [x, z] of [[-1140, 1036.5], [-1126.5, 1034]]) f.chimney(x - O[0], z - O[1], 14, 16.6, 1, 0.8, CHIMNEY);
}
