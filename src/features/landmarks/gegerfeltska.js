// Gegerfeltska villan, Arkitektgatan 3: the house Victor von Gegerfelt built for himself in 1874-1875. Rough pink-beige plaster between cut corner stones, the top floor smooth cream, a bay of green timber and
// leaded glass over the door, low corners with round windows towards the yard; a garden behind a granite wall and an iron fence.
// From the owner's photographs of the front, the south and the south-west side (docs/reference/gegerfeltska-landsstatshuset.md). Its place is that of the roof in the city's base map, the walls 1.3 m within its edge; the plain map draws the house up to 2 m further south and west.
// Guesses: the north side, how the garden is planted, where exactly the fence runs, and the small figure on the chimney.
// Local frame: +z towards Arkitektgatan (the door), +x to the north, towards the English church.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { rail, wallOf } from './avenyn-parts.js';
import { along, field, ledge, range } from './boards.js';
import { at, edges } from './facade.js';
import { front } from './haga-corners.js';
import { corbels } from './masonry.js';
import { shrub } from './planters.js';

const ROSE = paint('#c3aa96', 'ochre'), CREAM = paint('#ebe5d3', 0), SMOOTH = paint('#e9e3d1', 'ochre'), SHADE = paint('#cbbfa5', 0), FOOT = paint('#b9a994', 'step'), SASH = paint('#33473a', 0), GREEN = paint('#435a49', 0), DOOR = paint('#3c5a40', 'wood');
const SHEET = paint('#858c97', 'roofing'), SEAM = paint('#747b86', 0), IRON = paint('#1f2122', 0), KNOB = paint('#5c4a30', 0), WALL = paint('#6f6a62', 'granite'), COPING = paint('#8d857a', 'step'), LAWN = paint('#64773d', 'step'), SLABS = paint('#a39d92', 'paving'), LEADED = paint('#7f9189', 'paneRoom');

const HERE = { origin: [-279.15, 596.85], heading: 106.84 };
const X0 = -6.9, X1 = 9.55, F0 = -0.69, F1 = 0.08, M0 = -2.25, M1 = 4.8, B0 = -9.57, R0 = -1.7, R1 = 4.4, B1 = -14.45, C0 = -6.55, C1 = 9.3, CB = -13.45;
const PLAN = [[X0, F0], [M0, F0], [M0, F1], [M1, F1], [M1, F0], [X1, F0], [X1, B0], [R1, B0], [R1, B1], [R0, B1], [R0, B0], [X0, B0]];
const CORNERS = [[[C0, B0], [R0, B0], [R0, CB], [C0, CB]], [[R1, B0], [C1, B0], [C1, CB], [R1, CB]]]; // the two low corners behind
const BOW = [[X0, -3.2], [-8.75, -4.35], [-8.75, -7.45], [X0, -8.6]]; // the bay in the south, a balcony on it
const BELT = 2.95, LEDGE = 7.7, EAVES = 10.75, LOWER = 8.4, MID = (M0 + M1) / 2;
const N = [0, -1], W = [-1, 0], S = [0, 1], E = [1, 0], UP = [0, 1, 0];
// The fence: [from, to, spears instead of steps, gates [distance, half width]].
const FZ = 3.7, FX = -12.1, FENCE = [[[14.5, FZ], [FX, FZ], false, [[14.5 - MID, 0.75]]], [[FX, FZ], [FX, -16], false, [[12.6, 0.65]]], [[FX, -16], [FX, -27], true, [[4.5, 1.9]]]];
const runs = FENCE.flatMap(([a, b, spears, gates]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), Q = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], stops = [0, ...gates.flatMap(([m, h]) => [m - h, m + h]), l]; return stops.flatMap((t, i) => (i % 2 ? [] : [{ a: Q(t), b: Q(stops[i + 1]), spears }])); });
const strip = ({ a, b }, r = 0.16) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = ((a[1] - b[1]) / l) * r, z = ((b[0] - a[0]) / l) * r; return [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]; };

