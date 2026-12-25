// Lilla Änggården, the white farmhouse below the wood at the southern end of the Botanical Garden: begun in the 1780s, done up in 1944, a museum since 1963. Three parts round a yard of gravel, two floors
// of boards and battens under old tiles, doors of grey-green boards that slope down from the middle, a porch under red sheet with the farm's bell beside it.
// The edges of the roofs are the city's survey (Baskarta), 1.75 degrees off north; ridges, the gable to the north, dormers, chimneys and colours are read off its aerial photos of 2021 to 2025, the yard front off
// photos of the museum. The heights come from a person in one of those, against whom the door is 2.1 m and the eaves are 5.7 m; the survey has 4 to 6 m.
// Guesses: every window that is not on the yard front, how steep the roofs are, the stone foot in the west, and what stands under the red roof in the north. docs/reference/anggarden.md
import { paint } from '../../core/landmark-kit.js';
import { board, DOWN, field, ledge, UP } from './boards.js';
import { at, edges, rect, ROOM } from './facade.js';

const WHITE = paint('#e9e8e3', 0), BATTEN = paint('#f1f0ec', 0), TRIM = paint('#f3f2ee', 0), GREEN = paint('#6a7f73', 0), GROOVE = paint('#46574e', 0), STONE = paint('#8f8a80', 'rubble'), STEP = paint('#a29d92', 'step');
const MOSSY = paint('#9a7355', 'tile'), RED_TILE = paint('#b9694a', 'tile'), BROWN_TILE = paint('#b07a50', 'tile'), SHEET = paint('#93352e', 'roofing'), GUTTER = paint('#3b2f2a', 0), BRICK = paint('#9a5a45', 'brick');
const LEAD = paint('#5f716f', 0), BELL = paint('#2e2b28', 'bronze'), LAMP = paint('#33383a', 0), BENCH = paint('#2f5a45', 'wood'), PIPE = paint('#b9b4a8', 0);

// x along the yard front to the east, z out of it to the south. y = 0 is the gravel before the porch.
const NORTH = -10.35, FRONT = -1.45, WEST = rect(-13.65, -6.2, NORTH, 12.25), MIDDLE = rect(-6.2, -2.3, NORTH, 0.1), EAST = rect(-2.3, 13.35, NORTH, FRONT), BACK = rect(3.4, 9.4, -14.05, NORTH);
const EAVE = 5.7, LOW = 4.5, BACK_EAVE = 3.7, FOOT = 0.35;
const PORCH = rect(6.45, 8.75, FRONT, 0.1), SIDE_PORCH = rect(-6.2, -4.75, 3.7, 5.4), SEAT = rect(-1.4, 0.7, -1.3, -0.8);
/** A roof with two slopes: along which way its ridge runs, from where to where, the ridge itself (across, height), and its edges to both sides (across, height). */
const ROOFS = {
  west: { along: 'z', from: -10.6, to: 12.5, ridge: [-9.95, 8.65], sides: [[-14, EAVE], [-5.88, EAVE]], tile: BROWN_TILE, ends: [true, true] },
  middle: { along: 'x', from: -9.9, to: -2.2, ridge: [-5.9, 8.6], sides: [[-10.68, 5.5], [0.43, LOW]], tile: RED_TILE, ends: [false, false] },
  east: { along: 'x', from: -2.3, to: 13.6, ridge: [-5.9, 8.8], sides: [[-10.68, EAVE], [-1.12, EAVE]], tile: MOSSY, ends: [true, true] },
  north: { along: 'z', from: -10.68, to: -6, ridge: [6.4, 8.6], sides: [[3.05, EAVE], [9.75, EAVE]], tile: BROWN_TILE, ends: [true, false] },
};
const TALL = { bars: [1, 2], sill: 0.09, hood: 0.09 }, SHORT = { bars: [1, 1], sill: 0.09, hood: 0.09 }, WIN = { frame: TRIM, fw: 0.09, out: 0.05, depth: 0.1, thick: 0.02, lit: 0.3 };

