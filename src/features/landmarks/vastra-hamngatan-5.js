// Västra Hamngatan 5 on the corner of Drottninggatan: built 1838 in two storeys for the merchant Levgren, raised by a third and given its dress of the new Renaissance in 1881; its shop windows and dormers came with an insurance company soon after 1900. Pale rose, two
// crossed-armed herms beside the middle window, pairs of fluted flat pillars, a pale mansard with round-topped dormers, and an ochre yard with a round stair in its corner.
// After docs/reference/skandiahuset.md: photographs in the national register, the edge of the roof (14.2 m over the street) and the yard from the city's base map, the roofs from the air photo of 2025.
// Guesses: the front on Drottninggatan (only its western end is in a photograph: here plainer than the main front, eleven windows long), the place of its gate, the height of the ridge.
// Local frame, shared with drottninggatan-3-5.js: z along Västra Hamngatan to the south, +x the street; -z Drottninggatan, which climbs to the west. y = 0 lies 3 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { DOWN, UP, belt, sheet, skylight, wallTo } from './lilla-torget.js';

export const LEVGREN = { origin: [-225.95, 246.05], heading: 16.4, sea: 3, fine: true };

const ROSE = paint('#dfcabd', 'ochre'), TRIM = paint('#e6d6ca', 'ochre'), LOW = paint('#e4d8cd', 'ochre'), SHADE = paint('#cdb7a9', 'ochre'), HOLE = paint('#8d7a6f', 0), FOOT = paint('#8a7f77', 'granite'), OCHRE = paint('#c98f4d', 'ochre'), PLAIN = paint('#d5c4b7', 'ochre');
const SASH = paint('#7a463e', 0), LEAF = paint('#3a2a26', 'wood'), PALE = paint('#e4e8e0', 0), SHEET = paint('#c9cec2', 'copper'), SEAM = paint('#b3b9ac', 'copper'), TILE = paint('#4d4a45', 'tile'), WHITE = paint('#cfd3d2', 'copper'), PIPE = paint('#d8c6ba', 0), BLACK = paint('#2a2b2c', 0), SETTS = paint('#8c867c', 'paving');

const E = 0.1, N = 1.3, S = 22.35, X9 = -35.2, EAST = [1, 0], NORTH = [0, -1], M = S - 10.45, AXES = [-8.55, -5.8, -3.05, 3.05, 5.8, 8.55];
const LINE = [[X9, N], [E, N], [E, S]], EAVES = 14.2, KNEE = 16.8, RIDGE = 18, STRING = 5.1, MIDDLE = 9.15;
const wood = { frame: TRIM, bar: SASH, fw: 0.13, out: 0.07, bars: [1, 0], thick: 0.045, lit: 0.42 };

