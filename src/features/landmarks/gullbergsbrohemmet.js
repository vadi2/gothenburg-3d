// Gullbergsbrohemmet by Svingeln: the workhouse of 1742 by Bengt Wilhelm Carlberg, where people were locked up to spin; later a prison for women and a home for mothers with babies.
// The main house: ochre plaster between broad grey corners, seven axes, a high hipped roof of slate; a low wing with a choir-like bay in the east (1859), a wooden porch with a balcony in
// the west (1916). Behind it the long yard house: two floors, the upper one and the wooden stair tower of 1833, three low floors of night cells of the 1890s, on a foot of rough stone that is a floor high where the hill falls.
// After docs/reference/poorhouse-and-workhouse.md: the measured drawings of all sides in the owner's care plan of 2018 and photographs, only looked at.
// Guesses: the opening from the stair to the balcony, what fills the wide arches in the foot of the yard house, the fall of its smaller roofs. Left out: the fire stair in the east, the cellar steps, hatches on the roofs.
// Local frame of both: x along the house to the north-east, z towards the south-east; the main house's z is the yard. y = 0 lies 6 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, sheet, skylight, wallTo } from './lilla-torget.js';
import { light } from './mariagarden.js';
import { face } from './wernerska-villan.js';

const OCHRE = paint('#c9963f', 'ochre'), PALE = paint('#cdb077', 'ochre'), GREY = paint('#b3b2ab', 'ochre'), EDGE = paint('#8d8b84', 0), RUBBLE = paint('#7d776d', 'rubble'), SLATE = paint('#5b5e61', 'slate'), IRON = paint('#34373b', 0), SASH = paint('#bdbcb4', 0), DOOR = paint('#a9a9a3', 'wood'), WOOD = paint('#cdbb82', 'battens'), BOARD = paint('#c4b179', 0), STEP = paint('#8f8b84', 'step'), WHITE = paint('#d2d0c8', 0), YELLOW = paint('#a8935a', 'brick'), BLIND = paint('#bfa36c', 'ochre'), GATE = paint('#7d7a72', 'wood');
const pane = (f, w, u, y, wide = 1.15, h = 1.55, o = {}) => { light(f, w, u, y, wide, h, { trim: SASH, cols: 2, rows: 3, above: 1, fw: 0.05, out: 0.02, thin: 0.02, post: 0.12, depth: 0.12, ...o }); w.fi(u, wide + 0.16, y - 0.12, y - 0.05, 0.07, IRON); };
/** A stack clad in dark sheet, with a cap on short legs. */
function stack(f, x, z, y0, y1, w = 0.85, d = 0.7) {
  const box = (e) => [[x - w / 2 - e, z - d / 2 - e], [x + w / 2 + e, z - d / 2 - e], [x + w / 2 + e, z + d / 2 + e], [x - w / 2 - e, z + d / 2 + e]];
  f.walls(box(0), y0, y1, IRON); f.band(box(0), y1 - 0.32, y1 - 0.2, 0.07, IRON); f.band(box(0), y1 - 0.1, y1, 0.14, IRON); f.quad(IRON, ...box(0).map(([a, b]) => [a, y1, b]), [0, 1, 0]);
}
/** Cornice in steps under an edge at height `y`, along the closed or open wall ring. */
const cornice = (f, ring, y, out, hex = EDGE) => { f.band(ring, y - 0.62, y - 0.45, 0.08, hex); f.band(ring, y - 0.45, y - 0.22, out * 0.55, hex); f.band(ring, y - 0.22, y - 0.005, out, hex); };

