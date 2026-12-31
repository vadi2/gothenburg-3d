// Lilla Torget 3 and 4, two merchants' houses of 1811 by the master builder Michael Bälkow, both protected: number 3 on the corner of Magasinsgatan, yellow over a white ground floor of
// cut joints (1903), and James Dickson's white number 4 with its porch of Corinthian columns (1864 to 1865), each round a yard. After docs/reference/lilla-torget.md: fronts, colours and yards
// from the photographs in the national register, the edge of the roofs and the yards from the city's base map.
// Guesses: the pitch of the roofs, the windows to the yards, the glass over the small yard's exact height, Magasinsgatan's last three openings below.
// Local frame, the same for the whole block: x along the square from the corner of Magasinsgatan to the east, z = 0 the fronts, +z away from the square; y = 0 lies 5 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { dome } from './sveahuset.js';

export const BLOCK = { origin: [-309.3, 207], heading: 17.01, sea: 5, fine: true };

const YELLOW = paint('#dcbf80', 'ochre'), WHITE = paint('#e3e0d6', 'ochre'), TRIM = paint('#ebe8df', 'ochre'), SHADE = paint('#cfcbbf', 'ochre'), YARD = paint('#e4e2db', 'ochre'), FOOT = paint('#8d8a85', 'granite'), BRICK = paint('#a8735a', 'brick');
const GREEN = paint('#26382f', 0), LEAF = paint('#23372f', 'wood'), GREY = paint('#8b8378', 0), BLUE = paint('#6d7f8c', 0), DOOR = paint('#6a7c89', 'wood');
const SHEET = paint('#a3c4b0', 'copper'), DEEP = paint('#7fa591', 'copper'), GLASS = paint('#5c6f78', 'pane'), IRON = paint('#24272a', 0), HOLE = paint('#5a5a56', 0), RED = paint('#7c2430', 0), PIPE = paint('#d6d3c9', 0), SETTS = paint('#8c867c', 'paving');
export const UP = [0, 1, 0], DOWN = [0, -1, 0];

const EAVES = 12.35, RIDGE = 15, MID = 5.2, OVER = 0.45, PARTY = 13.6, EAST = 30.4, BACK = 25.9, PITCH = (RIDGE - EAVES) / (MID + OVER);

/** A moulding on the fronts to the street alone: along the open line `pts`, the street to its left, with mitred corners, an underside, a top in `cap` and closed ends. */
export function belt(f, pts, y0, y1, out, hex, cap = hex) {
  const dirs = pts.slice(1).map((b, i) => { const [x, z] = pts[i], l = Math.hypot(b[0] - x, b[1] - z); return [(b[0] - x) / l, (b[1] - z) / l]; }), norm = dirs.map(([x, z]) => [z, -x]);
  const o = pts.map(([x, z], i) => { const a = norm[Math.max(0, i - 1)], b = norm[Math.min(norm.length - 1, i)], k = out / (1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k]; }), q = (v, y) => [v[0], y, v[1]];
  norm.forEach((n, i) => {
    f.quad(hex, q(o[i], y0), q(o[i + 1], y0), q(o[i + 1], y1), q(o[i], y1), [n[0], 0, n[1]]);
    f.quad(hex, q(pts[i], y0), q(pts[i + 1], y0), q(o[i + 1], y0), q(o[i], y0), DOWN); f.quad(cap, q(pts[i], y1), q(pts[i + 1], y1), q(o[i + 1], y1), q(o[i], y1), UP);
  });
  for (const [i, s] of [[0, -1], [pts.length - 1, 1]]) { const d = dirs[i ? i - 1 : 0]; f.quad(hex, q(pts[i], y0), q(o[i], y0), q(o[i], y1), q(pts[i], y1), [d[0] * s, 0, d[1] * s]); }
}
/** Flat piece of any convex outline, its corners as [x, y, z]. */
export const sheet = (f, hex, pts, dir = UP) => { for (let i = 1; i + 1 < pts.length; i++) f.tri(hex, pts[0], pts[i], pts[i + 1], dir); };

