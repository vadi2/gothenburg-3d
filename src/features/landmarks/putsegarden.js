// Putsegården in Lundby (2017), Inägogatan 21: a crooked tower and a long wing that sinks towards an old farm, all in one skin of
// upright seamed sheet in the red of the farm's boards. Drawn from the architects' published floor plans and a section, all to scale,
// and two photos with a camera fitted to them (looked at only) for the sides no drawing shows. The map's outline fits the plans.
// Guesses: the ground floor under the wing's far end, where the game's hill stands higher; the farmhouse's back; what stands on the roofs.
// Local frame: metres from the south-east corner, x north along the wing, z east. In the tables `v` is metres WEST of that corner (= -z).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, LIT, rect, ROOM, threshold, UNLIT } from './facade.js';

const SKIN = ['#8b6457', '#866055', '#90685a', '#896255'].map((h) => paint(h, 0)), SEAM = paint('#694a41', 0), JOINT = paint('#725046', 0), FRAME = paint('#79544a', 0), REVEAL = paint('#765248', 0);
const ROOF = ['#93645b', '#8f6058', '#97685e'].map((h) => paint(h, 0)), RIB = paint('#784f48', 0), RAIL = paint('#9d7161', 0), UNDER = paint('#a39389', 0), BOARDS = paint('#694940', 0), GREY = paint('#6f6f6f', 0), STEEL = paint('#b9bcbb', 0);
const YELLOW = paint('#cfa92e', 0), WARM = paint('#8f5a37', 0), CONCRETE = paint('#a7a59f', 0), FARM = paint('#86574b', 0), BATTEN = paint('#774b40', 0), TILES = paint('#96695b', 'tile'), WHITE = paint('#e6e4dc', 0), STONE = paint('#8f8d88', 'granite');

const W = 11.55, D = 10.25, END = 33.4, BEND = 15.15, LEAN = 0.1755, BACK = 0.188, FOOT = 3.1, HALL = 26.7, BAY = 5.6; // the tower stands over parked cars; its end over a glazed bicycle room
const PORT = [15.3, 19.2, 3.95], NE = 41.5, NW = 47.2; // the passage through the wing; where its slanted end starts and stops
const floor = (k) => 5.65 + 2.77 * k; // middle of the windows
const lerp = (a, b, t) => a + (b - a) * t, at = (u, v, y) => [u, y, -v];
const eastEave = (u) => lerp(10.7, 5.8, u / NE), westEave = (u) => lerp(12.4, 5.1, (u - W) / (NW - W));
const backV = (u, y) => 12.45 - 0.0086 * u + BACK * (y - 12.85), APEX = [W, 5.15, 16.35], RIDGE = [44.4, 5.15, 8.4], FEET = [[0, 12.45, 12.85], [W, 13.3, 17.9]];
const TOPS = [[0, backV(0, 30.67), 30.67], [W, backV(W, 32.25), 32.25], [W, END + LEAN * 15.65, 30.8], [0, END + LEAN * 15.1, 30.25]];

/** A side of the house: P(s, y, d) = the point s along it at height y, d in front; it moves out by `lean` for every metre up. */
const SOUTH = { P: (s, y, d = 0) => [-d, y, -s], n: [-1, 0, 0], lean: 0 }, NORTH = { P: (s, y, d = 0) => [W + d, y, -s], n: [1, 0, 0], lean: 0 };
const TIP = { P: (s, y, d = 0) => [s, y, -(END + Math.max(0, y - BEND) * LEAN + d)], n: [0, 0, -1], lean: LEAN };
const REAR = { P: (s, y, d = 0) => [s, y, -(backV(s, y) - d)], n: [0, 0, 1], lean: -BACK };
const EAST = { P: (s, y, d = 0) => [s, y, d], n: [0, 0, 1], lean: 0 }, WEST = { P: (s, y, d = 0) => [s, y, -(D + d)], n: [0, 0, -1], lean: 0 };

