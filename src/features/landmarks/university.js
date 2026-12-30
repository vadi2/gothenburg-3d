// The university's main building in Vasaparken, 1904 to 1907, by Ernst Torulf and Erik Hahr: a long calm front of orange-red brick with a middle of pale granite, a balustrade
// that hides the roofs, wide stairs between two bronze lions, and behind it the great hall with a round end between two towers.
// Outline from the city's base map; heights, windows, stairs, roofs and towers measured in the architects' plans and sections of 1907; colours and the front from photos:
// docs/reference/university-main-building.md. Along x runs north-east (-) to south-west (+), +z looks to Vasaplatsen; heights over the forecourt at the foot of the stairs.
// Guesses: what the reliefs show, the parapet's holes, the ornament on the roof corners, the windows in the outer sides of the end parts, the roof lights' places.
import { paint } from '../../core/landmark-kit.js';
import { along, board, field, ledge, UP } from './boards.js';
import { at, edges, rect } from './facade.js';
import { capitals } from './stroke-letters.js';
import { standingLion } from './standing-lion.js';

const BRICK = paint('#a88470', 'brick'), GRANITE = paint('#b9aca2', 'granite'), STONE = paint('#c0b4ab', 'step'), PAVING = paint('#aaa39b', 'step'), JOINT = paint('#8d847c', 0), CARVED = paint('#a9a29a', 0);
const RISER = paint('#7f766e', 0);
const COPPER = paint('#8fb09f', 'copper'), PATINA = paint('#7fa698', 'copper'), BRONZE = paint('#7d998e', 'bronze'), FOLDS = paint('#647d75', 'bronze');
const OAK = paint('#a5713a', 'wood'), BAR = paint('#3a322c', 0), IRON = paint('#24272a', 0), LETTER = paint('#3a3633', 0), LAMP = paint('#e9e3d2', 'paneLit'), VOID = paint('#2c2b2a', 0), THROUGH = paint('#6b645e', 0);

const FLOOR = 3.4, LANDING = 2.2, FOOT = 3.9, FRIEZE = 11.8, LEDGE = 13.3; // main floor, landing and terrace, top of the granite foot, top of the brick, the ledge round the house
const WING_TOP = 14.9, END_TOP = 15.3, ATTIC = 16.3, TOP = 18.2; // balustrades of wings and end parts; second ledge and balustrade of the middle
const MID = 8.6, OUT = 23.6, FAR = 33.6, FRONT = 1.2, END = 3.4, BACK = -16.2; // half widths of middle, wings, whole house; fronts of the middle and the end parts before the wings', back of the wings
const HALL_END = -38.5, HALL_TOP = 16, RIDGE = 18.7;
const TERRACE = 3.3, STEPS = { half: 9.55, front: 9.2, tread: 0.3, rise: 0.15 }; // edge of the terrace; the lowest four steps run round the plinths
const BOW = [[-FAR, -2.2], [-34.3, -3.6], [-35, -5.6], [-35, -7.8], [-34.3, -9.9], [-FAR, -11.55]];
const RIGHT = rect(OUT, FAR, BACK - 0.85, END), LEFT = [[-FAR, BACK - 0.85], [-OUT, BACK - 0.85], [-OUT, END], [-FAR, END], ...BOW];
const APSE = [[6.2, HALL_END], [6.1, -42.5], [5.5, -44.1], [3.7, -45.2], [1.5, -45.75], [-1.5, -45.75], [-3.7, -45.2], [-5.5, -44.1], [-6.1, -42.5], [-6.2, HALL_END]];
const ALL_STEPS = STEPS.half + 3 * STEPS.tread, PAVED = [rect(-ALL_STEPS, ALL_STEPS, -0.7, STEPS.front + 0.9), rect(MID, OUT, 0, TERRACE), rect(-OUT, -MID, 0, TERRACE)];
/** From a to b on side `s`, 1 or -1, smaller number first. */
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
// People and bikes use the stairs, up to the pillars. The lowest four steps also lead down at the sides, past the plinths: a ramp each.
const LOW = 4 * STEPS.rise - FLOOR, WALK = STEPS.half - 0.55; // the block of the lowest four steps, seen from the doors; as wide as its cut corners leave it
const STAIRS = { ring: rect(-5.75, 5.75, -0.7, 0.8), y: FLOOR,
  flight: { from: [0, 0.8], to: [0, STEPS.front + 0.9], half: [[2.25, 5.75], [7.4, 7.75], [Infinity, WALK]],
    line: [[0, 0], [2.25, LANDING - FLOOR], [4.4, LANDING - FLOOR], [7.4, LOW], [STEPS.front - 0.8, LOW], [STEPS.front + 0.1, -FLOOR]] },
  ramps: [-1, 1].map((s) => ({ from: [s * 7.7, 5.55], to: [s * (ALL_STEPS + 0.1), 5.55], half: [[Infinity, 2.75]], line: [[0, LOW], [STEPS.half - 7.7, LOW], [ALL_STEPS + 0.1 - 7.7, -FLOOR]] })) };
