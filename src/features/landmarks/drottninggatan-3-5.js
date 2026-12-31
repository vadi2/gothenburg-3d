// Drottninggatan 5 and 3, built with Västra Hamngatan 5 in 1838 for the merchant Levgren, number 5 to live in over a shop and a store, after drawings by J. L. Dymling, number 3 on the corner of Magasinsgatan as a
// warehouse. A third storey in 1881 to 1882 with the fronts of today: pale grey with a gable over the middle on number 5; ochre over a grey ground floor of cut blocks and round arches on
// number 3, its corner cut off. After docs/reference/skandiahuset.md: one photograph of each in the national register, the edge of the roof and the yard from the city's base map, the roofs from
// the air photo of 2025. Guesses: how wide each house is (from its bays), the last bays on Magasinsgatan, the yard's walls and windows, the height of the ridge.
// Local frame: that of vastra-hamngatan-5.js. Drottninggatan climbs from 1.4 m at the east end of number 5 to 3.4 m at the corner in the game (about 2.5 in the city).
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { UP, belt, sheet, skylight, wallTo } from './lilla-torget.js';
import { archivolt } from './sveahuset.js';
import { LEVGREN, bow, cross } from './vastra-hamngatan-5.js';

const GREY = paint('#c4c6c4', 'ochre'), LIGHT = paint('#d2d3cf', 'ochre'), DIM = paint('#a9adac', 'ochre'), MOULD = paint('#b7bab7', 'ochre'), YELLOW = paint('#dcc08a', 'ochre'), SAND = paint('#e2cb9c', 'ochre'), LINE = paint('#bfa36e', 0), STONE = paint('#8c8f94', 'ochre'), BLOCK = paint('#989ba0', 'ochre'), CUTS = paint('#a0a19d', 'ochre'), FOOT = paint('#7b7a78', 'granite'), OCHRE = paint('#d8b98a', 'ochre'), PLAIN = paint('#cfc8ba', 'ochre');
const SASH = paint('#6f3f3b', 0), PLUM = paint('#5b3a40', 0), LEAF = paint('#33262a', 'wood'), TILE = paint('#a4583f', 'tile'), RED = paint('#9d4b3c', 'copper'), PIPE = paint('#c9ccca', 0), PIPE3 = paint('#cdb483', 0), PALE = paint('#e4e8e0', 0), IRON = paint('#2a2b2c', 0), SETTS = paint('#8c867c', 'paving');
const N = 1.75, E5 = -35.25, X = -57.1, W = -69.5, CUT = 2.35, S = 33.8, EAVES = 14.2, NORTH = [0, -1], WEST = [-1, 0], H = Math.SQRT1_2, DIAG = [-H, -H];
const A = [W, N + CUT], B = [W + CUT, N];

// ---- Number 5 ----