/** Upright sheets of uneven width between the lines lo(s) and hi(s), round the holes; near by also the standing seams and cross joints. */
function skin(f, F, s0, s1, lo, hi, cuts, holes, seed) {
  const seams = [s0]; for (let s = s0, i = 0; s < s1 - 0.8;) seams.push(s = Math.min(s1, s + 0.36 + hash01(seed + i++ * 3.1) * 0.42)); seams[seams.length - 1] = s1;
  const all = [...new Set([...seams, ...cuts, ...holes.flatMap((h) => [h.s0, h.s1])])].filter((s) => s >= s0 && s <= s1).sort((a, b) => a - b);
  const free = (m, a, b) => { const r = []; let y = a; for (const h of holes.filter((q) => q.s0 < m && q.s1 > m).sort((p, q) => p.y0 - q.y0)) { if (h.y0 > y) r.push([y, h.y0]); y = Math.max(y, h.y1); } if (y < b) r.push([y, b]); return r; };
  for (let i = 0, k = 0; i + 1 < all.length; i++) {
    const a = all[i], b = all[i + 1], m = (a + b) / 2, e = 1e-6; if (b - a < 1e-4) continue; while (seams[k + 1] <= a + 1e-6) k++;
    const la = lo(a + e), lb = lo(b - e), ha = hi(a + e), hb = hi(b - e), hex = SKIN[Math.floor(hash01(seed * 1.7 + k * 5.3) * 4)];
    const bits = free(m, Math.min(la, lb), Math.max(ha, hb));
    bits.forEach(([y0, y1], j) => f.quad(hex, F.P(a, j ? y0 : la), F.P(b, j ? y0 : lb), F.P(b, j < bits.length - 1 ? y1 : hb), F.P(a, j < bits.length - 1 ? y1 : ha), F.n));
  }
  seams.forEach((s, k) => {
    const x = Math.min(s1 - 0.03, Math.max(s0 + 0.03, s));
    for (const [y0, y1] of free(x, lo(x), hi(x))) f.fine.quad(SEAM, F.P(x - 0.018, y0, 0.03), F.P(x + 0.018, y0, 0.03), F.P(x + 0.018, y1, 0.03), F.P(x - 0.018, y1, 0.03), F.n);
    if (k + 1 < seams.length) for (let y = lo(x + 0.1) + hash01(seed + k * 7.7) * 2; y < Math.min(hi(x + 0.02), hi(seams[k + 1] - 0.02)) - 0.1; y += 1.9 + hash01(k * 3.3 + y) * 0.7) {
      const c = seams[k + 1]; if (!holes.some((h) => h.s0 < c && h.s1 > s && h.y0 - 0.05 < y && h.y1 + 0.05 > y)) f.fine.quad(JOINT, F.P(s, y, 0.008), F.P(c, y, 0.008), F.P(c, y + 0.025, 0.008), F.P(s, y + 0.025, 0.008), F.n);
    }
  });
}
/** Glass upright in a deep opening, also where the wall leans. Returns the hole. */
function pane(f, F, s, y, w, h, { lit = 0.42, deep = 0.12, hex, seed = 1 } = {}) {
  const L = F.lean, y1 = y + h, yr = L > 0 ? y : y1, g = (q) => (F === TIP && y < BEND ? 0 : -(q - yr) * L) - deep, G = (a, q, d = 0) => F.P(a, q, g(q) + d), a = s - w / 2, b = s + w / 2, S = F.P(1, 0).map((q, i) => q - F.P(0, 0)[i]).map((q, i) => (i === 1 ? 0 : q));
  f.quad(hex ?? (hash01(seed + s * 13.7 + y * 7.1) < lit ? ROOM : UNLIT), G(a, y), G(b, y), G(b, y1), G(a, y1), F.n);
  for (const [p, q, r, t, n] of [[a, y, a, y1, S], [b, y, b, y1, S.map((k) => -k)], [a, y, b, y, [0, 1, 0]], [a, y1, b, y1, [0, -1, 0]]]) f.quad(REVEAL, F.P(p, q, 0.02), F.P(r, t, 0.02), G(r, t), G(p, q), n);
  const k = 0.075; for (const [p, q, r, t] of [[a, y, a + k, y1], [b - k, y, b, y1], [a, y, b, y + k], [a, y1 - k, b, y1]]) f.quad(FRAME, G(p, q, 0.03), G(r, q, 0.03), G(r, t, 0.03), G(p, t, 0.03), F.n);
  for (const [p, q, r, t] of [[a - 0.05, y - 0.05, a, y1 + 0.05], [b, y - 0.05, b + 0.05, y1 + 0.05], [a, y - 0.05, b, y], [a, y1, b, y1 + 0.05]]) f.fine.quad(SEAM, F.P(p, q, 0.035), F.P(r, q, 0.035), F.P(r, t, 0.035), F.P(p, t, 0.035), F.n);
  return { s0: a, s1: b, y0: y, y1 };
}
/** A row of rods between two points of a railing, seen from both sides, with its rail. */
function fence(f, A, B, y0, y1, hex = RAIL, step = 0.11) {
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(len / step), t = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], N = [t[1], 0, -t[0]], M = N.map((q) => -q);
  const flat = (a, b, p, q) => { for (const d of [N, M]) f.quad(hex, [A[0] + t[0] * a, p, A[1] + t[1] * a], [A[0] + t[0] * b, p, A[1] + t[1] * b], [A[0] + t[0] * b, q, A[1] + t[1] * b], [A[0] + t[0] * a, q, A[1] + t[1] * a], d); };
  for (let i = 0; i < n; i++) flat((i / n) * len, ((i + 0.5) / n) * len, y0, y1); flat(0, len, y1, y1 + 0.06);
}
function balcony(f, F, s, y, w = 3.1, d = 1.5) {
  const Q = (a, q, e) => { const p = F.P(a, y, e); return [p[0], q, p[2]]; }, a = s - w / 2, b = s + w / 2, S = Q(1, 0, 0).map((q, i) => q - Q(0, 0, 0)[i]);
  const ring = [[a, -0.1], [a, d], [b, d], [b, -0.1]], ns = [S.map((q) => -q), F.n, S];
  for (let i = 0; i < 3; i++) { const [p, e] = ring[i], [q, g] = ring[i + 1]; f.quad(RAIL, Q(p, y - 0.24, e), Q(q, y - 0.24, g), Q(q, y + 0.02, g), Q(p, y + 0.02, e), ns[i]); const A = Q(p, 0, e), B = Q(q, 0, g); fence(f, [A[0], A[2]], [B[0], B[2]], y + 0.05, y + 1.05); }
  for (const [h, hex, n] of [[y - 0.24, UNDER, -1], [y + 0.02, GREY, 1]]) f.quad(hex, ...ring.map(([p, e]) => Q(p, h, e)), [0, n, 0]);
  f.quad(RAIL, Q(a, y + 1.12, d - 0.05), Q(b, y + 1.12, d - 0.05), Q(b, y + 1.12, d + 0.02), Q(a, y + 1.12, d + 0.02), [0, 1, 0]);
}
const SIZE = { S: 0.88, M: 1.2, L: 1.58 };
/** `rows` = per floor the windows [s, size], or [s, 'P', middle of the balcony]: a door and a window side by side. */
const openings = (f, F, rows, seed) => rows.flatMap((row, k) => row.flatMap(([s, z, b, up = 0]) => {
  const y = floor(k) + up; if (z !== 'P') { const q = SIZE[z]; return [pane(f, F, s, z === 'S' ? y - 0.38 : y - q / 2, q, q, { seed: seed + k })]; }
  balcony(f, F, b ?? s, y - 1.42); return [pane(f, F, s - 0.56, y - 1.38, 0.95, 2.2, { seed }), pane(f, F, s + 0.56, y - 1.38, 1.05, 2.2, { seed: seed + 2 })];
}));