export default [{ name: 'Gegerfeltska villan', ...HERE, at: [-286, 598], door: [MID, 1], fine: true, open: true, gates: false, solids: [PLAN, ...CORNERS, BOW], fences: runs.map((r) => strip(r)), build }];

const TALL = { frame: CREAM, bar: SASH, fw: 0.26, out: 0.08, depth: 0.2, bars: [1, 0], arch: 0.22, lit: 0.45 }, PLAIN = { frame: SASH, bar: SASH, fw: 0.07, out: 0.03, depth: 0.16, bars: [1, 0], lit: 0.45 };

function build(p, f, drop) {
  const g = f.fine ?? f;
  f.walls(PLAN, -drop, LEDGE, ROSE); f.walls(PLAN, LEDGE, EAVES - 0.3, SMOOTH);
  for (const c of [...CORNERS, BOW]) f.walls(c, -drop, c === BOW ? 7.4 : LOWER, ROSE);
  for (const r of [PLAN, ...CORNERS, BOW]) { f.band(r, -drop, 0.55, 0.05, FOOT); f.band(r, BELT - 0.25, BELT - 0.08, 0.08, CREAM); f.band(r, BELT - 0.08, BELT, 0.2, CREAM); }
  f.band(PLAN, LEDGE - 0.35, LEDGE - 0.1, 0.1, CREAM); f.band(PLAN, LEDGE - 0.1, LEDGE, 0.24, SASH);
  f.band(PLAN, 9.5, 9.66, 0.06, CREAM); f.band(PLAN, 10.08, 10.3, 0.42, CREAM); f.band(PLAN, 10.3, 10.52, 1.18, CREAM); f.band(PLAN, 10.52, EAVES, 1.3, CREAM);
  for (const e of edges(PLAN)) corbels(g, e, 9.8, SHADE, { pitch: 0.24, w: 0.12, h: 0.28, d: 0.22 });
  quoins(f); windows(p, f, g); bay(p, f, g); bow(p, f, g); corners(f, g); roof(p, f); garden(p, f, g);
}

/** Cut stones one over the other at every corner that stands out, broken by the ledges. */
function quoins(f) {
  const pile = (e, t, w, y0, y1) => { const n = Math.round((y1 - y0) / 0.345), h = (y1 - y0) / n; for (let i = 0; i < n; i++) f.block(...at(e, t), ...e.n, w, y0 + h * i + 0.025, y0 + h * (i + 1) - 0.025, 0.07, CREAM); };
  const all = edges(PLAN), put = (i, k, w = 0.84, tops = [[BELT, LEDGE - 0.36], [LEDGE + 0.02, 9.48]]) => { const e = all[i]; for (const [a, b] of tops) pile(e, k ? e.len - w / 2 : w / 2, w, a, b); };
  put(0, 0); put(2, 0); put(2, 1); put(4, 1); put(1, 1, 0.5); put(3, 0, 0.5); // the front
  put(5, 0); put(5, 1); put(6, 0, 0.3); put(7, 1); put(8, 0); put(8, 1); put(9, 0); put(10, 1, 0.3); put(11, 0); put(11, 1);
  for (const [c, outer] of [[CORNERS[0], [2, 3]], [CORNERS[1], [1, 2]]]) for (const i of outer) { const e = edges(c)[i], k = (c === CORNERS[0]) === (i === 2); pile(e, k ? e.len - 0.42 : 0.42, 0.84, BELT, LOWER - 0.4); }
}

