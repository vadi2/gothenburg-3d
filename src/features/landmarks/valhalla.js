// Valhalla: the bath of 1956 (Nils Olsson and Gustaf Samuelsson), the pool hall of the 1980s, the training halls of 1966
// and the ice rink, one block between Valhallagatan and the exhibition centre. The map has two outlines for it, cut straight
// through the bath. What stands where, and how high, is measured on the plan and the elevations of the city's building
// report (2024) to about a metre and a half: docs/reference/valhalla.md. Guesses: the pool hall of the 1980s and the rink beyond
// their outlines, everything on the roofs, the west side of the training halls. The signs with names are left out.
// Local frame: along the glass front of the old pool hall (x east, z south), y = 0 on the ground before it; the river side is
// about 2.6 m lower. The training halls, the entrance wing and the rink stand 11 degrees askew to it, along the street.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT, ROOM, UNLIT, edges, lid, rect, wall } from './facade.js';
import { slidingDoors } from './glass-doors.js';

const BRICK = paint('#a2977b', 'brick'), WHITE = paint('#bfc0ba', 'step'), POST = paint('#c3c5c1', 0), PLINTH = paint('#b9bab3', 'step');
const TEAK = paint('#56443b', 0), TEAK_DOOR = paint('#6f4c37', 'wood'), FELT = paint('#5d5f60', 'roofing'), KERB = paint('#8f9694', 0), SEAGREEN = paint('#8fa79a', 0);
const PARAPET = paint('#b3a67f', 'copper'), RUST = paint('#5a453e', 'step'), ZINC = paint('#8e9698', 0), PLANT = paint('#a9b0b0', 'copper'), STEEL = paint('#5c6468', 0);
const SHEET = paint('#93a7b4', 'copper'), PORCH = paint('#a3b2ba', 'copper'), FOOT = paint('#4f5962', 0), DOOR = paint('#7d868b', 0), RINK = paint('#8d989c', 'copper'), RINK_ROOF = paint('#c9ccc9', 'roofing'), BOARDS = paint('#b5b3a4', 'wood');
const BLACK = paint('#2c2e30', 0), CONCRETE = paint('#a5a198', 'concrete'), GLOW = paint('#d8cdb2', 'paneLit');

/** A frame of its own inside the model: origin, and the angle its u axis turns towards -z. */
const frame = ([x, z], u) => { const l = Math.hypot(...u), [c, s] = [u[0] / l, u[1] / l]; return (a, b) => [x + a * c - b * s, z + a * s + b * c]; };
const HALLS = frame([-152.3, -59.6], [75.9, -14.9]), WING = frame([-58.7, -94.3], [42.9, -8.1]);

/** A wall from `a` to `b` that faces away from `from`. */
const side = (a, b, from) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], s = (a[0] - from[0]) * n[0] + (a[1] - from[1]) * n[1] < 0 ? -1 : 1;
  return { a, b, len, n: [n[0] * s, n[1] * s] };
};
const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
const part = (e, t0, t1, d = 0) => ({ ...e, a: at(e, t0, d), b: at(e, t1, d), len: t1 - t0 });
const post = (f, e, t, w, y0, y1, d, hex) => f.block(...at(e, t), ...e.n, w, y0, y1, d, hex);
/** Level strip along a wall, `d` proud. */
const rail = (f, e, y0, y1, d, hex, t0 = 0, t1 = e.len) => post(f, e, (t0 + t1) / 2, t1 - t0, y0, y1, d, hex);
/** Glass with bars: `cols` and `rows` in metres, one pane of light. */
function glazed(f, e, y0, cols, rows, glass, bar, w = 0.08, out = 0.07) {
  wall(f, e, y0 + rows[0], y0 + rows.at(-1), glass);
  for (const t of cols) post(f, e, Math.min(e.len - w / 2, Math.max(w / 2, t)), w, y0 + rows[0], y0 + rows.at(-1), out, bar);
  for (const y of rows) rail(f, e, y0 + y - w / 2, y0 + y + w / 2, out - 0.01, bar);
}
const even = (len, n) => Array.from({ length: n + 1 }, (_, i) => (len * i) / n);
/** Flat roof with a low kerb. */
function flat(f, p, ring, y, kerb, hex = FELT, over = 0.15, h = 0.35) {
  const c = ring.reduce((s, v) => [s[0] + v[0] / ring.length, s[1] + v[1] / ring.length], [0, 0]);
  lid(f, ring, c, y + h - 0.12, hex); f.band(ring, y - 0.12, y + h, over, kerb);
}
/** Two slopes along x between two gables; `prof` = [z, y] of eave, ridge, eave. */
function saddle(f, x0, x1, prof, roof, edge, over = 0.35, t = 0.3) {
  for (let i = 0; i < 2; i++) {
    const [z0, y0] = prof[i], [z1, y1] = prof[i + 1];
    f.quad(roof, [x0 - over, y0 + t, z0], [x1 + over, y0 + t, z0], [x1 + over, y1 + t, z1], [x0 - over, y1 + t, z1], [0, 1, 0]);
    f.quad(edge, [x0 - over, y0, z0], [x1 + over, y0, z0], [x1 + over, y1, z1], [x0 - over, y1, z1], [0, -1, 0]);
    for (const [x, s] of [[x0 - over, -1], [x1 + over, 1]]) f.quad(edge, [x, y0, z0], [x, y1, z1], [x, y1 + t, z1], [x, y0 + t, z0], [s, 0, 0]);
  }
  for (const [z, y, s] of [[...prof[0], -1], [...prof[2], 1]]) f.quad(edge, [x0 - over, y, z], [x1 + over, y, z], [x1 + over, y + t, z], [x0 - over, y + t, z], [0, 0, s]);
}
const height = (prof) => (v) => { const i = v < prof[1][0] ? 0 : 1, [a, b] = [prof[i], prof[i + 1]]; return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]); };

