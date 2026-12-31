// Wernerska villan, Parkgatan 25: the Italian palace that Adrian Peterson drew for Carl Wijk and Emma Röhss, built 1885 to 1889. Pale cut plaster below, golden brick from Frankfurt above, a middle with three
// arched windows between polished columns of red granite, and reliefs and four caryatids by Edvard Brambeck. Two low wings, a small yard behind a gate on Storgatan.
// After docs/reference/three-city-houses.md: photographs of all four sides, the edges and heights of the roofs from the city's base map, the chimneys and the shape of the roof from the air photo of 2025.
// Guesses: how steep the roof is, the walls of the yard, the west side of the western wing, the wall over that wing.
// Local frame: x along Parkgatan to the east, z to Storgatan in the south. y = 0 lies 5.8 m over the sea, the pavement on Parkgatan. The base map has the house 1 m nearer to Parkgatan than the outline of our map.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { onto } from './corner-turrets.js';
import { DOWN, UP, belt, skylight, wallTo } from './lilla-torget.js';

const LOW = paint('#c9c3b4', 'ochre'), CUT = paint('#d0cabb', 'ochre'), WHITE = paint('#d9d4c9', 'ochre'), DIM = paint('#b5ae9e', 'ochre'), JOINT = paint('#9d9687', 0), GROUND = paint('#a5a096', 0), BRICK = paint('#d19c66', 'brick'), RED = paint('#8a5a50', 'granite'), FOOT = paint('#968e86', 'granite');
const SASH = paint('#6a2f2c', 0), OAK = paint('#4b2f24', 'wood'), GATE = paint('#74342a', 'wood'), DARK = paint('#2f2f30', 0), SHEET = paint('#a4aaaa', 'roofing'), CURB = paint('#878d8d', 'roofing'), COPPER = paint('#7f9b8c', 'copper'), STACK = paint('#c09a58', 'brick'), PIPE = paint('#cbc5b7', 0), SETTS = paint('#8f8a80', 'paving'), PANE = paint('#59676d', 'paneLit');

const W = -8, W1 = -7.05, E = 19.35, E1 = 19.55, E2 = 18.65, N = -19.15, N1 = -19.7, S = 9.45, A0 = 0.3, A1 = 12.4, C = 6.35, Y0 = 4.35, Y1 = 7.45, YZ = 2.1, WS = -6.5;
const FLOOR = 6.5, ARCHITRAVE = 11.2, EAVES = 14.05, TOP = 2.4, SLOPE = 0.3, BOW = { z: -12.75, r: 2.55, x: E + 1.35 - 2.55, half: 1.08 };
/** The main walls, the street always to the left. */
const RING = [[Y0, YZ], [Y0, S], [WS, S], [WS, 3.9], [W, 3.9], [W, -12.7], [W1, -12.7], [W1, N], [A0, N], [A0, N1], [A1, N1], [A1, N], [E, N], [E, -7.4], [E1, -7.4], [E1, -0.8], [E2, -0.8], [E2, S], [Y1, S], [Y1, YZ], [Y0, YZ]];

/** A wall from `a` to `b`, the street to its left: u along it, d out of it. */
export function face(f, a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [t[1], -t[0]], N3 = [n[0], 0, n[1]];
  const P = (u, d = 0) => [a[0] + t[0] * u + n[0] * d, a[1] + t[1] * u + n[1] * d], at = (u, y, d = 0) => { const q = P(u, d); return [q[0], y, q[1]]; };
  return { a, b, n, len, P, at, N3, bl: (u, w, y0, y1, d, hex) => f.block(...P(u), ...n, w, y0, y1, d, hex), fi: (u, w, y0, y1, d, hex) => f.fine.block(...P(u), ...n, w, y0, y1, d, hex), out: (u, w, y0, y1, d, d1, hex) => { f.block(...P(u, d), ...n, w, y0, y1, d1 - d, hex); f.back(...P(u, d), ...n, w, y0, y1, hex); },
    // Only the front of a thin strip, for what stands out by a finger or two.
    line: (u, w, y0, y1, d, hex) => f.fine.quad(hex, at(u - w / 2, y0, d), at(u + w / 2, y0, d), at(u + w / 2, y1, d), at(u - w / 2, y1, d), N3) };
}
/** The parts of 0..len that `holes` ([middle, half width]) leave. */
export const between = (len, holes) => { const l = [...holes].sort((a, b) => a[0] - b[0]), r = []; let u = 0; for (const [m, h] of l) { if (m - h > u + 0.05) r.push([u, m - h]); u = Math.max(u, m + h); } if (len > u + 0.05) r.push([u, len]); return r; };