// South side, tip and rear from the photos; north side of the tower from the section.
const S_ROWS = [
  [[30.5, 'S'], [24.8, 'L'], [21.8, 'P', 22.9], [17.6, 'L'], [15.4, 'S'], [14, 'S'], [11.7, 'P', 12.6], [8.6, 'M'], [4.9, 'P', 5.7], [2.2, 'M']],
  [[30.8, 'S'], [24.9, 'P', 25.9], [21.1, 'M'], [17.7, 'P', 18.6], [15.4, 'S'], [14, 'S'], [11.7, 'P', 12.6], [8.6, 'M'], [4.9, 'P', 5.7], [2.2, 'M']],
  [[30.5, 'S'], [24.9, 'M'], [22, 'P', 23.3], [17.7, 'P', 18.7], [15.4, 'S'], [14, 'S'], [11.7, 'P', 12.6], [8.6, 'M'], [5.2, 'L', 0, -0.1]],
  [[30.5, 'S'], [24.8, 'P', 25.9], [21.1, 'M'], [17.9, 'M'], [15.4, 'M']],
  [[32.3, 'S'], [24.3, 'P', 23.3], [21, 'M'], [17.2, 'P', 15.9]],
  [[32.3, 'S'], [25, 'P', 26], [21.1, 'M'], [17.8, 'P', 16.6]],
  [[31.9, 'L'], [29, 'S'], [25.7, 'M'], [21.9, 'M'], [18.7, 'P', 18.8], [15.6, 'S']],
  [[32.1, 'M'], [28.8, 'S'], [25.2, 'P', 26.3], [21.8, 'M'], [18.7, 'P', 18.8]],
  [[31.9, 'L'], [29.1, 'S'], [25.8, 'M'], [21.9, 'M'], [18.8, 'P', 18.8]]];
const T_ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (k % 2 ? [[2.1, 'M'], [4.5, 'M'], [7.4, 'M'], [9.8, 'S']] : [[1.8, 'L'], [5, 'P', 5.1], [9.9, 'S']]));
const N_ROWS = [[[954, 234, 'M'], [1060, 230, 'S'], [1115, 239, 'M'], [1277, 238, 'S'], [1350, 240, 'L'], [954, 309, 'M'], [1012, 281, 'S'], [1115, 314, 'M'], [1269, 313, 'S'], [954, 384, 'M'], [1012, 356, 'S'], [1103, 390, 'M'], [1277, 388, 'S'], [1350, 390, 'L'], [1060, 456, 'S'], [1115, 465, 'M'], [1269, 463, 'S'], [883, 531, 'S'], [962, 540, 'M'], [1012, 507, 'S'], [1115, 540, 'M'], [1277, 539, 'S'], [1335, 540, 'L'], [734, 610, 'M'], [863, 614, 'S'], [1060, 606, 'S'], [1103, 616, 'M'], [1269, 614, 'S'], [1012, 657, 'S'], [781, 690, 'S'], [825, 691, 'M'], [948, 691, 'M'], [1115, 691, 'M'], [1277, 690, 'S'], [1335, 691, 'L'], [785, 767, 'M'], [825, 767, 'M'], [948, 767, 'M'], [1060, 757, 'S'], [1115, 767, 'M'], [1269, 765, 'S'], [1012, 808, 'S'], [781, 839, 'S'], [825, 842, 'M'], [908, 842, 'M'], [1103, 842, 'M'], [1277, 841, 'S'], [1335, 842, 'L'], [1012, 883, 'S'], [1060, 908, 'S'], [903, 908, 'S'], [865, 954, 'S']]][0].map(([x, y, z]) => [(x - 478) / 27.1, (998 - y) / 27.1, z]); // in the section's own pixels, 27.1 to the metre
const N_BALCONIES = [[1373, 1360, 324], [1328, 1332, 475], [814, 806, 626], [1328, 1332, 626], [1328, 1332, 777]].map(([x, b, y]) => [(x - 478) / 27.1, (b - 478) / 27.1, (998 - y) / 27.1 - 1.12]);
const R_ROWS = [[1.5, 27.2, 'M'], [6.2, 27.8, 'S'], [9.3, 28.2, 'S'], [4.8, 24.7, 'M'], [9.6, 25.2, 'S'], [1.6, 21.7, 'M'], [6.2, 22.2, 'S'], [9.4, 22.4, 'S'], [2.2, 19, 'M'], [9.4, 19.5, 'M'], [3, 16.3, 'S']];
const E_ROWS = [[[1.6, 'M'], [5.1, 'P', 5], [10, 'M'], [13.7, 'S'], [18.2, 'M'], [24, 'S'], [28.7, 'S'], [33.4, 'S', 0, -0.2]], [[1.6, 'M'], [5.2, 'P', 5], [9.9, 'S'], [13.6, 'S', 0, 0.1]]];
const W_ROWS = [[[13.4, 'M'], [17.4, 'P', 17.2], [21.2, 'M', 0, 0.3], [25, 'P', 25], [29, 'S', 0, 0.3], [32.7, 'S', 0, 0.2], [35.8, 'S', 0, 0.2], [40.2, 'S', 0, -0.6]], [[13.6, 'M'], [18.5, 'S', 0, 0.9], [21.1, 'P', 21.1, 0.2], [24.3, 'S', 0, 0.8]]];

