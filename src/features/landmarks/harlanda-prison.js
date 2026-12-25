// The old prison of Härlanda, 1904-07, now Kulturhuset Kåken: the cell building, the entrance building with its clock tower, the house in the yard under
// a domed lantern, the low ranges and the high wall. Outlines and eaves are the city's survey, roofs its aerial photos, fronts published photos;
// docs/reference/harlanda.md says what is a guess. Along x runs the cell building, from north to south; +z is the front to the west.
import { paint } from '../../core/landmark-kit.js';
import { FRAME, world } from '../../yards/harlanda-prison-yard.js';
import { edges, rect, at } from './facade.js';

export const PALE = paint('#e9cfae', 'ochre'), SHEET = paint('#484e58', 'copper'), STONE = paint('#b9b1a2', 'granite'), OAK = paint('#5b4433', 'wood');
const TRIM = paint('#efe3cd', 'ochre'), OCHRE = paint('#d6b266', 'ochre'), WHITE = paint('#e9e7df', 0);
const DARK = paint('#363c45', 0), GLASS = paint('#b9c4c8', 0), IRON = paint('#2b2d2f', 0);

/** The middle line of the prison wall, in the pieces between the houses. */
const WALL = [
  [[-51.8, 27.75], [-13.1, 27.65]], [[5, 27.8], [34.4, 27.8]],
  [[55.3, 17.6], [57.2, 17.7], [59.7, 17.3], [63, 16], [67.7, 12.5], [69.7, 9.9], [71.6, 6.4], [72.3, 3.4], [72.6, -0.5], [71.6, -5.5], [70.2, -9], [67.5, -12.5], [63.7, -15.3], [59.3, -17.1], [57.8, -17.3]],
  [[54.8, -22.4], [54.8, -25.9]],
];
const HALF = 0.5, TALL = 4.3; // m: half its thickness; how high it stands over the ground at its ends, off the shadows and a photo
const pieces = WALL.flatMap((line) => line.slice(1).map((b, i) => {
  const a = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, e = 0.12;
  return (w) => [[-e, -w], [l + e, -w], [l + e, w], [-e, w]].map(([u, v]) => [a[0] + ux * u - uz * v, a[1] + uz * u + ux * v]);
}));
const MIDDLE = rect(-10.7, 3.6, -7.6, 7.6), LEAN = rect(20.6, 34.3, 23.2, 27.4), LINK = rect(-5.6, -2.6, 7.5, 16.75), RANGE = rect(-60.7, -53.2, -26.3, 17.7), BAYS = [rect(-14.9, -13, 20.5, 25.6), rect(5, 6.9, 20.5, 25.6)];
const NORTH_WEST = rect(-61.5, -52, 17.7, 28.1), NORTH_EAST = rect(-61.5, -39.2, -35.7, -26.3), SOUTH_WEST = rect(34.3, 55.4, 17.4, 28.4), HUT = rect(54.9, 58, -17.4, -13.3);
const LANDING = rect(-6.1, -1.9, 29.4, 31.5);

export default [{
  name: 'Härlanda prison', at: world([-4, 23]), ...FRAME, door: [-4.2, 31.5], gates: false,
  also: [[-57, 0], [-20, 0], [-4, -23], [0, -47], [44, 23], [54.2, -15.3]].map(world),
  // What the map leaves out, or draws too small.
  solids: [MIDDLE, LEAN, LINK, ...BAYS, LANDING, RANGE, NORTH_WEST, NORTH_EAST, SOUTH_WEST, HUT], fences: pieces.map((ring) => ring(HALF)), build,
}];

const sash = { frame: WHITE, bar: WHITE, fw: 0.1, out: 0.03, depth: 0.16, bars: [1, 2], lit: 0.3 }, cell = { ...sash, bars: [1, 1], lit: 0.12 };
/** Height above the door of a level that the survey gives above the sea. */
const eaves = (level) => level - 31.7;
/** Just under the lowest ground along a ring. */
export const foot = (ring, ground) => Math.min(...ring.map((v) => ground(...v))) - 0.4;