// Closed: the pillars, the lions' plinths with what stands beside them, and the terraces before the wings. Not the handrail: the map's footpath runs along it.
const CLOSED = [...[-1, 1].flatMap((s) => [[1.14, 2.3, 0, 1.26], [4.54, 5.75, 0, 1.26], [5.75, 7.1, -0.7, 3.3], [7.1, 9.4, -0.7, 4.9], [7.5, 9.4, 4.9, 7.9]].map(([a, b, z0, z1]) => rect(...span(s, a, b), z0, z1))), ...PAVED.slice(1)];

export default [
  { name: 'Göteborgs universitet', at: [277, 968], origin: [261.24, 953.69], heading: 217.69, door: [2, 11], fine: true, build,
    solids: CLOSED, deck: STAIRS,
    pits: [rect(-9, 9, -0.7, 8.8), rect(9, OUT - 0.1, 0, TERRACE - 0.2), rect(0.1 - OUT, -9, 0, TERRACE - 0.2)] }, // the smooth ground would come up through the terrace
];

const window = { frame: STONE, bar: BAR, fw: 0.2, out: 0.05, depth: 0.28, bars: [2, 2], lit: 0.35 };
const LOWER = [4.2, 2.45], UPPER = [8.65, 2.5]; // sill and height

function build(p, f, drop) {
  for (const s of [-1, 1]) wing(p, f, drop, s);
  endPart(f, drop, RIGHT, 1); endPart(f, drop, LEFT, -1);
  middle(p, f, drop); stairs(p, f, drop); hall(p, f, drop); roofs(p, f);
}

/** A bar of stone along a wall that is seen from both sides. */
function rail(f, P, hex, t0, t1, y0, y1, d1, d0) {
  ledge(f, P, hex, t0, t1, y0, y1, d1, d0);
  f.quad(hex, P(t0, y0, d0), P(t1, y0, d0), P(t1, y1, d0), P(t0, y1, d0), P.n.map((v) => -v));
}

/** Balustrade on top of a wall from t0 to t1: `n` fields of balusters between short pillars. */
function balustrade(f, P, t0, t1, y0, y1, n) {
  const back = -0.42, step = (t1 - t0) / n;
  rail(f, P, STONE, t0, t1, y0, y0 + 0.22, 0, back); rail(f, P, STONE, t0, t1, y1 - 0.2, y1, 0, back - 0.04);
  for (let i = 0; i <= n; i++) rail(f, P, STONE, Math.max(t0, t0 + i * step - 0.28), Math.min(t1, t0 + i * step + 0.28), y0, y1 + 0.12, 0.05, back - 0.08);
  for (let i = 0; i < n; i++) {
    const a = t0 + i * step + 0.28, k = Math.max(1, Math.round((step - 0.56) / 0.36)), gap = (step - 0.56) / k;
    for (let j = 0; j < k; j++) { const m = a + (j + 0.5) * gap; rail(f.fine, P, STONE, m - 0.085, m + 0.085, y0 + 0.22, y1 - 0.2, -0.13, -0.32); }
  }
}

/** What every wall has: granite foot, brick, a band of granite with a ledge on it. */
function shell(f, ring, drop) {
  f.walls(ring, -drop, FOOT, GRANITE); f.walls(ring, FOOT, FRIEZE, BRICK); f.walls(ring, FRIEZE, LEDGE + 0.3, STONE);
  f.band(ring, FOOT - 0.18, FOOT, 0.07, STONE); f.band(ring, FRIEZE - 0.08, FRIEZE + 0.12, 0.07, STONE);
  f.band(ring, LEDGE, LEDGE + 0.15, 0.2, STONE); f.band(ring, LEDGE + 0.15, LEDGE + 0.33, 0.38, STONE);
}

/** A flower of four leaves, carved out of the stone. */
function rosette(p, P, t, y, r, d) {
  p.ball(r * 0.3, CARVED, ...P(t, y, d));
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const Q = (k) => P(t + a * k * r, y + b * k * r, d - 0.02); p.limb(Q(0.2), Q(0.5), r * 0.1, r * 0.24, CARVED, 6); p.limb(Q(0.5), Q(0.8), r * 0.24, 0.02, CARVED, 6); }
}
/** A small square carved stone in the brick. */
function relief(p, f, P, t, y, r = 0.36) {
  ledge(f, P, STONE, t - r, t + r, y - r, y + r, 0.04); rosette(p, P, t, y, r * 0.95, 0.05);
}

