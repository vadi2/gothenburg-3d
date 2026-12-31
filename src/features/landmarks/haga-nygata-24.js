// Haga Nygata 24, the corner house of 1892 at Husargatan: yellow brick with striped arches, plaster in relief, a round bay on the corner and a curved gable at each end of the front.
// Read off a photo of 2013 (docs/reference/haga-nygata.md): the bay, the first gable, the windows as far as the first single one, all that surrounds them, the colours. Off the city's base map: the plan
// and the eaves. Off its aerial photo of 2025: the second gable, like the first, the blue-grey sheet, the chimneys. Guesses: how many single windows stand between the gables, the front on
// Husargatan, the whole ground floor, the yard, the slope of the roof.
import { paint } from '../../core/landmark-kit.js';
import { at, eaves } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter, gateway } from './haga-dragonen.js';
import { edge } from './linne-row.js';
import { arch, field, on } from './two-bricks.js';

const BRICK = paint('#bea27c', 'brick'), PLASTER = paint('#bc9b72', 'ochre'), LEDGE = paint('#ab8a60', 'ochre'), RELIEF = paint('#c6a77c', 0), HOLLOW = paint('#ab8b62', 0), STRIPE = paint('#5b3c39', 'brick'), PALE = paint('#c4a981', 'brick');
const SASH = paint('#7b412c', 0), OAK = paint('#6b3d29', 'wood'), FOOT = paint('#79746c', 'granite'), PIPE = paint('#7f868b', 0), SHEET = paint('#8fa0a9', 'copper'), RIM = paint('#6e7c85', 'copper'), SLATE = paint('#4d5561', 'copper'), DARK = paint('#25272c', 0), YARD = paint('#b39a78', 'brick'), CHIM = paint('#8d6a55', 'brick');
const UP = [0, 1, 0], DOWN = [0, -1, 0], N = (e) => [e.n[0], 0, e.n[1]], V = ([x, z], y) => [x, y, z];

const O = [-421.6, 984.1], place = ([x, z]) => [x - O[0], z - O[1]];
// From the north-west against the clock on the map: Husargatan, Haga Nygata, the house next door, and the two walls towards the yard with the stairs between them.
const PLAN = [[-420.6, 967.4], [-421.6, 984.1], [-394.9, 985.5], [-394, 974.3], [-411.2, 974.6], [-410.9, 967.9]].map(place), STAIRS = [[-408.4, 975.5], [-404.2, 975.5], [-404.8, 972.9], [-406.3, 972.3], [-407.8, 972.9]].map(place).reverse();
const EAVE = 12.7, TOP = EAVE + 2.6, LOW = 3.55; // LOW: the ledge over the ground floor
const [HUSAR, NYGATA] = [edge(PLAN[0], PLAN[1]), edge(PLAN[1], PLAN[2])];
const PAIRS = [3, 24], SINGLE = spread(5.2, 21.8, 6), SIDE = spread(0.6, 14.6, 5), GAP = 0.8; // middles of the windows from the northern end of Husargatan and from the corner; those of a pair stand `GAP` to each side
const BAY = { c: [0.45, -0.7], r: 1.3 };
const SHOPS = [[NYGATA, [3, 8.25], 6], [NYGATA, [14, 19.6], 16.8], [HUSAR, [2, 7.4], 4.7]], WAY_IN = 23.6, PASSAGE = 10.98; // the map's footway into the yard

export default [{ name: 'Haga Nygata 24, corner house with a round bay', at: [-408, 980], origin: O, heading: 0, door: at(NYGATA, WAY_IN, 0.6), build: house,
  shops: SHOPS.map(([e, ts, door]) => counter(e, ts, door, 2.75, EAVE, true, { y: 3.12, out: 0.08 })) }];

/** An arch over an opening `w` wide whose sides end at `y`, in stripes of two bricks; `thick` high, its middle `rise` higher. */
function striped(f, e, t, y, w, rise, thick, n = 11) {
  const P = on(e), r = (w * w) / 8 / rise + rise / 2, half = rise > w * 0.45 ? Math.PI / 2 : Math.asin(w / 2 / r), Q = (i, k) => { const a = -half + (2 * half * i) / n; return P(t + Math.sin(a) * (r + k), y + rise - r + Math.cos(a) * (r + k), 0.05); };
  for (let i = 0; i < n; i++) f.quad(i % 2 ? PALE : STRIPE, Q(i, 0), Q(i + 1, 0), Q(i + 1, thick), Q(i, thick), N(e));
}