export default [
  { name: 'Valhallabadet', at: [1415, 797], also: [[1372, 878]], origin: [1441.1, 878.4], heading: -4.1, door: [-12, 2], hall: true, build: valhalla,
    solids: [[[-65.6, -78.4], [-59.8, -79.6], [-56.2, -61.4], [-62, -60.2]], rect(-45, 0, 0, 1)] },
];

function valhalla(p, f, drop) {
  poolHall(p, f, drop); boilerHouse(p, f, drop); changingRooms(p, f, drop); entranceWing(p, f, drop); newPool(p, f, drop); trainingHalls(p, f, drop); iceRink(p, f, drop);
}

/** The old pool hall: seven bays of glass to the south under a sun balcony, bare brick on the other sides. */
function poolHall(p, f, drop) {
  const X = -45, N = -40.6, prof = [[N, 13.2], [-13.3, 16.2], [0.2, 14.5]], y = height(prof), bay = 45 / 7, BALCONY = 8.4, RAIL = 10.1, CEIL = 13.3, BACK = -3.6, GLASS = -0.7;
  for (const [x, s] of [[0, 1], [X, -1]]) { // gables: brick down to a white foot, the sun balcony cut out at the top south corner
    const strip = (z0, z1, y0, y1, hex) => f.quad(hex, [x, y0, z0], [x, y0, z1], [x, y1(z1), z1], [x, y1(z0), z0], [s, 0, 0]);
    strip(N, -13.3, 0.35, y, BRICK); strip(-13.3, BACK, 0.35, y, BRICK); strip(BACK, 0, 0.35, () => BALCONY, BRICK); strip(N, 0, -drop, () => 0.35, PLINTH);
    f.block(x, N + 0.25, s, 0, 0.5, -drop, y(N), 0.1, WHITE);
    for (let i = 0; i < 4; i++) f.window(x, -6.2 - i * 1.75, s, 0, -0.75, 1.35, 0.95, { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.4 });
  }
  // North: brick between posts, above the lower roof, with a few windows at its foot.
  const north = side([0, N], [X, N], [-20, 0]);
  wall(f, north, 3, 13.2, BRICK);
  for (let i = 0; i <= 7; i++) post(f, north, Math.min(44.75, Math.max(0.25, i * bay)), 0.5, 3, 13.2, 0.18, WHITE);
  rail(f, north, 12.6, 13.2, 0.14, WHITE);
  for (const i of [0, 1, 2, 6]) for (const k of [0.29, 0.71]) f.window(...at(north, (i + k) * bay), ...north.n, 4.9, 2.4, 1.35, { frame: WHITE, fw: 0.08, bars: [0, 0], lit: 0.5 });

  // South: ground floor, a white beam, two storeys of glass in uneven squares, then the balcony.
  const south = side([X, GLASS], [0, GLASS], [-20, -20]);
  rail(f, { ...south, a: [X, GLASS - 0.4], b: [0, GLASS - 0.4] }, -drop, 0.12, 0.5, PLINTH);
  for (let i = 0; i < 7; i++) {
    const e = part(south, i * bay + 0.24, (i + 1) * bay - 0.24), w = e.len, sq = i % 2 ? [0, 1.5, 3, 4.5, w] : [0, 1.5, 2.95, 4.4, w];
    glazed(f, e, 0.12, i % 6 ? even(w, i === 3 ? 6 : 4) : [0, 1.5, 2.6, 3.7, 4.8, w], i === 3 ? [0, 2.15, 2.65] : [0, 0.5, 2.65], LIT, i % 6 ? TEAK : KERB);
    if (i === 3) for (const t of [2.45, 3.45]) f.window(...at(e, t), ...e.n, 0.14, 0.9, 2, { glass: DOOR, door: true, panes: true, frame: KERB, fw: 0.06, bars: [0, 0], depth: 0.02 });
    glazed(f, e, 3.15, sq, i % 3 === 1 ? [0, 2.05, 2.75, 4.3, 5.25] : [0, 2.05, 2.75, 5.25], LIT, TEAK);
    for (const t of [w * 0.38, w * 0.72]) post(f, e, t, 0.05, i % 2 ? 5.9 : 3.2, i % 2 ? 8.4 : 5.2, 0.06, TEAK); // half bars, never two bays alike
  }
  rail(f, south, 2.77, 3.13, 0.42, WHITE);
  for (let i = 0; i <= 7; i++) { // posts to the balcony; above it concrete fins that lean out under the roof
    const t = Math.min(44.76, Math.max(0.24, i * bay)); post(f, south, t, 0.44, -drop, BALCONY, 0.62, POST);
    const x = X + t; for (const s of [-1, 1]) f.quad(POST, [x + s * 0.13, BALCONY, BACK], [x + s * 0.13, BALCONY, 0.1], [x + s * 0.13, CEIL, 0.1], [x + s * 0.13, CEIL, BACK], [s, 0, 0]);
    f.quad(POST, [x - 0.13, BALCONY, 0.1], [x + 0.13, BALCONY, 0.1], [x + 0.13, CEIL, 0.1], [x - 0.13, CEIL, 0.1], [0, 0, 1]);
  }
  const gallery = part(south, 0, 45, BACK - GLASS), deck = 1.9;
  f.quad(CONCRETE, [X, BALCONY + 0.05, BACK], [0, BALCONY + 0.05, BACK], [0, BALCONY + 0.05, deck], [X, BALCONY + 0.05, deck], [0, 1, 0]);
  f.quad(WHITE, [X - 0.1, BALCONY - 0.15, -0.8], [0.1, BALCONY - 0.15, -0.8], [0.1, BALCONY - 0.15, deck], [X - 0.1, BALCONY - 0.15, deck], [0, -1, 0]);
  f.quad(WHITE, [X, CEIL, BACK], [0, CEIL, BACK], [0, CEIL, 0.2], [X, CEIL, 0.2], [0, -1, 0]);
  wall(f, gallery, BALCONY, CEIL, WHITE);
  for (let i = 0; i < 7; i++) glazed(f, part(gallery, i * bay + 0.3, (i + 1) * bay - 0.3, 0.03), BALCONY, even(bay - 0.6, 5), [1, 1.6, 3.6], ROOM, KERB);
  for (const [a, b] of [[[X, deck], [0, deck]], [[0, deck], [0, 0]], [[X, deck], [X, 0]]]) { // parapet in ribbed yellow sheet with a wooden rail
    const e = side(a, b, [-22, -5]); wall(f, e, BALCONY - 0.15, RAIL, PARAPET); wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, BALCONY, RAIL, PARAPET); rail(f, e, RAIL, RAIL + 0.08, 0.08, TEAK);
  }
  rail(f, { ...south, a: [X, 0], b: [0, 0] }, CEIL, 14.5, 0.25, WHITE);
  for (const [x, s] of [[0, 1], [X, -1]]) f.quad(WHITE, [x, CEIL, BACK], [x, CEIL, 0.2], [x, y(0.2), 0.2], [x, y(BACK), BACK], [s, 0, 0]);
  saddle(f, X, 0, [[N - 0.3, 13.2], prof[1], [0.6, 14.5]], FELT, WHITE);
  p.box(38, 0.5, 5, FELT, -22.5, 16.45, -13.4); // the closed skylight along the ridge
  for (let i = 0; i < 8; i++) for (const z of [-22, -32]) p.box(1, 0.3, 1, KERB, -41 + i * 5.3, y(z) + 0.45, z);

  // Galvanised stair on the east gable, up to the teak door of the stands.
  { const y1 = 3.4, z1 = -40.1, z0 = -52, g = p.ground(1.2, z0) + 0.05, n = Math.round((y1 - g) / 0.19);
    f.window(0, -38.2, 1, 0, y1, 1.1, 2.1, { glass: TEAK_DOOR, panes: true, frame: WHITE, fw: 0.1 });
    p.box(2, 0.1, 3.8, ZINC, 1.1, y1 - 0.05, -38.3);
    for (let i = 1; i < n; i++) p.box(1.3, 0.04, 0.3, ZINC, 1.35, y1 - ((y1 - g) * i) / n, z1 + ((z0 - z1) * i) / n);
    for (const x of [0.7, 2]) { p.limb([x, y1 - 0.15, z1], [x, g, z0], 0.07, 0.07, ZINC, 4); for (const h of [0.55, 1.05]) { p.limb([x, y1 + h, z1], [x, g + h, z0], 0.025, 0.025, ZINC, 5); } for (let i = 0; i <= 8; i++) { const k = i / 8, yy = y1 + (g - y1) * k; p.limb([x, yy - 0.1, z1 + (z0 - z1) * k], [x, yy + 1.05, z1 + (z0 - z1) * k], 0.022, 0.022, ZINC, 5); } }
    for (const h of [0.55, 1.05]) { p.limb([2.05, y1 + h, -36.4], [2.05, y1 + h, z1], 0.025, 0.025, ZINC, 5); p.limb([0.1, y1 + h, -36.4], [2.05, y1 + h, -36.4], 0.025, 0.025, ZINC, 5); }
    for (const [x, z] of [[2, -36.5], [2, -40], [2, -46]]) p.limb([x, -drop, z], [x, z < -45 ? y1 - ((y1 - g) * (z1 - z)) / (z1 - z0) : y1 + 1.05, z], 0.05, 0.05, ZINC, 6);
  }
}

