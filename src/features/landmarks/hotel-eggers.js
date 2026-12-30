// The hotel on Drottningtorget: cream plaster under a steep strip of mint-green sheet, round-arched windows in pairs on the top floor, dark red awnings, a loggia over the tram stop
// and a glazed veranda along the square. Outline from the city's map (it counts the veranda and a low annex in the west in), roof, chimneys and pergola from the city's aerial photo of 2025,
// the south and east fronts from photos of today, 1915 and 1902 (looked at only: docs/reference/hotel-eggers.md). Heights are scaled from the widths in them.
// Guesses: the ground floor on the north side, the west wall, the annex' front (its height is read off its shadow), the yard. The name is invented.
// Local frame: x along the south front from its west corner, z out of it.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, board, DOWN, field, ledge, moved, range, UP } from './boards.js';
import { awning } from './corner-turrets.js';
import { edges, rect } from './facade.js';
import { shrub } from './planters.js';
import { capitals } from './stroke-letters.js';

const WALL = paint('#dcd3c2', 'ochre'), LOW = paint('#d2c8b6', 'step'), TRIM = paint('#e2dbcd', 0), GROOVE = paint('#a79f90', 0), PLINTH = paint('#8d8a84', 'granite'), YARD = paint('#cfc6b4', 'ochre');
const MINT = paint('#8fb39c', 'copper'), SEAM = paint('#7fa58d', 0), FLAT = paint('#a3bba8', 'copper'), VENT = paint('#93b7a0', 0), CREST = paint('#6d7b7a', 0), URN = paint('#6f7c86', 0);
const SASH = paint('#4c5352', 0), CLOTH = paint('#7d2f3b', 0), GOLD = paint('#a5803a', 0), IRON = paint('#4a5052', 0), OAK = paint('#4a3126', 'wood'), FLOWER = paint('#8f2434', 0), LEAF = paint('#4a5a34', 0), BOX = paint('#2d3130', 0);
const POST = paint('#a3907f', 0), SAIL = paint('#d9d6ce', 0), TROUGH = paint('#a9adac', 0), SOIL = paint('#3a3026', 0), PALE = paint('#c9cbbd', 0), GREY = paint('#76797a', 'roofing'), ANNEX = paint('#c5beb1', 'ochre');

const MAIN = [[0, 0], [35.5, 0], [39.2, -28.55], [4.34, -32.35]], COURT = [[8.9, -11.95], [27.5, -12.15], [28.65, -20.05], [10.3, -22]], RIDGE = MAIN.map((v, i) => [0, 1].map((k) => v[k] * 0.45 + COURT[i][k] * 0.55));
const SIDE = [[-5.87, 0], [0, 0], [3.85, -28.65], [-2.18, -29.4]];
const FIRST = 4.75, STRING = 8, SECOND = 8.4, LEDGE = 11.2, ATTIC = 11.95, EAVE = 14.2, TOP = 16.2, CROWN = 17.3; // sills and ledges, from the pavement
const MID = [11.7, 23.9], PARAPETS = [MID, [9.9, 18.9], [11, 23.9], null], BAY = (MID[1] - MID[0]) / 5, OUT = 0.35, OVER = 0.34, SAILS = [12, 34.4], DEEP = 3.4, GLASS = 4.6, WAY = [16.6, 19]; // the middle of the south front, how far it stands out; the pergola, the veranda's depth, the way in under the sail

/** A window or door at `t` on the board P. */
const pane = (f, P, t, y, w, h, o) => { const [x, , z] = P(t, 0); f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.06, bars: [1, 1], depth: 0.2, lit: 0.45, thick: 0.03, ...o }); };
const cloth = (f, P, t, w, y0, y1, out) => { const [x, , z] = P(t, 0); awning(f, [x, z], [P.n[0], P.n[2]], w, y0, y1, out, CLOTH); };
/** A bar from one point of the board to another. */
const rod = (p, a, b, r, hex, n = 4) => p.limb(a, b, r, r, hex, n);

/** A thin iron: three sides, no ends, no shadow. */
function wire(f, a, b, r, hex) {
  const l = Math.hypot(...a.map((v, i) => b[i] - v)), d = a.map((v, i) => (b[i] - v) / l), u = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : UP, x = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]];
  const rim = range(3).map((k) => [0, 1, 2].map((i) => (x[i] * Math.cos(k * 2.0944) + y[i] * Math.sin(k * 2.0944)) * r)), to = (p, o) => p.map((v, i) => v + o[i]);
  rim.forEach((o, k) => { const q = rim[(k + 1) % 3]; f.fine.quad(hex, to(a, o), to(b, o), to(b, q), to(a, q), to(o, q)); });
}

