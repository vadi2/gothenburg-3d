// Göteborgs moské below Ramberget, Björn Sahlqvist, 2011: a square prayer hall of pale plaster under a flat dome on an eight-sided drum, a second house
// north of it between two long walls of slate, joined by a front of concrete and glass, and a square minaret of concrete, 26 m high.
// Known from four photos of 26 December 2026, taken by the project's owner from the road, the lawn and the pavement: the hall's sides towards the lawn and the
// yard with their windows, cornice, corner frames and porch; drum, dome and finials; the front to the yard, its glass end and the slate wall with its letters;
// the minaret, the terrace, steps, railings and the fence. Their measures come from the same photos: where each was taken was worked out from what stands in
// both them and the city's aerial photos of 2019 to 2025 (plan, roofs), which leaves some 10 cm on the house, up to 30 on the ground.
// The floor's height above the pavement: the city's height model. The windows of the hall from inside: photos.
// Still guesses: everything on the west and the north side (the west like the east, the north side's porch, the annex), the rooms, and the plants.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges, rect, wall } from './facade.js';
import { DOWN, UP, along, board, field, ledge, moved, range } from './boards.js';
import { capitals } from './stroke-letters.js';
import { C, DARK, END, FENCES, FRONT, GROUND, GX, GZ, H, PALE, SOLIDS, W, ZINC, course, finial, flank, outside, rod, square, up } from './goteborgs-moske-yard.js';

const PLASTER = paint('#dcddd0', 0), CONCRETE = paint('#858886', 0), SILL = paint('#8e9294', 0), SLATE = paint('#4b4e53', 'granite'), ROOF = paint('#c0c0bb', 0), FASCIA = paint('#4d5357', 0), CORNICE = paint('#a0a39f', 0), GAP = paint('#4a4c4b', 0), PLINTH = paint('#8f8b82', 0);
const SLATS = paint('#4a3524', 0), DOOR = paint('#8a5a30', 'wood'), SHEET = paint('#7a848c', 0), SEAM = paint('#59636b', 0), PANEL = paint('#bfc3c4', 0), JOINT = paint('#8d9294', 0), STEEL = paint('#93979a', 0), COPING = paint('#6d7174', 0), LIME = paint('#83868a', 0), SHADE = paint('#1f2123', 0), GLASS = paint('#4f7f96', 'pane'), GREEN = paint('#6c9186', 'pane'), GLOW = paint('#e6a23c', 'paneLit'), LAMP = paint('#ffe08a', 'smooth'), INSIDE = paint('#8f7742', 'paneLit');
const HALF = 13.28, TOP = 7.85, NORTH_ROOF = 6.7, WALLS = 6.1, ANNEX = 3.4;
const SQUARE = [H(-HALF, -HALF), H(HALF, -HALF), H(HALF, HALF), H(-HALF, HALF)];
/** The four sides, each as a board seen from outside, 0 in its middle: [normal along u, v, does a framed corner stand at its left, its right]. Only the north corner, inside the second house, has none. */
const SIDES = [[1, 0, true, false], [0, 1, true, true], [-1, 0, true, true], [0, -1, false, true]].map(([u, v, left, right]) => ({ left, right, P: board(H(u * HALF, v * HALF), H(v, -u), H(u, v)) }));
const [EAST_SIDE, LAWN_SIDE] = SIDES;
/** Frames of concrete stand PROUD of the plaster. A corner: as wide as FRAME, its opening from the post to WIDE; two storeys with a slab between. */
const PROUD = 0.05, FRAME = 3.6, POSTS = 0.52, WIDE = 3.07, [SLAB0, SLAB1, HEAD, CROWN] = [2.92, 3.43, 6.05, 6.56];
/** The middle of a side: windows as [from, to] across, in each storey [from, to] up. */
const MIDDLE = 3.45, ACROSS = [[-2.95, -2.03], [-1.45, 1.45], [2.03, 2.95]], STOREYS = [[0.05, 3], [3.45, 5.95]], BAY = 1.7;
/** The porch at the entrance: how far it stands out, and along the side from the lawn's end to the link: pillar, way in, pillar, window, wall. */
const PORCH = { out: 16.35, from: 1.75, soffit: 3.05, top: 3.5, parts: [[1.75, 0.9], [-1.85, -2.5], [-3.3, FRONT]] };
const STREAKS = [[2.1, 2.3, 0.4, 0.012], [2.9, 2.35, 0.25, 0.01], [3.4, 1.7, 0.5, 0.012], [4.2, 1.72, 0.35, 0.01], [5, 1.75, 0.45, 0.014], [6.3, 1.1, 0.3, 0.01], [7.2, 3.1, 0.75, 0.06], [8.1, 2.4, 0.3, 0.012], [9.6, 1.75, 0.5, 0.014], [11.4, 2.3, 0.4, 0.012], [12.2, 5.9, 0.6, 0.03], [13.9, 1.1, 0.35, 0.012], [15.7, 2.35, 0.5, 0.016], [17.5, 1.7, 0.3, 0.01], [19.8, 3, 0.5, 0.03], [21.6, 1.75, 0.4, 0.012]];
const WEST = [W(-1363.6, 833.4), W(-1363.2, 833.4), W(-1363.2, 865.2), W(-1363.6, 865.2)], BACK = W(0, 859.3)[1], NORTH_END = -48.5, EAST = rect(GX - 0.4, GX, NORTH_END, GZ + 0.05);
const NORTH = [H(HALF, FRONT), H(END, FRONT), [GX - 0.2, GZ], [GX - 0.2, BACK], [0.9, BACK], [0.9, -17.4]];
const LOW = [W(-1358, 859.3), W(-1340, 859.3), W(-1340, 864.3), W(-1358, 864.3)];
const NORTH_PORCH = [H(-2.9, -HALF), H(2.9, -HALF), H(2.9, -HALF - 2.5), H(-2.9, -HALF - 2.5)], NORTH_POSTS = [H(-2.75, -HALF - 2.35), H(2.75, -HALF - 2.35)];
const box = (u0, u1, v0, v1) => [H(u0, v0), H(u1, v0), H(u1, v1), H(u0, v1)];