/** One of the two wings: four windows a floor to Vasaplatsen, five to the park, where a door leads out. */
function wing(p, f, drop, s) {
  const ring = rect(...span(s, MID, OUT), BACK, 0), all = edges(ring), front = all[2], back = all[0], F = along(front), B = along(back), t = (e, x) => Math.abs(s * x - e.a[0]);
  shell(f, ring, drop);
  for (const x of [11, 14.5, 18, 21.5]) for (const [y, h] of [LOWER, UPPER]) f.window(s * x, 0, 0, 1, y, 1.75, h, window);
  for (const x of [12.75, 16.25, 19.75]) relief(p, f, F, t(front, x), 7.65);
  for (const x of [9.9, 12.95, 16, 19, 22]) {
    const bx = s * x, bz = BACK;
    f.window(bx, bz, ...back.n, UPPER[0], 1.5, UPPER[1], window);
    if (x === 16) f.door(bx, bz, ...back.n, 6.3, 1.5, { ...window, glass: OAK, panes: true, fan: true }); else f.window(bx, bz, ...back.n, LOWER[0], 1.5, LOWER[1], window);
  }
  balustrade(f, F, 0, front.len, LEDGE + 0.33, WING_TOP, 4); balustrade(f, B, 0, back.len, LEDGE + 0.33, WING_TOP, 4);
}

/** One of the end parts: granite corners over the whole height, one window wide to Vasaplatsen; the north-eastern one with a flat bow. */
function endPart(f, drop, ring, s) {
  shell(f, ring, drop);
  const y0 = LEDGE + 0.33;
  for (const e of edges(ring)) {
    const P = along(e), inner = Math.abs(e.n[0]) > 0.99 && e.n[0] * s < 0;
    if (inner) { // the side towards the wing: only the pieces before and behind it are seen
      for (const [z0, z1] of [[0.05, END], [BACK - 0.85, BACK - 0.05]]) { const t = [z0, z1].map((z) => Math.abs(z - e.a[1])).sort((a, b) => a - b); ledge(f, P, GRANITE, ...t, FOOT, FRIEZE - 0.08, 0.1); }
      rail(f, P, STONE, 0, e.len, y0, END_TOP, 0, -0.4);
      continue;
    }
    if (e.len < 3) { // the bow
      if (e.len > 2.1) for (const [y, h] of [LOWER, UPPER]) f.window(...at(e, e.len / 2), ...e.n, y, 1.5, h, window);
      rail(f, P, STONE, 0, e.len, y0, END_TOP, 0, -0.4);
      continue;
    }
    const face = Math.abs(e.n[1]) > 0.99, corner = face ? 1.5 : 1.3, bow = s < 0 && !face; // beside the bow a wall has only one corner of the house
    const ends = !bow ? [0, 1] : e.a[1] === END ? [0] : [1];
    for (const k of ends) ledge(f, P, GRANITE, k ? e.len - corner : 0, k ? e.len : corner, FOOT, FRIEZE - 0.08, 0.1);
    const spots = face ? [e.len / 2] : bow ? [(e.len + (ends[0] ? -corner : corner)) / 2] : [0.13, 0.37, 0.63, 0.87].map((k) => k * e.len);
    for (const t of spots) for (const [y, h] of [LOWER, UPPER]) f.window(...at(e, t), ...e.n, y, face ? 1.8 : 1.5, h, window);
    if (face && e.n[1] > 0) f.window(...at(e, e.len / 2), ...e.n, 1.35, 1.1, 0.95, { ...window, bars: [2, 0], lit: 0 });
    // Solid corners a little higher than the balusters between them.
    const block = face ? 2.7 : 2.4;
    for (const k of ends) rail(f, P, STONE, k ? e.len - block : 0, k ? e.len : block, y0, END_TOP + 0.35, 0, -0.45);
    const t0 = ends.includes(0) ? block : 0, t1 = ends.includes(1) ? e.len - block : e.len;
    balustrade(f, P, t0, t1, y0, END_TOP, Math.max(1, Math.round((t1 - t0) / 3.4)));
  }
}

