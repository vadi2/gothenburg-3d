// What stands outside Göteborgs moské: the minaret with the glass canopy beside it, the terrace with its steps, the yard and the fence. Measured in four
// photos of 26 December 2026; goteborgs-moske.js says how. The measures shared with the house are here too.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { DOWN, UP, along, board, field, ledge, range } from './boards.js';

/** World metres (east, north) as metres from the middle of the hall. y = 0 is the floor of the hall and the terrace. */
export const C = [-1364.1, 816.65], W = (x, y) => [x - C[0], C[1] - y];
/** The hall's own axes: `u` runs east-north-east, `v` south-south-east. */
export const H = (u, v) => [0.794 * u + 0.608 * v, 0.794 * v - 0.608 * u];
export const PALE = paint('#9c9e96', 0), DARK = paint('#33373a', 0), ZINC = paint('#747c81', 0);
const LATTICE = paint('#3a2c28', 0), STEEL = paint('#767e83', 0), POST = paint('#50575b', 0), SLABS = paint('#6b625b', 'paving'), TREAD = paint('#665d56', 'step'), RISER = paint('#40352f', 'step'), KERB = paint('#75695a', 0), ASPHALT = paint('#57595b', 'step');
const WHITE = paint('#b9bab6', 0), BIN = paint('#8f9396', 0), STONE = paint('#5b5a55', 0), LEAF = paint('#33502d', 0), SOIL = paint('#4a4030', 0), SKY = paint('#9fb9c4', 'pane');

/** The north house's front to the yard, from the hall to END along the hall's `u`, and the corner of the slate wall that begins there. */
export const FRONT = -5.06, END = 33.4, [GX, GZ] = [27.15, -23.95];

export const up = ([x, z], y) => [x, y, z], square = ([x, z], h) => rect(x - h, x + h, z - h, z + h);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], pairs = (run) => run.slice(1).map((b, i) => [run[i], b]);
/** The line from a to b: its length, the way it runs, and the way out on its right. */
export const course = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), way = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; return { len, way, out: [-way[1], way[0]] }; };

/** The minaret: its middle, its width, the width of a post and its height. */
const M = [25, -17.8], SIDE = 2.96, LEG = 0.48, TOP = 26, FOOT = square(M, SIDE / 2), [[X0, Z0], , [X1, Z1]] = FOOT, LEGS = rect(X0 + LEG / 2, X1 - LEG / 2, Z0 + LEG / 2, Z1 - LEG / 2);
/** The terrace begins at u = HALL, beside the hall, and ends at z = SOUTH. The ramp on its other side runs from x = RAMP[0] to RAMP[1] and falls to YARD. */
const HALL = 13.35, SOUTH = -14.9, RAMP = [20.6, 27.4], YARD = -0.55, slope = (x) => Math.max(YARD, Math.min(0, (YARD * (x - RAMP[0])) / (RAMP[1] - RAMP[0])));
/** Edges of the three steps, the topmost first: along the front, then a splayed corner back to the ramp beside the minaret. */
const EDGES = [[3.7, 23.35, 0], [4.4, 24.5, -0.17], [5.1, 25.7, -0.34]].map(([v, x, y]) => ({ y, line: [H(HALL, v), [x, (v - 0.608 * x) / 0.794], [x + 0.1, SOUTH]] }));
const TERRACE = [H(HALL, FRONT), H(END, FRONT), [GX, GZ], [X1, GZ], [X1, Z1], [RAMP[0], Z1], [RAMP[0], SOUTH], ...EDGES[0].line.toReversed()];
/** The fence, as pieces from post to post where it turns. */
const FENCE = [[[-1327.6, 868], [-1330.1, 831.5]], [[-1332.9, 827.1], [-1340.2, 818.6], [-1365.2, 791.6]]].flatMap((run) => pairs(run.map((v) => W(...v))));
const strip = ([a, b]) => { const [x, z] = course(a, b).out.map((v) => v * 0.08); return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; };
const POT = [25.1, -6.3], BOWL = 0.85, BLOCK = [23.9, -19.6], CYPRESSES = [H(16.75, 0.65), H(16.75, -2.45)], CAN = [29.95, -18.65], BOLLARDS = [[26.1, -8.3], [26.3, -4.2], [30.3, -16.9]];

