// Three houses of the old yard by Lindholmen's slipway: the long low house of pale boards with its covered stair, and on the hill behind it the yard's office of the 1950s in yellow-brown brick under
// green copper, and the manager's house of about 1860, of wood under pale sheet.
// Plans and eaves: the city's base map; roofs: its aerial photo of 2025; the sides towards the slipway: one photo from there (docs/reference/lindholmen-dock-slipway.md).
// Guesses: the sides away from the slipway, and the southern half of the low house.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, joints, rect } from './facade.js';
import { DOWN, UP, along, field, ledge, range } from './boards.js';

const BOARDS = paint('#b1b4a8', 0), JOINT = paint('#9da09a', 0), PINK = paint('#c58a90', 0), WHITE = paint('#e4e1d8', 0), ORANGE = paint('#d08f66', 37), LOW = paint('#b9bab6', 0);
const YELLOW = paint('#a88a5c', 'brick'), FRAME = paint('#4a3b31', 0), GREEN = paint('#8fbfac', 'copper'), TOWER = paint('#bdb9ab', 'step'), FELT = paint('#6b5650', 'roofing'), DARK = paint('#33383b', 0), GLASS = paint('#4b5a60', 'pane');
const TIMBER = paint('#8f786c', 0), SEAM = paint('#7a655b', 0), TRIM = paint('#6d5b52', 0), SHEET = paint('#c4c9cb', 'copper'), STONE = paint('#8d8a84', 'granite'), FOOT = -1.5;
/** Whether a window with its sill at y, t metres along a side, looks out over the ground before it. */
const open = (p, e, t, y) => p.ground(...at(e, t, 0.3)) < y - 0.05;
const pane = { frame: WHITE, fw: 0.06, out: 0.04, depth: 0.1, lit: 0.5 };

/** A saddle roof along x over [x0, x1, z0, z1] (z0 behind), eaves at y0, ridge at y1, with its edges, undersides and gables. */
function saddle(f, [x0, x1, z0, z1], y0, y1, hex, wallHex, edge, over = 0.5, thick = 0.16) {
  const m = (z0 + z1) / 2, a = x0 - over, b = x1 + over, w = (z1 - z0) / 2, drop = ((y1 - y0) * over) / w, e = y0 - drop;
  for (const s of [-1, 1]) {
    const z = m + s * (w + over);
    f.quad(hex, [a, e, z], [b, e, z], [b, y1, m], [a, y1, m], [0, 1, s * 0.3]);
    f.quad(edge, [a, e - thick, z], [b, e - thick, z], [b, e, z], [a, e, z], [0, 0, s]);
    f.quad(edge, [a, e - thick, z], [b, e - thick, z], [b, y1 - thick, m], [a, y1 - thick, m], DOWN);
    for (const [x, n] of [[a, -1], [b, 1]]) f.quad(edge, [x, e - thick, z], [x, e, z], [x, y1, m], [x, y1 - thick, m], [n, 0, 0]);
  }
  for (const [x, n] of [[x0, -1], [x1, 1]]) f.tri(wallHex, [x, y0 - thick, z0], [x, y0 - thick, z1], [x, y1 - thick, m], [n, 0, 0]);
}