/** A pier of long and short cut stones, over the corner at u = 0 or at the end with `corner` -1 or 1. */
function quoins(w, u, y0, y1, corner = 0, o = {}) {
  const { long = 1.05, short = 0.75, d = 0.1, h = 0.44 } = o, k = Math.max(1, Math.round((y1 - y0) / h)), s = (y1 - y0) / k;
  for (let i = 0; i < k; i++) { const v = i % 2 ? short : long; w.fi(corner ? u - (corner * v) / 2 : u, v, y0 + i * s + 0.025, y0 + (i + 1) * s - 0.025, d, CUT); }
}
/** A window of three lights under a low arch in the cut wall, with stones round it. */
function lowWindow(f, w, u, o = {}) {
  const y = o.y ?? 2.65, wide = o.w ?? 1.3, h = o.h ?? 2.3, c = wide / 2;
  f.window(...w.P(u), ...w.n, y, wide, h, { frame: WHITE, bar: SASH, fw: 0.09, out: 0.04, bars: [1, 0], arch: 0.24, thick: 0.05, lit: 0.4, depth: 0.28 }); w.fi(u, wide - 0.1, y + h * 0.7, y + h * 0.7 + 0.1, -0.18, SASH);
  w.bl(u, wide + 0.5, y - 0.22, y - 0.06, 0.16, WHITE);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const v = i % 2 ? 0.24 : 0.42; w.fi(u + s * (c + 0.1 + v / 2), v, y + i * 0.44 + 0.02, y + (i + 1) * 0.44 - 0.02, 0.08, CUT); }
  for (let i = -2; i <= 2; i++) { const t = (i * (c + 0.2)) / 2, b = y + h + 0.1 - 0.05 * i * i; const q = (x, v) => w.at(x, v, 0.09), l = (c + 0.2) / 4 - 0.02, k = 1 + 0.3; f.quad(CUT, q(u + t - l, b), q(u + t + l, b), q(u + t * k + l * k, b + 0.5), q(u + t * k - l * k, b + 0.5), w.N3); }
  if (o.cellar !== false) { f.window(...w.P(u, 0.08), ...w.n, 0.5, 1.05, 0.75, { frame: CUT, fw: 0.1, out: 0.03, bars: [0, 0], arch: 0.18, glass: DARK, door: false, depth: 0.1 }); }
}
/** Two flat pillars side by side over a cut foot, with capitals. */
function pair(f, w, u, us = [-0.31, 0.31]) {
  w.bl(u, Math.abs(us[0] - us[us.length - 1]) + 0.62, FLOOR, ARCHITRAVE, 0.05, WHITE);
  for (const k of us) {
    w.bl(u + k, 0.46, FLOOR, 7.95, 0.17, CUT); for (const y of [6.95, 7.4]) w.fi(u + k, 0.47, y, y + 0.03, 0.175, JOINT);
    w.bl(u + k, 0.4, 7.95, 10.8, 0.14, WHITE); w.fi(u + k, 0.5, 7.92, 8.06, 0.2, WHITE); w.fi(u + k, 0.44, 10.8, 10.95, 0.17, DIM); w.bl(u + k, 0.52, 10.95, ARCHITRAVE, 0.21, WHITE); for (const s of [-1, 1]) w.fi(u + k + s * 0.2, 0.13, 10.9, 11.08, 0.24, WHITE);
  }
}
/** A frieze panel; with `folk` a row of small figures in low relief. */
function panel(f, w, u, wide, folk) {
  const y0 = 11.78, y1 = 12.62; for (const [y, h] of [[y0 - 0.08, 0.08], [y1, 0.08]]) w.fi(u, wide + 0.16, y, y + h, 0.06, WHITE); for (const s of [-1, 1]) w.fi(u + s * (wide / 2 + 0.04), 0.08, y0, y1, 0.06, WHITE);
  if (!folk) return;
  // Pale folk before a darker ground: standing, stooping, a child, a jar between them.
  const q = (a, y, d) => w.at(u + a, y0 + y, d); f.fine.quad(GROUND, q(-wide / 2, 0, 0.02), q(wide / 2, 0, 0.02), q(wide / 2, y1 - y0, 0.02), q(-wide / 2, y1 - y0, 0.02), w.N3);
  for (let i = 0, k = Math.round(wide / 0.34); i < k; i++) {
    const t = (i * 7919) % 5, x = -wide / 2 + (wide * (i + 0.5 + ((i * 13) % 3 - 1) * 0.12)) / k, h = [0.56, 0.34, 0.6, 0.5, 0.58][t], lean = [0, 0.03, -0.05, 0.09, 0.03][t], z = 0.05, foot = t === 2 ? 0.05 : 0.1;
    f.fine.quad(WHITE, q(x - foot, 0.02, z), q(x + foot, 0.02, z), q(x + lean + 0.055, h * 0.62, z), q(x + lean - 0.055, h * 0.62, z), w.N3); f.fine.quad(WHITE, q(x + lean - 0.055, h * 0.62, z), q(x + lean + 0.055, h * 0.62, z), q(x + lean + 0.085, h, z), q(x + lean - 0.085, h, z), w.N3);
    f.fine.quad(WHITE, q(x + lean * 1.4 - 0.05, h + 0.07, z), q(x + lean * 1.4, h + 0.01, z), q(x + lean * 1.4 + 0.05, h + 0.07, z), q(x + lean * 1.4, h + 0.14, z), w.N3);
    if (t !== 1) f.fine.quad(WHITE, q(x + lean + 0.06, h - 0.02, z), q(x + 0.2, h - 0.16 + t * 0.05, z), q(x + 0.2, h - 0.11 + t * 0.05, z), q(x + lean + 0.06, h - 0.09, z), w.N3); else w.fi(u + x + 0.17, 0.12, y0 + 0.02, y0 + 0.2, 0.05, WHITE);
  }
}
/** A window on the upper floor with pillars, brackets and a flat hood over blind balusters, or a gable on small columns. */
function highWindow(p, f, w, u, gable = false) {
  f.window(...w.P(u), ...w.n, 7.55, 1.3, 2.3, { frame: WHITE, bar: SASH, fw: 0.14, out: 0.06, bars: [1, 0], thick: 0.05, lit: 0.45, depth: 0.26 }); w.fi(u, 1.2, 9.2, 9.3, -0.16, SASH);
  for (const s of [-1, 1]) {
    if (gable) { p.cyl(0.11, 0.13, 1.95, 8, WHITE, ...w.at(u + s * 0.98, 8.55, 0.2)); w.bl(u + s * 0.98, 0.34, 7.3, 7.58, 0.36, WHITE); w.bl(u + s * 0.98, 0.32, 9.52, 9.72, 0.34, WHITE); }
    else { w.bl(u + s * 0.93, 0.24, 7.45, 9.72, 0.12, WHITE); w.fi(u + s * 0.93, 0.18, 9.3, 9.9, 0.28, WHITE); w.fi(u + s * 0.93, 0.18, 9.05, 9.3, 0.18, DIM); }
  }
  w.bl(u, 2.3, 9.72, 10, gable ? 0.3 : 0.12, WHITE); w.bl(u, 2.6, 10, 10.14, 0.42, WHITE);
  if (gable) { const q = (x, y, d) => w.at(u + x, y, d); f.tri(WHITE, q(-1.3, 10.14, 0.3), q(1.3, 10.14, 0.3), q(0, 10.75, 0.3), w.N3); for (const s of [-1, 1]) { f.quad(WHITE, q(s * 1.34, 10.14, 0.44), q(0, 10.8, 0.44), q(0, 10.93, 0.44), q(s * 1.34, 10.27, 0.44), w.N3); f.quad(CURB, q(s * 1.34, 10.27, 0.44), q(0, 10.93, 0.44), q(0, 10.93, 0), q(s * 1.34, 10.27, 0), UP); f.quad(WHITE, q(s * 1.34, 10.14, 0.44), q(0, 10.8, 0.44), q(0, 10.8, 0.3), q(s * 1.34, 10.14, 0.3), DOWN); } }
  else { w.bl(u, 2.1, 6.78, 6.92, 0.14, WHITE); w.bl(u, 2.1, 7.34, 7.46, 0.2, WHITE); for (const s of [-1, 1]) w.bl(u + s * 0.93, 0.24, 6.92, 7.34, 0.14, WHITE); for (let i = 0; i < 7; i++) w.fi(u - 0.66 + i * 0.22, 0.11, 6.92, 7.34, 0.12, WHITE); }
}
/** Scroll-shaped bracket: a deep top on a shallow foot. */
function bracket(w, u, y0, y1, wide, d) { const h = y1 - y0; w.bl(u, wide, y0 + h * 0.62, y1, d, WHITE); w.bl(u, wide, y0 + h * 0.3, y0 + h * 0.62, d * 0.66, WHITE); w.bl(u, wide * 0.86, y0, y0 + h * 0.3, d * 0.36, WHITE); w.fi(u, wide * 0.5, y0 + h * 0.36, y1 - 0.06, d * 1 + 0.03, DIM); }
/** Balcony of `wide` by `d` on two brackets. */
function balcony(f, w, u, wide, d, feet = 0.32) {
  w.bl(u, wide, 6.6, 6.84, d, WHITE); w.fi(u, wide + 0.12, 6.74, 6.86, d + 0.06, WHITE); f.quad(WHITE, w.at(u - wide / 2, 6.6), w.at(u + wide / 2, 6.6), w.at(u + wide / 2, 6.6, d), w.at(u - wide / 2, 6.6, d), DOWN);
  const h = wide / 2 - 0.16; f.fine.balustrade(w.P(u - h, d - 0.17), w.P(u + h, d - 0.17), 6.86, WHITE, 0.76, 0.26); for (const s of [-1, 1]) f.fine.balustrade(w.P(u + s * h, 0.1), w.P(u + s * h, d - 0.3), 6.86, WHITE, 0.76, 0.26);
  if (feet) for (const s of [-1, 1]) bracket(w, u + s * (wide / 2 - feet * 1.6), 5.75, 6.6, feet, d * 0.86);
}