/** The boiler house by the river with its one remaining chimney, and the low link to the pool hall. */
function boilerHouse(p, f, drop) {
  const x0 = 4.6, x1 = 17.2, z0 = -34.6, z1 = -15.4, xm = 10.9, EAVE = 7.7, RIDGE = 9.1, F = -2.7, roof = (x) => RIDGE - ((RIDGE - EAVE) * Math.abs(x - xm)) / (x < xm ? xm - x0 : x1 - xm);
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    for (const [a, b] of [[x0, xm], [xm, x1]]) { f.quad(BRICK, [a, F, z], [b, F, z], [b, roof(b), z], [a, roof(a), z], [0, 0, s]); f.quad(WHITE, [a, roof(a) - 0.4, z + s * 0.16], [b, roof(b) - 0.4, z + s * 0.16], [b, roof(b), z + s * 0.16], [a, roof(a), z + s * 0.16], [0, 0, s]); f.quad(WHITE, [a, roof(a) - 0.4, z], [b, roof(b) - 0.4, z], [b, roof(b) - 0.4, z + s * 0.16], [a, roof(a) - 0.4, z + s * 0.16], [0, -1, 0]); }
    wall(f, side([x0, z], [x1, z], [xm, -25]), -drop, F, PLINTH);
    for (const x of [x0 + 0.14, x1 - 0.14]) f.block(x, z, 0, s, 0.28, -drop, EAVE, 0.16, WHITE);
  }
  p.limb([14.7, 3.1, z1 - 0.1], [14.7, 3.1, z1 + 0.07], 0.62, 0.62, WHITE, 20); p.limb([14.7, 3.1, z1], [14.7, 3.1, z1 + 0.09], 0.5, 0.5, BLACK, 20); p.box(1, 0.06, 0.04, WHITE, 14.7, 3.1, z1 + 0.1);
  const west = side([x0, z0], [x0, z1], [xm, -25]), east = side([x1, z1], [x1, z0], [xm, -25]), bay = east.len / 3;
  wall(f, west, -drop, EAVE, BRICK); wall(f, east, F, EAVE, BRICK); wall(f, east, -drop, F, PLINTH);
  for (let i = 0; i < 3; i++) {
    const e = part(east, i * bay + 0.2, (i + 1) * bay - 0.2, 0.03);
    rail(f, e, -drop, F + 0.45, 0.12, PLINTH); glazed(f, e, F + 0.45, even(e.len, 8), [0, 2.1, 3.1], ROOM, KERB, 0.06); rail(f, e, F + 3.55, F + 3.75, 0.14, WHITE);
    f.window(...at(east, [2.1, 9.2, 14.3][i]), ...east.n, 2.3, 1.75, 1.75, { frame: WHITE, fw: 0.08, bars: [0, 0], lit: 0.4 });
    f.window(...at(east, [4.9, 11, 17.2][i]), ...east.n, 5.7, 1.05, 1.05, { frame: WHITE, fw: 0.08, bars: [0, 0], lit: 0.4 });
  }
  for (let i = 0; i <= 3; i++) post(f, east, Math.min(east.len - 0.2, Math.max(0.2, i * bay)), 0.4, -drop, EAVE, 0.2, WHITE);
  for (const [a, b] of [[x0 - 0.3, xm], [xm, x1 + 0.3]]) { // sheet roof along z
    const ya = roof(Math.max(x0, a)) + (a < x0 ? -0.06 : 0), yb = roof(Math.min(x1, b)) + (b > x1 ? -0.06 : 0);
    f.quad(FELT, [a, ya + 0.22, z0 - 0.25], [b, yb + 0.22, z0 - 0.25], [b, yb + 0.22, z1 + 0.25], [a, ya + 0.22, z1 + 0.25], [0, 1, 0]);
    for (const [z, s] of [[z0 - 0.25, -1], [z1 + 0.25, 1]]) { f.quad(KERB, [a, ya, z], [b, yb, z], [b, yb + 0.22, z], [a, ya + 0.22, z], [0, 0, s]); f.quad(WHITE, [a, ya, z], [b, yb, z], [b, yb, z - s * 0.3], [a, ya, z - s * 0.3], [0, -1, 0]); }
    const x = a < x0 ? a : b, s = a < x0 ? -1 : 1, y = a < x0 ? ya : yb; f.quad(KERB, [x, y, z0 - 0.25], [x, y, z1 + 0.25], [x, y + 0.22, z1 + 0.25], [x, y + 0.22, z0 - 0.25], [s, 0, 0]); f.quad(WHITE, [x, y, z0], [x, y, z1], [x - s * 0.32, y, z1], [x - s * 0.32, y, z0], [0, -1, 0]);
  }
  p.box(1.8, 0.5, 1.8, KERB, 13.7, 8.7, -18.2); p.cyl(0.47, 0.52, 13.4, 16, RUST, 13.7, 15.2, -18.2); for (const y of [12.4, 16.6, 20.6]) p.cyl(0.55, 0.55, 0.14, 16, RUST, 13.7, y, -18.2); p.cyl(0.4, 0.47, 0.6, 16, BLACK, 13.7, 22.15, -18.2);
  p.limb([14.25, 8.8, -18.2], [14.25, 21.8, -18.2], 0.03, 0.03, STEEL, 4); // a ladder rail
  const link = rect(0, x0, -33, -16.6), le = edges(link);
  f.walls(link, -drop, 0.3, PLINTH); f.walls(link, 0.3, 2.9, BRICK); flat(f, p, link, 2.9, WHITE);
  for (const [x, w] of [[1.3, 1.5], [3.3, 1.6]]) f.window(x, le[2].a[1], 0, 1, 0.75, w, 1.5, { frame: WHITE, fw: 0.1, bars: [0, 0], lit: 0.5 });
  p.box(1.6, 1, 1.6, PLANT, 2.4, 3.7, -21); p.cyl(0.25, 0.25, 1.4, 10, ZINC, 2.4, 4, -28);
}

