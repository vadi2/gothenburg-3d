// Three landmarks modelled after photos and drawings: Härlanda kyrka with its bell tower and parish house (1958, Peter
// Celsing), the white wooden Brämaregårdens kyrka (1925, Sigfrid Ericson) and the glass bus terminal at the central station
// (1996, Niels Torp). Härlanda kyrka's heights, roof steps and openings are measured off the published plan and sections;
// the others follow photos. Guessed, as pictures show only their roofs, from the air: the parish houses, the tower's sides and back; the wooden
// church's south side and wing, and how the terminal meets its neighbours.
import { C, paint } from '../../core/landmark-kit.js';
import { LIT, LIT_HALL, UNLIT, edges, lid, rect, wall } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const CLINKER = paint('#77625a', 'brick'), COPPER = paint('#7d9a8c', 'copper'), GREY_TILE = paint('#69635c', 'tile'), ROSE_TILE = paint('#86675f', 'tile'), PATINA = paint('#93b8aa', 'copper'), LATTICE = paint('#2d3733', 0), OAK = paint('#7a5636', 'wood'), CONCRETE = paint('#a19c92', 'concrete'), GILT = paint('#c9a24a', 'gold'), BELL = paint('#5b6d62', 'bronze'), VOID = paint('#17191a', 0), FELT = paint('#5e5c58', 'roofing');
const BOARDS = paint('#e4e3da', 0), BATTEN = paint('#dbdad1', 0), WHITE = paint('#f1efe7', 0), RED_TILE = paint('#9c5a43', 'tile'), LOUVRE = paint('#c3c3bb', 0), IRON = paint('#232627', 0), PLINTH = paint('#8c8880', 'granite');
const STEEL = paint('#6d7577', 0), STEEL_DARK = paint('#434a4c', 0), SHELL = paint('#b4aea4', 0), SHELL_UNDER = paint('#c9b89c', 0), SOCLE = paint('#87827a', 'granite'), RED_BRICK = paint('#8b5a4c', 'brick'), BRICK_RIB = paint('#7a4c40', 'brick'), TIMBER = paint('#75593f', 'wood'), AMBER = paint('#b98a45', 'paneLit'), PANEL = paint('#2a2f33', 0), DIGIT = paint('#e6e4da', 0);

const H = { x: 3381, z: -1353, h: -59.8 }, T = { x: 333, z: -313, h: 107.6 };
/** World point of a local one, so that the tower and the parish house can be placed in the church's own frame. */
const world = (o, x, z) => { const a = (o.h * Math.PI) / 180; return [o.x + x * Math.cos(a) + z * Math.sin(a), o.z - x * Math.sin(a) + z * Math.cos(a)]; };
const HALL = rect(-44.4, 91.1, -11.2, 8.5), KIOSKS = [[44.9, 48.8], [38.2, 42.1], [31.6, 35.3], [24.8, 28.6], [-2, 1.9], [-8.7, -4.8], [-15.4, -11.5], [-22.2, -18.3], [-28.9, -25]];
const CANOPY = [[-24, -11.4], [-25.4, -13.6], [-25.4, -15.7], [-28, -15.8], [-28, -20.3], [-30.8, -20.2], [-30.8, -25.1], [-32.8, -25.1], [-32.9, -45.3], [-36.3, -45.3], [-36.4, -25.3], [-37.8, -25.3], [-37.8, -11.4]];
const POSTS = [[-34.6, -44], [-34.6, -38.5], [-34.6, -33], [-34.6, -27.5], [-35.8, -21], [-30, -19], [-35.8, -15.5], [-27.5, -14.4]];

export default [
  { name: 'Härlanda kyrka', at: world(H, 6, 2), origin: [H.x, H.z], heading: H.h, door: [4.6, 19], hall: true, build: harlanda },
  { name: 'Härlanda kyrka, bell tower', at: world(H, 1.8, 86.4), origin: world(H, 1.8, 86.4), heading: H.h + 12.1, door: [0, 5], hall: true, build: belfry },
  { name: 'Härlanda kyrka, parish house', at: world(H, 22.5, 58.2), origin: world(H, 22.5, 58.2), heading: H.h - 84.8, door: [0, 6], build: parishHouse },
  { name: 'Brämaregårdens kyrka', at: [-1335, -1276], origin: [-1329, -1269], heading: -2.1, door: [5.7, -14.4], hall: true, build: woodenChurch },
  { name: 'Bus terminal', at: world(T, 10, 0), origin: [T.x, T.z], heading: T.h, door: [10, -13], hall: true, open: true, build: terminal,
    solids: [HALL, ...[...KIOSKS, [-43.3, -39.4]].map(([a, b], i) => rect(a, b, 8, i === 9 ? 9.7 : 11.2)), ...POSTS.map(([x, z]) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15))] },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
/** Copper strip along the top of a wall from A to B (each [x, y, z]), reaching `back` metres in over it. */
const coping = (f, A, B, [nx, nz], back = 0.45, hex = COPPER) => {
  const o = 0.07, up = ([x, y, z], d, h) => [x + nx * d, y + h, z + nz * d];
  f.quad(hex, up(A, o, -0.12), up(B, o, -0.12), up(B, o, 0.07), up(A, o, 0.07), [nx, 0, nz]);
  f.quad(hex, up(A, o, 0.07), up(B, o, 0.07), up(B, -back, 0.07), up(A, -back, 0.07), [0, 1, 0]);
  f.quad(hex, up(A, o, -0.12), up(B, o, -0.12), up(B, 0, -0.12), up(A, 0, -0.12), [0, -1, 0]);
};