function build(p, f, drop, ground) {
  const shell = (ring, top, hex, plinth = 0) => {
    const y = foot(ring, ground);
    f.walls(ring, y, top, hex);
    if (plinth) stoneFoot(f, ring, ground, plinth);
    f.band(ring, top - 0.32, top, 0.28, TRIM);
    return y;
  };
  const site = { p, f, ground, shell };
  cells(site); entrance(site); yardHouse(site); links(site); ranges(site); culture(site); prisonWall(site);
}

/** Stone round the foot of a house, in steps where the ground falls. */
function stoneFoot(f, ring, ground, high) {
  for (const e of edges(ring)) {
    const n = Math.ceil(e.len / 6), w = e.len / n;
    for (let i = 0; i < n; i++) { const g = [i, i + 1].map((k) => ground(...at(e, k * w, 0.1))); f.block(...at(e, (i + 0.5) * w), ...e.n, w, Math.min(...g) - 0.4, Math.max(...g) + high, 0.08, STONE); }
  }
}

/** A steep foot of sheet with a kerb, and a flatter hipped roof on top. */
export function broken({ p, f }, ring, y0, y1, y2, inset) {
  const lip = p.grow(ring, 0.42), brow = p.grow(ring, -inset), xs = brow.map((v) => v[0]), zs = brow.map((v) => v[1]);
  f.band(ring, y0 - 0.02, y0 + 0.14, 0.42, SHEET);
  f.slope(lip, brow, y0 + 0.13, y1, SHEET);
  f.band(brow, y1 - 0.12, y1 + 0.06, 0.16, DARK);
  f.hip(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), y1 + 0.05, y2, SHEET, { over: 0 });
}

/** Eight-sided lantern: arched openings between corners, a cornice, a dome, a ball and a spike. */
function lantern({ p, f }, x, z, y, r, tall, dome) {
  const ring = Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  f.walls(ring, y, y + tall, SHEET); f.band(ring, y, y + 0.3, 0.15, SHEET); f.band(ring, y + tall - 0.3, y + tall, 0.25, SHEET);
  for (const e of edges(ring)) f.window(...at(e, e.len / 2), ...e.n, y + 0.5, e.len * 0.55, tall - 1.1, { frame: SHEET, bar: DARK, fw: 0.05, out: 0.03, bars: [1, 2], arch: true, lit: 0.6, depth: 0.12 });
  p.lathe([[r * 1.12, 0], [r * 1.08, dome * 0.25], [r * 0.9, dome * 0.55], [r * 0.55, dome * 0.85], [r * 0.18, dome], [0.01, dome * 1.04]], 16, SHEET, x, y + tall, z);
  p.ball(0.2, SHEET, x, y + tall + dome + 0.2, z); p.limb([x, y + tall + dome, z], [x, y + tall + dome + 1.7, z], 0.06, 0.02, IRON, 5);
}

/** Round-topped dormer of sheet with a round window. */
function roundDormer({ f, p }, x, z, nx, nz, y, r = 0.75) {
  const n = 8, P = (a, d) => [x + nz * Math.cos(a) * r + nx * d, y + Math.sin(a) * r, z - nx * Math.cos(a) * r + nz * d];
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, m = (a + b) / 2; f.quad(SHEET, P(a, 0.1), P(b, 0.1), P(b, -2), P(a, -2), [nz * Math.cos(m), Math.sin(m), -nx * Math.cos(m)]); }
  p.disc(r, SHEET, x, y, z, nx, nz, 0.02); p.disc(r * 0.68, WHITE, x, y, z, nx, nz, 0.06); p.disc(r * 0.54, DARK, x, y, z, nx, nz, 0.09);
}

