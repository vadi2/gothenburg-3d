// Antikhallarna, Västra Hamngatan 6, a bank's palace in the taste of Rome by Axel and Hjalmar Kumlien, 1885 to 1905: banded blocks and round arches with lions'
// heads below, arched windows under small gables on the first floor, a plain third floor, and a corner cut off for the door. After docs/reference/antikhallarna-oterdahlska.md.
// The edge of its roof lies 15.9 m over the street in the city's base map; the roof's parts are read off the air photo of 2025, the floors scaled in one photograph.
// Guesses: Drottninggatan east of its fourth window (here as the rest), the height of the flat top and of the glass over the yard, the walls away from the streets.
// Local frame: x along Drottninggatan to the east, z = 0 its front, -x Västra Hamngatan.
import { paint } from '../../core/landmark-kit.js';
import { arch, at, edges, rect } from './facade.js';
import { onto } from './corner-turrets.js';
import { corbels } from './masonry.js';
import { archivolt } from './sveahuset.js';

const WALL = paint('#e6d9b8', 'ochre'), BAND = paint('#e9ddc0', 'ochre'), TRIM = paint('#eee4cb', 'ochre'), DEEP = paint('#cbbd9b', 'ochre'), PLAIN = paint('#d8ccb0', 'ochre'), FOOT = paint('#8a8782', 'granite');
const SASH = paint('#4a3730', 0), OAK = paint('#3f2d27', 'wood'), PIPE = paint('#49352d', 0), SHEET = paint('#b4bab4', 'copper'), DECK = paint('#a5aaa8', 'roofing'), GREEN = paint('#8db095', 'copper'), GLASS = paint('#5c6f78', 'pane'), IRON = paint('#24272a', 0), LAMP = paint('#98a19c', 'paneLit');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const W = -4.1, N = -22.4, E = 43.7, CUT = 2.2;
const RING = [[W, N], [36.65, -22.6], [36.65, -19.9], [E, -19.9], [E, 0], [W + CUT, 0], [W, -CUT]];
const SPRING = 4.1, STRING = 6.35, FIRST = 7.65, SECOND = 12.45, EAVES = 15.9, TOP = 19.2, OVER = 0.6;
const YARD = [15.6, 30.8, -17.1, -10.3]; // the light well: x0, x1, z0, z1

const arched = { frame: TRIM, bar: SASH, fw: 0.1, out: 0.05, arch: true, bars: [1, 1], thick: 0.035 };