const LONG = [-19.65, 19.65, -11.35, 0];
/** The long low house. x runs north along its side to the slipway, z out of it. */
function longHouse(p, f) {
  const EAVE = 5.2, MID = 2.45, sides = edges(rect(...LONG)), [back, north, front, south] = sides;
  // The upper floor of boards stands a hand's breadth out over the lower one.
  for (const e of sides) { field(f, along(e), LOW, 0, e.len, FOOT, MID); ledge(f, along(e), BOARDS, -0.15, e.len + 0.15, MID, EAVE, 0.15); }
  const up = (e, t, w = 0.95) => { f.block(...at(e, t, 0.14), ...e.n, w + 0.36, 3.15, 4.65, 0.04, PINK); f.window(...at(e, t), ...e.n, 3.33, w, 1.14, { ...pane, proud: 0.19, bars: [0, 0] }); };
  const low = (e, t, w = 2.3) => open(p, e, t, 0.75) && f.window(...at(e, t), ...e.n, 0.75, w, 1.15, { ...pane, bars: [2, 0] });
  const F = (x) => (front.a[0] < front.b[0] ? x + 19.65 : 19.65 - x);
  const row = [-18, -16.7, -15.4, -14.1, -10.4, -9.1, -7.8, -6.5, 3.7, 5, 6.4, 7.7, 8.9, 12, 13.3, 16.5, 17.6, 18.7];
  for (const x of row) up(front, F(x)); for (const x of [-17, -13, -9, -5.4, -1.6]) low(front, F(x));
  for (const i of range(13)) up(back, 2 + i * 2.95); for (const i of range(6)) low(back, 4 + i * 6.2);
  for (const e of [north, south]) for (const t of [2, 3.4, 7.9, 9.3]) up(e, t); low(south, 3); low(south, 8.2);
  for (const e of sides) joints(f, { ...e, a: at(e, 0, 0.15), b: at(e, e.len, 0.15) }, MID, EAVE - 0.16, JOINT, (e === front ? row.map(F) : e === back ? range(13).map((i) => 2 + i * 2.95) : [2, 3.4, 7.9, 9.3]).map((t) => [t, 1.4, 3.15, 1.5]), 1.2);
  saddle(f, LONG, EAVE + 0.1, EAVE + 1.6, ORANGE, BOARDS, WHITE, 0.6);
  p.block(14.2, 15.9, FOOT, EAVE, 0, 0.45, BOARDS); f.quad(DARK, [14.7, 4, 0.47], [15.3, 4, 0.47], [15.3, 4.6, 0.47], [14.7, 4.6, 0.47], [0, 0, 1]);
  p.block(14.4, 15.6, EAVE + 0.1, EAVE + 0.75, -1.4, -0.4, ORANGE); p.limb([15, EAVE + 0.7, -0.9], [15, EAVE + 1.15, -0.9], 0.28, 0.28, JOINT, 8); p.block(-13.4, -12.8, EAVE + 1, EAVE + 2.2, -6, -5.4, ORANGE);
  // The covered stair: a landing on the upper floor, a flight down to the north, a pink door under a small roof.
  const d0 = 0.15, d1 = 1.55, side = (hex, pts, z, n = 1) => { for (let i = 1; i + 1 < pts.length; i++) f.tri(hex, [...pts[0], z], [...pts[i], z], [...pts[i + 1], z], [0, 0, n]); };
  const top = EAVE - 0.05, x0 = -3.1, x1 = -0.9, x2 = 3, x3 = 5.6, door = 2.3;
  for (const [z, n] of [[d1, 1]]) {
    side(BOARDS, [[x0, 2.35], [x1, 2.35], [x1, 3.35], [x0, 3.35]], z, n); side(GLASS, [[x0, 3.35], [x1, 3.35], [x1, 4.5], [x0, 4.5]], z, n); side(BOARDS, [[x0, 4.5], [x1, 4.5], [x1, top], [x0, top]], z, n);
    side(BOARDS, [[x1, 2.35], [x2, FOOT], [x2, 0.95], [x1, 3.35]], z, n); side(GLASS, [[x1, 3.35], [x2, 0.95], [x2, 2], [x1, 4.5]], z, n); side(BOARDS, [[x1, 4.5], [x2, 2], [x2, door], [x1, top]], z, n);
  }
  for (const x of [x0 + 0.05, -2, x1]) f.block(x, d1, 0, 1, 0.1, 2.35, top, 0.04, WHITE);
  for (const i of [1, 2, 3]) { const t = i / 3, x = x1 + (x2 - x1) * t; f.block(x - 0.05, d1, 0, 1, 0.08, 3.35 - 2.4 * t, 4.5 - 2.5 * t, 0.04, i === 3 ? WHITE : PINK); }
  f.quad(BOARDS, [x0, 2.35, d0], [x0, 2.35, d1], [x0, top, d1], [x0, top, d0], [-1, 0, 0]);
  f.quad(LOW, [x0, 2.35, 0], [x1, 2.35, 0], [x1, 2.35, d1], [x0, 2.35, d1], DOWN); f.quad(LOW, [x1, 2.35, 0], [x2, FOOT, 0], [x2, FOOT, d1], [x1, 2.35, d1], [-1, -1, 0]);
  const cover = (a, ya, b, yb) => { const z = d1 + 0.3; f.quad(ORANGE, [a, ya + 0.12, 0], [b, yb + 0.12, 0], [b, yb + 0.12, z], [a, ya + 0.12, z], UP); f.quad(WHITE, [a, ya, z], [b, yb, z], [b, yb + 0.12, z], [a, ya + 0.12, z], [0, 0, 1]); f.quad(WHITE, [a, ya, 0], [b, yb, 0], [b, yb, z], [a, ya, z], DOWN); };
  cover(x0 - 0.2, top, x1, top); cover(x1, top, x2, door); cover(x2, door, x3 + 0.2, door);
  f.quad(WHITE, [x0 - 0.2, top, 0], [x0 - 0.2, top, d1 + 0.3], [x0 - 0.2, top + 0.12, d1 + 0.3], [x0 - 0.2, top + 0.12, 0], [-1, 0, 0]); f.quad(WHITE, [x3 + 0.2, door, 0], [x3 + 0.2, door, d1 + 0.3], [x3 + 0.2, door + 0.12, d1 + 0.3], [x3 + 0.2, door + 0.12, 0], [1, 0, 0]);
  p.block(x2, x3, FOOT, door, 0, 0.9, BOARDS); f.quad(BOARDS, [x2, FOOT, 0.9], [x2, FOOT, d1], [x2, door, d1], [x2, door, 0.9], [1, 0, 0]);
  f.quad(PINK, [x2 + 0.6, 0, 0.92], [x3 - 0.3, 0, 0.92], [x3 - 0.3, 2.15, 0.92], [x2 + 0.6, 2.15, 0.92], [0, 0, 1]);
  for (const x of [x2 + 0.75, x2 + 1.6]) f.quad(GLASS, [x, 0.25, 0.94], [x + 0.55, 0.25, 0.94], [x + 0.55, 2, 0.94], [x, 2, 0.94], [0, 0, 1]);
}