/** A window of four panes, the upper pair low. */
export function cross(f, x, z, n, y, w, h, o) {
  f.window(x, z, ...n, y, w, h, o); const q = onto(x, z, n)(0, 0, -0.16); f.fine.block(q[0], q[2], ...n, w, y + h * 0.68, y + h * 0.68 + 0.09, 0.04, o.bar);
}
/** A low arc over an opening, `half` wide and `rise` high from `y`: a moulding with an underside before a field. */
export function bow(f, x, z, n, half, y, rise, out, t, hex, field) {
  const at = onto(x, z, n), K = 8, P = (i, k, d) => { const u = (i / K) * 2 - 1; return at(u * (half - k), y + (rise - k) * (1 - u * u), d); }, F = [n[0], 0, n[1]];
  for (let i = 0; i < K; i++) { f.quad(hex, P(i, t, out), P(i + 1, t, out), P(i + 1, 0, out), P(i, 0, out), F); f.quad(hex, P(i, 0, 0), P(i + 1, 0, 0), P(i + 1, 0, out), P(i, 0, out), UP); f.quad(hex, P(i, t, 0), P(i + 1, t, 0), P(i + 1, t, out), P(i, t, out), DOWN); f.quad(field, at(((i / K) * 2 - 1) * half, y, 0.05), at((((i + 1) / K) * 2 - 1) * half, y, 0.05), P(i + 1, t, 0.05), P(i, t, 0.05), F); }
}
/** A dormer with a round top, `w` wide, its front `h` high over `y`. */
export function roundDormer(f, x, z, n, y, w, h, deep, lights, hex, o) {
  const at = onto(x, z, n), c = w / 2, side = (s) => [n[1] * s, 0, -n[0] * s], K = 8, rise = w * 0.2, P = (i, d) => { const u = (i / K) * 2 - 1; return at(u * (c + 0.14), y + h + 0.16 + rise * (1 - u * u), d); };
  f.quad(hex, at(-c, y, 0), at(c, y, 0), at(c, y + h, 0), at(-c, y + h, 0), [n[0], 0, n[1]]); for (const s of [-1, 1]) f.quad(hex, at(s * c, y, 0), at(s * c, y + h, 0), at(s * c, y + h, -deep), at(s * c, y, -deep), side(s));
  f.block(x, z, ...n, w + 0.34, y + h, y + h + 0.16, 0.2, hex); for (const s of [-1, 1]) f.quad(hex, at(s * (c + 0.14), y + h, 0), at(s * (c + 0.14), y + h + 0.16, 0), at(s * (c + 0.14), y + h + 0.16, -deep), at(s * (c + 0.14), y + h, -deep), side(s));
  for (let i = 0; i < K; i++) { const u = (i / K) * 2 - 1, v = ((i + 1) / K) * 2 - 1; f.quad(hex, P(i, 0.2), P(i + 1, 0.2), P(i + 1, -deep - 0.5), P(i, -deep - 0.5), UP); f.quad(hex, at(u * (c + 0.14), y + h + 0.14, 0.2), at(v * (c + 0.14), y + h + 0.14, 0.2), P(i + 1, 0.2), P(i, 0.2), [n[0], 0, n[1]]); }
  for (const u of lights) { const q = at(u, 0); f.window(q[0], q[2], ...n, y + 0.22, 0.95, h - 0.42, { ...wood, frame: hex, fw: 0.08, out: 0.04, ...o }); }
}
/** Flat pillar: a pedestal with a garland, a fluted shaft, a capital. */
function pillar(f, x, z, n, y0, y1, d) {
  const g = f.fine, at = onto(x, z, n), P = (u) => { const q = at(u, 0); return [q[0], q[2]]; }, m = y0 + 1.1;
  f.block(x, z, ...n, 0.42, y0, m, d, TRIM); g.block(x, z, ...n, 0.5, y0, y0 + 0.12, d + 0.04, TRIM); f.block(x, z, ...n, 0.5, m, m + 0.1, d + 0.06, TRIM); g.block(x, z, ...n, 0.26, m - 0.34, m - 0.14, d + 0.05, SHADE); g.block(x, z, ...n, 0.12, m - 0.46, m - 0.3, d + 0.04, SHADE);
  f.block(x, z, ...n, 0.38, m + 0.1, y1 - 0.24, d - 0.03, SHADE); for (const u of [-0.15, -0.05, 0.05, 0.15]) g.block(...P(u), ...n, 0.055, m + 0.18, y1 - 0.3, d, TRIM);
  f.block(x, z, ...n, 0.44, y1 - 0.24, y1 - 0.08, d + 0.05, SHADE); f.block(x, z, ...n, 0.56, y1 - 0.08, y1, d + 0.1, TRIM);
}
/** A row of small blind balusters in a sunk field. */
function blind(f, x, z, n, w, y0, y1, d = 0) {
  const at = onto(x, z, n), k = Math.round(w / 0.17); f.quad(HOLE, at(-w / 2, y0, d + 0.012), at(w / 2, y0, d + 0.012), at(w / 2, y1, d + 0.012), at(-w / 2, y1, d + 0.012), [n[0], 0, n[1]]);
  for (let i = 0; i < k; i++) { const q = at(((i + 0.5) / k - 0.5) * w, 0, d); f.fine.block(q[0], q[2], ...n, 0.085, y0, y1, 0.07, TRIM); }
}
/** A herm: a tapering pillar that turns into a bearded man with crossed arms, a capital on his head. */
function herm(p, x, z, n, y, beard) {
  const at = onto(x, z, n), d = 0.2, L = (a, b, r0, r1, hex = TRIM, s = 7) => p.limb(a, b, r0, r1, hex, s);
  L(at(0, y, d - 0.05), at(0, y + 0.1, d - 0.05), 0.2, 0.2); L(at(0, y + 0.1, d - 0.02), at(0, y + 1.05, d), 0.1, 0.17); L(at(0, y + 0.98, d), at(0, y + 1.16, d), 0.2, 0.18, SHADE); p.ball(0.08, SHADE, ...at(0, y + 0.98, d + 0.14));
  L(at(0, y + 1.1, d), at(0, y + 1.62, d), 0.17, 0.21); L(at(-0.22, y + 1.62, d), at(0.22, y + 1.62, d), 0.105, 0.105); for (const s of [-1, 1]) { L(at(s * 0.27, y + 1.62, d), at(s * 0.29, y + 1.36, d + 0.05), 0.085, 0.07); L(at(s * 0.29, y + 1.36, d + 0.05), at(-s * 0.12, y + 1.42 + s * 0.04, d + 0.2), 0.065, 0.05); }
  L(at(0, y + 1.66, d), at(0, y + 1.8, d), 0.075, 0.07); p.ball(0.13, TRIM, ...at(0, y + 1.92, d + 0.02)); p.ball(0.135, SHADE, ...at(0, y + 1.96, d - 0.03)); if (beard) L(at(0, y + 1.88, d + 0.1), at(0, y + 1.68, d + 0.13), 0.075, 0.03, SHADE, 6);
  L(at(0, y + 2.02, d), at(0, y + 2.2, d), 0.12, 0.19, SHADE); p.box(0.44, 0.09, 0.44, TRIM, ...at(0, y + 2.24, d));
}