/** A tall window with a bar across, in a cream surround that stands on the ledge. */
function tall(f, g, F, t, w = 1.2, y = 3.45, h = 2.4) {
  F.window(t, y, w, h, TALL); g.block(...at(F.e, t), ...F.e.n, w, y + h * 0.6, y + h * 0.6 + 0.07, 0.02, SASH); F.block(t, w + 0.52, BELT, y - 0.05, 0.08, CREAM); F.block(t, w + 0.2, y - 0.07, y, 0.13, SASH);
}
/** The same low down, its sill above the ground before it; none where the hill hides it. */
function cellar(p, F, t, w = 1.2) { const y = Math.max(0.8, p.ground(...at(F.e, t, 0.4)) + 0.3); if (y < 1.35) F.window(t, y, w, 2.05 - y, { ...TALL, fw: 0.2, arch: 0.18 }); }
/** Sunk fields beside a window of the top floor. */
const panel = (g, F, t, w) => { for (const [a, b, y0, y1] of [[-w / 2, w / 2, 8, 8.05], [-w / 2, w / 2, 9, 9.05], [-w / 2, -w / 2 + 0.05, 8, 9.05], [w / 2 - 0.05, w / 2, 8, 9.05]]) g.block(...at(F.e, t + (a + b) / 2), ...F.e.n, b - a, y0, y1, 0.04, SHADE); };

function windows(p, f, g) {
  const side = (a, b, n) => front(f, wallOf(a, b, n));
  for (const F of [side([X0, F0], [M0, F0], S), side([M1, F0], [X1, F0], S)]) { const t = F.e.a[0] === X0 ? 2.75 : F.e.len - 2.75; tall(f, g, F, t); cellar(p, F, t); F.window(t, 7.76, 1.1, 1.25, PLAIN); for (const s of [-1, 1]) panel(g, F, t + s * 1.25, 0.95); }
  const C = side([M0, F1], [M1, F1], S), m = C.e.len / 2;
  range(5).forEach((i) => C.window(m + 0.94 * (i - 2), 7.76, 0.58, 1.35, { ...PLAIN, bars: [0, 0] }));
  // Behind: two tall windows and one of three lights; one of each in the low corners.
  const R = side([R0, B1], [R1, B1], N); for (const s of [-1, 1]) tall(f, g, R, R.e.len / 2 + s * 1.05, 1); R.window(R.e.len / 2, 7.76, 1.9, 1.25, { ...PLAIN, bars: [2, 0] }); for (const s of [-1, 1]) panel(g, R, R.e.len / 2 + s * 1.6, 1);
  { const y = p.ground(...at(R.e, 2, 0.4)); if (y < 0.7) { R.door(2, 2.2, 1, { frame: CREAM, bar: SASH, glass: DOOR, door: true, bars: [1, 1], fw: 0.1, out: 0.07, depth: 0.2 }); } cellar(p, R, 4.2, 1); }
  // South: two windows on the balcony and one beside; north, which no picture shows: two and two.
  const T = side([X0, F0], [X0, B0], W); for (const t of [2.9 + 0.9, 2.9 + 3.6]) T.window(t + 0.1, 7.76, 1, 1.5, PLAIN);
  const H = side([X1, F0], [X1, B0], E); for (const t of [2.6, 6.3]) { tall(f, g, H, t, 1.05); cellar(p, H, t, 1.05); H.window(t, 7.76, 1, 1.25, PLAIN); }
}

