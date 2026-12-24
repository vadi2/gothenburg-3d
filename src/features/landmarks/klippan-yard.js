// The houses round the old yard in Klippan: the anchor smithy of the 1770s, the low brick house behind it, and along Klippgatan the two brick
// rows and the pale house for the brewery's workers. Outlines from the map. The smithy follows the plan and photos in the building-care plan
// for Klippan of 2016, the rest an aerial photo from the north (looked at only); heights scaled from the widths of the outlines.
// Guesses: every south side, the bays of the eastern row, the doors of the low house. In reality the wooden stairs go straight out from the
// doors; here a path runs close to the wall, so they go along it. Local frames: x along the ridge, z towards the front, y = 0 at the door.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { on, saddle, strips } from './klippan-houses.js';
import { lantern, steppedBase } from './masonry.js';

const MORTAR = paint('#8e877c', 'ochre'), STONES = ['#73706c', '#7d7974', '#6b6966', '#827d76', '#76706a', '#676768', '#7f766d'].map((h) => paint(h, 'ochre')), YELLOW = paint('#a8967a', 'brick'), BLACK = paint('#2b2c2d', 0), DOOR = paint('#303234', 'wood'), FASCIA = paint('#413c37', 0), SILL = paint('#8d887e', 'step');
const TILE = paint('#77564a', 'tile'), ROWTILE = paint('#7a594c', 'tile'), NEWTILE = paint('#946650', 'tile'), BRICK = paint('#a3816e', 'brick'), OLDBRICK = paint('#7c5a4e', 'brick'), CHIMNEY = paint('#8a6152', 'brick');
const SHEET = paint('#74332c', 0), SHEETDARK = paint('#63302a', 0), SASH = paint('#4a302a', 0), LEAF = paint('#5c2c26', 'wood'), FOOT = paint('#6c6862', 'rubble'), TREAD = paint('#75685a', 'wood'), HATCH = paint('#8f8b83', 'wood');
const CREAM = paint('#cdbfa8', 'trim'), BOARD = paint('#c2b69f', 'wood'), BATTEN = paint('#cabfa9', 0), PALE = paint('#d6ccb9', 0), FENCE = paint('#5a4a40', 'wood'), FENCECAP = paint('#4c3e36', 0), BENCH = paint('#6b4d40', 'wood');
const GREEN = paint('#4d6330', 0), BLOOM = paint('#b9a748', 0), PANE = paint('#6c7f8c', 'pane');

/** Something flat on a roof slope: middle x, `k` = how far up from the eaves (0 to 1), size along and up the slope. */
function onSlope(f, x, k, w, h, side, m, half, eave, top, rise, hex) {
  const l = Math.hypot(half, top - eave), z = (d) => m + side * half * (1 - (k + d / l)), y = (d) => eave + (top - eave) * (k + d / l) + 0.16 + rise, n = [0, half, side * (top - eave)];
  f.quad(hex, [x - w / 2, y(-h / 2), z(-h / 2)], [x + w / 2, y(-h / 2), z(-h / 2)], [x + w / 2, y(h / 2), z(h / 2)], [x - w / 2, y(h / 2), z(h / 2)], n);
}
const stack = (p, x, z, y0, y1, w, d, hex, cap) => { p.box(w, y1 - y0, d, hex, x, (y0 + y1) / 2, z); p.box(w + 0.18, 0.1, d + 0.18, cap, x, y1 - 0.3, z); p.box(w + 0.24, 0.09, d + 0.24, cap, x, y1 + 0.04, z); };

