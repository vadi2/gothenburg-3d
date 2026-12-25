// The hotel in the old printing house on Lisebergsgatan (1956, rebuilt with a tower in 2026): two floors of mixed red-brown brick under a
// steep storey of dark sheet, and at its far end a tower of 15 floors in dark metal on a foot of black-grey brick. The map has the
// printing house and some sheds that stood where the tower is now. Sizes from a camera fitted to one photo of 2026 (looked at only), with
// the outline of the printing house as its scale; 15 floors are published. Seen: the south and west sides. Guesses: the north and east
// sides (made like those two), the roof, the tables. No names or logos: the signs only say HOTEL.
// Local frame: metres from the printing house's south-west corner, x along its south wall away from the street, z towards the car park.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, lid, rect } from './facade.js';
import { CORTEN, body, leaves, shrub } from './planters.js';

const BRICK = paint('#8d786c', 'brick'), HEAD = paint('#75625a', 0), FOOT = paint('#4a4b4f', 'brick'), FRIEZE = paint('#434448', 0), CONCRETE = paint('#b4b1a8', 0), GROOVE = paint('#282322', 0);
const METAL = paint('#4f494a', 0), SMOOTH = paint('#5f5354', 0), FIN = paint('#474142', 0), DEEP = paint('#2d2a2b', 0), SHEET = paint('#4b4644', 0), WINE = paint('#5a3f3d', 0), BLACK = paint('#212223', 0), ROOF = paint('#5b5a58', 0), CANVAS = paint('#d6d4cc', 0), LETTER = paint('#efeee8', 42), BULB = paint('#e9dfc6', 42);
const MIXED = ['#5f5250', '#a08c7c', '#6f5c56', '#957568'].map((h) => paint(h, 0));
const OAK = paint('#7d6148', 0), POT = paint('#a0745f', 0), OLIVE = [paint('#77836a', 0), paint('#8c977b', 0)], WILD = ['#4a5a3c', '#5e6d49', '#6f7a5a', '#5a3d3a', '#6f4d46', '#4b3634'].map((h) => paint(h, 0)), PINE = ['#46553f', '#5a694c', '#394634'].map((h) => paint(h, 0)), TRUNK = paint('#5b4a3c', 0);

const L = 22.7, W = 12.7, EAVE = 6.75, KINK = 8.1, TOP = 9.85; // the printing house
const X0 = L, X1 = 50.1, Z0 = -17.5, Z1 = 0.5, BASE = 7.9, FLOOR = 2.9, FLOORS = 13, LAST = BASE + FLOOR * FLOORS, HIGH = 50; // the tower
/** A wall: P(u, y, d) = the point u along it, d in front; `at(u)` = its foot point and normal, for the facade tools. u runs to the right as seen from outside. */
const side = (o, n, len) => ({ len, n: [n[0], 0, n[1]], P: (u, y, d = 0) => [o[0] + n[1] * u + n[0] * d, y, o[1] - n[0] * u + n[1] * d], at: (u, d = 0) => [o[0] + n[1] * u + n[0] * d, o[1] - n[0] * u + n[1] * d, ...n] });
const SOUTH = side([0, 0], [0, 1], L), WEST = side([0, -W], [-1, 0], W), NORTH = side([L, -W], [0, -1], L);
const TS = side([X0, Z1], [0, 1], X1 - X0), TN = side([X1, Z0], [0, -1], X1 - X0), TW = side([X0, Z0], [-1, 0], Z1 - Z0), TE = side([X1, Z1], [1, 0], Z1 - Z0);
const flat = (f, s, hex, u0, u1, y0, y1, d = 0) => f.quad(hex, s.P(u0, y0, d), s.P(u1, y0, d), s.P(u1, y1, d), s.P(u0, y1, d), s.n);
const bar = (f, s, hex, u0, u1, y0, y1, d) => f.block(...s.at((u0 + u1) / 2), u1 - u0, y0, y1, d, hex);
const SASH = { frame: BLACK, bar: BLACK, fw: 0.05, out: 0.01, depth: 0.13, thick: 0.028, lit: 0.7 };

