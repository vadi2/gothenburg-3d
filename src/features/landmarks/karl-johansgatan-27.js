// Karl Johansgatan 27 beside the old brewery Kronan: offices on four floors over shops, rebuilt inside and out in 1990. White sheet in bands and blue bands of windows in fours,
// piers of grey-green stone between the shop windows, a low hipped roof of pale sheet that leans far out over a dark soffit, with solar panels (2025).
// The street front: a photo of an office advert, square on, measured against the city's survey (outline, eaves). Roof and panels: the city's aerial photo of 2025.
// Guess: the long sides and the back go on as the front does (the aerial shows the same blue and white there).
// Local frame: x along the street from the western corner, z towards the street, y = 0 at SEA metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, rect } from './facade.js';
import { edge } from './linne-row.js';

const flat = (hex) => paint(hex, 0);
const WHITE = flat('#dcdedd'), PALE = flat('#c3c6c5'), LINE = flat('#a9adae'), BLUE = flat('#6f8fae'), DEEP = flat('#5b7c9c'), STONE = paint('#74797a', 'granite'), RED = flat('#7c4840'), METAL = flat('#b9bbb8'), DARK = flat('#30343a');
const SHEET = paint('#b9c0c8', 'roofing'), BRIGHT = paint('#d3d7da', 'roofing'), SOFFIT = flat('#5d666b'), CELL = paint('#27313d', 'enamel'), CURB = flat('#9aa3a8');

const SEA = 5.4, W = 17.66, L = 49.4, RING = rect(0, W, -L, 0), HALL = 5.4; // the halls on both sides reach up to about HALL
const FLOORS = [5.45, 8.55, 11.65, 14.75], BLUE_UP = 1.65, EAVES = 16.35, OUT = 1.2, LIP = EAVES + 0.55, RIDGE = LIP + 3.6, HIP = 9.4;
const FOUR = [-1.88, -0.63, 0.63, 1.88]; // the windows of a group, 1.25 m apart

/** Height of the roof at x, z on the slope towards one of the long sides. */
const slope = (x) => LIP + ((RIDGE - LIP) * (W / 2 + OUT - Math.abs(x - W / 2))) / (W / 2 + OUT);

