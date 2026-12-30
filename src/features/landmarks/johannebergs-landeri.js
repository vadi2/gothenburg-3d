// Johannebergs landeri, the old manor on its terrace above Korsvägen: a north wing whose gable looks over the square behind a veranda of two floors, an east wing
// that runs on from it to the south, and across a small yard the separate wing of 1921. Pale boards with battens, dark red-brown sashes, low roofs of brown-red tiles.
// Outlines and eaves: the city's base map; roofs, chimneys and roof windows: its aerial photo of 2025; walls, veranda, doors and rafter ends: three photos in the city's
// report on Korsvägen (all looked at only). Guesses: the ridges (from the slope of the gables in the photos), the west end, the yard side of the two older wings.
// Local frame: x to the north along the square, z towards it, from the north-eastern corner of the roof.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect, wall } from './facade.js';

const BOARD = paint('#d7d2cb', 'battens'), CREAM = paint('#dedccb', 'battens'), TRIM = paint('#e2deda', 0), SASH = paint('#5a2e29', 0), DOOR = paint('#5b2a27', 'wood'), TILE = paint('#97604d', 'tile'), RIDGE = paint('#a8745f', 0), SHEET = paint('#6f7374', 'roofing');
const STONE = paint('#6b6863', 'rubble'), FOOT = paint('#8a8781', 'granite'), CHIMNEY = paint('#cfc8bd', 'ochre'), IRON = paint('#2b2d2c', 0), FLOOR = paint('#8d8a84', 0), LAMP = paint('#ffe2ae', 42);

// Roof: u along the ridge, v across it; y is the height of the eaves, over the wall by `out` along them and `ends` at the gables.
const NORTH = { along: 'z', u: [-23.3, 0], v: [-13.1, 0], y: 7.4, rise: 2.6, out: 0.8, ends: 0.5 };
const EAST = { along: 'x', u: [-32, -12.4], v: [-8.6, 2.3], y: 6, rise: 2.2, out: 0.7, ends: 0.5 };
const WING = { along: 'x', u: [-33.6, -14.9], v: [-28.3, -18.8], y: 7.2, rise: 2.7, out: 0.5, ends: 0.4 };
const body = ({ along, u, v, out, ends }) => { const a = [u[0] + ends, u[1] - ends], b = [v[0] + out, v[1] - out]; return along === 'x' ? rect(...a, ...b) : rect(...b, ...a); };
const [N, E, S] = [NORTH, EAST, WING].map(body), VERANDA = rect(-12.5, -1.3, -0.6, 2.1), PORCH = 0.05, WEST = rect(-11.2, -1.8, -26.7, -23);

export default [
  { name: 'Johannebergs landeri', at: [1130.2, 1206.6], origin: [1132.6, 1196.4], heading: 112.85, sea: 15, door: [1, -8.5], fine: true, open: true, solids: [N, E, VERANDA, WEST], build: manor },
  { name: 'Johannebergs landeri, the wing of 1921', at: [1119, 1229], origin: [1132.6, 1196.4], heading: 112.85, sea: 15, door: [-24.2, -18], open: true, solids: [S], build: wing },
];