/** The front on Västra Hamngatan. */
function main(p, f) {
  const n = EAST, g = f.fine, at = (c) => onto(E, c, n);
  // Ground floor: a shop window of three panes on each side of the door, cut joints between them.
  for (const s of [-1, 1]) {
    const c = M + s * 5.55; for (const k of [-1, 0, 1]) f.window(E, c + k * 2.2, ...n, 0.98, 2.08, 3.05, { frame: SASH, bar: SASH, fw: 0.06, out: 0.06, bars: [0, 0], lit: 1, depth: 0.35 });
    f.block(E, c, ...n, 6.9, 0.84, 0.96, 0.14, FOOT); g.block(E, c, ...n, 6.8, 4.1, 4.2, 0.1, TRIM);
    for (const k of [-2.2, 0, 2.2]) g.block(E, c + k, ...n, 1.1, 0.3, 0.62, 0.13, BLACK);
    for (const [a, b] of [[M + s * 9.05, s > 0 ? S : N], [M + s * 1.5, M + s * 2.05]]) for (let y = 0.95; y < 4.5; y += 0.45) f.block(E, (a + b) / 2, ...n, Math.abs(b - a) - 0.02, y, y + 0.41, 0.07, LOW);
  }
  f.door(E, M, ...n, 4, 1.7, { frame: TRIM, fw: 0.1, out: 0.22, glass: LEAF, panes: true, fan: true, bars: [1, 1], depth: 0.6 });
  for (const s of [-1, 1]) { f.block(E, M + s * 1.13, ...n, 0.44, 0.9, 4.25, 0.18, TRIM); for (let i = 0; i < 6; i++) p.disc(0.075, SHADE, ...at(M + s * 1.13)(0, 1.3 + i * 0.5, 0.18), ...n, 0.05); } f.block(E, M, ...n, 2.75, 4.12, 4.5, 0.2, TRIM); for (const u of [-1.05, -0.35, 0.35, 1.05]) p.disc(0.08, SHADE, ...at(M)(u, 4.3, 0.2), ...n, 0.05);
  corbels(f, { a: [E, M - 1.5], b: [E, M + 1.5], n, len: 3 }, STRING - 0.24, TRIM, { pitch: 0.27, w: 0.12, h: 0.22, d: 0.34 });
  // First floor.
  for (const a of AXES) { const c = M + a; cross(f, E, c, n, 5.8, 1.22, 2.15, wood); f.block(E, c, ...n, 1.6, 8.12, 8.24, 0.14, TRIM); }
  const ends = [N, ...AXES.slice(0, 3).map((a) => M + a), M - 1.4], rest = [M + 1.4, ...AXES.slice(3).map((a) => M + a), S];
  for (const r of [ends, rest]) for (let i = 0; i + 1 < r.length; i++) {
    const a = r[i] + (i || r === rest ? (i ? 0.84 : 0.05) : 0.1), b = r[i + 1] - (i + 2 < r.length ? 0.84 : 0.1), w = b - a, c = (a + b) / 2; if (w < 0.3) continue;
    f.block(E, c, ...n, w, 5.7, 8.34, 0.05, TRIM); if (w > 0.7) f.block(E, c, ...n, w - 0.3, 5.9, 7.7, 0.075, ROSE); g.block(E, c, ...n, w + 0.06, 8.26, 8.36, 0.1, TRIM); f.block(E, c, ...n, w + 0.1, STRING, 5.7, 0.09, TRIM);
    for (let k = 0, m = Math.max(2, Math.round(w / 0.24)); k < m; k++) g.block(E, a + (w * (k + 0.5)) / m, ...n, 0.05, 7.98, 8.2, 0.08, SHADE);
  }
  // The band between the floors: grooves and bosses in turns.
  for (let c = N + 0.35, i = 0; c < S - 0.2; c += 0.5, i++) { if (Math.abs(c - M) < 1.4) continue; if (i % 2) p.disc(0.13, SHADE, ...at(c)(0, 8.68, 0), ...n, 0.06); else for (const u of [-0.12, -0.04, 0.04, 0.12]) g.block(E, c + u, ...n, 0.035, 8.52, 8.84, 0.04, SHADE); }
  // Second floor.
  for (const a of AXES) {
    const c = M + a; blind(f, E, c, n, 1.4, 9.3, 9.72); cross(f, E, c, n, 9.96, 1.2, 2.15, { ...wood, fw: 0.15 }); f.block(E, c, ...n, 1.7, 9.76, 9.88, 0.16, TRIM);
    bow(f, E, c, n, 0.92, 12.34, 0.36, 0.24, 0.1, TRIM, SHADE); f.block(E, c, ...n, 1.84, 12.26, 12.36, 0.22, TRIM); p.ball(0.1, SHADE, ...at(c)(0, 12.76, 0.12));
    for (const u of [-1.02, 1.02]) if (c + u > N + 0.3 && c + u < S - 0.3) pillar(f, E, c + u, n, 9.9, 13.02, 0.12);
  }
  // The middle: herms carry a slab with a shell below it; over it an arched window between pillars.
  cross(f, E, M, n, 5.8, 1.4, 2.1, wood); blind(f, E, M, n, 1.3, STRING + 0.1, 5.55, 0.12); for (const s of [-1, 1]) { f.block(E, M + s * 1.2, ...n, 0.6, STRING, 5.7, 0.3, TRIM); herm(p, E, M + s * 1.2, n, 5.72, s > 0); f.block(E, M + s * 1.2, ...n, 0.46, 7.98, 8.4, 0.34, TRIM); for (let i = 0; i < 3; i++) f.block(E, M + s * 1.2, ...n, 0.4, 8.4 + i * 0.16, 8.56 + i * 0.16, 0.36 + i * 0.13, TRIM); }
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2, q = Math.sqrt(1 - a * a * 0.8); p.limb(at(M)(a * 0.68, 8.84, 0.3 * q + 0.06), at(M)(a * 0.2, 8.4, 0.06), 0.075, 0.03, TRIM, 5); }
  f.block(E, M, ...n, 3.05, 8.88, 9.06, 0.66, TRIM); f.block(E, M, ...n, 3.2, 9.06, 9.18, 0.76, TRIM);
  f.block(E, M, ...n, 2.75, 9.18, 9.9, 0.18, ROSE); blind(f, E, M, n, 1.35, 9.32, 9.72, 0.18); f.block(E, M, ...n, 1.7, 9.76, 9.9, 0.3, TRIM);
  f.window(E, M, ...n, 9.96, 1.4, 3, { ...wood, fw: 0.1, arch: true, bars: [2, 0], depth: 0.15 }); arch(f, TRIM, [E, M, ...n], 12.26, 0.8, 0.2, 0.16, 12); for (const y of [10.3, 11.85]) { const q = at(M)(0, 0, -0.11); g.block(q[0], q[2], ...n, 1.4, y, y + 0.08, 0.05, SASH); } g.block(E, M, ...n, 0.26, 12.95, 13.32, 0.3, SHADE); for (const s of [-1, 1]) { pillar(f, E, M + s * 1.12, n, 9.9, 13.3, 0.2); g.block(E, M + s * 0.86, ...n, 0.2, 12.1, 12.26, 0.2, TRIM); }
  f.block(E, M, ...n, 2.75, 13.32, 13.72, 0.22, ROSE); for (let i = 0; i < 7; i++) p.disc(0.07, SHADE, ...at(M)((i - 3) * 0.38, 13.52, 0.22), ...n, 0.04); f.block(E, M, ...n, 3.1, 13.92, 14.08, 0.62, TRIM); f.block(E, M, ...n, 3.3, 14.08, EAVES + 0.12, 0.8, TRIM);
  for (let i = 0; i < 10; i++) g.block(E, M - 1.3 + i * 0.29, ...n, 0.13, 13.78, 13.92, 0.5, TRIM);
}