/** The middle: four square pillars before three doors and three tall windows, a wall of granite courses on both sides, the attic with the wreath. */
function middle(p, f, drop) {
  const P = board([-MID, FRONT], [1, 0], [0, 1]), X = (x) => x + MID, cave = 4.72, deep = -1.9, y0 = 11.75; // `cave`: half width of the porch
  // Walls: the sides from the ground up, the front beside and above the porch.
  for (const s of [-1, 1]) {
    f.quad(STONE, [s * MID, -drop, FRONT], [s * MID, -drop, BACK], [s * MID, LEDGE + 0.4, BACK], [s * MID, LEDGE + 0.4, FRONT], [s, 0, 0]);
    const [c, d] = s < 0 ? [0, X(-5.7)] : [X(5.7), 2 * MID], side = s < 0 ? board([-MID, 0], [0, 1], [-1, 0]) : board([MID, FRONT], [0, -1], [1, 0]);
    field(f, P, JOINT, c, d, -drop, y0);
    for (let y = FLOOR - 1.2; y < LEDGE - 0.3; y += 0.6) { const top = Math.min(y + 0.54, LEDGE); if (y < y0) ledge(f, P, STONE, c, d, y, Math.min(top, y0), 0.05); ledge(f, side, STONE, 0, FRONT, y, top, 0.05); }
    // The porch's side, and the pillar against it.
    f.quad(STONE, [s * 5.7, FLOOR, FRONT], [s * 5.7, FLOOR, FRONT - 0.5], [s * 5.7, y0, FRONT - 0.5], [s * 5.7, y0, FRONT], [-s, 0, 0]);
    f.quad(STONE, [s * cave, FLOOR, FRONT - 0.5], [s * cave, FLOOR, FRONT + deep], [s * cave, y0, FRONT + deep], [s * cave, y0, FRONT - 0.5], [-s, 0, 0]);
    f.quad(STONE, [s * cave, FLOOR, FRONT - 0.5], [s * 5.7, FLOOR, FRONT - 0.5], [s * 5.7, y0, FRONT - 0.5], [s * cave, y0, FRONT - 0.5], [0, 0, 1]);
  }
  field(f, P, STONE, 0, 2 * MID, y0, LEDGE + 0.4, 0.02);
  f.quad(STONE, [-5.7, y0, FRONT], [5.7, y0, FRONT], [cave, y0, FRONT + deep], [-cave, y0, FRONT + deep], [0, -1, 0]);
  f.quad(PAVING, [-5.75, FLOOR, 0.8], [5.75, FLOOR, 0.8], [cave, FLOOR, FRONT + deep], [-cave, FLOOR, FRONT + deep], UP);
  for (const x of [-5.12, -1.72, 1.72, 5.12]) pillar(p, x);
  // The wall behind them.
  const W = board([-cave, FRONT + deep], [1, 0], [0, 1]);
  field(f, W, BRICK, 0, 2 * cave, FLOOR, y0);
  for (const x of [-3.44, 0, 3.44]) {
    const u = x + cave;
    f.window(x, FRONT + deep, 0, 1, FLOOR + 0.03, 1.9, 2.95, { glass: OAK, frame: STONE, fw: 0.42, out: 0.2, depth: 0.35, bars: [1, 2] });
    ledge(f, W, STONE, u - 1.45, u + 1.45, 6.75, 7.05, 0.32); relief(p, f, W, u, 7.6, 0.3);
    f.window(x, FRONT + deep, 0, 1, 8.25, 2.15, 3.35, { ...window, fw: 0.14, bars: [3, 3], thick: 0.05, lit: 1 });
  }
  capitals(f, (u, v, d) => P(MID + u, 12.12 + v, 0.04 + d * 0.03), 'GÖTEBORGS UNIVERSITET', 0.1, 0.3, LETTER, 1.4);
  // First ledge, attic with a sunk field between its corners, second ledge.
  const box = rect(-MID, MID, BACK, FRONT), high = rect(-MID + 0.12, MID - 0.12, BACK, FRONT - 0.12), A = board([-MID, FRONT - 0.12], [1, 0], [0, 1]);
  f.band(box, LEDGE, LEDGE + 0.17, 0.3, STONE); f.band(box, LEDGE + 0.17, LEDGE + 0.4, 0.55, STONE);
  f.walls(high, LEDGE + 0.4, ATTIC, STONE);
  for (const [a, b, c, d] of [[2.6, 14.6, 14.15, 14.27], [2.6, 14.6, 15.63, 15.75], [2.6, 2.72, 14.27, 15.63], [14.48, 14.6, 14.27, 15.63]]) ledge(f, A, STONE, a, b, c, d, 0.1);
  for (let k = 0; k < 14; k++) { const [q, r] = [k, k + 1].map((v) => (v * Math.PI) / 7), Q = (w) => A(MID + Math.cos(w) * 0.78, 15 + Math.sin(w) * 0.78, 0.1); p.limb(Q(q), Q(r), 0.16, 0.16, STONE, 6); }
  rosette(p, A, MID, 15, 0.62, 0.02);
  const [, right, front, left] = edges(high); // not at the back, where the hall's roof begins
  for (const [e, a, b] of [[right, 0, 1], [front, 1, 1], [left, 1, 0]]) for (const [y, h, out] of [[ATTIC, 0.14, 0.18], [ATTIC + 0.14, 0.18, 0.36]]) ledge(f, along(e), STONE, -a * out, e.len + b * out, y, y + h, out);
  // The balustrade between two solid corners with an ornament of green copper on each.
  const y1 = ATTIC + 0.32;
  balustrade(f, A, 2.85, 2 * MID - 2.85, y1, TOP, 3); f.quad(STONE, [-8.4, HALL_TOP, 0.63], [8.4, HALL_TOP, 0.63], [8.4, y1 + 0.2, 0.63], [-8.4, y1 + 0.2, 0.63], [0, 0, -1]); // closes it behind, down to the roof
  for (const s of [-1, 1]) {
    const x = s * (MID - 1.5), z = FRONT - 1.5, r = rect(x - 1.36, x + 1.36, z - 1.36, z + 1.36);
    f.walls(r, y1, TOP + 0.14, STONE); f.band(r, TOP - 0.1, TOP + 0.14, 0.1, STONE); f.quad(STONE, ...r.map(([a, b]) => [a, TOP + 0.14, b]), UP);
    p.lathe([[1.3, 0], [1.2, 0.28], [0.75, 0.6], [0.4, 0.8], [0.34, 1.1], [0, 1.3]], 8, PATINA, x, TOP + 0.12, z);
    for (let k = 0; k < 8; k++) { const q = (k * Math.PI) / 4, S = (d, h) => [x + Math.cos(q) * d, TOP + h, z + Math.sin(q) * d]; p.limb(S(0.5, 0.35), S(1.15, 0.5), 0.34, 0.16, PATINA, 6); }
  }
}