/** Balcony with its brackets, an iron rail and flowers: from t0 to t1, floor at y, `d` deep. */
function balcony(p, f, P, t0, t1, y, d, boxes, brackets) {
  ledge(f, P, TRIM, t0, t1, y - 0.2, y, d); ledge(f, P, TRIM, t0 + 0.08, t1 - 0.08, y - 0.3, y - 0.2, d - 0.1);
  for (const t of brackets) { ledge(f, P, TRIM, t - 0.13, t + 0.13, y - 0.62, y - 0.3, d * 0.72); ledge(f, P, TRIM, t - 0.13, t + 0.13, y - 0.95, y - 0.62, d * 0.34); }
  const line = [[t0 + 0.05, 0.02], [t0 + 0.05, d - 0.06], [t1 - 0.05, d - 0.06], [t1 - 0.05, 0.02]];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.17)), V = (k, v) => P(a[0] + ((b[0] - a[0]) * k) / n, y + v, a[1] + ((b[1] - a[1]) * k) / n);
    for (const [v, r] of [[0.1, 0.018], [0.72, 0.014], [0.98, 0.028]]) wire(f, V(0, v), V(n, v), r, IRON);
    for (let k = 0; k <= n; k++) { wire(f, V(k, 0), V(k, 0.98), 0.012, IRON); if (k < n) wire(f, V(k, 0.72), V(k + 1, 0.98), 0.01, IRON); }
  }
  for (const t of boxes) flowers(f, P, t, 1.25, y + 0.8, d - 0.02);
}
/** Box of red flowers hung on a rail. */
function flowers(f, P, t, w, y, d) {
  ledge(f, P, BOX, t - w / 2, t + w / 2, y, y + 0.2, d + 0.22, d);
  range(26).forEach((i) => { // tufts, some hanging over the edge
    const r = (k) => hash01(i * 7.3 + k * 31.7 + t * 3.1), u = t - w / 2 + w * r(1), D = d + 0.02 + 0.24 * r(2), Y = y + 0.1 + 0.2 * r(3), s = 0.07 + 0.05 * r(4), top = P(u, Y + s, D), foot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P(u + a * s, Y - s * 0.3, D + b * s));
    foot.forEach((v, k) => { const q = foot[(k + 1) % 4]; f.fine.tri(i % 6 ? FLOWER : LEAF, v, q, top, [(v[0] + q[0]) / 2 - top[0], s * 0.7, (v[2] + q[2]) / 2 - top[2]]); });
  });
}
/** Two arched windows side by side between carved strips, on the top floor; with a small gable over them where the roof begins. */
function pair(f, P, t, gable, wide = 0.95) {
  for (const s of [-1, 1]) { pane(f, P, t + s * wide / 2, ATTIC, 0.62, 1.62, { arch: true, fw: 0.1, bars: [0, 1] }); if (gable) strip(f, P, t + s * 1.12, 0.26); }
  ledge(f, P, TRIM, t - 1.2, t + 1.2, ATTIC - 0.16, ATTIC - 0.04, 0.12);
  if (!gable) return;
  const y = EAVE + 0.02, d = 0.12, b = -1.3;
  field(f, P, TRIM, t - 0.42, t + 0.42, y, y + 0.72, d); ledge(f, P, TRIM, t - 0.62, t + 0.62, y + 0.72, y + 0.84, d + 0.1, b); // a flat front with a carved top, scrolls at its foot
  for (const s of [-1, 1]) { f.quad(TRIM, P(t + s * 0.42, y, d), P(t + s * 0.42, y, b), P(t + s * 0.42, y + 0.72, b), P(t + s * 0.42, y + 0.72, d), P.u.map((v) => v * s)); f.tri(TRIM, P(t + s * 0.42, y, d - 0.02), P(t + s * 0.85, y, d - 0.02), P(t + s * 0.42, y + 0.55, d - 0.02), P.n); }
  const [l, r, c] = [[-0.62, 0.84], [0.62, 0.84], [0, 1.18]]; f.tri(TRIM, P(t + l[0], y + l[1], d + 0.1), P(t + r[0], y + r[1], d + 0.1), P(t + c[0], y + c[1], d + 0.1), P.n);
  for (const [q, s] of [[l, -1], [r, 1]]) f.quad(MINT, P(t + q[0], y + q[1], d + 0.1), P(t + c[0], y + c[1], d + 0.1), P(t + c[0], y + c[1], b), P(t + q[0], y + q[1], b), [P.u[0] * s, 1.8, P.u[2] * s]);
  range(6).forEach((i) => { const a = (i / 6) * Math.PI * 2, e = ((i + 1) / 6) * Math.PI * 2, q = (k) => P(t + Math.cos(k) * 0.13, y + 0.4 + Math.sin(k) * 0.13, d + 0.012); f.tri(BOX, q(a), q(e), P(t, y + 0.4, d + 0.012), P.n); });
}
/** Carved half-column on the top floor. */
function strip(f, P, t, w, d = 0) {
  ledge(f, P, TRIM, t - w / 2, t + w / 2, LEDGE + 0.5, 12.35, d + 0.1, d); ledge(f, P, TRIM, t - w * 0.38, t + w * 0.38, 12.35, 13.35, d + 0.09, d); ledge(f, P, TRIM, t - w * 0.44, t + w * 0.44, 12.78, 12.88, d + 0.14, d);
  ledge(f, P, TRIM, t - w * 0.55, t + w * 0.55, 13.35, 13.5, d + 0.16, d); ledge(f, P, TRIM, t - w * 0.46, t + w * 0.46, 13.5, 13.72, d + 0.12, d); ledge(f, P, TRIM, t - w * 0.6, t + w * 0.6, 13.72, 13.84, d + 0.2, d);
}
/** The wall piece above the eaves with the name on it, a parapet with posts and iron vases, and what one sees of it from behind. */
function parapet(p, f, P, t0, t1, d, posts, name) {
  const [a, b] = [t0 - 0.05, t1 + 0.05], back = -1.1;
  field(f, P, WALL, a, b, EAVE - 0.3, 15.45, d); ledge(f, P, TRIM, a, b, 13.86, 14.05, d + 0.12); ledge(f, P, TRIM, a - 0.12, b + 0.12, 15.35, 15.6, d + 0.28, back); ledge(f, P, TRIM, a - 0.25, b + 0.25, 15.6, 15.75, d + 0.5, back);
  ledge(f, P, TRIM, a, b, 15.75, 16.72, d + 0.05, back + 0.75); ledge(f, P, TRIM, a, b, 16.72, 16.84, d + 0.13, back + 0.65);
  for (const [t, s] of [[a, -1], [b, 1]]) f.quad(WALL, P(t, EAVE - 0.3, d), P(t, EAVE - 0.3, back), P(t, 15.45, back), P(t, 15.45, d), P.u.map((v) => v * s));
  f.quad(TRIM, P(a, 15, back), P(b, 15, back), P(b, 15.6, back), P(a, 15.6, back), P.n.map((v) => -v)); f.quad(TRIM, P(a, 15.4, back + 0.75), P(b, 15.4, back + 0.75), P(b, 16.84, back + 0.75), P(a, 16.84, back + 0.75), P.n.map((v) => -v));
  range(posts).forEach((i) => {
    const t = a + 0.25 + ((b - a - 0.5) * i) / (posts - 1), [x, , z] = P(t, 0, d - 0.1); ledge(f, P, TRIM, t - 0.22, t + 0.22, 15.75, 16.9, d + 0.14, d - 0.32);
    p.box(0.36, 0.1, 0.36, URN, x, 16.95, z); for (const [y0, y1, r0, r1] of [[17, 17.12, 0.07, 0.07], [17.12, 17.22, 0.09, 0.24], [17.22, 17.32, 0.24, 0.16], [17.32, 18.05, 0.13, 0.03], [18.05, 18.15, 0.07, 0.05]]) p.limb([x, y0, z], [x, y1, z], r0, r1, URN, 8);
    if (i) { const m = a + 0.25 + ((b - a - 0.5) * (i - 0.5)) / (posts - 1), h = (b - a - 0.5) / (posts - 1) / 2 - 0.4; field(f, P, WALL, m - h, m + h, 15.95, 16.55, d + 0.056); }
  });
  if (name) capitals(f.fine, (u, v, o) => P((t0 + t1) / 2 + u, 14.42 + v, d + o), name, (t1 - t0) > 11 ? 0.125 : 0.105, 0.1, GOLD);
}