/** The long front on Drottninggatan, plainer, its foot climbing with the street. */
function side(p, f) {
  const n = NORTH, g = f.fine, k = 11, step = (E - X9) / k, x = (i) => E - step * (i + 0.5), gate = 7;
  for (let i = 0; i < k; i++) {
    const a = x(i), up = i * 0.13;
    if (i === gate) { f.door(a, N, ...n, 4.35, 2.3, { frame: TRIM, fw: 0.16, out: 0.12, glass: LEAF, panes: false, fan: false, arch: 0.4, bars: [3, 1], depth: 0.5 }); f.block(a, N, ...n, 0.34, 4.38, 4.72, 0.2, TRIM); }
    else if (i < 2) f.window(a, N, ...n, 1.05, 2.1, 3, { frame: TRIM, bar: SASH, fw: 0.08, out: 0.05, bars: [1, 0], thick: 0.05, lit: 1, depth: 0.35 });
    else { cross(f, a, N, n, 1.9 + up, 1.2, 1.95, wood); f.block(a, N, ...n, 1.6, 1.74 + up, 1.84 + up, 0.12, TRIM); }
    const w = i === gate ? 2.7 : i < 2 ? 2.36 : 1.5; // cut joints beside the openings
    for (let y = 1.3 + up; y < 4.5; y += 0.45) { const e = (step - w) / 2; for (const s of [-1, 1]) f.block(a + s * (w / 2 + e / 2), N, ...n, e + 0.01, y, Math.min(4.62, y + 0.41), 0.06, LOW); }
    cross(f, a, N, n, 5.8, 1.22, 2.15, wood); for (const s of [-1, 1]) g.block(a + s * 0.86, N, ...n, 0.14, 7.9, 8.24, 0.2, TRIM); f.block(a, N, ...n, 1.95, 8.24, 8.38, 0.3, TRIM); f.block(a, N, ...n, 1.6, 5.62, 5.74, 0.12, TRIM);
    cross(f, a, N, n, 9.96, 1.2, 2.15, { ...wood, fw: 0.15 }); f.block(a, N, ...n, 1.7, 9.76, 9.88, 0.16, TRIM); bow(f, a, N, n, 0.92, 12.34, 0.36, 0.24, 0.1, TRIM, SHADE); f.block(a, N, ...n, 1.84, 12.26, 12.36, 0.22, TRIM);
  }
}