/** One of the four pillars, a single block of granite each: foot, shaft and a flat square capital. */
function pillar(p, x) {
  const z = FRONT - 0.52, sq = (r) => rect(x - r, x + r, z - r, z + r);
  p.walls(sq(0.58), FLOOR, FLOOR + 0.75, STONE); p.walls(sq(0.51), FLOOR + 0.75, 11.05, STONE, sq(0.47));
  p.walls(sq(0.53), 11.02, 11.16, STONE); p.walls(sq(0.48), 11.16, 11.42, STONE, sq(0.56)); p.walls(sq(0.6), 11.42, 11.77, STONE);
}

/** Steps from x0 to x1, from (z0, y0) down to (z1, y1): as many as make each about 15 cm high. */
function flight(f, x0, x1, z0, y0, z1, y1) {
  const n = Math.round((y0 - y1) / 0.15), dz = (z1 - z0) / n, dy = (y0 - y1) / n;
  for (let i = 0; i < n; i++) {
    const z = z0 + i * dz, y = y0 - i * dy;
    f.quad(RISER, [x0, y - dy, z], [x1, y - dy, z], [x1, y, z], [x0, y, z], [0, 0, 1]); f.quad(PAVING, [x0, y - dy, z], [x1, y - dy, z], [x1, y - dy, z + dz], [x0, y - dy, z + dz], UP);
  }
}