/** What every wall of the main house has: cut plaster, brick or plaster over it, bands, frieze; `low` and `pairs` say what stands where. */
function dress(f, w, drop, { low = [], brick = BRICK, ends = [1, 1], plinth = true, foot = 0 } = {}) {
  wallTo(f, LOW, w.a, w.b, foot || -drop, FLOOR, w.n); wallTo(f, brick, w.a, w.b, FLOOR, ARCHITRAVE, w.n); wallTo(f, WHITE, w.a, w.b, ARCHITRAVE, EAVES, w.n);
  if (!plinth) return;
  const L = w.len; for (const [a, b] of between(L, low.filter((v) => v < 0).map((v) => [-v, 1.45]))) { f.block(...w.P((a + b) / 2), ...w.n, b - a, 0.4, 1.78, 0.08, CUT); w.bl((a + b) / 2, b - a, 1.78, 1.95, 0.17, WHITE); w.bl((a + b) / 2, b - a, -drop, 0.4, 0.14, FOOT); }
  for (const [a, b] of between(L, low.map((v) => [Math.abs(v), v < 0 ? 1.45 : 0.7]))) w.line((a + b) / 2, b - a, 0.95, 0.98, 0.1, JOINT);
  const holes = low.map((v) => [Math.abs(v), v < 0 ? 1.4 : 1.2]); for (let y = 2.35; y < 5.9; y += 0.44) for (const [a, b] of between(L, y > 5.3 ? [] : holes)) w.line((a + b) / 2, b - a, y, y + 0.025, 0.022, JOINT);
  if (ends[0]) quoins(w, 0, 1.95, 5.95, -1); if (ends[1]) quoins(w, L, 1.95, 5.95, 1);
}

/** The front on Parkgatan. */
function front(p, f, drop) {
  const m = face(f, [A0, N1], [A1, N1]), c = C - A0, g = f.fine;
  for (const [a, b, s] of [[[W1, N], [A0, N], 1], [[A1, N], [E, N], -1]]) {
    const w = face(f, a, b), u = Math.abs(C - s * 8.7 - a[0]), v = s > 0 ? 0.6 : w.len - 0.6;
    dress(f, w, drop, { low: [u], ends: [s > 0, s < 0] }); lowWindow(f, w, u); highWindow(p, f, w, u, true); balcony(f, w, u, 3.2, 1.05); pair(f, w, v);
    const k = s > 0 ? [1.35, w.len - 0.1] : [0.1, w.len - 1.35]; panel(f, w, (k[0] + k[1]) / 2, k[1] - k[0] - 0.5, true); w.fi((k[0] + k[1]) / 2, k[1] - k[0], 6.92, 7.04, 0.06, WHITE);
  }
  for (const s of [-1, 1]) wallTo(f, LOW, m.P(s < 0 ? 0 : m.len), m.P(s < 0 ? 0 : m.len, -0.6), -drop, EAVES, [s, 0]);
  dress(f, m, drop, { low: [c - 3.6, -c, c + 3.6], brick: WHITE });
  for (const s of [-1, 1]) { lowWindow(f, m, c + s * 3.6, { w: 1.42 }); balcony(f, m, c + s * 3.4, 2.6, 0.85, 0.26); quoins(m, c + s * 5.6, 6.6, 7.6, 0, { long: 0.5, short: 0.5, d: 0.16 }); m.bl(c + s * 5.62, 0.42, 7.6, 10.85, 0.13, WHITE); m.bl(c + s * 5.62, 0.54, 10.9, ARCHITRAVE, 0.2, WHITE); }
  balcony(f, m, c, 3.9, 1.35, 0);
  // The door: a deep porch between cut piers, an arch with bosses, two great brackets.
  f.door(...m.P(c), ...m.n, 4.55, 1.75, { frame: WHITE, fw: 0.22, out: 0.12, arch: true, glass: OAK, panes: true, fan: true, bars: [1, 1], lit: 0.7, depth: 0.75 });
  arch(f, WHITE, [...m.P(c), ...m.n], 3.68, 1.09, 0.22, 0.24, 12); for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; p.disc(0.06, DIM, ...m.at(c + Math.cos(a) * 1.2, 3.68 + Math.sin(a) * 1.2, 0.25), ...m.n, 0.03); }
  for (const s of [-1, 1]) { quoins(m, c + s * 1.62, 0.4, 3.5, 0, { long: 0.74, short: 0.62, d: 0.42 }); m.bl(c + s * 1.62, 0.6, -drop, 3.5, 0.36, CUT); m.bl(c + s * 1.62, 0.84, 3.5, 3.72, 0.5, WHITE); m.bl(c + s * 1.62, 0.66, 3.72, 5, 0.36, WHITE); p.disc(0.17, DIM, ...m.at(c + s * 1.62, 4.35, 0.36), ...m.n, 0.03); bracket(m, c + s * 1.62, 4.9, 6.6, 0.5, 1.15); }
  m.bl(c, 1.9, 5.25, 5.9, 0.1, WHITE); m.fi(c, 1.5, 5.4, 5.75, 0.14, DIM);
  // Upstairs: three arches between columns of granite.
  for (const k of [-3.55, 0, 3.55]) {
    const u = c + k, P = m.P(u); f.window(...P, ...m.n, 7.0, 1.3, 2.62, { frame: WHITE, bar: SASH, fw: 0.12, out: 0.08, bars: [1, 0], thick: 0.05, lit: 0.55, depth: 0.28 }); m.fi(u, 1.2, 8.95, 9.05, -0.18, SASH);
    for (const s of [-1, 1]) { m.bl(u + s * 0.98, 0.3, 6.9, 9.5, 0.12, WHITE); m.bl(u + s * 0.98, 0.42, 9.5, 9.72, 0.2, WHITE); } m.bl(u, 1.7, 9.74, 9.86, 0.13, WHITE);
    arch(f, WHITE, [...P, ...m.n], 9.86, 0.78, 0.26, 0.16, 12); for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5) * Math.PI, r = i === 2 ? 0.24 : 0.5; p.disc(0.13, DIM, ...m.at(u + Math.cos(a) * r, 9.93 + Math.sin(a) * r, 0), ...m.n, 0.04); } m.fi(u, 0.24, 10.6, 11.12, 0.26, WHITE);
    for (const s of [-1, 1]) for (const [a, y] of [[0.86, 10.86], [1.05, 10.62]]) p.disc(0.1, DIM, ...m.at(u + s * a, y, 0), ...m.n, 0.03); panel(f, m, u, 2.35, true);
  }
  for (const k of [-5.12, -2.16, -1.52, 1.52, 2.16, 5.12]) {
    const u = c + k, q = (y) => m.at(u, y, 0.3); m.bl(u, 0.52, 6.6, 7.6, 0.54, WHITE); p.cyl(0.2, 0.23, 0.14, 10, WHITE, ...q(7.67)); p.cyl(0.17, 0.185, 3, 10, RED, ...q(9.24)); p.cyl(0.2, 0.2, 0.1, 10, WHITE, ...q(8.62)); p.cyl(0.25, 0.17, 0.22, 10, WHITE, ...q(10.85)); m.bl(u, 0.52, 10.96, ARCHITRAVE, 0.55, WHITE); for (const s of [-1, 1]) m.fi(u + s * 0.21, 0.12, 10.86, 11.02, 0.55, WHITE);
  }
  m.bl(c, m.len, ARCHITRAVE, 11.5, 0.5, WHITE); f.quad(WHITE, m.at(0, ARCHITRAVE), m.at(m.len, ARCHITRAVE), m.at(m.len, ARCHITRAVE, 0.5), m.at(0, ARCHITRAVE, 0.5), DOWN); for (const k of [-5.12, -1.84, 1.84, 5.12]) for (const s of k * k > 9 ? [0] : [-0.3, 0.3]) m.bl(c + k + s, 0.34, 11.5, 12.95, 0.1, WHITE);
  // The crown: balusters, and a tablet under a round gable.
  const T = EAVES, r = 2.27, y = 15.75, base = -0.15; for (const s of [-1, 1]) { f.fine.balustrade(m.P(c + s * 2.4, base), m.P(c + s * 5.7, base), T, WHITE, 0.95, 0.3); m.out(c + s * 5.75, 0.62, T, T + 1.06, base - 0.32, base + 0.3, WHITE); m.out(c + s * 1.95, 0.5, T, y, base - 0.4, base + 0.42, WHITE); g.block(...m.P(c + s * 1.95, base + 0.42), ...m.n, 0.3, T + 0.5, T + 1.3, 0.1, DIM); f.block(...m.P(c + s * 1.95, base), ...m.n, 0.34, T + 1.3, y, 0.62, WHITE); for (const e of [-1, 1]) { const q = (d, v) => m.at(c + s * 1.95 + e * 0.25, v, d), l = Math.sign(e); f.quad(WHITE, q(base - 0.4, T), q(base + 0.42, T), q(base + 0.42, y), q(base - 0.4, y), [l, 0, 0]); } }
  m.out(c, 3.5, T, y, base - 0.4, base + 0.25, WHITE); m.out(c, 4.7, y, y + 0.16, base - 0.5, base + 0.72, WHITE); m.fi(c, 2.9, T + 0.35, T + 1.05, 0.14, DIM); for (let i = 0; i < 9; i++) p.disc(0.07, DIM, ...m.at(c - 1.36 + i * 0.34, T + 1.32, base + 0.25), ...m.n, 0.04);
  for (let i = 0; i < 7; i++) p.disc(0.13 + (i % 2) * 0.05, WHITE, ...m.at(c - 1.02 + i * 0.34, T + 0.7, 0.14), ...m.n, 0.05);
  const yc = y + 0.16 + 1.2 - r, a0 = Math.asin((r - 1.2) / r), K = 14, q = (k, a, d) => m.at(c + Math.cos(a) * k, yc + Math.sin(a) * k, d);
  for (let i = 0; i < K; i++) {
    const a = a0 + ((Math.PI - 2 * a0) * i) / K, b = a0 + ((Math.PI - 2 * a0) * (i + 1)) / K, mid = [Math.cos((a + b) / 2) * m.n[1] * -1, Math.sin((a + b) / 2), 0], O = m.at(c, y + 0.16, base + 0.2), B = m.at(c, y + 0.16, base - 0.5);
    f.quad(CURB, q(r, a, base + 0.62), q(r, b, base + 0.62), q(r, b, base - 0.5), q(r, a, base - 0.5), [mid[0], mid[1], 0]); f.quad(WHITE, q(r - 0.24, a, base + 0.62), q(r - 0.24, b, base + 0.62), q(r, b, base + 0.62), q(r, a, base + 0.62), m.N3);
    f.quad(WHITE, q(r - 0.24, a, base + 0.62), q(r - 0.24, b, base + 0.62), q(r - 0.24, b, base + 0.2), q(r - 0.24, a, base + 0.2), [-mid[0], -mid[1], 0]); f.tri(WHITE, O, q(r - 0.2, a, base + 0.2), q(r - 0.2, b, base + 0.2), m.N3); f.tri(WHITE, B, q(r, a, base - 0.5), q(r, b, base - 0.5), [0, 0, -m.n[1]]);
  }
  for (let i = -3; i <= 3; i++) p.disc(0.2 - Math.abs(i) * 0.025, DIM, ...m.at(c + i * 0.42, y + 0.5 - Math.abs(i) * 0.04, base + 0.2), ...m.n, 0.05); p.disc(0.17, DIM, ...m.at(c, y + 0.86, base + 0.2), ...m.n, 0.05);
}