function harlanda(p, f, drop) {
  const N = -12.9, W = 17.4, X0 = -3.9, X1 = 18, RIDGE = 4.7, NAVE = 12, STEP = 15.2, G = -drop; // N: altar gable in the east, W: entrance gable
  const main = (x) => (x <= RIDGE ? 12.3 + ((x - X0) * 3.2) / (RIDGE - X0) : 15.5 - ((x - RIDGE) * 5.6) / (X1 - RIDGE));
  const aisle = (x) => 7.7 + ((X1 - x) * 2.6) / (X1 - NAVE);
  const face = (x0, x1, z, y0, top, s) => wall(f, { a: [x0, z], b: [x1, z], n: [0, s] }, y0, top, CLINKER);
  const side = (x, z0, z1, y0, y1, s) => wall(f, { a: [x, z0], b: [x, z1], n: [s, 0] }, y0, y1, CLINKER);
  face(X0, RIDGE, W, G, main, 1); face(RIDGE, X1, W, G, main, 1);
  face(X0, RIDGE, N, G, main, -1); face(RIDGE, NAVE, N, G, main, -1); face(NAVE, X1, N, G, aisle, -1);
  side(X0, N, W, G, main(X0), -1); side(X1, N, STEP, G, aisle(X1), 1); side(X1, STEP, W, G, main(X1), 1);
  f.quad(CLINKER, [NAVE, aisle(NAVE), STEP], [X1, aisle(X1), STEP], [X1, main(X1), STEP], [NAVE, main(NAVE), STEP], [0, 0, -1]);
  side(NAVE, N, STEP, aisle(NAVE) - 0.1, main(NAVE), 1);
  for (const [z, s] of [[W - 1.1, 1], [N + 1.1, -1]]) for (const [a, b] of [[X0 + 0.1, RIDGE], [RIDGE, NAVE]]) wall(f, { a: [a, z], b: [b, z], n: [0, s] }, G, (x) => main(x) - 0.1, VOID); // dark inside, behind hairlines between the pieces of wall
  // Roofs, in the colours of the city's aerial photos: grey-brown tiles between copper edges, redder ones on the aisle and the sacristy; the aisle lies lower than the gable in front of it.
  const slope = (x0, x1, z0, z1, h, hex = GREY_TILE) => f.quad(hex, [x0, h(x0), z0], [x1, h(x1), z0], [x1, h(x1), z1], [x0, h(x0), z1], [0, 1, 0]);
  slope(X0, RIDGE, N, W, main); slope(RIDGE, NAVE, N, W, main); slope(NAVE, X1, STEP, W, main); slope(NAVE, X1, N, STEP, aisle, ROSE_TILE);
  const P = (x, h, z) => [x, h(x), z];
  for (const [z, s] of [[W, 1], [N, -1]]) { coping(f, P(X0, main, z), P(RIDGE, main, z), [0, s]); coping(f, P(RIDGE, main, z), P(s > 0 ? X1 : NAVE, main, z), [0, s]); }
  coping(f, P(NAVE, aisle, N), P(X1, aisle, N), [0, -1]); coping(f, P(NAVE, main, STEP), P(X1, main, STEP), [0, -1], 0.3);
  coping(f, P(X0, main, N), P(X0, main, W), [-1, 0], 0.3); coping(f, P(X1, aisle, N), P(X1, aisle, STEP), [1, 0], 0.3); coping(f, P(X1, main, STEP), P(X1, main, W), [1, 0], 0.3); coping(f, P(NAVE, main, N), P(NAVE, main, STEP), [1, 0], 0.3);
  f.drain({ a: [X1, N], b: [X1, STEP], n: [1, 0], len: STEP - N }, STEP - N - 0.5, G, 7.7, { hex: COPPER, out: 0.02 });

  // Windows are timber lattices: thick bars round small square panes.
  const lattice = (x, z, nx, nz, y, w, h, cols, rows, depth = 0.42) => f.window(x, z, nx, nz, y, w, h, { glass: LIT, frame: LATTICE, fw: 0.07, out: 0.02, bars: [cols - 1, rows - 1], thick: 0.075, depth });
  lattice(-0.5, W, 0, 1, 0.05, 3.1, 3.85, 6, 7); lattice(8.9, W, 0, 1, 0.05, 3.2, 3.85, 6, 7);
  f.window(4.6, W, 0, 1, 0.05, 2.7, 2.75, { glass: OAK, panes: true, frame: LATTICE, fw: 0.05, out: 0.02, bars: [1, 2], bar: OAK, depth: 0.75 });
  f.window(13.6, W, 0, 1, 0.05, 1.15, 2.2, { glass: VOID, frame: CLINKER, fw: 0.03, out: 0.005, bars: [0, 0], depth: 0.95 });
  f.block(4.6, W, 0, 1, 0.8, 3.1, 3.9, 0.06, GILT); for (const [w, a, b] of [[0.07, 3.16, 3.84], [0.56, 3.55, 3.62]]) f.block(4.6, W + 0.06, 0, 1, w, a, b, 0.03, OAK);
  f.block(5.6, W, 0, 1, 16.4, G, 0.03, 2, CONCRETE); // paving in front of the doors
  // South: the one clear window, from the eaves down, with a deep reveal; the cellar door below it.
  f.window(X1, -0.4, 1, 0, 0.95, 5, 6.55, { glass: LIT, frame: COPPER, fw: 0.05, out: 0.02, bars: [2, 3], bar: LATTICE, thick: 0.06, depth: 0.85 });
  { const y = p.ground(X1 + 0.6, -5.6) + 0.05; f.window(X1, -5.6, 1, 0, y, 2.5, 1.9, { glass: OAK, frame: CONCRETE, fw: 0.1, out: 0.02, bars: [1, 1], bar: OAK, depth: 0.8 }); }
  // East: the ground falls away, so a lower storey shows; two windows light the altar wall.
  const low = Math.max(p.ground(13, N - 0.5), p.ground(0, N - 0.5)) + 0.12, hi = 2.4;
  lattice(13.7, N, 0, -1, low, 4, hi, 7, 5); lattice(8.9, N, 0, -1, low, 2.4, hi, 5, 5); lattice(3.4, N, 0, -1, low, 2.6, hi, 5, 5); lattice(-1.4, N, 0, -1, low, 2, hi, 4, 5);
  f.window(6.4, N, 0, -1, low, 0.95, 2, { glass: OAK, frame: LATTICE, fw: 0.05, out: 0.02, bars: [1, 1], bar: OAK, depth: 0.4, door: true, planks: true });
  lattice(8.9, N, 0, -1, 0.9, 2.3, 3.4, 5, 7); lattice(-0.3, N, 0, -1, 0.9, 2.1, 3.1, 4, 7);
  for (let i = 0; i < 9; i++) f.window(X0, 14 - i * 2.2, -1, 0, 3.1, 0.42, 0.26, { glass: VOID, frame: CLINKER, fw: 0.03, out: 0.005, bars: [0, 0], depth: 0.3 }); // air holes

  // Sacristy: a low cube at the north-east corner.
  const s = rect(-13.9, X0, N + 0.02, -4.1), S = 6.4, se = edges(s);
  f.walls(s, G, S, CLINKER); lid(f, s, [-9, -8.5], S, ROSE_TILE); se.forEach((e) => coping(f, [e.a[0], S, e.a[1]], [e.b[0], S, e.b[1]], e.n, 0.4));
  { const g = p.ground(-9, N - 0.6) + 0.08; f.window(-5.4, N + 0.02, 0, -1, g, 1, 2.1, { glass: OAK, panes: true, frame: LATTICE, fw: 0.06, out: 0.03, bars: [1, 1], bar: OAK, depth: 0.4, door: true }); f.window(-12.4, N + 0.02, 0, -1, g + 0.9, 0.9, 1.2, { frame: LATTICE, fw: 0.05, bars: [0, 0], depth: 0.3 }); }
  lattice(-13.9, -9, -1, 0, 0.9, 2.6, 2.2, 5, 4); f.window(-7.5, -4.1, 0, 1, 1, 0.7, 1.4, { frame: LATTICE, fw: 0.05, bars: [0, 1], depth: 0.3 });
}