/** Changing rooms and foyer: once a saw-tooth roof, its valleys now filled in with sheet. */
function changingRooms(p, f, drop) {
  const N = side([-0.6, -92.5], [-45, -83.9], [-20, -60]), V = [-40.6, -47.6, -56.6, -65.4, -74.7, -84], LOW = 3.4, TOP = 4.15, FOOT_Y = -1.35, E = [];
  for (let i = 0; i < 5; i++) { const m = (V[i] + V[i + 1]) / 2; E.push([V[i], LOW], [m, TOP]); }
  E.push([V[5], LOW], [-92.5, 5]);
  for (let i = 0; i + 1 < E.length; i++) { // the river side follows the roof
    const [[a, ya], [b, yb]] = [E[i], E[i + 1]], q = (z) => -0.6 * Math.max(0, (-84 - z) / 8.5);
    f.quad(BRICK, [q(a), FOOT_Y, a], [q(b), FOOT_Y, b], [q(b), yb, b], [q(a), ya, a], [1, 0, 0]); f.quad(PLINTH, [q(a), -drop, a], [q(b), -drop, b], [q(b), FOOT_Y, b], [q(a), FOOT_Y, a], [1, 0, 0]);
    f.quad(KERB, [q(a) + 0.2, ya - 0.05, a], [q(b) + 0.2, yb - 0.05, b], [q(b) + 0.2, yb + 0.25, b], [q(a) + 0.2, ya + 0.25, a], [1, 0, 0]); f.quad(KERB, [q(a), ya - 0.05, a], [q(b), yb - 0.05, b], [q(b) + 0.2, yb - 0.05, b], [q(a) + 0.2, ya - 0.05, a], [0, -1, 0]);
    const last = i + 2 === E.length, zb = last ? -83.9 : b, yw = last ? 3.6 : yb;
    f.quad(FELT, [q(a) + 0.2, ya + 0.25, a], [q(b) + 0.2, yb + 0.25, b], [-45, yw + 0.25, zb], [-45, ya + 0.25, a], [0, 1, 0]);
  }
  for (const z of V.slice(1)) { // sheet in the old valleys, and the pipe that drains each of them
    f.quad(BOARDS, [0.04, LOW - 1.15, z - 0.5], [0.04, LOW - 1.15, z + 0.5], [0.04, LOW - 0.02, z + 1.5], [0.04, LOW - 0.02, z - 1.5], [1, 0, 0]);
    const e = side([0, z + 0.2], [0, z - 0.2], [-10, z]); f.drain(e, 0.2, p.ground(0.5, z), LOW - 0.1, { hex: SEAGREEN });
  }
  const n = 29, step = 49.5 / n;
  for (let i = 0; i < n; i++) { // the long row of cellar windows
    const z = -41.8 - step * (i + 0.5), g = p.ground(0.4, z), y = Math.max(-2.2, g + 0.25);
    if (i === 17) { f.window(0, z, 1, 0, g + 0.05, 1.05, 2.05, { glass: KERB, door: true, panes: true, frame: WHITE, fw: 0.1 }); f.block(0, z, 1, 0, 3.4, g + 2.4, g + 2.55, 1.3, SEAGREEN); continue; }
    if (-0.35 - y > 0.45) f.window(-0.6 * Math.max(0, (-84 - z) / 8.5), z, 1, 0, y, 1.38, -0.35 - y, { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.35 });
  }
  f.window(0, -69.5, 1, 0, 0.2, 0.9, 1.9, { glass: SEAGREEN, door: false, bars: [0, 0], frame: WHITE, fw: 0.06 });
  wall(f, N, FOOT_Y, (x) => 3.6 + (1.4 * (x + 45)) / 44.4, BRICK); wall(f, N, -drop, FOOT_Y, PLINTH);
  for (let i = 0; i < 4; i++) { const t = 1.9 + i * 3.2, y = Math.max(-2.3, p.ground(...at(N, t, 0.5)) + 0.2); f.window(...at(N, t), ...N.n, y, 2, 1.35, { frame: WHITE, fw: 0.1, bars: [1, 0], lit: 0.4 }); f.window(...at(N, t), ...N.n, 3.05, 1.9, 0.8, { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.4 }); }
  // Foyer: a taller strip along the west side.
  const H = 6.3, foyer = [[-61, -80.9], [-45, -83.9], [-45, -35], [-51.7, -35]], W = side(foyer[0], foyer[3], [-45, -60]);
  f.walls(foyer, -0.7, H, BRICK); f.walls(foyer, -drop, -0.7, PLINTH); flat(f, p, foyer, H, KERB);
  for (let i = 0; i < 11; i++) f.window(...at(W, 6.9 + i * 2.95), ...W.n, 2.5, 2.25, 2.55, { frame: WHITE, fw: 0.09, bars: [0, 0], lit: 0.6 });
  f.window(...at(W, 2.9), ...W.n, 3.4, 1.4, 1, { frame: WHITE, fw: 0.08, bars: [2, 0], lit: 0.3 });
  { // glass shop annexe of 2008 below the windows
    const a = [[-65.6, -78.4], [-59.9, -79.6], [-56.3, -61.3], [-62, -60.2]], [n0, , s0, w0] = edges(a), y1 = 1.75;
    f.walls(a, -drop, -1.1, PLINTH);
    for (const e of [n0, s0, w0]) { const g = Math.min(-0.9, p.ground(...at(e, e.len / 2, 0.5)) + 0.15); glazed(f, e, g, even(e.len, Math.round(e.len / 1.55)), [0, y1 - 0.7 - g], ROOM, POST, 0.1); wall(f, e, y1 - 0.7, y1, BLACK); }
    flat(f, p, a, y1, BLACK, FELT, 0.35, 0.2);
  }
  // Plant on the roof: a brick room with a one-way roof, and pale boxes round it.
  const room = rect(-27, -11.5, -62, -46), rh = (x, z) => 7.2 - ((z + 62) * 1.3) / 16;
  for (const e of edges(room)) { wall(f, e, 3, rh, PLANT); } lid(f, p.grow(room, 0.2), [-19, -54], (x, z) => rh(x, z) + 0.1, FELT);
  f.row(edges(room)[0], 3, 4.9, 1.7, 1.1, { frame: KERB, fw: 0.07, bars: [0, 0] });
  for (const [x, z, w, h, d] of [[-34, -70, 5, 2.2, 3], [-31, -62.5, 3, 1.8, 4], [-38, -56, 4, 2.6, 5], [-36, -48, 2.4, 1.6, 2.4], [-6, -51, 2.2, 1.4, 2.2], [-9, -70, 3, 1.5, 2.4], [-20, -72, 6, 1.7, 2.2], [-24, -79, 1.6, 1.3, 1.6]]) p.box(w, h + 0.6, d, PLANT, x, 3.7 + h / 2, z);
  for (const [x, z] of [[-50, -44], [-51, -70], [-49, -55]]) { p.box(1.4, 1.3, 1.4, PLANT, x, H + 0.8, z); p.box(1.8, 0.12, 1.8, KERB, x, H + 1.5, z); }
}

