// Ringön, the little park at the end of the basin on Järnmalmsgatan, and the two coloured houses beside it: the boat club's blue hall with one painting along its whole street wall, and the
// green house with paintings on its white ground floor. In the park a wooden deck along the water, an old siding sunk in the lawn, seats and boulders.
// Outlines, eaves and ridge: the city's base map; roofs: its aerial photo of 2025; the rest: a plan at 1:500 and photos of 2018. docs/reference/ringon-park.md. The paintings: landmarks/wall-paintings.js.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, UP, along, board, field, ledge, range } from './boards.js';
import { DECK, PATHS, strip } from '../../yards/ringon-park.js';
import { BEDS } from '../../yards/ringon-works.js';
import { at, edges, joints, rect, wall } from './facade.js';

const SEA = 2; // y = 0 is the game's height 0: the survey's heights less 2.4 m here
const local = ([x0, z0]) => (points) => points.map(([x, z]) => [x - x0, z - z0]);
/** A board or beam on the drawing board `P`, seen from all sides. */
const bar = (f, P, hex, t0, t1, y0, y1, d0, d1) => { ledge(f, P, hex, t0, t1, y0, y1, d1, d0); f.quad(hex, P(t0, y0, d0), P(t1, y0, d0), P(t1, y1, d0), P(t0, y1, d0), P.n.map((v) => -v)); };
/** The same as a ring on the ground, for what stops a bike. */
const ring = (P, t0, t1, d0, d1) => [[t0, d0], [t1, d0], [t1, d1], [t0, d1]].map(([t, d]) => { const [x, , z] = P(t, 0, d); return [x, z]; });

const WHITE = paint('#dadbd1', 0), SASH = paint('#e2e2dc', 0), DARK = paint('#33373a', 0);

// ---- the boat club's hall

const HALL = [588, -1589], here = local(HALL);
const [WEST, NW, NE, EAST, SE, SW] = here([[542.5, -1575.6], [546.3, -1590.9], [604.4, -1626.6], [619.7, -1623], [634.1, -1599.3], [556.9, -1552.1]]); // the ridge runs from corner to corner: WEST to EAST
const LOW_HOUSE = here([[551.2, -1551.1], [546.4, -1559], [551, -1561.8], [566.8, -1541.2], [558.4, -1536.2], [550.2, -1550.4]]); // by the basin; the survey has it, the map does not. Its walls are a guess
const CANOPY = here([[542.8, -1575.2], [537.3, -1571.8], [545.4, -1558.4], [551, -1561.8]]);
const EAVE = 3.9, RIDGE = 6.95, LID = 4.8; // m
const BLUE = paint('#547da1', 0), RIB = paint('#45688a', 0), SLATE = paint('#4a5a67', 0), SEAM = paint('#3d4b57', 0), PALE = paint('#b7bab6', 0), PALE_SEAM = paint('#9da09c', 0), FELT = paint('#3d4144', 'roofing');