/** A woman of plaster who carries the roof of the bow; (x, z) her place, `a` where she looks. */
function caryatid(p, x, z, a, side) {
  const o = [Math.cos(a), Math.sin(a)], t = [-o[1], o[0]], q = (u, y, d) => [x + t[0] * u + o[0] * d, y, z + t[1] * u + o[1] * d], L = (A, B, r0, r1, s = 8, hex = WHITE) => p.limb(A, B, r0, r1, hex, s);
  p.cyl(0.27, 0.29, 0.24, 8, WHITE, ...q(0, 7.42, 0)); L(q(0, 7.52, 0), q(side * 0.03, 8.3, 0.02), 0.22, 0.19); L(q(side * 0.03, 8.3, 0.02), q(0, 8.72, 0), 0.2, 0.14); L(q(0, 8.72, 0), q(0, 9.12, 0.01), 0.14, 0.19); L(q(0, 9.12, 0.01), q(0, 9.24, 0), 0.19, 0.08);
  for (const s of [-1, 1]) L(q(s * 0.1, 7.56, 0.16), q(s * 0.06 + side * 0.04, 8.45, 0.16), 0.035, 0.02, 5, DIM);
  L(q(side * 0.22, 9.12, 0), q(side * 0.25, 8.76, 0.08), 0.06, 0.05, 6); L(q(side * 0.25, 8.76, 0.08), q(-side * 0.02, 8.86, 0.21), 0.05, 0.04, 6); L(q(-side * 0.22, 9.12, 0), q(-side * 0.24, 8.6, 0.05), 0.06, 0.045, 6); L(q(-side * 0.24, 8.6, 0.05), q(-side * 0.14, 8.3, 0.18), 0.045, 0.04, 6);
  L(q(0, 9.2, 0), q(0, 9.36, 0), 0.06, 0.06, 6); p.ball(0.125, WHITE, ...q(0, 9.45, 0.02)); p.ball(0.12, DIM, ...q(0, 9.5, -0.04)); p.cyl(0.24, 0.13, 0.28, 8, WHITE, ...q(0, 9.74, 0)); p.cyl(0.28, 0.28, 0.1, 8, WHITE, ...q(0, 9.93, 0));
}
/** The half-round bow on Teatergatan: an open porch on columns below, windows between caryatids above. */
function bow(p, f, drop) {
  const { x, z, r, half } = BOW, K = 12, A = (i) => -half + (2 * half * i) / K, P = (a, q) => [x + Math.cos(a) * q, z + Math.sin(a) * q], end = (q) => Math.acos(Math.min(1, (E - x) / q));
  const skin = (q, y0, y1, hex, h = f) => { const e = end(q); for (let i = 0; i < K; i++) { const a = -e + (2 * e * i) / K, b = -e + (2 * e * (i + 1)) / K, u = P(a, q), v = P(b, q), m = (a + b) / 2; h.quad(hex, [u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], [Math.cos(m), 0, Math.sin(m)]); } };
  const lid = (q, y, hex, up, rise = 0) => { const e = end(q); for (let i = 0; i < K; i++) { const u = P(-e + (2 * e * i) / K, q), v = P(-e + (2 * e * (i + 1)) / K, q); f.tri(hex, [E - 0.05, y + rise, z], [u[0], y, u[1]], [v[0], y, v[1]], up ? UP : DOWN); } };
  skin(r - 0.05, -drop, 0.4, FOOT); skin(r - 0.1, 0.4, 1.8, CUT); skin(r + 0.06, 1.8, 1.98, WHITE); lid(r + 0.06, 1.98, SETTS, true); lid(r + 0.06, 1.8, WHITE, false);
  const rail = (y, h, q) => { skin(q, y, y + 0.1, WHITE); skin(q, y + h - 0.12, y + h, WHITE); skin(q - 0.2, y + h - 0.12, y + h, WHITE); lid(q, y + h, WHITE, true); lid(q, y + h - 0.12, WHITE, false); for (let i = 0; i < 22; i++) { const a = -half + (2 * half * (i + 0.5)) / 22, s = P(a, q - 0.12); f.block(...s, Math.cos(a), Math.sin(a), 0.12, y + 0.1, y + h - 0.12, 0.1, WHITE); f.back(...s, Math.cos(a), Math.sin(a), 0.12, y + 0.1, y + h - 0.12, WHITE); } };
  // The lid of the rail would close the porch: down here only its two edges.
  const open = (y, h, q) => { skin(q, y, y + 0.1, WHITE); skin(q, y + h - 0.12, y + h, WHITE); for (let i = 0; i < 26; i++) { const a = -half + (2 * half * (i + 0.5)) / 26, s = P(a, q - 0.14); f.block(...s, Math.cos(a), Math.sin(a), 0.12, y + 0.1, y + h, 0.12, WHITE); f.back(...s, Math.cos(a), Math.sin(a), 0.12, y + 0.1, y + h, WHITE); } for (let i = 0; i < K; i++) { const a = A(i), b = A(i + 1), k = (g, t) => { const s = P(g, t); return [s[0], y + h, s[1]]; }; f.quad(WHITE, k(a, q), k(b, q), k(b, q - 0.24), k(a, q - 0.24), UP); const l = (g, v) => { const s = P(g, q - 0.24); return [s[0], v, s[1]]; }; f.quad(WHITE, l(a, y + h - 0.12), l(b, y + h - 0.12), l(b, y + h), l(a, y + h), [-Math.cos(a), 0, -Math.sin(a)]); } };
  open(1.98, 0.72, r - 0.02);
  for (const a of [-1, -0.4, 0.4, 1]) { const s = P(a, r - 0.28); p.cyl(0.25, 0.25, 0.72, 8, WHITE, s[0], 2.34, s[1]); p.cyl(0.17, 0.2, 2.95, 10, WHITE, s[0], 4.2, s[1]); for (const y of [3, 3.55, 4.1, 4.65]) p.cyl(0.22, 0.22, 0.24, 10, CUT, s[0], y, s[1]); p.cyl(0.26, 0.18, 0.24, 10, WHITE, s[0], 5.78, s[1]); p.cyl(0.28, 0.28, 0.1, 8, WHITE, s[0], 5.94, s[1]); }
  skin(r, 5.98, 6.3, WHITE); lid(r, 5.98, WHITE, false); skin(r + 0.3, 6.3, 6.5, WHITE); lid(r + 0.3, 6.3, WHITE, false); skin(r + 0.38, 6.5, 6.62, WHITE); lid(r + 0.38, 6.5, WHITE, false); lid(r + 0.38, 6.62, CURB, true); rail(6.62, 0.72, r + 0.1);
  // The room: three windows in flat walls between the figures.
  const q = r - 0.32, cut = [-1.02, -0.36, 0.36, 1.02], pts = cut.map((a) => P(a, q)); pts[0][0] = Math.max(pts[0][0], E); pts[3][0] = Math.max(pts[3][0], E);
  for (let i = 0; i < 3; i++) { const w = face(f, pts[i], pts[i + 1]), wide = i === 1 ? 1.24 : 0.9; wallTo(f, WHITE, w.a, w.b, 7.3, 10.1, w.n); f.window(...w.P(w.len / 2), ...w.n, 7.42, wide, 2.32, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.03, bars: i === 1 ? [1, 0] : [0, 0], thick: 0.05, lit: 0.6, depth: 0.12 }); w.fi(w.len / 2, wide, 9.05, 9.15, -0.05, SASH); }
  cut.forEach((a, i) => caryatid(p, ...P(a, r - 0.14), a, i % 2 ? 1 : -1));
  skin(r + 0.02, 9.98, 10.3, WHITE); lid(r + 0.02, 9.98, WHITE, false); skin(r + 0.1, 10.3, 10.42, WHITE); lid(r + 0.1, 10.3, WHITE, false); lid(r + 0.1, 10.42, WHITE, true); skin(r + 0.04, 10.42, 11, WHITE); skin(r + 0.16, 11, 11.14, DIM); lid(r + 0.16, 11, WHITE, false); skin(r + 0.42, 11.14, 11.3, WHITE); lid(r + 0.42, 11.14, WHITE, false); skin(r + 0.5, 11.3, 11.42, WHITE); lid(r + 0.5, 11.3, WHITE, false); lid(r + 0.5, 11.42, COPPER, true, 0.16);
  for (let i = 0, k = 40; i < k; i++) { const a = -half * 0.96 + (1.92 * half * (i + 0.5)) / k, s = P(a, r + 0.1); f.fine.block(...s, Math.cos(a), Math.sin(a), 0.07, 11, 11.12, 0.12, WHITE); }
}