function gate5(p, f, drop) {
  const n = NORTH, g = f.fine, end = 2.85, step = (E5 - X - 2 * end) / 7, mids = [E5 - end / 2, ...Array.from({ length: 7 }, (_, i) => E5 - end - step * (i + 0.5)), X + end / 2], FLOOR = 5.95, MID = 9.7;
  const line = [[X, N], [E5, N]], bays = [[mids[0], end], [mids[4], step], [mids[8], end]];
  wallTo(f, DIM, ...line, -drop, FLOOR, n); wallTo(f, GREY, ...line, FLOOR, EAVES, n);
  // The end bays and the middle one stand forward.
  for (const [x, w] of bays) { f.block(x, N, ...n, w, FLOOR, 13.6, 0.12, LIGHT); }
  const o = { frame: LIGHT, bar: SASH, fw: 0.15, out: 0.07, bars: [1, 0], thick: 0.045, lit: 0.45 };
  for (const [i, x] of mids.entries()) {
    const mid = i === 4, last = i === 0 || i === 8, z = N - (mid || last ? 0.12 : 0), up = 1.2 + i * 0.13;
    // Ground floor: small windows, the door of the stairs in the middle, a gate at the west end.
    if (i === 8) { f.door(x, N, ...n, 5.05, 2.2, { frame: DIM, fw: 0.14, out: 0.1, glass: LEAF, fan: false, bars: [3, 1], depth: 0.6 }); } else if (mid) { f.door(x, N, ...n, 4.75, 1.35, { frame: LIGHT, fw: 0.14, out: 0.16, glass: LEAF, panes: true, fan: true, bars: [1, 1], depth: 0.45 }); f.block(x, N, ...n, 2.1, 5.1, 5.34, 0.34, LIGHT); for (const s of [-1, 1]) for (let y = up + 0.8; y < 4.7; y += 0.5) p.disc(0.08, MOULD, ...onto(x, N, n)(s * 0.92, y, 0), ...n, 0.05); for (const u of [-0.6, -0.2, 0.2, 0.6]) p.disc(0.07, MOULD, ...onto(x, N, n)(u, 4.98, 0), ...n, 0.05); }
    else { cross(f, x, N, n, up + 1.15, 1.12, 4.45 - up - 1.15, { ...o, frame: DIM }); f.block(x, N, ...n, 1.5, up + 0.98, up + 1.08, 0.12, MOULD); }
    const w = i === 8 ? 2.5 : mid ? 2.05 : 1.42, all = last ? end : step; // cut joints beside the openings, wedges over them
    for (let y = up + 0.55; y < 5.3; y += 0.44) { const e = (all - w) / 2; if (y < 4.4) for (const s of [-1, 1]) f.block(x + s * (w / 2 + e / 2), N, ...n, e + 0.01, y, y + 0.38, 0.06, CUTS); }
    if (!mid) for (let k = 0, m = i === 8 ? 9 : 5; k < m; k++) { const u = ((k + 0.5) / m) * 2 - 1, hw = i === 8 ? 1.2 : 0.66, y0 = i === 8 ? 5.12 : 4.58, t = 5.5, at = onto(x, N, n), P = (v, y, q) => at(v * hw * (q ? 1.3 : 1), y, 0.07), a = u - 0.9 / m, b = u + 0.9 / m; f.quad(CUTS, P(a, y0), P(b, y0), P(b, t, 1), P(a, t, 1), [0, 0, -1]); }
    // First floor: hoods; on the forward bays they stand on consoles with a shell.
    cross(f, x, z, n, FLOOR + 0.55, 1.15, 2.2, o); f.block(x, z, ...n, 1.9, 8.98, 9.1, mid || last ? 0.36 : 0.26, LIGHT); f.block(x, z, ...n, 1.65, 8.86, 8.98, 0.18, MOULD); f.block(x, z, ...n, 1.5, FLOOR + 0.38, FLOOR + 0.48, 0.12, LIGHT);
    if (mid || last) { for (const s of [-1, 1]) f.block(x + s * 0.82, z, ...n, 0.15, 8.45, 8.86, 0.26, LIGHT); p.disc(0.17, LIGHT, ...onto(x, z, n)(0, 9.1, 0.1), ...n, 0.24); for (const s of [-1, 1]) f.block(x + s * (last ? 1.24 : 1.02), z, ...n, last ? 0.34 : 0.26, FLOOR + 0.1, 9.3, 0.08, MOULD); }
    if (mid) for (const s of [-1, 1]) for (let y = FLOOR + 0.3; y < 9; y += 0.4) g.block(x + s * 1.02, z, ...n, 0.42, y, y + 0.22, 0.14, LIGHT);
    // Second floor: low gables with leaves over the windows, pillars on the forward bays.
    cross(f, x, z, n, MID + 0.5, 1.12, 2.1, o); f.block(x, z, ...n, 1.5, MID + 0.34, MID + 0.44, 0.12, LIGHT);
    { const at = onto(x, z, n), y = 12.52, k = 0.82, t = y + 0.36; f.tri(MOULD, at(-k, y, 0.08), at(k, y, 0.08), at(0, t, 0.08), [0, 0, -1]); for (const s of [-1, 1]) { f.quad(LIGHT, at(s * k, y, 0.17), at(0, t, 0.17), at(0, t - 0.1, 0.17), at(s * (k - 0.2), y, 0.17), [0, 0, -1]); f.quad(LIGHT, at(s * k, y, 0), at(s * k, y, 0.17), at(0, t, 0.17), at(0, t, 0), UP); } f.block(x, z, ...n, 1.64, y - 0.07, y, 0.17, LIGHT); }
    if (mid || last) for (const s of [-1, 1]) { const q = x + s * (last ? 1.24 : 1.02); f.block(q, z, ...n, 0.3, MID + 0.2, 13.2, 0.08, LIGHT); g.block(q, z, ...n, 0.42, 12.9, 13.2, 0.16, MOULD); g.block(q, z, ...n, 0.42, MID + 0.1, MID + 0.3, 0.13, LIGHT); }
  }
  belt(f, line, FLOOR - 0.3, FLOOR - 0.16, 0.14, MOULD); belt(f, line, FLOOR - 0.16, FLOOR, 0.3, LIGHT); belt(f, line, MID - 0.36, MID - 0.22, 0.16, MOULD); belt(f, line, MID - 0.22, MID - 0.06, 0.28, LIGHT); for (let x = X + 0.1; x < E5; x += 0.16) g.block(x, N, ...n, 0.07, MID - 0.46, MID - 0.37, 0.18, LIGHT);
  corbels(f, { a: line[0], b: line[1], n, len: E5 - X }, EAVES - 0.3, LIGHT, { pitch: 0.4, w: 0.15, h: 0.18, d: 0.36 }); belt(f, line, EAVES - 0.62, EAVES - 0.5, 0.14, LIGHT); belt(f, line, EAVES - 0.3, EAVES - 0.18, 0.42, LIGHT); belt(f, line, EAVES - 0.18, EAVES, 0.56, LIGHT, RED);
  // Gables on the cornice: a pointed one in the middle, round ones over the ends.
  { const x = mids[4], at = onto(x, N, n), k = 1.75, t = EAVES + 0.95; f.tri(GREY, at(-k, EAVES, 0.4), at(k, EAVES, 0.4), at(0, t, 0.4), [0, 0, -1]); for (const s of [-1, 1]) { f.quad(LIGHT, at(s * (k + 0.1), EAVES, 0.58), at(0, t + 0.06, 0.58), at(0, t - 0.12, 0.58), at(s * (k - 0.25), EAVES, 0.58), [0, 0, -1]); f.quad(RED, at(s * (k + 0.1), EAVES, 0.58), at(0, t + 0.06, 0.58), at(0, t + 0.06, -1.6), at(s * (k + 0.1), EAVES, 0), UP); f.quad(LIGHT, at(s * (k - 0.25), EAVES, 0.4), at(0, t - 0.12, 0.4), at(0, t - 0.12, 0.58), at(s * (k - 0.25), EAVES, 0.58), [0, -1, 0]); } }
  for (const x of [mids[0], mids[8]]) { const z = N - 0.3; bow(f, x, z, n, 1.42, EAVES, 0.95, 0.24, 0.16, LIGHT, GREY); for (let i = 0; i < 8; i++) { const Q = (j, d) => { const u = (j / 8) * 2 - 1; return onto(x, z, n)(u * 1.42, EAVES + 0.95 * (1 - u * u), d); }; f.quad(RED, Q(i, 0), Q(i + 1, 0), Q(i + 1, -1.9), Q(i, -1.9), UP); } }
  for (const i of [1, 7]) f.drain({ a: [X, N], b: [E5, N], n, len: E5 - X }, mids[i] - X + (i === 1 ? -step / 2 : step / 2), 1.2 + i * 0.13, EAVES - 0.3, { hex: PIPE, out: 0.3 });
  for (const [i, x] of mids.entries()) if (i !== 8 && i !== 4) { const w = i ? step : end; f.block(x, N, ...n, w + 0.01, -drop, 1.7 + i * 0.13, 0.09, FOOT); } for (const s of [-1, 1]) f.block(mids[4] + s * (step / 2 - 0.12), N, ...n, 0.25, -drop, 2.2, 0.09, FOOT);
}