/** The stairs in two flights, the lions on their plinths, and the terrace behind its parapet before both wings. */
function stairs(p, f, drop) {
  for (const r of PAVED) p.bare(...r); // no grass through the stone
  const low = 4 * STEPS.rise, run = 7.75; // the lower flight stands on a block of four steps
  for (let k = 0; k < 4; k++) {
    const h = STEPS.half + k * STEPS.tread, z = STEPS.front + k * STEPS.tread, c = 1.1;
    p.prism([[-h, 0], [h, 0], [h, z - c], [h - c * 0.3, z - c * 0.3], [h - c, z], [c - h, z], [c * 0.3 - h, z - c * 0.3], [-h, z - c]], -drop, low - k * STEPS.rise, RISER, PAVING);
  }
  flight(f, -run, run, 5.2, LANDING, 8.2, low); flight(f, -5.75, 5.75, 0.8, FLOOR, 3.05, LANDING);
  f.quad(PAVING, [-9, LANDING, FRONT], [9, LANDING, FRONT], [9, LANDING, 5.2], [-9, LANDING, 5.2], UP);
  const parapet = (P, len) => { field(f, P, GRANITE, 0, len, -drop, LANDING); rail(f, P, STONE, 0, len, LANDING, 2.95, 0, -0.32); rail(f, P, STONE, 0, len, 2.95, 3.12, 0.07, -0.39); };
  for (const s of [-1, 1]) {
    // Terrace, its wall to the forecourt and the parapet with round holes in pairs.
    f.quad(PAVING, [s * MID, LANDING, 0], [s * OUT, LANDING, 0], [s * OUT, LANDING, TERRACE], [s * MID, LANDING, TERRACE], UP);
    const T = board([s < 0 ? -OUT : 9.15, TERRACE], [1, 0], [0, 1]), len = OUT - 9.15;
    parapet(T, len); ledge(f, T, STONE, 0, len, LANDING, LANDING + 0.12, 0.06);
    for (let i = 0; i < 5; i++) for (const o of [-0.42, 0.42]) hole(f, T, (len * (i + 0.5)) / 5 + o, 2.66);
    for (let i = 0; i <= 5; i++) { const t = Math.min(len - 0.3, Math.max(0.3, (len * i) / 5)); rail(f, T, STONE, t - 0.3, t + 0.3, LANDING, 3.25, 0.1, -0.42); }
    const S = s < 0 ? board([-9.15, TERRACE], [0, 1], [-1, 0]) : board([9.15, 5.2], [0, -1], [1, 0]), wide = 5.2 - TERRACE;
    parapet(S, wide); for (const o of [-0.42, 0.42]) hole(f, S, wide / 2 + o, 2.66);
    // Plinth, narrower upwards, and the lion on it.
    const x = s * 8.5, z = 6.5, sq = (w, d) => rect(x - w, x + w, z - d, z + d);
    f.walls(sq(0.8, 1.3), -drop, 2.45, GRANITE); f.band(sq(0.8, 1.3), 2.45, 3.3, 0.06, STONE);
    f.slope(sq(0.8, 1.3), sq(0.68, 1.14), 3.3, 4.45, STONE); f.band(sq(0.68, 1.14), 4.45, 4.72, 0.05, STONE); f.band(sq(0.68, 1.14), 4.72, 5.03, 0.13, STONE); f.quad(STONE, ...sq(0.68, 1.14).map(([a, b]) => [a, 5.03, b]), UP);
    standingLion(p, x, 5.03, z, BRONZE, FOLDS);
    // A lamp on a block beside the upper flight, a flat bowl beside it.
    p.block(...span(s, 5.75, 6.9), LANDING - 0.1, 3.1, FRONT, 3.3, STONE); lamp(p, s * 6.35, 3.1, 2.75);
    p.lathe([[0.25, 0], [0.3, 0.12], [0.75, 0.34], [0.8, 0.42], [0.7, 0.42], [0, 0.36]], 12, IRON, s * 7.9, LANDING, 4.1);
  }
  // One handrail up the middle.
  const hand = [[8.35, low], [5.15, LANDING], [3, LANDING], [0.9, FLOOR]];
  for (let i = 1; i < 4; i++) p.limb([0, hand[i - 1][1] + 0.95, hand[i - 1][0]], [0, hand[i][1] + 0.95, hand[i][0]], 0.035, 0.035, IRON, 6);
  for (const [z, y] of [...hand, [6.7, 1.42]]) p.limb([0, y - 0.1, z], [0, y + 0.95, z], 0.03, 0.03, IRON, 6);
}

/** A round hole in the parapet, drawn as a disc in the colour of the shaded wall behind it. */
function hole(f, P, t, y, r = 0.2) {
  const q = (i) => P(t + Math.cos((i * Math.PI) / 5) * r, y + Math.sin((i * Math.PI) / 5) * r, 0.012);
  for (let i = 1; i < 9; i++) f.fine.tri(THROUGH, q(0), q(i), q(i + 1), P.n);
}

/** Black post with a lantern. */
function lamp(p, x, y, z) {
  p.lathe([[0.17, 0], [0.17, 0.12], [0.09, 0.3], [0.055, 0.5], [0.05, 2.3], [0.1, 2.4], [0.05, 2.5], [0.14, 2.6]], 8, IRON, x, y, z);
  p.lathe([[0.13, 0], [0.22, 0.48]], 6, LAMP, x, y + 2.6, z); p.lathe([[0.27, 0], [0.24, 0.06], [0.08, 0.24], [0.04, 0.38], [0, 0.42]], 6, IRON, x, y + 3.08, z);
}