/** Slanted porch of sheet, wider and deeper at the top, round a yellow door; it stands on the ground at `g`. */
function porch(f, F, s, g, w = 2.7, h = 2.75) {
  const a = s - w / 2, b = s + w / 2, y1 = g + h, o = 1.05, k = 0.3, S = F.P(1, 0).map((q, i) => q - F.P(0, 0)[i]);
  for (const [m, i] of [[a, 1], [b, -1]]) for (const [z, dir] of [[0, 1], [0.09, -1]]) f.quad(SKIN[1], F.P(m + i * (k + z), g - 0.6, 0), F.P(m + i * (k + z), g - 0.6, 0.12), F.P(m + i * z, y1, o), F.P(m + i * z, y1, 0), S.map((q) => q * (z ? i : -i) * Math.abs(dir)));
  for (const [m, i] of [[a, 1], [b, -1]]) f.quad(RAIL, F.P(m + i * k, g - 0.6, 0.13), F.P(m + i * (k + 0.1), g - 0.6, 0.13), F.P(m + i * 0.1, y1, o + 0.01), F.P(m, y1, o + 0.01), F.n);
  f.quad(SKIN[0], F.P(a, y1 + 0.2, 0), F.P(b, y1 + 0.2, 0), F.P(b, y1, o + 0.05), F.P(a, y1, o + 0.05), [0, 1, 0]); f.quad(WARM, F.P(a, y1 - 0.12, 0), F.P(b, y1 - 0.12, 0), F.P(b, y1 - 0.12, o), F.P(a, y1 - 0.12, o), [0, -1, 0]); f.quad(RAIL, F.P(a, y1 - 0.12, o + 0.04), F.P(b, y1 - 0.12, o + 0.04), F.P(b, y1 + 0.02, o + 0.04), F.P(a, y1 + 0.02, o + 0.04), F.n);
  const box = (x0, x1, p, q, d, hex) => f.quad(hex, F.P(x0, p, d), F.P(x1, p, d), F.P(x1, q, d), F.P(x0, q, d), F.n);
  box(a + 0.05, b - 0.05, g - 0.6, y1 - 0.05, 0.05, WARM); box(s - 0.55, s + 0.95, g, g + 2.2, 0.06, LIT);
  for (const [x0, x1, p, q] of [[-0.55, -0.45, 0, 2.2], [0.4, 0.5, 0, 2.2], [0.88, 0.95, 0, 2.2], [-0.45, 0.88, 2.1, 2.2], [-0.45, 0.4, 0, 0.12]]) box(s + x0, s + x1, g + p, g + q, 0.09, YELLOW);
  box(s - 0.36, s - 0.33, g + 0.7, g + 1.6, 0.14, STEEL); box(s - 1, s - 0.86, g + 1.1, g + 1.5, 0.08, STEEL);
}
/** Window that breaks through the eaves: the wall runs up in front of the roof. */
function dormer(f, F, s, eave, w, top, back) {
  const a = s - w / 2, b = s + w / 2, lo = (q) => eave(q) - 0.05, S = F.P(1, 0).map((q, i) => q - F.P(0, 0)[i]);
  const hole = pane(f, F, s, top - 1.4, Math.min(1.2, w - 0.4), 1.2, { seed: 5 }); skin(f, F, a, b, lo, () => top, [], [hole], s);
  for (const [m, i] of [[a, -1], [b, 1]]) f.quad(SKIN[2], F.P(m, lo(m)), F.P(m, top), F.P(m, top + 0.1, -back), F.P(m, lo(m), -back), S.map((q) => q * i));
  f.quad(ROOF[0], F.P(a - 0.05, top, 0.06), F.P(b + 0.05, top, 0.06), F.P(b + 0.05, top + 0.1, -back), F.P(a - 0.05, top + 0.1, -back), [0, 1, 0]);
  f.quad(RAIL, F.P(a - 0.05, top - 0.1, 0.06), F.P(b + 0.05, top - 0.1, 0.06), F.P(b + 0.05, top + 0.01, 0.06), F.P(a - 0.05, top + 0.01, 0.06), F.n);
}