/** The front's middle: a cream frame with three small arches, the bay of green timber on brackets, the door with a slim window on each side. */
function bay(p, f, g) {
  const e = wallOf([M0, F1], [M1, F1], S), F = front(f, e), G = front(g, e), m = e.len / 2, V = along(e), D = 1.15, y0 = 3.55, y1 = 5.55, w = 4.3, h = w / 2;
  for (const [a, b, u, v] of [[-2.5, -2, BELT, 7.25], [2, 2.5, BELT, 7.25], [-2.5, 2.5, 6.8, 7.25]]) F.block(m + (a + b) / 2, b - a, u, v, 0.09, CREAM);
  for (const [t, k] of [[-1.35, 0.62], [0, 1.2], [1.35, 0.62]]) F.window(m + t, 5.75, k, k > 1 ? 0.5 : 0.42, { ...TALL, bars: [0, 0], fw: 0.14, arch: 0.18, depth: 0.12 });
  const ring = [[MID - h, F1], [MID - h, F1 + D], [MID + h, F1 + D], [MID + h, F1]], box = edges(ring).filter((q) => Math.abs(q.a[1] - q.b[1]) < 0.1 ? q.a[1] > F1 + 0.5 : true);
  for (const q of box) {
    const P = along(q), n = q.len > 2 ? 3 : 1, long = q.len > 2; field(f, P, GREEN, 0, q.len, 2.85, y0); field(f, P, LEADED, 0, q.len, y0, y1); field(f, P, GREEN, 0, q.len, y1, y1 + 0.25);
    const cuts = long ? [0, 1.15, 3.15, q.len] : [0, q.len];
    for (const t of cuts) { ledge(f, P, GREEN, Math.max(0, t - 0.11), Math.min(q.len, t + 0.11), y0 - 0.1, y1 + 0.1, 0.1); ledge(g, P, SASH, Math.max(0, t - 0.16), Math.min(q.len, t + 0.16), y1 - 0.1, y1 + 0.05, 0.16); }
    if (long) ledge(f, P, GREEN, 2.11, 2.19, y0, y1, 0.06);
    for (let i = 0; i < n; i++) { const a = cuts[i], b = cuts[i + 1]; range(Math.round((b - a) / 0.17)).forEach((k) => ledge(g, P, IRON, a + 0.17 * k + 0.08, a + 0.17 * k + 0.095, y0, y1, 0.012)); for (let y = y0 + 0.2; y < y1; y += 0.34) ledge(g, P, IRON, a, b, y, y + 0.014, 0.012); }
    for (let t = 0.12; t < q.len - 0.05; t += 0.14) ledge(g, P, SASH, t, t + 0.05, 3.08, y0 - 0.14, 0.05); // little columns under the panes
  }
  const wide = (o, a, b, hex) => { const r = [[MID - h - o, F1], [MID - h - o, F1 + D + o], [MID + h + o, F1 + D + o], [MID + h + o, F1]]; p.prism(r, a, b, hex, hex); };
  wide(0.1, y0 - 0.12, y0, GREEN); wide(0.14, 2.95, 3.06, GREEN); wide(0.32, 2.72, 2.95, GREEN); wide(0.42, 2.62, 2.74, CREAM); wide(0.28, y1 + 0.22, y1 + 0.36, SASH);
  for (const s of [-1.9, -0.95, 0.95, 1.9]) for (const [d, a, b] of [[0.95, 2.4, 2.64], [0.6, 2.15, 2.42], [0.3, 1.85, 2.17]]) F.block(m + s, 0.18, a, b, d, CREAM);
  F.door(m, 2.12, 1.25, { frame: CREAM, bar: DOOR, glass: DOOR, door: true, bars: [1, 1], arch: 0.22, fw: 0.18, out: 0.08, depth: 0.3 });
  for (const s of [-1, 1]) F.window(m + s * 1.12, 0.75, 0.5, 1.35, { ...TALL, bars: [0, 0], fw: 0.12, arch: 0.12 });
  const [x, z] = at(e, m, 0.5); p.cyl(0.13, 0.08, 0.2, 8, paint('#e9dcb8', 'paneLit'), x, 2.42, z); p.cyl(0.05, 0.16, 0.09, 8, IRON, x, 2.56, z); // the lamp over the door
}

/** The bay in the south with three tall windows and an iron balcony. */
function bow(p, f, g) {
  const list = edges(BOW).slice(0, 3); f.band(BOW, 6.85, 7.1, 0.08, CREAM); f.band(BOW, 7.1, 7.4, 0.28, CREAM);
  list.forEach((e, i) => { const F = front(f, e), w = i === 1 ? 1.5 : 1; tall(f, g, F, e.len / 2, w); cellar(p, F, e.len / 2, w * 0.8); rail(p, along(e), i ? 0 : 0.3, e.len - (i === 2 ? 0.3 : 0), 7.4, 0.12, IRON); const P = along(e); for (let t = 0.12; t < e.len; t += 0.13) ledge(g, P, IRON, t, t + 0.018, 7.42, 8.4, 0.13, 0.115); });
  f.quad(SHEET, ...BOW.map(([x, z]) => [x, 7.4, z]), UP);
}