/** A storey of blocks: grooves in the plaster, broken at the openings [t, width, height of the head]. */
function blocks(f, P, t0, t1, y0, y1, holes, d = 0) {
  for (let y = y0; y < y1; y += 0.47) { let t = t0; for (const [m, w, h] of [...holes, [t1 + 1, 2, 99]]) { const r = w / 2 + 0.14, half = y < h - w / 2 ? r : y < h + 0.14 ? Math.sqrt(Math.max(0, r * r - (y - h + w / 2) ** 2)) : 0, e = m > t1 ? t1 : m - half; if (half && e > t) field(f, P, GROOVE, t, e, y, y + 0.035, d + 0.008); if (half) t = m + half; } }
}

function south(p, f, P, len, drop) {
  const [m0, m1] = MID, D = OUT, back = -1.15, axes = range(5).map((i) => m0 + BAY * (i + 0.5));
  for (const [a, b] of [[0, m0], [m1, len]]) { field(f, P, LOW, a, b, -drop, 4.1); field(f, P, WALL, a, b, 4.1, EAVE); }
  // The middle stands out a little and is open on the second floor: five arched niches with a door each, behind four columns.
  field(f, P, LOW, m0, m1, -drop, 4.1, D); field(f, P, WALL, m0, m1, 4.1, STRING, D); field(f, P, WALL, m0, m1, 10.85, EAVE, D); field(f, P, WALL, m0, m1, STRING, 10.85, back);
  for (const [t, s] of [[m0, -1], [m1, 1]]) { f.quad(WALL, P(t, -drop, 0), P(t, -drop, D), P(t, EAVE, D), P(t, EAVE, 0), P.u.map((v) => v * s)); const q = t - s * 0.75; field(f, P, WALL, Math.min(t, q), Math.max(t, q), STRING, 10.85, D); f.quad(WALL, P(q, STRING, back), P(q, STRING, D), P(q, 10.85, D), P(q, 10.85, back), P.u.map((v) => -v * s)); }
  f.quad(TRIM, P(m0, STRING, back), P(m1, STRING, back), P(m1, STRING, D), P(m0, STRING, D), UP); f.quad(TRIM, P(m0, 10.85, back), P(m1, 10.85, back), P(m1, 10.85, D), P(m0, 10.85, D), DOWN);
  const B = moved(P, back), F = moved(P, D);
  for (const t of axes) {
    pane(f, B, t, STRING + 0.05, 1.25, 2.05, { fw: 0.1, depth: 0.12 }); shell(f, B, t, 10.12, 0.6);
    for (const s of [-1, 1]) { rod(p, B(t + s * 0.78, STRING, 0.12), B(t + s * 0.78, 9.9, 0.12), 0.1, TRIM, 8); ledge(f, B, TRIM, t + s * 0.78 - 0.16, t + s * 0.78 + 0.16, 9.9, 10.1, 0.28); }
  }
  for (const t of range(4).map((i) => m0 + BAY * (i + 1))) { const at = (y) => P(t, y, D - 0.22); for (const [y0, y1, a, b] of [[8, 8.16, 0.2, 0.2], [8.16, 8.75, 0.13, 0.19], [8.75, 9.05, 0.19, 0.12], [9.05, 10.4, 0.12, 0.1], [10.4, 10.65, 0.1, 0.2]]) p.limb(at(y0), at(y1), a, b, TRIM, 10); ledge(f, P, TRIM, t - 0.22, t + 0.22, 10.65, 10.85, D, D - 0.44); }
  for (const t of [m0 + 0.37, m1 - 0.37]) carved(f, F, t, 0.5, STRING + 0.1, 10.8);
  // First floor of the middle: doors between carved strips, one long balcony; the second floor has one like it.
  for (const t of axes) { pane(f, F, t, 4.32, 1.2, 2.55); cloth(f, F, t, 1.45, 6.35, 6.95, 0.75); }
  for (const t of range(6).map((i) => m0 + BAY * i)) carved(f, F, Math.min(m1 - 0.35, Math.max(m0 + 0.35, t)), 0.55, 4.4, 7.1);
  balcony(p, f, F, m0 - 0.1, m1 + 0.1, 4.3, 0.95, axes, []); balcony(p, f, F, m0 - 0.15, m1 + 0.15, STRING, 1.05, axes, range(6).map((i) => m0 + 0.2 + ((m1 - m0 - 0.4) * i) / 5));
  for (const [a, b] of [[0, 2], [2, 3], [3, 5]]) cloth(f, F, m0 + (BAY * (a + b)) / 2, BAY * (b - a) - 0.12, 10.15, 10.95, 1.55);
  for (const t of axes) { pair(f, F, t, false, 0.92); cloth(f, F, t, 1.75, 13, 13.6, 0.7); }
  for (const t of range(6).map((i) => m0 + BAY * i)) strip(f, F, Math.min(m1 - 0.22, Math.max(m0 + 0.22, t)), 0.44);
  ledge(f, P, TRIM, m0 - 0.1, m1 + 0.1, 10.95, LEDGE, D + 0.3, 0); ledge(f, P, TRIM, m0 - 0.3, m1 + 0.3, LEDGE, LEDGE + 0.32, D + 0.6, 0); ledge(f, P, TRIM, m0, m1, LEDGE + 0.32, LEDGE + 0.5, D + 0.12, 0);
  parapet(p, f, P, m0, m1, D, 6, 'HOTELL LYKTAN');
  // The wings: every second opening of the upper floors is a door with a small balcony.
  for (const [a, b] of [[0, m0], [m1, len]]) {
    const ts = range(5).map((i) => a + ((b - a) * (i + 0.5)) / 5);
    ts.forEach((t, i) => {
      const door = i % 2 === 1;
      if (door) { pane(f, P, t, 4.32, 1.15, 2.6); pane(f, P, t, STRING + 0.22, 1.15, 2.1); balcony(p, f, P, t - 1.05, t + 1.05, 4.3, 0.85, [], [t - 0.8, t + 0.8]); balcony(p, f, P, t - 1.05, t + 1.05, STRING + 0.2, 0.85, [t], [t - 0.8, t + 0.8]); }
      else { pane(f, P, t, FIRST, 1.15, 2.15); pane(f, P, t, SECOND, 1.1, 1.85); }
      hood(f, P, t, 7.12); cloth(f, P, t, 1.4, 9.75, 10.4, 0.75); if (a) cloth(f, P, t, 1.4, 6.35, 6.95, 0.75);
    });
    for (const t of range(3).map((i) => a + ((b - a) * (i + 0.5)) / 3)) { pair(f, P, t, true); cloth(f, P, t, 1.85, 13, 13.65, 0.75); }
  }
  // Ground floor: round arches in blocks of stone, two of them doors. Rooms for guests behind the glass.
  const all = [...range(5).map((i) => (m0 * (i + 0.5)) / 5), ...axes, ...range(5).map((i) => m1 + ((len - m1) * (i + 0.5)) / 5)];
  for (const [i, t] of all.entries()) {
    const Q = i > 4 && i < 10 ? F : P, [x, , z] = Q(t, 0), door = i === 7 || i === 1;
    if (door) f.door(x, z, P.n[0], P.n[2], 3.45, 1.4, { frame: TRIM, fw: 0.2, out: 0.07, glass: OAK, bars: [1, 1], panes: true, arch: true, depth: 0.35 });
    else pane(f, Q, t, 0.55, 1.4, 2.9, { fw: 0.2, out: 0.09, arch: true, lit: 1, depth: 0.3 });
    ledge(f, Q, TRIM, t - 0.16, t + 0.16, 3.45, 3.95, 0.14);
  }
  const head = (from, to) => all.slice(from, to).map((t) => [t, 1.4, 3.45]);
  blocks(f, P, 0, m0, 0.75, 4, head(0, 5)); blocks(f, F, m0, m1, 0.75, 4, head(5, 10)); blocks(f, P, m1, len, 0.75, 4, head(10, 15));
  ledge(f, F, PLINTH, m0 - 0.05, m1 + 0.05, -drop, 0.45, 0.06); ledge(f, F, TRIM, m0, m1, 4, 4.15, 0.12);
}
/** Carved strip: a sunk field with a row of lozenges. */
function carved(f, P, t, w, y0, y1) {
  ledge(f, P, TRIM, t - w / 2, t + w / 2, y0, y1, 0.1); ledge(f, P, TRIM, t - w / 2 - 0.06, t + w / 2 + 0.06, y1 - 0.28, y1 - 0.12, 0.18); ledge(f, P, TRIM, t - w / 2 - 0.05, t + w / 2 + 0.05, y0, y0 + 0.25, 0.15);
  const n = Math.floor((y1 - y0 - 0.8) / 0.42); range(n).forEach((i) => { const y = y0 + 0.5 + i * 0.42, r = 0.17, q = (a, b, d) => P(t + a * r, y + b * r, d); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) f.tri(TRIM, q(a, 0, 0.102), q(0, b, 0.102), q(0, 0, 0.16), [P.n[0] + P.u[0] * a, b, P.n[2] + P.u[2] * a]); });
}
/** Half-round field with a shell in it over a door, and the arch round it. */
function shell(f, P, t, y, r) {
  const q = (a, k, d) => P(t + Math.cos(a) * k, y + Math.sin(a) * k, d), N = 14;
  range(N).forEach((i) => { const a = (i / N) * Math.PI, b = ((i + 1) / N) * Math.PI, m = (a + b) / 2, d = i % 2 ? 0.02 : 0.07, e = i % 2 ? 0.07 : 0.02, up = [P.u[0] * Math.cos(m), Math.sin(m), P.u[2] * Math.cos(m)];
    f.tri(TRIM, q(a, r * 0.95, d), q(b, r * 0.95, e), P(t, y + 0.03, 0.05), P.n); f.quad(TRIM, q(a, r * 0.95, 0.14), q(b, r * 0.95, 0.14), q(b, r * 1.18, 0.14), q(a, r * 1.18, 0.14), P.n);
    f.quad(TRIM, q(a, r * 1.18, 0.14), q(b, r * 1.18, 0.14), q(b, r * 1.18, 0), q(a, r * 1.18, 0), up); f.quad(TRIM, q(a, r * 0.95, 0.14), q(b, r * 0.95, 0.14), q(b, r * 0.95, 0), q(a, r * 0.95, 0), up.map((v) => -v)); });
}
const hood = (f, P, t, y) => { ledge(f, P, TRIM, t - 0.72, t + 0.72, y, y + 0.3, 0.05); ledge(f, P, TRIM, t - 0.85, t + 0.85, y + 0.3, y + 0.42, 0.24); for (const s of [-1, 1]) ledge(f, P, TRIM, t + s * 0.74 - 0.08, t + s * 0.74 + 0.08, y - 0.05, y + 0.3, 0.16); };