export default [
  { name: 'Göteborgs moské', at: [-1364, -817], also: [[-1351, -844], [-1349, -862]], gone: [[-1373, -828]], lampsGone: [{ x: -1347.3, z: -824.9 }], origin: [C[0], -C[1]], heading: 0, door: H(PORCH.out + 0.8, -0.5), fine: true, build, tall: 26,
    // The floor lies 2.5 m above the sea and a metre above the pavement; the game's land is no lower than 2 m, so here it is a little higher.
    sea: 2.7, deck: GROUND,
    solids: [...SOLIDS, WEST, EAST, NORTH, LOW, box(-MIDDLE, MIDDLE, HALF, HALF + BAY), box(HALF, PORCH.out, PORCH.from - 0.2, PORCH.from), ...PORCH.parts.map(([a, b]) => box(PORCH.out - 0.4, PORCH.out, b, a))],
    fences: [...FENCES, ...NORTH_POSTS.map((v) => square(v, 0.08))] },
];

function build(p, f, drop) {
  const foot = Math.min(-1.2, -drop - 0.5);
  hall(p, f, foot);
  porch(p, f);
  drum(p, f);
  north(p, f, foot);
  slate(p, f, foot);
  outside(p, f, foot);
}

/** The rectangle t0..t1, y0..y1 on a board, without the holes [t0, t1, y0, y1] in it. */
function sheet(f, P, hex, t0, t1, y0, y1, holes, d = 0) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) {
    const [a, b] = [ys[i - 1], ys[i]];
    let t = t0;
    for (const [h0, h1] of holes.filter((h) => h[2] <= a && h[3] >= b).sort((g, h) => g[0] - h[0])) {
      if (h0 > t) field(f, P, hex, t, h0, a, b, d);
      t = Math.max(t, h1);
    }
    if (t < t1) field(f, P, hex, t, t1, a, b, d);
  }
}
/** The four faces of an opening, from the front `d` to `deep` behind it. */
function reveal(f, P, hex, [t0, t1, y0, y1], d, deep) {
  flank(f, P, hex, t0, y0, y1, d, deep, 1); flank(f, P, hex, t1, y0, y1, d, deep, -1);
  for (const [y, n] of [[y0, UP], [y1, DOWN]]) f.quad(hex, P(t0, y, d), P(t1, y, d), P(t1, y, d - deep), P(t0, y, d - deep), n);
}
/** The outer edges of a frame that stands out from the wall. */
function rim(f, P, hex, t0, t1, y1, d) {
  for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(hex, P(t, 0, 0), P(t, 0, d), P(t, y1, d), P(t, y1, 0), P.u.map((v) => v * s));
  f.quad(hex, P(t0, y1, 0), P(t1, y1, 0), P(t1, y1, d), P(t0, y1, d), UP);
}
/** Warm glass behind a wooden lattice of small squares. */
function lattice(f, P, [t0, t1, y0, y1], d, { cell = 0.23, middle = false } = {}) {
  const n = f.fine, m = Math.max(2, Math.round((t1 - t0) / cell)), k = Math.max(2, Math.round((y1 - y0) / (cell * 1.08))), w = 0.026;
  field(f, P, GLOW, t0, t1, y0, y1, d - 0.12);
  for (const i of range(m + 1)) {
    const t = t0 + ((t1 - t0) * i) / m, a = Math.max(t0, t - w), b = Math.min(t1, t + w);
    field(n, P, SLATS, a, b, y0, y1, d);
    for (const [q, s] of [[a, -1], [b, 1]]) if (q > t0 && q < t1) flank(n, P, SLATS, q, y0, y1, d, 0.07, s);
  }
  for (const i of range(k + 1)) { const y = y0 + ((y1 - y0) * i) / k; field(n, P, SLATS, t0, t1, Math.max(y0, y - w), Math.min(y1, y + w), d + 0.004); }
  if (middle) ledge(n, P, DARK, (t0 + t1) / 2 - 0.05, (t0 + t1) / 2 + 0.05, y0, y1, d + 0.03, d - 0.1);
}