/** A gable end like a slice of a circle, `w` wide and `h` high, that runs `back` metres into the roof. */
export function segment({ f, p }, x, z, nx, nz, y, w, h, back, wall, roof = SHEET) {
  const n = 12, R = (w * w / 4 + h * h) / (2 * h), half = Math.asin(w / 2 / R), arc = (k, r) => { const a = -half + (2 * half * k) / n; return [Math.sin(a) * r, Math.cos(a) * r - R + h]; };
  const P = ([u, v], d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d];
  for (let k = 0; k < n; k++) {
    const a = arc(k, R), b = arc(k + 1, R), A = arc(k, R + 0.3), B = arc(k + 1, R + 0.3), up = [nz * (a[0] + b[0]), 2 * R, -nx * (a[0] + b[0])];
    f.quad(wall, P([a[0], -0.3], 0.02), P([b[0], -0.3], 0.02), P(b, 0.02), P(a, 0.02), [nx, 0, nz]);
    f.quad(TRIM, P(a, 0.3), P(b, 0.3), P(B, 0.3), P(A, 0.3), [nx, 0, nz]); f.quad(TRIM, P(a, 0.02), P(b, 0.02), P(b, 0.3), P(a, 0.3), up.map((v) => -v));
    f.quad(roof, P(A, 0.3), P(B, 0.3), P(B, -back), P(A, -back), up);
  }
}

/** Four floors of cells: two wings with one small window for every cell, and a wider middle under a roof of its own. */
function cells(site) {
  const { p, f, ground, shell } = site, T = eaves(46.2), RIDGE = T + 3.3, rows = [2.1, 5.4, 8.7, 12];
  for (const [x0, x1, n, end] of [[-47.4, -10.7, 16, -1], [3.6, 47.3, 19, 1]]) {
    const ring = rect(x0, x1, -6.35, 6.25), [back, right, front, left] = edges(ring);
    shell(ring, T, PALE, 0.5);
    f.hip(x0, x1, -6.35, 6.25, T, RIDGE, SHEET, { over: 0.4, end: 0, wall: PALE });
    for (const y of rows) {
      f.row(front, n, y - 0.55, 0.85, 1.1, cell);
      f.row(back, n, y - 0.3, 0.7, 0.75, cell);
      f.row(end > 0 ? right : left, 4, y - 0.4, 0.7, 0.85, { ...cell, margin: 3.9 });
    }
    // Daylight along the ridge, and pairs of ventilators with a wide hood.
    const long = x1 - x0;
    p.box(long - 5, 0.3, 0.55, GLASS, (x0 + x1) / 2, RIDGE + 0.12, 0);
    for (let i = 0, k = Math.round(long / 5.6); i < k; i++) for (const s of [-1, 1]) {
      const x = x0 + ((i + 0.5) * long) / k, z = s * 2.7, y = RIDGE - 1.4;
      p.box(0.62, 2.1, 0.62, DARK, x, y + 0.9, z); p.box(1.05, 0.2, 1.05, DARK, x, y + 2.05, z); p.box(0.72, 0.3, 0.72, SHEET, x, y + 2.3, z);
    }
    for (const t of [0.25, 0.75]) { const u = front.len * t; f.drain(front, u, ground(...at(front, u)), T - 0.3, { hex: DARK }); }
  }
  shell(MIDDLE, T, PALE, 0.5); broken(site, MIDDLE, T, T + 2.9, T + 7, 1.7);
  p.limb([-3.5, T + 7, 0], [-3.5, T + 8.4, 0], 0.16, 0.04, SHEET, 6);
  const E = edges(MIDDLE);
  for (const e of [E[0], E[2]]) {
    for (const y of rows.slice(1)) f.row(e, 4, y - 0.75, 1, 1.5, { ...sash, skip: (i) => y < 9 && (i === 1 || i === 2) });
    for (const t of [0.2, 0.8]) { const [x, z] = at(e, e.len * t); roundDormer(site, x, z, ...e.n, T + 1.3); }
  }
}

