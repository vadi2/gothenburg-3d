// Two houses of 1995 on Konstepidemins väg by Linnéplatsen: Psykologiska institutionen, two wings of red brick round a glazed court, and the former BASF house, white slabs with round corners.
// Read off photos in the city museum's report (linneplatsen in docs/reference/photos.md, pages 37 and 41) and one of Akademiska Hus (psykologen there): gables, entrances, order and size of the windows, colours, the curved front
// with its recess, terrace and round corners. Read off the city's aerial photo of 2025: both roofs, the solar panels, the glass vault, the three shelters in the court. Heights: the city's survey, and the storeys in the photos.
// Guesses: the sides towards the hill, the south side of the brick house, how many windows the long sides have, the slope of the roofs. Signs and flags are left out.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { slab, upright } from './haga-kanonen.js';
import { low } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), V = ([x, z], y) => [x, y, z], DOWN = [0, -1, 0], round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const WHITE = flat('#e2e2dc'), GLASS = flat('#33434e'), GREY = flat('#6a7278'), PANEL = flat('#1f262e'), LINE = flat('#a9b0b4'), IRON = flat('#2b2f31');

/** A rail along the edge `e` of a flat roof at height `y`, seen from both sides. */
function rail(f, e, y, h, hex) {
  const n = Math.max(1, Math.round(e.len / 1.3));
  for (const s of [1, -1]) {
    const put = (t, w, a, b) => f.block(...off(at(e, t), e.n, -0.1), s * e.n[0], s * e.n[1], w, a, b, 0.025, hex);
    for (const k of [0.33, 0.66, 1]) put(e.len / 2, e.len, y + h * k - 0.05, y + h * k); for (let i = 0; i <= n; i++) put((e.len * i) / n, 0.05, y - 0.3, y + h - 0.05);
  }
}

export default [
  { name: 'Psykologiska institutionen', at: [-749.5, 1914], also: [[-767, 1977], [-773, 1960.5]], origin: [-768.5, 1906], heading: 0, door: [-3, 16], build: brickHouse, fine: true, get solids() { return [box(3.6, 6.6, 11.43, 20.4), ...PIERS, ...POSTS.map(([x, z]) => [[x - 0.09, z - 0.09], [x + 0.09, z - 0.09], [x + 0.09, z + 0.09], [x - 0.09, z + 0.09]])]; } },
  { name: 'Plikt- och prövningsverket', at: [-777, 2025], origin: [-779, 2020], heading: 0, door: [-6.6, -19.4], build: whiteHouse },
];

/* ---------- Psykologiska institutionen ---------- */
// Metres along the wings from their western end, and across them from the north wall.
const U = [0.9876, 0.1572], W = (u, v) => [u * U[0] - v * U[1], u * U[1] + v * U[0]], box = (u0, u1, v0, v1) => [W(u0, v0), W(u0, v1), W(u1, v1), W(u1, v0)];
const END = 49.2, NORTH = [0, END, 0, 11.43], SOUTH = [-2.84, END, 20.4, 32.35], EAVE = 13.7, RISE = 1.2, SILLS = [0.9, 4, 7.1, 9.9, 12];
const SHELTERS = [[-1, 7.7, 39.5, 54.3], [23.2, 31.8, 40.8, 71], [7.8, 22.3, 62, 71.5]];

const PIERS = [[11.43, 12.03], [14.1, 15], [17, 17.9], [19.8, 20.4]].map(([v0, v1]) => box(0.51, 1.21, v0, v1)), POSTS = SHELTERS.flatMap(posts); // what stands on the ground outside the map's outline