function hall(p, f, foot) {
  const n = f.fine, frames = (s) => [...(s.left ? [[-HALF, FRAME - HALF, 0, CROWN]] : []), ...(s.right ? [[HALF - FRAME, HALF, 0, CROWN]] : [])];
  for (const s of SIDES) {
    const { P } = s, bay = s === LAWN_SIDE;
    sheet(f, P, PLASTER, -HALF, HALF, 0, TOP, [...frames(s), [-MIDDLE, MIDDLE, 0, bay ? CROWN + 0.05 : CROWN - 0.05]]);
    for (const [t0, t1] of frames(s)) {
      const left = t0 < 0, hole = left ? [t0 + POSTS, t0 + WIDE] : [t1 - WIDE, t1 - POSTS];
      const [a, b] = left ? [t0 - PROUD, t1] : [t0, t1 + PROUD];
      sheet(f, P, CONCRETE, a, b, 0, CROWN, [[...hole, 0, SLAB0], [...hole, SLAB1, HEAD]], PROUD); rim(f, P, CONCRETE, a, b, CROWN, PROUD);
    }
    middle(f, s, bay ? BAY : PROUD, bay);
  }
  f.band(SQUARE, foot, 0, 0.09, PLINTH);
  for (const [u, v] of [[1, 1], [-1, 1], [-1, -1]]) corner(f, u, v);
  // Three pale bands, each further out than the one below, with a dark gap between, and a thin roof edge.
  p.prism(SQUARE, TOP, 8.35, GAP, GAP);
  f.band(SQUARE, 7.85, 8.03, 0.09, CORNICE); f.band(SQUARE, 8.09, 8.27, 0.2, CORNICE);
  const eaves = p.grow(SQUARE, 0.32); p.prism(eaves, 8.33, 8.54, FASCIA, ROOF); f.band(eaves, 8.5, 8.57, 0.03, SILL);
  const { P } = LAWN_SIDE, pipe = HALF - FRAME - 0.35; // a pipe along the wall and down, and the flat canopy of the side nobody has a photo of
  rod(n, P(MIDDLE, 3.2, 0.03), P(pipe, 3.2, 0.03), 0.022, CONCRETE); rod(n, P(pipe, -0.3, 0.05), P(pipe, 3.2, 0.05), 0.05, CONCRETE);
  p.prism(NORTH_PORCH, 3.05, 3.4, CONCRETE, ROOF);
  for (const v of NORTH_POSTS) { const b = p.ground(...v) - 0.3; p.box(0.16, 3.05 - b, 0.16, CONCRETE, v[0], (3.05 + b) / 2, v[1]); }
}