// ---- The main house ----
const F = 0.6, L = 21.8, B = 5.75, X1 = 29.1, EAVE = F + 6.35, TOP = F + 12.3, END = 5.6, LOW = F + 3.5, PEAK = F + 7.15, WB = 5.45, AXES = [1.65, 4.75, 7.85, 10.95, 14.1, 17.2, 20.2];
const BAY = [[X1, 2.3], [X1 + 0.85, 2.3], [X1 + 1.95, 1], [X1 + 1.95, -1], [X1 + 0.85, -2.3], [X1, -2.3]], PX = -2.95, PN = -1.35, PS = 5.15;
function mainHouse(p, f, drop) {
  const ring = [[0, -B], [L, -B], [L, B], [0, B]], street = face(f, [0, -B], [L, -B]), yard = face(f, [L, B], [0, B]), west = face(f, [0, B], [0, -B]), east = face(f, [L, -B], [L, B]);
  f.walls(ring, F, EAVE, OCHRE); f.band(ring, -drop, F, 0.12, RUBBLE); cornice(f, ring, EAVE, 0.385);
  for (const w of [street, yard, west, east]) for (const u of [0.35, w.len - 0.35]) w.bl(u, 0.7, F, EAVE - 0.6, 0.07, GREY);
  for (const u of AXES) for (const y of [F + 0.95, F + 4]) { pane(f, street, u, y); if (u !== AXES[3]) pane(f, yard, L - u, y); }
  pane(f, yard, L - 10.85, F + 3.1); for (const y of [F + 0.95, F + 4]) pane(f, west, 2 * B - 2.1, y);
  // The door under a flat arch of glass, stone steps with an iron rail.
  const d = L - 10.9; f.window(...yard.P(d), ...yard.n, F, 1.25, 2.1, { frame: SASH, bar: DOOR, fw: 0.07, out: 0.03, glass: DOOR, bars: [1, 1], panes: true, fan: false, depth: 0.22 }); f.window(...yard.P(d), ...yard.n, F + 2.16, 1.25, 0.36, { frame: SASH, bar: SASH, fw: 0.05, out: 0.03, bars: [3, 0], arch: 0.24, lit: 0.6, depth: 0.12 });
  for (let i = 0; i < 3; i++) yard.bl(d, 1.7 + i * 0.1, -drop, F - 0.02 - i * 0.17, 0.75 + i * 0.32, STEP); for (const s of [-1, 1]) { const u = d + s * 0.8; p.limb(yard.at(u, F + 0.9, 0.05), yard.at(u, F + 0.9, 0.75), 0.02, 0.02, IRON, 4); p.limb(yard.at(u, F + 0.9, 0.75), yard.at(u, F + 0.45, 1.4), 0.02, 0.02, IRON, 4); for (const [o, y] of [[0.75, 0.9], [1.4, 0.45]]) p.limb(yard.at(u, -0.2, o), yard.at(u, F + y, o), 0.02, 0.02, IRON, 4); }
  f.hip(0, L, -B, B, EAVE, TOP, SLATE, { over: 0.4, end: END });
  for (const s of [-1, 1]) { const c = L / 2 + s * (L / 2 - END), e = L / 2 + s * (L / 2 + 0.4); for (const t of [-1, 1]) p.limb([e, EAVE + 0.02, t * (B + 0.4)], [c, TOP + 0.02, 0], 0.07, 0.07, IRON, 4); stack(f, c - s * 0.5, 0, TOP - 0.9, TOP + 1.25); }
  p.limb([END, TOP + 0.02, 0], [L - END, TOP + 0.02, 0], 0.08, 0.08, IRON, 4); const k = (TOP - EAVE) / (B + 0.4), at = (z) => EAVE + k * (B + 0.4 - Math.abs(z)); stack(f, 7, -3.2, at(3.2) - 0.6, at(3.2) + 0.95, 0.6, 0.6); for (const [x, z] of [[8.2, 2.4], [12.8, 1.7], [11.6, 3.4], [15.4, 3.1]]) skylight(f, x, at(z), z, [0, -1], k, 0.6, 0.7, IRON);
  for (const [w, u] of [[street, 0.45], [street, L - 0.45], [yard, 0.45], [yard, L - 0.45]]) f.drain(w, u, F + 0.1, EAVE - 0.2, { hex: SASH, out: 0.1 });

  // The low wing of 1859 with its bay.
  const wr = [[L, -WB], [X1, -WB], [X1, WB], [L, WB]], wn = face(f, wr[0], wr[1]), wg = face(f, wr[1], wr[2]), ws = face(f, wr[2], wr[3]), kk = (PEAK - LOW) / (WB + 0.3);
  for (const w of [wn, wg, ws]) { wallTo(f, OCHRE, w.a, w.b, F, LOW, w.n); w.bl(w.len / 2, w.len, -drop, F, 0.12, RUBBLE); } f.tri(OCHRE, [X1, LOW, -WB - 0.3], [X1, LOW, WB + 0.3], [X1, PEAK, 0], [1, 0, 0]);
  for (const w of [wn, ws]) { w.bl(w.len / 2, w.len, LOW - 0.5, LOW - 0.35, 0.08, EDGE); w.bl(w.len / 2, w.len, LOW - 0.35, LOW - 0.14, 0.17, EDGE); w.bl(w.len / 2, w.len, LOW - 0.14, LOW + 0.005, 0.29, EDGE); }
  for (const x of [22.8, 25.1, 27.4]) { pane(f, ws, X1 - x, F + 0.95); f.window(...wn.P(x - L), ...wn.n, F + 2.08, 1.25, 0.5, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, bars: [2, 0], lit: 0.4, depth: 0.2 }); wn.bl(x - L, 1.55, F + 1.9, F + 2.0, 0.1, OCHRE); }
  for (const s of [-1, 1]) { f.quad(SLATE, [L, LOW, s * (WB + 0.3)], [X1 + 0.1, LOW, s * (WB + 0.3)], [X1 + 0.1, PEAK, 0], [L - 1, PEAK, 0], [0, 1, s]); f.quad(IRON, [X1 + 0.12, LOW - 0.16, s * (WB + 0.3)], [X1 + 0.12, LOW + 0.05, s * (WB + 0.3)], [X1 + 0.12, PEAK + 0.06, 0], [X1 + 0.12, PEAK - 0.16, 0], [1, 0, 0]); f.quad(IRON, [X1 - 0.35, LOW + 0.05, s * (WB + 0.3)], [X1 + 0.12, LOW + 0.05, s * (WB + 0.3)], [X1 + 0.12, PEAK + 0.06, 0], [X1 - 0.35, PEAK + 0.06, 0], [0, 1, s]); }
  p.limb([L - 1, PEAK + 0.02, 0], [X1, PEAK + 0.02, 0], 0.07, 0.07, IRON, 4); stack(f, 24.9, 0, PEAK - 0.6, PEAK + 0.95, 0.75, 0.75);
  f.window(X1, 0, 1, 0, F + 4.9, 0.75, 0.38, { frame: SASH, bar: SASH, fw: 0.05, out: 0.03, bars: [2, 0], arch: true, lit: 0.3, depth: 0.15 });
  const by = F + 3.15, bays = BAY.slice(1).map((b, i) => face(f, b, BAY[i])); for (const w of bays) { wallTo(f, OCHRE, w.a, w.b, F, by, w.n); w.bl(w.len / 2, w.len, -drop, F, 0.12, RUBBLE); w.bl(w.len / 2, w.len, by - 0.45, by - 0.25, 0.1, EDGE); w.bl(w.len / 2, w.len, by - 0.25, by, 0.24, EDGE); f.tri(SLATE, w.at(-0.12, by, 0.26), w.at(w.len + 0.12, by, 0.26), [X1, by + 1.15, 0], [w.n[0], 1, w.n[1]]); }
  for (const w of [bays[1], bays[3]]) { f.window(...w.P(w.len / 2), ...w.n, F + 0.95, 0.72, 1.6, { frame: SASH, bar: SASH, fw: 0.05, out: 0.02, bars: [1, 2], arch: true, lit: 0.5, depth: 0.18 }); w.bl(w.len / 2, 0.95, F + 0.75, F + 0.87, 0.12, OCHRE); }
  porch(p, f, drop);
}
/** The wooden porch in the west: boards below, a balcony under a roof on carved posts above, glazed at its ends, and the white stair up to it. */
function porch(p, f, drop) {
  const w = face(f, [PX, PS], [PX, PN]), n = face(f, [PX, PN], [0, PN]), s = face(f, [0, PS], [PX, PS]), len = w.len, FL = F + 2.95, R = F + 3.95, Y = F + 5.79;
  for (const e of [w, n, s]) { e.bl(e.len / 2, e.len, -drop, F - 0.1, 0.05, RUBBLE); wallTo(f, WOOD, e.a, e.b, F - 0.1, FL, e.n); e.bl(e.len / 2, e.len, FL - 0.1, FL + 0.08, 0.1, BOARD); e.bl(e.len / 2, e.len, Y - 0.32, Y - 0.02, 0.06, BOARD); for (const [a, b] of e === w ? [[0, 4.15], [4.72, len]] : [[0, e.len]]) { wallTo(f, WOOD, e.P(a), e.P(b), FL, R, e.n); e.bl((a + b) / 2, b - a, R - 0.05, R + 0.05, 0.09, BOARD); f.back(...e.P((a + b) / 2, -0.06), ...e.n, b - a, FL, R, WOOD); } f.back(...e.P(e.len / 2, 0.02), ...e.n, e.len, Y - 0.32, Y - 0.02, BOARD); }
  f.quad(BOARD, [PX, FL, PN], [0, FL, PN], [0, FL, PS], [PX, FL, PS], [0, 1, 0]); f.quad(BOARD, [PX - 0.35, Y - 0.02, PN - 0.35], [0, Y - 0.02, PN - 0.35], [0, Y - 0.02, PS + 0.35], [PX - 0.35, Y - 0.02, PS + 0.35], DOWN);
  for (let i = 0; i < 5; i++) { const u = 0.14 + (i * (len - 0.28)) / 4, z = PS - u, box = (e, y0, y1) => f.walls([[PX + 0.05 - e, z - 0.08 - e], [PX + 0.21 + e, z - 0.08 - e], [PX + 0.21 + e, z + 0.08 + e], [PX + 0.05 - e, z + 0.08 + e]], y0, y1, BOARD); box(0.02, R, R + 0.3); box(-0.015, R + 0.3, Y - 0.62); box(0.04, Y - 0.62, Y - 0.3); }
  for (const e of [n, s]) for (const u of [0.55, 1.4, 2.25]) f.window(...e.P(u), ...e.n, R + 0.12, 0.72, Y - R - 0.52, { frame: SASH, bar: SASH, fw: 0.06, out: 0.03, bars: [1, 2], lit: 0.3 });
  for (const u of [1.35, 4.6]) light(f, w, u, F + 1.05, 0.95, 0.95, { trim: SASH, cols: 4, rows: 3, above: 0, fw: 0.07, out: 0.05, post: 0.06 });
  f.window(...s.P(0.85), ...s.n, F, 0.95, 2.15, { frame: SASH, bar: DOOR, fw: 0.1, out: 0.05, glass: DOOR, bars: [0, 1], panes: true, depth: 0.1 }); for (let i = 0; i < 3; i++) s.bl(0.95, 1.4 + i * 0.25, -drop, F - 0.02 - i * 0.17, 0.7 + i * 0.32, STEP);
  const o = 0.35, k = 0.5, a = [PX - o, Y, PN - o], b = [PX - o, Y, PS + o], c = [0, Y, PS + o], d = [0, Y, PN - o], m = (PN + PS) / 2, t = [0, Y + k, m]; f.tri(SLATE, a, b, t, [-1, 2, 0]); f.tri(SLATE, b, c, t, [0, 2, 1]); f.tri(SLATE, d, a, t, [0, 2, -1]); for (const [q, r] of [[a, b], [b, c], [d, a]]) f.quad(SASH, [q[0], Y - 0.1, q[2]], [r[0], Y - 0.1, r[2]], [r[0], Y + 0.02, r[2]], [q[0], Y + 0.02, q[2]], q === a ? [-1, 0, 0] : [0, 0, q === b ? 1 : -1]);
  f.window(0, -0.75, -1, 0, FL + 0.05, 0.95, 2.1, { frame: SASH, bar: DOOR, fw: 0.09, out: 0.04, glass: DOOR, bars: [0, 1], panes: true, depth: 0.1 });
  // The stair: a landing at the balcony, open steps down to the south along the wall.
  const x0 = PX - 1.15, x1 = PX - 0.12, zt = 1, zb = 3.7, foot = p.ground((x0 + x1) / 2, zb) + 0.05, N = 15; f.quad(WHITE, [x0, FL, zt - 1.1], [PX, FL, zt - 1.1], [PX, FL, zt], [x0, FL, zt], [0, 1, 0]); f.quad(WHITE, [x0, FL - 0.08, zt - 1.1], [PX, FL - 0.08, zt - 1.1], [PX, FL - 0.08, zt], [x0, FL - 0.08, zt], DOWN);
  for (let i = 1; i < N; i++) { const v = i / N, y = FL + (foot - FL) * v, z = zt + (zb - zt) * v; f.quad(EDGE, [x0, y, z - 0.13], [x1, y, z - 0.13], [x1, y, z + 0.13], [x0, y, z + 0.13], [0, 1, 0]); f.quad(EDGE, [x0, y - 0.05, z - 0.13], [x1, y - 0.05, z - 0.13], [x1, y - 0.05, z + 0.13], [x0, y - 0.05, z + 0.13], DOWN); f.quad(EDGE, [x0, y - 0.05, z + 0.13], [x1, y - 0.05, z + 0.13], [x1, y, z + 0.13], [x0, y, z + 0.13], [0, 0, 1]); }
  for (const x of [x0, x1]) { p.limb([x, FL - 0.06, zt], [x, foot, zb], 0.07, 0.07, WHITE, 4); for (const h of x === x0 ? [0.5, 0.95] : [0.95]) p.limb([x, FL + h, zt], [x, foot + h, zb], 0.045, 0.045, WHITE, 4); for (const z of [zt - 1.1, zt]) p.limb([x, -drop, z], [x, FL + 0.98, z], 0.07, 0.07, WHITE, 4); p.limb([x, foot - 0.3, zb], [x, foot + 0.98, zb], 0.055, 0.055, WHITE, 4); p.limb([x, -drop, (zt + zb) / 2], [x, (FL + foot) / 2 + 0.95, (zt + zb) / 2], 0.055, 0.055, WHITE, 4); }
  for (const h of [0.5, 0.95]) { p.limb([x0, FL + h, zt - 1.1], [x0, FL + h, zt], 0.045, 0.045, WHITE, 4); p.limb([x0, FL + h, zt - 1.1], [x1, FL + h, zt - 1.1], 0.045, 0.045, WHITE, 4); }
}