/** Stones spread like a fan over an opening `w` wide from `y` up to `top`; over a bent head they begin at bow(u). */
function fan(f, S, w, y, top, n, hex, bow = () => 0, d = 0.05) {
  const lean = 0.42;
  for (let i = 0; i < n; i++) {
    const k = (v) => (v / n) * 2 - 1, a = k(i + 0.09), b = k(i + 0.91), P = (t, up) => S(t * (w / 2) * (up ? 1 + lean : 1), up ? top : y + bow(t), d), Q = (t, up) => S(t * (w / 2) * (up ? 1 + lean : 1), up ? top : y + bow(t), 0), N = [S(0, 0, 1)[0] - S(0, 0, 0)[0], 0, S(0, 0, 1)[2] - S(0, 0, 0)[2]];
    f.quad(hex, P(a, 0), P(b, 0), P(b, 1), P(a, 1), N);
    f.quad(hex, Q(a, 0), P(a, 0), P(a, 1), Q(a, 1), [S(-1, 0, 0)[0] - S(0, 0, 0)[0], 0.3, S(-1, 0, 0)[2] - S(0, 0, 0)[2]]); f.quad(hex, Q(b, 0), P(b, 0), P(b, 1), Q(b, 1), [S(1, 0, 0)[0] - S(0, 0, 0)[0], 0.3, S(1, 0, 0)[2] - S(0, 0, 0)[2]]);
  }
}
const local = (x, z, n) => { const S = onto(x, z, n); return [S, (u) => { const q = S(u, 0, 0); return [q[0], q[2]]; }]; };
/** Upright wall from `a` to `b` that looks along `n`. */
export const wallTo = (f, hex, a, b, y0, y1, n) => f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
/** Roof light lying on a slope that rises along `d` (a unit vector) by `s` a metre. */
export function skylight(f, x, y, z, d, s, w = 0.8, h = 1.2, frame = DEEP) {
  const q = (u, t, o) => [x - d[1] * u + d[0] * t, y + s * t + o, z + d[0] * u + d[1] * t], up = [-d[0] * s, 1, -d[1] * s];
  f.quad(frame, q(-w / 2, -h / 2, 0.09), q(w / 2, -h / 2, 0.09), q(w / 2, h / 2, 0.09), q(-w / 2, h / 2, 0.09), up); f.quad(GLASS, q(-w / 2 + 0.09, -h / 2 + 0.09, 0.12), q(w / 2 - 0.09, -h / 2 + 0.09, 0.12), q(w / 2 - 0.09, h / 2 - 0.09, 0.12), q(-w / 2 + 0.09, h / 2 - 0.09, 0.12), up);
}

// ---- Number 3 ----

const STRING3 = [4.6, 5.15], CORNER = [[-0.34, BACK], [0, 0], [PARTY, 0]];