/** HOTEL in upright strokes from (u, y), letters `h` high. */
function sign(p, s, u, y, h, d) {
  const w = h * 0.6, S = { H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], O: Array.from({ length: 10 }, (_, i) => [i, i + 1].flatMap((k) => [0.5 + Math.cos(k * 0.6283) * 0.5, 0.5 + Math.sin(k * 0.6283) * 0.5])), T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]], L: [[0, 0, 0, 1], [0, 0, 1, 0]] };
  [...'HOTEL'].forEach((l, i) => { for (const [a, b, c, e] of S[l]) p.limb(s.P(u + i * h * 0.86 + a * w, y + b * h, d), s.P(u + i * h * 0.86 + c * w, y + e * h, d), h * 0.06, h * 0.06, LETTER, 5); });
}

/** Brick wall of the printing house: `n` windows in two rows, slightly arched, with a rowlock of brick over each. */
function old(f, s, at, low, w, ground, drop) {
  flat(f, s, BRICK, 0, s.len, -drop, EAVE);
  const arch = (u, y) => { for (let i = 0; i < 9; i++) { const q = (k) => { const a = (k / 9 - 0.5) * 1.15, r = w * 0.98; return [Math.sin(a) * r, Math.cos(a) * r - r * 0.86]; }, [a, b] = q(i + 0.06), [c, e] = q(i + 0.94), k = 1.36; f.fine.quad(HEAD, s.P(u + a, y + b, 0.02), s.P(u + c, y + e, 0.02), s.P(u + c * k, y + e + 0.33, 0.02), s.P(u + a * k, y + b + 0.33, 0.02), s.n); } };
  for (let i = 0; i < s.len * 34; i++) { // mixed bricks: some burnt nearly black, some pale
    const y = 0.4 + Math.floor(hash01(i * 3.7 + s.len) * 84) * 0.075, u = 0.15 + hash01(i * 9.1 + s.len) * (s.len - 0.45), hole = at.some((v) => Math.abs(u + 0.12 - v) < w / 2 + 0.34);
    if (!hole || (y > 2.85 && y < 3.55)) f.fine.quad(MIXED[i % 4], s.P(u, y, 0.008), s.P(u + 0.23, y, 0.008), s.P(u + 0.23, y + 0.062, 0.008), s.P(u, y + 0.062, 0.008), s.n);
  }
  at.forEach((u, i) => {
    f.window(...s.at(u), 3.75, w, 1.95, { ...SASH, bars: [1, 2], arch: 0.22, lit: 0.8 }); arch(u, 5.62); bar(f, s, BLACK, u - w / 2 - 0.05, u + w / 2 + 0.05, 3.66, 3.72, 0.08);
    const g = ground(...s.at(u, 0.6)); if (low(i) && g < 1.5) { const y = Math.max(0.45, g + 0.3); f.window(...s.at(u), y, w, 2.4 - y, { ...SASH, bars: [1, g > 0.8 ? 1 : 2], arch: 0.22, lit: 0.8 }); arch(u, 2.32); }
  });
}
/** The steep storey in dark sheet: seamed below, flat plates above, small round-topped dormers with a wide window over each. */
function mansard(f, at) {
  const ring = (d) => rect(-d, L, -W - d, d), R = [[0.42, EAVE], [0.42, EAVE + 0.24], [0.08, EAVE + 0.34], [-0.06, 7.45], [-0.2, KINK], [-0.24, KINK + 0.05], [-0.36, TOP]];
  for (let k = 0; k + 1 < R.length; k++) for (const i of [0, 2, 3]) {
    const a = ring(R[k][0]), b = ring(R[k + 1][0]), j = (i + 1) % 4, n = [[0, -1], [1, 0], [0, 1], [-1, 0]][i];
    f.quad(k < 2 ? WINE : SHEET, [a[i][0], R[k][1], a[i][1]], [a[j][0], R[k][1], a[j][1]], [b[j][0], R[k + 1][1], b[j][1]], [b[i][0], R[k + 1][1], b[i][1]], [n[0], 0.4, n[1]]);
  }
  f.walls(rect(-0.42, L, -W - 0.42, 0.42), EAVE - 0.02, EAVE, WINE); const E = EAVE; f.quad(WINE, [-0.42, E, -W - 0.42], [L, E, -W - 0.42], [L, E, 0.42], [-0.42, E, 0.42], [0, -1, 0]);
  lid(f, ring(-0.36), [L / 2, -W / 2], TOP, ROOF);
  for (const [s, len, us, wide] of at) {
    for (let u = 0.45; u < len; u += 0.55) if (!us.some((v) => Math.abs(u - v - 0.2) < 0.6)) f.fine.quad(DEEP, s.P(u, EAVE + 0.36, 0.1), s.P(u + 0.03, EAVE + 0.36, 0.1), s.P(u + 0.03, KINK, -0.17), s.P(u, KINK, -0.17), s.n);
    for (const y of [8.7, 9.3]) { const d = -0.225 - (y - 8.15) * 0.07; f.fine.quad(GROOVE, s.P(0.3, y, d), s.P(len - 0.1, y, d), s.P(len - 0.1, y + 0.025, d), s.P(0.3, y + 0.025, d), s.n); }
    us.forEach((u) => {
      f.window(...s.at(u, -0.27), 8.5, wide, 1.02, { ...SASH, bars: [3, 1], proud: 0, out: 0.03, lit: 0.5 });
      dormer(f, s, u + 0.28, 7.02, 0.72, 1.12, 0.36, 0.13);
    });
  }
}
/** Dormer whose cheeks run back to the slope; `r` = rise of its round top. */
function dormer(f, s, u, y, w, h, d, r, bars = [1, 2]) {
  const n = 6, hw = w / 2 + 0.13, top = (k) => [Math.cos((k / n) * Math.PI) * hw, y + h - r + Math.sin((k / n) * Math.PI) * (r + 0.14)], back = -0.5;
  const line = [[hw, y - 0.12], ...Array.from({ length: n + 1 }, (_, k) => top(k)), [-hw, y - 0.12]];
  for (let k = 0; k + 1 < line.length; k++) { const [a, b] = line[k], [c, e] = line[k + 1], m = [-(b - e), a - c]; f.quad(WINE, s.P(u + a, b, d), s.P(u + c, e, d), s.P(u + c, e, back), s.P(u + a, b, back), [s.n[2] * -m[0] || 0, m[1], s.n[0] * m[0]].map((v, i) => (i === 1 ? v : (s.P(1, 0)[i] - s.P(0, 0)[i]) * (a + c)))); }
  for (let k = 1; k + 1 < line.length; k++) f.tri(WINE, s.P(u + line[0][0], line[0][1], d), s.P(u + line[k][0], line[k][1], d), s.P(u + line[k + 1][0], line[k + 1][1], d), s.n);
  f.window(...s.at(u, d + 0.01), y, w, h, { ...SASH, bars, arch: r, out: 0.03, lit: 0.7 });
}