/** East and north front: plain rows of `n` windows, pairs on the top floor, a middle part from m0 to m1 under a parapet. */
function plain(p, f, P, len, drop, n, [m0, m1], side, mid, name) {
  field(f, P, LOW, 0, len, -drop, 4.1); field(f, P, WALL, 0, len, 4.1, EAVE);
  const pitch = (len - 0.7) / n;
  for (const i of range(n)) {
    const t = 0.35 + pitch * (i + 0.5), centre = name && Math.abs(i - (n - 1) / 2) <= 1;
    pane(f, P, t, centre ? 4.65 : FIRST, 1.1, centre ? 2.35 : 2.15); hood(f, P, t, 7.12); pane(f, P, t, SECOND, 1.1, 1.75); if (name) cloth(f, P, t, 1.35, 9.75, 10.35, 0.75);
    if (!name) { pane(f, P, t, 1.1, 1.1, 2.2, { fw: 0.16 }); }
  }
  for (const t of side) pair(f, P, t, true); for (const t of mid) pair(f, P, t, false);
  const gaps = [m0 + 0.2, ...mid.slice(1).map((t, i) => (t + mid[i]) / 2), m1 - 0.2]; for (const t of gaps) strip(f, P, t, 0.4);
  parapet(p, f, P, m0, m1, OVER, name ? 4 : 6, name);
}