/** The side on Teatergatan. */
function east(p, f, drop) {
  const a = face(f, [E, N], [E, -7.4]), u = BOW.z - N, b = face(f, [E1, -7.4], [E1, -0.8]), c = face(f, [E2, -0.8], [E2, S]);
  dress(f, a, drop, { low: [u - 4.1, -u], ends: [1, 0] }); lowWindow(f, a, u - 4.1); f.window(...a.P(u), ...a.n, 2.1, 1.35, 2.75, { frame: WHITE, bar: SASH, fw: 0.1, out: 0.04, bars: [1, 0], arch: 0.2, thick: 0.06, lit: 0.6, depth: 0.25 }); for (const s of [-1, 1]) quoins(a, u + s * 2.65, 1.95, 5.95, 0, { long: 0.6, short: 0.4, d: 0.08 });
  pair(f, a, 0.6); a.bl(a.len - 0.35, 0.5, FLOOR, ARCHITRAVE, 0.12, WHITE); a.fi(u, a.len - 1.6, 6.92, 7.04, 0.06, WHITE); for (const [m, w] of [[2.9, 2.6], [u, 2.2], [9.9, 2.4]]) panel(f, a, m, w);
  for (const s of [-1, 1]) {
    // A round medal over a garland.
    const m = u + s * 3.9; p.disc(0.72, WHITE, ...a.at(m, 9.15, 0), ...a.n, 0.05); p.disc(0.56, DIM, ...a.at(m, 9.15, 0), ...a.n, 0.09); p.disc(0.47, WHITE, ...a.at(m, 9.15, 0), ...a.n, 0.13); p.disc(0.36, DIM, ...a.at(m, 9.15, 0), ...a.n, 0.16);
    a.bl(m, 1.5, 8.86, 9, 0.12, WHITE); for (const k of [-1, 1]) { a.bl(m + k * 0.62, 0.2, 7.95, 8.86, 0.12, WHITE); a.fi(m + k * 0.62, 0.34, 7.95, 8.12, 0.15, WHITE); } for (let i = -3; i <= 3; i++) p.disc(0.11, WHITE, ...a.at(m + i * 0.15, 8.12 + i * i * 0.035, 0), ...a.n, 0.1 + (i % 2 ? 0.02 : 0)); p.disc(0.15, WHITE, ...a.at(m, 9.98, 0), ...a.n, 0.08); p.disc(0.09, WHITE, ...a.at(m, 10.14, 0), ...a.n, 0.09);
  }
  dress(f, b, drop, { low: [2.3, 4], ends: [1, 0] }); wallTo(f, LOW, [E, -7.4], [E1, -7.4], -drop, EAVES, [0, -1]); lowWindow(f, b, 2.3, { w: 1 }); lowWindow(f, b, 4, { w: 1 }); pair(f, b, 0.6); pair(f, b, b.len - 0.6); highWindow(p, f, b, 3.2, true); b.bl(3.2, 2.5, 6.6, 6.84, 0.45, WHITE); for (let i = 0; i < 9; i++) b.fi(3.2 - 0.96 + i * 0.24, 0.12, 6.84, 7.2, 0.3, WHITE); b.bl(3.2, 2.4, 7.2, 7.32, 0.42, WHITE); panel(f, b, 3.2, 2.6);
  dress(f, c, drop, { plinth: false }); wallTo(f, WHITE, [E1, -0.8], [E2, -0.8], 4, EAVES, [0, 1]); for (const v of [3, 6.2]) highWindow(p, f, c, v); pair(f, c, c.len - 0.6); c.fi(4.4, 7.6, 11.72, 11.8, 0.06, WHITE); panel(f, c, 2.4, 3); panel(f, c, 6.4, 3);
  for (const [w, t] of [[a, a.len - 0.12], [c, 0.2]]) f.drain(w, t, w === c ? 6.7 : 0.1, EAVES - 0.3, { hex: PIPE, out: 0.14 });
}