function brickHouse(p, f, drop) {
  const BRICK = paint('#c47f63', 'brick'), DARK = flat('#8a4a38'), ROOF = paint('#c3c7c5', 'copper'), HIP = paint('#77818a', 'copper'), RIM = flat('#a9aeb0');
  const o = { frame: WHITE, bar: WHITE, fw: 0.07, out: 0.02, depth: 0.14, lit: 0.4 };
  for (const [u0, u1, v0, v1] of [NORTH, SOUTH]) {
    const ring = box(u0, u1, v0, v1), [west, south, east, north] = round(ring), vm = (v0 + v1) / 2, top = EAVE + RISE, outer = v0 ? south : north, open = v0 ? north : south;
    f.walls(ring, -drop, EAVE, BRICK);
    for (const [e, u, s] of [[west, u0, -1], [east, u1, 1]]) {
      f.tri(BRICK, V(e.a, EAVE), V(e.b, EAVE), V(W(u, vm), top), [e.n[0], 0, e.n[1]]);
      for (const v of [v0, v1]) { const a = W(u + s * 0.15, v + (v === v0 ? -0.2 : 0.2)), b = W(u + s * 0.15, vm); upright(f, RIM, e.n, V(a, EAVE - 0.22), V(b, top - 0.18), V(b, top + 0.05), V(a, EAVE)); f.quad(RIM, V(a, EAVE - 0.22), V(b, top - 0.18), V(W(u, vm), top - 0.18), V(W(u, v === v0 ? v - 0.2 : v + 0.2), EAVE - 0.22), DOWN); }
    }
    for (const v of [v0 - 0.2, v1 + 0.2]) slab(f, ROOF, V(W(u0 - 0.15, v), EAVE), V(W(u1 + 0.15, v), EAVE), V(W(u1 + 0.15, vm), top + 0.05), V(W(u0 - 0.15, vm), top + 0.05));
    for (const [e, v] of [[outer, v0 ? v1 + 0.2 : v0 - 0.2], [open, v0 ? v0 - 0.2 : v1 + 0.2]]) { const a = W(u0 - 0.15, v), b = W(u1 + 0.15, v); upright(f, RIM, e.n, V(a, EAVE - 0.22), V(b, EAVE - 0.22), V(b, EAVE), V(a, EAVE)); const w = v < v0 ? v0 : v1; f.quad(RIM, V(a, EAVE - 0.22), V(b, EAVE - 0.22), V(W(u1 + 0.15, w), EAVE - 0.22), V(W(u0 - 0.15, w), EAVE - 0.22), DOWN); }
    // The gable towards the street: three windows a floor in the middle, sills that run through under the upper ones, one under the ridge.
    const m = west.len / 2;
    gable(west, m);
    gable(east, m);
    side(outer, spread(0.7, outer.len - 0.7, 20)); side(open, v0 ? [1.5] : [], [1, 2, 3]);
    function gable(e, m) {
      const F = front(f, e);
      SILLS.slice(0, 4).forEach((y, i) => {
        const list = [[m - 2.35, 1.45], [m, i === 3 ? 0.95 : 1.15], [m + 2.35, 1.45]];
        for (const [t, w] of list) { const s = i ? y : low(p, e, t, y); if (s < y + 1) F.window(t, s, w, y + 1.75 - s, { ...o, bars: [1, 1] }); if (i < 2) F.block(t, w + 0.3, s - 0.14, s - 0.02, 0.09, WHITE); }
        if (i >= 2) F.block(m, 6.5, y - 0.14, y - 0.02, 0.09, WHITE);
      });
      F.window(m, 12, 1, 1.4, { ...o, bars: [1, 0] }); F.block(m, 1.3, 11.86, 11.98, 0.09, WHITE); courses(F);
    }
    function side(e, ts, list = [0, 1, 2, 3, 4]) {
      const F = front(f, e);
      for (const i of list) for (const t of ts) { const y = SILLS[i], h = i === 4 ? 1.35 : 1.7, s = Math.max(y, p.ground(...at(e, t)) + 0.3); if (y + h - s > 0.7) { F.window(t, s, 1.35, y + h - s, { ...o, bars: [1, i === 4 ? 0 : 1] }); F.block(t, 1.6, s - 0.12, s - 0.01, 0.08, WHITE); } }
      courses(F);
    }
  }
  /** Darker courses that stand back a little, one in every seven or so. */
  function courses(F) { F.lines(Array.from({ length: 22 }, (_, i) => 0.45 + i * 0.6), 0.07, DARK); }

  // Between the wings: the glazed court, whose western wall stands behind the entrance, under a hipped roof with bands of glass.
  const wall = edge(W(6.58, 11.43), W(6.58, 20.4)), y1 = 14.7; f.quad(GLASS, V(wall.a, 0), V(wall.b, 0), V(wall.b, y1), V(wall.a, y1), [wall.n[0], 0, wall.n[1]]);
  const back = edge(W(END - 0.4, 20.4), W(END - 0.4, 11.43)); f.quad(BRICK, V(back.a, -drop), V(back.b, -drop), V(back.b, EAVE), V(back.a, EAVE), [back.n[0], 0, back.n[1]]); f.quad(ROOF, V(W(44, 11.4), EAVE), V(W(END - 0.4, 11.4), EAVE), V(W(END - 0.4, 20.4), EAVE), V(W(44, 20.4), EAVE), [0, 1, 0]);
  for (let t = 0; t <= 9; t += 1.121) f.block(...at(wall, Math.min(t, wall.len)), ...wall.n, 0.09, 6.9, y1, 0.08, LINE); for (const y of [8.7, 10.5, 12.3, 14.1]) f.block(...at(wall, wall.len / 2), ...wall.n, wall.len, y, y + 0.09, 0.08, LINE);
  const [a0, a1, b0, b1, H] = [6.3, 45.3, 9.6, 24.6, 17.3], bm = (b0 + b1) / 2, hip = box(a0, a1, b0, b1), R0 = W(a0 + 5, bm), R1 = W(a1 - 5, bm), [hw, hs, he, hn] = round(hip);
  f.walls(hip, EAVE - 0.4, y1, RIM); slab(f, HIP, V(hw.a, y1), V(hw.b, y1), V(R0, H)); slab(f, HIP, V(he.a, y1), V(he.b, y1), V(R1, H)); slab(f, HIP, V(hs.a, y1), V(hs.b, y1), V(R1, H), V(R0, H)); slab(f, HIP, V(hn.a, y1), V(hn.b, y1), V(R0, H), V(R1, H));
  const on = (u, k, s) => { const v = bm + s * (1 - k) * (bm - b0), up = 0.05; return V(W(u, v), y1 + k * (H - y1) + up); }; // k = how far up the slope
  const pane = (hex, s, u0, u1, k0, k1, lift = 0) => slab(f, hex, ...[[u0, k0], [u1, k0], [u1, k1], [u0, k1]].map(([u, k]) => { const q = on(u, k, s); return [q[0], q[1] + lift, q[2]]; }));
  pane(flat('#4a5a66'), -1, a0 + 6, a1 - 6, 0.42, 0.9); pane(flat('#8fa3ae'), 1, a0 + 5, a1 - 5, 0.15, 0.93); for (const u of [16.5, 27]) pane(WHITE, 1, u, u + 5.5, 0.3, 0.75, 0.03);
  for (let u = a0 + 6; u < a1 - 5.5; u += 1.5) { pane(LINE, -1, u, u + 0.07, 0.42, 0.9, 0.04); pane(LINE, 1, u, u + 0.07, 0.15, 0.93, 0.06); }

  // The entrance: a block of two floors, open below between brick piers, a terrace with an iron rail on top.
  const E = box(0.5, 6.5, 11.43, 20.4), [ew, es, ee, en] = round(E), D = 7, porch = 2.9, G = front(f, ew), N = [ew.n[0], 0, ew.n[1]];
  f.quad(BRICK, V(ew.a, porch), V(ew.b, porch), V(ew.b, D), V(ew.a, D), N); f.quad(ROOF, V(ew.a, D - 0.25), V(ew.b, D - 0.25), V(es.b, D - 0.25), V(ee.b, D - 0.25), [0, 1, 0]); f.quad(flat('#b8b1a3'), V(ew.a, porch), V(ew.b, porch), V(es.b, porch), V(ee.b, porch), DOWN);
  const inside = edge(W(3.6, 11.43), W(3.6, 20.4)); f.quad(flat('#c9a878'), V(inside.a, -0.8), V(inside.b, -0.8), V(inside.b, porch), V(inside.a, porch), N);
  for (const pier of PIERS) f.walls(pier, -drop, porch, BRICK);
  const I = front(f, inside); for (const [t, w] of [[1.8, 1.9], [4.5, 2.2], [7.3, 1.9]]) { const y = p.ground(...at(inside, t)) + 0.08; I.window(t, y, w, 2.5 - y, { frame: IRON, bar: IRON, bars: [1, 0], fw: 0.07, out: 0.03, depth: 0.05, lit: 0.9 }); }
  G.window(3.9, 3.95, 1, 2.3, { ...o, bars: [1, 1] }); G.block(3.9, 1.35, 3.8, 3.93, 0.3, IRON); for (let i = 0; i <= 8; i++) f.fine.block(...at(ew, 3.3 + i * 0.15), ...ew.n, 0.025, 3.93, 4.9, 0.3, IRON); G.block(3.9, 1.3, 4.86, 4.92, 0.32, IRON);
  G.lines(Array.from({ length: 8 }, (_, i) => porch + 0.35 + i * 0.5), 0.07, DARK); rail(f, ew, D, 1.05, IRON); G.block(ew.len / 2, ew.len, D - 0.05, D + 0.05, 0.08, RIM);

  // Solar panels: fields on both slopes of each wing [from, to along it, from, to across it].
  for (const [u0, u1, v0, v1] of [[11, 25, 1.2, 5.3], [11, 25, 6.1, 9.3], [26.5, 42, 1.2, 5.3], [26.5, 42, 6.1, 9.3], [-1.5, 5.2, 21.4, 25.8], [-1.5, 5.2, 27, 31.4], [11, 25, 27, 31.4], [26, 42, 27, 31.4]]) {
    const [lo, hi] = v0 < 12 ? [0, 11.43] : [20.4, 32.35], vm = (lo + hi) / 2, h = (v, up) => EAVE + RISE * (1 - Math.abs(v - vm) / (vm - lo)) + up, field = (F, hex, a, b, c, d, up) => slab(F, hex, V(W(a, c), h(c, up)), V(W(b, c), h(c, up)), V(W(b, d), h(d, up)), V(W(a, d), h(d, up)));
    field(f, PANEL, u0, u1, v0, v1, 0.16); { const [v, s] = v0 < vm ? [v0, -1] : [v1, 1], [a, b] = [W(u0, v), W(u1, v)], y = h(v, 0); f.quad(PANEL, V(a, y), V(b, y), V(b, y + 0.16), V(a, y + 0.16), [-U[1] * s, 0, U[0] * s]); } for (let u = u0 + 1.05; u < u1 - 0.5; u += 1.05) field(f.fine, LINE, u, u + 0.035, v0, v1, 0.18); for (let v = v0 + 1.6; v < v1 - 0.5; v += 1.6) field(f.fine, LINE, u0, u1, v, v + 0.035, 0.18);
  }

  // The court: three shelters under solar panels, and the two sheds that the map has beneath them.
  for (const [u0, u1, v0, v1] of SHELTERS) {
    const ring = box(u0, u1, v0, v1), g = Math.max(...ring.map(([x, z]) => p.ground(x, z))), y = g + 2.8, long = v1 - v0 > u1 - u0;
    p.prism(ring, y, y + 0.22, RIM, PANEL); posts([u0, u1, v0, v1]).forEach(([x, z]) => p.box(0.18, y - g + 1.5, 0.18, GREY, x, (y + g - 1.5) / 2, z));
    const n = Math.round((long ? v1 - v0 : u1 - u0) / 3); for (let i = 1; i < n; i++) { const k = i / n, q = long ? box(u0, u1, v0 + (v1 - v0) * k - 0.08, v0 + (v1 - v0) * k + 0.08) : box(u0 + (u1 - u0) * k - 0.08, u0 + (u1 - u0) * k + 0.08, v0, v1); slab(f, LINE, ...q.map((a) => V(a, y + 0.24))); }
  }
  for (const ring of [[[-3, 69.6], [5.7, 69.4], [5.7, 72.3], [-2.9, 72.4]], [[-7.9, 53], [-8.1, 54.6], [-1.9, 56.5], [-1.9, 53.9]]]) { const g = Math.min(...ring.map(([x, z]) => p.ground(x, z))); f.walls(ring, g - 0.5, g + 2.5, GREY); p.prism(ring, g + 2.45, g + 2.55, GREY, GREY); }
}
function posts([u0, u1, v0, v1]) { const n = Math.round((v1 - v0) / 5); return Array.from({ length: n + 1 }, (_, i) => [u0 + 0.4, u1 - 0.4].map((u) => W(u, v0 + 0.4 + ((v1 - v0 - 0.8) * i) / n))).flat(); }