/** One bay of the street fronts round (x, z), looking along n. `door`: 'corner' the shops' own, 'gate' the stairs'. */
function bay(p, f, x, z, n, door, step) {
  const S = onto(x, z, n), P = (u) => { const q = S(u, 0); return [q[0], q[2]]; }, g = f.fine;
  // Ground floor: an arch on two bands, a ring of beads, and a lion's head for a keystone.
  const w = door === 'corner' ? 1.7 : door ? 1.5 : 1.4, r = w / 2, top = SPRING + r;
  if (door) f.door(x, z, ...n, top, w, { ...arched, glass: OAK, panes: true, fan: door === 'corner', depth: 0.45 });
  else f.window(x, z, ...n, 1.3, w, top - 1.3, { ...arched, bars: [0, 1], lit: 1, depth: 0.4 });
  arch(f, TRIM, [x, z, ...n], SPRING, r + 0.1, 0.2, 0.14); arch(f, DEEP, [x, z, ...n], SPRING, r + 0.3, 0.12, 0.2);
  archivolt(g, x, z, n, SPRING, r + 0.42, 0.09, 0.17, 24, TRIM, 0, 0.022);
  f.block(x, z, ...n, 0.42, top + 0.08, top + 0.86, 0.34, TRIM); f.block(x, z, ...n, 0.62, top + 0.86, top + 1, 0.42, TRIM);
  p.ball(0.17, DEEP, ...S(0, top + 0.5, 0.36)); g.block(...P(0), ...n, 0.16, top + 0.36, top + 0.48, 0.56, TRIM);
  if (!door) { f.block(x, z, ...n, w + 0.5, 1.12, 1.3, 0.18, TRIM); }
  // Small round bosses in the band under the cornice.
  for (const u of [-step / 4, step / 4]) p.disc(0.15, DEEP, ...S(u, 6.02, 0), n[0], n[1], 0.03);
  // First floor: balusters in the breast, half columns, arch, and a gable on teeth.
  const h = 10.3 - FIRST, s = FIRST + h - 0.68;
  f.window(x, z, ...n, FIRST, 1.36, h, { ...arched, fw: 0.09, bars: [1, 1], lit: 0.45 });
  for (const u of [-0.98, 0.98]) {
    f.block(...P(u), ...n, 0.44, STRING + 0.35, FIRST - 0.12, 0.16, TRIM); f.block(...P(u), ...n, 0.32, FIRST, 10.72, 0.13, TRIM);
    f.block(...P(u * 0.86), ...n, 0.2, s - 0.16, s, 0.2, DEEP); f.block(...P(u), ...n, 0.4, 10.56, 10.72, 0.2, DEEP);
  }
  f.block(x, z, ...n, 1.5, STRING + 0.35, STRING + 0.42, 0.14, TRIM); f.block(x, z, ...n, 2.5, FIRST - 0.14, FIRST, 0.24, TRIM);
  for (let i = 0; i < 6; i++) g.block(...P((i - 2.5) * 0.25), ...n, 0.12, STRING + 0.42, FIRST - 0.14, 0.12, TRIM);
  arch(f, DEEP, [x, z, ...n], s, 0.77, 0.13, 0.1); g.block(x, z, ...n, 0.24, 10.26, 10.72, 0.24, TRIM);
  f.block(x, z, ...n, 2.5, 10.72, 11, 0.2, TRIM); f.block(x, z, ...n, 2.62, 11.1, 11.22, 0.42, TRIM);
  for (let i = 0; i < 9; i++) g.block(...P((i - 4) * 0.28), ...n, 0.13, 11, 11.1, 0.32, DEEP);
  const A = 1.31, B = 11.22, T = 11.98, d = 0.42;
  f.tri(WALL, S(-A, B, 0.12), S(A, B, 0.12), S(0, T, 0.12), [n[0], 0, n[1]]);
  for (const k of [-1, 1]) {
    f.quad(TRIM, S(k * A, B, d), S(0, T, d), S(0, T - 0.17, d), S(k * (A - 0.3), B, d), [n[0], 0, n[1]]);
    f.quad(TRIM, S(k * (A - 0.3), B, 0.12), S(0, T - 0.17, 0.12), S(0, T - 0.17, d), S(k * (A - 0.3), B, d), DOWN); f.quad(SHEET, S(k * A, B, 0), S(0, T, 0), S(0, T, d), S(k * A, B, d), UP);
  }
  // Second floor: plain windows between flat strips.
  f.window(x, z, ...n, SECOND + 0.3, 1.22, 1.9, { frame: TRIM, bar: SASH, fw: 0.12, out: 0.07, bars: [1, 1], lit: 0.4 });
  for (const u of [-0.98, 0.98]) { f.block(...P(u), ...n, 0.34, SECOND + 0.16, 14.85, 0.1, TRIM); g.block(...P(u), ...n, 0.44, 14.72, 14.85, 0.16, TRIM); }
}