export default [{ name: 'Lilla Änggården', at: [-1182, 3345], origin: [-1172, 3345], heading: 1.75, door: [7.6, 1], open: true, tall: EAVE, unplanted: true,
  solids: [WEST, MIDDLE, EAST, BACK, PORCH, SIDE_PORCH], fences: [SEAT], build }];

function build(p, f, drop) {
  for (const [ring, top] of [[WEST, EAVE], [MIDDLE, LOW], [EAST, EAVE], [BACK, BACK_EAVE]]) { f.walls(ring, -drop, FOOT, STONE); f.walls(ring, FOOT, top, WHITE); }
  f.quad(WHITE, [-6.2, LOW, NORTH], [-2.3, LOW, NORTH], [-2.3, 5.45, NORTH], [-6.2, 5.45, NORTH], [0, 0, -1]); // the middle roof ends higher on this side
  const slope = under(ROOFS.middle);
  f.quad(WHITE, [-2.3, LOW, FRONT], [-2.3, LOW, 0.1], [-2.3, slope(0.1), 0.1], [-2.3, slope(FRONT), FRONT], [1, 0, 0]); // and stands out into the yard past the eastern front
  for (const roof of Object.values(ROOFS)) tiled(p, f, roof);
  windows(f); battens(f);
  backRoof(f);
  yardDoor(f); porch(p, f, drop); sidePorch(p, f, drop); bell(p, f); bench(p);
  for (const z of [-8.6, -6.2]) f.dormer(-12.3, z, -1, 0, 6.75, 1.15, 1, 1.3, SHEET, SHEET, { rise: 0, trim: 0.35, sill: 0.15, bars: [1, 0], frame: TRIM });
  for (const [x, w] of [[3.5, 0.55], [6.1, 0.55], [9.5, 1.1]]) f.chimney(x, -6.3, 8, 9.75, w, 0.6, BRICK);
  p.box(0.5, 0.9, 0.5, PIPE, -6.4, 7, -8.3);
  const front = edges(EAST)[2], yard = edges(WEST)[1];
  for (const [e, t] of [[front, 0.25], [front, front.len - 8.55], [front, front.len - 0.3], [yard, yard.len - 0.3]]) f.drain(e, t, 0, EAVE - 0.15, { out: 0.06, hex: GUTTER });
}

/** Both slopes, the boards under them, white boards along the ends that stand free, gutters, and the wall in such an end. */
function tiled(p, f, { along, from, to, ridge: [m, top], sides, tile, ends }) {
  const P = (u, v, y) => (along === 'x' ? [u, y, v] : [v, y, u]), out = (s) => (along === 'x' ? [s, 0, 0] : [0, 0, s]), T = 0.14;
  for (const [v, y] of sides) {
    f.quad(tile, P(from, v, y), P(to, v, y), P(to, m, top), P(from, m, top), UP);
    f.quad(TRIM, P(from, v, y - T), P(to, v, y - T), P(to, m, top - T), P(from, m, top - T), DOWN);
    f.quad(TRIM, P(from, v, y - T), P(to, v, y - T), P(to, v, y), P(from, v, y), P(0, Math.sign(v - m), 0));
    const w = v + Math.sign(v - m) * 0.06;
    p.limb(P(from, w, y - 0.05), P(to, w, y - 0.05), 0.06, 0.06, GUTTER, 5);
    ends.forEach((free, i) => {
      if (!free) return;
      const s = i ? 1 : -1, u = i ? to : from, d = u + s * 0.05, c = u - s * 0.16, H = 0.07;
      f.quad(TRIM, P(d, v, y - 0.24), P(d, m, top - 0.24), P(d, m, top + H), P(d, v, y + H), out(s)); // board
      f.quad(TRIM, P(c, v, y + H), P(d, v, y + H), P(d, m, top + H), P(c, m, top + H), UP); // and the one that covers the edge of the tiles
      f.quad(TRIM, P(c, v, y), P(c, v, y + H), P(c, m, top + H), P(c, m, top), out(-s));
    });
  }
  p.limb(P(from + 0.1, m, top + 0.02), P(to - 0.1, m, top + 0.02), 0.11, 0.11, tile, 6);
}