/** Low roof of tiles on two gables, with its underside, boards along the edges and, where `rafters`, a carved rafter end every 0.6 m; `cut` ends its front slope early. */
function saddle(p, f, h, rafters = [], past = h.u[1]) {
  const { u: [u0, u1], v: [v0, v1], y, rise } = h, m = (v0 + v1) / 2, P = (u, v, k = 0) => { const q = y + k + rise * (1 - Math.abs(v - m) / (m - v0)); return h.along === 'x' ? [u, q, v] : [v, q, u]; }, N = (u, n, v) => (h.along === 'x' ? [u, n, v] : [v, n, u]);
  for (const [v, s] of [[v0, -1], [v1, 1]]) {
    f.quad(TILE, P(u0, v), P(u1, v), P(u1, m), P(u0, m), N(0, 1, 0)); f.quad(TRIM, P(u0, v, -0.14), P(u1, v, -0.14), P(u1, m, -0.14), P(u0, m, -0.14), N(0, -1, 0));
    f.quad(TRIM, P(u0, v, -0.2), P(u1, v, -0.2), P(u1, v, 0.02), P(u0, v, 0.02), N(0, 0, s));
    for (const [u, t] of [[u0, -1], [u1, 1]]) f.quad(TRIM, P(u, v, -0.24), P(u, m, -0.24), P(u, m, 0.03), P(u, v, 0.03), N(t, 0, 0));
    if (rafters.includes(s)) for (let u = u0 + 0.5; u < u1; u += 0.6) { const [x, , z] = P(u, v - s * h.out), n = N(0, 0, s); f.fine.block(x, z, n[0], n[2], 0.13, y - 0.32, y - 0.13, h.out - 0.1, TRIM); f.fine.block(x + n[0] * (h.out - 0.24), z + n[2] * (h.out - 0.24), n[0], n[2], 0.09, y - 0.46, y - 0.32, 0.09, TRIM); }
  }
  p.limb(P(u0, m, 0.03), P(past, m, 0.03), 0.11, 0.11, RIDGE, 6);
}
/** Walls up to the roof, in boards, with a flat band between the floors; the gables too. */
function shell(f, h, ring, drop, band, hexOf) {
  const k = h.rise / ((h.v[1] - h.v[0]) / 2), top = h.y + k * h.out - 0.1;
  for (const e of edges(ring)) {
    const hex = hexOf(e), gable = Math.abs(h.along === 'x' ? e.n[0] : e.n[1]) > 0.9; wall(f, e, -drop, top, hex); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.06, band, band + 0.22, 0.03, TRIM);
    if (gable) { const [x, z] = at(e, e.len / 2); f.tri(hex, [e.a[0], top, e.a[1]], [e.b[0], top, e.b[1]], [x, top + (k * e.len) / 2, z], [e.n[0], 0, e.n[1]]); }
    for (const t of [0.09, e.len - 0.09]) f.block(...at(e, t), ...e.n, 0.18, 0, top, 0.04, TRIM);
  }
}
/** Sash window in a pale surround; `shelf`: with the carved shelf over it that the oldest wings have. */
function sash(f, e, t, y, w, h, shelf = false, bars = [1, 2]) {
  f.window(...at(e, t), ...e.n, y, w, h, { frame: TRIM, fw: 0.13, out: 0.05, bar: SASH, bars, lit: 0.5, depth: 0.1 });
  if (shelf) { f.block(...at(e, t), ...e.n, w + 0.5, y + h + 0.3, y + h + 0.38, 0.2, TRIM); f.block(...at(e, t), ...e.n, w + 0.3, y + h + 0.12, y + h + 0.3, 0.07, TRIM); }
}
const above = (p, e, t, y) => y > p.ground(...at(e, t, 0.6)) + 0.35;
const spread = (len, n) => Array.from({ length: n }, (_, i) => (len * (i + 0.5)) / n);