/** The glazed veranda along the square, and its round-topped porch. */
function veranda(p, f, P, len, drop) {
  const t0 = 0.7, t1 = len - 0.7, c = len / 2, V = moved(P, GLASS), R = 1.95, D = GLASS + 1.25, H = 2.95;
  field(f, V, PALE, t0, t1, -drop, H); ledge(f, V, PLINTH, t0, t1, -drop, 0.35, 0.05); ledge(f, V, PALE, t0 - 0.1, t1 + 0.1, H - 0.22, H, 0.14);
  for (const [t, s] of [[t0, -1], [t1, 1]]) {
    const [a, b] = [P(t, 0, 0), P(t, 0, GLASS)], u = [(b[0] - a[0]) / GLASS, (b[2] - a[2]) / GLASS], E = board([a[0], a[2]], u, [P.u[0] * s, P.u[2] * s]);
    field(f, E, PALE, 0, GLASS, -drop, H); ledge(f, E, PLINTH, 0, GLASS, -drop, 0.35, 0.05); for (const v of [0.85, 2.25, 3.65]) pane(f, E, v, 0.6, 1.1, 1.95, { frame: PALE, bar: PALE, lit: 1, depth: 0.12 });
    f.tri(PALE, E(0, H), E(GLASS, H), E(0, 3.95), E.n);
  }
  const roof = (u, d) => P(u, 3.95 - (0.95 * d) / (GLASS + 0.3), d);
  f.quad(MINT, roof(t0 - 0.2, 0), roof(t1 + 0.2, 0), roof(t1 + 0.2, GLASS + 0.3), roof(t0 - 0.2, GLASS + 0.3), UP); f.quad(TRIM, roof(t0 - 0.2, 0), roof(t1 + 0.2, 0), roof(t1 + 0.2, GLASS + 0.3), roof(t0 - 0.2, GLASS + 0.3), DOWN); ledge(f, P, SEAM, t0 - 0.2, t1 + 0.2, 2.86, 3.04, GLASS + 0.36, GLASS + 0.2);
  for (const [a, b] of [[t0, c - R], [c + R, t1]]) {
    const n = Math.round((b - a) / 1.42), w = (b - a) / n;
    range(n).forEach((i) => { const t = a + w * (i + 0.5); pane(f, V, t, 0.6, w - 0.28, 1.95, { frame: PALE, bar: PALE, fw: 0.08, lit: 1, depth: 0.12 }); });
    range(n + 1).forEach((i) => { const t = a + w * i; rod(p, roof(t, 0).map((v, k) => v + (k === 1 ? 0.03 : 0)), roof(t, GLASS + 0.3).map((v, k) => v + (k === 1 ? 0.03 : 0)), 0.03, SEAM); });
  }
  // The porch: a barrel roof from the wall out over the door, with a glazed half circle in front.
  const G = moved(P, D), RISE = 1.25, arc = (a, d, r = R) => P(c + Math.cos(a) * r, H + (Math.sin(a) * r * RISE) / R, d), K = 14;
  field(f, G, PALE, c - R, c + R, -drop, H); for (const s of [-1, 1]) f.quad(PALE, P(c + s * R, -drop, GLASS), P(c + s * R, -drop, D), P(c + s * R, H, D), P(c + s * R, H, GLASS), P.u.map((v) => v * s));
  range(K).forEach((i) => {
    const a = (i / K) * Math.PI, b = ((i + 1) / K) * Math.PI, m = (a + b) / 2, N = [P.u[0] * Math.cos(m), Math.sin(m), P.u[2] * Math.cos(m)];
    f.quad(MINT, arc(a, 0, R + 0.12), arc(b, 0, R + 0.12), arc(b, D + 0.35, R + 0.12), arc(a, D + 0.35, R + 0.12), N); f.quad(TRIM, arc(a, D, R), arc(b, D, R), arc(b, D + 0.35, R), arc(a, D + 0.35, R), N.map((v) => -v));
    f.quad(TRIM, arc(a, D + 0.35, R - 0.02), arc(b, D + 0.35, R - 0.02), arc(b, D + 0.35, R + 0.14), arc(a, D + 0.35, R + 0.14), P.n); f.quad(PALE, arc(a, D, R - 0.28), arc(b, D, R - 0.28), arc(b, D, R), arc(a, D, R), P.n);
  });
  const [gx, , gz] = G(c, 0); f.window(gx, gz, P.n[0], P.n[2], H + 0.05, 3.2, 1.05, { frame: PALE, bar: PALE, fw: 0.06, out: 0.03, bars: [3, 0], arch: 1, depth: 0, lit: 1 });
  f.door(gx, gz, P.n[0], P.n[2], 2.6, 1.7, { frame: PALE, fw: 0.12, out: 0.05, glass: OAK, bars: [1, 1], panes: true, depth: 0.15, fan: false }); for (const s of [-1, 1]) pane(f, G, c + s * 1.4, 0.6, 0.7, 1.95, { frame: PALE, bar: PALE, lit: 1, depth: 0.12, bars: [0, 1] });
  for (const [t, word] of [[c - R - 4.3, 'HOTELL'], [c + R + 4.3, 'LYKTAN']]) { capitals(f.fine, (u, v, d) => P(t + u, 3.2 + v, GLASS + 0.1 + d), word, 0.115, 0.02, GOLD); capitals(f.fine, (u, v, d) => P(t - u, 3.2 + v, GLASS + 0.05 - d), word, 0.115, 0, GOLD); for (const u of [-1.6, 0, 1.6]) rod(p, P(t + u, 2.95, GLASS + 0.04), P(t + u, 3.2, GLASS + 0.04), 0.025, CREST); rod(p, P(t - 1.9, 3.18, GLASS + 0.04), P(t + 1.9, 3.18, GLASS + 0.04), 0.025, CREST); }
  // A broad awning in two parts over the three windows above it, and their balcony.
  balcony(p, f, P, c - 3.9, c + 3.9, 4.6, 0.95, [c - 2.6, c, c + 2.6], [c - 3.4, c + 3.4]);
  for (const [t, w] of [[c - 1.45, 4.85], [c + 2.55, 2.95]]) cloth(f, P, t, w, 6.2, 7.75, 1.9);
}