function levgren(p, f, drop) {
  const g = f.fine; wallTo(f, ROSE, [E, N], [E, S], STRING, EAVES, EAST); wallTo(f, LOW, [E, N], [E, S], -drop, STRING, EAST); wallTo(f, ROSE, [X9, N], [E, N], STRING, EAVES, NORTH); wallTo(f, LOW, [X9, N], [E, N], -drop, STRING, NORTH);
  main(p, f); side(p, f);
  // The granite foot, open at the doors; along Drottninggatan it steps up with the street.
  f.block(E, (N + M - 1) / 2, ...EAST, M - 1 - N, -drop, 0.84, 0.1, FOOT); f.block(E, (S + M + 1) / 2, ...EAST, S - M - 1, -drop, 0.84, 0.1, FOOT);
  for (let i = 0; i < 11; i++) if (i !== 7) f.block(E - ((E - X9) * (i + 0.5)) / 11, N, ...NORTH, (E - X9) / 11, -drop, 0.86 + i * 0.13 + (i > 1 ? 0.3 : 0), 0.09, FOOT);
  // Quoins at the two free corners and at number 7.
  for (let i = 0, y = 9.95; y < 12.95; y += 0.42, i++) for (const [x, z, n, s] of [[E, N, EAST, 1], [E, S, EAST, -1], [E, N, NORTH, -1]]) { const w = i % 2 ? 0.34 : 0.48; g.block(n === EAST ? x : x + (s * w) / 2, n === EAST ? z + (s * w) / 2 : z, ...n, w, y, y + 0.38, 0.07, TRIM); }
  belt(f, LINE, STRING - 0.24, STRING - 0.1, 0.18, TRIM); belt(f, LINE, STRING - 0.1, STRING, 0.3, TRIM, PALE); belt(f, LINE, 5.66, 5.74, 0.1, TRIM); belt(f, LINE, 8.4, 8.5, 0.12, TRIM); belt(f, LINE, 8.88, 9.02, 0.2, TRIM); belt(f, LINE, 9.02, MIDDLE, 0.32, TRIM, PALE); belt(f, LINE, 13.02, 13.14, 0.14, TRIM);
  for (const [a, b, n, l] of [[[E, N], [E, S], EAST, S - N], [[X9, N], [E, N], NORTH, E - X9]]) { const e = { a, b, n, len: l }; corbels(g, e, 13.68, TRIM, { pitch: 0.17, w: 0.08, h: 0.1, d: 0.16 }); corbels(f, e, 13.9, TRIM, { pitch: 0.42, w: 0.14, h: 0.14, d: 0.36 }); for (let t = 0.3; t < l; t += 0.52) { const x = a[0] + ((b[0] - a[0]) * t) / l, z = a[1] + ((b[1] - a[1]) * t) / l; if (n === EAST && Math.abs(z - M) < 1.5) continue; p.disc(0.09, SHADE, ...onto(x, z, n)(0, 13.36, 0), ...n, 0.04); } }
  belt(f, LINE, 13.68, 13.76, 0.2, TRIM); belt(f, LINE, 13.9, 14.02, 0.42, TRIM); belt(f, LINE, 14.02, EAVES, 0.55, TRIM, SHEET);
  f.drain({ a: [E, N], b: [E, S], n: EAST, len: S - N }, S - N - 0.12, 0, EAVES - 0.2, { hex: PIPE, out: 0.16 }); f.drain({ a: [X9, N], b: [E, N], n: NORTH, len: E - X9 }, 0.15, 1.2, EAVES - 0.2, { hex: PIPE, out: 0.16 });
  yard(p, f, drop); roofs(p, f);
}