function manor(p, f, drop) {
  const [, north, front, south] = edges(N), ef = edges(E)[2];
  shell(f, NORTH, N, drop, 2.75, () => BOARD); shell(f, EAST, E, drop, 2.65, (e) => (e.n[0] < -0.9 ? CREAM : BOARD)); saddle(p, f, NORTH, [1]); saddle(p, f, { ...EAST, u: [EAST.u[0], -12.45] }, [1], -10.4);
  { const m = -3.15, y = 8.2; f.quad(TILE, [-12.5, y, m], [-10.4, y, m], [-10.4, 7.13, -0.5], [-12.5, 7.13, -0.5], [0, 1, 0]); f.quad(TILE, [-12.5, y, m], [-10.4, y, m], [-10.4, 6, -8.6], [-12.5, 6, -8.6], [0, 1, 0]); } // the east roof runs into the north one
  for (const r of [N, E]) for (const e of edges(r)) if (e !== south) { // rough grey stone where the ground falls
    const n = Math.ceil(e.len / 2); for (let i = 0; i < n; i++) { const [a, b] = [(e.len * i) / n, (e.len * (i + 1)) / n], y = Math.min(p.ground(...at(e, a, 0.4)), p.ground(...at(e, b, 0.4))) < -0.35 ? -0.1 : 0; if (y) f.block(...at(e, (a + b) / 2), ...e.n, b - a, -drop, y, 0.06, FOOT); }
  }
  // North side, down the path: tall windows upstairs, lower ones below, a row of small pairs under the eaves, two doors
  const T = spread(north.len, 9), doors = { 5: 1.05, 3: 1.5 }; // from the square (t = 0) or from the west: rect()'s right side runs from the front to the back or the other way
  const z = (t) => at(north, t)[1], order = z(0) < z(1) ? (i) => i : (i) => T.length - 1 - i;
  T.forEach((t, i) => {
    const k = order(i); sash(f, north, t, 3.4, 1.15, 1.95, true); if (k % 2) for (const s of [-0.35, 0.35]) f.window(...at(north, t + s), ...north.n, 6.25, 0.5, 0.62, { frame: TRIM, fw: 0.07, out: 0.03, bar: SASH, bars: [0, 0], lit: 0.3 });
    const g = p.ground(...at(north, t, 0.6));
    if (doors[k]) { f.door(...at(north, t), ...north.n, g + 2.25, doors[k], { frame: TRIM, fw: 0.12, glass: DOOR, bars: [1, 1], door: true }); if (k === 5) canopy(p, f, at(north, t), g); }
    else if (above(p, north, t, 0.35)) sash(f, north, t, 0.35, 1.1, 1.45, false, [1, 1]);
  });
  for (const t of spread(ef.len, 7)) { sash(f, ef, t, 3.45, 1.1, 1.75, false); if (above(p, ef, t, 0.4)) sash(f, ef, t, 0.4, 1.1, 1.3, false, [1, 1]); } // towards the square
  for (const [e, n] of [[edges(E).find((q) => q.n[0] < -0.9), 2]]) { for (const t of spread(e.len, n)) { sash(f, e, t, 3.45, 1.1, 1.75); if (above(p, e, t, 0.4)) sash(f, e, t, 0.4, 1.1, 1.3, false, [1, 1]); } f.window(...at(e, e.len / 2), ...e.n, 6.75, 0.6, 0.6, { frame: TRIM, fw: 0.09, out: 0.04, bar: SASH, bars: [1, 0] }); }
  { const yard = edges(E).find((q) => q.n[1] < -0.9), inner = edges(N).find((q) => q.n[0] < -0.9); // the yard's two sides
    spread(yard.len, 7).forEach((t, i) => { sash(f, yard, t, 3.45, 1.1, 1.75); const g = p.ground(...at(yard, t, 0.6)); if (i === 3) f.door(...at(yard, t), ...yard.n, g + 2.2, 1.1, { frame: TRIM, fw: 0.12, glass: DOOR, bars: [1, 1], door: true }); else if (above(p, yard, t, 0.45)) sash(f, yard, t, 0.45, 1.1, 1.3, false, [1, 1]); });
    for (const x of [-20.6, -17.6, -14.6, -11.4]) f.window(inner.a[0], x, -1, 0, 3.4, 1.15, 1.95, { frame: TRIM, fw: 0.13, out: 0.05, bar: SASH, bars: [1, 2], lit: 0.5 }); }
  // the lower part at the west end
  { const top = 5.8; for (const e of edges(WEST)) wall(f, e, -drop, top, BOARD); const lip = p.grow(WEST, 0.4); f.slope(lip, rect(-11.4, -1.6, -23.2, -22.9), 5.8, 6.7, TILE); for (const e of edges(lip)) f.quad(TRIM, [e.a[0], 5.62, e.a[1]], [e.b[0], 5.62, e.b[1]], [e.b[0], 5.82, e.b[1]], [e.a[0], 5.82, e.a[1]], [e.n[0], 0, e.n[1]]);
    const e = edges(WEST).find((q) => q.n[1] < -0.9); for (const t of spread(e.len, 4)) sash(f, e, t, 3.4, 1.1, 1.6); }
  veranda(p, f, drop, front);
  for (const x of [-15.8, -24.8]) { f.chimney(x, -3.1, 7.6, 9.6, 0.9, 0.7, CHIMNEY); }
  for (let i = 0; i < 6; i++) roofWindow(f, -2.7, -18.2 + i * 2.24);
}