/** The low corners: a round window in a ring that breaks through the eaves under a curved gable, a plaster medal on the outer side. */
function corners(f, g) {
  for (const [c, s] of [[CORNERS[0], -1], [CORNERS[1], 1]]) {
    const xs = c.map((v) => v[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), F = front(f, wallOf([x0, CB], [x1, CB], N)), O = front(f, wallOf([s < 0 ? x0 : x1, B0], [s < 0 ? x0 : x1, CB], [s, 0]));
    const m = (x1 - x0) / 2, P = along(F.e), y = 7.35;
    f.band(c, LOWER - 0.42, LOWER - 0.2, 0.08, CREAM); f.band(c, LOWER - 0.2, LOWER, 0.28, CREAM);
    tall(f, g, F, m, 1.05, 3.45, 2.1);
    const arc = (r, k, d) => P(m + Math.cos((k * Math.PI) / 12) * r, y + Math.sin((k * Math.PI) / 12) * r, d), n3 = P.n;
    for (let k = 0; k < 24; k++) {
      f.tri(LEADED, P(m, y, 0.1), arc(0.55, k, 0.1), arc(0.55, k + 1, 0.1), n3); f.quad(CREAM, arc(0.55, k, 0.16), arc(0.55, k + 1, 0.16), arc(1.05, k + 1, 0.16), arc(1.05, k, 0.16), n3);
      const a = ((k + 0.5) * Math.PI) / 12; f.quad(CREAM, arc(1.05, k, 0), arc(1.05, k + 1, 0), arc(1.05, k + 1, 0.16), arc(1.05, k, 0.16), [Math.cos(a) * P.u[0], Math.sin(a), 0]); f.quad(SASH, arc(0.5, k, 0.12), arc(0.5, k + 1, 0.12), arc(0.58, k + 1, 0.12), arc(0.58, k, 0.12), n3);
      if (k < 12) { f.quad(CREAM, arc(1.05, k, 0.32), arc(1.05, k + 1, 0.32), arc(1.32, k + 1, 0.32), arc(1.32, k, 0.32), n3); f.quad(SHEET, arc(1.32, k, 0.36), arc(1.32, k + 1, 0.36), arc(1.32, k + 1, -1.6), arc(1.32, k, -1.6), [Math.cos(a) * P.u[0], Math.sin(a), 0]); f.quad(CREAM, arc(1.05, k, 0.32), arc(1.05, k + 1, 0.32), arc(1.05, k + 1, 0.1), arc(1.05, k, 0.1), [-Math.cos(a) * P.u[0], -Math.sin(a), 0]); f.tri(CREAM, P(m, LOWER, 0.1), arc(1.32, k + 1, 0.1), arc(1.32, k, 0.1), n3); }
    }
    ledge(g, P, SASH, m - 0.02, m + 0.02, y - 0.55, y + 0.55, 0.13, 0.1);
    const Q = along(O.e), t = O.e.len / 2 + 0.15, oval = (r, k, d) => Q(t + Math.cos((k * Math.PI) / 10) * r * 0.62, 5.1 + Math.sin((k * Math.PI) / 10) * r, d);
    for (let k = 0; k < 20; k++) { f.tri(SMOOTH, Q(t, 5.1, 0.05), oval(0.62, k, 0.05), oval(0.62, k + 1, 0.05), Q.n); f.quad(CREAM, oval(0.6, k, 0.12), oval(0.6, k + 1, 0.12), oval(0.82, k + 1, 0.06), oval(0.82, k, 0.06), Q.n); }
    // Its roof falls to both outer sides from the higher walls.
    const lo = (x, z) => [x, LOWER, z], a = s < 0 ? x0 - 0.28 : x1 + 0.28, b = s < 0 ? x1 : x0, z = CB - 0.28, top = [b, 9.4, B0];
    f.quad(SHEET, lo(a, z), lo(b, z), [b, 9.4, B0 - 0.6], top, [0, 1, -1]); f.tri(SHEET, lo(a, z), top, lo(a, B0), [s, 1, 0]);
  }
}

/** Low hipped roofs of pale blue-grey sheet with broad chimneys. */
function roof(p, f) {
  const O = 1.32, y = EAVES, T = 13.1, Z = -5.1, a = X0 - O, b = X1 + O, z0 = B0 - O, z1 = F0 + O, r0 = [-2.6, T, Z], r1 = [5.25, T, Z], c = (R0 + R1) / 2, V = (x, z) => [x, y, z];
  f.quad(SHEET, V(a, z1), V(b, z1), r1, r0, [0, 1, 1]); f.quad(SHEET, V(a, z0), V(b, z0), r1, r0, [0, 1, -1]); f.tri(SHEET, V(a, z0), V(a, z1), r0, [-1, 1, 0]); f.tri(SHEET, V(b, z0), V(b, z1), r1, [1, 1, 0]);
  const m0 = M0 - O, m1 = M1 + O, j = F1 + O, k0 = [m0 + 2.2, T + 0.02, Z], k1 = [m1 - 2.2, T + 0.02, Z]; // the middle's eaves stand out further
  f.quad(SHEET, V(m0, j), V(m1, j), k1, k0, [0, 1, 1]); f.tri(SHEET, V(m0, j), V(m0, z1), k0, [-1, 1, 0]); f.tri(SHEET, V(m1, j), V(m1, z1), k1, [1, 1, 0]);
  const e0 = R0 - O, e1 = R1 + O, w = B1 - O, h = [c, T, w + 4.2], i = [c, T, Z];
  f.tri(SHEET, V(e0, w), V(e1, w), h, [0, 1, -1]); f.quad(SHEET, V(e0, w), V(e0, z0), i, h, [-1, 1, 0]); f.quad(SHEET, V(e1, w), V(e1, z0), i, h, [1, 1, 0]);
  p.limb(r0, r1, 0.05, 0.05, SEAM, 4); p.limb(h, i, 0.05, 0.05, SEAM, 4);
  for (const [x, z, u, v, top] of [[3.15, -4.1, 1, 1.5, 14.7], [-0.25, -4.3, 1, 1.5, 14.7], [c, -10.6, 1.9, 1, 15.3]]) { f.chimney(x, z, 11.6, top, u, v, CREAM); f.band([[x - u / 2, z - v / 2], [x + u / 2, z - v / 2], [x + u / 2, z + v / 2], [x - u / 2, z + v / 2]], top - 0.1, top + 0.06, 0.2, CREAM); }
  p.lathe([[0.16, 0], [0.12, 0.2], [0.2, 0.5], [0.1, 0.75], [0.13, 0.9], [0.02, 1.05]], 6, SEAM, c, 15.3, -10.6);
  for (const [e, t] of [[wallOf([M0, F0], [M0, F1], W), 0.3], [wallOf([M1, F0], [M1, F1], E), 0.3], [wallOf([X0, B0], [R0, B0], N), 4.9], [wallOf([R1, B0], [X1, B0], N), 0.3]]) { const low = e.n[1] ? LOWER : p.ground(...at(e, t, 0.3)); f.drain(e, t, low, 10.1, { out: 0.12, hex: e.n[1] ? CREAM : SEAM }); }
}

/** Lawn and shrubs, slabs to the door, a low granite wall and the iron fence on it. */
function garden(p, f, g) {
  const patch = (x0, x1, z0, z1, hex, up, step = 1.6) => { const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), V = (i, k) => { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * k) / nz; return [x, p.ground(x, z) + up, z]; }; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f.quad(hex, V(i, k), V(i + 1, k), V(i + 1, k + 1), V(i, k + 1), UP); p.bare([x0, z0], [x1, z0], [x1, z1], [x0, z1]); };
  patch(FX, 14.5, F0, FZ, LAWN, 0.05); patch(FX, X0, -16, F0, LAWN, 0.05); patch(X1, 14.5, -8, F0, LAWN, 0.05); patch(MID - 0.9, MID + 0.9, F1, FZ + 0.2, SLABS, 0.08);
  runs.forEach(({ a, b, spears }, r) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5)), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], Q = (q) => [a[0] + t[0] * q, a[1] + t[1] * q], base = (q) => p.ground(...Q(q)), H = spears ? 0.35 : 0.5;
    for (let i = 0; i < n; i++) {
      const q0 = (l * i) / n, q1 = (l * (i + 1)) / n, y = Math.max(base(q0), base(q1)) + H, P0 = Q(q0), P1 = Q(q1);
      for (const s of [1, -1]) { const V = along({ a: P0, b: P1, len: q1 - q0, n: [-t[1] * s, t[0] * s] }); ledge(f, V, WALL, 0, q1 - q0, y - 1.7, y - 0.1, 0.17); ledge(f, V, COPING, 0, q1 - q0, y - 0.1, y, 0.21); }
      const P = (q, v) => { const [u, w] = Q(q); return [u, y + v, w]; }, bar = (h, q, v, q2, v2, th = 0.016) => { const across = Math.abs(q2 - q) > Math.abs(v2 - v); for (const s of [1, -1]) h.quad(IRON, P(q - (across ? 0 : th), v - (across ? th : 0)), P(q2 + (across ? 0 : th), v - (across ? th : 0)), P(q2 + (across ? 0 : th), v2 + (across ? th : 0)), P(q - (across ? 0 : th), v2 + (across ? th : 0)), [-t[1] * s, 0, t[0] * s]); };
      const top = spears ? 1.3 : 1.65, post = (q) => { const [u, w] = Q(q); p.cyl(0.035, 0.035, top + 0.08, 6, IRON, u, y + top / 2, w); }; post(q0); if (i === n - 1) post(q1);
      if (spears) { for (const v of [0.12, 1, 1.18]) bar(f, q0, v, q1, v); for (let q = q0 + 0.14; q < q1; q += 0.14) { bar(g, q, 0, q, 1.35, 0.009); } continue; }
      // Upright rods that step sideways, held by level bars; knobs where they cross.
      bar(f, q0, top, q1, top, 0.02); bar(f, q0, 0.1, q1, 0.1, 0.02); for (const v of [0.48, 0.86, 1.24]) bar(g, q0, v, q1, v, 0.012);
      const k = Math.round((q1 - q0) / 0.31); for (let j = 1; j < k; j++) { const q = q0 + ((q1 - q0) * j) / k, o = j % 4 < 2 ? 0.085 : -0.085; if (j % 2) { bar(g, q, 0.1, q, 0.62, 0.012); bar(g, Math.min(q, q + o), 0.62, Math.max(q, q + o), 0.62, 0.012); bar(g, q + o, 0.62, q + o, 1.1, 0.012); bar(g, Math.min(q, q + o), 1.1, Math.max(q, q + o), 1.1, 0.012); bar(g, q, 1.1, q, top, 0.012); } else { bar(g, q, 0.1, q, top, 0.012); for (const v of [0.48, 1.24]) { bar(g, q - 0.06, v, q + 0.06, v, 0.04); bar(g, q - 0.02, v - 0.03, q + 0.02, v + 0.03, 0.02); } } }
    }
    for (const q of [0, l]) { const [x, z] = Q(q), y = base(q); if (r === 0 && !q) continue; p.cyl(0.07, 0.07, 2.3, 8, IRON, x, y + 1.1, z); p.cyl(0.04, 0.1, 0.12, 8, KNOB, x, y + 2.3, z); }
    if (f.fine && !spears) range(Math.floor(l / 2.4)).forEach((i) => { const q = 1.2 + 2.4 * i + hash01(r * 31 + i) * 0.7, [x, z] = Q(q), d = 0.75; const u = x + (r > 1 ? d : 0), v = z - (r > 1 ? 0 : d); shrub(f, [u, p.ground(u, v) - 0.03, v], 0.45 + hash01(r * 17 + i) * 0.5, 0.35 + hash01(r * 13 + i) * 0.3, i % 4, r * 100 + i); });
  });
}