/** Dining under a sail on beige posts in front of the hotel, behind troughs with small bushes. */
function pergola(p, f, P) {
  const [a, b] = SAILS, n = 5, w = (b - a) / n, g = (t, d) => { const [x, , z] = P(t, 0, d); return p.ground(x, z); }, deep = DEEP + OUT, top = (d) => 3.55 - (0.75 * (d - OUT)) / DEEP;
  range(n + 1).forEach((i) => { const t = a + w * i; ledge(f, P, POST, t - 0.07, t + 0.07, g(t, deep) - 0.1, top(deep), deep, deep - 0.14); f.quad(POST, P(t - 0.07, g(t, deep), deep - 0.14), P(t + 0.07, g(t, deep), deep - 0.14), P(t + 0.07, top(deep), deep - 0.14), P(t - 0.07, top(deep), deep - 0.14), P.n.map((v) => -v)); rod(p, P(t, top(OUT) + 0.02, OUT), P(t, top(deep) + 0.02, deep), 0.07, POST); });
  ledge(f, P, POST, a - 0.07, b + 0.07, top(deep) - 0.1, top(deep) + 0.12, deep + 0.05, deep - 0.12);
  for (const [v, q] of [[0.06, UP], [0.02, DOWN]]) f.quad(SAIL, P(a, top(OUT) + v, OUT), P(b, top(OUT) + v, OUT), P(b, top(deep) + v, deep), P(a, top(deep) + v, deep), q);
  for (const [from, to] of [[a, WAY[0]], [WAY[1], b]]) for (const [i, k, t] of range(Math.floor((to - from) / 1.98)).map((i, _, all) => [i, from > a ? 1 : 0, from + ((to - from) * (i + 0.5)) / all.length])) {
    const y = g(t, deep + 0.4), L = 0.95; ledge(f, P, TROUGH, t - L, t + L, y - 0.15, y + 0.5, deep + 0.62, deep + 0.18); f.quad(TROUGH, P(t - L, y - 0.15, deep + 0.18), P(t + L, y - 0.15, deep + 0.18), P(t + L, y + 0.5, deep + 0.18), P(t - L, y + 0.5, deep + 0.18), P.n.map((v) => -v)); f.quad(SOIL, P(t - L + 0.04, y + 0.52, deep + 0.58), P(t + L - 0.04, y + 0.52, deep + 0.58), P(t + L - 0.04, y + 0.52, deep + 0.22), P(t - L + 0.04, y + 0.52, deep + 0.22), UP);
    for (const j of range(4)) shrub(f, P(t - L + 0.25 + j * 0.47, y + 0.46, deep + 0.4), 0.38 + ((i + j) % 3) * 0.05, 0.24, 0, i * 31 + k * 7 + j);
  }
  for (const i of range(9)) { const t = a + 1.3 + i * 2.5, y = g(t, 2.2), [x, , z] = P(t, 0, 2.2); if (t > WAY[0] - 0.9 && t < WAY[1] + 0.9) continue; // small round tables with two chairs each
    p.limb([x, y, z], [x, y + 0.72, z], 0.03, 0.03, IRON, 5); p.limb([x, y + 0.72, z], [x, y + 0.75, z], 0.36, 0.36, SAIL, 12); p.limb([x, y, z], [x, y + 0.03, z], 0.2, 0.2, IRON, 8);
    for (const s of [-1, 1]) { const [u, , v] = P(t + s * 0.68, 0, 2.2), [q, , r] = P(t + s * 0.88, 0, 2.2); p.limb([u, y + 0.42, v], [u, y + 0.46, v], 0.21, 0.21, POST, 8); p.limb([u, y, v], [u, y + 0.42, v], 0.16, 0.17, IRON, 4); p.limb([q, y + 0.46, r], [q, y + 0.86, r], 0.05, 0.12, POST, 5); } }
}