/** The side on Chalmersgatan, from Storgatan to the corner. */
function west(p, f, drop) {
  const a = face(f, [W, -0.2], [W, -12.7]), up = face(f, [W, 3.9], [W, -0.2]), c = face(f, [W1, -12.7], [W1, N]), d = face(f, [WS, S], [WS, 3.9]), v = [1.3, 4.4, 7.8, 10.2];
  dress(f, a, drop, { low: v, ends: [0, 1] }); for (const u of v) { lowWindow(f, a, u); highWindow(p, f, a, u); } pair(f, a, a.len - 0.6); for (const u of [2.2, 5.5, 8.8]) panel(f, a, u, 2.5);
  dress(f, up, drop, { plinth: false, foot: 4 }); highWindow(p, f, up, 2); panel(f, up, 2, 2.6);
  wallTo(f, LOW, [W, -12.7], [W1, -12.7], -drop, EAVES, [0, -1]); wallTo(f, WHITE, [WS, 3.9], [W, 3.9], 4, EAVES, [0, 1]);
  dress(f, d, drop, { plinth: false }); pair(f, d, 0.6); highWindow(p, f, d, 3.2); panel(f, d, 3.2, 3);
  const u = 3.3; dress(f, c, drop, { low: [u], ends: [0, 1] }); lowWindow(f, c, u); pair(f, c, c.len - 0.6); panel(f, c, 2.5, 3.6);
  // The square bow on two brackets.
  const D = 1.15, w = 2.9, o = face(f, c.P(u - w / 2 + 0.12, D - 0.2), c.P(u + w / 2 - 0.12, D - 0.2)); balcony(f, c, u, w + 0.25, D + 0.12, 0.42);
  wallTo(f, WHITE, o.a, o.b, 6.86, 10.9, o.n); f.window(...o.P(o.len / 2), ...o.n, 7.5, 1.35, 2.5, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.03, bars: [1, 0], thick: 0.05, lit: 0.6, depth: 0.12 }); o.fi(o.len / 2, 1.3, 9.2, 9.3, -0.05, SASH);
  for (const s of [-1, 1]) {
    const e = s < 0 ? face(f, c.P(u - w / 2 + 0.12), o.a) : face(f, o.b, c.P(u + w / 2 - 0.12)); wallTo(f, WHITE, e.a, e.b, 6.86, 10.9, e.n); f.window(...e.P(e.len / 2 - s * 0.08), ...e.n, 7.5, 0.5, 2.5, { frame: WHITE, bar: SASH, fw: 0.06, out: 0.03, bars: [0, 0], lit: 0.6, depth: 0.1 });
    for (const k of [0.92, 1.24]) { p.cyl(0.1, 0.12, 2.6, 8, WHITE, ...o.at(o.len / 2 + s * k, 9.1, 0.12)); o.bl(o.len / 2 + s * k, 0.28, 7.5, 7.8, 0.26, WHITE); o.bl(o.len / 2 + s * k, 0.28, 10.36, 10.5, 0.26, WHITE); }
  }
  c.bl(u, w - 0.05, 10.5, 10.95, D - 0.02, WHITE); c.fi(u, w + 0.1, 10.95, 11.05, D + 0.08, DIM); c.bl(u, w + 0.45, 11.05, 11.28, D + 0.28, WHITE); f.quad(WHITE, c.at(u - w / 2 - 0.22, 11.05), c.at(u + w / 2 + 0.22, 11.05), c.at(u + w / 2 + 0.22, 11.05, D + 0.28), c.at(u - w / 2 - 0.22, 11.05, D + 0.28), DOWN); f.quad(COPPER, c.at(u - w / 2 - 0.22, 11.45), c.at(u + w / 2 + 0.22, 11.45), c.at(u + w / 2 + 0.22, 11.29, D + 0.28), c.at(u - w / 2 - 0.22, 11.29, D + 0.28), UP);
  f.drain(c, 0.12, 0.1, EAVES - 0.3, { hex: PIPE, out: 0.14 });
}