/** The great hall towards the park, its two towers and the round end between them. */
function hall(p, f, drop) {
  const ring = rect(-MID, MID, HALL_END, BACK), [south, west, , east] = edges(ring), stone = (r, y, out = 0.05) => f.band(r, y, y + 0.2, out, STONE);
  f.walls(ring, -drop, FLOOR + 1, GRANITE); f.walls(ring, FLOOR + 1, HALL_TOP, BRICK); stone(ring, FLOOR + 0.8); stone(ring, 7.6); stone(ring, LEDGE, 0.12); stone(ring, HALL_TOP - 0.2, 0.15);
  for (const e of [west, east]) {
    const P = along(e), t = (z) => Math.abs(z - e.a[1]);
    for (const z of [-20.2, -23.7, -27.2, -30.75, -34.25]) {
      f.window(...at(e, t(z)), ...e.n, 8.6, 1.95, 2.8, { ...window, bars: [3, 3], lit: 1 });
      for (const o of [-0.52, 0.52]) f.window(...at(e, t(z) + o), ...e.n, 5.35, 0.78, 1.3, { ...window, fw: 0.12, bars: [1, 2] });
      oval(f, P, t(z), 12.45);
    }
    rail(f, P, STONE, 0, e.len, HALL_TOP, HALL_TOP + 0.95, 0.04, -0.4); f.drain(e, t(-18.4), -drop, HALL_TOP - 0.25, { out: 0.16 }); f.drain(e, t(-37), -drop, HALL_TOP - 0.25, { out: 0.16 });
  }
  for (const s of [-1, 1]) rail(f, board([s * (MID - 0.12), BACK], [0, 1], [s, 0]), STONE, 0, FRONT - 0.2 - BACK, HALL_TOP, HALL_TOP + 0.95, 0, -0.4);
  // The gable: brick with a stone edge.
  const S = along(south), top = RIDGE + 0.35;
  for (const [d, dir] of [[0, S.n], [-0.3, S.n.map((v) => -v)]]) f.tri(BRICK, S(0, HALL_TOP, d), S(2 * MID, HALL_TOP, d), S(MID, top, d), dir);
  for (const s of [-1, 1]) { const a = MID + s * (MID + 0.02); for (const [d, dir] of [[0.1, S.n], [-0.3, S.n.map((v) => -v)]]) f.quad(STONE, S(a, HALL_TOP, d), S(MID, top, d), S(MID, top + 0.4, d), S(a, HALL_TOP + 0.4, d), dir);
    f.quad(STONE, S(a, HALL_TOP + 0.4, 0.1), S(MID, top + 0.4, 0.1), S(MID, top + 0.4, -0.3), S(a, HALL_TOP + 0.4, -0.3), UP); }
  // The round end, two floors with their windows close together.
  const eave = 12.4;
  f.walls(APSE, -drop, 5.4, GRANITE); f.walls(APSE, 5.4, eave, BRICK);
  edges(APSE).slice(0, 9).forEach((e, i) => {
    if (i > 0 && i < 8) {
      const P = along(e); ledge(f, P, STONE, -0.02, e.len + 0.02, 5.25, 5.45, 0.06); ledge(f, P, STONE, -0.02, e.len + 0.02, 7.9, 8.1, 0.05); ledge(f, P, STONE, -0.08, e.len + 0.08, eave, eave + 0.25, 0.25);
      balustrade(f, P, 0, e.len, eave + 0.25, 13.6, 1);
      if (i > 1 && i < 7) for (const o of i === 4 ? [-0.75, 0.75] : [0]) { f.window(...at(e, e.len / 2 + o), ...e.n, 8.35, 1.15, 2.35, { ...window, bars: [1, 2] }); f.window(...at(e, e.len / 2 + o), ...e.n, 6.05, 1.15, 1.4, { ...window, bars: [1, 1] }); }
    }
    f.quad(COPPER, [e.a[0], eave + 0.2, e.a[1]], [e.b[0], eave + 0.2, e.b[1]], [e.b[0], 14.3, HALL_END], [e.a[0], 14.3, HALL_END], UP);
  });
  for (const s of [-1, 1]) tower(p, f, drop, s * 7.5, -40.7);
}

/** An oval window over one of the hall's tall ones. */
function oval(f, P, t, y) {
  const q = (i, w, h, d) => P(t + Math.cos((i * Math.PI) / 8) * w, y + Math.sin((i * Math.PI) / 8) * h, d);
  for (let i = 0; i < 16; i++) { f.fine.quad(STONE, q(i, 0.85, 0.55, 0.05), q(i + 1, 0.85, 0.55, 0.05), q(i + 1, 0.63, 0.36, 0.05), q(i, 0.63, 0.36, 0.05), P.n); f.fine.tri(VOID, P(t, y, 0.02), q(i, 0.64, 0.37, 0.02), q(i + 1, 0.64, 0.37, 0.02), P.n); }
}