function belfry(p, f, drop) {
  const R = 4.05, FLOOR = 4.6, HEAD = 8.5, TOP = 10.5, ring = rect(-R, R, -R, R), t = 0.55, inner = rect(-R + t, R - t, -R + t, R - t);
  f.walls(ring, -drop, FLOOR, CLINKER); f.walls(ring, HEAD + 0.4, TOP, CLINKER); f.band(ring, HEAD, HEAD + 0.4, 0.02, CONCRETE);
  f.quad(CONCRETE, ...inner.map(([x, z]) => [x, FLOOR, z]), [0, 1, 0]); f.quad(OAK, ...inner.map(([x, z]) => [x, HEAD, z]), [0, -1, 0]);
  for (const s of [-1, 1]) { // two tall openings through the tower, one each side of a middle pier
    f.walls(rect(...(s < 0 ? [-R, -R + t] : [R - t, R]), -R, R), FLOOR, HEAD, CLINKER);
    const z = s < 0 ? [-R, -R + t] : [R - t, R];
    for (const [a, b] of [[-R + t, -2.95], [-0.8, 0.8], [2.95, R - t]]) f.walls(rect(a, b, ...z), FLOOR, HEAD, CLINKER);
    f.quad(CONCRETE, [-R + t, FLOOR + 0.01, z[0]], [R - t, FLOOR + 0.01, z[0]], [R - t, FLOOR + 0.01, z[1]], [-R + t, FLOOR + 0.01, z[1]], [0, 1, 0]);
    f.quad(CONCRETE, [-R + t, HEAD, z[0]], [R - t, HEAD, z[0]], [R - t, HEAD, z[1]], [-R + t, HEAD, z[1]], [0, -1, 0]);
  }
  for (const e of edges(ring)) {
    const a = [e.a[0], TOP, e.a[1]], b = [e.b[0], TOP, e.b[1]];
    f.tri(PATINA, a, b, [0, TOP + 1.1, 0], [e.n[0] * 0.26, 0.96, e.n[1] * 0.26]); // a low pyramid of sheet copper
    coping(f, a, b, e.n);
  }
  for (const [x, r] of [[-1.9, 0.62], [1.9, 0.75], [1.9, 0.5]].slice(0, 3)) { // three bells on timber beams
    const z = r === 0.5 ? 1.6 : -0.4, y = 7.7;
    p.box(0.22, 0.24, 2 * (R - t), OAK, x + 0.0, y + 0.18, 0); if (r > 0.6) p.box(3, 0.16, 0.2, IRON, x, y + 0.02, z);
    p.lathe([[0.02, 0], [r * 0.45, -0.05], [r * 0.58, -r * 0.5], [r * 0.7, -r * 1.1], [r, -r * 1.5], [r * 0.92, -r * 1.52]], 16, BELL, x, y, z); p.cyl(0.03, 0.03, r * 1.5, 6, IRON, x, y - r * 0.95, z); p.ball(0.1, IRON, x, y - r * 1.65, z);
  }
  f.window(-1.8, -R, 0, -1, p.ground(-1.8, -R - 0.7) + 0.08, 1, 2.1, { glass: OAK, frame: LATTICE, fw: 0.05, out: 0.02, bars: [1, 1], bar: OAK, depth: 0.35, planks: true, door: true });
  // Outside stair with a solid concrete parapet, down from a door in the side.
  const y1 = 2.9, len = 4.2, z0 = -3.4, z1 = -2.1, g = p.ground(R + len, z0);
  f.window(R, (z0 + z1) / 2, 1, 0, y1, 0.9, 1.6, { glass: OAK, frame: LATTICE, fw: 0.04, out: 0.02, bars: [1, 1], bar: OAK, depth: 0.3, planks: true, door: true });
  for (const z of [z0, z1]) for (const s of [-1, 1]) f.quad(CONCRETE, [R, y1 - 0.5, z + s * 0.08], [R + len, g - 0.3, z + s * 0.08], [R + len, g + 0.75, z + s * 0.08], [R, y1 + 0.95, z + s * 0.08], [0, 0, s]);
  for (const z of [z0, z1]) f.quad(CONCRETE, [R, y1 + 0.95, z - 0.08], [R + len, g + 0.75, z - 0.08], [R + len, g + 0.75, z + 0.08], [R, y1 + 0.95, z + 0.08], [0, 1, 0]);
  for (let i = 0; i < 16; i++) { const a = R + (len * i) / 16, b = R + (len * (i + 1)) / 16, y = y1 - ((y1 - g) * (i + 0.5)) / 16; f.quad(CONCRETE, [a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1], [0, 1, 0]); f.quad(CONCRETE, [b, y - (y1 - g) / 16, z0], [b, y - (y1 - g) / 16, z1], [b, y, z1], [b, y, z0], [1, 0, 0]); }
}