const YX0 = -29.2, YX1 = -13, YZ0 = 13.3, YZ1 = 21.8;
function yard(p, f, drop) {
  const o = { frame: OCHRE, bar: PALE, fw: 0.05, out: 0.02, lit: 0.45, thick: 0.05, bars: [1, 0] };
  for (const [a, b, n, k] of [[[YX0, YZ0], [YX1, YZ0], [0, 1], 5], [[YX1, YZ0], [YX1, YZ1], [-1, 0], 3], [[YX0, YZ0], [YX0, YZ1], [1, 0], 3]]) {
    wallTo(f, OCHRE, a, b, -drop, EAVES, n); belt(f, n[0] ? (n[0] > 0 ? [a, b] : [b, a]) : [b, a], EAVES - 0.3, EAVES, 0.3, PALE);
    for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (n[1] && i === k - 1) continue; if (n[0] < 0 && !i) continue; if (n[1] && i === 1) f.door(x, z, ...n, 4.2, 2.6, { frame: OCHRE, fw: 0.06, out: 0.02, glass: LEAF, fan: false, arch: 0.5, bars: [3, 1], depth: 0.4 }); else cross(f, x, z, n, 2.1, 1.35, 2, o); for (const y of [5.8, 9.95]) cross(f, x, z, n, y, 1.3, 2.1, o); }
  }
  // The round stair in the corner, standing free above the eaves, with a tall window of coloured lights at its top.
  const c = [YX1 - 0.2, YZ0 + 0.2], r = 2.3, K = 8, P = (i, q = r) => { const a = Math.PI - (i / K) * (Math.PI / 2); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; };
  for (let i = 0; i < 4 * K; i++) { const a = P(i), b = P(i + 1), m = ((i + 0.5) / K) * (Math.PI / 2), n = [-Math.cos(m), Math.sin(m)], a2 = P(i, r + 0.25), b2 = P(i + 1, r + 0.25); wallTo(f, OCHRE, a, b, i < K ? -drop : 13.9, 16.2, n); wallTo(f, WHITE, a2, b2, 16.2, 17.6, n); f.quad(PALE, [a[0], 16.2, a[1]], [b[0], 16.2, b[1]], [b2[0], 16.2, b2[1]], [a2[0], 16.2, a2[1]], DOWN); f.tri(WHITE, [c[0], 18, c[1]], [a2[0], 17.6, a2[1]], [b2[0], 17.6, b2[1]], UP); }
  { const n = [-Math.SQRT1_2, Math.SQRT1_2], q = [c[0] + n[0] * r * 0.995, c[1] + n[1] * r * 0.995]; f.window(q[0], q[1], ...n, 12.9, 1.5, 2.9, { ...o, bars: [2, 2], fw: 0.08, out: 0.06, lit: 0.8, depth: 0.05 }); const l = [-Math.cos(0.3), Math.sin(0.3)]; for (const y of [3.9, 7.9]) f.window(c[0] + l[0] * r * 0.995, c[1] + l[1] * r * 0.995, ...l, y, 0.9, 1.9, { ...o, out: 0.06, depth: 0.05 }); }
  // Black pipes on both sides of it, a balcony on the wing to the right.
  f.drain({ a: [YX0, YZ0], b: [YX1, YZ0], n: [0, 1], len: YX1 - YX0 }, YX1 - YX0 - 2.75, 1.4, EAVES - 0.3, { hex: BLACK, out: 0.2 }); f.drain({ a: [YX1, YZ0], b: [YX1, YZ1], n: [-1, 0], len: YZ1 - YZ0 }, 2.75, 1.4, EAVES - 0.3, { hex: BLACK, out: 0.2 });
  f.block(YX1, 17.55, -1, 0, 2.7, 5.5, 5.64, 1, BLACK); for (const y of [6.1, 6.6]) { p.limb([YX1 - 0.97, y, 16.22], [YX1 - 0.97, y, 18.88], 0.02, 0.02, BLACK, 4); for (const z of [16.22, 18.88]) p.limb([YX1, y, z], [YX1 - 0.97, y, z], 0.02, 0.02, BLACK, 4); } for (const z of [16.22, 17.55, 18.88]) p.limb([YX1 - 0.97, 5.6, z], [YX1 - 0.97, 6.6, z], 0.025, 0.025, BLACK, 4);
  f.quad(SETTS, [YX0, 1.4, YZ0], [YX1, 1.4, YZ0], [YX1, 1.4, YZ1], [YX0, 1.4, YZ1], UP);
}