/** Height of a wall's top at `v` across the roof over it, a hand under the tiles. */
const under = ({ ridge: [m, top], sides }) => (v) => { const [e, y] = sides[v < m ? 0 : 1]; return y + ((top - y) * (v - e)) / (m - e) - 0.12; };
const GABLES = [ // the walls that go on up into a roof: x, z of one lower corner, of the other, outwards, the roof
  [[-13.65, 12.25], [-6.2, 12.25], [0, 1], ROOFS.west], [[-13.65, NORTH], [-6.2, NORTH], [0, -1], ROOFS.west], [[13.35, NORTH], [13.35, FRONT], [1, 0], ROOFS.east], [[-2.3, NORTH], [-2.3, FRONT], [-1, 0], ROOFS.east],
  [[3.4, NORTH], [9.4, NORTH], [0, -1], ROOFS.north],
].map(([a, b, n, roof]) => ({ a, b, n, len: Math.hypot(b[0] - a[0], b[1] - a[1]), k: n[0] ? 1 : 0, top: under(roof), ridge: roof.ridge[0] }));

function windows(f) {
  const low = (x, z, nx, nz, o) => f.window(x, z, nx, nz, 0.62, 1, 1.7, { ...WIN, ...TALL, ...o }), high = (x, z, nx, nz, o) => f.window(x, z, nx, nz, 3.5, 1, 1.3, { ...WIN, ...SHORT, ...o });
  // The yard front as in the photos: a wide blank between the bell and the porch, and one before the corner.
  for (const x of [-0.4, 4.5, 9.95]) low(x, FRONT, 0, 1);
  for (const x of [-0.4, 1.6, 4.5, 9.95]) high(x, FRONT, 0, 1);
  low(-4.2, 0.1, 0, 1); f.window(-4.2, 0.1, 0, 1, 3, 1, 1.1, { ...WIN, ...SHORT, hood: 0 });
  for (const z of [1.9, 7.4, 10.4]) low(-6.2, z, 1, 0);
  for (const z of [1.9, 4.55, 7.4, 10.4]) high(-6.2, z, 1, 0);
  for (const x of [-12, -9.93, -7.85]) { low(x, 12.25, 0, 1); high(x, 12.25, 0, 1); }
  for (const z of [-8.6, -5.4, -2.2, 1, 4.2]) low(-13.65, z, -1, 0);
  for (const z of [-8.6, -5.4, -2.2, 1, 4.2, 7.4, 10.4]) high(-13.65, z, -1, 0);
  for (const x of [-12, -7.85, -4.2, -0.4, 1.7, 11.4]) { low(x, NORTH, 0, -1); high(x, NORTH, 0, -1); }
  for (const z of [-8, -3.8]) { low(13.35, z, 1, 0); high(13.35, z, 1, 0); }
  for (const x of [5, 7.8]) low(x, -14.05, 0, -1);
  // High in the gables.
  for (const [x, z, nx, nz, y] of [[-9.95, 12.25, 0, 1, 6.2], [-9.95, NORTH, 0, -1, 6.2], [13.35, -5.9, 1, 0, 6.3], [6.4, NORTH, 0, -1, 6.1]]) f.window(x, z, nx, nz, y, 0.9, 1.15, { ...WIN, ...SHORT, hood: 0 });
}