/** A square bar from a to b, `w` thick, without ends. */
export function rod(f, a, b, w, hex) {
  const d = b.map((v, i) => v - a[i]), flat = Math.hypot(d[0], d[2]), l = Math.hypot(flat, d[1]), s = flat > 1e-6 ? [-d[2] / flat, 0, d[0] / flat] : [1, 0, 0];
  const t = [(d[1] * s[2]) / l, (d[2] * s[0] - d[0] * s[2]) / l, (-d[1] * s[0]) / l], h = w / 2, P = (o, i, j) => o.map((v, k) => v + (s[k] * i + t[k] * j) * h);
  for (const [i, j, m, n] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) f.quad(hex, P(a, i, j), P(a, m, n), P(b, m, n), P(b, i, j), s.map((v, k) => v * (i + m) + t[k] * (j + n)));
}

/** The same as field(), seen from behind. */
const behind = (f, P, hex, t0, t1, y0, y1, d) => f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), P.n.map((v) => -v));
/** The edge of a bar or an opening at `t`, from depth d to `deep` behind it; `s` = 1 looks along the wall, -1 back. */
export const flank = (f, P, hex, t, y0, y1, d, deep, s) => f.quad(hex, P(t, y0, d), P(t, y1, d), P(t, y1, d - deep), P(t, y0, d - deep), P.u.map((v) => v * s));

/** What of all this the bike meets: the terrace it can ride on, with the steps in front and the ramp beside them, and what stops it. */
export const GROUND = { ring: TERRACE, y: 0, flight: { from: H(20.6, 3.7), to: H(20.6, 5.6), half: [[1.9, 7.2]], line: [[0, 0], [1.9, YARD]] },
  // beside the steps in front: their splayed corner, then the ramp
  ramps: [{ from: [23.35, -13.7], to: [25.7, -13.7], half: [[2.35, 1.25]], line: [[0, 0], [2.35, YARD]] }, { from: [RAMP[0], (Z1 + SOUTH) / 2], to: [RAMP[1], (Z1 + SOUTH) / 2], half: [[RAMP[1] - RAMP[0], (SOUTH - Z1) / 2]], line: [[0, 0], [RAMP[1] - RAMP[0], YARD]] }] };
export const SOLIDS = [...LEGS.map((v) => square(v, LEG / 2)), square(POT, 0.7), rect(BLOCK[0] - 0.45, BLOCK[0] + 0.45, BLOCK[1] - 0.25, BLOCK[1] + 0.25), ...CYPRESSES.map((v) => square(v, 0.2)), square(CAN, 0.35)];
export const FENCES = [...FENCE.map(strip), rect(X1 - 0.2, X1, GZ, Z1), rect(X0, X1, Z1 - 0.2, Z1), ...BOLLARDS.map((v) => square(v, 0.1))];

export function outside(p, f, foot) {
  minaret(p, f, foot);
  canopy(p, f);
  terrace(p, f, foot);
  yard(p, f);
  for (const piece of FENCE) fence(p, f, ...piece);
}

/** Balls of falling size on a rod with a crescent, open to the top, in the plane of `way`. */
export function finial(p, [x, z], y, [ux, uz], hex, k = 1) {
  p.cyl(0.42 * k, 0.45 * k, 0.2 * k, 12, hex, x, y + 0.1 * k, z); p.cyl(0.05 * k, 0.11 * k, 0.3 * k, 8, hex, x, y + 0.35 * k, z);
  p.cyl(0.02 * k, 0.03 * k, 1.4 * k, 6, hex, x, y + 1.1 * k, z);
  for (const [h, r] of [[0.58, 0.115], [0.89, 0.1], [1.17, 0.085], [1.42, 0.07]]) p.ball(r * k, hex, x, y + h * k, z);
  const r = 0.2 * k, cy = y + 1.98 * k, horn = (a) => [x + Math.cos(a) * r * ux, cy + Math.sin(a) * r, z + Math.cos(a) * r * uz], a = (i) => Math.PI * (0.66 + (i / 10) * 1.68), w = (i) => (0.008 + 0.036 * Math.sin((i / 10) * Math.PI)) * k;
  for (const i of range(10)) p.limb(horn(a(i)), horn(a(i + 1)), w(i), w(i + 1), hex, 5);
}

/** The steel lattice: squares of MESH m on each side. What looks like close pairs of bars from below is the one side seen through the other. */
const MESH = 0.327;