/** An opening of the ground floor of number 3 under its bent head: a shop window, a door or the gate. */
function low3(f, x, z, n, kind, stones) {
  const [S] = local(x, z, n), w = kind === 'gate' ? 1.9 : 1.5, top = 3.6, rise = 0.32;
  if (kind) f.door(x, z, ...n, top, w, { frame: SHADE, fw: 0.07, out: 0.03, glass: LEAF, arch: rise, panes: kind === 'door', fan: kind === 'door', planks: false, bars: [1, 1], depth: 0.45 });
  else { f.window(x, z, ...n, 1.2, w, top - 1.2, { frame: SHADE, bar: GREEN, fw: 0.07, out: 0.03, arch: rise, bars: [1, 0], thick: 0.025, lit: 1, depth: 0.35 }); f.block(x, z, ...n, w + 0.3, 1.02, 1.13, 0.12, TRIM); }
  if (stones) fan(f, S, w + 0.16, top - rise + 0.1, STRING3[0] - 0.04, 5, TRIM, (t) => rise * Math.sqrt(1 - t * t * 0.98));
}
function high3(f, x, z, n, rich) {
  const g = f.fine, w = 1.05, o = { frame: rich ? TRIM : YELLOW, bar: GREEN, fw: rich ? 0.2 : 0.04, out: rich ? 0.08 : 0.02, bars: [1, 2], thick: 0.04, depth: 0.16 };
  f.window(x, z, ...n, 5.4, w, 2.1, { ...o, lit: 0.45 }); f.window(x, z, ...n, 8.95, w, 1.8, { ...o, lit: 0.35 });
  if (!rich) { for (const y of [5.2, 8.8]) g.block(x, z, ...n, w + 0.1, y, y + 0.1, 0.07, SHADE); return; }
  f.block(x, z, ...n, w + 0.5, 7.72, 7.9, 0.12, TRIM); f.block(x, z, ...n, w + 0.76, 7.9, 8.04, 0.26, TRIM); // the head piece and drip board over the first floor
  f.block(x, z, ...n, w + 0.56, 8.64, 8.76, 0.16, TRIM);
}
/** Flat pilasters with small volutes left and right of the door, and the piece of the string course that steps out over them. */
function porch3(p, f, x, z, n) {
  const [S, P] = local(x, z, n), g = f.fine;
  for (const s of [-1, 1]) {
    f.block(...P(s * 1.24), ...n, 0.5, -0.4, 0.95, 0.26, FOOT); f.block(...P(s * 1.24), ...n, 0.44, 0.95, 1.15, 0.24, TRIM); f.block(...P(s * 1.24), ...n, 0.34, 1.15, 3.72, 0.17, TRIM);
    f.block(...P(s * 1.24), ...n, 0.5, 3.72, 3.86, 0.24, TRIM); f.block(...P(s * 1.24), ...n, 0.58, 4.02, 4.12, 0.3, TRIM); f.block(...P(s * 1.24), ...n, 0.42, 3.86, 4.02, 0.22, TRIM);
    for (const k of [-1, 1]) p.disc(0.13, SHADE, ...S(s * 1.24 + k * 0.2, 3.93, 0.16), n[0], n[1], 0.1);
    const q = S(s * 1.78, 2.22, 0.14); g.block(...P(s * 1.78), ...n, 0.1, 2.05, 2.45, 0.05, IRON); p.cyl(0.09, 0.07, 0.32, 6, IRON, ...q); // a lamp each side
  }
  f.door(x, z, ...n, 3.72, 1.7, { frame: TRIM, fw: 0.1, out: 0.05, glass: LEAF, panes: true, fan: true, bars: [1, 1], depth: 0.5 });
  f.block(x, z, ...n, 3.1, 4.12, 4.5, 0.2, TRIM); g.block(x, z, ...n, 2.1, 4.2, 4.42, 0.23, SHADE); f.block(x, z, ...n, 3.3, 4.5, 5.2, 0.42, TRIM);
  const y = f.threshold(x + n[0] * 0.9, z + n[1] * 0.9, ...n, 2); // steps of granite
  f.block(x, z, ...n, 2, -1.2, y - 0.03, 0.34, FOOT); f.block(x, z, ...n, 2, -1.2, y - 0.17, 0.68, FOOT);
}
/** Dormer with a round lid of sheet, glazed in front. */
function round3(f, x, z, y) {
  const w = 2.5, h = 1.05, r = 0.72, K = 8, back = 3.4, P = (i, d) => { const a = (Math.PI * i) / K; return [x - Math.cos(a) * (w / 2 + 0.07), y + h + Math.sin(a) * r, z + d]; };
  wallTo(f, DEEP, [x - w / 2, z], [x + w / 2, z], y, y + h, [0, -1]); for (const s of [-1, 1]) wallTo(f, DEEP, [x + (s * w) / 2, z], [x + (s * w) / 2, z + back], y, y + h, [s, 0]);
  for (let i = 0; i < K; i++) { const a = (Math.PI * (i + 0.5)) / K; f.quad(DEEP, P(i, -0.12), P(i + 1, -0.12), P(i + 1, back), P(i, back), [-Math.cos(a), Math.sin(a), 0]); f.tri(DEEP, [x, y + h - 0.02, z], P(i, 0), P(i + 1, 0), [0, 0, -1]); }
  f.window(x, z, 0, -1, y + 0.12, w - 0.3, h - 0.2, { frame: DEEP, bar: GREEN, fw: 0.06, out: 0.05, bars: [4, 1], thick: 0.025, lit: 0.6 });
}