/** The gables' upper walls, and battens over the joints of all boards, a little less than a foot apart, with room for the windows. */
function battens(f) {
  const batten = (e, t, y0, y1) => {
    const [a, b] = [at(e, t - 0.03, 0.025), at(e, t + 0.03, 0.025)], [c, d] = [at(e, t - 0.03), at(e, t + 0.03)], n = [e.n[0], 0, e.n[1]], u = [(e.b[0] - e.a[0]) / e.len, 0, (e.b[1] - e.a[1]) / e.len];
    const strip = ([x0, z0], [x1, z1], dir) => f.quad(BATTEN, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], dir);
    strip(a, b, n); strip(c, a, u.map((v) => -v)); strip(b, d, u);
  };
  const run = (e, y0, top) => {
    const holes = f.holes(e), n = Math.round(e.len / 0.28);
    for (let i = 1; i < n; i++) {
      const t = (e.len * i) / n;
      let parts = [[y0, top(t)]];
      for (const [m, w, y, h] of holes) if (Math.abs(t - m) < w / 2 + 0.1) parts = parts.flatMap(([a, b]) => [[a, Math.min(b, y - 0.16)], [Math.max(a, y + h + 0.24), b]]);
      for (const [a, b] of parts) if (b - a > 0.05) batten(e, t, a, b);
    }
  };
  for (const g of GABLES) {
    const n = [g.n[0], 0, g.n[1]], V = (p) => p[g.k], ridge = g.k ? [g.a[0], g.ridge] : [g.ridge, g.a[1]], up = (p) => [p[0], g.top(V(p)), p[1]], foot = (p) => [p[0], EAVE, p[1]];
    f.quad(WHITE, foot(g.a), foot(ridge), up(ridge), up(g.a), n); f.quad(WHITE, foot(ridge), foot(g.b), up(g.b), up(ridge), n);
    if (g.n[0] < 0) continue; // the seam between the two roofs, too narrow to see boards on
    run(g, g === GABLES[4] ? EAVE : FOOT, (t) => g.top(V(at(g, t))));
  }
  const flat = (e, top) => run(e, FOOT, () => top - 0.12), side = (x0, x1, z, n, top) => flat({ a: [x0, z], b: [x1, z], len: x1 - x0, n: [0, n] }, top);
  flat(edges(WEST)[3], EAVE); flat({ a: [-6.2, 0.1], b: [-6.2, 12.25], len: 12.15, n: [1, 0] }, EAVE);
  run({ a: [-2.3, FRONT], b: [-2.3, 0.1], len: 0.1 - FRONT, n: [1, 0] }, FOOT, (t) => under(ROOFS.middle)(FRONT + t));
  side(-6.2, -2.3, 0.1, 1, LOW); side(-2.3, 13.35, FRONT, 1, EAVE); side(-6.2, 3.4, NORTH, -1, EAVE - 0.1); side(9.4, 13.35, NORTH, -1, EAVE);
  side(3.4, 9.4, -14.05, -1, BACK_EAVE); for (const i of [1, 3]) flat(edges(BACK)[i], BACK_EAVE);
  for (const [x, z, sx, sz, top] of [[-13.65, 12.25, -1, 1, EAVE], [-6.2, 12.25, 1, 1, EAVE], [-13.65, NORTH, -1, -1, EAVE], [13.35, FRONT, 1, 1, EAVE], [13.35, NORTH, 1, -1, EAVE], [-2.3, 0.1, 1, 1, LOW], [3.4, -14.05, -1, -1, BACK_EAVE], [9.4, -14.05, 1, -1, BACK_EAVE]]) {
    f.block(x - sx * 0.08, z, 0, sz, 0.16, FOOT, top - 0.12, 0.035, TRIM); f.block(x, z - sz * 0.08, sx, 0, 0.16, FOOT, top - 0.12, 0.035, TRIM); // boards on the corners
  }
}

/** Red sheet over the low part in the north, falling away from the house. */
function backRoof(f) {
  const [x0, x1, z0, z1, y0, y1] = [3.1, 9.7, -14.35, NORTH, BACK_EAVE, BACK_EAVE + 1];
  f.quad(SHEET, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], UP); f.quad(TRIM, [x0, y0 - 0.14, z0], [x1, y0 - 0.14, z0], [x1, y1 - 0.14, z1], [x0, y1 - 0.14, z1], DOWN);
  f.quad(TRIM, [x0, y0 - 0.2, z0], [x1, y0 - 0.2, z0], [x1, y0, z0], [x0, y0, z0], [0, 0, -1]);
  for (const [x, w, n] of [[x0, 3.4, -1], [x1, 9.4, 1]]) {
    f.quad(TRIM, [x, y0 - 0.2, z0], [x, y1 - 0.2, z1], [x, y1, z1], [x, y0, z0], [n, 0, 0]);
    f.tri(WHITE, [w, BACK_EAVE - 0.01, -14.05], [w, BACK_EAVE - 0.01, z1], [w, y1 - 0.05, z1], [n, 0, 0]);
  }
}