/** Four concrete posts tied by beams: open below, a dark steel lattice above, an open storey under the flat cap. */
function minaret(p, f, foot) {
  const [x, z] = M, n = f.fine, sides = edges(FOOT.toReversed()).map(along); // the other way round: a board runs from left to right
  const ties = [[2.97, 3.54], [5.92, 6.45], [22.15, 22.64]], t0 = LEG, t1 = SIDE - LEG;
  for (const [a, b] of LEGS) p.box(LEG, TOP - 0.6 - foot, LEG, PALE, a, (TOP - 0.6 + foot) / 2, b);
  for (const P of sides) for (const [y0, y1] of ties) { ledge(f, P, PALE, t0, t1, y0, y1, 0, -LEG); behind(f, P, PALE, t0, t1, y0, y1, -LEG); }
  for (const P of sides) for (const y of [5.92, 6.45, 22.15]) field(n, P, ZINC, 0, SIDE, y - 0.008, y + 0.008, 0.004); // the joints between the cast pieces
  p.box(SIDE - 0.1, 0.14, SIDE - 0.1, PALE, x, 6.06, z);
  p.box(SIDE + 0.06, 0.55, SIDE + 0.06, PALE, x, TOP - 0.34, z); p.cyl(0.2, 1.7, 0.42, 16, ZINC, x, TOP + 0.14, z);
  finial(p, M, TOP + 0.33, [0.608, 0.794], DARK, 0.95);
  const bar = (P, a0, a1, y0, y1, d) => { field(n, P, LATTICE, a0, a1, y0, y1, d); behind(n, P, LATTICE, a0, a1, y0, y1, d - 0.05); };
  for (const P of sides) {
    for (const i of range(7)) {
      const t = t0 + ((t1 - t0) * i) / 6, a = Math.max(t0, t - 0.024), b = Math.min(t1, t + 0.024);
      bar(P, a, b, 6.45, 22.15, -0.14); for (const [q, s] of [[a, -1], [b, 1]]) flank(n, P, LATTICE, q, 6.45, 22.15, -0.14, 0.05, s);
    }
    for (const k of range(48)) { const y = 6.69 + k * MESH; bar(P, t0, t1, y - 0.02, y + 0.02, -0.19); n.quad(LATTICE, P(t0, y - 0.02, -0.24), P(t1, y - 0.02, -0.24), P(t1, y - 0.02, -0.19), P(t0, y - 0.02, -0.19), DOWN); }
  }
  // The lamp and the camera under the first ceiling, and the camera at the corner.
  p.box(0.5, 0.12, 0.24, BIN, x, 5.93, z); p.box(0.16, 0.14, 0.24, WHITE, X0 - 0.06, 2.95, Z1 + 0.08);
}

/** A small pitched roof of glass between minaret and gable: a concrete beam towards the road, a dark steel one towards the house. */
function canopy(p, f) {
  const n = f.fine, ridge = [25.1, 4.62], east = [X1 - 0.06, 3.54], west = [23.72, 3.6];
  p.block(X1 - 0.24, X1, 3.2, 3.52, GZ - 0.1, Z0, PALE); p.block(west[0] - 0.05, west[0] + 0.05, 3.38, 3.58, GZ, Z0, DARK);
  for (const [a, y] of [east, west]) {
    for (const way of [UP, DOWN]) f.quad(SKY, [a, y, GZ], [...ridge, GZ], [...ridge, Z0], [a, y, Z0], way);
    for (const i of range(5)) { const z = GZ + 0.04 + ((Z0 - GZ - 0.08) * i) / 4; rod(n, [a, y, z], [...ridge, z], 0.06, DARK); }
  }
  rod(n, [...ridge, GZ], [...ridge, Z0], 0.06, DARK);
}