/** The director's front: five windows wide, a segment on the front and on both ends, a double flight of steps, a clock tower. */
function entrance(site) {
  const { p, f, ground, shell } = site, T = eaves(46.1), body = rect(-13, 5, 16.7, 29.4), M = -4, [back, right, front, left] = edges(body), DOOR = 1.95;
  shell(body, T, PALE); f.band(body, -1.2, 1.3, 0.12, STONE); f.band(body, 5.4, 5.6, 0.06, TRIM);
  broken(site, body, T, T + 4.1, T + 5.7, 2.5);
  const tall = { ...sash, fw: 0.2, bars: [1, 3], frame: TRIM, bar: WHITE };
  for (const [e, n] of [[front, 5], [back, 5]]) {
    f.row(e, n, 2.4, 1.25, 2.4, { ...tall, skip: (i) => i === 2 });
    f.row(e, n, 6.5, 1.25, 2.6, { ...tall, sill: 0.15 }); f.row(e, n, 10.7, 1.25, 2.3, { ...tall, sill: 0.15 });
  }
  for (const [e, s, bay] of [[right, 1, BAYS[1]], [left, -1, BAYS[0]]]) {
    // A shallow bay in the middle of the end, taller than the eaves and closed by a segment.
    const b = edges(bay)[s > 0 ? 1 : 3], top = eaves(47.6);
    f.walls(bay, foot(bay, ground), top, PALE); f.band(bay, -1.2, 1.3, 0.12, STONE);
    segment(site, ...at(b, b.len / 2), ...b.n, top, b.len, 1.3, 4.6, PALE);
    for (const y of [2.4, 6.5, 10.7]) { f.row(b, 2, y, 1, 2.2, tall); for (const t of [0.15, 0.85]) { const [x, z] = at(e, e.len * t); if (y > 5 || z < 26) f.window(x, z, ...e.n, y, 1, 2.2, tall); } } // the prison wall meets the ground floor at the front corners
  }
  // The front's segment with its oval window; the doorway below it, framed in limestone, with a pediment over the window above.
  segment(site, M, 29.4, 0, 1, T + 0.1, 10.4, 3.2, 3.2, PALE);
  p.disc(0.95, TRIM, M, T + 1.55, 29.4, 0, 1, 0.06); p.disc(0.7, DARK, M, T + 1.55, 29.4, 0, 1, 0.1);
  f.window(M, 29.4, 0, 1, DOOR, 1.7, 3, { glass: OAK, door: true, frame: STONE, fw: 0.35, out: 0.2, panes: true });
  for (const s of [-1, 1]) f.block(M + s * 1.5, 29.4, 0, 1, 0.5, DOOR, DOOR + 3.6, 0.35, STONE);
  f.block(M, 29.4, 0, 1, 4, DOOR + 3.55, DOOR + 4.05, 0.6, STONE); f.pediment(M, 29.42, 0, 1, 2.6, 9.6, 0.9, 0, PALE, STONE, STONE, 0.3);
  p.prism(LANDING, ground(M, 30.5) - 0.5, DOOR, STONE, STONE);
  for (const s of [-1, 1]) p.steps(M + s * 2.1, 30.5, s, 0, 1.9, DOOR, 0.31);
  for (let x = -2.1; x <= 2.11; x += 0.35) p.limb([M + x, DOOR, 31.4], [M + x, DOOR + 0.95, 31.4], 0.018, 0.018, IRON, 4);
  p.limb([M - 2.1, DOOR + 0.97, 31.4], [M + 2.1, DOOR + 0.97, 31.4], 0.04, 0.04, IRON, 5);
  // Clock tower on the ridge, a chimney with a round hood to each side of it.
  const Y = T + 4.6, stage = rect(M - 1.5, M + 1.5, 21.5, 24.5);
  f.walls(stage, Y, Y + 5.6, SHEET); f.band(stage, Y + 1.1, Y + 1.35, 0.14, SHEET); f.band(stage, Y + 5.3, Y + 5.65, 0.3, SHEET);
  for (const e of edges(stage)) f.clock(...at(e, 1.5, 0.02), ...e.n, Y + 3.4, 0.85);
  f.slope(p.grow(stage, 0.3), rect(M - 1, M + 1, 22, 24), Y + 5.65, Y + 6.5, SHEET);
  lantern(site, M, 23, Y + 6.4, 0.95, 2.2, 1);
  for (const s of [-1, 1]) { const x = M + s * 4.6; p.box(1.3, 3.4, 0.9, PALE, x, T + 6.4, 23); f.barrel(x - 0.75, x + 0.75, 22.45, 23.55, T + 8.1, 0.6, DARK, 'z', { n: 6 }); }
}