/* ---------- Plikt- och prövningsverket ---------- */
const P = ([x, z]) => [x + 779, z - 2020];
/** A ring through `list` of [x, z, radius of the corner, pieces]. */
function rounded(list) {
  return list.flatMap(([x, z, r, k = 4], i) => {
    const c = P([x, z]); if (!r) return [c];
    const [a, b] = [list[(i + list.length - 1) % list.length], list[(i + 1) % list.length]].map(P), one = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + ((q[0] - c[0]) * r) / l, c[1] + ((q[1] - c[1]) * r) / l]; }, s = one(a), e = one(b);
    return Array.from({ length: k + 1 }, (_, j) => { const t = j / k, w = [(1 - t) ** 2, 1.17 * t * (1 - t), t * t], sum = w[0] + w[1] + w[2]; return [0, 1].map((d) => (w[0] * s[d] + w[1] * c[d] + w[2] * e[d]) / sum); });
  });
}
const HUB = [-779.4, 2005.5], RAD = 8.4, PIECES = 9, ray = (i, r) => { const a = -Math.PI / 2 - ((i / PIECES) * Math.PI) / 2; return P([HUB[0] + Math.cos(a) * r, HUB[1] + Math.sin(a) * r]); };
const ARC = Array.from({ length: PIECES + 1 }, (_, i) => ray(i, RAD));