function parishHouse(p, f, drop) {
  const r = rect(-18.6, 18.6, -4.5, 4.5), top = (x, z) => 4 - (z - 4.5) * 0.1, [back, right, front, left] = edges(r);
  for (const e of [back, right, front, left]) { wall(f, e, -drop, top, CLINKER); coping(f, [e.a[0], top(...e.a), e.a[1]], [e.b[0], top(...e.b), e.b[1]], e.n, 0.4); }
  f.quad(GREY_TILE, ...r.map(([x, z]) => [x, top(x, z), z]), [0, 1, 0]);
  const slot = { frame: OAK, fw: 0.06, out: 0.03, depth: 0.32, lit: 0.5 };
  for (const [x, w, y, h] of [[-16.4, 0.7, 1, 1.5], [-13.8, 0.7, 1, 1.5], [-5.2, 0.7, 0.9, 1.8], [-3.4, 0.7, 0.9, 1.8], [2.8, 1.9, 0.9, 1.5], [6.6, 0.7, 1, 1.5], [14.2, 1.9, 0.9, 1.5], [16.9, 0.7, 1, 1.5]]) f.window(x, 4.5, 0, 1, y, w, h, { ...slot, bars: [w > 1 ? 1 : 0, 0] });
  for (const x of [-10.2, 0, 10.4]) { const y = Math.max(p.ground(x, 5.2), -0.2) + 0.05; f.window(x, 4.5, 0, 1, y, 1.1, 2.2, { glass: OAK, panes: x === 0, frame: OAK, fw: 0.06, out: 0.02, bars: [1, 1], bar: OAK, depth: 0.45, door: true }); f.block(x, 4.5, 0, 1, 1.8, y - 0.8, y - 0.02, 0.9, CONCRETE); }
  f.row(back, 9, 1, 1.9, 1.5, { ...slot, bars: [1, 0], margin: 1 }); f.row(right, 2, 1, 1, 1.5, { ...slot, bars: [0, 0] }); f.row(left, 1, 1, 1.9, 1.5, { ...slot, bars: [1, 0] });
  for (const [x, z] of [[-9, -1], [7, -1.5]]) f.chimney(x, z, 4, 5.7, 1.1, 0.8, CLINKER);
}

/** Boarded wall with battens, between a stone foot and the eaves; `foot` is the height where the boards begin. */
const boarded = (f, p, e, foot, top, low) => {
  wall(f, e, low, foot, PLINTH); f.block(...at(e, e.len / 2), ...e.n, e.len, foot - 0.02, foot + 0.12, 0.07, WHITE); wall(f, e, foot, top, BOARDS);
  const n = Math.round(e.len / 0.32);
  for (let i = 1; i < n; i++) { const [x, z] = at(e, (e.len * i) / n), [nx, nz] = e.n, d = 0.035, w = 0.03, P = (u, y, o) => [x + nz * u + nx * o, y, z - nx * u + nz * o]; for (const s of [-1, 1]) f.quad(BATTEN, P(s * w, foot + 0.12, 0), P(0, foot + 0.12, d), P(0, top, d), P(s * w, top, 0), [nx + nz * s, 0, nz - nx * s]); }
};
/** Deep classical eaves: frieze and three steps out, under a roof that starts at `y`. */
const eaves = (f, ring, y, out = 0.55) => { f.band(ring, y - 0.95, y - 0.72, 0.1, WHITE); f.band(ring, y - 0.5, y - 0.34, out * 0.35, WHITE); f.band(ring, y - 0.34, y - 0.16, out * 0.65, WHITE); f.band(ring, y - 0.16, y, out, WHITE); f.walls(ring, y - 0.72, y - 0.5, WHITE); };
const gutter = (f, ring, y, p) => f.walls(p.grow(ring, 0.03), y - 0.1, y + 0.05, IRON);

/** Upright oval window in a wall that looks along -x, with bars that cross in the middle. */
const oval = (f, x, y, z) => {
  const n = 20, P = (i, k, o) => { const a = (i / n) * Math.PI * 2; return [x - o, y + Math.sin(a) * (0.72 + k), z + Math.cos(a) * (0.44 + k)]; }, D = [-1, 0, 0], c = [x - 0.03, y, z];
  for (let i = 0; i < n; i++) { f.tri(LIT, P(i, 0, 0.03), P(i + 1, 0, 0.03), c, D); f.quad(WHITE, P(i, 0, 0.12), P(i + 1, 0, 0.12), P(i + 1, 0.16, 0.12), P(i, 0.16, 0.12), D); const m = P(i + 0.5, 1, 0), d = [0, m[1] - y, m[2] - z]; f.quad(WHITE, P(i, 0.16, 0), P(i + 1, 0.16, 0), P(i + 1, 0.16, 0.12), P(i, 0.16, 0.12), d); f.quad(WHITE, P(i, 0, 0.03), P(i + 1, 0, 0.03), P(i + 1, 0, 0.12), P(i, 0, 0.12), d.map((v) => -v)); }
  for (let i = 0; i < 4; i++) { const A = P(i * 2.5, 0, 0.05), B = P(i * 2.5 + 10, 0, 0.05), l = Math.hypot(B[1] - A[1], B[2] - A[2]), u = ((B[2] - A[2]) / l) * 0.02, v = (-(B[1] - A[1]) / l) * 0.02; f.quad(WHITE, [A[0], A[1] + u, A[2] + v], [B[0], B[1] + u, B[2] + v], [B[0], B[1] - u, B[2] - v], [A[0], A[1] - u, A[2] - v], D); }
};