function boatHall(p, f) {
  const RING = [WEST, NW, NE, EAST, SE, SW], ridge = new Set([WEST, EAST]), Y = (v) => (ridge.has(v) ? RIDGE : EAVE), [north, street, eastNorth, eastSouth, south, front] = edges(RING);
  for (const side of [north, street, eastNorth, eastSouth, south, front]) {
    const { a, b, n, len } = side, top = (t) => Y(a) + ((Y(b) - Y(a)) * t) / len;
    f.quad(BLUE, [a[0], -0.5, a[1]], [b[0], -0.5, b[1]], [b[0], Y(b), b[1]], [a[0], Y(a), a[1]], [n[0], 0, n[1]]);
    if (side !== street) for (const t of range(Math.floor(len / 0.5)).map((k) => 0.25 + k * 0.5)) f.block(...at(side, t), ...n, 0.05, side === front ? 2.95 : 0, top(t) - 0.03, 0.025, RIB);
  }
  // Two slopes, slate grey to the street and pale to the basin, each with its seams and a white edge at the gables.
  const over = 0.35, out = (v, e) => [v[0] + e.n[0] * over, v[1] + e.n[1] * over];
  for (const [hex, seam, e, r0, r1] of [[SLATE, SEAM, street, WEST, EAST], [PALE, PALE_SEAM, south, EAST, WEST]]) {
    const a = out(e.a, e), b = out(e.b, e), low = EAVE - 0.05, P = (q, k, d = 0) => { const s = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], t = [r0[0] + (r1[0] - r0[0]) * q, r0[1] + (r1[1] - r0[1]) * q]; return [s[0] + (t[0] - s[0]) * k, low + 0.12 + (RIDGE - low) * k + d, s[1] + (t[1] - s[1]) * k]; };
    f.quad(hex, P(0, 0), P(1, 0), P(1, 1), P(0, 1), UP);
    for (const i of range(56)) { const q = (i + 0.5) / 56, w = 0.0006; f.quad(seam, P(q - w, 0, 0.03), P(q + w, 0, 0.03), P(q + w, 1, 0.03), P(q - w, 1, 0.03), UP); }
    f.quad(DARK, P(0, 0, -0.2), P(1, 0, -0.2), P(1, 0), P(0, 0), [e.n[0], 0, e.n[1]]); f.quad(DARK, P(0, 0, -0.2), P(1, 0, -0.2), [e.b[0], low - 0.08, e.b[1]], [e.a[0], low - 0.08, e.a[1]], DOWN);
    for (const [q, g] of [[0, e === street ? north : eastSouth], [1, e === street ? eastNorth : front]]) f.quad(SASH, ...[P(q, 0, -0.25), P(q, 1, -0.25), P(q, 1, 0.02), P(q, 0, 0.02)].map(([x, y, z]) => [x + g.n[0] * 0.08, y, z + g.n[1] * 0.08]), [g.n[0], 0, g.n[1]]);
  }
  // Towards the park a white front with large panes, a canopy on posts before it and a floor of planks below; the gable's other half is closed.
  const F = along(front); ledge(f, F, WHITE, 0, front.len, -0.4, 2.95, 0.05);
  for (const t of [4.2, 7.4, 10.6, 13.8, 17, 20.2]) f.window(...at(front, t), ...front.n, 0.5, 2.6, 2.1, { frame: SASH, fw: 0.1, out: 0.1, proud: 0.05, bars: [2, 0], lit: 0.5 });
  f.window(...at(front, 23.6), ...front.n, 0.1, 1.9, 2.3, { frame: SASH, fw: 0.1, out: 0.1, proud: 0.05, bars: [1, 0], lit: 0.5 });
  const lid = edges(CANOPY), G = Math.max(...CANOPY.map((v) => p.ground(...v))) + 0.12;
  f.walls(CANOPY, LID - 0.3, LID, WHITE); f.quad(FELT, ...CANOPY.map(([x, z]) => [x, LID, z]), UP); f.quad(WHITE, ...CANOPY.map(([x, z]) => [x, LID - 0.3, z]), DOWN);
  f.quad(PLANKS[1], ...CANOPY.map(([x, z]) => [x, G, z]), UP); f.walls(CANOPY, G - 0.6, G, PLANKS[3]);
  for (const t of range(5).map((k) => 0.3 + ((lid[1].len - 0.6) * k) / 4)) { const [x, z] = at(lid[1], t, -0.25); p.box(0.14, LID - 0.3 - G + 0.3, 0.14, WHITE, x, (LID - 0.3 + G - 0.3) / 2, z); }
  for (const [e, t] of [[eastNorth, 8], [eastSouth, 7], [eastSouth, 17]]) { const P = along(e); ledge(f, P, SASH, t - 2, t + 2, -0.4, 3.5, 0.06); for (const k of range(6)) field(f, P, DARK, t - 2, t + 2, 0.5 + k * 0.5, 0.52 + k * 0.5, 0.07); }
  // The low house by the basin.
  f.walls(LOW_HOUSE, -0.5, 2.7, WHITE);
  const top = p.grow(LOW_HOUSE, 0.2); f.walls(top, 2.55, 2.8, DARK); lid0(f, top, 2.8, FELT);
  for (const [i, e] of edges(LOW_HOUSE).entries()) if (e.len > 6) for (const t of range(Math.floor(e.len / 3))) f.window(...at(e, 1.6 + t * 3), ...e.n, 0.95, 1.3, 1.2, { frame: SASH, fw: 0.08, out: 0.05, bars: [1, 0], lit: i ? 0.4 : 0 });
  park(p, f);
}
/** The outline is an L: two convex halves. */
const lid0 = (f, r, y, hex) => { const A = ([x, z]) => [x, y, z]; f.quad(hex, A(r[0]), A(r[1]), A(r[2]), A(r[3]), UP); f.quad(hex, A(r[0]), A(r[3]), A(r[4]), A(r[5]), UP); };