function tower(p, f, drop, ground) {
  const edgeN = (v) => (v <= END ? 0 : BEND + (v - END) / LEAN), wedge = (v, foot, base) => base + (v - foot) / BACK;
  const hiS = (v) => (v < 12.45 ? lerp(10.7, 12.85, v / 12.45) : v < TOPS[0][1] ? wedge(v, 12.45, 12.85) : lerp(30.67, 30.25, (v - TOPS[0][1]) / (TOPS[3][1] - TOPS[0][1])));
  const hiN = (v) => (v < 13.3 ? lerp(16.35, 17.9, (v - 5.15) / 8.15) : v < TOPS[1][1] ? lerp(17.9, 32.25, (v - 13.3) / (TOPS[1][1] - 13.3)) : lerp(32.25, 30.8, (v - TOPS[1][1]) / (TOPS[2][1] - TOPS[1][1])));
  const lowN = (v) => (v > END ? edgeN(v) : v > 31.4 ? FOOT : v < D ? lerp(16.35, 12.4, (v - 5.15) / (D - 5.15)) : -drop);
  const north = N_ROWS.map(([v, y, z]) => pane(f, NORTH, v, y - SIZE[z] / 2, SIZE[z], SIZE[z], { seed: 3 }));
  for (const [v, b, y] of N_BALCONIES) { balcony(f, NORTH, b, y); for (const q of [-0.55, 0.55]) north.push(pane(f, NORTH, v + q, y + 0.05, 1, 2.2, { seed: 4 })); }
  skin(f, SOUTH, 0, TOPS[3][1], (v) => (v > END ? edgeN(v) : FOOT), hiS, [12.45, TOPS[0][1], END], openings(f, SOUTH, S_ROWS, 1), 1);
  skin(f, NORTH, 5.15, TOPS[2][1], lowN, hiN, [D, 13.3, TOPS[1][1], 31.4, END], north, 2);
  const tip = (lo, hi, rows) => skin(f, TIP, 0, W, () => lo, hi, [], rows, 3), T = openings(f, TIP, T_ROWS, 7);
  tip(FOOT, () => BEND, T.filter((h) => h.y0 < BEND - 1)); tip(BEND, (u) => lerp(30.25, 30.8, u / W), T.filter((h) => h.y0 >= BEND - 1));
  skin(f, REAR, 0, W, (u) => lerp(12.85, 17.9, u / W), (u) => lerp(30.67, 32.25, u / W), [], R_ROWS.map(([u, y, z]) => pane(f, REAR, u, y - SIZE[z] / 2, SIZE[z], SIZE[z], { seed: 9 })), 4);
  // Roof: grey, behind a low edge, up to a short ridge.
  const ridge = [[2.9, 23.1, 33.25], [8.7, 23.1, 33.25]], [a, b, c, d] = TOPS.map(([u, v, y]) => at(u, v, y)), [r, s] = ridge.map((q) => at(...q)), up = [0, 1, 0];
  f.quad(GREY, a, b, s, r, up); f.quad(GREY, d, c, s, r, up); f.tri(GREY, a, d, r, up); f.tri(GREY, b, c, s, up); [[a, b], [b, c], [c, d], [d, a]].forEach(([q, t]) => p.limb(q, t, 0.07, 0.07, RIB, 4));
  for (const [u, v, w, h] of [[8.6, 28.5, 1.4, 1.3], [4, 26, 0.9, 1], [6, 20.2, 1.2, 0.8]]) p.box(w, h, w * 0.8, SKIN[1], u, 32.3 + h / 2, -v);
  // Under it: the parking behind round pillars, the bicycle room behind glass.
  f.quad(UNDER, at(0, 0, FOOT), at(0, HALL, FOOT), at(BAY, HALL, FOOT), at(BAY, 0, FOOT), [0, -1, 0]); const wall = (u0, v0, u1, v1, n) => f.quad(BOARDS, at(u0, v0, -drop), at(u1, v1, -drop), at(u1, v1, FOOT), at(u0, v0, FOOT), n);
  wall(BAY, 0, BAY, HALL, [-1, 0, 0]); wall(0, HALL, BAY, HALL, [0, 0, 1]); wall(0, 0.25, BAY, 0.25, [0, 0, -1]); wall(0, 0, 0, 0.25, [-1, 0, 0]);
  for (const v of [5.7, 11, 16.4, 21.7]) p.limb(at(0.35, v, -drop), at(0.35, v, FOOT), 0.16, 0.16, FRAME, 10);
  for (const v of [3, 9, 14, 19, 24]) f.quad(LIT, at(2, v, FOOT - 0.03), at(3.4, v, FOOT - 0.03), at(3.4, v + 0.2, FOOT - 0.03), at(2, v + 0.2, FOOT - 0.03), [0, -1, 0]);
  const glass = (F, s0, s1, n) => { f.quad(LIT, F.P(s0, -drop, -0.15), F.P(s1, -drop, -0.15), F.P(s1, FOOT, -0.15), F.P(s0, FOOT, -0.15), F.n); for (let i = 0; i <= n; i++) { const s = lerp(s0 + 0.05, s1 - 0.05, i / n), q = F.P(s, 0, -0.15); f.block(q[0], q[2], F.n[0], F.n[2], 0.09, -drop, FOOT, 0.12, FRAME); } const y = ground(...[F.P((s0 + s1) / 2, 0, 0.3)].flatMap((q) => [q[0], q[2]])) + 2.15, q = F.P((s0 + s1) / 2, 0, -0.15); f.block(q[0], q[2], F.n[0], F.n[2], s1 - s0, y, y + 0.08, 0.1, FRAME); };
  glass(TIP, 0, W, 9); glass(SOUTH, 31.4, END, 2); glass(NORTH, 31.4, END, 2); const sw = SOUTH; f.quad(SKIN[0], sw.P(HALL, -drop), sw.P(31.4, -drop), sw.P(31.4, FOOT), sw.P(HALL, FOOT), sw.n);
  porch(f, NORTH, 23.8, ground(W + 0.8, -23.8)); const g = ground(W + 0.5, -18.1); f.quad(FRAME, NORTH.P(17.6, g, 0.03), NORTH.P(18.6, g, 0.03), NORTH.P(18.6, g + 2.1, 0.03), NORTH.P(17.6, g + 2.1, 0.03), NORTH.n);
  for (const [F, s, y] of [[SOUTH, 36, 30.1], [SOUTH, 0.35, 10.6]]) if (s < 1) f.drain({ a: [0, 0], b: [0, -1], n: [-1, 0], len: 1 }, s, 0, y, { out: 0.04, hex: FRAME });
}