/** The low wing along the street: eight bays of brick between white posts, then the open porch with three posts. */
function entranceWing(p, f, drop) {
  const L = 43.7, D = 9, BACK = 13, R = 6.6, EAVE = 2.75, RIDGE = 3.7, F = -0.85, bay = 4.05, PW = L - 8 * bay, U = (u, v) => { const [x, z] = WING(u, v); return (y) => [x, y, z]; };
  const mid = WING(L / 2, 6), prof = [[0, EAVE], [R, RIDGE], [D, 3.3]], y = height(prof), PD = 5; // porch depth
  const street = side(WING(L, 0), WING(PW, 0), mid), east = side(WING(L, 0), WING(L, D), mid), back = side(WING(PW, PD), WING(0, PD), WING(5, 9)), inner = side(WING(PW, 0), WING(PW, PD), mid), west = side(WING(0, PD), WING(0, D), mid), south = side(WING(0, D), WING(L, D), WING(20, 0));
  const gable = (u, v0, v1, s) => { const n = [WING(s, 0)[0] - WING(0, 0)[0], 0, WING(s, 0)[1] - WING(0, 0)[1]]; for (const [a, b] of [[v0, Math.min(v1, R)], [Math.max(v0, R), v1]]) if (b > a) f.quad(BRICK, U(u, a)(F), U(u, b)(F), U(u, b)(y(b)), U(u, a)(y(a)), n); };
  gable(L, 0, D, 1); gable(0, PD, D, -1);
  wall(f, street, F, EAVE, BRICK); wall(f, back, F, y(PD), BRICK); wall(f, inner, F, EAVE, WHITE); wall(f, south, 2, 3.3, BRICK);
  wall(f, street, -drop, F, PLINTH); wall(f, east, -drop, F, PLINTH);
  for (let i = 0; i <= 8; i++) post(f, street, Math.min(8 * bay - 0.16, Math.max(0.16, i * bay)), 0.32, -drop, EAVE, 0.16, WHITE);
  rail(f, street, EAVE - 0.35, EAVE, 0.14, WHITE); rail(f, street, F - 0.14, F, 0.08, WHITE);
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) * bay, g = p.ground(...at(street, t, 1)), sill = Math.max(g + 0.2, -2.4), shop = i > 4 ? [3.1, 2.35] : null;
    if (shop && i !== 5) f.window(...at(street, t), ...street.n, -0.5, ...shop, { frame: KERB, fw: 0.1, bars: [i === 6 ? 2 : 1, 0], lit: 0.8 });
    else for (const k of i === 4 || i === 5 ? [1.3] : [-0.95, 0.95]) f.window(...at(street, t + k), ...street.n, 0.35, 0.95, 1.45, { frame: WHITE, fw: 0.09, bars: [0, 0], lit: 0.5 });
    if (i === 4 || i === 5) { // teak doors up a few granite steps
      const [x, z] = at(street, t - 0.7), y0 = Math.min(F, g + 1.1); f.block(x, z, ...street.n, 1.9, -drop, y0 + 2.55, 0.12, WHITE);
      f.window(...at(street, t - 0.7, 0.12), ...street.n, y0, 1.05, 2.2, { glass: TEAK_DOOR, panes: true, frame: TEAK, fw: 0.08 }); p.steps(...at(street, t - 0.7, 0.12), ...street.n, 1.5, y0, 0.5);
      if (F - 0.3 - sill > 0.35) f.window(...at(street, t + 1.2), ...street.n, sill, 1.2, F - 0.3 - sill, { frame: WHITE, fw: 0.07, bars: [0, 0], lit: 0.3 });
    } else if (F - 0.3 - sill > 0.35) for (const k of [-0.95, 0.95]) f.window(...at(street, t + k), ...street.n, sill, 1.35, F - 0.3 - sill, { frame: WHITE, fw: 0.07, bars: [0, 0], lit: 0.3 });
  }
  for (const [t, y0, w, h] of [[2.6, 0.3, 1, 1.3], [5.2, -0.1, 1.6, 2]]) f.window(...at(east, t), ...east.n, y0, w, h, { frame: WHITE, fw: 0.1, bars: [0, 0], lit: 0.6 });
  for (const t of [1.5, 3.2, 7]) { const g = p.ground(...at(east, t, 0.8)); f.window(...at(east, t), ...east.n, Math.max(-2.4, g + 0.3), 1.35, 1.15, { frame: WHITE, fw: 0.08, bars: [0, 0], lit: 0.5 }); }
  { const g = p.ground(...at(east, 5.1, 0.8)) + 0.05; f.window(...at(east, 5.1), ...east.n, g, 0.95, 2, { glass: WHITE, door: true, panes: true, frame: WHITE, fw: 0.08 }); }
  // Teak glass between the wing and the changing rooms, east and west; garage door below in the east.
  for (const [u, n] of [[L - 1.2, 1], [1.2, -1]]) {
    const e = side(WING(u, D), WING(u, BACK + 0.4), mid); wall(f, e, -drop, 0.1, n > 0 ? PLINTH : WHITE);
    glazed(f, e, 0.1, even(e.len, 4), [0, 0.6, 2.5], ROOM, KERB); rail(f, e, 2.6, 3.1, 0.08, SEAGREEN);
    if (n > 0) { const g = p.ground(...at(e, 2.2, 1)); f.window(...at(e, 2.2), ...e.n, g, 3, Math.min(2.4, -0.1 - g), { glass: DOOR, door: false, frame: KERB, bars: [0, 6], fw: 0.1 }); }
  }
  f.quad(FELT, U(1.2, D)(3.1), U(L - 1.2, D)(3.1), U(L - 1.2, BACK + 0.6)(3.1), U(1.2, BACK + 0.6)(3.1), [0, 1, 0]);
  // Roof over all of it, the porch too.
  const o = 0.45;
  for (const [a, b] of [[0, 1], [1, 2]]) {
    const [va, ya] = prof[a], [vb, yb] = prof[b], A = a ? va : va - o, B = b === 2 ? vb + 0.2 : vb;
    f.quad(FELT, U(-o, A)(ya + 0.28), U(L + o, A)(ya + 0.28), U(L + o, B)(yb + 0.28), U(-o, B)(yb + 0.28), [0, 1, 0]); f.quad(WHITE, U(-o, A)(ya), U(L + o, A)(ya), U(L + o, B)(yb), U(-o, B)(yb), [0, -1, 0]);
    for (const [u, s] of [[-o, -1], [L + o, 1]]) f.quad(SEAGREEN, U(u, A)(ya), U(u, B)(yb), U(u, B)(yb + 0.28), U(u, A)(ya + 0.28), [s, 0, 0]);
  }
  f.quad(SEAGREEN, U(-o, -o)(EAVE), U(L + o, -o)(EAVE), U(L + o, -o)(EAVE + 0.28), U(-o, -o)(EAVE + 0.28), [street.n[0], 0, street.n[1]]);
  f.quad(KERB, U(-o, D + 0.2)(3.3), U(L + o, D + 0.2)(3.3), U(L + o, D + 0.2)(3.58), U(-o, D + 0.2)(3.58), [south.n[0], 0, south.n[1]]);
  // Porch: raised floor, three posts, glass doors, broad steps to the street and a ramp along the west side.
  const deck = [WING(0, 0.3), WING(PW, 0.3), WING(PW, PD), WING(0, PD)]; p.prism(deck, -drop, F, PLINTH, CONCRETE);
  for (const u of [0.35, PW / 3, (2 * PW) / 3, PW - 0.2]) f.walls([WING(u - 0.2, 0), WING(u + 0.2, 0), WING(u + 0.2, 0.5), WING(u - 0.2, 0.5)], -drop, EAVE, WHITE);
  for (const [u, sets] of [[3, 1], [6.8, 1]]) slidingDoors(f, p, ...WING(u, PD), ...back.n, { sets, h: 2.35, metal: KERB, canopy: 0, y: F + 0.02, out: 0.2, landing: 0.3 });
  f.window(...WING(9.9, PD), ...back.n, F + 1, 1.6, 1.1, { frame: TEAK, fw: 0.08, bars: [0, 0], lit: 1 });
  for (const u of [2.2, 5.6, 9]) { const [x, z] = WING(u, 2.6); p.box(0.4, 0.06, 0.4, GLOW, x, y(2.6) - 0.05, z); }
  p.steps(...WING(PW / 2 - 0.2, 0.3), ...street.n, PW - 1.2, F, 0.4);
  { const g = p.ground(...WING(-2, 12)), n = 11, q = (u, v, h) => { const [x, z] = WING(u, v); return [x, h, z]; };
    f.quad(CONCRETE, q(0, PD - 0.2, F), q(-2, PD - 0.2, F), q(-2, 1, F), q(0, 1, F), [0, 1, 0]); f.quad(CONCRETE, q(-0.05, PD - 0.2, F), q(-2, PD - 0.2, F), q(-2, n, g), q(-0.05, n, g), [0, 1, 0]);
    f.quad(PLINTH, q(-2, 1, -drop), q(-2, PD - 0.2, -drop), q(-2, PD - 0.2, F), q(-2, 1, F), [-1, 0, 0]); f.quad(PLINTH, q(-2, PD - 0.2, -drop), q(-2, n, -drop), q(-2, n, g), q(-2, PD - 0.2, F), [-1, 0, 0]); f.quad(PLINTH, q(-2, 1, -drop), q(0, 1, -drop), q(0, 1, F), q(-2, 1, F), [street.n[0], 0, street.n[1]]);
    for (const h of [0.5, 1]) { p.limb(q(-1.95, 1, F + h), q(-1.95, PD - 0.2, F + h), 0.03, 0.03, ZINC, 6); p.limb(q(-1.95, PD - 0.2, F + h), q(-1.95, n, g + h), 0.03, 0.03, ZINC, 6); }
    for (const [v, h] of [[1, F], [PD - 0.2, F], [8, (F + g) / 2], [n, g]]) p.limb(q(-1.95, v, h), q(-1.95, v, h + 1), 0.03, 0.03, ZINC, 6); }
}