/** East of the cells, joined to them by a low link: round dormers in a steep foot of sheet, and the lantern that shows from afar. */
function yardHouse(site) {
  const { p, f, shell } = site, T = eaves(42.8), ring = rect(-12.3, 4.4, -30, -17.1), M = -3.95, Z = -23.5;
  shell(ring, T, PALE, 0.6); broken(site, ring, T, T + 3.9, T + 7.6, 1.8);
  edges(ring).forEach((e, i) => {
    const n = i % 2 ? 4 : 5;
    for (const y of [0.9, 4.3, 7.7]) f.row(e, n, y, 1.1, 2, { ...sash, fw: 0.16, skip: (k) => i === 2 && y < 6 && k < 3 });
    for (const t of i % 2 ? [0.3, 0.7] : [0.18, 0.5, 0.82]) { const [x, z] = at(e, e.len * t, -0.15); roundDormer(site, x, z, ...e.n, T + 1.9, 0.85); }
  });
  p.box(3.2, 2.4, 3.2, SHEET, M, T + 7.4, Z); lantern(site, M, Z, T + 8.5, 1.35, 2.9, 1.7);
}

function links(site) {
  const { p, f, shell } = site;
  for (const [ring, level, ys] of [[LINK, 41.9, [1, 4.2, 7.4]], [rect(-5.6, 2.4, -17.15, -7.55), 38, [0.9, 3.7]]]) {
    const T = eaves(level), [, right, , left] = edges(ring), [[x0, z0], [x1], [, z1]] = ring;
    shell(ring, T, PALE); f.hip(x0, x1, z0, z1, T, T + 1.1, SHEET, { over: 0.25, end: 0, wall: PALE });
    for (const e of [right, left]) for (const y of ys) f.row(e, 4, y, 0.9, 1.4, cell);
  }
  p.box(4.6, 0.16, 2.4, SHEET, -0.6, 2.3, 12); for (const z of [11, 13]) p.limb([1.5, -1.5, z], [1.5, 2.3, z], 0.05, 0.05, IRON, 5); // the porch in the corner
}

/** One floor along the northern wall between two corner houses; the gatekeeper's house in the south-west, with a shed along the wall; the hut by the gate. */
function ranges(site) {
  const { p, f, ground, shell } = site, low = { ...sash, fw: 0.12 };
  const house = (ring, level, rise, n) => {
    const T = eaves(level), xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]);
    const y = shell(ring, T, PALE, 0.3) + 0.4;
    f.hip(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), T, T + rise, SHEET, { over: 0.4 });
    edges(ring).forEach((e, i) => { if (n[i]) f.row(e, n[i], Math.max(T - 2.7, y + 0.9), 1, 1.5, low); });
  };
  house(NORTH_WEST, 37.9, 3.4, [0, 2, 3, 0]);
  house(NORTH_EAST, 37.6, 3.2, [6, 2, 6, 0]);
  house(SOUTH_WEST, 35.6, 3.6, [6, 3, 0, 0]);
  house(HUT, 34.2, 0.9, [0, 0, 1, 1]);
  const T = eaves(37.1), east = edges(RANGE)[1];
  shell(RANGE, T, PALE, 0.3); f.hip(-60.7, -53.2, -26.3, 17.7, T, T + 1.7, SHEET, { over: 0.3, end: 0, wall: PALE });
  f.row(east, 13, T - 2.6, 1, 1.4, { ...low, skip: (i) => i % 4 === 2 });
  for (const i of [2, 6, 10]) { const [x, z] = at(east, ((i + 0.5) * east.len) / 13); f.window(x, z, 1, 0, ground(x + 0.5, z) + 0.05, 1.3, 2.3, { glass: OAK, frame: WHITE, fw: 0.12, door: true }); }
  const y = ground(27, 25); // the shed of boards against the wall, under a flat lid
  f.walls(LEAN, y - 0.5, y + 2.5, OAK); p.prism(p.grow(LEAN, 0.2), y + 2.5, y + 2.7, SHEET, SHEET);
}