function wing(p, f, drop, ground) {
  const [u0, u1, high] = PORT, cut = (s) => (s > u0 && s < u1 ? high : -drop);
  const doors = (F, list, off) => list.map(([s, w, h, sill]) => { const q = F.P(s, 0, 0.6), g = Math.min(1.75, ground(q[0], q[2])); return pane(f, F, s, Math.max(g, sill ?? g) + 0.06, w, Math.min(h, 3.9 - g), { seed: off, lit: 0.6 }); });
  const east = [...openings(f, EAST, E_ROWS, 11), ...doors(EAST, [[2.6, 1.1, 0.9, 1.5], [7.4, 1.1, 0.9, 1.5], [12, 1.1, 0.9, 1.5], [21.3, 1.3, 1.2, 1.2], [24.4, 1, 2.1], [26.1, 1, 2.1], [28.6, 1.3, 1.2, 1.2], [36.2, 1, 2.1], [33.6, 1.3, 1.2, 1.2]], 21)];
  const west = [...openings(f, WEST, W_ROWS, 15), ...doors(WEST, [[20.7, 1, 2.2], [21.9, 1.2, 2.2], [24, 0.9, 0.9, 1.7], [26.1, 1, 2.2], [27.3, 1.2, 2.2], [29.2, 0.9, 1.4, 1.2], [35.7, 1, 2.2], [36.9, 1.2, 2.2], [40.4, 1, 1.4], [44, 1.2, 2.2]], 25)];
  skin(f, EAST, 0, NE, (s) => cut(s), eastEave, [u0, u1], east, 5); skin(f, WEST, W, NW, cut, westEave, [u0, u1], west, 6);
  skin(f, { P: (s, y, d = 0) => at(lerp(NE, NW, s / 11.73) + d * 0.874, (s / 11.73) * D - d * 0.486, y), n: [0.874, 0, 0.486], lean: 0 }, 0, 11.73, () => -drop, (s) => (s < 5.9 ? lerp(5.8, 8.4, s / 5.9) : lerp(8.4, 5.1, (s - 5.9) / 5.83)), [5.9], [], 8);
  // Passage: dark boards on both sides and overhead.
  for (const [u, n] of [[u0, 1], [u1, -1]]) f.quad(BOARDS, at(u, 0, -drop), at(u, D, -drop), at(u, D, high), at(u, 0, high), [n, 0, 0]);
  f.quad(BOARDS, at(u0, 0, high), at(u1, 0, high), at(u1, D, high), at(u0, D, high), [0, -1, 0]); for (const v of [2.5, 7.5]) f.quad(LIT, at(17.1, v, high - 0.02), at(17.4, v, high - 0.02), at(17.4, v + 0.6, high - 0.02), at(17.1, v + 0.6, high - 0.02), [0, -1, 0]);
  // The folded roof, sheet with standing seams down the slope.
  const up = [0, 1, 0], SE = [0, 0, 10.7], E1 = [NE, 0, 5.8], W0 = [W, D, 12.4], W1 = [NW, D, 5.1], P = (q) => at(...q);
  f.tri(ROOF[0], P(SE), P(FEET[0]), P(APEX), up); f.tri(ROOF[0], P(FEET[0]), P(FEET[1]), P(APEX), up);
  f.tri(ROOF[1], P(SE), P(E1), P(APEX), up); f.tri(ROOF[2], P(E1), P(RIDGE), P(APEX), up); f.tri(ROOF[1], P(W0), P(W1), P(APEX), up); f.tri(ROOF[2], P(W1), P(RIDGE), P(APEX), up);
  const seam = (a, b) => f.fine.quad(RIB, [a[0] - 0.02, a[1] + 0.03, a[2]], [a[0] + 0.02, a[1] + 0.03, a[2]], [b[0] + 0.02, b[1] + 0.03, b[2]], [b[0] - 0.02, b[1] + 0.03, b[2]], up);
  const ridge = (u) => lerp(16.35, 8.4, (u - W) / (RIDGE[0] - W));
  for (let u = 0.5; u < NW - 0.3; u += 0.52) {
    if (u < W) { const t = u / W; seam(at(u, 0, eastEave(u)), at(u, 5.15 * t, lerp(10.7, 16.35, t))); continue; }
    const top = u < RIDGE[0] ? at(u, 5.15, ridge(u)) : null, te = (u - W) / (NE - W), tw = (u - W) / (NW - W);
    if (te < 1) { const m = at(u, 5.15 * (1 - te), lerp(16.35, 5.8, te)); seam(at(u, 0, eastEave(u)), m); seam(m, top); }
    if (top) { const m = at(u, lerp(5.15, D, tw), lerp(16.35, 5.1, tw)); seam(at(u, D, westEave(u)), m); seam(m, top); }
  }
  for (let v = 0.5; v < 12.4; v += 0.52) { const b = v < 5.15 ? at(W * (v / 5.15), v, lerp(10.7, 16.35, v / 5.15)) : null, a = at(0, v, lerp(10.7, 12.85, v / 12.45)); if (b) f.fine.quad(RIB, [a[0], a[1] + 0.03, a[2] - 0.02], [a[0], a[1] + 0.03, a[2] + 0.02], [b[0], b[1] + 0.03, b[2] + 0.02], [b[0], b[1] + 0.03, b[2] - 0.02], up); }
  for (const [a, b] of [[APEX, RIDGE], [SE, APEX], [FEET[1], APEX], [SE, E1], [W0, W1], [SE, FEET[0]]]) p.limb(P(a), P(b), 0.07, 0.07, RIB, 4);
  // Skylights and flues.
  const onRoof = (u, v) => { const e = v < 5.15, t = e ? (u - W) / (NE - W) : (u - W) / (NW - W), m = e ? 5.15 * (1 - t) : lerp(5.15, D, t), ym = lerp(16.35, e ? 5.8 : 5.1, t), k = e ? v < m : v > m, edge = e ? 0 : D; return k ? lerp(e ? eastEave(u) : westEave(u), ym, (v - edge) / (m - edge)) : lerp(ym, ridge(u), (v - m) / (5.15 - m || 1)); };
  for (const [u, v] of [[20, 2], [25.5, 1.8], [28, 1.8], [17.4, 8.6], [21.4, 8.5], [31, 7.8]]) { const s = 0.45, q = (a, b, d) => at(u + a * s, v + b * 0.6, onRoof(u + a * s, v + b * 0.6) + d); f.quad(FRAME, q(-1.2, -1.15, 0.08), q(1.2, -1.15, 0.08), q(1.2, 1.15, 0.08), q(-1.2, 1.15, 0.08), up); f.quad(UNLIT, q(-1, -1, 0.1), q(1, -1, 0.1), q(1, 1, 0.1), q(-1, 1, 0.1), up); }
  for (const [u, v] of [[15, 4], [18, 1.6], [22.5, 4.2], [30.5, 3.6], [33, 1.2], [27.8, 7.2], [30, 6.4], [36.5, 6.2], [38, 4.2]]) { const y = onRoof(u, v); p.box(0.6, 1.2, 0.5, SKIN[1], u, y + 0.35, -v); p.box(0.72, 0.1, 0.62, ROOF[0], u, y + 0.98, -v); }
  dormer(f, WEST, 15.6, westEave, 1.9, 13.6, 2.4); dormer(f, WEST, 27.4, westEave, 1.6, 10.3, 2); dormer(f, EAST, 13.2, eastEave, 1.7, 10.4, 1.6); dormer(f, SOUTH, 5.2, (v) => lerp(10.7, 12.85, v / 12.45), 1.9, 12.7, 1.4);
  // Porches, terraces with railings.
  porch(f, WEST, 31.75, Math.min(1.5, ground(31.75, -D - 0.8))); porch(f, EAST, 31, Math.min(1.6, ground(31, 0.8)), 1.8, 2.5);
  for (const [a, b] of [[19.7, 29.9], [35.3, 43.5]]) {
    const y = Math.max(ground(b, -D - 0.2), ground(a, -D - 0.2)) + 0.05, z = -D - 2.4; f.walls(rect(a, b, z, -D), -drop, y, CONCRETE); f.quad(GREY, [a, y, z], [b, y, z], [b, y, -D], [a, y, -D], [0, 1, 0]);
    fence(f, [a, -D], [a, z], y, y + 1.05); fence(f, [a, z], [b, z], y, y + 1.05); fence(f, [b, z], [b, -D], y, y + 1.05); const m = (a + b) / 2; p.box(0.08, 1.7, 1.7, SKIN[0], m, y + 0.85, -D - 0.85);
  }
}