// ---- The anchor smithy ----
const chance = (a, b) => { const v = Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453); return v - Math.floor(v); };
/** Keep the part of a convex polygon where a * u + b * v <= c. */
function clip(poly, a, b, c) {
  const out = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], d = a * p[0] + b * p[1] - c, e = a * q[0] + b * q[1] - c; if (d <= 0) out.push(p); if (d * e < 0) { const k = d / (d - e); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
  return out;
}
const area = (poly) => Math.abs(poly.reduce((n, p, i) => { const q = poly[(i + 1) % poly.length]; return n + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** Fieldstones of all shapes in a wall, with mortar between them. `shape`: the wall as a convex outline [t, y];
 * `holes`: openings with their brick surround [t, half width, y0, y1, corner cut off at the top]. */
function fieldstones(f, e, shape, holes, seed) {
  const W = 0.56, H = 0.38, y0 = Math.min(...shape.map((p) => p[1])), y1 = Math.max(...shape.map((p) => p[1])), nu = Math.ceil(e.len / W), nv = Math.ceil((y1 - y0) / H);
  const at = (i, j) => [(i + 0.5 + (chance(i + seed * 37, j) - 0.5) * 0.95 + (j % 2) * 0.4) * W, y0 + (j + 0.5 + (chance(j + 11, i + seed * 53) - 0.5) * 0.9) * H];
  for (let i = -1; i <= nu; i++) for (let j = -1; j <= nv; j++) {
    const s = at(i, j); let poly = shape;
    for (let a = -2; a <= 2 && poly.length; a++) for (let b = -2; b <= 2 && poly.length; b++) { if (!a && !b) continue; const o = at(i + a, j + b), d = [o[0] - s[0], o[1] - s[1]], l = Math.hypot(...d); if (l > 0.05) poly = clip(poly, d[0] / l, d[1] / l, (d[0] * (o[0] + s[0]) + d[1] * (o[1] + s[1])) / 2 / l - 0.02); }
    for (const [t, h, lo, hi, cut] of holes) {
      if (poly.length < 3 || !poly.some((p) => p[0] > t - h) || !poly.some((p) => p[0] < t + h) || !poly.some((p) => p[1] > lo) || !poly.some((p) => p[1] < hi)) continue;
      const k = Math.SQRT1_2; // the side of the opening on which most of the stone is left
      poly = [[1, 0, t - h], [-1, 0, -t - h], [0, 1, lo], [0, -1, -hi], ...(cut ? [[k, -k, (t - h + cut - hi) * k], [-k, -k, (-t - h + cut - hi) * k]] : [])].map((q) => clip(poly, ...q)).reduce((x, y) => (area(y) > area(x) ? y : x));
    }
    if (poly.length < 3 || area(poly) < 0.012) continue;
    const hex = STONES[Math.floor(chance(i * 3.1 + seed, j * 7.7) * STONES.length)], out = 0.02 + chance(j, i) * 0.03, P = (p) => { const [x, z] = on(e, p[0], out); return [x, p[1], z]; };
    for (let n = 1; n + 1 < poly.length; n++) f.tri(hex, P(poly[0]), P(poly[n]), P(poly[n + 1]), [e.n[0], 0, e.n[1]]);
  }
}
const S = { X: 11, Z: 4.9, EAVE: 3.75, TOP: 9.4 };
// The fence from its west corner along the path to the garden's gate, 0.8 m from the path.
const RUN = [[10.6, 4.95], [17.1, 5.76], [26.4, 6.35], [35.6, 6.55], [44.8, 6.55]];

function smithy(p, f, drop, ground) {
  const { X, Z, EAVE, TOP } = S, house = rect(-X, X, -Z, Z), [back, east, front, west] = edges(house);
  f.walls(house, -drop, EAVE, MORTAR); for (const e of [front, back]) f.block(...on(e, X), ...e.n, 2 * X, EAVE - 0.22, EAVE, 0.08, FASCIA);
  const o = { frame: YELLOW, bar: BLACK, fw: 0.2, out: 0.05, bars: [1, 2], depth: 0.26, lit: 0.8, arch: 0.12 };
  const N = front.n, F = (x) => on(front, X - x);
  for (const x of [-8.6, -1.7, 1.7, 8.6]) {
    f.window(...F(x), ...N, 1.15, 1.35, 1.4, o); f.block(...F(x), ...N, 1.5, 1.03, 1.13, 0.1, SILL);
    if (Math.abs(x) > 2) continue;
    p.box(1.35, 0.2, 0.24, BLACK, x, 1.2, Z + 0.15); // flower boxes
    for (let i = 0; i < 9; i++) { const u = x - 0.58 + i * 0.145, h = 0.16 + ((i * 7) % 5) * 0.025; p.box(0.17, h, 0.22, GREEN, u, 1.3 + h / 2, Z + 0.15 + ((i % 3) - 1) * 0.03); if (i % 2) p.box(0.07, 0.07, 0.07, BLOOM, u, 1.32 + h, Z + 0.24); }
  }
  for (const [x, w, h] of [[-5.3, 1.55, 2.4], [5.3, 1.85, 2.6]]) {
    f.window(...F(x), ...N, 0.2, w, h, { frame: YELLOW, fw: 0.26, out: 0.05, glass: DOOR, bars: [1, 1], planks: true, arch: w * 0.36, depth: 0.24 });
    f.block(...F(x), ...N, w + 0.5, -drop, 0.2, 0.34, SILL); for (const s of [-1, 1]) lantern(p, x + s * (w / 2 + 0.5), 2.15, Z, 0, 1);
  }
  const L = 2 * X, D = Math.min(1.2, drop), eaves = EAVE - 0.23, sq = (t, w, y, h) => [t, w / 2 + 0.23, y - 0.13, y + h + 0.23];
  fieldstones(f, front, [[0, -D], [L, -D], [L, eaves], [0, eaves]], [...[-8.6, -1.7, 1.7, 8.6].map((x) => sq(X - x, 1.35, 1.15, 1.4)), [X + 5.3, 1.05, -D, 2.86, 0.6], [X - 5.3, 1.2, -D, 3.06, 0.7]], 1);
  fieldstones(f, back, [[0, -D], [L, -D], [L, eaves], [0, eaves]], [], 2);
  for (const [i, e] of [east, west].entries()) fieldstones(f, e, [[0, -D], [2 * Z, -D], [2 * Z, EAVE], [Z, TOP - 0.1], [0, EAVE]], [sq(Z - 2, 1.2, 1.15, 1.4), sq(Z + 1.9, 1.2, 1.15, 1.4), sq(Z, 0.8, 5, 1)], 3 + i);
  for (const e of [east, west]) { for (const z of [-2, 1.9]) f.window(...on(e, z + Z), ...e.n, 1.15, 1.2, 1.4, o); f.window(...on(e, Z), ...e.n, 5, 0.8, 1, o); }
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, TILE, FASCIA, MORTAR, { over: 0.38, verge: 0.12 });
  f.drain(front, X - 0.2, -drop, EAVE - 0.12, { out: 0.12, hex: BLACK });
  for (const [x, w, h] of [[-6.4, 1.15, 1.2], [1.5, 0.95, 1.15], [6.5, 0.95, 1.15]]) { onSlope(f, x, 0.44, w + 0.22, h + 0.24, 1, 0, Z, EAVE, TOP, 0.05, SILL); onSlope(f, x, 0.44, w, h, 1, 0, Z, EAVE, TOP, 0.08, PANE); }
  stack(p, 8.7, 0, TOP - 1, TOP + 1.45, 0.95, 0.75, CHIMNEY, BLACK); stack(p, -7.4, -0.5, TOP - 1.4, TOP + 0.45, 0.7, 0.6, CHIMNEY, BLACK);
  for (const x of [-9.9, -7.6, 7.65, 9.8]) { // benches against the wall
    const g = ground(x, Z + 0.3); p.box(1.9, 0.05, 0.38, BENCH, x, g + 0.45, Z + 0.3); p.box(1.9, 0.34, 0.05, BENCH, x, g + 0.75, Z + 0.09); for (const s of [-0.8, 0.8]) p.box(0.07, 0.55, 0.36, BENCH, x + s, g + 0.18, Z + 0.28);
  }
  for (let i = 0; i + 1 < RUN.length; i++) {
    const [a, b] = [RUN[i], RUN[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.3), at = (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], nz = (b[0] - a[0]) / l, nx = -(b[1] - a[1]) / l;
    for (let k = 0; k < n; k++) {
      const [c, d] = [at(k), at(k + 1)], [g, h] = [ground(...c), ground(...d)];
      for (const s of [-1, 1]) f.quad(FENCE, [c[0] + nx * s * 0.04, g - 0.3, c[1] + nz * s * 0.04], [d[0] + nx * s * 0.04, h - 0.3, d[1] + nz * s * 0.04], [d[0] + nx * s * 0.04, h + 1.5, d[1] + nz * s * 0.04], [c[0] + nx * s * 0.04, g + 1.5, c[1] + nz * s * 0.04], [nx * s, 0, nz * s]);
      p.limb([c[0], g + 1.53, c[1]], [d[0], h + 1.53, d[1]], 0.075, 0.075, FENCECAP, 4); p.box(0.13, 1.9, 0.13, FENCECAP, d[0], h + 0.63, d[1]);
    }
  }
}
const fence = RUN.slice(1).map((b, i) => [[RUN[i][0], RUN[i][1] - 0.15], [b[0], b[1] - 0.15], [b[0], b[1] + 0.15], [RUN[i][0], RUN[i][1] + 0.15]]);

// ---- The low brick house behind it ----
function low(p, f, drop) {
  const X = 9.25, Z = 3.15, EAVE = 2.95, TOP = 5.1, house = rect(-X, X, -Z, Z), [back, east, front, west] = edges(house);
  f.walls(house, -drop, EAVE, OLDBRICK);
  const o = { frame: SASH, fw: 0.1, out: 0.03, bars: [1, 2], depth: 0.14, lit: 0.4, arch: 0.1 };
  for (const x of [-7.4, -2.6, 2.6, 7.4]) f.window(...on(front, X - x), ...front.n, 1.05, 1, 1.1, o);
  for (const x of [-5, 5]) f.window(...on(front, X - x), ...front.n, 0.12, 1.05, 2.15, { frame: SASH, fw: 0.1, out: 0.03, glass: LEAF, bars: [1, 1], planks: true, depth: 0.14 });
  for (const x of [-6, 0, 6]) f.window(...on(back, X + x), ...back.n, 1.35, 0.9, 0.8, o); for (const e of [east, west]) f.window(...on(e, Z), ...e.n, 1.05, 0.9, 1.1, o);
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, ROWTILE, FASCIA, OLDBRICK, { over: 0.3, verge: 0.12 });
  for (const x of [-6.2, -2.4, 2.6]) stack(p, x, -1.1, 3.8, 5.25, 0.5, 0.5, SHEET, SHEETDARK); stack(p, 7, -0.9, 3.8, 5.5, 0.8, 0.6, BLACK, BLACK);
}

// ---- The two brick rows ----
/** Wooden stair along the wall: a landing in front of the door at x, and a flight towards +x. */
const DEEP = 1.15, GOING = 0.27, steps = (base) => Math.max(2, Math.round(base / 0.18));
const stairRing = (x, z, base) => rect(x - 0.8, x + 0.8 + (steps(base) - 1) * GOING, z, z + DEEP);
function stair(p, x, z, base, ground) {
  const n = steps(base), end = x + 0.8 + (n - 1) * GOING, g = ground(end, z + 0.6), rise = (base - g) / n, m = z + DEEP / 2 + 0.03;
  p.box(1.6, 0.07, DEEP, TREAD, x, base - 0.06, m); for (const [a, b] of [[x - 0.74, z + DEEP - 0.05], [x + 0.74, z + DEEP - 0.05], [x - 0.74, z + 0.12]]) p.box(0.1, base - ground(a, b) + 0.3, 0.1, TREAD, a, (base + ground(a, b) - 0.4) / 2, b);
  for (let i = 1; i < n; i++) p.box(GOING + 0.04, 0.05, DEEP, TREAD, x + 0.8 + (i - 0.5) * GOING, base - i * rise - 0.04, m);
  for (const q of [z + 0.08, z + DEEP]) p.limb([x + 0.78, base - 0.16, q], [end, g + rise - 0.2, q], 0.09, 0.09, TREAD, 4);
  const post = (a, y, q) => p.box(0.07, 1.05, 0.07, SHEET, a, y + 0.45, q), rail = (a, y, q, b, v, r) => { for (const h of [0.5, 0.93]) p.limb([a, y + h, q], [b, v + h, r], 0.035, 0.035, SHEET, 5); };
  const q = z + DEEP - 0.03; post(x - 0.75, base, q); post(x + 0.77, base, q); post(end - 0.1, g + rise, q); rail(x - 0.75, base, q, x + 0.77, base, q); rail(x + 0.77, base, q, end - 0.1, g + rise, q); rail(x - 0.75, base, q, x - 0.75, base, z);
}
function row(p, f, drop, ground, { X, Z, base, sills, attic, eave, top, bays, doors, split = 0, tile, stacks, pipes }) {
  const house = rect(-X, X, -Z, Z), walls = edges(house), [back, east, front, west] = walls, L = 2 * X;
  steppedBase(p, f, walls, drop, FOOT, { out: 0.07, above: 0.35, step: 0.3, least: base - 0.2 }); f.walls(house, -drop, eave, BRICK);
  const o = { frame: SASH, bar: SASH, fw: 0.09, out: 0.02, bars: [1, 2], depth: 0.13, lit: 0.5, arch: 0.08 }, xs = Array.from({ length: bays }, (_, i) => -X + (L * (i + 0.5)) / bays);
  for (const e of [front, back]) {
    const T = (x) => (e === front ? on(front, front.a[0] < 0 ? x + X : X - x) : on(back, back.a[0] < 0 ? x + X : X - x));
    xs.forEach((x, i) => {
      f.window(...T(x), ...e.n, sills[1], 1.05, 1.6, o); if (attic) f.window(...T(x), ...e.n, attic, 0.95, 0.42, { ...o, bars: [1, 0], arch: false });
      if (e === front && doors.includes(i)) { f.window(...T(x), ...e.n, base, 1.1, 2.45, { frame: SASH, fw: 0.1, out: 0.02, glass: LEAF, bars: [1, 1], panes: true, depth: 0.16, arch: 0.1 }); stair(p, x, Z, base, ground); }
      else { f.window(...T(x), ...e.n, sills[0], 1.05, 1.6, o); if (e === front && base > 0.9 && i % 3 === 2) f.block(...T(x), ...e.n, 0.8, 0.05, base - 0.3, 0.1, HATCH); } // hatches to the cellar
    });
    const n = Math.round(L / 0.42); for (let i = 0; i < n; i++) f.block(...on(e, (L * (i + 0.5)) / n), ...e.n, 0.2, eave - 0.5, eave - 0.28, 0.09, BRICK); f.block(...on(e, X), ...e.n, L, eave - 0.28, eave, 0.13, BRICK); // a frieze of brick teeth
    for (const x of pipes) f.drain(e, e.a[0] < e.b[0] ? x + X : X - x, -drop, eave - 0.1, { out: 0.14, hex: SHEET });
  }
  for (const e of [east, west]) { for (const z of [-2.2, 2.2]) for (const y of sills) f.window(...on(e, Z + z), ...e.n, y, 1.05, 1.6, o); f.window(...on(e, Z), ...e.n, eave + 0.6, 0.9, 1.2, o); }
  const O = { over: 0.35, verge: 0.12 };
  if (split) { f.walls(rect(0, X, -Z, Z), eave - 0.05, eave + split, BRICK); saddle(p, f, -X, 0, -Z, Z, eave, top, tile, SHEET, BRICK, O); saddle(p, f, 0, X, -Z, Z, eave + split, top + split, tile, SHEET, BRICK, O); }
  else saddle(p, f, -X, X, -Z, Z, eave, top, tile, SHEET, BRICK, O);
  for (const [x, w, y, z = 0] of stacks) stack(p, x, z, top - 1, y, w, 0.85, SHEET, SHEETDARK);
}
const LONG = { X: 19.4, Z: 4.84, base: 1.05, sills: [1.95, 5.05], attic: 7.5, eave: 8.6, top: 11.9, bays: 12, doors: [1, 4, 7, 10], split: 0.35, tile: ROWTILE, stacks: [1, 3, 5, 7, 9, 11].map((i) => [-19.4 + (38.8 * i) / 12, 1.25, i > 6 ? 13.55 : 13.2]), pipes: [-9.7, 9.7] };
const SHORT = { X: 9.88, Z: 4.54, base: 0.8, sills: [1.7, 4.6], attic: 0, eave: 7, top: 10.1, bays: 6, doors: [1, 4], tile: NEWTILE, stacks: [[-0.4, 1.6, 11.6], [5.2, 0.6, 9.6, 1.6]], pipes: [-9.4, 9.4] };
const ways = (r) => r.doors.map((i) => stairRing(-r.X + (2 * r.X * (i + 0.5)) / r.bays, r.Z, r.base));

// ---- The pale house ----
function pale(p, f, drop, ground) {
  const X = 7.58, Z = 3.86, EAVE = 5.5, TOP = 8.7, BASE = 0.45, house = rect(-X, X, -Z, Z), walls = edges(house), [back, east, front, west] = walls;
  steppedBase(p, f, walls, drop, FOOT, { out: 0.05, above: 0.2, step: 0.2, least: BASE }); f.walls(house, -drop, EAVE, CREAM);
  const o = { frame: PALE, bar: SASH, fw: 0.11, out: 0.05, bars: [1, 2], depth: 0.12, lit: 0.5 }, xs = [-5.9, -3.1, 0, 3.1, 5.9];
  for (const e of [front, back]) {
    const T = (x) => (e.a[0] < 0 ? x + X : X - x), door = e === front ? 0 : 9;
    for (const x of xs) { f.window(...on(e, T(x)), ...e.n, 3.55, 0.95, 1.35, o); if (x !== door) f.window(...on(e, T(x)), ...e.n, 1.1, 0.95, 1.45, o); }
    if (e === front) { f.window(...on(e, T(0)), ...e.n, BASE, 1, 2.15, { frame: PALE, fw: 0.12, out: 0.06, glass: LEAF, bars: [1, 1], panes: true, depth: 0.12 }); p.steps(0, Z + 0.06, 0, 1, 1.5, BASE, 0.5); }
    // Boards over the western half, plaster on the eastern.
    f.block(...on(e, T(X / 2 + 0.4)), ...e.n, 0.16, BASE, EAVE - 0.1, 0.07, BATTEN); f.block(...on(e, T(0.95)), ...e.n, 0.18, BASE, EAVE - 0.1, 0.07, PALE);
    const half = { ...e, a: [Math.abs(e.a[0]) > 0 && e.a[0] > 0 ? X : 0.95, e.a[1]], b: [e.a[0] > 0 ? 0.95 : X, e.b[1]], len: X - 0.95 }, H = (x) => (e.a[0] > 0 ? X - x : x - 0.95);
    strips(f, half, BASE, EAVE - 0.1, [3.1, 5.9].map((x) => [H(x), 0.62]), BATTEN, 0.36); f.drain(e, T(-7.3), -drop, EAVE - 0.15, { out: 0.1, hex: PALE });
  }
  for (const e of [east, west]) { f.window(...on(e, Z), ...e.n, 6, 0.85, 1.15, { ...o, frame: SASH, fw: 0.06, out: 0.03 }); for (const y of [1.1, 3.55]) f.window(...on(e, Z + (e === east ? 1.7 : -1.7)), ...e.n, y, 0.95, 1.35, o); }
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, ROWTILE, PALE, CREAM, { over: 0.35, verge: 0.2 });
  for (const [x, z, w, y, hex] of [[-4.6, 0, 1.2, 10, CHIMNEY], [2.6, 0, 1.2, 10, CHIMNEY], [-6.4, 0.9, 0.65, 9.5, SHEET], [5.6, 1.9, 0.65, 8.6, SHEET], [-1.6, 2, 0.8, 8.3, SHEET]]) stack(p, x, z, 6.4, y, w, 0.65, hex, SHEETDARK);
}

export default [
  { name: 'Klippan, anchor smithy', at: [-3294, 1768.5], origin: [-3293.98, 1768.45], heading: 168.74, door: [-5.3, 5.6], solids: fence, build: smithy },
  { name: 'Klippan, low brick house', at: [-3289.7, 1780.05], origin: [-3289.7, 1780.05], heading: 1.25, door: [-5, 3.8], build: low },
  { name: 'Klippan, long brick row', at: [-3316.6, 1804], origin: [-3316.6, 1804.05], heading: 187.24, door: [-4.85, 5.4], solids: ways(LONG), build: (p, f, drop, ground) => row(p, f, drop, ground, LONG) },
  { name: 'Klippan, short brick row', at: [-3280.9, 1799.5], origin: [-3280.93, 1799.45], heading: 187.27, door: [-4.94, 5.1], solids: ways(SHORT), build: (p, f, drop, ground) => row(p, f, drop, ground, SHORT) },
  { name: 'Klippan, pale house', at: [-3349.5, 1809.2], origin: [-3349.5, 1809.25], heading: 185.3, door: [0, 4.6], build: pale },
];