/** Two thin ribs with a groove between them, from the foot of the metal to the top. */
const ribs = (f, s, u, y1 = HIGH - 0.5) => { for (const k of [-1, 1]) f.block(...s.at(u + k * 0.13), 0.19, BASE, y1, 0.17, FIN); flat(f, s, GROOVE, u - 0.05, u + 0.05, BASE, y1, 0.02); };
/** Rows of glass from u0 to u1 in `n` columns between ribs. */
function glazed(f, s, u0, u1, n, seed) {
  const w = (u1 - u0) / n, back = -0.22;
  for (let k = 0; k < FLOORS; k++) {
    const y = BASE + k * FLOOR;
    flat(f, s, METAL, u0, u1, y, y + 0.42, 0.03); f.quad(FIN, s.P(u0, y + 0.42, 0.03), s.P(u1, y + 0.42, 0.03), s.P(u1, y + 0.42, back), s.P(u0, y + 0.42, back), [0, 1, 0]); f.quad(DEEP, s.P(u0, y + FLOOR, 0.03), s.P(u1, y + FLOOR, 0.03), s.P(u1, y + FLOOR, back), s.P(u0, y + FLOOR, back), [0, -1, 0]);
    for (let i = 0; i < n; i++) flat(f, s, hash01(seed + k * 31.7 + (n > 9 ? i >> 1 : i) * 7.9) < 0.42 ? ROOM : UNLIT, u0 + i * w, u0 + (i + 1) * w, y + 0.42, y + FLOOR, back);
  }
  for (let i = 0; i <= n; i++) ribs(f, s, Math.min(u1 - 0.24, Math.max(u0 + 0.24, u0 + i * w)));
}
/** The blind part of the short sides: smooth plates between ribs, with two fine joints on every floor. */
function plates(f, s, u0, u1, n) {
  flat(f, s, SMOOTH, u0, u1, BASE, HIGH, 0.03); const w = (u1 - u0) / n;
  for (let i = 1; i <= n; i++) ribs(f, s, Math.min(u1 - 0.24, u0 + i * w), HIGH);
  for (let k = 0; k < FLOORS + 1; k++) for (const y of [0.05, 0.95]) f.fine.quad(DEEP, s.P(u0, BASE + k * FLOOR + y, 0.036), s.P(u1, BASE + k * FLOOR + y, 0.036), s.P(u1, BASE + k * FLOOR + y + 0.025, 0.036), s.P(u0, BASE + k * FLOOR + y + 0.025, 0.036), s.n);
}
/** The open crown: ribs that go on past the roof with sky between them, a comb of short ribs under it, a beam on top. */
function crown(p, f, s, u0, u1, n) {
  const w = (u1 - u0) / n;
  for (const [a, b] of [[LAST, LAST + 0.5], [HIGH - 0.5, HIGH]]) { bar(f, s, METAL, u0, u1, a, b, 0.06); f.back(...s.at((u0 + u1) / 2, -0.35), u1 - u0, a, b, FIN); for (const [y, v] of [[a, -1], [b, 1]]) f.quad(FIN, s.P(u0, y, 0.06), s.P(u1, y, 0.06), s.P(u1, y, -0.35), s.P(u0, y, -0.35), [0, v, 0]); }
  for (let i = 0; i <= n; i++) { const u = Math.min(u1 - 0.2, Math.max(u0 + 0.2, u0 + i * w)); for (const k of [-0.2, 0.2]) f.quad(SMOOTH, s.P(u + k, LAST, 0.02), s.P(u + k, HIGH - 0.4, 0.02), s.P(u + k, HIGH - 0.4, -0.35), s.P(u + k, LAST, -0.35), s.P(k, 0).map((v, j) => v - s.P(0, 0)[j])); f.back(...s.at(u, -0.35), 0.4, LAST, HIGH - 0.4, FIN); }
}
const comb = (f, s, u0, u1) => { for (const k of [FLOORS - 2, FLOORS - 1, FLOORS]) for (let u = u0 + 0.35; u < u1 - 0.2; u += 0.33) f.block(...s.at(u), 0.15, BASE + k * FLOOR - 0.35, BASE + k * FLOOR + 0.62, 0.13, FIN); };