function number3(p, f, drop) {
  const [west, north] = edges([...CORNER, [PARTY, BACK]]), g = f.fine;
  for (const [e, n] of [[west, 10], [north, 5]]) {
    wallTo(f, WHITE, e.a, e.b, -drop, STRING3[1], e.n); wallTo(f, YELLOW, e.a, e.b, STRING3[1], EAVES, e.n);
    const step = e.len / n;
    for (let i = 0; i < n; i++) { // both walls meet in the corner: Magasinsgatan is counted from its far end, the square from the corner
      const t = step * (i + 0.5), [x, z] = at(e, t), bay = e === west ? 10 - i : 0; // bay 1 stands at the corner
      if (e === north && i === 2) porch3(p, f, x, z, e.n); else low3(f, x, z, e.n, bay === 6 ? 'gate' : [2, 9].includes(bay) ? 'door' : null, e === north || bay <= 3);
      high3(f, x, z, e.n, e === north || [1, 5, 6, 10].includes(bay));
      if (e === north && i > 2) dome(f, x, z, e.n, 1.6, 2.95, 0.75, 0.8, RED);
    }
    // Joints cut between the blocks of the ground floor, on Magasinsgatan as far as the third window only; the granite foot, open at the doors.
    const from = e === west ? step * 7 : 0;
    for (let i = e === west ? 7 : 0; i <= n; i++) { const t = step * i, half = i === n || t === from ? 0.24 : 0.42, m = i === n ? t - half : t === from ? t + half : t; for (let y = 1.1; y < 4.4; y += 0.47) g.block(...at(e, m), ...e.n, half * 2, y + 0.02, Math.min(4.56, y + 0.45), 0.04, TRIM); }
    let a = 0; for (const [t, h] of [...(e === west ? [[step * 1.5, 0.9], [step * 4.5, 1.1], [step * 8.5, 0.9]] : [[step * 2.5, 1.48]]), [e.len, 0]]) { if (t - h > a) f.block(...at(e, (a + t - h) / 2), ...e.n, t - h - a, -drop, 0.85, 0.09, FOOT); a = t + h; }
  }
  belt(f, CORNER, STRING3[0], 4.92, 0.08, TRIM); belt(f, CORNER, 4.92, STRING3[1], 0.2, TRIM);
  // Cornice on small teeth, and the gutter.
  belt(f, CORNER, 11.5, 11.62, 0.08, TRIM); for (const e of [west, north]) corbels(g, e, 11.98, TRIM, { pitch: 0.26, w: 0.13, h: 0.14, d: 0.2 }); belt(f, CORNER, 11.62, 11.84, 0.12, TRIM); belt(f, CORNER, 11.98, 12.22, 0.38, TRIM); belt(f, CORNER, 12.22, EAVES, OVER, DEEP);
  for (const [e, t] of [[north, north.len - 0.12], [north, 0.14], [west, 0.2], [west, west.len / 2]]) f.drain(e, t, -0.2, 11.9, { hex: PIPE, out: 0.2 });
  // The roof: one height over the square, a lower ridge along Magasinsgatan, a range at the back; round the yard walls of plaster.
  const o = OVER, wu = 3, wy = EAVES + (wu + o) * PITCH, ye = wy - (6.9 - wu) * PITCH, top = (x, z) => [x, RIDGE - (z - MID) * PITCH, z];
  sheet(f, SHEET, [[-o, EAVES, -o], [PARTY, EAVES, -o], [PARTY, RIDGE, MID], [MID, RIDGE, MID]], [0, 1, -0.5]);
  const hip = 2 * MID - wu, val = hip + 6.9 - wu; // where the slopes meet, all of one pitch
  sheet(f, SHEET, [[-o, EAVES, -o], [MID, RIDGE, MID], [wu, wy, hip], [wu, wy, BACK], [-o - 0.34, EAVES, BACK]], [-0.5, 1, 0]);
  sheet(f, SHEET, [[MID, RIDGE, MID], [PARTY, RIDGE, MID], top(PARTY, 11.6), top(6.9, 11.6), top(6.9, val), [wu, wy, hip]], [0, 1, 0.5]);
  sheet(f, SHEET, [[wu, wy, hip], [6.9, ye, val], [6.9, ye, BACK], [wu, wy, BACK]], [0.5, 1, 0]);
  const ru = 22.4, ry = ye + 3.6 * PITCH, rx = 6.9 - 3.6;
  sheet(f, SHEET, [[6.9, ye, 18.8], [PARTY, ye, 18.8], [PARTY, ry, ru], [rx, ry, ru]], [0, 1, -0.5]); sheet(f, SHEET, [[rx, ry, ru], [PARTY, ry, ru], [PARTY, ye, 26], [6.9, ye, 26]], [0, 1, 0.5]);
  sheet(f, YARD, [[PARTY, 11.1, 10.1], [PARTY, 11.1, 11.6], top(PARTY, 11.6), top(PARTY, 10.1)], [1, 0, 0]);
  sheet(f, YARD, [[PARTY, ye, 18.8], [PARTY, ry, ru], [PARTY, ye, 26]], [1, 0, 0]);
  const low = 4.3; // each wall of the yard ends at the roof it carries
  wallTo(f, YELLOW, [6.8, 11.5], [6.8, 18.9], low, ye + 0.04, [1, 0]); wallTo(f, YELLOW, [12.5, 11.5], [12.5, 18.9], low, 12.11, [-1, 0]); wallTo(f, YELLOW, [6.8, 11.5], [12.5, 11.5], low, top(0, 11.5)[1], [0, 1]); wallTo(f, YELLOW, [6.8, 18.9], [12.5, 18.9], low, ye + 0.04, [0, -1]);
  for (const y of [5.6, 9.1]) { for (const z of [13.4, 17]) f.window(6.8, z, 1, 0, y, 1, 1.7, { frame: GREEN, fw: 0.05, out: 0.03, bars: [1, 2], depth: 0.12 }); for (const x of [8.2, 11]) { f.window(x, 11.5, 0, 1, y, 1, 1.7, { frame: GREEN, fw: 0.05, out: 0.03, bars: [1, 2], depth: 0.12 }); f.window(x, 18.9, 0, -1, y, 1, 1.7, { frame: GREEN, fw: 0.05, out: 0.03, bars: [1, 2], depth: 0.12 }); } }
  for (const [x, k] of [[6.8, -1], [12.5, 1]]) f.quad(GLASS, [x, low + 0.1, 11.5], [x, low + 0.1, 18.9], [9.65, low + 1.1, 18.9], [9.65, low + 1.1, 11.5], [k * 0.3, 1, 0]); // glass over the yard
  for (let z = 11.7; z < 18.9; z += 0.9) for (const x of [6.8, 12.5]) p.limb([x, low + 0.12, z], [9.65, low + 1.14, z], 0.03, 0.03, PIPE, 4);
  round3(f, 4.35, 0.35, 12.6); round3(f, 9.4, 0.35, 12.6);
  f.chimney(6.4, 1.9, 13, 15, 0.7, 0.6, DEEP); f.chimney(7.8, 1.9, 13, 15, 0.7, 0.6, DEEP); f.chimney(5, 14, 12.6, 15.1, 0.8, 1.2, YELLOW); f.chimney(10, 22.4, 13.4, 15.4, 1.1, 0.7, YELLOW);
  p.limb([7.1, 13.4, 1.4], [7.1, 19, 1.4], 0.04, 0.025, WHITE, 6);
  for (const z of [6.5, 10.5, 14.5, 18.5, 22.5]) skylight(f, 1.2, EAVES + (1.2 + o) * PITCH, z, [1, 0], PITCH);
}