/** Low red wooden house with a tiled gable roof, from corner `o` along `t` (unit vector) and `deep` to its left. */
function cottage(p, f, { o, t, len, deep, y, eave, ridge, doors, windows, white, over = 0.35, lights = [] }) {
  const n = [t[1], -t[0]], X = (a, b) => [o[0] + t[0] * a + n[0] * b, o[1] + t[1] * a + n[1] * b], L = (a, b, h) => { const q = X(a, b); return [q[0], h, q[1]]; }, up = [0, 1, 0], m = deep / 2;
  const ring = [X(0, 0), X(len, 0), X(len, deep), X(0, deep)], trim = white ? WHITE : FARM; f.walls(ring, y - 2.5, y + 0.25, STONE); f.walls(ring, y + 0.25, eave, FARM);
  const rise = (ridge - eave) / m, foot = eave - over * rise;
  for (const [a, s] of [[0, -1], [len, 1]]) {
    f.tri(FARM, L(a, 0, eave), L(a, deep, eave), L(a, m, ridge), [t[0] * s, 0, t[1] * s]);
    for (const [b, c] of [[-over, m], [deep + over, m]]) { const e = a + s * over; f.quad(white ? WHITE : GREY, L(e, b, foot - 0.14), L(e, c, ridge - 0.14), L(e, c, ridge + 0.06), L(e, b, foot + 0.06), [t[0] * s, 0, t[1] * s]); f.quad(BOARDS, L(a, b, foot - 0.05), L(a, c, ridge - 0.05), L(e, c, ridge - 0.05), L(e, b, foot - 0.05), [0, -1, 0]); }
  }
  for (const b of [-over, deep + over]) { f.quad(TILES, L(-over, b, foot + 0.05), L(len + over, b, foot + 0.05), L(len + over, m, ridge + 0.05), L(-over, m, ridge + 0.05), up); const c = b < 0 ? 0 : deep; f.quad(BOARDS, L(0, b, foot - 0.02), L(len, b, foot - 0.02), L(len, c, eave - 0.02), L(0, c, eave - 0.02), [0, -1, 0]); p.limb(L(-over, b, foot), L(len + over, b, foot), 0.07, 0.07, STEEL, 6); }
  p.limb(L(-over, m, ridge + 0.07), L(len + over, m, ridge + 0.07), 0.1, 0.1, TILES, 6);
  for (const e of edges(ring)) for (let s = 0.2; s < e.len; s += 0.3) { const k = s / e.len; f.fine.block(lerp(e.a[0], e.b[0], k), lerp(e.a[1], e.b[1], k), ...e.n, 0.05, y + 0.25, eave, 0.03, BATTEN); }
  for (const [a, q] of [[0, -1], [len, 1]]) for (let b = 0.35; b < deep - 0.1; b += 0.3) f.fine.block(...X(a, b), t[0] * q, t[1] * q, 0.05, eave, lerp(eave, ridge, 1 - Math.abs(b - m) / m) - 0.12, 0.03, BATTEN);
  const sides = [[0, [-n[0], -n[1]]], [deep, n]], o2 = { frame: trim, bar: white ? WHITE : FRAME, fw: white ? 0.12 : 0.07, out: 0.05, depth: 0.1 };
  for (const [i, a, w, h] of windows) f.window(...X(a, sides[i][0]), ...sides[i][1], y + (h > 1.8 ? 0.15 : 0.95), w, h, { ...o2, bars: white ? [1, 2] : [1, 0], lit: 0.6 });
  for (const [i, a] of doors) {
    const q = [...X(a, sides[i][0]), ...sides[i][1]]; f.window(...q, y + 0.12, 0.95, 2.05, { ...o2, glass: white ? DOOR : BROWN, bars: [1, 1], panes: true });
    if (threshold(p, ...q, 0.95) < y - 0.2) p.steps(...q, 1.5, y + 0.11, 0.7);
  }
  for (const [a, b] of lights) { const q = (i, j, d) => { const c = b + j * 0.55; return L(a + i * 0.38, c, lerp(eave, ridge, 1 - Math.abs(c - m) / m) + d); }; f.quad(GREY, q(-1.15, -1.1, 0.12), q(1.15, -1.1, 0.12), q(1.15, 1.1, 0.12), q(-1.15, 1.1, 0.12), up); f.quad(UNLIT, q(-1, -1, 0.14), q(1, -1, 0.14), q(1, 1, 0.14), q(-1, 1, 0.14), up); }
  return L;
}
const ASPHALT = paint('#5d5e60', 0), LINE = paint('#d9dad6', 0), SLABS = paint('#aaa7a0', 'paving');
const DOOR = paint('#e2ded2', 'wood'), BROWN = paint('#7d5146', 'wood');
const BARN = { o: [42.3, 0.2], t: [0.447, 0.8945] }; // the rebuilt barn, joined to the wing's end
const FARMHOUSE = { o: [30.4, 3.9], t: [0.4495, 0.8933] }; // the old farm's dwelling

