// Kungsportsavenyn 16, the corner of Vasagatan (1882): a palace of four floors in cream plaster cut like stone, nearly all shop window on the
// ground, under a heavy cornice, with a low gable towards the avenue and a square dome of blue-grey sheet over the corner. Floors, windows and
// gable are read off a photograph of 2024 from across the crossing (docs/reference/lorensbergsgatan.md), outline and eave come from the city's
// base map, the roof from its aerial photo of 2025. Guesses: the walls towards the yard and how the shops are divided.
// Local frame: +x along the avenue towards the north, z = -5 its building line, +z into the block. Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { crown } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, rect } from './facade.js';
import { counter } from './haga-dragonen.js';

const CREAM = paint('#d6cebb', 'ochre'), TRIM = paint('#dcd5c4', 0), SHADE = paint('#b3aa97', 0), SASH = paint('#3d322c', 0), GLASS = paint('#4d5c62', 'paneLit'), OAK = paint('#4f3b2e', 'wood'), DARK = paint('#1f1d1d', 0), FOOT = paint('#8f8b85', 'granite'), PIPE = paint('#4a4644', 0);
const SLATE = paint('#434a52', 'roofing'), DOME = paint('#71818d', 'roofing'), TILE = paint('#99604c', 'brick');

const SEA = 8, Y = (s) => s - SEA, SHOP = 12.1, E = 27;
const RING = [[-14.1, -5.1], [-14.1, -6.6], [-6, -6.8], [-6, -5.1], [1.7, -5.1], [2.9, -6.4], [7.1, -6.4], [8.4, -4.9], [8.6, 16], [-5.5, 16.1], [-5.6, 8.8], [-9, 8.8], [-9, 7.1], [-22.1, 7.2], [-22.2, -5]];
const W = edges(RING);
/** Windows of each street wall: [distance along it, width]. */
const AXES = { 14: [[2.2, 1.1], [5.8, 1.1]], 1: [[2.4, 1.2], [5.7, 1.2]], 3: [[1.25, 1.15], [3.85, 1.15], [6.4, 1.15]], 5: [[2.1, 1.45]], 6: [[0.98, 0.85]], 7: [[2.2, 1.1], ...range(6).map((i) => [6.3 + 2.55 * i, 1.1])] };
/** Shops: wall, from and to along it, panes, which of them is the door, ground there. */
const SHOPS = [[W[14], 0.8, 7.4, 3, 1, 8.65], [W[1], 0.9, 7.2, 3, 1, 8.5], [W[3], 0.4, 7.3, 3, 1, 8.3], [W[7], 5.2, 12.2, 3, 1, 7.88], [W[7], 13, 20.4, 3, 2, 7.8]];
const middles = ([, t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);

function build(p, f, drop) {
  const foot = Math.min(-drop, -0.6), B = W.map(along), street = Object.keys(AXES).map(Number);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: TRIM, bar: SASH, fw: 0.16, out: 0.07, bars: [1, 1], thick: 0.07, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, 0);

  W.forEach((e, i) => {
    const P = B[i], L = e.len, on = street.includes(i), front = on || i === 0 || i === 2 || i === 4;
    field(f, P, front ? FOOT : CREAM, 0, L, foot, Y(front ? 8.95 : 9)); field(f, P, CREAM, 0, L, Y(front ? 8.95 : 9), Y(E));
    if (!front) { if (i < 9 || i === 13) return; range(Math.floor(L / 2.9)).forEach((k, _, a) => { for (const s of [9.4, 13.9, 17.9, 21.7]) win(P, (L * (k + 0.5)) / a.length, s, 1.1, 1.9, { fw: 0.08 }); }); return; }
    // First floor cut like stone, ledges between the floors, a plain closed strip and the cornice on brackets.
    course(P, TRIM, 0, L, SHOP, SHOP + 0.28, 0.2); course(P, TRIM, 0, L, 17.25, 17.5, 0.24); course(P, TRIM, 0, L, 21.1, 21.3, 0.12); course(P, TRIM, 0, L, 24.3, 24.5, 0.12);
    course(P, TRIM, 0, L, 25.75, 25.9, 0.12); course(P, TRIM, 0, L, 26.35, 26.65, 0.5); course(P, TRIM, 0, L, 26.65, E, 0.72); course(P, SLATE, 0, L, E, E + 0.05, 0.75);
    const n = Math.max(1, Math.round(L / 0.62)); for (const k of range(n)) { const [x, , z] = P((L * (k + 0.5)) / n, 0, 0); f.block(x, z, P.n[0], P.n[2], 0.2, Y(25.9), Y(26.35), 0.34, TRIM); }
    const holes = (AXES[i] ?? []).map(([t, w]) => [t - w / 2 - 0.2, t + w / 2 + 0.2]).sort((a, b) => a[0] - b[0]);
    for (const s of range(10).map((k) => 12.75 + 0.46 * k)) { let t = 0; for (const [a, b] of [...(s > 13.7 && s < 16.5 ? holes : []), [L, L]]) { if (a > t + 0.05) course(P, SHADE, t, a, s, s + 0.05, 0.012); t = b; } }
    for (const [t, w] of AXES[i] ?? []) {
      win(P, t, 13.95, w, 2.35, { fw: 0.1, out: 0.03 }); win(P, t, 17.95, w, 2.2, { sill: 0.14, hood: 0.18 }); win(P, t, 21.75, w, 2.05, { sill: 0.2 });
      course(P, TRIM, t - w / 2 - 0.1, t + w / 2 + 0.1, 24.75, 25.45, 0.05); // carved panel under the cornice, over each window
    }
  });
  // Flat pillars between the windows of the two upper floors and at the ends of each part.
  for (const [i, ts] of [[14, [0.35, 4, 7.75]], [1, [0.4, 4.05, 7.7]], [3, [0.3, 2.55, 5.1, 7.45]], [5, [0.35, 3.9]], [7, [0.3, 4, ...range(7).map((k) => 5 + 2.55 * k), 20.65]]]) for (const t of ts) {
    const w = i === 7 && t > 4.5 && t < 20 ? 0.3 : 0.46; course(B[i], TRIM, t - w / 2, t + w / 2, 21.3, 24.1, 0.09); course(B[i], TRIM, t - w / 2 - 0.08, t + w / 2 + 0.08, 23.75, 24.3, 0.15); course(B[i], TRIM, t - w / 2, t + w / 2, 17.5, 21.1, 0.06);
  }
  for (const [i, t] of [[3, 0.12], [7, 4.5], [7, 20.8], [14, 0.1]]) { const [x, , z] = B[i](t, 0, 0.1); f.block(x, z, B[i].n[0], B[i].n[2], 0.13, foot, Y(26.3), 0.13, PIPE); }
  crown(f, B[1], 4.05, 9.2, Y(E) + 0.05, 1.75, 0.55, TRIM, SLATE, 2);
  { const P = B[1], y = Y(E) + 0.05; course(P, TRIM, 0.05, 8.05, E + 0.04, E + 0.2, 0.6); for (const s of [-1, 1]) f.quad(SLATE, P(4.05, y + 1.75, 0), P(4.05 + 4.6 * s, y, 0), P(4.05 + 4.6 * s, y, -3.2), P(4.05, y + 1.75, -5.4), UP); }

  // Shops: glass from pillar to pillar under a dark band; at the corner one window round it between white columns.
  SHOPS.forEach((shop) => {
    const [e, t0, t1, n, door, g] = shop, P = along(e), w = (t1 - t0) / n;
    middles(shop).forEach((t, i) => (i === door ? win(P, t, g + 0.02, 1.6, 2.7, { glass: OAK, door: true, panes: true, frame: DARK, fw: 0.1 }) : win(P, t, g + 0.45, w - 0.3, 2.3, { glass: GLASS, frame: DARK, bar: DARK, fw: 0.06, out: 0.03, bars: [0, 0] })));
    course(P, DARK, t0 - 0.1, t1 + 0.1, g + 2.88, g + 3.42, 0.14);
  });
  for (const [i, t, w] of [[4, W[4].len / 2, 1.2], [5, 2.1, 3.5], [6, W[6].len / 2, 1.4], [7, 2, 3.2]]) win(B[i], t, 8.6, w, 2.4, { glass: GLASS, frame: DARK, bar: DARK, fw: 0.06, out: 0.03, bars: [w > 3 ? 1 : 0, 0] });
  for (const [x, z] of [[2.95, -6.5], [7.1, -6.5]]) p.cyl(0.17, 0.17, Y(SHOP) - foot, 12, TRIM, x, (Y(SHOP) + foot) / 2, z);

  // Roof: low slopes of dark sheet to a ridge along each street.
  const y = Y(E) + 0.05, top = y + 2.5, o = 0.72, Q = (a, b, c, d) => f.quad(SLATE, a, b, c, d, UP);
  Q([-22.15, y, -5 - o], [1.5, y, -5 - o], [1.5, top, 1], [-22.15, top, 1]); Q([-22.15, y, 7.2], [1.5, y, 7.2], [1.5, top, 1], [-22.15, top, 1]);
  Q([8.5 + o, y, -5 - o], [8.6 + o, y, 16.05], [1.5, top, 16.05], [1.5, top, 1]); Q([-5.6, y, 7.2], [-5.6, y, 16.05], [1.5, top, 16.05], [1.5, top, 1]); f.tri(SLATE, [1.5, y, -5 - o], [8.5 + o, y, -5 - o], [1.5, top, 1], UP); f.tri(SLATE, [1.5, y, 7.2], [-5.6, y, 7.2], [1.5, top, 1], UP);
  f.quad(SLATE, [-9, y, 7.2], [-5.5, y, 7.2], [-5.5, y, 8.8], [-9, y, 8.8], UP); f.quad(SLATE, [-14.1, y, -6.7], [-6, y, -6.8], [-6, y, -5], [-14.1, y, -5], UP); f.quad(SLATE, [1.7, y, -5.1], [2.9, y, -6.4], [7.1, y, -6.4], [8.4, y, -4.9], UP);
  f.tri(CREAM, [-22.15, y, -5], [-22.15, y, 7.2], [-22.15, top, 1], [-1, 0, 0]); f.tri(CREAM, [8.6, y, 16.05], [-5.6, y, 16.05], [1.5, top, 16.05], [0, 0, 1]);
  const pane = paint('#5b6d74', 'pane'); for (const x of [-19.5, -16.4, -4.2, -1.6]) p.box(0.8, 0.12, 0.8, pane, x, y + 2, 0.1); for (const z of [3.2, 5.8, 8.4, 11, 13.6]) p.box(0.8, 0.12, 0.8, pane, 3, y + 2.1, z);
  for (const [x, z] of [[-11, 2.5], [-0.8, 3], [0, 12.4]]) { p.box(1.5, 2, 0.9, TILE, x, y + 2.6, z); p.box(1.7, 0.12, 1.1, SLATE, x, y + 3.65, z); }

  // The dome: four curved sides from a plaster foot up to a flat lid that stands out, a dormer with a round top on each street side.
  const cx = 5, cz = -2.9, h = 2.75, base = y + 0.95, sq = (r, q) => rect(cx - r, cx + r, cz - r, cz + r).map(([a, b]) => [a, q, b]);
  f.walls(rect(cx - h - 0.1, cx + h + 0.1, cz - h - 0.1, cz + h + 0.1), y - 0.1, base, CREAM);
  const rings = [[h + 0.22, base], [h, base + 0.12], [2.62, base + 0.9], [2.35, base + 1.7], [1.9, base + 2.4], [2.35, base + 2.75], [2.35, base + 2.95], [0.02, base + 3.1]].map(([r, q]) => sq(r, q));
  for (let k = 0; k + 1 < rings.length; k++) for (const s of range(4)) { const [a, b, c, d] = [rings[k][s], rings[k][(s + 1) % 4], rings[k + 1][(s + 1) % 4], rings[k + 1][s]], out = [[0, -1], [1, 0], [0, 1], [-1, 0]][s]; f.quad(DOME, a, b, c, d, k === 0 || k > 5 ? UP : [out[0], k === 4 ? -1 : 0.2, out[1]]); }
  for (const e of edges(rect(cx - h - 0.15, cx + h + 0.15, cz - h - 0.15, cz + h + 0.15))) if (e.n[1] < -0.5 || e.n[0] > 0.5) {
    const P = along(e), m = e.len / 2, r = 1.05, q = y + 1.85; f.block(...[0, 2].map((k) => P(m, 0, 0.05)[k]), P.n[0], P.n[2], 2.1, y - 0.1, q, 0.1, TRIM); const [x, , z] = P(m, 0, 0.02);
    for (const s of [-1, 1]) course(P, TRIM, m + s * 1.3 - 0.25, m + s * 1.3 + 0.25, SEA + y, SEA + y + 1.1, 0.14);
    const arc = range(9).map((k) => { const a = (Math.PI * k) / 8; return [m - r * Math.cos(a), q + 0.75 * Math.sin(a)]; });
    for (let k = 0; k < 8; k++) { const [a, b] = [arc[k], arc[k + 1]]; f.tri(TRIM, P(...a, 0.15), P(...b, 0.15), P(m, q, 0.15), P.n); f.quad(DOME, P(...a, 0.28), P(...b, 0.28), P(b[0], b[1], -1.6), P(a[0], a[1], -1.6), UP); f.quad(TRIM, P(a[0], a[1] - 0.14, 0.28), P(b[0], b[1] - 0.14, 0.28), P(...b, 0.28), P(...a, 0.28), P.n); }
    for (const s of [-1, 1]) f.quad(TRIM, P(m + s * r, y, 0.1), P(m + s * r, y, -1.4), P(m + s * r, q, -1.4), P(m + s * r, q, 0.1), [P.u[0] * s, 0, P.u[2] * s]);
    f.window(x + P.n[0] * 0.13, z + P.n[2] * 0.13, P.n[0], P.n[2], y + 0.55, 0.75, 1.55, { arch: 0.37, frame: SHADE, bar: SASH, fw: 0.1, out: 0.05, bars: [0, 0] });
  }
}

export default [{ name: 'Kungsportsavenyn 16', at: [501, 731], origin: [497, 729], heading: 127.4, sea: SEA - 0.15, build,
  shops: SHOPS.map((s) => { const m = middles(s); return counter(s[0], m.filter((_, i) => i !== s[4]), m[s[4]], Y(s[5] + 2.72), Math.max(Y(SHOP) + 0.2, Y(s[5] + 3.85)), false, { y: Y(s[5] + 3.15), out: 0.17 }); }) }];