/** One of the towers: eight-sided brick with thin bands of stone and slits, a copper drum with upright slats and a small dome like an onion. */
function tower(p, f, drop, x, z) {
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const q = ((i + 0.5) * Math.PI) / 4, k = r / Math.cos(Math.PI / 8); return [x + Math.cos(q) * k, z + Math.sin(q) * k]; }), ring = oct(2.12), top = 18.2;
  f.walls(ring, -drop, 5.4, GRANITE); f.walls(ring, 5.4, top, BRICK);
  for (const y of [5.3, 7.9, 10.6, 13.3, 13.9, 16.3, 16.9]) f.band(ring, y, y + 0.18, 0.05, STONE);
  f.band(ring, top - 0.55, top - 0.3, 0.14, STONE); f.band(ring, top - 0.3, top, 0.24, STONE); f.walls(ring, top, top + 0.55, STONE); p.walls(oct(2.1), top + 0.2, top + 0.55, STONE);
  for (const e of edges(ring)) if (e.n[0] * x > -0.1 && e.n[1] < 0.8) { f.window(...at(e, e.len / 2), ...e.n, 8.6, 0.42, 1.6, { ...window, fw: 0.1, bars: [0, 2] }); for (const o of [-0.45, 0, 0.45]) f.window(...at(e, e.len / 2 + o), ...e.n, 14.4, 0.26, 1.6, { ...window, fw: 0.06, bars: [0, 2] }); }
  p.walls(oct(1.32), top + 0.4, 18.95, PATINA); p.walls(oct(1.08), 18.95, 20.3, FOLDS); p.walls(oct(1.4), 20.3, 20.48, PATINA);
  for (const e of edges(oct(1.08))) for (const k of [0, 0.25, 0.5, 0.75]) f.fine.block(...at(e, k * e.len), ...e.n, 0.1, 18.95, 20.3, 0.12, PATINA);
  p.lathe([[1.35, 0], [1.28, 0.28], [0.95, 0.62], [0.45, 0.88], [0.16, 1.1], [0.09, 1.35], [0.14, 1.45], [0, 1.75]], 16, PATINA, x, 20.46, z);
}

/** The flat copper roofs behind the balustrades, with their roof lights and the screen of louvres across the ridge. */
function roofs(p, f) {
  const eave = LEDGE + 0.35, ridge = 15.9;
  for (const s of [-1, 1]) {
    f.hip(...span(s, MID, 28.6), BACK + 0.4, -0.4, eave, ridge, COPPER, { over: 0, end: 0 }); f.hip(...span(s, OUT + 0.4, FAR - 0.4), BACK - 0.45, END - 0.4, eave, ridge, COPPER, { over: 0 });
    if (s < 0) { const m = -(OUT + FAR) / 2, tip = [m, ridge, -6.7]; BOW.slice(1).forEach((b, i) => { const a = BOW[i]; f.tri(COPPER, [a[0] + 0.4, eave, a[1]], [b[0] + 0.4, eave, b[1]], tip, UP); }); }
    for (const [a, z, r] of [[11.5, -4.6, 0.55], [14.6, -4.4, 0.55], [17.8, -4.6, 0.55], [12.6, -2, 0.3], [16.2, -2.1, 0.3], [20.6, -3.4, 0.3], [12, -11.8, 0.5], [15.4, -11.8, 0.5], [18.8, -11.8, 0.5], [28.6, 0.4, 0.35], [30.6, -5, 0.3], [30.6, -9, 0.3]]) light(p, s * a, z, r, eave, ridge);
  }
  // Middle and hall under one roof, hipped to the front, a gable to the park.
  const a = MID - 0.4, y = HALL_TOP + 0.2, z0 = HALL_END + 0.2, z1 = FRONT - 0.6, tip = z1 - a;
  f.tri(COPPER, [-a, y, z1], [a, y, z1], [0, RIDGE, tip], [0, 1, 1]);
  for (const s of [-1, 1]) f.quad(COPPER, [s * a, y, z1], [s * a, y, z0], [0, RIDGE, z0], [0, RIDGE, tip], [s, 1, 0]);
  const zs = -17.5; p.block(-3.9, 3.9, 16.8, 19.4, zs - 0.35, zs + 0.35, PATINA); for (const x of [-3.7, 0, 3.7]) p.block(x - (x ? 0.4 : 0.8), x + (x ? 0.4 : 0.8), 16.8, x ? 19.85 : 20.05, zs - 0.5, zs + 0.5, PATINA);
  for (const d of [-1, 1]) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) f.fine.block(s * 2.05, zs + d * 0.35, 0, d, 2.3, 18 + k * 0.33, 18.12 + k * 0.33, 0.08, FOLDS);
}

/** A small roof light on the slope of a wing or an end part. */
function light(p, x, z, r, eave, ridge) {
  const m = BACK / 2, onEnd = Math.abs(x) > OUT, y = onEnd ? eave + (ridge - eave) * Math.min(1, (FAR - 0.4 - Math.abs(x)) / 4.6, (END - 0.4 - z) / 4.6) : ridge - ((ridge - eave) * Math.abs(z - m)) / (-m - 0.4);
  p.box(2 * r, 0.7, 1.7 * r, PATINA, x, y - 0.16, z); p.box(2 * r - 0.14, 0.04, 1.7 * r - 0.14, VOID, x, y + 0.2, z);
}