/** The caretaker's house and the pool hall of the 1980s, whose glass folds along the lawn. */
function newPool(p, f, drop) {
  const house = [[-70.4, -43], [-54, -46.4], [-51.6, -35], [-68, -31]], [n] = edges(house), H = 5.5;
  f.walls(house, 2.2, H, BRICK); f.walls(house, -drop, 2.2, PLINTH); flat(f, p, house, H, KERB);
  { const e = part(n, 0.4, n.len - 0.3, 0.45); rail(f, { ...e, a: at(n, 0.4), b: at(n, n.len - 0.3) }, -0.7, 2.3, 0.45, BOARDS); f.row(e, 6, 0.3, 1.9, 1.3, { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.5 }); f.row(n, 5, 3, 1.5, 1.4, { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.5 }); }
  const ring = [[-101, -21.7], [-68, -31], [-51.6, -35], [-45, -35], [-45, 0], [-49.2, 5.2], [-44.9, 16.1], [-46.3, 19.4], [-42.6, 28.5], [-43.9, 32.1], [-54.2, 36.1], [-57.9, 34.8], [-68.5, 38.9], [-71.9, 37.4], [-88.3, 40.9]], T = 6.9;
  edges(ring).forEach((e, i) => {
    if (i < 4 || i > 13) return; // against the other houses
    const y0 = Math.max(p.ground(...at(e, 0.1, 0.4)), p.ground(...at(e, e.len - 0.1, 0.4))) + 0.25;
    wall(f, e, -drop, T, BRICK); rail(f, e, -drop, y0, 0.06, PLINTH);
    if (e.len > 8) { glazed(f, part(e, 0.3, e.len - 0.3, 0.03), y0, even(e.len - 0.6, Math.round(e.len / 1.6)), [0, 2.2, T - 1 - y0], LIT, i < 5 ? TEAK : KERB, 0.1); }
  });
  for (let i = 0; i < 3; i++) { const [x, z] = [-83 + i * 9, 5 + i * 2]; p.box(3, 1.2, 2, PLANT, x, T + 0.7, z - 14); }
  lid(f, ring, [-70, 0], T + 0.2, FELT); f.band(ring, T - 0.6, T + 0.35, 0.3, WHITE);
}