/** Banded blocks on the piers between the arches, every other course a little deeper. */
function bands(f, e, mids, half) {
  const H = 0.44, ends = [0, ...mids, e.len];
  for (let i = 0; i + 1 < ends.length; i++) {
    const a = ends[i] + (i ? half : 0), b = ends[i + 1] - (i + 2 < ends.length ? half : 0);
    if (b - a < 0.15) continue;
    for (let y = 1.32, c = 0; y + H < STRING - 0.55; y += H, c++) {
      const up = y + H / 2 - SPRING; // beside the arch the blocks follow its ring outwards
      if (up > 1.1) { if (!i) f.block(...at(e, e.len / 2), ...e.n, e.len, y + 0.03, y + H - 0.03, 0.05, BAND); continue; }
      const back = up > 0 ? half - Math.sqrt(Math.max(0, half ** 2 - up * up)) : 0, l = i ? a - back : a, r = i + 2 < ends.length ? b + back : b;
      f.block(...at(e, (l + r) / 2), ...e.n, r - l, y + 0.03, y + H - 0.03, c % 2 ? 0.07 : 0.12, BAND);
    }
  }
}

function lamp(p, f, x, z, n) {
  const S = onto(x, z, n);
  p.limb(S(0, 3.95, 0.05), S(0, 4.05, 0.5), 0.025, 0.025, IRON, 5); p.limb(S(0, 3.6, 0.05), S(0, 4.02, 0.4), 0.018, 0.018, IRON, 5);
  const q = S(0, 0, 0.5); p.cyl(0.16, 0.1, 0.42, 6, LAMP, q[0], 4.27, q[2]); p.cyl(0.03, 0.21, 0.16, 6, IRON, q[0], 4.56, q[2]); p.cyl(0.11, 0.11, 0.05, 6, IRON, q[0], 4.05, q[2]);
}

function palace(p, f, drop) {
  const all = edges(RING), [north, side, back, party, south, corner, west] = all, streets = [[south, 16], [corner, 1], [west, 7]];
  for (const e of [north, side, back, party]) f.quad(PLAIN, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], EAVES, e.b[1]], [e.a[0], EAVES, e.a[1]], [e.n[0], 0, e.n[1]]);
  for (const [e, n] of streets) {
    f.quad(WALL, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], EAVES, e.b[1]], [e.a[0], EAVES, e.a[1]], [e.n[0], 0, e.n[1]]);
    const step = e.len / n, mids = Array.from({ length: n }, (_, i) => step * (i + 0.5)), gate = e === west ? n - 1 : -1, door = (i) => (e === corner ? 'corner' : i === gate ? 'gate' : null);
    for (const [i, t] of mids.entries()) bay(p, f, ...at(e, t), e.n, door(i), step);
    bands(f, e, mids, e === corner ? 1.37 : 1.22);
    // The granite foot stops at the doors.
    { let a = -0.1; for (const [t, w] of [...mids.flatMap((t, i) => (door(i) ? [[t, 0.97]] : [])), [e.len + 0.1, 0]]) { if (t - w > a) f.block(...at(e, (a + t - w) / 2), ...e.n, t - w - a, -drop, 0.95, 0.16, FOOT); a = t + w; } }
    corbels(f, e, EAVES - 0.42, DEEP, { pitch: 0.42, w: 0.18, h: 0.2, d: 0.3 });
    for (const t of mids.slice(1)) f.block(...at(e, t - step / 2), ...e.n, 0.18, STRING - 0.2, STRING - 0.02, 0.2, DEEP);
    if (e !== corner) for (let i = 1; i < n; i += 2) lamp(p, f, ...at(e, step * i), e.n);
  }
  // String courses and cornices run round the street fronts alone; next door begins behind the other walls.
  const run = (out) => [[E, out], [W + CUT - out * 0.414, out], [W - out, -CUT + out * 0.414], [W - out, N]], line = run(0);
  const belt = (y0, y1, out, hex, cap = hex) => {
    const o = run(out), q = (v, y) => [v[0], y, v[1]];
    f.quad(hex, q(line[0], y0), q(o[0], y0), q(o[0], y1), q(line[0], y1), [1, 0, 0]); f.quad(hex, q(line[3], y0), q(o[3], y0), q(o[3], y1), q(line[3], y1), [0, 0, -1]); // the ends
    for (let i = 0; i < 3; i++) {
      const n = [south, corner, west][i].n;
      f.quad(hex, q(o[i], y0), q(o[i + 1], y0), q(o[i + 1], y1), q(o[i], y1), [n[0], 0, n[1]]);
      f.quad(hex, q(line[i], y0), q(line[i + 1], y0), q(o[i + 1], y0), q(o[i], y0), DOWN); f.quad(cap, q(line[i], y1), q(line[i + 1], y1), q(o[i + 1], y1), q(o[i], y1), UP);
    }
  };
  belt(5.75, 5.83, 0.1, TRIM); belt(STRING - 0.08, STRING + 0.05, 0.3, TRIM); belt(STRING + 0.05, STRING + 0.18, 0.4, TRIM); belt(12.1, 12.2, 0.14, TRIM); belt(12.2, 12.42, 0.26, TRIM);
  belt(14.85, 14.95, 0.12, TRIM); belt(EAVES - 0.42, EAVES - 0.2, 0.42, TRIM); belt(EAVES - 0.2, EAVES, OVER, TRIM, SHEET);
  for (const [e, t] of [[south, south.len - 0.12], [west, 0.12], [west, west.len - 0.15], [south, 0.15], [south, south.len / 2]]) f.drain(e, t, 0.2, EAVES - 0.4, { hex: PIPE, out: 0.2 });
  roof(p, f);
}