/** Three windows in two storeys in a frame of concrete, `d` out from the wall; as a bay it has sides and a flat roof of its own. */
function middle(f, s, d, bay) {
  const { P } = s, entrance = s === EAST_SIDE, wide = bay ? MIDDLE + 0.08 : MIDDLE, holes = ACROSS.flatMap(([a, b]) => STOREYS.map(([y0, y1]) => [a, b, y0, y1]));
  sheet(f, P, CONCRETE, -wide, wide, 0, CROWN, holes, d);
  for (const h of holes) {
    reveal(f, P, CONCRETE, h, d, 0.34);
    if (entrance && h[2] < 1 && h[1] - h[0] > 2) doors(f, moved(P, d - 0.3), h); else lattice(f, moved(P, d - 0.3), h, 0);
    if (h[2] > 1) ledge(f.fine, P, SILL, h[0] - 0.03, h[1] + 0.03, h[2] - 0.05, h[2], d + 0.05, d - 0.3);
  }
  if (!bay) { rim(f, P, CONCRETE, -wide, wide, CROWN, d); return; }
  for (const k of [-1, 1]) { // the bay's sides: a post in front, plaster behind it, the beam between the storeys and the roof
    const [x, , z] = P(k * wide, 0), side = board([x, z], [P.n[0], P.n[2]], [P.u[0] * k, P.u[2] * k]);
    field(f, side, CONCRETE, d - 0.38, d, 0, CROWN); field(f, side, PLASTER, 0, d - 0.38, 0, CROWN); ledge(f, side, CONCRETE, 0, d - 0.38, 2.95, 3.45, 0.03);
  }
  const w = wide + 0.1, y = CROWN + 0.165; // its flat roof
  ledge(f, P, FASCIA, -w, w, CROWN, CROWN + 0.16, d + 0.1); f.quad(ROOF, P(-w, y), P(w, y), P(w, y, d + 0.1), P(-w, y, d + 0.1), UP);
  const from = P(0, 0, 0), to = P(0, 0, d); // down to the ground, as deep as the hall's own plinth
  f.block(from[0], from[2], P.n[0], P.n[2], 2 * wide + 0.12, -1.2, 0, Math.hypot(to[0] - from[0], to[2] - from[2]) + 0.05, PLINTH);
}

/** The way in: doors and side lights of the same lattice, the right-hand leaf open. */
function doors(f, P, [t0, t1, y0, y1]) {
  const head = 2.45, n = f.fine;
  lattice(f, P, [t0, t1, head, y1], 0); lattice(f, P, [t0, -0.75, y0, head], 0); lattice(f, P, [1.05, t1, y0, head], 0);
  lattice(f, P, [-0.62, 0.18, y0, head], 0.03, { cell: 0.2 });
  field(f, P, UNLIT, 0.2, 1.05, y0, head, -0.1);
  for (const [a, b] of [[-0.75, -0.62], [0.16, 0.24], [0.98, 1.05]]) ledge(n, P, DOOR, a, b, y0, head, 0.06, -0.1);
  ledge(n, P, DOOR, t0, t1, head - 0.06, head + 0.06, 0.07, -0.1);
}