/** The two halves on Storgatan, and the yard between them. */
function south(p, f, drop) {
  for (const [a, b, xs] of [[[E2, S], [Y1, S], [16, 13.25, 10.5]], [[Y0, S], [WS, S], [1.2, -1.55, -4.3]]]) {
    const w = face(f, a, b), us = xs.map((x) => a[0] - x); dress(f, w, drop, { low: us }); pair(f, w, 0.6); pair(f, w, w.len - 0.6);
    for (const u of us) { lowWindow(f, w, u, { w: 1.15, h: 2.2, cellar: false }); highWindow(p, f, w, u); f.window(...w.P(u), ...w.n, 11.95, 1.05, 0.55, { frame: WHITE, bar: SASH, fw: 0.1, out: 0.05, bars: [1, 0], thick: 0.04, lit: 0.3, depth: 0.15 }); }
    for (const k of between(w.len, [...us.map((u) => [u, 0.85]), [0, 1.4], [w.len, 1.4]])) panel(f, w, (k[0] + k[1]) / 2, k[1] - k[0] - 0.3);
    f.drain(w, a[0] > Y1 ? w.len - 1.5 : 1.5, 0.4, EAVES - 0.3, { hex: PIPE, out: 0.14 });
  }
  const g = face(f, [Y1, S - 0.12], [Y0, S - 0.12]), c = g.len / 2; wallTo(f, LOW, g.a, g.b, -drop, FLOOR, g.n); wallTo(f, LOW, [Y0, S - 0.55], [Y1, S - 0.55], -drop, FLOOR, [0, -1]); f.quad(WHITE, g.at(0, FLOOR), g.at(g.len, FLOOR), g.at(g.len, FLOOR, -0.45), g.at(0, FLOOR, -0.45), UP);
  f.door(...g.P(c), ...g.n, 3.75, 2.3, { frame: CUT, bar: GATE, fw: 0.1, out: 0.04, glass: GATE, bars: [1, 1], depth: 0.3 }); for (let i = -3; i <= 3; i++) { const t = i * 0.36; f.quad(CUT, g.at(c + t - 0.16, 3.88, 0.09), g.at(c + t + 0.16, 3.88, 0.09), g.at(c + t * 1.35 + 0.2, 4.55, 0.09), g.at(c + t * 1.35 - 0.2, 4.55, 0.09), g.N3); } f.fine.balustrade(g.P(0.2, -0.2), g.P(g.len - 0.2, -0.2), FLOOR + 0.05, WHITE, 0.72, 0.26);
  // The yard: smooth below, brick and windows above.
  const I = [face(f, [Y0, YZ], [Y0, S - 0.55]), face(f, [Y1, YZ], [Y0, YZ]), face(f, [Y1, S - 0.55], [Y1, YZ])]; for (const w of I) dress(f, w, drop, { plinth: false }); for (const [x, n] of [[Y0, 1], [Y1, -1]]) { wallTo(f, BRICK, [x, S - 0.55], [x, S], FLOOR, ARCHITRAVE, [n, 0]); wallTo(f, WHITE, [x, S - 0.55], [x, S], ARCHITRAVE, EAVES, [n, 0]); wallTo(f, LOW, [x, S - 0.12], [x, S], -drop, FLOOR, [n, 0]); }
  for (const u of [0.85, 2.25]) for (const [y, h] of [[2.3, 2], [7.4, 2], [11.95, 0.55]]) f.window(...I[1].P(u), ...I[1].n, y, 0.95, h, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.04, bars: [1, 0], lit: 0.4, depth: 0.15 });
  for (const w of [I[0], I[2]]) for (const u of [2, 4.6]) for (const y of [2.3, 7.4]) f.window(...w.P(u), ...w.n, y, 0.95, 2, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.04, bars: [1, 0], lit: 0.4, depth: 0.15 });
  f.quad(SETTS, [Y0, 0.62, YZ], [Y1, 0.62, YZ], [Y1, 0.62, S - 0.5], [Y0, 0.62, S - 0.5], UP);
}

/** The low wings: a stable to the east, a loggia that looks north into the garden. */
function wings(p, f, drop) {
  const wing = (w, top, piers, plain) => { wallTo(f, LOW, w.a, w.b, -drop, top, w.n); w.bl(w.len / 2, w.len, 0.7, 1.78, 0.08, CUT); w.bl(w.len / 2, w.len, 1.78, 1.95, 0.17, WHITE); w.bl(w.len / 2, w.len, -drop, 0.7, 0.14, FOOT); if (piers[0]) quoins(w, 0, 1.95, top - 0.55, -1, { long: 0.95, short: 0.8 }); if (piers[1]) quoins(w, w.len, 1.95, top - 0.55, 1, { long: 0.95, short: 0.8 }); if (plain) for (let y = 2.35; y < top - 0.6; y += 0.44) for (const [a, b] of between(w.len, y < 5.3 ? plain.map((u) => [u, 1.15]) : [])) w.line((a + b) / 2, b - a, y, y + 0.025, 0.022, JOINT); };
  const cap = (line, top, rail) => { belt(f, line, top - 0.55, top - 0.4, 0.08, DIM); belt(f, line, top - 0.4, top - 0.12, 0.2, WHITE); belt(f, line, top - 0.12, top, 0.4, WHITE, CURB); for (let i = 0; i + 1 < rail.length; i++) f.fine.balustrade(rail[i], rail[i + 1], top, WHITE, 0.65, 0.26); };
  const x1 = 26.85, z0 = -1.7, z1 = 9.2, top = 5.95, n = face(f, [E1, z0], [x1, z0]), e = face(f, [x1, z0], [x1, z1]), s = face(f, [x1, z1], [E2, z1]);
  wing(n, top, [0, 1]); wing(e, top, [1, 1]); wing(s, top, [1, 0], [2.65, 5.55]); for (const u of [2.65, 5.55]) lowWindow(f, s, u, { w: 1.15, h: 2.2, cellar: false });
  for (const [w, u0, u1, k] of [[n, 0.35, n.len - 1.05, 3], [e, 1.05, e.len - 1.05, 5]]) for (let i = 0, pitch = (u1 - u0) / k; i <= k; i++) {
    const u = u0 + i * pitch; w.bl(u, 0.3, 1.95, 5.15, 0.13, WHITE); w.fi(u, 0.4, 4.98, 5.15, 0.2, WHITE); if (i === k) break;
    const m = u + pitch / 2, q = w.P(m); p.disc(0.42, WHITE, q[0], 4.55, q[1], ...w.n, 0.05); p.disc(0.31, DIM, q[0], 4.55, q[1], ...w.n, 0.08); p.disc(0.27, PANE, q[0], 4.55, q[1], ...w.n, 0.1);
    w.bl(m, 0.95, 2.2, 3.75, 0.04, WHITE); w.fi(m, 1.05, 3.7, 3.82, 0.12, WHITE); f.window(...q, ...w.n, 2.4, 0.42, 1.15, { frame: WHITE, bar: SASH, fw: 0.08, out: 0.08, bars: [0, 0], lit: 0.3, depth: 0.15 });
  }
  cap([[E1, z0], [x1, z0], [x1, z1], [E2, z1]], top, [[E1 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x1 - 0.2, z1 - 0.2], [E2 + 0.2, z1 - 0.2]]); f.quad(CURB, [E2, top + 0.02, z0], [x1, top + 0.02, z0], [x1, top + 0.02, z1], [E2, top + 0.02, z1], UP);
  const X = -14.5, Z0 = -0.2, T = 6.45, l = face(f, [X, Z0], [W, Z0]), o = face(f, [X, z1], [X, Z0]), h = face(f, [WS, z1], [X, z1]), c = l.len / 2;
  wing(o, T, [1, 1], [2.9, 6.5]); wing(h, T, [0, 1], [2.9, 5.6]); for (const u of [2.9, 6.5]) lowWindow(f, o, u, { w: 1.15, h: 2.2, cellar: false }); for (const u of [2.9, 5.6]) lowWindow(f, h, u, { w: 1.15, h: 2.2, cellar: false });
  wing(l, T, [1, 0]); for (const u of [c - 1.15, c, c + 1.15]) f.window(...l.P(u), ...l.n, u === c ? 1.98 : 2.6, 1.05, u === c ? 3.1 : 2.48, { frame: WHITE, bar: SASH, fw: 0.06, out: 0.03, bars: u === c ? [1, 2] : [0, 2], thick: 0.05, lit: 0.6, depth: 0.14 });
  for (const k of [-1, 1]) for (const d of [0, 0.5]) { const u = c + k * (2 + d); l.bl(u, 0.42, 1.95, 2.6, 0.52, WHITE); p.cyl(0.15, 0.18, 2.4, 10, WHITE, ...l.at(u, 3.8, 0.27)); l.bl(u, 0.42, 5, 5.2, 0.5, WHITE); } l.bl(c, 5.5, 5.2, 5.9, 0.46, WHITE);
  for (let i = 0, y = 1.95; y > 0.35; i++, y -= 0.17) l.bl(c, 2.3 + i * 0.06, -drop, y, 0.7 + i * 0.3, SETTS);
  cap([[WS, z1], [X, z1], [X, Z0], [W, Z0]], T, [[WS - 0.2, z1 - 0.2], [X + 0.2, z1 - 0.2], [X + 0.2, Z0 + 0.2], [W - 0.2, Z0 + 0.2]]); f.quad(CURB, [X, T + 0.02, Z0], [WS, T + 0.02, Z0], [WS, T + 0.02, z1], [X, T + 0.02, z1], UP);
}