// ---- the park

const { from: EDGE, along: U, long: LONG } = DECK, INLAND = [U[1], -U[0]], DEEP = 4.5; // the quay's edge, and square to it into the park
const D = board(here([EDGE])[0], U, INLAND), PEAR = [7.2, 0.95]; // along and in from the edge: the tree that stands in the deck
const PLANKS = ['#8d8472', '#837b69', '#958c7b', '#776f5f', '#8a8475'].map((c) => paint(c, 0)), GAP = paint('#2e2a25', 0), RAIL = paint('#4d4238', 0), RUST = paint('#5f4534', 0), HEAD = paint('#7b5f4c', 0);
const BENCH = paint('#6f6555', 0), DRUM = paint('#7a4b38', 0), STONE = paint('#83827d', 'rubble'), KERB = paint('#8e8b84', 0);
const T = board(here([[482, -1556]])[0], [0.8593, -0.5115], [-0.5115, -0.8593]), TRACK = 48.9, GAUGE = 1.435;
const S = board(here([[500, -1556.4]])[0], U, INLAND); // the seats
const SEATS = [[-0.9, 0.9, 1.5, 1.95, 1], [-0.9, 0.9, -1.95, -1.5, -1]], CORNER_SEAT = [2.3, 2.75, -0.9, 0.9];
const STONES = [...[0, 1.4, 2.9, 4.2, 5.7].map((t) => [478.2 + t * 0.85, -1562.6 - t * 0.53]), ...[0, 1.5, 2.8, 4.3, 5.8].map((t) => [525.6 + t * 0.48, -1586.6 + t * 0.88 - 1])];
const BOULDERS = here(STONES);