/** Steep strip of mint-green sheet, iron cresting, a low roof behind it and the chimneys. */
function roof(p, f) {
  const lip = p.grow(MAIN, 0.3), knee = p.grow(MAIN, -0.95);
  for (const [i, e] of edges(MAIN).entries()) { // the gutter stops at the parapets
    const P = along(e), m = PARAPETS[i]; for (const [a, b] of m ? [[-0.2, m[0] - 0.05], [m[1] + 0.05, e.len + 0.2]] : [[-0.2, e.len + 0.2]]) { ledge(f, P, TRIM, a, b, EAVE - 0.22, EAVE - 0.08, 0.2); ledge(f, P, SEAM, a - 0.16, b + 0.16, EAVE - 0.08, EAVE + 0.04, 0.36); }
  }
  f.slope(lip, knee, EAVE + 0.04, TOP, MINT); f.band(knee, TOP - 0.06, TOP + 0.1, 0.12, SEAM); f.slope(knee, RIDGE, TOP + 0.05, CROWN, FLAT); f.slope(COURT, RIDGE, 16, CROWN, FLAT);
  for (const [i, e] of edges(knee).entries()) {
    const P = along(e), o = along(edges(lip)[i]); for (let t = 1.2; t < e.len - 0.6; t += 1.25) { const u = (t / e.len) * edges(lip)[i].len; wire(f, o(u, EAVE + 0.05, 0.01), P(t, TOP, 0.01), 0.018, SEAM); }
    if (i === 3) continue; // none is seen in the west
    for (const y of [0.12, 0.42]) wire(f, P(0, TOP + y), P(e.len, TOP + y), 0.016, CREST);
    for (let t = 0.15; t < e.len; t += 0.3) { wire(f, P(t, TOP + 0.05), P(t, TOP + 0.68), 0.012, CREST); if (t + 0.3 < e.len) { wire(f, P(t, TOP + 0.12), P(t + 0.3, TOP + 0.42), 0.01, CREST); wire(f, P(t, TOP + 0.42), P(t + 0.3, TOP + 0.12), 0.01, CREST); } }
  }
  const [S, E, N, W] = edges(MAIN).map(along);
  for (const [P, d, ts] of [[S, -5.4, [3.6, 8.4, 14.6, 21, 26.6, 32]], [E, -4.4, [9, 14.4, 20]], [N, -4.4, [3.2, 6.6, 13, 18.5, 24.6, 27.6, 32.2]], [W, -4.2, [11, 20]]]) for (const [i, t] of ts.entries()) {
    const wide = [0.75, 0.6, 0.85][i % 3], y = 17.1; for (const [y0, y1, o] of [[y - 0.9, y + 1.15, 0], [y - 0.25, y - 0.1, 0.07], [y + 1.15, y + 1.3, 0.1], [y + 1.3, y + 1.42, 0.2], [y + 1.42, y + 1.62, 0.06]]) box(f, P, t, d, wide + o, 0.42 + o, y0, y1, o ? SEAM : VENT);
  }
  for (const [P, t] of [[S, 6], [S, 17.8], [S, 29.5]]) { rod(p, P(t, TOP, -2.4), P(t, 20.6, -2.4), 0.045, TRIM, 6); p.limb(P(t, 20.6, -2.4), P(t, 20.75, -2.4), 0.09, 0.05, GOLD, 6); }
}
/** Box on the roof, `u` to either side of t and `v` to either side of d. */
function box(f, P, t, d, u, v, y0, y1, hex) { ledge(f, P, hex, t - u, t + u, y0, y1, d + v, d - v); f.quad(hex, P(t - u, y0, d - v), P(t + u, y0, d - v), P(t + u, y1, d - v), P(t - u, y1, d - v), P.n.map((n) => -n)); }