function tower(p, f, drop, ground) {
  const G = 7.4, wide = 1.8;
  for (const [s, n] of [[TS, 9], [TN, 9], [TW, 6], [TE, 6]]) { // foot of black-grey brick, tall windows over a panel of ribbed metal
    flat(f, s, FOOT, 0, s.len, -drop, BASE - 0.75); bar(f, s, FRIEZE, 0, s.len, BASE - 0.75, BASE, 0.05); const w = s.len / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w; if (s === TW && u > Z1 - Z0 - 13.8) continue; // the printing house stands there
      const g = Math.max(ground(...s.at(u - 0.8, 0.5)), ground(...s.at(u + 0.8, 0.5))), y = Math.max(5.2, g + 0.5), low = g + 0.05, panel = Math.min(4.25, y);
      f.window(...s.at(u), y, wide, G - 0.3 - y, { ...SASH, bars: [1, 0], depth: 0.3, lit: 0.95 });
      if (y - g > 1) { const b = Math.max(g + 0.15, panel); for (let k = 0; k < 9; k++) f.block(...s.at(u - wide / 2 + 0.1 + k * 0.2), 0.12, b, y - 0.08, 0.05, METAL); flat(f, s, DEEP, u - wide / 2, u + wide / 2, b, y - 0.08, 0.02); }
      if (panel - low > 1.9) f.window(...s.at(u), low, wide, panel - low - 0.1, { ...SASH, bars: [1, 0], depth: 0.3, lit: 0.95 });
    }
  }
  glazed(f, TS, 0, TS.len, 18, 3); glazed(f, TN, 0, TN.len, 18, 11); const c = 9.8;
  for (const [s, a, b, u0, u1] of [[TW, 0, c, c, TW.len], [TE, TE.len - c, TE.len, 0, TE.len - c]]) { glazed(f, s, a, b, 4, a * 5 + 23); comb(f, s, a, b); plates(f, s, u0, u1, 5); crown(p, f, s, a, b, 4); }
  crown(p, f, TS, 0, TS.len, 18); crown(p, f, TN, 0, TN.len, 18);
  for (const [x, z] of [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]]) p.box(0.36, HIGH - BASE, 0.36, FIN, x, (HIGH + BASE) / 2, z);
  // Behind the crown: the roof, plant in a box of ribbed sheet.
  lid(f, rect(X0, X1, Z0, Z1), [(X0 + X1) / 2, (Z0 + Z1) / 2], LAST + 0.05, ROOF);
  for (const [s, u0, u1] of [[TW, c, TW.len], [TE, 0, TE.len - c]]) f.back(...s.at((u0 + u1) / 2, -0.35), u1 - u0, LAST, HIGH, FIN);
  const box = rect(X0 + 5, X1 - 5, Z0 + 5, Z1 - 4.5); f.walls(box, LAST, HIGH - 0.9, METAL); lid(f, box, [36.4, -8.2], HIGH - 0.9, ROOF);
  for (const [x, w] of [[29.5, 2.4], [35, 3.4], [42, 2]]) p.box(w, 0.7, 2, FRIEZE, x, HIGH - 0.6, -8.4);
  sign(p, TS, TS.len - 13, LAST + 1.35, 1.7, 0.32); for (const y of [1.25, 3.1]) p.limb(TS.P(TS.len - 13.3, LAST + y, 0.24), TS.P(TS.len - 5, LAST + y, 0.24), 0.03, 0.03, BLACK, 4);
}