const BLOCK = rect(-17.25, 17.25, -16.5, -0.35), OFFICE = 13.4;
/** The yard's office. x runs north, z out of its long side above the slipway, y = 0 lies 13.5 m above the quay. */
function office(p, f) {
  const sides = edges(BLOCK), [west, north, east, south] = sides, floor = OFFICE / 4;
  const band = (e, y, n, from, to) => { // one storey's row of windows, close together between two dark lines
    const step = (to - from) / n, P = along(e);
    ledge(f, P, FRAME, from, to, y + 0.83, y + 0.95, 0.09); ledge(f, P, FRAME, from, to, y + 2.52, y + 2.66, 0.14);
    for (const i of range(n)) if (open(p, e, from + (i + 0.5) * step, y + 1.02)) f.window(...at(e, from + (i + 0.5) * step), ...e.n, y + 1.02, step - 0.55, 1.42, { frame: FRAME, fw: 0.06, out: 0.03, depth: 0.14, bars: [0, 0], lit: 0.5 });
  };
  for (const e of sides) field(f, along(e), YELLOW, 0, e.len, FOOT, OFFICE);
  for (const k of range(4)) { band(east, k * floor, 21, 0.4, east.len - 0.4); band(west, k * floor, 21, 0.4, west.len - 0.4); band(south, k * floor, 8, 1.2, south.len - 1.2); band(north, k * floor, 4, 5, 11.5); }
  // One floor of brick along both sides, under brown felt.
  for (const [x0, x1, z0, z1, y] of [[-9.1, 17.4, -0.35, 4.8, 3], [-8.4, 9.6, -21.9, -16.5, 3.4]]) {
    const es = edges(rect(x0, x1, z0, z1)), out = z0 > -1 ? 2 : 0;
    es.forEach((e, i) => { if (i === (out ? 0 : 2)) return; field(f, along(e), YELLOW, 0, e.len, FOOT - 1, y); ledge(f, along(e), FRAME, -0.25, e.len + 0.25, y - 0.05, y + 0.12, 0.25); });
    f.quad(FELT, [x0, y + 0.1, z0], [x1, y + 0.1, z0], [x1, y + 0.1, z1], [x0, y + 0.1, z1], UP);
    band(es[out], -0.15, Math.round((x1 - x0) / 1.4), 0.3, x1 - x0 - 0.3);
  }
  // The copper ledge, the set-back top floor of glass and copper, and its roof.
  const g = rect(-17.6, 17.6, -16.85, 0), upper = rect(-14.6, 15.8, -15.2, -1.6), lip = rect(-15.3, 16.2, -15.6, -1.2), H = OFFICE + 2.35;
  for (const e of edges(g)) { field(f, along(e), GREEN, 0, e.len, OFFICE - 0.05, OFFICE + 0.2); }
  f.quad(GREEN, ...g.map(([x, z]) => [x, OFFICE + 0.2, z]), UP); f.quad(FRAME, ...g.map(([x, z]) => [x, OFFICE - 0.05, z]), DOWN);
  for (const e of edges(upper)) {
    const P = along(e), n = Math.round(e.len / 1.6), step = e.len / n;
    field(f, P, GREEN, 0, e.len, OFFICE + 0.2, H);
    for (const i of range(n)) f.window(...at(e, (i + 0.5) * step), ...e.n, OFFICE + 0.65, step - 0.45, 1.45, { frame: DARK, fw: 0.05, out: 0.03, depth: 0.08, bars: [0, 0], lit: 0.5 });
  }
  for (const e of edges(lip)) field(f, along(e), GREEN, 0, e.len, H, H + 0.22);
  f.quad(GREEN, ...lip.map(([x, z]) => [x, H, z]), DOWN); f.tri(GREEN, ...[0, 1].map((i) => [lip[i][0], H + 0.22, lip[i][1]]), [0.4, H + 0.6, -8.4], UP);
  for (const i of [1, 2, 3]) f.tri(GREEN, ...[i, (i + 1) % 4].map((k) => [lip[k][0], H + 0.22, lip[k][1]]), [0.4, H + 0.6, -8.4], UP);
  p.block(7.5, 11, H, H + 1.1, -9.5, -4, GREEN); p.block(4, 5, H, H + 1.4, -5.4, -4.4, DARK);
  for (const [x, z, h] of [[-14.9, -1.9, 3.6], [13.6, -11, 3], [13.8, -6.4, 3.2]]) p.limb([x, H - 0.2, z], [x, H + h, z], 0.09, 0.07, WHITE, 6);
  // The southern end: dark balconies on three floors, a round pale stair tower at the corner.
  const t0 = south.a[1] < south.b[1] ? 4.2 : 16.15 - 13.2, P = along(south);
  for (const k of [1, 2, 3]) { const y = k * floor; ledge(f, P, DARK, t0, t0 + 9, y - 0.1, y + 0.06, 1.15); ledge(f, P, DARK, t0, t0 + 9, y + 0.98, y + 1.05, 1.15, 1.08); for (const i of range(31)) { const t = t0 + i * 0.3; field(f, P, DARK, t - 0.02, t + 0.02, y + 0.06, y + 0.98, 1.12); } }
  p.prism(range(16).map((i) => [-19.1 + 1.6 * Math.cos((i * Math.PI) / 8), -13.7 + 1.6 * Math.sin((i * Math.PI) / 8)]), FOOT, OFFICE + 0.3, TOWER, TOWER);
}