/** The floor in front of the doors, its steps and ramp, and the low wall with a railing towards the road. */
function terrace(p, f, foot) {
  const flat = (hex, y, ...r) => { f.quad(hex, ...r.map((v) => up(v, y)), UP); p.bare(...r); }, n = f.fine;
  const back = [H(HALL, FRONT), H(25.6, FRONT)], [first, corner, side] = EDGES[0].line;
  flat(SLABS, 0, back[0], [RAMP[0], SOUTH], corner, first); flat(SLABS, 0, [RAMP[0], SOUTH], side, corner, corner); // before the hall
  flat(SLABS, 0, back[0], back[1], [RAMP[0], Z1], [RAMP[0], SOUTH]); flat(SLABS, 0, back[1], H(END, FRONT), [X1, GZ], [X1, Z1]); flat(SLABS, 0, back[1], [X1, Z1], [RAMP[0], Z1], [RAMP[0], Z1]);
  EDGES.forEach(({ y, line }, i) => {
    const next = EDGES[i + 1]?.line, low = next ? y - 0.17 : foot;
    for (const [a, b] of pairs(line)) f.quad(RISER, up(a, low), up(b, low), up(b, y), up(a, y), a === line[0] ? [0.608, 0, 0.794] : [1, 0, 0]);
    if (next) for (const k of [0, 1]) flat(TREAD, y - 0.17, line[k], line[k + 1], next[k + 1], next[k]);
  });
  EDGES.forEach(({ y, line: [, , [x1]] }, i) => { // the cheek of the steps beside the ramp, which lies lower the further it goes
    const x0 = EDGES[i - 1]?.line[2][0] ?? RAMP[0];
    f.quad(RISER, [x0, slope(x0) - 0.05, SOUTH], [x1, slope(x1) - 0.05, SOUTH], [x1, y, SOUTH], [x0, y, SOUTH], [0, 0, -1]);
  });
  for (const i of range(6)) {
    const [x, q] = [i, i + 1].map((k) => RAMP[0] + ((RAMP[1] - RAMP[0]) * k) / 6);
    f.quad(SLABS, [x, slope(x), Z1], [q, slope(q), Z1], [q, slope(q), SOUTH], [x, slope(x), SOUTH], UP);
    if (x < X0) { const e = Math.min(q, X0); f.quad(RISER, [x, slope(x) - 0.05, Z1], [e, slope(e) - 0.05, Z1], [e, 0, Z1], [x, 0, Z1], [0, 0, 1]); } // the side of the terrace above it
    p.bare([x, Z1], [q, Z1], [q, SOUTH], [x, SOUTH]);
  }
  p.block(X1 - 0.3, X1 + 0.02, foot, 0.12, GZ, Z0, KERB); p.block(X0 - 0.02, X1 + 0.04, foot, 0.1, Z0 - 0.02, Z1 + 0.04, KERB); p.block(X1 + 0.02, X1 + 0.2, foot, -0.42, GZ, Z1, KERB);
  railing(n, [X1 - 0.12, GZ + 0.2], [X1 - 0.12, Z0 - 0.05]); railing(n, [X1 - 0.1, Z0 + LEG], [X1 - 0.1, Z1 - LEG]);
  // A block of concrete between the posts, the bin, the white bollards, the bowl with its plants, and two cypresses in pots at the door.
  p.box(0.9, 0.62, 0.5, STONE, BLOCK[0], 0.31, BLOCK[1]);
  const g = p.ground(...CAN); p.box(0.52, 1.25, 0.6, BIN, CAN[0], g + 0.6, CAN[1]); p.box(0.6, 0.09, 0.7, POST, CAN[0], g + 1.27, CAN[1]); n.block(CAN[0] + 0.26, CAN[1], 1, 0, 0.42, g + 0.78, g + 1.08, 0.012, DARK);
  for (const [x, z] of BOLLARDS) { const y = p.ground(x, z); p.cyl(0.085, 0.085, 1, 12, WHITE, x, y + 0.45, z); }
  const y = p.ground(...POT); p.lathe([[0.45, 0], [0.62, 0.12], [BOWL, 0.42], [BOWL + 0.03, 0.5], [BOWL - 0.05, 0.5], [0, 0.44]], 16, STONE, POT[0], y - 0.02, POT[1]); p.cyl(BOWL - 0.08, 0.5, 0.05, 16, SOIL, POT[0], y + 0.45, POT[1]);
  for (const i of range(9)) { const a = i * 2.4, r = 0.2 + 0.055 * i; p.ball(0.17, LEAF, POT[0] + Math.cos(a) * r, y + 0.5, POT[1] + Math.sin(a) * r); }
  for (const [x, z] of CYPRESSES) { p.cyl(0.2, 0.15, 0.36, 10, DARK, x, 0.18, z); p.cyl(0.04, 0.2, 0.95, 8, LEAF, x, 0.83, z); }
}

/** Galvanised bars between two rails. */
function railing(n, a, b) {
  const { len, way, out } = course(a, b), P = board(a, way, out), m = Math.round(len / 0.13);
  for (const h of [0.32, 1.08]) rod(n, P(0, h), P(len, h), 0.05, STEEL);
  for (const t of [0, len]) rod(n, P(t, 0.05), P(t, 1.08), 0.05, STEEL);
  for (const i of range(m - 1)) { const t = (len * (i + 1)) / m; field(n, P, STEEL, t - 0.007, t + 0.007, 0.32, 1.08); behind(n, P, STEEL, t - 0.007, t + 0.007, 0.32, 1.08, 0); }
}