// ---- Number 3 ----

function store3(p, f, drop) {
  const line = [[W, S], A, B, [X, N]], g = f.fine, STRING = 7.15;
  const street = [{ a: A, b: [W, S], n: WEST, k: 9, from: 0.6 }, { a: A, b: B, n: DIAG, k: 1, from: 0 }, { a: B, b: [X, N], n: NORTH, k: 3, from: 0.3 }];
  for (const e of street) {
    e.len = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]); const u = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], P = (t) => [e.a[0] + u[0] * t, e.a[1] + u[1] * t], step = (e.len - 2 * e.from) / e.k, big = e.n === DIAG, mids = Array.from({ length: e.k }, (_, i) => e.from + step * (i + 0.5));
    wallTo(f, STONE, e.a, e.b, -drop, STRING, e.n); wallTo(f, YELLOW, e.a, e.b, STRING, EAVES, e.n);
    const w = big ? 1.9 : 1.45, top = big ? 6 : 5.65, r = w / 2, spring = top - r;
    for (const [i, t] of mids.entries()) {
      const [x, z] = P(t), door = e.n === WEST && (i === 1 || i === 4), sill = f.threshold(x, z, ...e.n, w) + 0.32, a0 = i ? e.from + step * i : 0, b0 = i + 1 < e.k ? a0 + step + (i ? 0 : e.from) : e.len;
      for (const [a, b] of door ? [[a0, t - r - 0.1], [t + r + 0.1, b0]] : [[a0, b0]]) f.block(...P((a + b) / 2), ...e.n, b - a, -drop, sill - 0.04, 0.12, FOOT); // the foot climbs with the street
      if (door) f.door(x, z, ...e.n, top, w, { frame: STONE, fw: 0.08, out: 0.05, glass: LEAF, panes: true, fan: true, arch: true, bars: [1, 1], depth: 0.4 }); else f.window(x, z, ...e.n, sill, w, top - sill, { frame: STONE, bar: PLUM, fw: 0.08, out: 0.05, arch: true, bars: [0, 1], lit: 1, depth: 0.4 });
      arch(f, STONE, [x, z, ...e.n], spring, r + 0.06, 0.12, 0.1, 12); archivolt(f, x, z, e.n, spring, r + 0.2, 0.62, 0.09, 9, BLOCK, 0.12, 0.03);
      for (const [y, h] of [[7.65, 1.55], [10.95, 1.25]]) { f.window(x, z, ...e.n, y, big ? 1.35 : 1.12, h, { frame: YELLOW, bar: PLUM, fw: 0.06, out: 0.02, bars: [1, 0], thick: 0.04, lit: 0.45, depth: 0.16 }); f.block(x, z, ...e.n, (big ? 1.35 : 1.12) + 0.12, y - 0.08, y, 0.08, PLUM); g.block(x, z, ...e.n, 0.02, y + h + 0.06, y + h + 0.55, 0.02, LINE); for (const s of [-1, 1]) for (const c of [0.3, 0.62]) { const q = onto(x, z, e.n), v = s * c; f.fine.quad(LINE, q(v - 0.012, y + h + 0.07, 0.02), q(v + 0.012, y + h + 0.07, 0.02), q(v * 1.22 + 0.012, y + h + 0.52, 0.02), q(v * 1.22 - 0.012, y + h + 0.52, 0.02), [e.n[0], 0, e.n[1]]); } }
    }
    // Blocks of the ground floor between the arches: they end on the ring of wedges.
    const H1 = 0.5, ring = r + 0.86;
    for (let y = 3, c = 0; y + H1 < STRING - 0.35; y += H1, c++) {
      const v = y + H1 / 2 - spring, hw = v <= 0 ? r + 0.2 : v < ring ? Math.max(Math.sqrt(ring * ring - v * v), v < 0.6 ? r + 0.2 : 0) : 0, ends = [0, ...mids, e.len];
      if (!hw) { const m = Math.max(1, Math.round(e.len / 1.3)); for (let k = 0; k < m; k++) { const a = Math.max(0, (e.len * (k + (c % 2 ? 0.5 : 0))) / m) + 0.02, b = Math.min(e.len, (e.len * (k + 1 + (c % 2 ? 0.5 : 0))) / m) - 0.02; if (b - a > 0.2) f.block(...P((a + b) / 2), ...e.n, b - a, y + 0.03, y + H1 - 0.03, 0.07, BLOCK); } continue; }
      for (let k = 0; k + 1 < ends.length; k++) { const a = ends[k] + (k ? hw : 0) + 0.02, b = ends[k + 1] - (k + 2 < ends.length ? hw : 0) - 0.02; if (b - a > 0.12) f.block(...P((a + b) / 2), ...e.n, b - a, y + 0.03, y + H1 - 0.03, 0.07, BLOCK); }
    }
    // Joints cut into the ochre wall between the windows.
    for (let y = STRING + 0.55; y < 13.2; y += 0.5) { const row = [[7.65, 1.55], [10.95, 1.25]].find(([s, h]) => y > s - 0.12 && y < s + h + 0.02), hw = row ? (big ? 0.76 : 0.64) : 0, ends = hw ? [0, ...mids, e.len] : [0, e.len]; for (let k = 0; k + 1 < ends.length; k++) { const a = ends[k] + (k ? hw : 0), b = ends[k + 1] - (k + 2 < ends.length ? hw : 0), [p0, p1] = [P(a), P(b)], d = 0.02; g.quad(LINE, [p0[0] + e.n[0] * d, y, p0[1] + e.n[1] * d], [p1[0] + e.n[0] * d, y, p1[1] + e.n[1] * d], [p1[0] + e.n[0] * d, y + 0.022, p1[1] + e.n[1] * d], [p0[0] + e.n[0] * d, y + 0.022, p0[1] + e.n[1] * d], [e.n[0], 0, e.n[1]]); } }
    corbels(f, e, EAVES - 0.26, SAND, { pitch: 0.36, w: 0.16, h: 0.18, d: 0.34 }); corbels(g, e, EAVES - 0.52, SAND, { pitch: 0.16, w: 0.08, h: 0.09, d: 0.13 });
  }
  belt(f, line, STRING - 0.3, STRING - 0.14, 0.14, STONE); belt(f, line, STRING - 0.14, STRING, 0.28, STONE); belt(f, line, 13.2, 13.3, 0.08, SAND); belt(f, line, EAVES - 0.52, EAVES - 0.44, 0.16, SAND); belt(f, line, EAVES - 0.26, EAVES - 0.14, 0.4, SAND); belt(f, line, EAVES - 0.14, EAVES, 0.52, SAND, RED);
  f.drain({ a: A, b: [W, S], n: WEST, len: S - A[1] }, 0.25, 2.4, EAVES - 0.2, { hex: PIPE3, out: 0.3 }); f.drain({ a: A, b: [W, S], n: WEST, len: S - A[1] }, S - A[1] - 0.3, 2.6, EAVES - 0.2, { hex: PIPE3, out: 0.3 }); f.drain({ a: B, b: [X, N], n: NORTH, len: X - B[0] }, X - B[0] - 0.15, 2.3, EAVES - 0.2, { hex: PIPE3, out: 0.3 });
}