/** A cut corner behind its frame: the free post, the slab between the storeys, and the lattice across it, `IN` behind the front. */
function corner(f, su, sv) {
  const e = HALF + PROUD, IN = 0.4, G = (a, b) => H(su * (e - a), sv * (e - b)), Q = (a, b, y) => up(G(a, b), y), a = WIDE + PROUD;
  const plate = (y, way) => { const r = [Q(0, 0, y), Q(a, 0, y), Q(a, IN, y), Q(IN, a, y), Q(0, a, y)]; f.quad(CONCRETE, r[0], r[1], r[2], r[3], way); f.tri(CONCRETE, r[0], r[3], r[4], way); };
  plate(0, UP); plate(SLAB0, DOWN); plate(SLAB1, UP); plate(HEAD, DOWN);
  const face = (hex, g, h, y0, y1, dir) => f.quad(hex, Q(...g, y0), Q(...h, y0), Q(...h, y1), Q(...g, y1), dir), [ux, uz] = H(su, 0), [vx, vz] = H(0, sv), post = POSTS + PROUD;
  for (const [y0, y1] of [[0, SLAB0], [SLAB1, HEAD]]) {
    face(CONCRETE, [post, 0], [post, post], y0, y1, [-ux, 0, -uz]); face(CONCRETE, [0, post], [post, post], y0, y1, [-vx, 0, -vz]); // the back of the post
    face(PALE, [a, 0], [a, IN], y0, y1, [ux, 0, uz]); face(PALE, [0, a], [IN, a], y0, y1, [vx, 0, vz]);
  }
  // Seen from outside the lattice runs from left to right: which end is left depends on the corner.
  const ends = [G(IN, a), G(a, IN)], [l, r] = su * sv > 0 ? ends : ends.reverse(), { len, way } = course(l, r), P = board(l, way, H(su * Math.SQRT1_2, sv * Math.SQRT1_2));
  for (const [y0, y1] of [[0, SLAB0], [SLAB1, HEAD]]) lattice(f, P, [0, len, y0 + 0.02, y1], 0, { cell: 0.25, middle: true });
}

/** The porch: a flat roof on two pillars and a piece of wall, closed towards the lawn by a lattice. */
function porch(p, f) {
  const { out, from, soffit, top, parts } = PORCH, front = board(H(out, 0), H(0, -1), H(1, 0)), south = board(H(HALF, from), H(1, 0), H(0, 1)), n = f.fine;
  const roof = box(HALF, out, FRONT, from), wide = out - HALF - 0.4;
  p.prism(roof, soffit, top - 0.06, CONCRETE, ROOF); f.band(roof, top - 0.09, top, 0.05, SILL);
  for (const [a, b] of parts) p.prism(box(out - 0.4, out, b, a), -0.02, soffit, b === FRONT ? PLASTER : CONCRETE, ROOF);
  lattice(f, moved(south, -0.12), [0.05, wide, 0.05, soffit], 0); lattice(f, board(H(HALF, from - 0.3), H(-1, 0), H(0, -1)), [-wide, -0.05, 0.05, soffit], 0);
  ledge(n, front, SHADE, 4 - 0.33, 4 + 0.33, 1.52, 2.15, 0.03); // the plaque
  for (const t of [-0.2, 2.3]) ledge(n, front, SHADE, t, t + 0.09, 1.05, 1.41, 0.05);
  for (const t of [-0.1, 0.6, 1.4, 2.85]) { const [x, y, z] = front(t, soffit - 0.01, -1.1); n.quad(LAMP, ...square([x, z], 0.09).map((v) => up(v, y)), DOWN); }
  n.drain({ a: H(out, from), b: H(out, FRONT), n: H(1, 0), len: from - FRONT }, from - FRONT - 0.15, 0, top - 0.05, { out: 0.02, hex: ZINC });
}