/** One window with its surround: thin pilasters with a small capital, the arch, on the first floor a half-round field with a vase above it. */
function opening(f, F, t, floor, w, round = false) {
  const [y, h] = [[3.9, 2.05], [7.55, 1.75], [10.65, 1.4]][floor], rise = round ? w / 2 : floor ? 0.16 : 0.08, e = F.e, spring = y + h - rise;
  F.window(t, y, w, h, { frame: SASH, bar: SASH, fw: 0.05, out: 0.01, depth: 0.2, bars: [1, floor === 2 ? 0 : 1], arch: rise });
  for (const s of [-1, 1]) { const u = t + s * (w / 2 + 0.17); F.block(u, 0.2, y - 0.08, spring, 0.09, PLASTER); F.block(u, 0.27, spring - 0.1, spring + 0.12, 0.13, RELIEF); F.block(u, 0.25, y + h * 0.4, y + h * 0.4 + 0.12, 0.12, RELIEF); }
  striped(f, e, t, spring + 0.03, w + 0.06, rise, 0.34); if (floor && !round) F.block(t, 0.18, y + h + 0.02, y + h + 0.42, 0.1, RELIEF);
  F.keep(t - w / 2 - 0.35, t + w / 2 + 0.35, y - 0.1, y + h + 0.45);
  if (floor) return;
  field(f, e, HOLLOW, t - 0.45, t + 0.45, 6.9, 7.2, 0.03); arch(f, e, t, 6.98, 1.05, 0.52, 0.17, LEDGE, 0.16);
  F.block(t, 0.12, 6.98, 7.26, 0.1, RELIEF); F.block(t, 0.2, 7.1, 7.2, 0.12, RELIEF); F.block(t, 0.18, 6.96, 7.01, 0.12, RELIEF);
}

/** The curved gable over a pair of windows round `t`. */
function gable(f, F, t) {
  const e = F.e, P = on(e), half = 1.95, y0 = EAVE - 0.2, y1 = EAVE + 1.25, wide = 0.62, y2 = y1 + 0.5, hump = 0.42, k = (TOP - EAVE) / 5.5; // k: rise of the roof behind it
  const side = [[-half, y0], [-half, EAVE + 0.1], [-wide, y1], [-wide, y2], ...[1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * wide, y2 + Math.sin(a) * hump]; }), [wide, y2], [wide, y1], [half, EAVE + 0.1], [half, y0]];
  const face = (i, d) => P(t + side[i][0], side[i][1], d), n = side.length;
  for (let i = 1; i + 1 < n; i++) if (i > 1 && i < n - 3) f.tri(PLASTER, P(t, y1, 0.08), face(i, 0.08), face(i + 1, 0.08), N(e));
  f.quad(BRICK, P(t - half, y0, 0.08), P(t + half, y0, 0.08), P(t + half, EAVE + 0.1, 0.08), P(t - half, EAVE + 0.1, 0.08), N(e)); f.quad(BRICK, P(t - half, EAVE + 0.1, 0.08), P(t + half, EAVE + 0.1, 0.08), P(t + wide, y1, 0.08), P(t - wide, y1, 0.08), N(e));
  const slope = (i) => i === 1 || i === n - 3, normal = (i) => { const [a, b] = [side[i], side[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]; };
  const mitre = (i, j) => { const o = normal(i); if (slope(i) || slope(j)) return o; const q = normal(j), c = 1 + o[0] * q[0] + o[1] * q[1]; return [(o[0] + q[0]) / c, (o[1] + q[1]) / c]; }; // pieces of the moulding share their corners
  for (let i = 1; i + 2 < n; i++) { // its upper edge: sheet on the slopes, a moulding of plaster round the top
    const o = normal(i), steep = slope(i), hex = steep ? RIM : LEDGE, w = 0.12, out = steep ? 0.26 : 0.27, foot = ([x, y]) => [x, !steep && y === y1 ? y - 0.1 : y], a = [...foot(side[i]), mitre(i, i - 1)], b = [...foot(side[i + 1]), mitre(i, i + 1)]; // its feet go into the sheet
    const Q = (q, k, d) => P(t + q[0] + q[2][0] * k, q[1] + q[2][1] * k, d), dir = [(e.b[0] - e.a[0]) / e.len * o[0], o[1], (e.b[1] - e.a[1]) / e.len * o[0]];
    f.quad(hex, Q(a, -0.04, out), Q(b, -0.04, out), Q(b, w, out), Q(a, w, out), N(e)); const deep = (q) => (steep ? -(q[1] - EAVE) / k - 0.1 : -0.3); f.quad(hex, Q(a, w, out), Q(b, w, out), Q(b, w, deep(b)), Q(a, w, deep(a)), dir); f.quad(hex, Q(a, -0.04, out), Q(b, -0.04, out), Q(b, -0.04, 0.08), Q(a, -0.04, 0.08), dir.map((v) => -v));
    if (!steep) f.quad(hex, Q(a, -0.04, -0.3), Q(b, -0.04, -0.3), Q(b, w, -0.3), Q(a, w, -0.3), N(e).map((v) => -v));
  }
  f.quad(LEDGE, P(t - wide, y1, -0.3), P(t + wide, y1, -0.3), P(t + wide, y2, -0.3), P(t - wide, y2, -0.3), N(e).map((v) => -v)); for (let i = 3; i < n - 4; i++) f.tri(LEDGE, P(t, y2, -0.3), face(i, -0.3), face(i + 1, -0.3), N(e).map((v) => -v)); for (const s of [-1, 1]) f.quad(LEDGE, P(t + s * wide, EAVE + 0.2, 0.08), P(t + s * wide, EAVE + 0.2, -0.3), P(t + s * wide, y2, -0.3), P(t + s * wide, y2, 0.08), [((e.b[0] - e.a[0]) / e.len) * s, 0, ((e.b[1] - e.a[1]) / e.len) * s]);
  f.quad(LEDGE, P(t - half, EAVE + 0.1, -0.3), P(t + half, EAVE + 0.1, -0.3), P(t + wide, y1, -0.3), P(t - wide, y1, -0.3), N(e).map((v) => -v));
  F.block(t, 0.16, y2 + hump + 0.1, y2 + hump + 0.34, 0.2, LEDGE);
  striped(f, e, t, EAVE + 0.36, 0.5, 0.25, 0.14, 9); F.block(t, 0.36, EAVE + 0.22, EAVE + 0.56, 0.12, RELIEF); F.block(t, 0.7, y1 + 0.05, y1 + 0.34, 0.12, RELIEF); // the round ornament and the relief above it
}