// ---- Number 4 ----

const FRONT = [[PARTY, 0], [EAST, 0]], STEP = 2.36, MIDDLE = (PARTY + EAST) / 2, N = [0, -1];

/** One bay of the upper floors of number 4: a panel under each window, flat strips with scrolls beside it, and a shelf on them. */
function high4(f, x) {
  const [, P] = local(x, 0, N), g = f.fine;
  for (const [sill, h, shelf] of [[5.2, 2.1, 7.72], [8.85, 1.75, 10.92]]) {
    f.window(x, 0, ...N, sill, 1.1, h, { frame: GREY, bar: GREY, fw: 0.05, out: 0.04, bars: [1, 2], thick: 0.04, depth: 0.16, lit: 0.45 });
    for (const s of [-1, 1]) { f.block(...P(s * 0.72), ...N, 0.2, sill, shelf - 0.32, 0.07, TRIM); g.block(...P(s * 0.72), ...N, 0.2, shelf - 0.36, shelf, 0.24, SHADE); g.block(...P(s * 0.72), ...N, 0.15, shelf - 0.58, shelf - 0.36, 0.15, TRIM); g.block(...P(s * 0.62), ...N, 0.15, sill - 0.42, sill - 0.13, 0.12, SHADE); }
    f.block(x, 0, ...N, 1.24, shelf - 0.3, shelf, 0.06, TRIM); f.block(x, 0, ...N, 1.8, shelf, shelf + 0.16, 0.32, TRIM); f.block(x, 0, ...N, 1.72, sill - 0.13, sill - 0.02, 0.2, TRIM);
    if (sill < 8) g.block(x, 0, ...N, 1.05, 4.62, sill - 0.2, 0.05, TRIM);
  }
}
/** The porch: columns with leaves on granite feet, a beam, and a balcony behind a rail of pierced cast iron, painted white. */
function porch4(p, f) {
  const x = MIDDLE, [S, P] = local(x, 0, N), out = 0.62;
  f.door(x, 0, ...N, 3.5, 1.5, { frame: TRIM, fw: 0.16, out: 0.08, glass: DOOR, fan: true, panes: false, bars: [1, 1], depth: 0.5 });
  const y = f.threshold(x, -1, ...N, 2);
  f.block(x, 0, ...N, 1.7, -2, y + 0.12, 0.5, FOOT); f.block(x, 0, ...N, 1.7, -2, y - 0.03, 0.85, FOOT);
  for (const s of [-1, 1]) {
    const q = S(s * 1.14, 0, out - 0.2);
    f.block(...P(s * 1.14), ...N, 0.66, -2, 0.55, out + 0.14, FOOT); f.block(...P(s * 1.14), ...N, 0.56, 0.55, 0.72, out + 0.08, TRIM);
    p.cyl(0.24, 0.27, 0.14, 12, TRIM, q[0], 0.79, q[2]); p.cyl(0.175, 0.215, 2.2, 12, TRIM, q[0], 1.96, q[2]); p.cyl(0.3, 0.18, 0.4, 8, SHADE, q[0], 3.26, q[2]); p.cyl(0.34, 0.3, 0.08, 4, TRIM, q[0], 3.5, q[2]);
    // Two rows of leaves that bend outwards, and the curls under the corners.
    for (let k = 0; k < 16; k++) { const c = Math.cos((k * Math.PI) / 8 + Math.PI / 8), d = Math.sin((k * Math.PI) / 8 + Math.PI / 8), y = k % 2 ? 3.06 : 3.18, r = k % 2 ? 0.17 : 0.2; p.limb([q[0] + c * r, y, q[2] + d * r], [q[0] + c * (r + 0.09), y + 0.17, q[2] + d * (r + 0.09)], 0.05, 0.045, k % 2 ? TRIM : WHITE, 5); }
    for (const u of [-1, 1]) for (const v of [-1, 1]) p.limb([q[0] + u * 0.2, 3.42, q[2] + v * 0.27], [q[0] + u * 0.3, 3.42, q[2] + v * 0.2], 0.065, 0.065, TRIM, 8);
    f.block(...P(s * 1.14), ...N, 0.42, 0.72, 3.46, 0.1, TRIM); f.block(...P(s * 1.34), ...N, 0.4, 4.55, 5.35, out + 0.1, TRIM); f.block(...P(s * 1.34), ...N, 0.5, 5.35, 5.46, out + 0.15, TRIM); p.ball(0.12, TRIM, ...S(s * 1.34, 5.52, out - 0.1));
  }
  f.block(x, 0, ...N, 2.9, 3.54, 3.95, out + 0.02, TRIM); f.block(x, 0, ...N, 2.9, 3.95, 4.36, out - 0.04, WHITE); f.block(x, 0, ...N, 3.2, 4.36, 4.55, out + 0.24, TRIM);
  f.block(x, 0, ...N, 2.3, 4.55, 5.3, out - 0.02, TRIM); f.back(x, -out + 0.12, ...N, 2.3, 4.55, 5.3, TRIM);
  for (let i = 0; i < 5; i++) p.disc(0.15, HOLE, ...S((i - 2) * 0.42, 4.95, out - 0.06), ...N, 0.06);
}