// ---- The yard house ----
const Y0 = 0.25, W = 42.2, H = 4.95, MID = 21.8, YE = Y0 + 6.55, YT = Y0 + 10.6, UP = Y0 + 4.35, ONE = Y0 + 1.2, NIGHT = [[0.55, 1.35], [3.15, 1.4], [5.25, 0.72]], TX = 10.9, TW = 1.9, TD = 3;
function yardHouse(p, f, drop) {
  const ring = [[0, -H], [W, -H], [W, H], [0, H]], north = face(f, ring[0], ring[1]), east = face(f, ring[1], ring[2]), south = face(f, ring[2], ring[3]), west = face(f, ring[3], ring[0]), k = (YT - YE) / (H + 0.3), s = (x) => W - x;
  f.walls(ring, Y0, YE, PALE); south.bl(W / 2, W + 0.16, -drop, Y0, 0.08, RUBBLE); east.bl(H, 2 * H, -drop, Y0, 0.08, RUBBLE); north.bl((W + MID + 0.08) / 2, W - MID + 0.08, -drop, Y0, 0.08, RUBBLE); north.bl((MID - 0.08) / 2, MID + 0.08, -drop, Y0, 0.08, PALE); west.bl(H, 2 * H, -drop, Y0, 0.08, PALE); for (const [w, sx] of [[west, 0], [east, W]]) f.tri(PALE, [sx, YE, -H - 0.3], [sx, YE, H + 0.3], [sx, YT, 0], [w.n[0], 0, 0]);
  for (const w of [north, south]) { w.bl(W / 2, W, YE - 0.5, YE - 0.36, 0.07, BLIND); w.bl(W / 2, W, YE - 0.36, YE - 0.16, 0.16, BLIND); w.bl(W / 2, W, YE - 0.16, YE + 0.005, 0.29, BLIND); }
  const blind = (w, u, y, h) => { for (const [a, wide, y0, y1] of [[-0.66, 0.08, y, y + h], [0.66, 0.08, y, y + h], [0, 1.4, y - 0.08, y], [0, 1.4, y + h, y + h + 0.08]]) w.fi(u + a, wide, y0, y1, 0.03, BLIND); };
  // The old part: windows with bars, those above taller.
  for (const x of [4.4, 6.4, 8.8, 11, 13, 15.2, 17.6, 20]) pane(f, south, s(x), UP, 1.15, 1.65); blind(south, s(2.2), UP, 1.65); for (const x of [2.8, 6.35, 9.95, 14.4, 17.4, 19.05, 20.75]) pane(f, south, s(x), ONE, 1.15, 1.5);
  for (const x of [4.4, 6.7, 8.3, 13.5, 15, 17.4, 19.7]) pane(f, north, x, UP, 1.15, 1.65); blind(north, 2.1, UP, 1.65); for (const x of [2.8, 7.6, 14.3, 17.4]) pane(f, north, x, ONE, 1.15, 1.5);
  // The night cells: three rows of plain pairs of sashes.
  for (const [y, h] of NIGHT) { for (const x of [23.1, 24.9, 27.4, 29.9, 32.4, 35.1, 37.6, 40.2]) pane(f, south, s(x), Y0 + y, 1.1, h, { rows: 1, above: 0 }); for (const x of [23, 24.8, ...(y < 1 ? [] : [27.3]), 29.9, 32.4, 35, 37.2, 40.1]) pane(f, north, x, Y0 + y, 1.1, h, { rows: 1, above: 0 }); }
  const out = { proud: 0.08, out: 0.06, depth: 0.12 }; // doors that cut the foot of the wall
  /** A door under a row of small panes. */
  const plain = (w, u, y, wide, o = {}) => { f.window(...w.P(u), ...w.n, y, wide, 1.75, { frame: SASH, bar: DOOR, fw: 0.09, out: 0.05, glass: DOOR, fan: false, depth: 0.1, ...o }); f.window(...w.P(u), ...w.n, y + 1.8, wide, 0.34, { frame: SASH, bar: SASH, fw: 0.09, out: 0.05, bars: [3, 0], lit: 0.5, depth: 0.1, ...o }); };
  const gate = (w, u, y, wide, h, o = {}) => f.window(...w.P(u), ...w.n, y, wide, h, { frame: EDGE, bar: DOOR, fw: 0.07, out: 0.05, glass: DOOR, bars: [1, 1], depth: 0.15, ...o });
  gate(north, 19.8, f.threshold(...north.P(19.8), ...north.n, 1.35), 1.35, 2.2, out); plain(north, 27.3, f.threshold(...north.P(27.3), ...north.n, 1.1), 1.1, out);
  // The foot of stone, tall in the south and east where the hill falls: small lights, doors, two wide arches.
  const cellar = (w, x, u) => { const g = f.threshold(...w.P(u), ...w.n, 1); if (Y0 - 0.45 - g > 1.1) f.window(...w.P(u), ...w.n, Y0 - 1.35, 0.7, 0.9, { frame: SASH, bar: SASH, fw: 0.05, out: 0.1, bars: [0, 0], lit: 0.2, proud: 0.08 }); };
  for (const x of [7.3, 27.4, 29.9, 35.1, 40.2]) cellar(south, x, s(x)); cellar(north, 40.1, 40.1);
  for (const [x, wide, o] of [[2.9, 1.3, {}], [32.4, 0.95, { bars: [0, 1], arch: 0.15 }]]) { const g = f.threshold(...south.P(s(x)), ...south.n, wide); if (Y0 - 0.1 - g > 1) gate(south, s(x), g, wide, Math.min(2.1, Y0 - 0.12 - g), { ...out, ...o }); }
  for (const [w, u] of [[south, s(37.6)], [north, 37.4]]) { const g = f.threshold(...w.P(u), ...w.n, 2.4), h = Math.min(2.2, Y0 - 0.25 - g); if (h > 1.2) { gate(w, u, g, 2.4, h, { ...out, glass: GATE, bar: GATE, bars: [1, 0], arch: 0.4 }); } }
  // Gables: five windows in the west, one with a rail in the east.
  const g = (d) => 2 * H - d; pane(f, west, g(5), ONE, 1.15, 1.5); for (const d of [2.3, 7.65]) pane(f, west, g(d), UP, 1.15, 1.65); blind(west, g(5), UP, 1.65); for (const d of [3.55, 6.35]) pane(f, west, g(d), Y0 + 7.42, 1.05, 1.25);
  pane(f, east, 5.5, Y0 + 5.15, 1, 2.05); east.fi(5.5, 1.4, Y0 + 5.05, Y0 + 5.12, 0.3, IRON); for (let i = 0; i < 9; i++) east.out(4.85 + i * 0.1625, 0.025, Y0 + 5.12, Y0 + 6.09, 0.26, 0.28, IRON); east.out(5.5, 1.4, Y0 + 6.08, Y0 + 6.13, 0.25, 0.29, IRON); for (const s of [-1, 1]) east.fi(5.5 + s * 0.69, 0.02, Y0 + 6.08, Y0 + 6.13, 0.25, IRON);
  // Two roofs of slate between low parapets in dark sheet.
  for (const t of [-1, 1]) {
    f.quad(SLATE, [0, YE, t * (H + 0.3)], [W, YE, t * (H + 0.3)], [W, YT, 0], [0, YT, 0], [0, 1, t]);
    for (const [a, b] of [[-0.1, 0.35], [MID - 0.2, MID + 0.25], [W - 0.35, W + 0.1]]) { const y = YE + 0.28, Y = YT + 0.28, z = t * (H + 0.32); f.quad(IRON, [a, y, z], [b, y, z], [b, Y, 0], [a, Y, 0], [0, 1, t]); f.quad(IRON, [a, YE - 0.25, z], [b, YE - 0.25, z], [b, y, z], [a, y, z], [0, 0, t]); for (const [x, n] of [[a, -1], [b, 1]]) f.quad(IRON, [x, y - 0.42, z], [x, y, z], [x, Y, 0], [x, Y - 0.42, 0], [n, 0, 0]); }
  }
  for (const x of [5.2, 41.2]) f.chimney(x, 0, YT - 0.6, YT + 1.05, 0.65, 0.65, YELLOW); f.chimney(22.7, 0.3, YT - 0.6, YT + 1, 0.9, 0.7, IRON); for (const x of [16.5, 28.5, 35.6]) stack(f, x, 0, YT - 0.5, YT + 0.9, 0.75, 0.75); stack(f, 11, 1.4, YT - 1.6, YT - 0.45, 0.45, 0.45);
  const at = (z) => YE + k * (H + 0.3 - Math.abs(z));
  for (const x of [8.9, 13.2]) { const z = 3.6, b = at(z); f.quad(IRON, [x - 0.85, b + 1.35, z + 0.15], [x + 0.85, b + 1.35, z + 0.15], [x + 0.85, at(0.9) + 0.06, 0.9], [x - 0.85, at(0.9) + 0.06, 0.9], [0, 1, 0]); wallTo(f, IRON, [x - 0.8, z], [x + 0.8, z], b - 0.1, b + 1.36, [0, 1]); for (const e of [-1, 1]) sheet(f, IRON, [[x + e * 0.8, b - 0.1, z], [x + e * 0.8, b + 1.35, z], [x + e * 0.8, at(0.9) + 0.05, 0.9]], [e, 0, 0]); f.window(x, z, 0, 1, b + 0.18, 1.2, 0.95, { frame: SASH, bar: SASH, fw: 0.06, out: 0.04, bars: [1, 0], lit: 0.4 }); }
  for (const [x, z] of [[24.2, 2.6], [27.7, 2.9], [32.6, 2.4], [35.2, 2.9], [39.2, 2.4], [18.7, 3]]) skylight(f, x, at(z), z, [0, -1], k, 0.7, 0.8, IRON); for (const x of [26.8, 34.6]) skylight(f, x, at(2.2), -2.2, [0, 1], k, 0.6, 0.7, IRON);
  for (const [w, x] of [[south, 0.5], [south, 12], [south, MID], [south, W - 0.5], [north, 0.5], [north, MID], [north, W - 0.5]]) f.drain(w, w === south ? s(x) : x, Y0 + 0.1, YE - 0.2, { hex: SASH, out: 0.1 });

  // The stair tower of 1833: boards, its outer corners cut off, a hipped roof.
  const c = 0.75, Z = -H - TD, tr = [[TX - TW, -H], [TX - TW, Z + c], [TX - TW + c, Z], [TX + TW - c, Z], [TX + TW, Z + c], [TX + TW, -H]], ty = Y0 + 8.4, sides = tr.slice(1).map((b, i) => face(f, tr[i], b));
  for (const w of sides) { wallTo(f, WOOD, w.a, w.b, Y0 - 0.1, ty, w.n); w.bl(w.len / 2, w.len, -drop, Y0 - 0.1, 0.05, STEP); w.bl(w.len / 2, w.len + 0.06, ty - 0.35, ty - 0.12, 0.08, BOARD); w.bl(w.len / 2, w.len + 0.16, ty - 0.12, ty, 0.2, BOARD); f.tri(SLATE, w.at(-0.14, ty, 0.24), w.at(w.len + 0.14, ty, 0.24), [TX, ty + 0.95, Z + 1.7], [w.n[0], 1.5, w.n[1]]); for (const u of [0, w.len]) w.fi(u, 0.14, Y0 - 0.1, ty - 0.35, 0.03, BOARD); }
  for (const e of [-1, 1]) { const x = TX + e * TW, X = x + e * 0.24; f.quad(SLATE, [X, ty, -H], [X, ty, -2.7], [TX, ty + 0.95, -1.5], [TX, ty + 0.95, Z + 1.7], [e * 0.5, 1, 0]); wallTo(f, WOOD, [x, -H], [x, -2.7], YE, ty, [e, 0]); f.block(x, (-H - 2.7) / 2, e, 0, H - 2.7, ty - 0.12, ty, 0.2, BOARD); } // on into the roof of the house, to where that is as high
  const front = sides[2]; pane(f, front, front.len / 2, Y0 + 4.35, 1.1, 1.8, { fw: 0.09, out: 0.05 }); f.window(...front.P(front.len / 2), ...front.n, Y0 + 7.15, 1.1, 0.6, { frame: SASH, bar: SASH, fw: 0.08, out: 0.05, bars: [2, 0], arch: true, lit: 0.5, depth: 0.1 });
  const wd = sides[0], u = 1.05, gy = Math.max(Y0 + 0.05, f.threshold(...wd.P(u), ...wd.n, 1.2)); plain(wd, u, gy, 1.15); for (let i = 0; i < 2; i++) wd.bl(u, 1.5 + i * 0.25, -drop, gy - 0.02 - i * 0.16, 0.8 + i * 0.32, STEP);
}
const E = 0.12;
export default [
  { name: 'Gullbergsbrohemmet', at: [1501.4, -670.1], origin: [1491.2, -659.85], heading: 45.14, sea: 6, fine: true, open: true, build: mainHouse, solids: [[[0, -B - E], [L, -B - E], [L, B + E], [0, B + E]], [[L, -WB - E], [X1 + E, -WB - E], [X1 + E, WB + E], [L, WB + E]], [...BAY].reverse(), [[PX, PN], [0, PN], [0, PS], [PX, PS]], [[PX - 1.2, -0.15], [PX, -0.15], [PX, 3.8], [PX - 1.2, 3.8]], [[10, B], [11.8, B], [11.8, B + 1.4], [10, B + 1.4]], [[-1.8, PS], [0, PS], [0, PS + 1.35], [-1.8, PS + 1.35]]] },
  { name: 'Gullbergsbrohemmet, the yard house', at: [1523.8, -657.2], origin: [1508.65, -642.45], heading: 44.33, sea: 6, fine: true, open: true, build: yardHouse, solids: [[[0, -H - E], [W, -H - E], [W, H + E], [0, H + E]], [[TX - TW, -H - TD], [TX + TW, -H - TD], [TX + TW, -H], [TX - TW, -H]], [[TX - TW - 1.1, -H - 1.8], [TX - TW, -H - 1.8], [TX - TW, -H], [TX - TW - 1.1, -H]]] },
];