/** The cornice's arch over a top window: its face, and its upper and lower side; behind, it ends in the roof. */
function brow(f, e, t) {
  const P = on(e), y = EAVE - 0.22, w = 1.5, rise = 0.28, thick = 0.16, n = 4, out = 0.36, Q = (i, k, d) => { const a = Math.PI * (1 - i / n); return P(t + Math.cos(a) * (w / 2 + k), y + Math.sin(a) * (rise + k), d); };
  arch(f, e, t, y, w, rise, thick, LEDGE, out);
  for (let i = 0; i < n; i++) { f.quad(LEDGE, Q(i, thick, out), Q(i + 1, thick, out), Q(i + 1, thick, -0.25), Q(i, thick, -0.25), UP); f.quad(LEDGE, Q(i, 0, out), Q(i + 1, 0, out), Q(i + 1, 0, 0), Q(i, 0, 0), DOWN); }
  for (const i of [0, n]) f.quad(LEDGE, Q(i, 0, out), Q(i, thick, out), Q(i, thick, 0), Q(i, 0, 0), DOWN);
}

function house(p, f, drop) {
  const E = PLAN.map((a, i) => edge(a, PLAN[(i + 1) % PLAN.length])), fronts = [[HUSAR, SIDE, []], [NYGATA, SINGLE, PAIRS]];
  E.forEach((e, i) => { field(f, e, i < 2 ? PLASTER : YARD, 0, e.len, -drop, LOW); field(f, e, i < 2 ? BRICK : YARD, 0, e.len, LOW, EAVE); });

  for (const [e, singles, pairs] of fronts) {
    const F = front(f, e), L = e.len, block = (y0, y1, d, hex) => F.block(L / 2, L, y0, y1, d, hex);
    for (let floor = 0; floor < 3; floor++) {
      for (const t of singles) opening(f, F, t, floor, 1.15);
      for (const t of pairs) for (const s of [-1, 1]) opening(f, F, t + s * GAP, floor, 0.95, floor === 2);
    }
    for (const t of pairs) gable(f, F, t);
    // Ledges, the band of leaves under the top floor, level strips of plaster in the brick.
    block(LOW - 0.12, LOW, 0.1, LEDGE); block(LOW, LOW + 0.18, 0.18, SASH); block(6.55, 6.72, 0.05, STRIPE); block(6.72, 6.86, 0.14, LEDGE); block(6.86, 6.98, 0.24, LEDGE);
    block(9.95, 10.4, 0.05, PLASTER); block(9.86, 9.95, 0.1, LEDGE); block(10.4, 10.52, 0.13, LEDGE);
    for (const t of [...singles, ...pairs]) for (let i = -3; i <= 3; i++) F.block(t + i * 0.2, 0.13, 10.02 + (i & 1) * 0.06, 10.27 + (i & 1) * 0.06, 0.1, RELIEF);
    F.lines([4.35, 5.05], 0.16, PLASTER, 0, L, 0.02);
    // Under the eaves: dark frames in the brick, brackets, and a cornice that rises over each window.
    const all = [...singles, ...pairs.flatMap((t) => [t - GAP, t + GAP])].sort((a, b) => a - b);
    for (let i = 0; i + 1 < all.length; i++) { const a = all[i] + 0.98, b = all[i + 1] - 0.98; if (b - a < 0.4) continue; for (const [y0, y1] of [[10.8, 10.88], [12.0, 12.08]]) field(f, e, STRIPE, a, b, y0, y1, 0.015); for (const t of [a, b - 0.08]) field(f, e, STRIPE, t, t + 0.08, 10.88, 12.0, 0.015); }
    for (const t of singles) { for (const s of [-1, 1]) F.block(t + s * 0.8, 0.16, 12.0, 12.45, 0.24, RELIEF); brow(f, e, t); }
    const free = pairs.length ? [[pairs[0] + 1.95, pairs[1] - 1.95]] : [[0, L]]; for (const [a, b] of free) { F.block((a + b) / 2, b - a, 12.45, 12.58, 0.2, LEDGE); F.block((a + b) / 2, b - a, 12.58, EAVE, 0.34, LEDGE); }
    for (const t of pairs.length ? [pairs[0] + 2.1, pairs[1] - 2.1] : [0.3]) { F.drain(t, LOW - 0.14, EAVE - 0.1, PIPE, 0.27); F.drain(t, -drop, LOW - 0.1, PIPE, 0.12); } // set back under the ledge
    // The ground floor: plaster over a foot of granite, shop windows with a door between them.
    for (const [w, ts, d] of SHOPS) if (w === e) { for (const t of ts) { F.window(t, 0.7, 2.3, 2.05, { frame: OAK, bar: OAK, fw: 0.1, out: 0.04, bars: [2, 1], lit: 1, shop: true }); } F.door(d, 2.75, 1.15, { frame: OAK, glass: OAK, bar: OAK, fw: 0.1, out: 0.04, bars: [1, 1], door: true, panes: true }); F.keep(d - 0.7, d + 0.7, -9, 3); }
    if (e === NYGATA) { F.door(WAY_IN, 2.8, 1.3, { frame: PLASTER, glass: OAK, bar: OAK, fw: 0.16, out: 0.06, bars: [1, 1], door: true, panes: true }); F.keep(WAY_IN - 0.8, WAY_IN + 0.8, -9, 3); }
    if (e === NYGATA) gateway(F, PASSAGE);
    F.lines([-drop], drop + 0.35, FOOT, -0.05, L + 0.05, 0.05); F.lines([0.9, 1.5, 2.1, 2.7], 0.03, HOLLOW, 0, L);
  }

  // The bay on the corner: a rounded foot, two floors with narrow windows, a squat hood with a thin spire.
  const SIDES = 20, circle = (r) => Array.from({ length: SIDES }, (_, i) => { const a = -(i / SIDES) * 2 * Math.PI; return [BAY.c[0] + Math.cos(a) * r, BAY.c[1] + Math.sin(a) * r]; }), ring = (r, y0, y1, hex) => f.walls(circle(r), y0, y1, hex), R = BAY.r;
  const cone = (r0, r1, y0, y1, hex) => { const a = circle(r0), b = circle(r1); a.forEach((q, i) => { const j = (i + 1) % SIDES, m = -((i + 0.5) / SIDES) * 2 * Math.PI, s = r0 > r1 ? 1 : -1; f.quad(hex, V(q, y0), V(a[j], y0), V(b[j], y1), V(b[i], y1), [Math.cos(m) * Math.abs(y1 - y0), s * Math.abs(r0 - r1), Math.sin(m) * Math.abs(y1 - y0)]); }); };
  const step = (r, y0, y1, hex) => { ring(r, y0, y1, hex); cone(r, R - 0.05, y1, y1 + 0.001, hex); cone(R - 0.05, r, y0 - 0.001, y0, hex); };
  cone(0.25, 0.62, 2.2, 2.75, PLASTER); cone(0.62, 0.95, 2.75, 3.2, RELIEF); cone(0.95, R + 0.1, 3.2, 3.75, PLASTER); f.tri(PLASTER, V(circle(0.25)[0], 2.2), V(circle(0.25)[7], 2.2), V(circle(0.25)[13], 2.2), DOWN);
  ring(R, 3.7, 12.6, BRICK); step(R + 0.2, 3.75, 3.95, LEDGE); step(R + 0.05, 3.95, 4.5, PLASTER); step(R + 0.14, 4.5, 4.62, LEDGE); step(R + 0.1, 6.6, 6.72, STRIPE); step(R + 0.16, 6.72, 6.98, LEDGE); step(R + 0.05, 7.2, 7.5, PLASTER); step(R + 0.13, 9.86, 9.95, LEDGE); step(R + 0.05, 9.95, 10.4, PLASTER); step(R + 0.15, 10.4, 10.52, LEDGE); step(R + 0.3, 12.55, 12.8, LEDGE);
  const W = circle(R); for (let i = 0; i < SIDES; i++) { const g = edge(W[i], W[(i + 1) % SIDES]); if (i !== 9 && i !== 12) continue; // towards the west and the south-west
    const F = front(f, g); for (const [y, h] of [[4.75, 1.7], [7.65, 1.8], [10.65, 1.45]]) { F.window(g.len / 2, y, 0.32, h, { frame: SASH, bar: SASH, fw: 0.04, out: 0.02, bars: [0, 0], depth: 0, arch: true }); for (const s of [0.02, g.len - 0.02]) F.block(s, 0.1, y - 0.05, y + h - 0.16, 0.08, RELIEF); F.block(g.len / 2, 0.5, y + h + 0.03, y + h + 0.2, 0.05, STRIPE); } }
  cone(R + 0.28, R + 0.36, 12.799, 12.8, SLATE); cone(R + 0.36, 1.15, 12.8, 13.4, SLATE); cone(1.15, 0.5, 13.4, 14.1, SLATE); ring(0.46, 14.05, 14.5, DARK); cone(0.46, 0.62, 14.48, 14.5, SLATE); cone(0.62, 0.55, 14.5, 14.62, SLATE); cone(0.55, 0.24, 14.62, 15.3, SLATE); cone(0.24, 0.03, 15.3, 17.5, SLATE); cone(0.02, 0.11, 17.45, 17.56, SLATE); cone(0.11, 0.02, 17.56, 17.67, SLATE);

  // The stairs in the yard, and the roof: two ridges that meet over the corner, gables of brick at both ends.
  f.walls(STAIRS, -drop, EAVE + 0.5, YARD); STAIRS.forEach((q, i) => { if (i > 1) f.tri(SHEET, V(STAIRS[0], EAVE + 0.5), V(STAIRS[i - 1], EAVE + 0.5), V(q, EAVE + 0.5), UP); });
  const lip = eaves(p, f, PLAN, EAVE, 0.3, RIM), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], M = V(mid(PLAN[1], PLAN[4]), TOP), NORTH = V(mid(lip[0], lip[5]), TOP), EAST = V(mid(lip[2], lip[3]), TOP), l = lip.map((q) => V(q, EAVE));
  f.quad(SHEET, l[0], l[1], M, NORTH, UP); f.quad(SHEET, l[1], l[2], EAST, M, UP); f.quad(SHEET, l[3], l[4], M, EAST, UP); f.quad(SHEET, l[4], l[5], NORTH, M, UP);
  for (const [a, b, r, e] of [[l[5], l[0], NORTH, E[5]], [l[2], l[3], EAST, E[2]]]) f.tri(YARD, a, b, r, N(e));
  for (const [x, z, w, d] of [[-415.6, 981, 1.3, 0.8], [-408.8, 980.8, 0.8, 1.6], [-405.6, 981, 0.8, 1.2], [-402, 980.4, 0.7, 0.8], [-416.2, 972.6, 0.5, 0.7]]) f.chimney(...place([x, z]), EAVE + 1.2, TOP + 0.9, w, d, CHIM);
  // Yard windows.
  for (const [e, n] of [[E[3], 6], [E[4], 2]]) { const F = front(f, e); for (const t of spread(0.4, e.len - 0.4, n)) if (e !== E[3] || t < 9.6 || t > 15.2) for (const y of [1.2, 4.3, 7.4, 10.4]) F.window(t, y, 1.1, 1.7, { frame: SASH, bar: SASH, fw: 0.06, out: 0.01, bars: [1, 1] }); }
}