/** A rounded stone of about 0.9 m, half sunk, each its own width, height and turn. */
function boulder(f, x, z, y, i) {
  const size = 0.4 + 0.05 * ((i * 3) % 4), long = 1 + 0.12 * (i % 3), turn = i * 1.7, [c, s] = [Math.cos(turn), Math.sin(turn)], N = 9;
  const P = (k, [h, r]) => { const q = (k * 2 * Math.PI) / N, bump = 1 + 0.09 * Math.sin(q * 2 + i) + 0.05 * Math.sin(q * 3 + h * 9 + i * 2), u = Math.cos(q) * r * size * long * bump, v = Math.sin(q) * r * size * bump; return [x + u * c - v * s, y + h * size * (1 + 0.12 * Math.sin(q + i)), z + u * s + v * c]; };
  const rise = [[-0.3, 0.95], [0.25, 1], [0.65, 0.9], [0.95, 0.66], [1.1, 0.34], [1.14, 0]];
  for (let j = 1; j < rise.length; j++) for (let k = 0; k < N; k++) { const q = ((k + 0.5) * 2 * Math.PI) / N + turn; f.quad(STONE, P(k, rise[j - 1]), P(k + 1, rise[j - 1]), P(k + 1, rise[j]), P(k, rise[j]), [Math.cos(q), j * 0.6, Math.sin(q)]); }
}
function park(p, f) {
  const G = (P, t, d = 0) => { const [x, , z] = P(t, 0, d); return p.ground(x, z); };
  const floor = Math.max(...range(11).flatMap((k) => [0.2, DEEP].map((d) => G(D, (LONG * k) / 10, d)))) + 0.09, foot = floor - 0.9;
  // Boards across on a dark base; a square is left open round the pear.
  const hole = (t0, t1) => t1 > PEAR[0] - 0.6 && t0 < PEAR[0] + 0.6;
  for (const [t0, t1, d0, d1] of [[0, PEAR[0] - 0.6, 0, DEEP], [PEAR[0] + 0.6, LONG, 0, DEEP], [PEAR[0] - 0.6, PEAR[0] + 0.6, PEAR[1] + 0.6, DEEP], [PEAR[0] - 0.6, PEAR[0] + 0.6, 0, PEAR[1] - 0.6]]) f.quad(GAP, D(t0, floor - 0.02, d0), D(t1, floor - 0.02, d0), D(t1, floor - 0.02, d1), D(t0, floor - 0.02, d1), UP);
  const many = Math.round(LONG / 0.15), step = LONG / many;
  for (const k of range(many)) {
    const t0 = k * step + 0.006, t1 = (k + 1) * step - 0.006, hex = PLANKS[(k * 7 + ((k * k) >> 2)) % 5];
    for (const [d0, d1] of hole(t0, t1) ? [[-0.05, PEAR[1] - 0.6], [PEAR[1] + 0.6, DEEP]] : [[-0.05, DEEP]]) f.quad(hex, D(t0, floor, d0), D(t1, floor, d0), D(t1, floor, d1), D(t0, floor, d1), UP);
  }
  for (const [d0, d1] of [[-0.12, -0.05], [DEEP, DEEP + 0.06]]) bar(f, D, PLANKS[3], 0, LONG, foot + (d0 < 0 ? 0.55 : 0), floor - 0.005, d0, d1);
  for (const t of [0, LONG]) bar(f, D, PLANKS[3], t - 0.03, t + 0.03, foot + 0.4, floor, 0, DEEP);
  // The railing along the water, posts, a flat board on top and a bar halfway; at the ends a gate, and in the west a second bar.
  const posts = Math.round(LONG / 1.85), low = 3;
  for (const k of range(posts + 1)) { const t = Math.min(LONG - 0.1, Math.max(0.1, (LONG * k) / posts)); bar(f, D, RAIL, t - 0.05, t + 0.05, floor - 0.3, floor + 1.06, 0.03, 0.13); }
  bar(f, D, RAIL, 0, LONG, floor + 1.06, floor + 1.1, 0, 0.16); bar(f, D, RAIL, 0, LONG, floor + 0.52, floor + 0.61, 0.13, 0.16); bar(f, D, RAIL, 0, (LONG * low) / posts, floor + 0.2, floor + 0.28, 0.13, 0.16);
  for (const t of [0, LONG]) {
    const E = board(((q) => [q[0], q[2]])(D(t, 0, 0)), INLAND, t ? U : U.map((v) => -v));
    for (const s of [0.08, 1.6, 3, DEEP - 0.08]) bar(f, E, RAIL, s - 0.05, s + 0.05, floor - 0.2, floor + 1.06, -0.05, 0.05);
    bar(f, E, RAIL, 0, DEEP, floor + 1.06, floor + 1.1, -0.08, 0.08); for (const y of [0.24, 0.52, 0.8]) bar(f, E, RAIL, 0, DEEP, floor + y, floor + y + 0.09, 0.05, 0.08);
  }
  // The siding: rails with their heads just out of the grass.
  for (const s of [-1, 1]) for (const k of range(12)) {
    const t0 = (TRACK * k) / 12, t1 = (TRACK * (k + 1)) / 12, d = (s * GAUGE) / 2, y0 = G(T, t0, d) + 0.055, y1 = G(T, t1, d) + 0.055;
    f.quad(HEAD, T(t0, y0, d - 0.035), T(t1, y1, d - 0.035), T(t1, y1, d + 0.035), T(t0, y0, d + 0.035), UP);
    for (const q of [-1, 1]) f.quad(RUST, T(t0, y0 - 0.15, d + q * 0.035), T(t1, y1 - 0.15, d + q * 0.035), T(t1, y1, d + q * 0.035), T(t0, y0, d + q * 0.035), T.n.map((v) => v * q));
  }
  p.bare(...ring(T, 0, TRACK, -0.62, 0.62)); p.bare(...ring(D, 0, LONG, 0, DEEP));
  // Three benches and a table under the willow, a bin and an old oil drum for a bin.
  const g = G(S, 0);
  const slab = (t0, t1, d0, d1, y, h = 0.05) => bar(f, S, BENCH, t0, t1, g + y - h, g + y, d0, d1);
  for (const [t0, t1, d0, d1, s] of SEATS) { slab(t0, t1, d0, d1, 0.45); const b = s > 0 ? d1 : d0; bar(f, S, BENCH, t0, t1, g + 0.62, g + 0.86, b - 0.02, b + 0.02); for (const t of [t0 + 0.2, t1 - 0.2]) bar(f, S, RAIL, t - 0.04, t + 0.04, g - 0.2, g + 0.86, s > 0 ? d0 + 0.05 : d0 + 0.02, s > 0 ? d1 - 0.02 : d1 - 0.05); }
  { const [t0, t1, d0, d1] = CORNER_SEAT; slab(t0, t1, d0, d1, 0.45); for (const d of [d0 + 0.2, d1 - 0.2]) bar(f, S, RAIL, t0 + 0.05, t1 - 0.05, g - 0.2, g + 0.4, d - 0.04, d + 0.04); }
  slab(-0.9, 0.9, -0.4, 0.4, 0.74, 0.06); for (const t of [-0.6, 0.6]) bar(f, S, RAIL, t - 0.05, t + 0.05, g - 0.2, g + 0.68, -0.3, 0.3);
  for (const [t, hex, r, h] of [[-2, DRUM, 0.29, 0.88], [4, RAIL, 0.22, 0.8]]) { const [x, , z] = S(t, 0, 1.4); p.cyl(r, r, h, 12, hex, x, g + h / 2 - 0.02, z); p.cyl(r - 0.03, r - 0.03, 0.02, 12, DARK, x, g + h - 0.01, z); }
  BOULDERS.forEach(([x, z], i) => boulder(f, x, z, p.ground(x, z), i));
  for (const line of PATHS.map(here)) for (const s of [-1, 1]) {
    const e = strip(line, 0.8), n = line.length, edge = s > 0 ? e.slice(0, n) : e.slice(n);
    for (let i = 1; i < n; i++) { const [a, b] = [edge[i - 1], edge[i]], y = (v) => p.ground(...v) + 0.05, l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(-(b[1] - a[1]) / l) * 0.05, ((b[0] - a[0]) / l) * 0.05]; f.quad(KERB, [a[0] - q[0], y(a), a[1] - q[1]], [b[0] - q[0], y(b), b[1] - q[1]], [b[0] + q[0], y(b), b[1] + q[1]], [a[0] + q[0], y(a), a[1] + q[1]], UP); }
  }
}
const PARK_STOPS = [
  ring(D, 0, LONG, 0, 0.16), ...[0, LONG].map((t) => ring(D, t - 0.08, t + 0.08, 0, DEEP)), ...SEATS.map((q) => ring(S, ...q)), ring(S, ...CORNER_SEAT), ring(S, -0.9, 0.9, -0.4, 0.4),
  ring(S, -2.25, -1.75, 1.15, 1.65), ring(S, 3.8, 4.2, 1.2, 1.6), ...BOULDERS.map(([x, z]) => rect(x - 0.3, x + 0.3, z - 0.3, z + 0.3)),
];