function farm(p, f, drop, ground) {
  const yb = Math.max(...[[1, -1], [8, -1], [16, -1]].map(([a, b]) => ground(42.3 + 0.447 * a + 0.8945 * b, 0.2 + 0.8945 * a - 0.447 * b))) + 0.05;
  const L = cottage(p, f, { ...BARN, len: 17.6, deep: 9.4, y: yb, eave: yb + 2.75, ridge: yb + 6.3, doors: [[0, 2.2], [0, 11.4]], windows: [[0, 4.6, 1.2, 1.2], [0, 7, 1.2, 1.2], [0, 13.8, 1.2, 1.2], [1, 3, 1.4, 1.35], [1, 5.6, 2, 2.1], [1, 8, 1.3, 1.35], [1, 10, 1.3, 1.35], [1, 12.2, 2, 2.1], [1, 14.4, 1.3, 1.35], [1, 16.3, 1, 1.35]], lights: [[3, 7], [4.6, 7], [8, 7], [9.4, 7], [13, 7], [15, 7], [6, 2.4], [12, 2.4]] });
  for (const a of [5, 11.5]) { const q = L(a, 4.7, yb + 6.6); p.box(0.7, 1, 0.7, FRAME, ...q); }
  const yf = ground(FARMHOUSE.o[0] + 0.4495 * 9, FARMHOUSE.o[1] + 0.8933 * 9) + 0.35, M = cottage(p, f, { ...FARMHOUSE, len: 18.4, deep: 5.6, y: yf, eave: yf + 2.35, ridge: yf + 5.1, white: true, over: 0.3, doors: [[1, 14], [0, 6.2]], windows: [[1, 3, 1.05, 1.15], [1, 7.2, 1.05, 1.15], [1, 8.7, 1.05, 1.15], [0, 2.8, 1.05, 1.15], [0, 10, 1.05, 1.15], [0, 13, 1.05, 1.15]] });
  for (const a of [5.2, 13.6]) p.box(0.75, 1.3, 0.75, BROWN, ...M(a, 2.8, yf + 5.3));
}
/** Hard ground that follows the hill: asphalt with white bays under the tower, slabs at its door. */
function floors(f, ground) {
  const lay = (hex, u0, u1, v0, v1, d, n) => { for (let i = 0; i < n; i++) { const a = lerp(v0, v1, i / n), b = lerp(v0, v1, (i + 1) / n), q = (u, v) => at(u, v, ground(u, -v) + d); f.quad(hex, q(u0, a), q(u1, a), q(u1, b), q(u0, b), [0, 1, 0]); } };
  for (const [a, b] of [[-1.6, 2], [2, BAY]]) lay(ASPHALT, a, b, 0.3, HALL, 0.07, 14);
  for (const v of [5.7, 8.35, 11, 13.7, 16.4, 19, 21.7]) { lay(LINE, 0.4, 3, v - 0.05, v + 0.05, 0.1, 1); lay(LINE, 3, 5.5, v - 0.05, v + 0.05, 0.1, 1); }
  for (const u of [W, W + 0.8, W + 1.6]) lay(SLABS, u, u + 0.78, 21.6, 26, 0.06, 6);
}
/** Shed for bins and the plank fence at the street. */
const SHED = [[-9.6, 30.6], [-10.4, 34.3], [-5.5, 35.4], [-4.7, 31.7]].map(([u, v]) => [u, -v]);
function shed(p, f, drop) { f.walls(SHED, -drop, 0.1 - 0.9, CONCRETE); f.walls(SHED, -0.8, 1.9, BROWN); f.band(SHED, 1.9, 2.05, 0.12, RIB); f.quad(ROOF[0], ...SHED.map(([a, c]) => [a, 2.05, c]), [0, 1, 0]); }

export default [{
  name: 'Putsegården', at: [-3200, -660], also: [[-3185.4, -670.8]], origin: [-3194.8, -633.9], heading: 88.7, door: [17, -9.8], open: true, fine: true,
  solids: [rect(BAY, W, -HALL, 0), rect(0, W, -END, -HALL), rect(W, PORT[0], -D, 0), [[PORT[1], 0], [NE, 0], [NW, -D], [PORT[1], -D]], [[42.3, 0.2], [50.2, 15.9], [58.6, 11.7], [50.7, -4]], SHED],
  build(p, f, drop, ground) { tower(p, f, drop, ground); wing(p, f, drop, ground); farm(p, f, drop, ground); shed(p, f, drop); floors(f, ground); },
}];