function printing(p, f, drop, ground) {
  const S = Array.from({ length: 9 }, (_, i) => 1.75 + i * 2.38), GW = [2.05, 6.6, 10.6]; // the street gable, counted from its left (north) end
  old(f, SOUTH, S, () => true, 1.12, ground, drop); old(f, NORTH, S.map((u) => L - u), () => true, 1.12, ground, drop); old(f, WEST, GW, (i) => i !== 1, 1.12, ground, drop);
  for (const s of [SOUTH, WEST]) bar(f, s, CONCRETE, 0, s.len, -drop, 0.32, 0.12);
  mansard(f, [[SOUTH, L, [1.9, 6.4, 10.9, 15.4, 19.9], 1.35], [NORTH, L, [2.8, 7.3, 11.8, 16.3, 20.8], 1.35], [WEST, W, [2.1, 10.5], 1]]);
  dormer(f, WEST, 6.6, 7.1, 1.7, 3.35, 0.34, 0.85, [3, 5]);
  for (const u of [5.45, 17.1]) f.drain({ a: SOUTH.at(0), b: SOUTH.at(L), n: [0, 1], len: L }, u, 0.3, EAVE - 0.05, { out: 0.05, hex: WINE });
  // Entrance: glass doors under a long black canopy.
  f.window(...WEST.at(6.6), 0.06, 2.5, 2.7, { ...SASH, bars: [2, 0], thick: 0.05, lit: 1, fw: 0.12, out: 0.05 }); flat(f, WEST, BLACK, 5.35, 7.85, 2.2, 2.28, 0.02);
  const a = 0.1, b = 11.1; p.box(1.25, 0.12, b - a, BLACK, -0.63, 3.32, -W + (a + b) / 2); for (let u = a; u <= b; u += 0.16) f.block(...WEST.at(u, 1.25), 0.09, 3.2, 3.58, 0.04, BLACK); flat(f, WEST, DEEP, a, b, 3.2, 3.55, 1.24); f.quad(BLACK, WEST.P(b, 3.2), WEST.P(b, 3.2, 1.25), WEST.P(b, 3.58, 1.25), WEST.P(b, 3.58), [0, 0, 1]);
  sign(p, WEST, 5.75, 2.86, 0.27, 0.2);
  const y = 8.2, m = WEST.P(6.6, y + 2.75, 0.3), t = WEST.P(6.6, y + 3.35, 3.4); p.limb(m, t, 0.035, 0.025, CONCRETE, 6); f.quad(CANVAS, [t[0], t[1] - 0.05, t[2]], [t[0] + 1.75, t[1] - 0.39, t[2]], [t[0] + 1.6, t[1] - 1.75, t[2] + 0.2], [t[0] + 0.35, t[1] - 1.6, t[2] + 0.25], [0, 0, 1]); f.quad(CANVAS, [t[0], t[1] - 0.05, t[2]], [t[0] + 1.75, t[1] - 0.39, t[2]], [t[0] + 1.6, t[1] - 1.75, t[2] + 0.2], [t[0] + 0.35, t[1] - 1.6, t[2] + 0.25], [0, 0, -1]); // a plain flag
  p.box(1.9, 1.1, 1.5, WINE, 19.6, TOP + 0.5, -2.2); bar(f, side([18.65, -1.45], [0, 1], 2), DEEP, 0.95, 1.65, TOP + 0.3, TOP + 0.85, 0.02); p.box(2.6, 0.8, 1.6, FRIEZE, 9, TOP + 0.4, -7);
  for (const [q, r] of [[[-0.3, 0.05], [L, 0.05]], [[-0.3, 0.05], [-0.3, -W]]]) p.limb([q[0] + 0.35, TOP + 0.28, q[1] - 0.45], [r[0] + (r[0] > 0 ? 0 : 0.35), TOP + 0.28, r[1] - (r[0] > 0 ? 0.45 : -0.4)], 0.02, 0.02, WINE, 4);
}