/** Slabs, asphalt before the slate wall: laid on the ground in pieces, each between four corners. */
function yard(p, f) {
  const lay = (hex, [a, b, c, d], m, k) => {
    const Q = (s, t) => mix(mix(a, b, s / m), mix(d, c, s / m), t / k);
    for (const i of range(m)) for (const j of range(k)) { const r = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)]; f.quad(hex, ...r.map((v) => up(v, p.ground(...v) + 0.05)), UP); p.bare(...r); }
  };
  const [first, corner, end] = EDGES[2].line, low = [RAMP[1], SOUTH], [gate, bend] = [W(-1333.2, 826.9), W(-1340.2, 818.8)]; // the last two along the fence
  lay(SLABS, [first, corner, gate, bend], 6, 4); lay(SLABS, [first, bend, [21.2, 0.9], H(HALL, HALL)], 3, 3);
  lay(SLABS, [corner, end, low, gate], 1, 3); lay(SLABS, [low, [33.8, SOUTH], W(-1331.4, 829.2), gate], 4, 2);
  lay(ASPHALT, [[X1 + 0.2, SOUTH], [29.6, SOUTH], [29.6, -47.5], [X1 + 0.2, -47.5]], 1, 12);
}

/** Half a panel of the fence: lines that bend round a star, for x from -1 to 1 across and y from 0 (its middle) to 1; below it is the same upside down. */
const STAR = [[[-1, 0.64], [-0.6, 0.64], [-0.42, 0.44], [-0.2, 0.44], [0, 0.64], [0.2, 0.44], [0.42, 0.44], [0.6, 0.64], [1, 0.64]], [[-0.2, 0.44], [0, 0.26], [0.2, 0.44]], [[-1, 0], [-0.62, 0], [-0.4, 0.2], [0, 0], [0.4, 0.2], [0.62, 0], [1, 0]]];
/** Where an upright at x ends: those in the middle stop at the star. */
function stop(x) {
  const a = Math.abs(x);
  if (a > 0.6) return 0;
  if (a > 0.42) return 0.44 + ((a - 0.42) / 0.18) * 0.2;
  return a > 0.2 ? 0.44 : 0.64 - a;
}

/** The steel fence along the pavement: square posts with a pointed cap every four metres, between them frames in two halves, with spearheads on top. */
function fence(p, f, a, b) {
  const { len, way, out } = course(a, b), bays = Math.max(1, Math.round(len / 4)), w = len / bays, n = f.fine;
  const LOW = 0.12, HIGH = 1.38, mid = (LOW + HIGH) / 2, hh = (HIGH - LOW) / 2, hw = (w / 2 - 0.15) / 2; // mid, hh: the middle and half the height of a frame, hw: half its width
  for (const i of range(bays + 1)) { const [x, z] = mix(a, b, i / bays), g = p.ground(x, z); f.pinnacle(x, z, g - 0.4, g + 1.46, 0.13, 0.17, POST, STEEL); }
  for (const i of range(bays)) {
    const from = mix(a, b, i / bays), to = mix(a, b, (i + 1) / bays), g0 = p.ground(...from), fall = (p.ground(...to) - g0) / w, B = board(from, way, out), P = (t, y) => B(t, g0 + fall * t + y);
    const line = (t0, y0, t1, y1, r) => { const l = Math.hypot(t1 - t0, y1 - y0), x = (-(y1 - y0) / l) * r, y = ((t1 - t0) / l) * r; for (const s of [1, -1]) n.quad(STEEL, P(t0 - x, y0 - y), P(t1 - x, y1 - y), P(t1 + x, y1 + y), P(t0 + x, y0 + y), B.n.map((v) => v * s)); };
    for (const [y, h] of [[LOW, 0.06], [HIGH, 0.08]]) rod(f, P(0.12, y), P(w - 0.12, y), h, ZINC);
    for (const t of [0.15, w / 2, w - 0.15]) rod(f, P(t, LOW), P(t, HIGH), 0.07, ZINC);
    for (const c of [(w / 2 + 0.15) / 2, (w * 1.5 - 0.15) / 2]) {
      for (const s of [1, -1]) for (const [j, run] of STAR.entries()) for (const [q, r] of pairs(run)) if (s > 0 || j < 2 || q[1] || r[1]) line(c + q[0] * hw, mid + s * q[1] * hh, c + r[0] * hw, mid + s * r[1] * hh, 0.011);
      for (const k of range(9)) {
        const x = (k - 4) / 5, t = c + x * hw, y = stop(x) * hh;
        if (y) for (const s of [1, -1]) line(t, mid + s * y, t, mid + s * hh, 0.009); else line(t, LOW, t, HIGH, 0.009);
        for (const s of [1, -1]) n.quad(STEEL, P(t, HIGH + 0.05), P(t + 0.03, HIGH + 0.08), P(t, HIGH + 0.2), P(t - 0.03, HIGH + 0.08), B.n.map((v) => v * s));
        line(t, HIGH + 0.04, t, HIGH + 0.08, 0.009);
      }
    }
  }
}