function drum(p, f) {
  const n = f.fine, y0 = 9.6, eave = 10.85, eight = (r) => range(8).map((i) => { const a = ((i + 0.5) * Math.PI) / 4; return H(Math.cos(a) * r, Math.sin(a) * r); });
  const ring = eight(9.75 / Math.cos(Math.PI / 8)), eaves = p.grow(ring, 0.16);
  f.walls(ring, y0, eave, PANEL);
  // The hall's own roof rises a little from the cornice to the foot of the drum.
  const lip = HALF + 0.3, onLip = (a) => H(...[Math.cos(a), Math.sin(a)].map((v) => (Math.abs(v) > 0.8 ? Math.sign(v) * lip : v * 1.02 * lip)));
  for (const i of range(8)) {
    const a = ring[i], b = ring[(i + 1) % 8], q = ((i + 1) * Math.PI) / 4, c = onLip(q - Math.PI / 8), d = onLip(q + Math.PI / 8);
    f.quad(ROOF, up(a, y0), up(b, y0), up(d, 8.54), up(c, 8.54), UP);
    if (i % 2 === 0) f.tri(ROOF, up(c, 8.54), up(d, 8.54), up(H(Math.sign(Math.cos(q)) * lip, Math.sign(Math.sin(q)) * lip), 8.54), UP);
  }
  edges(ring).forEach((e, k) => {
    const P = along(e), [many, pitch] = k % 2 ? [5, 1.54] : [4, 1.68]; // five windows towards the hall's sides, four between
    for (const i of range(many)) f.window(...at(e, e.len / 2 + (i - (many - 1) / 2) * pitch), ...e.n, 10.08, 0.45, 0.45, { frame: SEAM, fw: 0.04, out: 0.015, depth: 0.12, bars: [0, 0], glass: INSIDE });
    for (const i of range(15)) { const t = (e.len * (i + 1)) / 16; field(n, P, JOINT, t - 0.012, t + 0.012, y0, eave, 0.012); }
  });
  p.prism(eaves, eave, eave + 0.3, FASCIA, SHEET);
  const spring = 11.45, r = 7.55, rise = 4.25;
  f.slope(eaves, eight(r * 1.02), eave + 0.3, spring, SHEET);
  // The dome: part of a ball, rather flat, of sheet metal in courses, with sixteen ribs from the rim to the top.
  const N = 14, ROUND = 32, BALL = (r * r + rise * rise) / (2 * rise), arc = range(N + 1).map((i) => { const a = (1 - i / N) * Math.asin(r / BALL); return [BALL * Math.sin(a), BALL * Math.cos(a) - BALL + rise]; });
  const on = (a, [d, h], o) => up(H(Math.cos(a) * (d + o), Math.sin(a) * (d + o)), spring + h + o); // a point of the arc at the angle a, `o` metres out
  p.lathe(arc, ROUND, SHEET, 0, spring, 0);
  for (const i of range(16)) for (const j of range(N - 1)) { const a = (i * Math.PI) / 8; rod(n, on(a, arc[j], 0.01), on(a, arc[j + 1], 0.01), 0.05, SEAM); }
  for (const j of range(N - 2)) for (const i of range(ROUND)) { // the joints of the courses, and staggered ones across them
    const a = (i * Math.PI * 2) / ROUND, b = ((i + 1) * Math.PI * 2) / ROUND, q = arc[j + 1], lift = [q[0] * 0.995, q[1] + 0.028];
    n.quad(SEAM, on(a, q, 0.012), on(b, q, 0.012), on(b, lift, 0.012), on(a, lift, 0.012), UP);
    if (j < N - 5) { const c = a + (b - a) * (j % 2 ? 0.5 : 0.02), w = 0.012 / q[0]; n.quad(SEAM, on(c - w, q, 0.014), on(c + w, q, 0.014), on(c + w, arc[j + 2], 0.014), on(c - w, arc[j + 2], 0.014), UP); }
  }
  finial(p, [0, 0], spring + rise - 0.03, H(0, 1), DARK);
}