/** Skylight on the north slope of the north wing. */
function roofWindow(f, x, z) { const Y = (a) => 7.4 + (2.6 * -a) / 6.55 + 0.07, q = (hex, d, k) => f.quad(hex, [x - 0.5 - d, Y(x - 0.5 - d) + k, z - 0.4 - d], [x + 0.5 + d, Y(x + 0.5 + d) + k, z - 0.4 - d], [x + 0.5 + d, Y(x + 0.5 + d) + k, z + 0.4 + d], [x - 0.5 - d, Y(x - 0.5 - d) + k, z + 0.4 + d], [0.3, 1, 0]); q(SHEET, 0.12, 0); q(PANE, 0, 0.02); }
const PANE = paint('#8a99a1', 'pane');

/** Small gabled roof over the door down the path, on two brackets, and a lantern beside it. */
function canopy(p, f, [x, z], g) {
  const y = g + 2.55, d = 0.95, w = 1.15, o = 0.45; for (const s of [-1, 1]) { f.quad(SHEET, [x, y, z + s * w], [x + d, y, z + s * w], [x + d, y + o, z], [x, y + o, z], [0, 1, s * 0.4]); f.quad(TRIM, [x, y - 0.06, z + s * w], [x + d, y - 0.06, z + s * w], [x + d, y + o - 0.06, z], [x, y + o - 0.06, z], [0, -1, 0]); p.limb([x, y - 0.75, z + s * (w - 0.2)], [x + d - 0.1, y - 0.03, z + s * (w - 0.2)], 0.05, 0.05, TRIM, 4); }
  f.tri(TRIM, [x + d - 0.02, y, z - w], [x + d - 0.02, y, z + w], [x + d - 0.02, y + o, z], [1, 0, 0]);
  p.limb([x, g + 2.35, z + 1.55], [x + 0.4, g + 2.4, z + 1.55], 0.02, 0.02, IRON, 4); p.box(0.18, 0.28, 0.18, LAMP, x + 0.4, g + 2.18, z + 1.55); p.box(0.24, 0.05, 0.24, IRON, x + 0.4, g + 2.35, z + 1.55);
}