function whiteHouse(p, f, drop) {
  const WALL = flat('#d6cfc3'), JOINT = flat('#b3aaa1'), BAND = flat('#7d858a'), ROOF = flat('#6d7175'), DECK = paint('#8f6f58', 'wood'), PLANTS = flat('#5d6644'), STONE = paint('#a39c91', 'granite'), TOP = 16.2, MID = 12.2, LOW = 4.4, OPEN = 7.4;
  const EAST = [[-767.1, 2041.1, 1.6], [-763.4, 2013.9, 0], [-760.5, 2014.2, 0.8], [-759.9, 2009.4, 0], [-762.6, 2008.9, 0], [-761.3, 1998.9, 1.6]], WEST = [[-792, 2005.6, 2.6], [-795.7, 2032.7, 0], [-797.6, 2032.8, 0.7], [-799.6, 2048.5, 3.2, 5]];
  const SOUTHEAST = [[-769.2, 2053.6, 2], [-768, 2044.1, 0.9], [-770.2, 2043.8, 0], [-769.7, 2041.4, 0]], CUT = [[-775.7, 2052.51, 7.5, 7], [-775.7, 2041.6, 0], [-769.6, 2041.4, 0]];
  const o = { frame: GREY, bar: GREY, bars: [1, 1], fw: 0.05, out: 0.01, depth: 0.14, lit: 0.4 };
  // Three plans on top of each other, each with its curved front as a list of its own: [plan, from, to, windows by floor].
  const plans = [[rounded([...WEST, ...SOUTHEAST, ...EAST]), -drop, LOW], [rounded([...WEST, ...CUT, ...EAST]), LOW, MID], [rounded([[-792.2, 2032.6, 0], ...WEST.slice(1), ...CUT, ...EAST]), MID, TOP]];
  for (const [i, [ring, y0, y1]] of plans.entries()) {
    const E = [...ring.map((a, j) => edge(a, ring[j + 1] ?? ARC[0])), edge(ARC.at(-1), ring[0])];
    for (const e of E) { f.quad(WALL, V(e.a, y0), V(e.b, y0), V(e.b, y1), V(e.a, y1), [e.n[0], 0, e.n[1]]); if (e.len > 0.3) glaze(e, i); }
    const lid = i ? [...ring, ...ARC] : rounded([[-781, 2045, 0], [-781, 2051.5, 0], ...SOUTHEAST, [-775.7, 2041.4, 0]]); // the lowest part shows its roof in the south-east only
    p.prism(lid, y1 - 0.62, y1 - 0.6, WALL, [PLANTS, DECK, ROOF][i]);
    for (const e of i ? [...E, ...round(ARC).slice(0, -1)] : E.filter((e) => e.a[0] > -20 && Math.min(e.a[1], e.b[1]) > 21)) f.quad(WALL, V(e.a, y1 - 0.62), V(e.b, y1 - 0.62), V(e.b, y1), V(e.a, y1), [-e.n[0], 0, -e.n[1]]); // the inner side of the parapet
  }
  /** Windows and joints of one wall in the lower (0), middle (1) or top (2) part. */
  function glaze(e, part) {
    const F = front(f, e), x = e.n[0], L = e.len, west = x < -0.9, bend = L < 2.3, mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], nose = bend && (mid[0] < -11.5 ? mid[1] < 0 || mid[1] > 24 : false), n = Math.max(1, Math.round(L / 3.1));
    if (part === 2) { // a band of glass and grey sheet right round the top floor
      if (L > 1) f.block(...at(e, L / 2), ...e.n, L, 12.75, 14.35, 0.02, BAND);
      const k = Math.max(1, Math.round(L / 1.9)); if (L > 1) for (const t of spread(0, L, k)) F.window(t, 12.85, Math.min(1.5, (L / k) * 0.86), 1.4, { ...o, bars: [2, 1] });
    } else if (nose) for (const y of part ? [4.95, 8.6] : p.ground(...mid) > -1.6 ? [1.2] : []) F.window(L / 2, y, L * 0.92, 2.1, { ...o, bars: [1, 2], depth: 0.2 }); // the glazed round corners
    else if (bend) return;
    else if (part === 1) for (const y of [5.3, 9.1]) for (const t of west && L > 20 ? pairs(L) : spread(0.8, L - 0.8, n)) F.window(t, y, 1.15, 1.55, o);
    else {
      for (const t of west && L > 20 ? pairs(L) : spread(0.8, L - 0.8, n)) {
        const g = p.ground(...at(e, t)), s = Math.max(1.3, g + 0.4); if (s < 2.4) F.window(t, s, west ? 1.6 : 1.25, 3.3 - s, { ...o, bars: [2, 1] });
        if (g < -1.35) F.window(t, -0.85, 0.95, 0.6, { ...o, bars: [1, 0] });
      }
    }
    if (L > 3) { F.lines(part === 2 ? [15.1] : part ? [6.95, 8.75, 10.9] : [0.9, 3.55], 0.03, JOINT); F.strips(1.55, 0.03, part === 2 ? 14.4 : part ? LOW : 0.9, part === 2 ? TOP : part ? MID : LOW, JOINT, 0.012); }
  }
  function pairs(L) { return [0.13, 0.38, 0.63, 0.87].flatMap((k) => [L * k - 1, L * k + 1]); }

  // The curved front: closed above, set back below under a flat ceiling, where a glazed band bulges over the entrance.
  ARC.slice(1).forEach((b, i) => {
    const e = edge(ARC[i], b), F = front(f, e), N = [e.n[0], 0, e.n[1]], shut = i === 0 || i === PIECES - 1, q = (hex, a, c, y0, y1, n = N) => f.quad(hex, V(a, y0), V(c, y0), V(c, y1), V(a, y1), n);
    q(WALL, e.a, e.b, shut ? -drop : OPEN, TOP); f.block(...at(e, e.len / 2), ...e.n, e.len, 12.75, 14.35, 0.02, BAND);
    F.window(e.len / 2, 12.85, 1.15, 1.4, { ...o, bars: [2, 1] }); if (i % 2 === 0) F.window(e.len / 2, 9.1, 1.1, 1.55, o); F.lines([8.3, 11.5, 15.1], 0.03, JOINT); if (shut) return;
    const [A, B] = [i, i + 1].map((k) => (r) => ray(k, r)), door = i > 2 && i < 6;
    f.quad(WALL, V(e.a, OPEN), V(e.b, OPEN), V(B(5), OPEN), V(A(5), OPEN), DOWN); // ceiling
    const g = edge(A(6.9), B(6.9)); q(WALL, g.a, g.b, 3.75, OPEN); front(f, g).window(g.len / 2, 4.8, g.len * 0.97, 2.55, { ...o, bars: [2, 2], fw: 0.02, depth: 0.05, lit: 0.8 }); f.quad(WALL, V(g.a, 3.75), V(g.b, 3.75), V(B(5), 3.75), V(A(5), 3.75), DOWN);
    const d = edge(A(5.4), B(5.4)); q(door ? GLASS : WALL, d.a, d.b, -0.6, 3.75); if (door) front(f, d).window(d.len / 2, 0.5, d.len * 0.9, 2.6, { ...o, frame: IRON, bar: IRON, bars: [1, 0], depth: 0.05, lit: 0.95 });
    p.prism([A(9), B(9), B(5.4), A(5.4)].reverse(), 2.95, 3.2, WALL, WALL);
    for (const [r, y] of [[8.3, 0.45], [8.65, 0.3], [9, 0.15]]) p.prism([A(r), B(r), B(5.4), A(5.4)].reverse(), y - 1.2, y, STONE, STONE);
  });
  for (const k of [1, PIECES - 1]) { const [a, b] = [ray(k, RAD), ray(k, 5)], e = edge(a, b), s = k === 1 ? 1 : -1, dir = ray(k + s * 0.5, 7), n = [dir[0] - a[0], 0, dir[1] - a[1]]; f.quad(WALL, V(e.a, -0.8), V(e.b, -0.8), V(e.b, OPEN), V(e.a, OPEN), n); } // cheeks of the recess
  for (const k of [3, 6]) { const [x, z] = ray(k, 6.35); f.walls([[x - 0.35, z - 0.35], [x + 0.35, z - 0.35], [x + 0.35, z + 0.35], [x - 0.35, z + 0.35]].reverse(), 0, 3.8, WALL); }

  // The terrace along the west side, on the third floor's roof.
  { const r = plans[1][0], list = r.slice(0, 6).map((a, j) => edge(a, r[j + 1])).filter((e) => e.n[0] < 0.2); for (const e of [edge(ARC.at(-1), r[0]), ...list]) rail(f, e, MID, 0.95, LINE); }
  // The vault: slanting glass round a flat white top, half round at its north end.
  const axis = edge(P([-780.9, 2036.3]), P([-777.2, 2009.1])), away = Math.atan2(axis.b[1] - axis.a[1], axis.b[0] - axis.a[0]), vault = (r) => [off(axis.a, axis.n, r), ...Array.from({ length: 9 }, (_, i) => { const a = away + Math.PI / 2 - (i * Math.PI) / 8; return [axis.b[0] + Math.cos(a) * r, axis.b[1] + Math.sin(a) * r]; }), off(axis.a, axis.n, -r)];
  const [wide, slim, y0, y1, y2] = [vault(5.2), vault(2.5), TOP - 0.7, TOP + 0.5, TOP + 2.7];
  f.walls(wide, y0, y1, WHITE); p.prism(slim, y2 - 0.02, y2 + 0.1, WHITE, WHITE);
  round(wide).forEach((e, i) => {
    const c = slim[i], d = slim[(i + 1) % slim.length], n = [e.n[0], 0.8, e.n[1]], south = Math.abs(e.len - 10.4) < 0.1, parts = Math.max(1, Math.round(e.len / 1.4)), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    f.quad(south ? WHITE : GLASS, V(e.a, y1), V(e.b, y1), V(d, y2), V(c, y2), n); if (south) return;
    for (let k = 0; k <= parts; k++) { const t = Math.min(k / parts, 1 - 0.08 / e.len), u = t + 0.08 / e.len; f.quad(WHITE, V(mix(e.a, e.b, t), y1 + 0.05), V(mix(e.a, e.b, u), y1 + 0.05), V(mix(c, d, u), y2 + 0.05), V(mix(c, d, t), y2 + 0.05), n); }
  });
  { const [x, z] = P([-769.7, 2015.5]), c = Math.atan2(26, -3.6), a = [Math.cos(c), Math.sin(c)], b = [-a[1], a[0]], ring = [[-5, 1.4], [5, 1.4], [5, -1.4], [-5, -1.4]].map(([s, t]) => [x + a[0] * s + b[0] * t, z + a[1] * s + b[1] * t]); f.walls(ring, TOP - 0.7, TOP + 1.3, LINE); p.prism(ring, TOP + 1.25, TOP + 1.35, LINE, LINE); } // cooling plant
}