/** Cornice, roof and chimneys. */
function roof(f) {
  belt(f, RING, ARCHITRAVE, 11.36, 0.1, WHITE); belt(f, RING, 11.36, 11.55, 0.24, WHITE); belt(f, RING, 12.95, 13.12, 0.12, WHITE); belt(f, RING, 13.34, 13.5, 0.24, WHITE); belt(f, RING, 13.74, 13.95, 0.86, WHITE); belt(f, RING, 13.95, EAVES, 0.95, WHITE, SHEET);
  for (let i = 0; i + 1 < RING.length; i++) {
    const w = face(f, RING[i], RING[i + 1]); if (w.len < 1 || i === 0 || (i >= RING.length - 3 && w.len < 8)) continue; // the yard has a plain edge
    for (let k = 0, c = Math.round(w.len / 0.22); k < c; k++) w.fi((w.len * (k + 0.5)) / c, 0.11, 13.15, 13.34, 0.14, DIM);
    for (let k = 0, c = Math.round(w.len / 0.62); k < c; k++) { const u = (w.len * (k + 0.5)) / c; w.fi(u, 0.2, 13.52, 13.74, 0.74, WHITE); }
  }
  // Flat sheet over the steps in the walls, the slopes from the long lines.
  const y = EAVES + 0.01, h = (x, z) => [x, y + Math.max(0, Math.min(TOP, SLOPE * Math.min(x - WS, E2 - x, z - N, S - z, z > YZ ? Math.max(Y0 - x, x - Y1) : 99))), z], flat = (x0, x1, z0, z1, v = y, hex = SHEET) => f.quad(hex, [x0, v, z0], [x1, v, z0], [x1, v, z1], [x0, v, z1], UP);
  flat(W1, WS, N, -12.7); flat(W, WS, -12.7, 3.9); flat(A0, A1, N1, N); flat(E2, E, N, -7.4); flat(E2, E1, -7.4, -0.8);
  const t0 = WS + 8, t1 = E2 - 8, tn = N + 8, ts = 0.6, up = y + TOP, r0 = (WS + Y0) / 2, r1 = (Y1 + E2) / 2, H0 = SLOPE * (Y0 - r0), H1 = SLOPE * (E2 - r1), j0 = YZ - H0 / 1.6, j1 = YZ - H1 / 1.6, e0 = S - (Y0 - r0), e1 = S - (E2 - r1), v = (x, z, q) => [x, y + q, z];
  f.quad(SHEET, v(WS, N, 0), v(E2, N, 0), v(t1, tn, TOP), v(t0, tn, TOP), [0, 1, -SLOPE]);
  for (const [x, t, r, H, j, e, s, i] of [[WS, t0, r0, H0, j0, e0, -1, Y0], [E2, t1, r1, H1, j1, e1, 1, Y1]]) {
    const O = [s * SLOPE, 1, 0]; f.quad(SHEET, v(x, N, 0), v(t, tn, TOP), v(t, ts, TOP), v(r, j, H), O); f.tri(SHEET, v(x, N, 0), v(r, j, H), v(r, e, H), O); f.tri(SHEET, v(x, N, 0), v(r, e, H), v(x, S, 0), O);
    f.tri(SHEET, v(x, S, 0), v(i, S, 0), v(r, e, H), [0, 1, SLOPE]); f.quad(SHEET, v(i, S, 0), v(i, YZ, 0), v(r, j, H), v(r, e, H), [-s * SLOPE, 1, 0]);
    f.tri(PANE, v(i, YZ, 0), v(r, j, H), v(t, ts, TOP), [0, 0.6, 1]);
  }
  f.quad(PANE, v(Y0, YZ, 0), v(Y1, YZ, 0), v(t1, ts, TOP), v(t0, ts, TOP), [0, 0.6, 1]);
  flat(t0, t1, tn, ts, up); for (const [a, b] of [[[t0, tn + 0.3], [t1 - 0.3, tn + 0.3]], [[t1 - 0.3, tn + 0.3], [t1 - 0.3, ts - 0.4]]]) { const w = face(f, a, b); w.out(w.len / 2, w.len, up, up + 0.4, -0.1, 0.1, CURB); f.quad(CURB, w.at(0, up + 0.4, -0.1), w.at(w.len, up + 0.4, -0.1), w.at(w.len, up + 0.4, 0.1), w.at(0, up + 0.4, 0.1), UP); }
  for (const [x, z] of [[3.2, -9.6], [4.8, -9.6], [6.4, -9.6], [3.2, -8], [4.8, -8], [8.8, -7], [8.8, -5.4], [8.8, -3.8], [7.4, -5.4], [7.4, -3.8], [3, -5], [4.4, -5], [3, -3.4], [4.4, -3.4], [5.8, -2], [4.4, -1.6], [7.4, -1.4]]) skylight(f, x, up, z, [0, 1], 0, 0.75, 1, CURB);
  for (const [x, z, w = 0.75, d = 1] of [[12, -12.8, 1, 1.3], [0.3, -12.6], [-3.2, -11.7], [-3.6, -5], [-4.6, 4.3, 0.9, 1.2], [0.6, 6.6], [10.7, 5.8], [12.3, 3.2], [16.4, -0.7, 0.8, 1.2], [12.6, -0.6], [12.4, -6.6]]) { const b = h(x, z)[1]; f.chimney(x, z, b - 0.4, b + 1.5, w, d, STACK); f.fine.block(x, z + d / 2, 0, 1, w * 0.6, b + 0.2, b + 0.9, 0.05, STACK); }
}

function villa(p, f, drop) { front(p, f, drop); bow(p, f, drop); east(p, f, drop); west(p, f, drop); south(p, f, drop); wings(p, f, drop); roof(f); }

const MAIN = [...RING.slice(1, 19)]; // the bike's walls are in two halves: "About this building" has a place in each, and wants a wall of its own for every place
export default [{
  name: 'Wernerska villan', at: [280, 668], open: true, covers: [[301.5, 659.0], [288.3, 670.4], [274.2, 680.1]], origin: [280, 668], heading: 37.8, sea: 5.8, fine: true, build: villa,
  solids: [[[W, 0], ...MAIN.slice(4, 16), [E2, 0]], [[E2, 0], ...MAIN.slice(16), ...MAIN.slice(0, 4), [W, 0]], [[E, -15], [20.4, -14], [20.7, BOW.z], [20.4, -11.5], [E, -10.5]], [[E1, -1.7], [26.85, -1.7], [26.85, 9.2], [E2, 9.2]], [[-14.5, -0.2], [W, -0.2], [WS, 9.2], [-14.5, 9.2]], [[-12.7, -3.6], [-9.8, -3.6], [-9.8, -0.2], [-12.7, -0.2]]],
}];