// ---- the green house

const GREEN_HOUSE = [475.3, -1595.4], green = local(GREEN_HOUSE);
const BODY = green([[467.9, -1586.5], [486.5, -1598], [482.7, -1604.2], [464.1, -1592.8]]); // its long front to the siding
const FLOOR2 = 3.05, TOP = 5.9, PEAK = 7.2; // m; the eaves by the survey, the ridge a guess
const SHEET = paint('#839c82', 0), SHEET_RIB = paint('#6f876f', 0), BLACK = paint('#2f3234', 0), DOOR = paint('#5b6a5c', 'wood');

// The growing beds further along the street: earth in frames of planks, some of them green.
const BED = [2.9, 0.8, 0.32], PITCH = 1.1, EARTH = paint('#4a3d30', 'rubble'), LEAF = ['#5d7a3c', '#72894a'].map((c) => paint(c, 'rubble'));
const FRAMES = BEDS.flatMap(([x, z, n]) => range(n).map((i) => { const o = (i - (n - 1) / 2) * PITCH, [c] = green([[x + INLAND[0] * o - (U[0] * BED[0]) / 2, z + INLAND[1] * o - (U[1] * BED[0]) / 2]]); return board(c, U, INLAND); }));
function growing(p, f) {
  FRAMES.forEach((P, i) => {
    const [long, deep, high] = BED, [x, , z] = P(long / 2, 0, 0), g = p.ground(x, z), d = deep / 2;
    for (const [a, b] of [[-d, 0.05 - d], [d - 0.05, d]]) bar(f, P, PLANKS[i % 5], 0, long, g - 0.15, g + high, a, b);
    for (const t of [0, long - 0.05]) bar(f, P, PLANKS[i % 5], t, t + 0.05, g - 0.15, g + high, 0.05 - d, d - 0.05);
    flat(f, P, EARTH, 0.05, long - 0.05, g + high - 0.05, 0.05 - d, d - 0.05);
    if (i % 3) for (const k of range(6)) if ((i * 5 + k * 3) % 7) { const [a, , b] = P(0.3 + k * 0.46, 0, 0.12 * Math.sin(i * 3 + k * 2)), h = 0.16 + 0.05 * ((i + k * 2) % 4); p.cyl(0.05, 0.2, h, 5, LEAF[(i + k) % 2], a, g + high - 0.06 + h / 2, b); }
  });
}
const flat = (f, P, hex, t0, t1, y, d0, d1) => f.quad(hex, P(t0, y, d0), P(t1, y, d0), P(t1, y, d1), P(t0, y, d1), UP);