/** Before the gable: open below behind white posts on a wall of rough stone, five bays of glass over a plain parapet above; over its roof the half-round window. */
function veranda(p, f, drop, front) {
  const [x0, x1, z0, z1] = [-12.5, -1.3, -0.5, 2.1], W = x1 - x0, UP = 3, SILL = 3.85, TOP = 5.85, bay = W / 5;
  f.walls(rect(x0 - 0.3, x1 + 0.3, z0, z1 + 0.3), -drop, PORCH, STONE); f.quad(FLOOR, [x0 - 0.3, PORCH, z0], [x1 + 0.3, PORCH, z0], [x1 + 0.3, PORCH, z1 + 0.3], [x0 - 0.3, PORCH, z1 + 0.3], [0, 1, 0]);
  for (let i = 0; i < 6; i++) p.box(0.24, UP - PORCH, 0.24, TRIM, x0 + 0.12 + (i * (W - 0.24)) / 5, (UP + PORCH) / 2, z1 - 0.12);
  for (let i = 0; i < 5; i++) { const x = x0 + (i + 0.5) * bay, t = Math.abs(x - front.a[0]); if (i === 2) f.door(x, front.a[1], 0, 1, 2.35, 1.3, { frame: TRIM, fw: 0.12, glass: DOOR, bars: [1, 1], panes: true, door: true, foot: PORCH }); else sash(f, front, t, 0.75, 1.15, 1.5, false, [1, 1]); }
  p.limb([x0 + 0.1, 0.95, z1 - 0.12], [x1 - 0.1, 0.95, z1 - 0.12], 0.035, 0.035, TRIM, 4);
  const box = rect(x0, x1, z0, z1); f.quad(TRIM, [x0, UP, z0], [x1, UP, z0], [x1, UP, z1], [x0, UP, z1], [0, -1, 0]); f.walls(box, UP, SILL, TRIM); f.walls(box, TOP, 6.12, TRIM); f.band(box, UP, UP + 0.12, 0.05, TRIM); f.band(box, SILL - 0.05, SILL + 0.05, 0.07, TRIM);
  f.walls(box, SILL, TOP, TRIM);
  for (const e of edges(box)) if (e.n[1] > -0.5) { const n = e.len > 5 ? 5 : 1, w = e.len / n; for (let i = 0; i < n; i++) f.window(...at(e, (i + 0.5) * w), ...e.n, SILL + 0.1, w - 0.3, TOP - SILL - 0.16, { frame: TRIM, fw: 0.06, out: 0.03, bar: TRIM, bars: [2, 1], lit: 0.8, depth: 0.08 }); }
  const a = x0 - 0.35, b = x1 + 0.35; f.quad(SHEET, [a, 6.12, 2.45], [b, 6.12, 2.45], [b, 6.55, z0], [a, 6.55, z0], [0, 1, 0.2]); f.quad(TRIM, [a, 6.0, 2.45], [b, 6.0, 2.45], [b, 6.14, 2.45], [a, 6.14, 2.45], [0, 0, 1]); f.quad(TRIM, [a, 6.02, 2.45], [b, 6.02, 2.45], [b, 6.02, z0], [a, 6.02, z0], [0, -1, 0]);
  for (const [x, s] of [[a, -1], [b, 1]]) f.quad(TRIM, [x, 6.0, 2.45], [x, 6.0, z0], [x, 6.55, z0], [x, 6.14, 2.45], [s, 0, 0]);
  f.window((x0 + x1) / 2 + 0.35, front.a[1], 0, 1, 6.85, 4.3, 1.55, { frame: TRIM, fw: 0.16, out: 0.06, bar: SASH, bars: [5, 1], arch: 1.5, lit: 0.4 });
}

/** The wing of 1921: five windows over a door with two on each side, a half-round window in each gable. */
function wing(p, f, drop) {
  shell(f, WING, S, drop, 3.35, (e) => (Math.abs(e.n[0]) > 0.9 ? CREAM : BOARD)); saddle(p, f, WING);
  for (const e of edges(S)) {
    const long = e.len > 10, T = spread(e.len, long ? 5 : 2);
    f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, Math.min(p.ground(...at(e, 0, 0.4)), p.ground(...at(e, e.len, 0.4))) + 0.35, 0.05, FOOT);
    T.forEach((t, i) => { sash(f, e, t, 4.1, 1.15, 1.6); const g = p.ground(...at(e, t, 0.6)); if (long && i === 2 && e.n[1] > 0) f.door(...at(e, t), ...e.n, g + 2.35, 1.3, { frame: TRIM, fw: 0.14, glass: DOOR, bars: [1, 1], panes: true, door: true }); else sash(f, e, t, Math.max(1.3, g + 0.6), 1.15, 1.5); });
    if (!long) f.window(...at(e, e.len / 2), ...e.n, 7.75, 1.5, 0.75, { frame: TRIM, fw: 0.12, out: 0.05, bar: SASH, bars: [2, 0], arch: true });
  }
}
