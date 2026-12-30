// Kungsportsavenyn 1, free on all four sides beside the park (Hjalmar Cornilsen, 1882-83): a granite foot, a pale ground floor in blocks, warm
// beige plaster above it, four corners that stand forward and carry a room with small gables and a round-sided roof of their own.
// North and east fronts read off a photograph of 2011 (docs/reference/kungsportsavenyn.md), the other two drawn alike; outline and eaves from the
// city's base map, the colour of the roof from its aerial photo of 2025. Local frame: (0, 0) = the northern corner, +x along the avenue
// towards the south, +z along Parkgatan away from it. Heights are metres above SEA, the ground at the northern corner.
import { paint } from '../../core/landmark-kit.js';
import { along, board, field, ledge, moved, range, UP } from './boards.js';
import { edges, lid, rect } from './facade.js';

const GRANITE = paint('#8a807a', 'granite'), BLOCKS = paint('#cdcac3', 'granite'), WHITE = paint('#d6d3cc', 0), FIELD = paint('#d5b99d', 'ochre'), CARVED = paint('#bfbab1', 'ochre');
const SASH = paint('#4c433d', 0), ROOF = paint('#6a666b', 'roofing'), SHEET = paint('#66626a', 0), IRON = paint('#3a3836', 0), OAK = paint('#5b4333', 'wood'), YARD = paint('#b9b3a8', 'ochre'), GRAVEL = paint('#5f5c5a', 'roofing');
const RIB = paint('#c9cdcf', 0), PANE = paint('#5b6d74', 'pane');

const SEA = 5.5, L = 32.4, D = 33.7, IN = 1.1; // the walls between the corners lie IN behind them
const X0 = 7.9, X1 = 23.8, Z0 = 7.4, Z1 = 25.6; // where the corners end
const RING = [[0, 0], [X0, 0], [X0, IN], [X1, IN], [X1, 0], [L, 0], [L, Z0], [L - IN, Z0], [L - IN, Z1], [L, Z1], [L, D], [X1, D], [X1, D - IN], [X0, D - IN], [X0, D], [0, D], [0, Z1], [IN, Z1], [IN, Z0], [0, Z0]];
const COURT = rect(14.1, 18.8, 13.3, 20.7);
/** The four fronts: wall, its two inner corners, windows between them, and which has the door and balconies in the middle. */
const FRONTS = [[board([0, 0], [1, 0], [0, -1]), L, X0, X1, 5, 'avenue'], [board([0, 0], [0, 1], [-1, 0]), D, Z0, Z1, 6, 'park'], [board([L, 0], [0, 1], [1, 0]), D, Z0, Z1, 6], [board([0, D], [1, 0], [0, 1]), L, X0, X1, 5]];