const YX0 = -57.9, YX1 = -41.2, YZ0 = 12.6, WZ = 19.3;
function back(p, f, drop) {
  const o = 0.55, r = 17.4, zm = (N + YZ0) / 2, xm = (W + YX0) / 2, k = 0.41;
  // Walls to the yard and over the neighbours; the one stands against the east wall from z = 21.3 on.
  const pane = { frame: OCHRE, bar: PALE, fw: 0.05, out: 0.02, lit: 0.45, thick: 0.05, bars: [1, 0] };
  for (const [a, b, n, m, free = 1] of [[[YX0, YZ0], [YX1, YZ0], [0, 1], 5], [[YX1, YZ0], [YX1, WZ], [-1, 0], 2], [[YX0, YZ0], [YX0, S], [1, 0], 2, (21 - YZ0) / (S - YZ0)]]) { wallTo(f, OCHRE, a, b, -drop, EAVES, n); belt(f, n[0] > 0 ? [a, b] : [b, a], EAVES - 0.25, EAVES, 0.3, PALE); for (let i = 0; i < m; i++) { const t = (free * (i + 0.5)) / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; for (const [y, h] of [[3.2, 1.9], [6.6, 2], [10.2, 2]]) cross(f, x, z, n, y, 1.2, h, pane); } }
  // Red tiles: a range along each street, hipped at the cut corner.
  const s = (r - EAVES) / (zm - N + o), P = (x, z, y) => [x, y, z], c = [[W - o, A[1] - 0.2], [B[0] - 0.2, N - o]], t0 = [xm, zm];
  f.quad(TILE, P(...c[1], EAVES), P(E5, N - o, EAVES), P(E5, zm, r), P(xm, zm, r), [0, 1, -k]); f.tri(TILE, P(...c[0], EAVES), P(...c[1], EAVES), P(...t0, r), [-1, 2, -1]); f.quad(TILE, P(...c[0], EAVES), P(W - o, S, EAVES), P(xm, S, r), P(...t0, r), [-k, 1, 0]);
  f.quad(TILE, P(YX0 + 0.3, YZ0 + 0.3, EAVES), P(YX1 - 0.3, YZ0 + 0.3, EAVES), P(E5, zm, r), P(...t0, r), [0, 1, k]); f.quad(TILE, P(YX1 - 0.3, YZ0 + 0.3, EAVES), P(YX1 - 0.3, WZ, EAVES), P(E5, WZ, r), P(E5, zm, r), [-k, 1, 0]); f.quad(TILE, P(YX0 + 0.3, YZ0 + 0.3, EAVES), P(YX0 + 0.3, S, EAVES), P(xm, S, r), P(...t0, r), [k, 1, 0]);
  p.limb(P(xm, zm, r), P(E5, zm, r), 0.09, 0.09, TILE, 5); p.limb(P(xm, zm, r), P(xm, S, r), 0.09, 0.09, TILE, 5);
  sheet(f, PLAIN, [[W, 9, S], [YX0, 9, S], [YX0, EAVES, S], [YX0 + 0.3, EAVES, S], [xm, r, S], [W - o, EAVES, S], [W, EAVES, S]], [0, 0, 1]); sheet(f, PLAIN, [[E5, 9, N], [E5, 9, WZ], [E5, r, WZ], [E5, r, zm], [E5, EAVES, N - o]], [1, 0, 0]); sheet(f, PLAIN, [[YX1, 1, WZ], [E5, 1, WZ], [E5, r, WZ], [YX1 - 0.3, EAVES, WZ], [YX1, EAVES, WZ]], [0, 0, 1]);
  // Roof lights in pairs, dark square ones, and chimneys on the ridge.
  for (const x of [-38.4, -43.2, -45, -50.6, -52.6, -58.4, -61]) skylight(f, x, EAVES + 2.6 * s, N - o + 2.6, [0, 1], s, 0.8, 1, IRON); for (const z of [9.5, 13.6, 17.4, 21.5, 25.4, 29.6]) skylight(f, W - o + 2.8, EAVES + (2.8 * (r - EAVES)) / (xm - W + o), z, [1, 0], (r - EAVES) / (xm - W + o), 0.9, 1.1, IRON);
  for (const [x, z] of [[-41.5, zm + 0.9], [-49.5, zm - 0.9], [xm + 0.8, 15.5], [xm - 0.8, 25]]) f.chimney(x, z, 15.6, 18.6, 0.8, 1.2, RED);
  f.quad(SETTS, [YX0, 2.24, YZ0], [YX1, 2.24, YZ0], [YX1, 2.24, WZ], [YX0, 2.24, WZ], UP);
}

export default [{ name: 'Drottninggatan 3-5', at: [-272, 266], ...LEVGREN, solids: [[[W, S], A, B, [E5, N], [E5, WZ], [YX1, WZ], [YX1, YZ0], [YX0, YZ0], [YX0, S]]], build(p, f, drop) { gate5(p, f, drop); store3(p, f, drop); back(p, f, drop); } }];