const HOUSE = rect(-11.2, 11.2, -12.9, 0), GABLE = [-4.7, 6.8];
/** The manager's house. x runs north, z out of the side with the broad gable, y = 0 lies 15.2 m above the quay. */
function manager(p, f) {
  const EAVE = 7, sides = edges(HOUSE), [west, north, east, south] = sides, X = (x) => (east.a[0] < east.b[0] ? x + 11.2 : 11.2 - x), rise = 2.9, slope = rise / 6.45;
  const win = (e, t, y, w = 1.15, h = 1.75) => f.window(...at(e, t), ...e.n, y, w, h, { frame: TRIM, bar: TRIM, fw: 0.12, out: 0.06, depth: 0.12, bars: [1, 2], lit: 0.5 });
  for (const e of sides) { field(f, along(e), TIMBER, 0, e.len, 0.5, EAVE); ledge(f, along(e), STONE, 0, e.len, FOOT, 0.55, 0.08); ledge(f, along(e), TRIM, 0, e.len, 3.55, 3.75, 0.05); }
  for (const y of [1.15, 4.3]) {
    for (const x of [-9.6, -7.6, -5.8, -2.6, 0.2, 2, 4.8, 8, 9.9]) win(east, X(x), y);
    for (const t of [2, 4.6, 8.3, 10.9]) { win(north, t, y); win(south, t, y); }
    for (const x of [-10, -0.9, 1.6, 10]) win(west, x + 11.2, y);
  }
  // Pale sheet on a saddle, and the broad gable across it.
  saddle(f, [-11.2, 11.2, -12.9, 0], EAVE, EAVE + rise, SHEET, TIMBER, TRIM, 0.6);
  const [g0, g1] = GABLE, m = (g0 + g1) / 2, half = (g1 - g0) / 2, tip = EAVE + 0.55 + half * slope, d = 0.12, q = 0.6;
  f.quad(TIMBER, [g0, EAVE - 0.3, d], [g1, EAVE - 0.3, d], [g1, EAVE + 0.55, d], [g0, EAVE + 0.55, d], [0, 0, 1]); f.tri(TIMBER, [g0, EAVE + 0.55, d], [g1, EAVE + 0.55, d], [m, tip, d], [0, 0, 1]);
  f.quad(TIMBER, [g0, EAVE - 0.3, 0], [g1, EAVE - 0.3, 0], [g1, EAVE - 0.3, d], [g0, EAVE - 0.3, d], DOWN);
  for (const s of [-1, 1]) {
    const x = m + s * (half + q), y = EAVE + 0.55 - q * slope, w = m + s * half, back = -7.2;
    f.quad(SHEET, [x, y + 0.14, d + q], [m, tip + 0.14, d + q], [m, tip + 0.14, back], [x, y + 0.14, back], [s * 0.4, 1, 0]);
    f.quad(TRIM, [x, y, d + q], [m, tip, d + q], [m, tip, back], [x, y, back], DOWN); f.quad(TRIM, [x, y, d + q], [m, tip, d + q], [m, tip + 0.14, d + q], [x, y + 0.14, d + q], [0, 0, 1]); f.quad(TRIM, [x, y, d + q], [x, y, back], [x, y + 0.14, back], [x, y + 0.14, d + q], [s, 0, 0]);
    f.quad(TIMBER, [w, EAVE - 0.3, d], [w, EAVE - 0.3, -2], [w, EAVE + 0.55, -2], [w, EAVE + 0.55, d], [s, 0, 0]);
  }
  for (const x of [m - 1.9, m + 1.9]) f.window(x, d, 0, 1, EAVE + 0.35, 1.3, 1.2, { frame: TRIM, bar: TRIM, fw: 0.1, out: 0.05, depth: 0.1, bars: [1, 1], lit: 0.4 });
  // Two half-round stair towers on the far side.
  for (const x of [-6, 6]) {
    const n = 10, r = 1.9, V = range(n + 1).map((i) => [x + r * Math.cos((Math.PI * i) / n), -12.9 - 2.3 * Math.sin((Math.PI * i) / n)]), H = EAVE + 0.7;
    for (const i of range(n)) { const [a, b] = [V[i], V[i + 1]], o = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 + 12.9]; f.quad(TIMBER, [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], o); f.tri(SHEET, [a[0], H, a[1]], [b[0], H, b[1]], [x, H + 0.9, -11.5], UP); if (i % 3 === 1) f.window((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...(([u, , v]) => [u / Math.hypot(u, v), v / Math.hypot(u, v)])(o), 4, 0.45, 1.5, { frame: TRIM, fw: 0.06, out: 0.04, bars: [0, 1] }); }
    for (const s of [-1, 1]) f.quad(TIMBER, [x + s * r, EAVE - 0.3, -12.9], [x, EAVE, -11.5], [x, H + 0.9, -11.5], [x + s * r, H, -12.9], [s, 0, 1]);
  }
  for (const x of [8.2, 1.8, -3.9]) { p.block(x - 0.35, x + 0.35, EAVE + rise - 0.6, EAVE + rise + 1, -7, -6.1, SEAM); p.block(x - 0.45, x + 0.45, EAVE + rise + 1, EAVE + rise + 1.12, -7.1, -6, SHEET); }
  for (const e of sides) joints(f, e, 0.55, EAVE - 0.35, SEAM, f.holes(e), 0.56);
}

export default [
  { name: 'The long house by the slipway, Lindholmen', at: [-1958, 425], origin: [-1951.9, 424.3], heading: 94.96, door: [4.6, 2.5], solids: [rect(-0.9, 5.6, 0, 1.55)], build: longHouse },
  { name: 'The yard office on Skateberget, Lindholmen', at: [-2024, 366], origin: [-2015.95, 365.75], heading: 95.05, sea: 15.5, solids: [rect(-20.7, -17.2, -15.3, -12.1)], build: office },
  { name: 'The manager\'s house on Skateberget, Lindholmen', at: [-2022, 431], origin: [-2015.75, 430.8], heading: 87.7, sea: 17.2, build: manager },
];