/** The second house: its front of concrete posts and beams with large panes, the glass end beside the slate wall, and what nobody sees from the road. */
function north(p, f, foot) {
  const n = f.fine, front = board(H(HALF, FRONT), H(1, 0), H(0, 1)), end = END - HALF, top = NORTH_ROOF - 0.35;
  p.prism(NORTH, top, NORTH_ROOF, CONCRETE, ROOF); f.band(NORTH, NORTH_ROOF - 0.06, NORTH_ROOF + 0.03, 0.06, SILL);
  const bays = [[0.62, 3.99], [4.51, 8.03], [8.47, 11.82], [12.42, 15.67], [16.27, 19.5]], holes = bays.flatMap(([a, b]) => [[a, b, 0.02, 2.97], [a, b, 3.52, 5.95]]);
  sheet(f, front, CONCRETE, 0, end, foot, top, holes);
  for (const h of holes) {
    const [a, b, y0, y1] = h, P = moved(front, -0.3), way = h[2] < 1 && a > 8 && a < 9;
    reveal(f, front, CONCRETE, h, 0, 0.42);
    field(f, P, INSIDE, a, b, y0, y1, -0.05);
    if (!way) { ledge(n, P, DARK, (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, y0, y1, 0.02, -0.05); ledge(n, front, SILL, a, b, y0, y0 + 0.05, 0.05, -0.3); }
    for (const [t0, t1, v0, v1] of [[a, b, y1 - 0.06, y1], [a, b, y0, y0 + 0.07], [a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1]]) field(n, P, DARK, t0, t1, v0, v1, -0.02);
    for (const i of range(3)) lamp(n, P, a + ((b - a) * (i + 0.6)) / 3.2, y1 - 0.42 - (i % 2) * 0.16);
    if (way) { // the glass doors, with a flat canopy of glass on brackets
      field(n, P, DARK, a, b, 2.3, 2.42); for (const t of [0.9, 1.72, 2.54]) field(n, P, DARK, a + t - 0.05, a + t + 0.05, y0, 2.3, 0.01);
      field(n, P, DARK, a + 0.9, a + 2.54, y0, 0.25, 0.005);
      for (const wayUp of [UP, DOWN]) n.quad(GLASS, front(a - 0.1, 2.95), front(b + 0.1, 2.95), front(b + 0.1, 2.75, 1.5), front(a - 0.1, 2.75, 1.5), wayUp);
      for (const t of [a + 0.1, (a + b) / 2, b - 0.1]) rod(n, front(t, 2.9), front(t, 2.7, 1.5), 0.06, DARK);
      rod(n, front(a - 0.1, 2.73, 1.5), front(b + 0.1, 2.73, 1.5), 0.07, DARK);
    }
  }
  gable(p, f, foot);
  const over = edges(NORTH)[3], low = edges(LOW), back = low.find((e) => e.n[1] < -0.5), pane = { frame: ZINC, fw: 0.06, out: 0.03, depth: 0.15, bars: [1, 0], lit: 0.5 };
  wall(f, over, foot, top, CONCRETE); // to the north, over the annex
  for (const i of range(6)) f.window(...at(over, 5.6 + i * 3.2), ...over.n, 4, 1.8, 1.3, pane);
  for (const e of low) wall(f, e, foot, ANNEX, CONCRETE);
  p.prism(p.grow(LOW, 0.1), ANNEX, ANNEX + 0.2, CONCRETE, ROOF);
  for (const i of range(5)) f.window(...at(back, 2.6 + i * 3.2), ...back.n, 1, 1.8, 1.4, pane);
}
/** An oblong ceiling lamp behind a pane, seen from below. */
const lamp = (n, P, t, y) => n.quad(LAMP, P(t - 0.36, y, -0.045), P(t + 0.26, y, -0.045), P(t + 0.42, y + 0.12, -0.045), P(t - 0.14, y + 0.12, -0.045), P.n);

/** The end of the passage behind the slate wall: greenish glass with a pointed top between two posts, and the glass roof that runs north from it. */
function gable(p, f, foot) {
  const n = f.fine, P = board([0, GZ], [1, 0], [0, 1]), [a, b, c] = [24.17, 26.25, 26.9], ridge = [25.5, 7.74], left = [a, 6.5], right = [GX - 0.02, 6.82];
  p.block(23.6, a, foot, 6.3, GZ - 0.5, GZ + 0.18, CONCRETE); p.block(b, c, foot, 6.45, GZ - 0.5, GZ + 0.18, CONCRETE);
  field(f, P, GREEN, a, b, 0, 6.4); f.quad(GREEN, P(a, 6.4), P(right[0], 6.4), P(...right), P(...ridge), P.n); f.tri(GREEN, P(a, 6.4), P(...ridge), P(...left), P.n);
  for (const y of [6.32, 5.58, 4.66, 2.24]) field(n, P, DARK, a, b, y - 0.035, y + 0.035, 0.02);
  for (const [q, r] of [[left, ridge], [ridge, right]]) rod(n, P(...q, 0.02), P(...r, 0.02), 0.08, DARK);
  for (const [t, y] of [[a + 0.03, 6.4], [24.62, 2.24], [25.97, 2.24], [b - 0.03, 6.4]]) field(n, P, DARK, t - 0.045, t + 0.045, 0, y, 0.025);
  field(n, P, DARK, 24.62, 25.97, 0, 0.3, 0.02);
  for (const [t, y] of [[25.1, 4.9], [25.4, 3]]) lamp(n, P, t, y);
  const far = BACK - 5; // the glass roof, with its bars
  for (const [[x0, h0], [x1, h1]] of [[left, ridge], [ridge, right]]) {
    f.quad(GLASS, [x0, h0, GZ], [x1, h1, GZ], [x1, h1, far], [x0, h0, far], UP);
    for (const k of range(17)) { const z = GZ + ((far - GZ) * k) / 16; rod(n, [x0, h0 + 0.02, z], [x1, h1 + 0.02, z], 0.05, DARK); }
  }
  p.block(a - 0.15, a + 0.02, 6.3, 6.5, far, GZ, CONCRETE); p.block(a, GX - 0.3, foot, 6.4, far, BACK, CONCRETE); f.tri(CONCRETE, [a, 6.4, far], [GX, 6.4, far], [ridge[0], ridge[1], far], [0, 0, -1]);
  // The strip along the west wall, as far as the aerial photos tell.
  const [x0, x1, z0, z1] = [0.9, 4.4, -48.2, -22.8]; p.block(x0, x1, NORTH_ROOF, NORTH_ROOF + 0.35, z0, z1, CONCRETE); p.block(x0, x1, foot, NORTH_ROOF, z0, BACK, CONCRETE);
  f.quad(GLASS, ...rect(x0 + 0.1, x1 - 0.1, z1 - 0.1, z0 + 0.1).map((v) => up(v, NORTH_ROOF + 0.37)), UP);
}

/** The two long walls of slate, and GÖTEBORGS MOSKÉ in steel on the one towards the road. */
function slate(p, f, foot) {
  f.walls(WEST, foot, WALLS + 0.7, SLATE); p.prism(p.grow(WEST, 0.08), WALLS + 0.7, WALLS + 0.98, SILL, SILL);
  f.walls(EAST, foot, 6.3, SLATE); p.prism(p.grow(EAST, 0.1), 6.3, 6.72, COPING, COPING); p.prism(p.grow(EAST, 0.16), 6.68, 6.82, SILL, SILL);
  f.band(EAST, foot, -0.12, 0.04, PLINTH);
  const n = f.fine, side = { a: [GX, GZ], b: [GX, NORTH_END], n: [1, 0], len: GZ - NORTH_END }, P = along(side);
  n.drains(side, 0.12, -0.35, 6.42, { out: 0.02, hex: SILL });
  for (const [d, hex, o] of [[0.03, SHADE, 0.05], [0.12, ZINC, 0.012], [0.14, STEEL, 0]]) capitals(n, (u, v, q) => P(6.2 + (u + o) * 1.04, 4.66 - o + v, q), 'GÖTEBORGS MOSKÉ', 0.0875, d, hex);
  // Lime that ran out of the joints: thin pale streaks, most of them in the lower half. [along the wall, top, length, half the width].
  for (const [t, y, l, w] of STREAKS) n.quad(LIME, P(t - w * 0.4, y - l, 0.012), P(t + w * 0.4, y - l, 0.012), P(t + w, y, 0.012), P(t - w, y, 0.012), P.n);
}