function roof(p, f) {
  const x = 3.8, z = -8.5, o = OVER, P = (a, y, c) => [a, y, c], [X0, X1, Z0, Z1] = YARD;
  // Slopes to the streets, a short one to the north, and the gables over the neighbours.
  f.quad(SHEET, P(W - o, EAVES, N), P(W - o, EAVES, -CUT + 0.25), P(x, TOP, z), P(x, TOP, -19.9), [-1, 2, 0]);
  f.tri(SHEET, P(W - o, EAVES, -CUT + 0.25), P(W + CUT - 0.25, EAVES, o), P(x, TOP, z), [-1, 2, 1]);
  f.quad(SHEET, P(W + CUT - 0.25, EAVES, o), P(E, EAVES, o), P(E, TOP, z), P(x, TOP, z), [0, 2, 1]);
  f.quad(SHEET, P(W - o, EAVES, N), P(36.65, EAVES, -22.6), P(36.65, TOP, -19.9), P(x, TOP, -19.9), [0, 1, -1]);
  f.tri(PLAIN, P(36.65, EAVES, -22.6), P(36.65, EAVES, -19.9), P(36.65, TOP, -19.9), [1, 0, 0]); f.quad(PLAIN, P(36.65, EAVES, -19.9), P(E, EAVES, -19.9), P(E, TOP, -19.9), P(36.65, TOP, -19.9), [0, 0, -1]);
  f.quad(PLAIN, P(E, EAVES, -19.9), P(E, EAVES, 0), P(E, TOP, z), P(E, TOP, -19.9), [1, 0, 0]); f.tri(PLAIN, P(E, EAVES, 0), P(E, EAVES, o), P(E, TOP, z), [1, 0, 0]);
  // The eastern part keeps a strip of old green copper over the eaves.
  { const y = (c) => EAVES + ((o - c) * (TOP - EAVES)) / (o - z) + 0.06; f.quad(GREEN, P(14.5, y(o - 0.05), o - 0.05), P(E - 0.05, y(o - 0.05), o - 0.05), P(E - 0.05, y(-2), -2), P(14.5, y(-2), -2), [0, 2, 1]); }
  // Flat top round the light well, its walls, and the glass over the banking hall inside it.
  for (const [a, b, c, d] of [[x, E, -19.9, Z0], [x, E, Z1, z], [x, X0, Z0, Z1], [X1, E, Z0, Z1]]) f.quad(DECK, P(a, TOP, c), P(b, TOP, c), P(b, TOP, d), P(a, TOP, d), UP);
  const well = rect(X0, X1, Z0, Z1); f.walls(well, 14.6, TOP, PLAIN, true); f.band(well, TOP - 0.02, TOP + 0.35, 0.25, SHEET); f.walls(well, TOP, TOP + 0.35, SHEET, true);
  f.hip(X0, X1, Z0, Z1, 15, 17.1, GLASS, { over: 0 });
  for (let i = 1; i < 14; i++) { const a = X0 + ((X1 - X0) * i) / 14, m = (Z0 + Z1) / 2, k = Math.min(1, Math.min(a - X0, X1 - a) / 3.4); for (const c of [Z0, Z1]) p.limb([a, 15.04, c], [a, 15.04 + 2.1 * k, c + (m - c) * k], 0.035, 0.035, IRON, 4); }
  // The large window to the north, roof lights, chimneys and a hatch.
  { const s = (TOP - EAVES) / (22.6 - 19.9); for (const [a, k] of [[12.5, -1], [18.3, 1]]) f.quad(SHEET, P(a, EAVES + 0.35 * s - 0.15, -22.25), P(a, EAVES + 0.35 * s + 0.12, -22.25), P(a, TOP + 0.02, -20), P(a, TOP - 0.25, -20), [k, 0, 0]); f.quad(SHEET, P(12.5, EAVES + 0.35 * s - 0.15, -22.25), P(18.3, EAVES + 0.35 * s - 0.15, -22.25), P(18.3, EAVES + 0.35 * s + 0.12, -22.25), P(12.5, EAVES + 0.35 * s + 0.12, -22.25), [0, 0, -1]); f.quad(GLASS, P(12.5, EAVES + 0.35 * s + 0.12, -22.25), P(18.3, EAVES + 0.35 * s + 0.12, -22.25), P(18.3, TOP + 0.02, -20), P(12.5, TOP + 0.02, -20), [0, 1, -1]); for (let i = 0; i <= 8; i++) { const a = 12.5 + i * 0.725; p.limb([a, EAVES + 0.35 * s + 0.15, -22.25], [a, TOP + 0.05, -20], 0.04, 0.04, SHEET, 4); } }
  const light = (a, y, c, n) => { const u = [n[1], 0, -n[0]], d = [n[0] * 0.55, -0.55 * ((TOP - EAVES) / 8.4), n[1] * 0.55], q = (s, t, h) => [a + u[0] * s * 0.4 + d[0] * t, y + d[1] * t + h, c + u[2] * s * 0.4 + d[2] * t]; const up = [n[0] * 0.4, 1, n[1] * 0.4]; f.quad(IRON, q(-1.2, 1.15, 0.1), q(1.2, 1.15, 0.1), q(1.2, -1.15, 0.1), q(-1.2, -1.15, 0.1), up); f.quad(GLASS, q(-1, 1, 0.13), q(1, 1, 0.13), q(1, -1, 0.13), q(-1, -1, 0.13), up); };
  for (const c of [-16.6, -12.9, -10.2, -7]) light(-0.9, EAVES + (3.8 * (TOP - EAVES)) / 8.5, c, [-1, 0]);
  for (let i = 0; i < 7; i++) light(17 + i * 3.4, EAVES + (5.1 * (TOP - EAVES)) / 9.1, -4.5, [0, 1]);
  for (const a of [10.6, 13.2]) light(a, EAVES + (5.1 * (TOP - EAVES)) / 9.1, -4.5, [0, 1]);
  f.chimney(7.2, -6.6, 17.6, 20.3, 1.7, 1.1, PLAIN); f.chimney(39.4, -12, TOP - 0.1, 20.7, 0.9, 1.8, PLAIN); f.chimney(33, -18.6, TOP - 0.1, 20.4, 1.2, 0.8, PLAIN); p.box(2.4, 1.5, 2, SHEET, 35.6, TOP + 0.75, -15.5);
}

export default [{ name: 'Antikhallarna', at: [-180, 218], origin: [-193.6, 231.9], heading: 16.49, door: [-3.3, -0.8], solids: [[[W, -3.4], [W, -CUT], [W + CUT, 0], [0, 0]]], fine: true, build: palace }];