function greenHouse(p, f) {
  growing(p, f);
  const [front, east, back, west] = edges(BODY), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ridge = [mid(west.a, west.b), mid(east.a, east.b)];
  for (const e of [front, east, back, west]) {
    wall(f, e, -0.5, FLOOR2, WHITE); wall(f, e, FLOOR2, TOP, SHEET);
    if (e === back) continue;
    ledge(f, along(e), SHEET_RIB, 0, e.len, FLOOR2 - 0.03, FLOOR2 + 0.05, 0.04);
    const step = e === front ? e.len / 8 : e.len / 2;
    for (const k of range(Math.round(e.len / step))) for (const y of [1.05, 3.95]) if (!(e === front && y < 2 && k === 3)) f.window(...at(e, step * (k + 0.5)), ...e.n, y, 1.05, 1.1, { frame: SASH, fw: 0.09, out: 0.06, bars: [1, 0], lit: 0.4 });
    if (e === front) f.window(...at(e, step * 3.5), ...e.n, 0.05, 1.05, 2.15, { frame: SASH, fw: 0.09, out: 0.06, glass: DOOR, bars: [1, 1], fan: false });
    joints(f, e, FLOOR2 + 0.05, TOP, SHEET_RIB, f.holes(e).filter(([, , y]) => y > 3), 0.25);
  }
  for (const [e, r] of [[east, ridge[1]], [west, ridge[0]]]) f.tri(SHEET, [e.a[0], TOP, e.a[1]], [e.b[0], TOP, e.b[1]], [r[0], PEAK, r[1]], [e.n[0], 0, e.n[1]]);
  const P = along(front), w = east.len / 2, H = (d) => PEAK + 0.1 - ((PEAK - TOP) * Math.abs(d + w)) / w; // d: out of the front
  for (const [d0, s] of [[0.35, 1], [-2 * w - 0.35, -1]]) {
    f.quad(BLACK, P(-0.25, H(d0), d0), P(front.len + 0.25, H(d0), d0), P(front.len + 0.25, H(-w), -w), P(-0.25, H(-w), -w), [P.n[0] * s, 4, P.n[2] * s]);
    f.quad(BLACK, P(-0.25, H(d0) - 0.16, d0), P(front.len + 0.25, H(d0) - 0.16, d0), P(front.len + 0.25, H(d0), d0), P(-0.25, H(d0), d0), P.n.map((v) => v * s));
    f.quad(SASH, P(-0.25, H(d0) - 0.16, d0), P(front.len + 0.25, H(d0) - 0.16, d0), P(front.len + 0.25, TOP - 0.06, d0 > 0 ? 0 : -2 * w), P(-0.25, TOP - 0.06, d0 > 0 ? 0 : -2 * w), DOWN);
    for (const [t, q] of [[-0.25, -1], [front.len + 0.25, 1]]) f.quad(SASH, P(t, H(d0) - 0.16, d0), P(t, H(-w) - 0.16, -w), P(t, H(-w), -w), P(t, H(d0), d0), P.u.map((v) => v * q));
  }
  for (const t of [front.len * 0.28, front.len * 0.72]) bar(f, P, BLACK, t - 0.35, t + 0.35, PEAK - 0.6, PEAK + 0.85, -w - 0.3, -w + 0.3);
}

export default [
  { name: "Ringön, the boat club's hall and the quay park", at: [588, -1589], origin: HALL, heading: 0, sea: SEA, build: boatHall, solids: [LOW_HOUSE], fences: PARK_STOPS },
  { name: 'Ringön, the green house', at: GREEN_HOUSE, origin: GREEN_HOUSE, heading: 0, sea: SEA, build: greenHouse, fences: FRAMES.map((P) => ring(P, 0, BED[0], -BED[1] / 2, BED[1] / 2)) },
];