/** The training halls: a low band of windows and grey doors, blank brick over it, two long boxes of pale sheet on top. */
function trainingHalls(p, f, drop) {
  const Q = (u0, u1, v0, v1) => [HALLS(u0, v0), HALLS(u1, v0), HALLS(u1, v1), HALLS(u0, v1)], L = 77.3, W = 45.5, B = 2.45, T = 10, O = 0.4;
  const low = Q(O, L - O, O, W), brick = Q(0, L, 0, W), le = edges(low), GAP = [43.6, 53.4];
  f.walls(low, -drop, B, FOOT); f.walls(brick, B, T, BRICK); { const [a, b, c, d] = brick.map(([x, z]) => [x, B, z]); f.quad(WHITE, a, b, c, d, [0, -1, 0]); }
  { const P = brick.map(([x, z]) => [x, T + 0.05, z]); f.quad(FELT, ...P, [0, 1, 0]); }
  f.band(brick, T - 0.16, T + 0.12, 0.05, KERB);
  for (const [a, b] of [[0, GAP[0]], [GAP[1], L]]) { const r = Q(a, b, 0, W); f.walls(r, T + 0.12, 14.7, SHEET); flat(f, p, r, 14.7, KERB, FELT, 0.08, 0.25); }
  const front = le[0], westSide = le[3], at0 = (u) => u - O;
  const band = (e, skip = () => false) => { const n = Math.round(e.len / 2.6); for (let i = 0; i < n; i++) {
    const t = (e.len * (i + 0.5)) / n, q = at(e, t), g = p.ground(...at(e, t, 0.8)); if (skip(t)) continue;
    const door = hash01(i * 7.7 + e.len) < 0.13;
    if (door) f.window(...q, ...e.n, g + 0.05, 1.7, 2.1, { glass: DOOR, door: true, bars: [1, 0], frame: DOOR, fw: 0.1 });
    else if (hash01(i * 3.1 + e.len) < 0.78) { const y0 = Math.max(0.75, g + 0.8); if (B - 0.2 - y0 > 0.5) f.window(...q, ...e.n, y0, 2.1, B - 0.2 - y0, { frame: WHITE, fw: 0.07, bars: [1, 0], lit: 0.45 }); }
    else wall(f, part(e, t - 1.1, t + 1.1, 0.03), g + 0.2, B - 0.1, DOOR);
  } };
  band(front, (t) => t > at0(40.5) && t < at0(56.5)); band(westSide);
  { const e = side(HALLS(L - O, O), HALLS(L - O, 34), HALLS(40, 20)); band(e); }
  // Porch in the middle: a square front of the same sheet on the brick, doors of glass and steel under it.
  const m = at(front, at0(48.5)), box = [HALLS(42, -2.2), HALLS(55, -2.2), HALLS(55, 0), HALLS(42, 0)], g = Math.max(0, p.ground(...at(front, at0(48.5), 1.5))) + 0.04;
  f.walls(box, 2.75, 7.9, PORCH); { const [a, b, c, d] = box, P = (y) => [a, b, c, d].map(([x, z]) => [x, y, z]); f.quad(KERB, ...P(7.9), [0, 1, 0]); f.quad(WHITE, ...P(2.75), [0, -1, 0]); }
  f.band(box, 7.75, 7.95, 0.04, KERB);
  for (const u of [-3.9, 3.9]) slidingDoors(f, p, ...at(front, at0(48.5 + u)), ...front.n, { sets: 1, h: 2.3, metal: KERB, canopy: 0, y: g, out: 0.2 });
  f.window(...m, ...front.n, g, 2, 2.2, { glass: DOOR, door: true, bars: [1, 0], frame: KERB, fw: 0.1 });
  for (const u of [44.5, 48.5, 52.5]) { const [x, z] = HALLS(u, -1.1); p.box(0.5, 0.05, 0.5, GLOW, x, 2.72, z); }
  { const e = side(HALLS(0, 0), HALLS(L, 0), HALLS(40, 20)); for (let k = 0; k < 4; k++) f.window(...at(e, 40.2), ...e.n, 10.5 + k * 0.95, 0.85, 0.8, { frame: KERB, fw: 0.05, bars: [0, 0], lit: 0.2 }); }
  { const e = side(HALLS(0, W), HALLS(L, W), HALLS(40, 20)), y = 10.6; for (const [a, b] of [[1, GAP[0] - 1], [GAP[1] + 1, L - 1]]) glazed(f, part(e, a, b, 0.03), y, even(b - a, Math.round((b - a) / 3)), [0, 3.6], UNLIT, KERB); }
}