function build(p, f, drop) {
  const V = ([x, z], y) => [x, y, z];
  const put = (w, t0, t1, y0, y1, out, hex, to = f) => to.block(...at(w, (t0 + t1) / 2), ...w.n, t1 - t0, y0, y1, out, hex);
  const [back, east, street, west] = [edge([W, -L], [0, -L]), edge([W, 0], [W, -L]), edge([0, 0], [W, 0]), edge([0, -L], [0, 0])];
  let count = 0;
  f.walls(RING, HALL - 0.9, EAVES, BLUE); f.walls(RING, -drop, HALL - 0.9, STONE);

  for (const w of [street, back, east, west]) {
    const groups = w === street || w === back ? 3 : 8, step = (w.len - 0.1) / groups;
    put(w, 0, w.len, HALL - 0.9, HALL, 0.14, PALE);
    for (const [k, y] of FLOORS.entries()) {
      put(w, 0, w.len, y + 1.5, y + BLUE_UP, 0.1, DEEP);
      for (let g = 0; g < groups; g++) {
        const m = 0.05 + step * (g + 0.5);
        for (const d of FOUR) f.window(...at(w, m + d), ...w.n, y + 0.12, 0.92, 1.2, { frame: DEEP, fw: 0.07, out: 0.05, bars: [0, 0], depth: 0.08, glass: count++ % 6 ? UNLIT : ROOM });
        if (g) for (const s of [-0.42, 0.42]) put(w, 0.05 + step * g + s - 0.04, 0.05 + step * g + s + 0.04, y, y + 1.5, 0.07, DEEP, f.fine);
      }
      if (!k) continue;
      // The white band under a row of windows: panels with a rail on top; at the corners it is lower, over a slit of glass.
      const low = FLOORS[k - 1] + BLUE_UP;
      put(w, 1.8, w.len - 1.8, low, y - 0.05, 0.16, WHITE); put(w, 1.8, w.len - 1.8, y - 0.34, y - 0.28, 0.2, LINE, f.fine);
      for (let t = 3; t < w.len - 2; t += 1.2) put(w, t - 0.012, t + 0.012, low + 0.02, y - 0.36, 0.167, LINE, f.fine);
      for (const [a, b] of [[0, 1.8], [w.len - 1.8, w.len]]) { put(w, a, b, low, low + 0.68, 0.16, WHITE); f.window(...at(w, (a + b) / 2), ...w.n, low + 0.8, 0.95, 0.24, { frame: DEEP, fw: 0.05, out: 0.04, bars: [0, 0], depth: 0.06, glass: UNLIT }); }
    }
  }

  // The street floor: a white fascia, piers of stone with two thin red courses, shop windows, and the way in at the right.
  const g = (t) => p.ground(...at(street, t, 0.8)) + 0.04;
  put(street, 0, W, 3.75, 4.42, 0.3, WHITE); put(street, 12.15, 17.45, 3.72, 4.4, 0.42, WHITE);
  for (const [a, b] of [[0, 0.5], [5.72, 6.27], [11.6, 12.15], [17.4, W]]) { put(street, a, b, -drop, 3.75, 0.22, STONE); for (const y of [1.95, 2.65]) put(street, a - 0.01, b + 0.01, y, y + 0.09, 0.235, RED); }
  const pane = (t0, t1, y0, o = {}) => f.window(...at(street, (t0 + t1) / 2), 0, 1, y0, t1 - t0 - 0.14, 3.65 - y0, { frame: METAL, fw: 0.06, out: 0.03, bars: [0, 0], depth: 0.35, glass: ROOM, shop: true, ...o });
  const door = (t, y, wide) => f.window(...at(street, t), 0, 1, y, wide, 2.55, { frame: METAL, fw: 0.08, out: 0.04, bars: [1, 0], bar: METAL, depth: 0.3, glass: UNLIT });
  for (const [a, b] of [[3.35, 5.7], [6.3, 8.9], [8.95, 11.55]]) pane(a, b, Math.max(1.05, g(b) + 0.75));
  door(1.95, g(1.95), 1.8);
  const sill = Math.max(0.62, g(14.6) + 0.45);
  door(14.6, sill, 1.9); pane(12.2, 13.5, sill, { shop: false, glass: UNLIT }); pane(15.7, 17.35, sill, { shop: false, glass: UNLIT });
  for (let k = 0; k < 3; k++) { const y = sill - ((sill - g(14.6)) * k) / 3; put(street, 13.3, 16, -drop, y, 0.45 + 0.32 * k, STONE); }
  for (const t of [13.3, 16]) { const y = g(t); p.limb([t, y - 0.1, 1.15], [t, y + 0.95, 1.15], 0.025, 0.025, METAL, 6); p.limb([t, y + 0.95, 1.15], [t, sill + 0.95, 0.3], 0.025, 0.025, METAL, 6); }

  // The roof leans out over a dark soffit that rises to the gutter.
  const lip = rect(-OUT, W + OUT, -L - OUT, OUT), m = W / 2, A = [m, RIDGE, OUT - HIP], B = [m, RIDGE, -L - OUT + HIP], [x0, x1, z0, z1] = [-OUT, W + OUT, -L - OUT, OUT];
  const over = ([x, z]) => V([x ? x1 : x0, z ? z0 : z1], LIP - 0.18);
  for (const { a, b } of [street, east, back, west]) f.quad(SOFFIT, V(a, EAVES - 0.1), V(b, EAVES - 0.1), over(b), over(a), [0, -1, 0]);
  f.walls(lip, LIP - 0.18, LIP, CURB);
  f.quad(SHEET, [x0, LIP, z1], [x0, LIP, z0], B, A, [-1, 1, 0]); f.quad(SHEET, [x1, LIP, z1], [x1, LIP, z0], B, A, [1, 1, 0]);
  f.tri(BRIGHT, [x0, LIP, z1], [x1, LIP, z1], A, [0, 1, 1]); f.tri(SHEET, [x0, LIP, z0], [x1, LIP, z0], B, [0, 1, -1]);
  p.limb(A, B, 0.12, 0.12, CURB, 6);
  // A large slanted window in each hip.
  for (const [from, s] of [[z1, -1], [z0, 1]]) { const P = (x, d) => [x, LIP + ((RIDGE - LIP) * d) / HIP + 0.12, from + s * d]; f.quad(CURB, P(m - 2.1, 3), P(m + 2.1, 3), P(m + 1.1, 6.4), P(m - 1.1, 6.4), [0, 1, -s]); f.quad(DARK, ...[P(m - 1.85, 3.2), P(m + 1.85, 3.2), P(m + 0.95, 6.2), P(m - 0.95, 6.2)].map(([x, y, z]) => [x, y + 0.03, z]), [0, 1, -s]); }
  // Solar panels in rows that follow the slope: [side, from z, to z, panels up the slope].
  for (const [s, from, to, rows] of [[-1, -5.5, -20.5, 3], [-1, -22.5, -43, 3], [1, -17.5, -37.5, 4]]) for (let r = 0; r < rows; r++) for (let z = from; z > to; z -= 1.05) {
    const X = (d) => m + s * (W / 2 + 0.1 - d), a = X(1 + r * 1.75), b = X(1 + r * 1.75 + 1.65), y = (x) => slope(x) + 0.14;
    f.quad(CELL, [a, y(a), z], [b, y(b), z], [b, y(b), z - 0.98], [a, y(a), z - 0.98], [s * 0.35, 1, 0]);
  }
  p.box(1.5, 1.1, 3.4, CURB, m - 1.2, RIDGE - 0.2, -14); p.box(1.2, 1.7, 1.2, DARK, m - 1.9, RIDGE - 0.3, -20.6);
}

export default [{ name: 'Karl Johansgatan 27', at: [-2454.8, 1151.7], origin: [-2450.3, 1177.4], heading: 29.04, sea: SEA, door: [14.6, 1], fine: true, tall: 17, solids: [RING, rect(13.3, 16, 0, 1.09)], build }];