function woodenChurch(p, f, drop) {
  const EAVE = 7.7, TOP = 13, N = -12.8, S = -1.9, TX = [1.7, 9.7], TZ = [N, -4.8], low = -drop;
  const post = (x, z, nx, nz, y0, y1, w = 0.55) => { f.block(x, z, nx, nz, w, y0, y1, 0.13, WHITE); f.block(x, z, nx, nz, w + 0.14, y0, y0 + 1.35, 0.2, WHITE); f.block(x, z, nx, nz, w + 0.22, y0 + 1.35, y0 + 1.47, 0.26, WHITE); };
  const sideWall = (e, n) => { // bays between pilasters; the stone foot climbs with the ground
    for (let i = 0; i < n; i++) {
      const a = at(e, (e.len * i) / n), b = at(e, (e.len * (i + 1)) / n), bay = { a, b, n: e.n, len: e.len / n }, q = (v) => p.ground(v[0] + e.n[0] * 0.4, v[1] + e.n[1] * 0.4);
      const foot = Math.max(q(a), q(b)) + 0.35, [x, z] = at(bay, bay.len / 2);
      boarded(f, p, bay, foot, EAVE - 0.5, low); if (i) post(...a, ...e.n, foot, EAVE - 0.9);
      f.window(x, z, ...e.n, 3.45, 0.95, 3.1, { frame: WHITE, fw: 0.12, out: 0.09, bars: [2, 6], arch: true, lit: 1, sill: 0.16, depth: 0.22 });
      if (foot < 2.1) { f.block(x, z, ...e.n, 1.25, foot + 0.25, 3.05, 0.06, WHITE); f.block(x, z, ...e.n, 0.95, foot + 0.4, 2.9, 0.075, BOARDS); } // panel under the window
    }
  };
  const nave = rect(-20.7, TX[0] + 0.05, N, S), [north, , south, west] = edges(nave);
  const upTo = (e) => (e.a[0] < e.b[0] ? { ...e, b: [TX[0], e.b[1]], len: TX[0] + 20.7 } : { ...e, a: [TX[0], e.a[1]], len: TX[0] + 20.7 });
  sideWall(upTo(north), 5);
  { const e = upTo(south), t = e.a[0] < e.b[0]; sideWall(t ? { ...e, b: [-1.5, S], len: 19.2 } : { ...e, a: [-1.5, S], len: 19.2 }, 4); }
  { const foot = p.ground(-21.2, -7) + 0.4; boarded(f, p, west, foot, EAVE - 0.5, low); oval(f, -20.7, foot + 3.4, (N + S) / 2); for (const z of [N + 0.28, S - 0.28]) post(-20.7, z, -1, 0, foot, EAVE - 0.9); for (const [z, s] of [[N, -1], [S, 1]]) post(-20.42, z, 0, s, foot, EAVE - 0.9); }
  { const trim = rect(-20.7, TX[0] - 0.56, N, S); eaves(f, trim, EAVE); gutter(f, p.grow(trim, 0.55), EAVE, p); }
  { // hipped in the west; in the east it dies against the tower and runs on behind it
    const o = 0.6, m = (N + S) / 2, half = (S - N) / 2 + o, y = EAVE + 0.05, h = (z) => y + 3.7 * (1 - Math.abs(z - m) / half), x0 = -20.7 - o, x1 = TX[1] + o, up = [0, 1, 0], P = (x, z) => [x, h(z), z], ridge = [x0 + half, y + 3.7, m];
    f.tri(RED_TILE, [x0, y, m - half], [x0, y, m + half], ridge, up);
    f.quad(RED_TILE, P(x0, m - half), P(TX[0] - 0.02, m - half), [TX[0], y + 3.7, m], ridge, up); f.quad(RED_TILE, P(x0, m + half), P(TX[0] + 0.1, m + half), [TX[0] + 0.1, y + 3.7, m], ridge, up);
    f.quad(RED_TILE, P(TX[0] + 0.1, TZ[1]), P(x1, TZ[1]), P(x1, m + half), P(TX[0] + 0.1, m + half), up);
    f.tri(BOARDS, [TX[1], y, TZ[1]], [TX[1], y, m + half], P(TX[1], TZ[1]), [1, 0, 0]);
    f.quad(WHITE, [x1 + 0.02, h(TZ[1]) - 0.22, TZ[1]], [x1 + 0.02, y - 0.22, m + half], [x1 + 0.02, y + 0.02, m + half], [x1 + 0.02, h(TZ[1]) + 0.02, TZ[1]], [1, 0, 0]);
    f.quad(WHITE, [TX[1], h(TZ[1]) - 0.2, TZ[1]], [TX[1], y - 0.2, m + half], [x1, y - 0.2, m + half], [x1, h(TZ[1]) - 0.2, TZ[1]], [0, -1, 0]);
  }
  f.drain(west, 0.3, low, EAVE - 0.4, { hex: IRON, out: 0.2 }); f.drain(upTo(north), north.a[0] < north.b[0] ? 22 : 0.4, low, EAVE - 0.4, { hex: IRON, out: 0.2 });
  p.box(0.8, 1.5, 0.8, COPPER, -15, EAVE + 3.4, (N + S) / 2); p.box(1, 0.14, 1, COPPER, -15, EAVE + 4.2, (N + S) / 2);

  // Tower at the street corner, the entrance at its foot.
  const tower = rect(...TX, ...TZ), cx = (TX[0] + TX[1]) / 2, cz = (TZ[0] + TZ[1]) / 2, te = edges(tower), q = [[cx, N], [TX[1], cz]].map(([x, z], i) => p.ground(x + i, z - 1 + i)), foot = Math.max(0.35, ...q.map((v) => v + 0.3));
  te.forEach((e, i) => {
    boarded(f, p, e, foot, TOP - 0.5, low);
    for (const t of [0.28, e.len - 0.28]) post(...at(e, t), ...e.n, foot, TOP - 0.9);
    const m = at(e, e.len / 2), U = (u) => [m[0] + e.n[1] * u, m[1] - e.n[0] * u], hatch = i === 0 ? 1.2 : 1.9;
    f.block(...m, ...e.n, hatch + 0.4, 9.75, 11.9, 0.1, WHITE); f.block(...m, ...e.n, hatch, 9.95, 11.75, 0.12, LOUVRE); f.block(...m, ...e.n, hatch + 0.6, 9.6, 9.76, 0.22, WHITE);
    for (let y = 10; y < 11.7; y += 0.16) f.block(...m, ...e.n, hatch - 0.06, y, y + 0.05, 0.15, BATTEN);
    if (i) for (const u of [-2.55, 2.55]) { const [x, z] = U(u); p.disc(0.5, WHITE, x, 11, z, ...e.n, 0.12); p.disc(0.34, UNLIT, x, 11, z, ...e.n, 0.14); }
  });
  { // north face: door with steps, small windows, lanterns, a round relief high up
    const y = Math.max(0.12, p.ground(cx, N - 1.6) + 0.45), w = { frame: WHITE, fw: 0.1, out: 0.08, bars: [1, 1], lit: 1, depth: 0.15 };
    f.window(cx, N, 0, -1, y, 1.35, 2.3, { glass: paint('#c9cac4', 'wood'), panes: true, frame: WHITE, fw: 0.2, out: 0.14, bars: [1, 2], bar: WHITE, depth: 0.25, door: true, hood: 0.35 });
    p.disc(0.62, WHITE, cx, 6.4, N, 0, -1, 0.09); p.disc(0.46, paint('#d9cfae', 0), cx, 6.4, N, 0, -1, 0.11); p.disc(0.3, WHITE, cx, 6.4, N, 0, -1, 0.12);
    for (const s of [-1, 1]) { f.window(cx + s * 1.9, N, 0, -1, y + 1.1, 0.5, 0.85, w); const x = cx + s * 0.95, h = y + 3.35; p.limb([x, h, N], [x, h, N - 0.65], 0.025, 0.025, IRON, 5); p.box(0.2, 0.32, 0.2, paint('#e0c98e', 'paneLit'), x, h - 0.3, N - 0.6); p.cyl(0.03, 0.19, 0.16, 4, IRON, x, h - 0.06, N - 0.6); }
    p.steps(cx, N, 0, -1, 2.6, y, 1.3);
  }
  eaves(f, tower, TOP, 0.6); gutter(f, p.grow(tower, 0.6), TOP, p);
  { const g = p.grow(tower, 0.65); g.forEach((a, i) => { const b = g[(i + 1) % 4]; f.tri(RED_TILE, [a[0], TOP, a[1]], [b[0], TOP, b[1]], [cx, TOP + 3.1, cz], [0, 1, 0]); }); }
  p.cyl(0.05, 0.16, 0.7, 8, COPPER, cx, TOP + 3.3, cz); p.ball(0.42, COPPER, cx, TOP + 3.95, cz); p.cyl(0.02, 0.035, 1.5, 6, COPPER, cx, TOP + 5, cz);
  f.drain(te[3], te[3].a[1] < te[3].b[1] ? 0.35 : te[3].len - 0.35, EAVE, TOP - 0.4, { hex: IRON, out: 0.2 });
  // Behind the tower the nave's roof runs on, lower.
  const lean = rect(TX[0], TX[1], TZ[1], S); { const e = edges(lean); for (const i of [1]) boarded(f, p, e[i], p.ground(TX[1] + 0.5, -3.4) + 0.4, EAVE - 0.5, low); f.walls(lean, EAVE - 0.5, EAVE, BOARDS); { const south = e[2], [x, z] = at(south, south.len / 2); wall(f, south, EAVE - 0.6, EAVE, WHITE); f.block(x, z, 0, 1, south.len, EAVE - 0.3, EAVE, 0.55, WHITE); } }
  // Parish wing in the garden: the same boards under a hipped roof.
  const wing = [[9.6, -2.4], [15, 14.4], [4.8, 17.7], [-1.1, -1.9]], WE = 5.6, we = edges(wing), over = p.grow(wing, 0.5), mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  we.forEach((e) => {
    const g = Math.max(p.ground(...mid(e.a, e.b, 0.1)), p.ground(...mid(e.a, e.b, 0.9))) + 0.35; boarded(f, p, e, g, WE - 0.05, low);
    if (e.len > 12) f.row(e, 6, g + 1, 1.05, 1.7, { frame: WHITE, fw: 0.1, bars: [1, 2], sill: 0.12, lit: 0.6, margin: 1.2, depth: 0.16 });
  });
  f.band(wing, WE - 0.3, WE, 0.4, WHITE); 
  { const [a, b, c, d] = over, r0 = mid(mid(a, d, 0.5), mid(b, c, 0.5), -0.05), r1 = mid(mid(a, d, 0.5), mid(b, c, 0.5), 0.72), P = (v) => [v[0], WE + 0.05, v[1]], Q = (v) => [v[0], WE + 2.6, v[1]], up = [0, 1, 0]; f.quad(RED_TILE, P(a), P(b), Q(r1), Q(r0), up); f.quad(RED_TILE, P(d), P(c), Q(r1), Q(r0), up); f.tri(RED_TILE, P(b), P(c), Q(r1), up); }
}