const YARD_LIGHT = { rise: 0, trim: 0.15, frame: PALE, bar: PALE, bars: [2, 0], fw: 0.05 };
function roofs(p, f) {
  const o = 0.55, a = 1.05, mx = -6.45, mz = 7.25, end = S;
  // The pale mansard to both streets, hipped at the corner.
  const c0 = [E + o, EAVES, N - o], c1 = [E - a, KNEE, N + a], top = [mx, RIDGE, mz];
  f.quad(SHEET, c0, [E + o, EAVES, end], [E - a, KNEE, end], c1, [1, 0.5, 0]); f.quad(SHEET, [X9, EAVES, N - o], c0, c1, [X9, KNEE, N + a], [0, 0.5, -1]);
  for (let z = N + 1.4; z < end; z += 0.85) { if (AXES.concat(0).some((q) => Math.abs(z - M - q * 0.88) < (q ? 0.75 : 1.65))) continue; p.limb([E + o - 0.02, EAVES + 0.04, z], [E - a, KNEE, z], 0.02, 0.02, SEAM, 4); } for (let x = X9 + 0.5; x < E - 1.4; x += 0.85) { const t = ((E - x) / ((E - X9) / 11)) % 1; if (Math.abs(t - 0.5) < 0.24) continue; p.limb([x, EAVES + 0.04, N - o + 0.02], [x, KNEE, N + a], 0.02, 0.02, SEAM, 4); }
  belt(f, [[X9, N + a], [E - a, N + a], [E - a, end]], KNEE - 0.06, KNEE + 0.1, 0.16, SHEET);
  // Dark tiles over it to both streets, pale sheet towards the yard.
  f.quad(TILE, [c1[0], KNEE + 0.1, c1[2]], [E - a, KNEE + 0.1, end], [mx, RIDGE, end], top, [0.3, 1, 0]); const turn = -14; f.quad(TILE, [turn, KNEE + 0.1, N + a], [c1[0], KNEE + 0.1, c1[2]], top, [turn, RIDGE, mz], [0, 1, -0.3]); f.quad(WHITE, [X9, KNEE + 0.1, N + a], [turn, KNEE + 0.1, N + a], [turn, RIDGE, mz], [X9, RIDGE, mz], [0, 1, -0.3]);
  // Towards the yard: a steep pale slope with dormers, then the flat one up to the ridge.
  const q = 0.3, b = 0.8, y1 = KNEE; const xw = (X9 + YX0) / 2;
  f.quad(WHITE, [YX0 + q, EAVES, YZ0 + q], [YX1 - q, EAVES, YZ0 + q], [YX1 + b, y1, YZ0 - b], [YX0 - b, y1, YZ0 - b], [0, 0.5, 1]); f.quad(WHITE, [YX1 - q, EAVES, YZ0 + q], [YX1 - q, EAVES, YZ1], [YX1 + b, y1, YZ1], [YX1 + b, y1, YZ0 - b], [-1, 0.5, 0]); f.quad(WHITE, [YX0 + q, EAVES, YZ0 + q], [YX0 + q, EAVES, YZ1], [YX0 - b, y1, YZ1], [YX0 - b, y1, YZ0 - b], [1, 0.5, 0]);
  f.quad(WHITE, [YX0 - b, y1, YZ0 - b], [YX1 + b, y1, YZ0 - b], top, [xw, RIDGE, mz], [0, 1, 0.3]); f.quad(WHITE, [YX1 + b, y1, YZ0 - b], [YX1 + b, y1, YZ1], [mx, RIDGE, YZ1], top, [-0.3, 1, 0]); f.quad(WHITE, [YX1 + b, y1, YZ1], [mx, RIDGE, YZ1], [mx, RIDGE, end], [YX1 + b, y1, end], UP); f.quad(WHITE, [YX0 - b, y1, YZ0 - b], [xw, RIDGE, mz], [xw, RIDGE, YZ1], [YX0 - b, y1, YZ1], [0.3, 1, 0]); f.quad(WHITE, [X9, y1, YZ1], [X9, y1, mz], [xw, RIDGE, mz], [xw, RIDGE, YZ1], [-0.3, 1, 0]); f.tri(WHITE, [X9, RIDGE, mz], [xw, RIDGE, mz], [X9, y1, mz + 0.01], [-0.3, 1, 0.3]);
  // Party walls.
  sheet(f, PLAIN, [[E, 12, end], [YX1, 12, end], [YX1 + b, y1, end], [mx, RIDGE, end], [E - a, KNEE, end], [E + o, EAVES, end], [E, EAVES, end]], [0, 0, 1]); sheet(f, PLAIN, [[X9, 12, N], [X9, 12, YZ1], [X9, y1, YZ1], [X9, y1, mz], [X9, RIDGE, mz], [X9, KNEE, N + a], [X9, EAVES, N - o]], [-1, 0, 0]); sheet(f, PLAIN, [[X9, 3, YZ1], [YX0, 3, YZ1], [YX0, EAVES, YZ1], [YX0 - b, y1, YZ1], [xw, RIDGE, YZ1], [X9, y1, YZ1]], [0, 0, 1]);
  // Dormers: two on each side of a broad one on the main front, one over each window on the other, wide ones to the yard.
  for (const c of [-7.6, -4.2, 4.2, 7.6]) roundDormer(f, E + 0.4, M + c, EAST, 14.3, 1.4, 1.78, 1.6, [0], SHEET); roundDormer(f, E + 0.45, M, EAST, 14.3, 3.05, 1.8, 1.7, [-0.72, 0.72], SHEET);
  for (let i = 0; i < 11; i++) if (i) roundDormer(f, E - ((E - X9) * (i + 0.5)) / 11, N - 0.4, NORTH, 14.3, 1.4, 1.78, 1.6, [0], SHEET);
  for (const x of [-26.2, -21.4]) f.dormer(x, YZ0 + 0.25, 0, 1, 14.4, 2.2, 1.7, 1.7, WHITE, WHITE, YARD_LIGHT); f.dormer(YX1 - 0.25, 18.4, -1, 0, 14.4, 2.2, 1.7, 1.7, WHITE, WHITE, YARD_LIGHT);
  for (const [x, z] of [[-3.4, 14.5], [-3.4, 18.6]]) skylight(f, x, KNEE + 0.1 + ((E - a - x) * (RIDGE - KNEE - 0.1)) / (E - a - mx), z, [-1, 0], (RIDGE - KNEE - 0.1) / (E - a - mx), 0.6, 0.8, BLACK);
  for (const [x, z] of [[-7.6, 19.4], [-9.5, 6.6], [-20.5, 7.6], [-31.6, 9.5]]) f.chimney(x, z, KNEE, 19.2, 0.75, 1.1, WHITE);
}

export default [{ name: 'Västra Hamngatan 5', at: [-232, 256], also: [[-227, 262]], ...LEVGREN, solids: [[[X9, N], [E, N], [E, S], [YX1, S], [YX1, YZ0], [YX0, YZ0], [YX0, YZ1], [X9, YZ1]]], build: levgren }];