/** The rink between the halls and the exhibition centre: long, plain, with a pale roof in a flat curve. */
function iceRink(p, f, drop) {
  const u0 = 8.4, u1 = 43.4, v0 = 45.6, v1 = 137.4, um = (u0 + u1) / 2, EAVE = 7.4, RISE = 2.3, n = 8, y = (u) => EAVE + RISE * (1 - ((u - um) / (um - u0)) ** 2);
  const P = (u, v, h) => { const [x, z] = HALLS(u, v); return [x, h, z]; }, south = [HALLS(0, 1)[0] - HALLS(0, 0)[0], 0, HALLS(0, 1)[1] - HALLS(0, 0)[1]];
  const west = side(HALLS(u0, v0), HALLS(u0, v1), HALLS(um, 90)), east = side(HALLS(u1, v0), HALLS(u1, v1), HALLS(um, 90));
  for (const e of [west, east]) { wall(f, e, -drop, EAVE, RINK); rail(f, e, -drop, 1.6, 0.05, PLINTH); rail(f, e, EAVE - 0.3, EAVE + 0.12, 0.3, WHITE); }
  for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, b = u0 + ((u1 - u0) * (i + 1)) / n;
    for (const [va, vb, hex, d] of [[v0, 67, RINK_ROOF, 0], [67, 77, FELT, -0.5], [77, v1, RINK_ROOF, 0]]) f.quad(hex, P(a, va, y(a) + 0.1 + d), P(b, va, y(b) + 0.1 + d), P(b, vb, y(b) + 0.1 + d), P(a, vb, y(a) + 0.1 + d), [0, 1, 0]);
    for (const [v, s] of [[v1, 1], [v0, -1]]) f.quad(RINK, P(a, v, -drop), P(b, v, -drop), P(b, v, y(b) + 0.1), P(a, v, y(a) + 0.1), south.map((q) => q * s));
    for (const [v, s] of [[67, 1], [77, -1]]) f.quad(WHITE, P(a, v, y(a) - 0.4), P(b, v, y(b) - 0.4), P(b, v, y(b) + 0.1), P(a, v, y(a) + 0.1), south.map((q) => q * s)); }
  for (let t = 5; t < west.len; t += 6.1) post(f, west, t, 0.3, -drop, EAVE - 0.3, 0.18, KERB);
  for (const t of [14, 47.5, 78]) { const g = p.ground(...at(west, t, 1)) + 0.04; f.window(...at(west, t, 0.05), ...west.n, g, 2.2, 2.3, { glass: DOOR, door: true, bars: [1, 0], frame: KERB, fw: 0.1, depth: 0.02 }); }
  for (let i = 0; i < 14; i++) if (i % 5 !== 2) f.window(...at(west, 8 + i * 6.1), ...west.n, 5, 3.6, 1.1, { frame: KERB, fw: 0.07, bars: [3, 0], lit: 0.8 });
}