function number4(p, f, drop) {
  const g = f.fine, e = { a: FRONT[0], b: FRONT[1], n: N, len: EAST - PARTY };
  wallTo(f, WHITE, ...FRONT, -drop, EAVES, N);
  let a = PARTY;
  for (const [t, h] of [[MIDDLE - 2 * STEP, 0.88], [MIDDLE, 0.86], [MIDDLE + 2 * STEP, 0.88], [EAST, 0]]) { f.block((a + t - h) / 2, 0, ...N, t - h - a, -drop, 0.48, 0.1, FOOT); a = t + h; }
  for (let i = -3; i <= 3; i++) {
    const x = MIDDLE + i * STEP, [S, P] = local(x, 0, N);
    high4(f, x);
    if (!i) { porch4(p, f); continue; }
    f.window(x, 0, ...N, 1.95, 1.02, 1.62, { frame: BLUE, bar: BLUE, fw: 0.05, out: 0.03, bars: [1, 1], depth: 0.2, lit: 0.5 }); f.block(x, 0, ...N, 1.5, 1.78, 1.9, 0.14, TRIM);
    fan(f, S, 1.16, 3.62, 4.16, 5, TRIM); for (let k = 0; k < 5; k++) g.block(...P((k - 2) * 0.28), ...N, 0.09, 3.76, 4.04, 0.07, SHADE);
    if (Math.abs(i) === 2) { // the cellar's gates
      f.window(x, 0, ...N, Math.max(-0.75, p.ground(x, -0.5)), 1.7, 1.45 - Math.max(-0.75, p.ground(x, -0.5)), { frame: TRIM, fw: 0.14, out: 0.06, glass: DOOR, arch: 0.4, bars: [1, 1], depth: 0.25 });
    } else g.block(x, 0, ...N, 0.9, -0.1, 0.32, 0.12, HOLE);
  }
  // Belts of ornament between the windows of the ground floor, joints, string courses.
  for (let i = -3; i <= 4; i++) { const x = MIDDLE + (i - 0.5) * STEP, half = i === -3 || i === 4 ? 0.36 : 0.52, m = i === -3 ? PARTY + half + 0.05 : i === 4 ? EAST - half - 0.05 : x; if (i === 0 || i === 1) continue; for (const y of [2.12, 3.02]) g.block(m, 0, ...N, half * 2, y, y + 0.22, 0.05, SHADE); for (const y of [0.66, 1.1, 1.54, 2.44, 3.34]) g.block(m, 0, ...N, half * 2, y, y + (y === 2.44 ? 0.5 : 0.36), 0.035, TRIM); }
  belt(f, FRONT, 4.2, 4.42, 0.14, TRIM); belt(f, FRONT, 4.42, 4.55, 0.24, TRIM); belt(f, FRONT, 8.02, 8.14, 0.12, TRIM); belt(f, FRONT, 8.14, 8.28, 0.24, TRIM);
  // The frieze of leaves, teeth, and the gutter.
  belt(f, FRONT, 11.14, 11.24, 0.1, TRIM); belt(f, FRONT, 11.24, 11.78, 0.04, SHADE); for (let i = 0; i < 42; i++) { const x = PARTY + (EAST - PARTY) * ((i + 0.5) / 42), y = 11.51 + (i % 2 ? 0.09 : -0.09); p.disc(0.13, TRIM, x, y, 0, ...N, 0.08); g.block(x + 0.2, 0, ...N, 0.2, 11.46, 11.54, 0.075, TRIM); }
  belt(f, FRONT, 11.78, 11.86, 0.12, TRIM); corbels(g, e, 12.02, TRIM, { pitch: 0.24, w: 0.12, h: 0.16, d: 0.22 }); belt(f, FRONT, 12.02, 12.22, 0.4, TRIM); belt(f, FRONT, 12.22, EAVES, OVER, DEEP);
  for (const x of [PARTY + 0.14, EAST - 0.14]) f.drain({ a: [x, 0], b: [x + 1, 0], n: N, len: 1 }, 0, -0.6, 11.9, { hex: PIPE, out: 0.2 });
  // The yard: white walls, two tall windows with round heads on the stairs, wings on both sides, next door's blind wall of brick at the end, setts and a tree.
  const x0 = 16.9, x1 = 22.6, z0 = 10.1, z1 = 25.75, floor = Math.max(...[[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((v) => p.ground(...v))) + 0.04, back = RIDGE - (z0 + 0.1 - MID) * PITCH;
  wallTo(f, YARD, [12.5, z0], [x1, z0], floor - 1, back, [0, 1]); wallTo(f, YARD, [x1, z0], [x1, z1], floor - 1, 12.3, [-1, 0]); wallTo(f, YARD, [x0, z0], [x0, z1], floor - 1, 8.4, [1, 0]);
  sheet(f, SETTS, [[x0, floor, z0], [x1, floor, z0], [x1, floor, z1], [x0, floor, z1]]);
  f.block(19.6, z1 + 0.45, 0, -1, 7.4, floor - 1, 16.4, 0.45, BRICK); f.back(19.6, z1 + 0.45, 0, -1, 7.4, 12, 16.4, BRICK);
  f.window(19.7, z0, 0, 1, floor + 3.2, 2, 3, { frame: TRIM, bar: GREY, fw: 0.05, out: 0.03, arch: 0.6, bars: [3, 3], thick: 0.025, lit: 0.6 }); f.window(19.7, z0, 0, 1, floor + 8.2, 1.4, 2.7, { frame: TRIM, bar: GREY, fw: 0.05, out: 0.03, arch: true, bars: [2, 3], thick: 0.025, lit: 0.6 });
  f.door(19.7, z0, 0, 1, floor + 2.5, 1.4, { frame: GREY, fw: 0.08, glass: DOOR, panes: true, bars: [1, 1] });
  for (const z of [12.2, 15.2, 18.2, 21.2, 24]) for (const [y, h] of [[floor + 1.1, 1.7], [floor + 4.9, 1.8], [floor + 8.6, 1.7]]) { f.window(x1, z, -1, 0, y, 1.1, h, { frame: GREY, fw: 0.06, out: 0.03, bars: [1, 2] }); if (y < 6) f.window(x0, z, 1, 0, y, 1, h * 0.9, { frame: GREY, fw: 0.06, out: 0.03, bars: [1, 2] }); }
  // Roofs, of the same pitch as next door over the square; the east wing leans on the bank, the west one on number 3.
  sheet(f, SHEET, [[PARTY, EAVES, -OVER], [EAST, EAVES, -OVER], [EAST, RIDGE, MID], [PARTY, RIDGE, MID]], [0, 1, -0.5]);
  const v = MID + (RIDGE - 12.3) / PITCH; sheet(f, SHEET, [[PARTY, RIDGE, MID], [x1, RIDGE, MID], [x1, back, z0 + 0.1], [PARTY, back, z0 + 0.1]], [0, 1, 0.5]); sheet(f, SHEET, [[x1, RIDGE, MID], [EAST, RIDGE, MID], [x1, 12.3, v]], [0, 1, 0.5]);
  sheet(f, SHEET, [[x1 - 0.1, 12.3, v], [EAST, RIDGE, MID], [EAST, RIDGE, BACK], [x1 - 0.1, 12.3, BACK]], [-0.4, 1, 0]);
  sheet(f, SHEET, [[12.45, 12.15, z0], [x0 + 0.15, 8.4, z0], [x0 + 0.15, 8.4, BACK], [12.45, 12.15, BACK]], [0.6, 1, 0]);
  for (const x of [16.6, 20.4, 24.6, 28.4]) skylight(f, x, EAVES + (2 + OVER) * PITCH, 2, [0, 1], PITCH);
  for (const [x, z, y] of [[17, 6.4, 16.2], [24.8, 6.6, 16.2], [28.6, 15, 16]]) f.chimney(x, z, 13.4, y, 1.3, 0.7, YARD);
}

export default [
  { name: 'Lilla Torget 3', at: [-300.4, 209], ...BLOCK, build: number3 },
  { name: 'Lilla Torget 4', at: [-284, 205.5], ...BLOCK, trees: [[18.8, 19.5, 0.55]], build: number4 },
];