function build(p, f, drop, ground, quality) {
  const win = (P, t, y, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], y, w, h, { frame: WHITE, bar: SASH, fw: 0.18, out: 0.09, bars: [1, 1], thick: 0.045, ...o }); };
  const steps = (P, t) => { const [x, , z] = P(t, 0, 0); p.steps(x, z, P.n[0], P.n[2], 1.9, 0.4, 0.45); };
  /** A flat arched gable over a window or a balcony: `h` high in the middle, `d` out of the wall. */
  const bow = (P, t, w, y, h, d, hex = WHITE) => {
    const n = 8, q = range(n + 1).map((i) => { const u = (2 * i) / n - 1; return [t + (u * w) / 2, y + 0.08 + (h - 0.08) * (1 - u * u)]; });
    for (let i = 0; i < n; i++) { const [a, b] = [q[i], q[i + 1]]; f.quad(hex, P(a[0], y, d), P(b[0], y, d), P(b[0], b[1], d), P(a[0], a[1], d), P.n); f.quad(hex, P(...a, 0), P(...b, 0), P(...b, d), P(...a, d), UP); }
    f.quad(hex, P(q[0][0], y, 0), P(q[n][0], y, 0), P(q[n][0], y, d), P(q[0][0], y, d), [0, -1, 0]);
  };
  const balcony = (P, t, w, y, d) => {
    ledge(f, P, WHITE, t - w / 2, t + w / 2, y - 0.28, y, d); ledge(f, P, WHITE, t - w / 2 + 0.12, t + w / 2 - 0.12, y - 0.45, y - 0.28, d - 0.15);
    for (const s of [-1, 1]) { const u = t + s * (w / 2 - 0.45); ledge(f, P, CARVED, u - 0.2, u + 0.2, y - 0.85, y - 0.28, d * 0.75); ledge(f, P, CARVED, u - 0.17, u + 0.17, y - 1.35, y - 0.85, d * 0.38); }
    const [a, b, c, e] = [P(t - w / 2 + 0.1, 0, 0), P(t - w / 2 + 0.1, 0, d - 0.12), P(t + w / 2 - 0.1, 0, d - 0.12), P(t + w / 2 - 0.1, 0, 0)].map(([x, , z]) => [x, z]);
    for (const [m, n] of [[a, b], [b, c], [c, e]]) f.balustrade(m, n, y, WHITE, 0.85, 0.36);
  };

  // The body in its layers, round all corners.
  f.walls(RING, -drop, 1.95, GRANITE); f.walls(RING, 1.95, 6.1, BLOCKS); f.walls(RING, 6.1, 17, FIELD); f.walls(RING, 17, 18.5, WHITE);
  for (const [a, b, d, hex] of [[1.8, 2.05, 0.12, GRANITE], [2.05, 2.25, 0.07, WHITE], [6.0, 6.35, 0.18, WHITE], [9.85, 10.05, 0.08, WHITE], [14.1, 14.4, 0.2, WHITE], [16.95, 17.12, 0.1, WHITE], [18.15, 18.4, 0.2, WHITE], [18.75, 19.0, 0.62, WHITE], [19.0, 19.35, 0.85, WHITE]]) f.band(RING, a, b, d, hex);
  f.walls(p.grow(RING, 0.18), 18.4, 18.8, CARVED); f.band(RING, 17.3, 18, 0.04, CARVED); // the carved band

  for (const [P0, len, t0, t1, n, kind] of FRONTS) {
    const P = moved(P0, -IN), pitch = (t1 - t0) / n, axes = range(n).map((i) => t0 + pitch * (i + 0.5)), mid = (t0 + t1) / 2;
    const lead = kind === 'avenue' ? mid : null; // the axis over the avenue's door
    for (const t of axes) {
      if (t === lead) { win(P, t, 0.4, 1.5, 4.8, { arch: true, glass: OAK, door: true, fw: 0.3 }); steps(P, t); } else win(P, t, 2.75, 1.15, 2.7, { arch: true, fw: 0.32, out: 0.12 });
      win(P, t, 6.9, 1.15, 2.4); bow(P, t, 1.95, 9.55, 0.45, 0.24);
      win(P, t, 10.65, 1.15, 2.4, { hood: t === lead ? 0 : 0.26 }); if (t === lead) bow(P, t, 2.1, 13.3, 0.62, 0.3);
      win(P, t, 14.75, 1.1, 2.05, { fw: 0.1 });
      for (const s of [-1, 1]) ledge(f, P, WHITE, t + s * pitch * 0.32 - 0.16, t + s * pitch * 0.32 + 0.16, 14.4, 17, 0.09);
      if (t !== lead) field(f, P, SASH, t - 0.4, t + 0.4, 0.75, 1.35, 0.02);
      ledge(f, P, WHITE, t - 0.8, t + 0.8, 6.35, 6.72, 0.1);
    }
    if (kind === 'avenue') { balcony(P, mid, 3.1, 6.35, 1.15); balcony(P, mid, 2.5, 10.05, 0.95); }
    if (kind === 'park') { win(P, mid, 0.4, 1.35, 4.7, { arch: true, glass: OAK, door: true, fw: 0.22 }); steps(P, mid); balcony(P, mid, 5.2, 6.35, 1.15); }
    for (const [a, b] of [[0, t0], [t1, len]]) {
      const t = (a + b) / 2;
      win(P0, t, 2.6, 2, 3.05, { arch: true, fw: 0.42, out: 0.14, bars: [2, 1] }); field(f, P0, SASH, t - 0.6, t + 0.6, 0.7, 1.4, 0.02);
      for (const s of [-1, 1]) { win(P0, t + s * 0.78, 6.85, 1.0, 2.55); win(P0, t + s * 0.78, 10.55, 1.0, 2.45, { arch: true }); win(P0, t + s * 1.6, 14.75, 0.75, 2.05, { fw: 0.1 }); }
      for (const [y0, y1] of [[6.35, 9.6], [10.05, 13]]) for (const s of [-1.72, 0, 1.72]) ledge(f, P0, WHITE, t + s - 0.15, t + s + 0.15, y0, y1, s ? 0.32 : 0.14);
      ledge(f, P0, WHITE, t - 1.95, t + 1.95, 13, 13.45, 0.42); bow(P0, t, 4.1, 13.45, 0.85, 0.45);
      win(P0, t, 14.75, 1.15, 2.05, { fw: 0.1 }); for (const s of [-0.95, 0.95]) ledge(f, P0, WHITE, t + s - 0.17, t + s + 0.17, 14.4, 17, 0.09);
      balcony(P0, t, 4.3, 6.35, 1.2); balcony(P0, t, 4.2, 10.05, 1.1);
      for (const [u, s] of [[a, 1], [b, -1]]) for (const [y0, k] of [[6.4, 18], [14.45, 6]]) range(k).forEach((i) => { const w = i % 2 ? 1.15 : 1.5; ledge(f, P0, WHITE, Math.min(u, u + s * w), Math.max(u, u + s * w), y0 + 0.425 * i + 0.03, y0 + 0.425 * i + 0.4, 0.07); });
    }
    // Brackets under the eaves, and over them the low attic with its small windows, behind the line of the wall.
    for (const [Q, a, b] of [[P0, 0, t0], [P, t0, t1], [P0, t1, len]]) { const k = Math.round((b - a) / 0.62); range(k + 1).forEach((i) => { const t = a + 0.1 + ((b - a - 0.2) * i) / k; ledge(f, Q, WHITE, t - 0.13, t + 0.13, 18.42, 18.75, 0.6, 0.18); }); }
    const A = moved(P, -0.35); field(f, A, WHITE, t0 - 0.5, t1 + 0.5, 19.3, 20.35); ledge(f, A, WHITE, t0 - 0.5, t1 + 0.5, 20.35, 20.5, 0.12);
    for (const t of axes) { field(f, A, PANE, t - 0.55, t + 0.55, 19.62, 20.12, 0.03); for (const s of [-1, 1]) ledge(f, A, WHITE, t + s * pitch * 0.34 - 0.2, t + s * pitch * 0.34 + 0.2, 19.35, 20.35, 0.1); }
  }

  // The roofs between: one low slope behind the attic, flat round the yard.
  const m = IN + 0.35, R0 = rect(m, L - m, m, D - m), R1 = rect(8.4, L - 8.4, 8.4, D - 8.4);
  lid(f, RING, [L / 2, D / 2], 19.33, SHEET);
  f.slope(R0, R1, 20.48, 21.9, ROOF); f.slope(R1, COURT, 21.9, 21.7, GRAVEL);
  f.walls(COURT, -drop, 21.7, YARD, true); lid(f, COURT, [16.4, 17], 0.15 - drop, GRANITE);
  for (const [P, len] of [[board([14.1, 13.3], [1, 0], [0, 1]), 4.7], [board([14.1, 20.7], [1, 0], [0, -1]), 4.7], [board([14.1, 13.3], [0, 1], [1, 0]), 7.4], [board([18.8, 13.3], [0, 1], [-1, 0]), 7.4]]) for (const y of [2.6, 6.9, 10.7, 14.7]) for (const t of len > 5 ? [1.5, 3.7, 5.9] : [1.4, 3.3]) win(P, t, y, 1, 1.8, { fw: 0.06 });
  p.box(3.2, 1.6, 2.2, SHEET, 11.4, 22.6, 23.4); p.box(1.2, 2.4, 0.8, SHEET, 21.6, 22.9, 12.4); p.box(1.2, 2.4, 0.8, SHEET, 11, 22.9, 12); p.box(4.6, 0.9, 1.6, RIB, 20.5, 22.3, 23.5);

  // The rooms on the corners: a low white wall, four sides that curve inwards, a dark crest; towards both streets a tall window under a gable.
  for (const [x0, x1, sx] of [[0, X0, -1], [X1, L, 1]]) for (const [z0, z1, sz] of [[0, Z0, -1], [Z1, D, 1]]) {
    const at = (k) => rect(x0 + k, x1 - k, z0 + k, z1 - k), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    f.walls(at(0.45), 19.3, 20.15, WHITE); f.band(at(0.45), 20.05, 20.25, 0.1, WHITE);
    const curve = [[0.5, 20.25], [0.58, 20.9], [0.85, 21.55], [1.3, 22.1], [1.95, 22.5]];
    for (let i = 0; i + 1 < curve.length; i++) f.slope(at(curve[i][0]), at(curve[i + 1][0]), curve[i][1], curve[i + 1][1], SHEET);
    f.walls(at(1.9), 22.4, 22.75, WHITE); f.band(at(1.9), 22.75, 22.95, 0.18, WHITE); f.slope(at(1.75), at(2.7), 22.95, 23.4, SHEET); lid(f, at(2.7), [cx, cz], 23.4, SHEET); p.box(x1 - x0 - 5.6, 0.3, z1 - z0 - 5.6, IRON, cx, 23.5, cz);
    for (const [x, z, nx, nz] of [[cx, sz < 0 ? z0 + 0.4 : z1 - 0.4, 0, sz], [sx < 0 ? x0 + 0.4 : x1 - 0.4, cz, sx, 0]]) {
      f.block(x - nx * 2, z - nz * 2, nx, nz, 2.9, 19.3, 22.95, 2, WHITE);
      f.window(x, z, nx, nz, 20, 1.9, 2.45, { frame: WHITE, bar: SASH, fw: 0.1, out: 0.05, bars: [2, 1], thick: 0.07 });
      for (const s of [-1, 1]) f.block(x + nz * s * 1.25, z - nx * s * 1.25, nx, nz, 0.42, 19.35, 22.5, 0.14, WHITE);
      f.block(x, z, nx, nz, 3.1, 22.5, 22.75, 0.16, WHITE);
      f.pediment(x, z, nx, nz, 2.9, 23.1, 0.62, 2.4, CARVED, WHITE, SHEET, 0.3);
    }
  }

  // Two round glass rooms of the cafes in the garden strip along the avenue (base map and aerial photo).
  for (const [ring, c] of CAFES) {
    const E = edges(ring).filter((e) => e.n[1] < 0.99 || Math.abs(e.a[1]) > 0.1).filter((e) => e.len > 0.2);
    for (const e of E) {
      const P = along(e), n = Math.max(1, Math.round(e.len / 1.3));
      ledge(f, P, IRON, 0, e.len, -drop, 0.45, 0.05); field(f, P, PANE, 0, e.len, 0.45, 2.75, 0); ledge(f, P, IRON, 0, e.len, 2.75, 3, 0.1);
      range(n + 1).forEach((i) => ledge(f, P, IRON, (e.len * i) / n - 0.05, (e.len * i) / n + 0.05, 0.45, 2.75, 0.05));
      const [a, b] = [e.a, e.b].map(([x, z]) => [x, 3, z]), top = [c[0], 3.7, -0.05];
      f.tri(PANE, a, b, top, UP); p.limb(a, top, 0.045, 0.045, RIB, 4);
    }
  }
}

/** Half a circle against the wall z = 0, `r` deep. */
const round = (x0, x1, r) => [[x0, 0], ...range(9).map((i) => { const a = (Math.PI * i) / 8; return [(x0 + x1) / 2 - ((x1 - x0) / 2) * Math.cos(a), -0.6 - (r - 0.6) * Math.sin(a)]; }), [x1, 0]];
const CAFES = [[round(1.4, 8.2, 4.9), [4.8, 0]], [round(23.6, 31.6, 5.6), [27.6, 0]]];

export default [{ name: 'Kungsportsavenyn 1', at: [343, 612], origin: [336.3, 598.5], heading: 307.4, sea: SEA - 0.15, solids: CAFES.map(([ring]) => ring), build }];