/** A line between two points on a board, `w` wide. */
function line(f, P, hex, [t0, y0], [t1, y1], d, w = 0.012) {
  const l = Math.hypot(t1 - t0, y1 - y0), a = (-(y1 - y0) / l) * w, b = ((t1 - t0) / l) * w;
  f.quad(hex, P(t0 - a, y0 - b, d), P(t1 - a, y1 - b, d), P(t1 + a, y1 + b, d), P(t0 + a, y0 + b, d), P.n);
}
/** White boards round a door from -w to w, `h` high, and a step before it. */
function doorway(f, P, w, h) {
  field(f, P, GREEN, -w, w, 0.12, h, 0.03);
  for (const t of [-w - 0.13, w]) ledge(f, P, TRIM, t, t + 0.13, 0.05, h, 0.07);
  ledge(f, P, TRIM, -w - 0.13, w + 0.13, h, h + 0.15, 0.07); ledge(f, P, TRIM, -w - 0.22, w + 0.22, h + 0.15, h + 0.22, 0.16);
  ledge(f, P, STEP, -w - 0.2, w + 0.2, -0.3, 0.12, 0.45);
}

/** The joints of boards that slope down from the middle of a door to both sides, with room for a window that stands on its corner: [height of its middle, half its height]. */
function slanting(f, P, w, h, d, [cy, q] = [0, 0]) {
  for (let y = 0.2; y < h + w; y += 0.12) for (const s of [-1, 1]) {
    const beside = Math.abs(y - cy) < q ? (q + y - cy) / 2 : 0, t0 = Math.max(beside, y - h), t1 = Math.min(w, y - 0.12);
    if (t1 > t0) line(f, P, GROOVE, [s * t0, y - t0], [s * t1, y - t1], d);
  }
}

/** The double door in the yard front: two leaves of boards that slope down from the middle, under a cornice with a strip of red sheet. */
function yardDoor(f) {
  const P = board([2.5, FRONT], [1, 0], [0, 1]), w = 0.62, h = 2.25, D = 0.036;
  doorway(f, P, w, h);
  ledge(f, P, TRIM, -w - 0.26, w + 0.26, h + 0.22, h + 0.32, 0.22); ledge(f, P, SHEET, -w - 0.28, w + 0.28, h + 0.32, h + 0.345, 0.24);
  slanting(f, P, w, h, D);
  line(f, P, GROOVE, [0, 0.12], [0, h], D + 0.004, 0.016); ledge(f, P, BELL, 0.05, 0.09, 1.02, 1.2, 0.08);
}

/** The porch: a small gable under red sheet, its door of boards round a window that stands on its corner. */
function porch(p, f, drop) {
  const [x0, x1, z] = [6.45, 8.75, 0.1], m = 7.6, eave = 2.65, top = 3.4, o = 0.25, P = board([m, z], [1, 0], [0, 1]), w = 0.56, h = 2.25, D = 0.036;
  f.walls(PORCH, -drop, 0.2, STONE); f.walls(PORCH, 0.2, eave, WHITE);
  f.tri(WHITE, [x0, eave, z], [x1, eave, z], [m, top - 0.06, z], [0, 0, 1]);
  sheetGable(f, (u, v, y) => [m + u, y, v], x1 - m + o, FRONT, z + o, eave - 0.12, top, [0, 0, 1], (s) => [s, 0, 0]);
  const [, east, front, west] = edges(PORCH);
  for (const e of [front, east, west]) for (let t = 0.2; t < e.len; t += 0.27) if (e !== front || Math.abs(t - e.len / 2) > w + 0.18) f.block(...at(e, t), ...e.n, 0.06, 0.2, eave - 0.14, 0.022, BATTEN);
  doorway(f, P, w, h);
  const cy = 1.62, q = 0.24;
  slanting(f, P, w, h, D, [cy, q]);
  const corner = (r, d) => [P(0, cy - r, d), P(r, cy, d), P(0, cy + r, d), P(-r, cy, d)];
  f.quad(TRIM, ...corner(q + 0.03, D + 0.004), P.n); f.quad(ROOM, ...corner(q - 0.02, D + 0.008), P.n); ledge(f, P, BELL, 0.42, 0.46, 1.02, 1.2, 0.08);
  p.limb([m, 2.95, z], [m, 3.02, z + 0.35], 0.02, 0.02, LAMP, 5); p.cyl(0.05, 0.17, 0.12, 10, LAMP, m, 2.94, z + 0.4); // its lamp, a shade on an arm
}