/** The workshops, where the culture house is: one tall floor in ochre, a row of roof lights beside the ridge, a lower aisle to the east. */
function culture(site) {
  const { p, f, ground, shell } = site, T = eaves(36.1), RISE = 3.7, ring = rect(-48.7, 35.6, -54, -40.4), aisle = rect(-24.4, 16.5, -58, -54), [, , west] = edges(ring), [ee, , , nn] = edges(aisle);
  shell(ring, T, OCHRE, 0.35); f.hip(-48.7, 35.6, -54, -40.4, T, T + RISE, SHEET, { over: 0.4 });
  const top = eaves(34.2), M = -54;
  f.walls(aisle, foot(aisle, ground), top, OCHRE); f.quad(SHEET, [-24.8, top - 0.05, -58.4], [16.9, top - 0.05, -58.4], [16.9, T - 0.1, M], [-24.8, T - 0.1, M], [0, 1, 0]);
  for (const x of [-24.4, 16.5]) f.tri(OCHRE, [x, top - 0.05, -58], [x, top - 0.05, M], [x, T - 0.2, M], [Math.sign(x), 0, 0]);
  const wide = { ...sash, bars: [2, 1], fw: 0.12, lit: 0.45 };
  f.row(west, 18, T - 2.4, 1.7, 1.5, { ...wide, skip: (i) => i % 6 === 2 });
  for (const i of [2, 8, 14]) { const [x, z] = at(west, ((i + 0.5) * west.len) / 18); f.window(x, z, 0, 1, ground(x, z + 0.5) + 0.05, 1.9, 2.5, { glass: OAK, frame: WHITE, fw: 0.14, door: true, panes: true }); }
  f.row(ee, 12, top - 1.8, 2, 1, wide); f.row(nn, 1, top - 1.8, 1, 1, wide);
  for (let i = 0; i < 13; i++) { // roof lights
    const x = -39 + i * 5.55, z = -46.1, y = T + (RISE * (1 - Math.abs(z + 47.2) / 7.2));
    p.box(1.2, 0.35, 1.2, DARK, x, y, z); p.box(1, 0.06, 1, GLASS, x, y + 0.2, z);
  }
}

/** High and plastered, with a cap of sheet; its top runs straight from end to end, where the ground falls too. */
function prisonWall({ f, ground }) {
  for (const ring of pieces) {
    const body = ring(HALF), cap = ring(HALF + 0.1), y = foot(body, ground), [a, b] = [[0, 3], [1, 2]].map((end) => end.reduce((sum, i) => sum + ground(...body[i]) / 2, TALL)), top = [a, b, b, a];
    body.forEach(([x, z], i) => {
      const j = (i + 1) % 4, [X, Z] = body[j], [u, v] = cap[i], [U, V] = cap[j], out = [Z - z, 0, x - X];
      f.quad(PALE, [x, y, z], [X, y, Z], [X, top[j], Z], [x, top[i], z], out);
      f.quad(SHEET, [u, top[i] - 0.06, v], [U, top[j] - 0.06, V], [U, top[j] + 0.1, V], [u, top[i] + 0.1, v], out);
    });
    f.quad(SHEET, ...cap.map(([x, z], i) => [x, top[i] + 0.1, z]), [0, 1, 0]);
  }
}