const SEGMENTS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
/** Gate number in plain strokes, on a wall that looks along -z. */
const number = (f, n, x, y, z, h) => {
  const w = h * 0.5, t = h * 0.13, bar = { a: [0, w, h - t, h], b: [w - t, w, h / 2, h], c: [w - t, w, 0, h / 2], d: [0, w, 0, t], e: [0, t, 0, h / 2], f: [0, t, h / 2, h], g: [0, w, h / 2 - t / 2, h / 2 + t / 2] };
  const s = String(n); [...s].forEach((c, i) => { const o = (i - s.length / 2) * h * 0.68 + h * 0.09; for (const k of SEGMENTS[c]) { const [u0, u1, v0, v1] = bar[k]; f.quad(DIGIT, [x - o - u0, y + v0, z], [x - o - u1, y + v0, z], [x - o - u1, y + v1, z], [x - o - u0, y + v1, z], [0, 0, -1]); } });
};

function terminal(p, f, drop) {
  const X0 = -44.4, X1 = 91.1, PITCH = 6.775, BAYS = 20, G = -drop, up = [0, 1, 0];
  // Half an arch of glass towards the east: four rows of panes, each row lapping over the one below.
  const E = [[8.5, 0.5], [7.35, 4.1], [5.2, 7.3], [2.3, 9.8], [-1.4, 11.2]];
  f.block((X0 + X1) / 2, 8.5, 0, 1, X1 - X0, G, 0.5, 0.12, CONCRETE);
  for (let k = 0; k < 4; k++) {
    const [z0, y0] = E[k], [z1, y1] = E[k + 1], l = Math.hypot(z1 - z0, y1 - y0), n = [0, (z0 - z1) / l, (y1 - y0) / l], lift = 0.1, tail = k ? 0.35 : 0;
    const Q = (x, t, o) => [x, y0 + ((y1 - y0) * t) / l + n[1] * (o + lift), z0 + ((z1 - z0) * t) / l + n[2] * (o + lift)], strip = (hex, x0, x1, t0, t1, o) => f.quad(hex, Q(x0, t0, o), Q(x1, t0, o), Q(x1, t1, o), Q(x0, t1, o), n);
    for (let i = 0; i < BAYS * 2; i++) { const a = X0 + (i * PITCH) / 2; strip(LIT, a, a + PITCH / 2, -tail, l, 0); }
    for (let i = 0; i <= BAYS * 4; i++) { const x = X0 + (i * PITCH) / 4, big = i % 4 === 0, w = big ? 0.08 : 0.04, d = big ? 0.16 : 0.07; strip(big ? STEEL_DARK : STEEL, x - w, x + w, -tail, l, d); if (big) for (const s of [-1, 1]) f.quad(STEEL_DARK, Q(x + s * w, -tail, 0), Q(x + s * w, l, 0), Q(x + s * w, l, d), Q(x + s * w, -tail, d), [s, 0, 0]); }
    for (const t of [-tail + 0.05, l * 0.5, l - 0.06]) strip(STEEL, X0, X1, t - 0.05, t + 0.05, 0.09);
    f.quad(STEEL_DARK, Q(X0, -tail, -lift - 0.02), Q(X1, -tail, -lift - 0.02), Q(X1, -tail, 0.1), Q(X0, -tail, 0.1), [0, -n[2], n[1]]); // the lap casts a line of shadow
  }
  for (const o of [0.45, 0.62]) p.limb([X0, E[3][1] + o * 0.8, E[3][0] + o * 0.6], [X1, E[3][1] + o * 0.8, E[3][0] + o * 0.6], 0.035, 0.035, STEEL, 5); // rails for the window cleaners

  // Towards the buses three long metal shells hang one below the other, with daylight between them.
  const W = [[-11.2, 5.9], [-9.4, 7.9], [-6, 9.6], [-1.4, 11.2]];
  for (let k = 0; k < 3; k++) { const [a, b] = [W[k], W[k + 1]]; for (let i = 0; i < BAYS; i++) { const x = X0 + i * PITCH; f.quad(LIT, [x, a[1], a[0]], [x + PITCH, a[1], a[0]], [x + PITCH, b[1], b[0]], [x, b[1], b[0]], [0, 0.7, -0.7]); } }
  for (const [z, y, r] of [[-3.2, 11.75, 2.3], [-7.4, 10.15, 2.3], [-11, 8.05, 2.1]]) {
    const n = 7, sag = 0.95, T = (i) => { const u = -1 + (2 * i) / n; return [z + u * r, y - u * -0.12 - sag * (1 - u * u)]; };
    f.quad(SHELL, [X0, y - 0.12, z - r], [X1, y - 0.12, z - r], [X1, y + 0.12, z + r], [X0, y + 0.12, z + r], up);
    for (let i = 0; i < n; i++) { const [za, ya] = T(i), [zb, yb] = T(i + 1); f.quad(SHELL_UNDER, [X0, ya, za], [X1, ya, za], [X1, yb, zb], [X0, yb, zb], [0, -1, (za + zb) / 2 - z]); for (const [x, s] of [[X0, -1], [X1, 1]]) f.tri(SHELL, [x, ya, za], [x, yb, zb], [x, y, z], [s, 0, 0]); }
    f.block((X0 + X1) / 2, z - r, 0, -1, X1 - X0, y - 0.26, y - 0.08, 0.06, SHELL);
    for (let i = 0; i <= BAYS * 2; i++) { const x = X0 + (i * PITCH) / 2, w = 0.03; f.quad(STEEL, [x - w, y - 0.1, z - r], [x + w, y - 0.1, z - r], [x + w, y + 0.14, z + r], [x - w, y + 0.14, z + r], up); for (let j = 0; j < n; j++) { const [za, ya] = T(j), [zb, yb] = T(j + 1); f.quad(STEEL, [x - w, ya - 0.01, za], [x + w, ya - 0.01, za], [x + w, yb - 0.01, zb], [x - w, yb - 0.01, zb], [0, -1, (za + zb) / 2 - z]); } }
  }
  // The gates: a glass wall with a timber portal in every bay, its number above, and concrete feet under the steel.
  const gate = { a: [X0, -11.2], b: [X1, -11.2], n: [0, -1], len: X1 - X0 };
  f.block((X0 + X1) / 2, -11.2, 0, -1, X1 - X0, G, 0.25, 0.1, CONCRETE);
  for (let i = 0; i < BAYS; i++) wall(f, { ...gate, a: [X0 + i * PITCH, -11.2], b: [X0 + (i + 1) * PITCH, -11.2] }, 0.25, 5.9, LIT_HALL);
  f.grid(gate, 0.25, 5.9, PITCH / 4, 1, STEEL, 0.07, 0.05); for (const y of [0.3, 3.35, 4.6, 5.85]) f.block((X0 + X1) / 2, -11.2, 0, -1, X1 - X0, y - 0.05, y + 0.05, 0.1, STEEL);
  for (let i = 0; i <= BAYS; i++) { // strut from each foot to the lowest shell
    const x = X0 + i * PITCH; if (i === 0 || i === BAYS) continue;
    p.prism(rect(x - 0.3, x + 0.3, -11.95, -11.1), G, 1.9, CONCRETE, CONCRETE); p.box(0.36, 0.3, 0.4, STEEL_DARK, x, 2.05, -11.6);
    for (const s of [-1, 1]) p.limb([x, 2.1, -11.6], [x + s * 1.7, 7.15, -11.3], 0.07, 0.06, STEEL, 6);
    p.limb([x, 2.1, -11.6], [x, 7.2, -12.4], 0.08, 0.06, STEEL, 6);
  }
  for (let i = 1; i < BAYS - 1; i++) {
    const x = X0 + (i + 0.5) * PITCH, z = -11.2, y = Math.max(0.03, p.ground(x, z - 1) + 0.04);
    if (x < -23) continue; // the canopy to the trams starts here
    p.prism(rect(x - 1.35, x + 1.35, z - 0.7, z + 0.1), G, 3.1, TIMBER, TIMBER);
    f.window(x, z - 0.7, 0, -1, y, 1.9, 2.35, { glass: LIT, frame: TIMBER, fw: 0.05, out: 0.04, bars: [1, 0], thick: 0.06, bar: STEEL_DARK, depth: 0.3 });
    f.block(x, z - 0.7, 0, -1, 1.1, 3.15, 3.95, 0.06, PANEL); f.back(x, z - 0.7, 0, -1, 1.1, 3.15, 3.95, PANEL); number(f, i - 2, x, 3.28, z - 0.77, 0.54);
  }
  // Brick kiosks push out through the foot of the glass on the east side; doors between them.
  KIOSKS.concat([[-43.3, -39.4]]).forEach(([a, b], i) => {
    const z1 = i === 9 ? 9.6 : 11.2, r = rect(a, b, 6.4, z1), top = 4.35, m = (a + b) / 2;
    f.walls(r, G, 1.95, SOCLE); f.walls(r, 1.95, top, RED_BRICK); f.quad(FELT, ...r.map(([x, z]) => [x, top, z]), up);
    for (const y of [2.02, 2.75, 3.5]) f.band(r, y, y + 0.1, 0.05, BRICK_RIB); f.band(r, top - 0.42, top - 0.14, 0.08, BRICK_RIB); f.band(r, top - 0.14, top + 0.06, 0.16, SOCLE);
    if (i < 9) { f.window(m - 0.7, z1, 0, 1, 0.75, 1.1, 2.3, { glass: AMBER, frame: STEEL_DARK, fw: 0.06, out: 0.03, bars: [0, 4], thick: 0.04, depth: 0.2 }); f.block(m + 0.95, z1, 0, 1, 0.26, 3.05, 3.22, 0.2, paint('#e8ddc0', 'paneLit')); }
    else f.window(m, z1, 0, 1, p.ground(m, z1 + 0.5) + 0.05, 1.1, 2.15, { glass: STEEL_DARK, frame: STEEL, fw: 0.06, bars: [0, 0], depth: 0.15 });
  });
  for (const x of [20, 6.7, -34, 72]) {
    f.walls(rect(x - 3, x + 3, 6.2, 8.8), G, 3.5, STEEL_DARK); f.quad(STEEL, [x - 3, 3.5, 6.2], [x + 3, 3.5, 6.2], [x + 3, 3.5, 8.8], [x - 3, 3.5, 8.8], up);
    slidingDoors(f, p, x, 8.8, 0, 1, { sets: x === 20 || x === 72 ? 1 : 1, metal: STEEL, canopy: 1.5, y: Math.max(0.05, p.ground(x, 9.6) + 0.04) });
  }
  // Ends: glass from the ground to the arch, where a neighbour does not cover it.
  const profile = [[-11.2, 0.2], ...W, ...E.slice(0, 4).reverse(), [8.5, 0.2]];
  for (const [x, s] of [[X0, -1], [X1, 1]]) {
    for (let i = 0; i < profile.length; i++) { const a = profile[i], b = profile[(i + 1) % profile.length]; f.tri(LIT, [x, a[1], a[0]], [x, b[1], b[0]], [x, 0.2, -1.4], [s, 0, 0]); }
    f.block(x, -1.35, s, 0, 19.7, G, 0.25, 0.08, CONCRETE);
    const high = (z) => { for (let i = 1; i < profile.length; i++) if (z <= profile[i][0]) { const [a, b] = [profile[i - 1], profile[i]]; return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0] || 1); } return 0; };
    for (let z = -9.2; z < 8; z += 2) f.block(x, z, s, 0, 0.08, 0.2, high(z), 0.06, STEEL);
    for (const y of [2.9, 4.6, 6.3, 8]) { let z0 = -11.2, z1 = 8.4; while (high(z0) < y) z0 += 0.2; while (high(z1) < y) z1 -= 0.2; f.block(x, (z0 + z1) / 2, s, 0, z1 - z0, y - 0.035, y + 0.035, 0.05, STEEL); }
  }
  // Flat canopy on posts over the way to the trams; you can ride under it.
  p.prism(CANOPY, 3.85, 4.12, STEEL, SHELL); f.band(CANOPY, 3.8, 4.18, 0.06, STEEL_DARK);
  for (const [x, z] of POSTS) { p.cyl(0.09, 0.09, 3.85 + drop, 10, STEEL_DARK, x, (3.85 - drop) / 2, z); p.box(1.6, 0.08, 0.16, paint('#e8e3d2', 'paneLit'), x + 0.9, 3.8, z + 1.2); }
}