/** Two slopes of red sheet over a porch: P(across, out of the house, height), half as wide as `c`, from `v0` to `v1`. */
function sheetGable(f, P, c, v0, v1, low, top, out, side) {
  for (const s of [-1, 1]) {
    f.quad(SHEET, P(s * c, v0, low), P(s * c, v1, low), P(0, v1, top), P(0, v0, top), UP); f.quad(TRIM, P(s * c, v0, low - 0.08), P(s * c, v1, low - 0.08), P(0, v1, top - 0.08), P(0, v0, top - 0.08), DOWN);
    f.quad(TRIM, P(s * c, v1, low - 0.16), P(0, v1, top - 0.16), P(0, v1, top - 0.02), P(s * c, v1, low - 0.02), out);
    f.quad(SHEET, P(s * c, v0, low - 0.08), P(s * c, v1, low - 0.08), P(s * c, v1, low), P(s * c, v0, low), side(s));
  }
}

/** The way into the western wing, from the yard: seen only from the air. */
function sidePorch(p, f, drop) {
  const z = 4.55, x = -4.75, P = board([x, z], [0, -1], [1, 0]);
  f.walls(SIDE_PORCH, -drop, 0.2, STONE); f.walls(SIDE_PORCH, 0.2, 2.5, WHITE); f.tri(WHITE, [x, 2.5, 3.7], [x, 2.5, 5.4], [x, 3.05, z], [1, 0, 0]);
  sheetGable(f, (u, v, y) => [v, y, z + u], 1.1, -6.2, x + 0.22, 2.4, 3.1, [1, 0, 0], (s) => [0, 0, s]);
  doorway(f, P, 0.48, 2.1);
  for (let t = -0.36; t < 0.4; t += 0.12) line(f, P, GROOVE, [t, 0.12], [t, 2.1], 0.036);
}

/** The farm's bell on the wall, under a small roof of its own on two brackets. */
function bell(p, f) {
  const x = 4.5, y = 3.0, P = board([x, FRONT], [1, 0], [0, 1]);
  f.quad(LEAD, P(-0.45, y + 0.22, 0), P(0.45, y + 0.22, 0), P(0.45, y, 0.55), P(-0.45, y, 0.55), UP); f.quad(TRIM, P(-0.45, y + 0.16, 0), P(0.45, y + 0.16, 0), P(0.45, y - 0.05, 0.55), P(-0.45, y - 0.05, 0.55), DOWN);
  f.quad(LEAD, P(-0.45, y - 0.05, 0.55), P(0.45, y - 0.05, 0.55), P(0.45, y, 0.55), P(-0.45, y, 0.55), P.n);
  for (const s of [-0.36, 0.36]) p.limb(P(s, y - 0.32, 0.02), P(s, y - 0.02, 0.42), 0.025, 0.025, TRIM, 4);
  p.lathe([[0.17, 0], [0.12, 0.1], [0.1, 0.22], [0.02, 0.28]], 10, BELL, x, y - 0.3, FRONT + 0.3);
}

/** A garden seat against the wall. */
function bench(p) {
  const [[x0, z0], , [x1, z1]] = SEAT, m = (x0 + x1) / 2, w = x1 - x0;
  p.box(w, 0.05, z1 - z0, BENCH, m, 0.45, (z0 + z1) / 2);
  for (const y of [0.62, 0.78, 0.94]) p.box(w, 0.1, 0.03, BENCH, m, y, z0 + 0.03);
  for (const x of [x0 + 0.05, x1 - 0.05]) { p.box(0.06, 1, 0.06, BENCH, x, 0.5, z0 + 0.03); p.box(0.06, 0.65, 0.06, BENCH, x, 0.32, z1 - 0.04); p.box(0.06, 0.05, z1 - z0, BENCH, x, 0.66, (z0 + z1) / 2); }
}