function hotel(p, f, drop) {
  const E = edges(MAIN), [S, O, N, W] = E.map(along), [s, o, n, w] = E.map((e) => e.len), third = (a, b, k) => range(k).map((i) => a + ((b - a) * (i + 0.5)) / k);
  south(p, f, S, s, drop); plain(p, f, O, o, drop, 11, PARAPETS[1], [2.7, 7.1, 21.7, 26.1], [11.7, 14.4, 17.1], 'HOTELL LYKTAN'); plain(p, f, N, n, drop, 14, PARAPETS[2], [...third(0.3, 11, 3), ...third(23.9, n - 0.3, 3)], third(11, 23.9, 5), '');
  field(f, W, LOW, 0, w, -drop, 4.1); field(f, W, WALL, 0, w, 4.1, EAVE); for (const t of [6, 11, 21.5, 26.5]) for (const [y, h] of [[SECOND, 1.75], [ATTIC, 1.6]]) pane(f, W, t, y, 1.05, h);
  // Ledges on all four sides; the one under the top floor is the strongest.
  const run = (P, a, b, hex, y0, y1, d) => ledge(f, P, hex, a, b, y0, y1, d);
  for (const [P, len, cut] of [[S, s, MID], [O, o], [N, n], [W, w]]) for (const [a, b] of cut ? [[0, cut[0]], [cut[1], len]] : [[0, len]]) {
    run(P, a, b, PLINTH, -drop, 0.45, 0.06); run(P, a, b, TRIM, 4, 4.15, 0.12); run(P, a, b, TRIM, STRING - 0.02, STRING + 0.12, 0.1); run(P, a - 0.3, b + 0.3, TRIM, LEDGE - 0.2, LEDGE, 0.22); run(P, a - 0.5, b + 0.5, TRIM, LEDGE, LEDGE + 0.32, 0.5); run(P, a, b, TRIM, LEDGE + 0.32, LEDGE + 0.5, 0.1); run(P, a, b, TRIM, 13.86, 13.98, 0.1);
  }
  for (const [P, len] of [[S, s], [O, o], [N, n]]) for (const t of [0.4, len - 0.4]) strip(f, P, t, 0.6);
  for (const [i, t] of [[0, 0.2], [0, MID[0] - 0.12], [0, MID[1] + 0.12], [0, s - 0.2], [1, 0.25], [1, o - 0.25], [2, 0.3], [2, n - 0.3]]) f.drain(E[i], t, i === 1 ? 4 : -drop, EAVE - 0.2, { out: 0.12, hex: PALE });
  veranda(p, f, O, o, drop); pergola(p, f, S); roof(p, f);
  // The yard, and the low annex in the west with a flat roof.
  f.walls(COURT, -drop, 16.02, YARD, true); for (const e of edges(COURT)) { const q = { a: e.b, b: e.a, n: [-e.n[0], -e.n[1]], len: e.len }; for (const y of [1.6, 5.2, 8.5, 12]) f.row(q, Math.round(e.len / 2.4), y, 1.05, 1.7, { frame: TRIM, bar: SASH, fw: 0.1, bars: [1, 1], lit: 0.4 }); }
  const X = edges(SIDE), high = 6.1; for (const i of [0, 2, 3]) { const P = along(X[i]), len = X[i].len, k = Math.round(len / 2.9); field(f, P, ANNEX, 0, len, -drop, high); ledge(f, P, PLINTH, 0, len, -drop, 0.4, 0.05); ledge(f, P, TRIM, 0, len, 3.75, 3.95, 0.12); ledge(f, P, TRIM, -0.1, len + 0.1, high - 0.2, high + 0.12, 0.2, -0.25); for (const t of third(0, len, k)) { pane(f, P, t, 0.6, 1.7, 2.7, { lit: 0.8, depth: 0.25 }); pane(f, P, t, 4.35, 1.1, 1.05, { bars: [1, 0] }); } }
  const Q = SIDE.map(([x, z]) => [x, high, z]); f.quad(GREY, ...Q, UP);
}

const O = [308.1, -77.8];
export default [{ name: 'Hotel Eggers', at: [306, -98], origin: O, heading: 23.46, door: [17.8, 1], fine: true, build: hotel, solids: [[SAILS[0], WAY[0]], [WAY[1], SAILS[1]]].map(([a, b]) => rect(a - 0.07, b + 0.07, DEEP + OUT - 0.15, DEEP + OUT + 0.65)) }];