/** Outdoors: ramp and railing, planters of rusty steel, olive trees in pots, the restaurant's terrace. */
const RAMP = rect(0.3, 8.6, 0.15, 2.1), BOXES = [[1.2, 5.2, 3.6, 2.7], [5.6, 6.2, 5.2, 2.6], [11.6, 5.4, 4.4, 2.6]], POTS = [[-1.1, -2.7], [-1.1, -10], [-1.5, -1.2], [-1.5, -11.6]], T = [27.2, 50.4, 1.1, 8.2];
function garden(p, f, ground) {
  const post = (x, z, h, r = 0.02) => { const g = ground(x, z); p.limb([x, g, z], [x, g + h, z], r, r, BLACK, 4); };
  const run = (a, b, h, pitch, lo = 0.1) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / pitch), q = (i, y) => { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; return [x, ground(x, z) + y, z]; }; for (let i = 0; i <= n; i++) p.limb(q(i, lo), q(i, h), 0.012, 0.012, BLACK, 3); for (const y of [lo, h]) for (let i = 0; i < n; i += Math.min(4, n)) p.limb(q(i, y), q(Math.min(n, i + 4), y), 0.022, 0.022, BLACK, 4); };
  run([0.3, 2.05], [8.6, 2.05], 1.15, 0.14); run([0.3, 0.2], [0.3, 2.05], 1.15, 0.14); { const g = ground(3, 2.3); p.box(4.2, 0.95, 0.24, CONCRETE, 3.4, g + 0.3, 2.35); }
  BOXES.forEach(([x, z, w, d], i) => {
    const g = Math.max(ground(x, z), ground(x + w, z + d), ground(x + w, z)), h = 0.95, r = rect(x, x + w, z, z + d); f.walls(r, g - 1, g + h, CORTEN); f.quad(DEEP, ...r.map(([a, b]) => [a, g + h - 0.06, b]), [0, 1, 0]);
    for (let k = 0; k < w * 2.4; k++) { const u = hash01(i * 17 + k * 3.3), v = hash01(i * 29 + k * 7.1), R = 0.45 + hash01(k + i * 5) * 0.35, tall = 0.7 + hash01(k * 1.7 + i) * 0.9, q = [x + 0.35 + u * (w - 0.7), g + h - 0.12, z + 0.35 + v * (d - 0.7)], red = k % 5 === 3; shrub(f, q, tall, R, red ? 1 : k % 2 ? 0 : 3, k * 13 + i * 70); leaves(f, 420, q, tall, (e) => R * 1.12 * Math.sqrt(Math.max(0, 1 - (e * 1.25 - 0.25) ** 2)), 0.09, red ? WILD.slice(3) : WILD.slice(0, 3), k * 7 + i * 90); }
    const o = [x + w * (i === 1 ? 0.25 : 0.6), g + h - 0.1, z + d * 0.5], tall = 2.6 + i * 0.35, at = (q) => 1.15 * (1 - q) ** 0.6 * (0.62 + 0.38 * Math.cos(q * 17 + i)) + 0.05; // a mountain pine
    p.limb(o, [o[0], o[1] + tall * 0.8, o[2]], 0.05, 0.02, TRUNK, 5); body(f, o, tall, at, [0.08, 0.18, 0.36, 0.55, 0.73, 0.98], PINE[2]); leaves(f, 1500, o, tall, at, 0.15, PINE, 40 + i * 9);
  });
  POTS.forEach(([x, z], i) => { const g = ground(x, z), r = i < 2 ? 0.3 : 0.2; p.cyl(r, r * 0.78, r * 1.9, 12, POT, x, g + r * 0.95, z); const o = [x, g + r * 1.8, z]; if (i < 2) { p.limb(o, [x, o[1] + 0.9, z], 0.025, 0.018, TRUNK, 4); leaves(f, 260, [x, o[1] + 0.6, z], 1, (h) => 0.42 * Math.sqrt(Math.max(0, 1 - (h * 1.8 - 0.8) ** 2)), 0.09, OLIVE, i * 7); } else shrub(f, o, 0.4, 0.24, 2, i); });
  // The terrace: dark slats, a string of lamps, seven parasols over tables.
  const [x0, x1, z0, z1] = T; for (const [a, b] of [[[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]]) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 1.2), q = (i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], o = a[1] === b[1] ? [0, 1] : [a[0] === x0 ? -1 : 1, 0];
    for (let i = 0; i < n; i++) { const [c, e] = [q(i), q(i + 1)], [g, h] = [ground(...c), ground(...e)]; for (const s of [1, -1]) f.quad(DEEP, [c[0], g - 0.2, c[1]], [e[0], h - 0.2, e[1]], [e[0], h + 1.05, e[1]], [c[0], g + 1.05, c[1]], [o[0] * s, 0, o[1] * s]); for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, x = c[0] + (e[0] - c[0]) * u, z = c[1] + (e[1] - c[1]) * u, y = g + (h - g) * u; f.fine.quad(METAL, [x - o[1] * 0.055 + o[0] * 0.02, y - 0.1, z - o[0] * 0.055 + o[1] * 0.02], [x + o[1] * 0.055 + o[0] * 0.02, y - 0.1, z + o[0] * 0.055 + o[1] * 0.02], [x + o[1] * 0.055 + o[0] * 0.02, y + 1.1, z + o[0] * 0.055 + o[1] * 0.02], [x - o[1] * 0.055 + o[0] * 0.02, y + 1.1, z - o[0] * 0.055 + o[1] * 0.02], [o[0], 0, o[1]]); } p.box(0.07, 0.07, 0.07, BULB, c[0], g + 1.18, c[1]); }
  }
  for (let i = 0; i < 7; i++) {
    const x = x0 + 1.75 + i * 3.28, z = 4.9, g = ground(x, z), y = g + 2.45, r = 1.55, c = rect(x - r, x + r, z - r, z + r); p.limb([x, g, z], [x, y + 0.75, z], 0.035, 0.035, CONCRETE, 6);
    c.forEach((a, k) => { const b = c[(k + 1) % 4], n = [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z], q = (v) => [x + (v[0] - x) * 0.22, y + 0.55, z + (v[1] - z) * 0.22]; for (const s of [1, -1]) f.quad(CANVAS, [a[0], y, a[1]], [b[0], y, b[1]], q(b), q(a), [n[0] * s * 0.4, s, n[1] * s * 0.4]); f.quad(CANVAS, [a[0], y - 0.16, a[1]], [b[0], y - 0.16, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [n[0], 0, n[1]]); f.tri(CANVAS, q(a), q(b), [x, y + 0.72, z], [n[0] * 0.3, 1, n[1] * 0.3]); });
    for (const v of [-1.35, 1.35]) { const t = z + v, h = ground(x, t); p.box(1.1, 0.04, 0.7, OAK, x, h + 0.74, t); p.box(0.07, 0.72, 0.07, BLACK, x, h + 0.36, t); p.box(0.5, 0.03, 0.4, BLACK, x, h + 0.02, t); for (const s of [-1, 1]) { p.box(0.42, 0.05, 0.42, BLACK, x + s * 0.85, h + 0.45, t); p.box(0.04, 0.45, 0.42, BLACK, x + s * 1.06, h + 0.68, t); for (const k of [-0.18, 0.18]) for (const l of [-0.18, 0.18]) p.limb([x + s * 0.85 + k, h, t + l], [x + s * 0.85 + k, h + 0.44, t + l], 0.014, 0.014, BLACK, 3); } }
  }
  post(x0, z1, 1.3, 0.04);
}

export default [{
  name: 'Hotel in the printing house', at: [1720, 1758], origin: [1711.8, 1767.8], heading: 18.27, door: [-1, -6.1], fine: true,
  gone: [[1737, 1751], [1753, 1745], [1739, 1741], [1744.8, 1748.3], [1716, 1739]], // the sheds where the tower stands, and the one north of the house
  build(p, f, drop, ground) { printing(p, f, drop, ground); tower(p, f, drop, ground); garden(p, f, ground); },
  solids: [rect(X0 - 0.2, X1, Z0, Z1), RAMP, rect(T[0], T[1], T[2] - 0.6, T[3]), ...BOXES.map(([x, z, w, d]) => rect(x, x + w, z, z + d)), ...POTS.map(([x, z]) => rect(x - 0.3, x + 0.3, z - 0.3, z + 0.3))],
}];
