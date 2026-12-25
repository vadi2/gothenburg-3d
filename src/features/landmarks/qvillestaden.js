// Qvillestaden, the block between Herkulesgatan and Hisingsgatan in Brämaregården (Bornstein Lyckefors, 2018): flats round a yard on the lot of a former
// post office, whose own house still stands in the northern corner. Towards the streets brick below and five floors of ribbed zinc above, in three colours that
// change along the street as if they were houses of their own; round balconies, dormers. Towards the yard all of it is pine: galleries and two stair towers.
// Outlines and the heights of the towers: the city's base map (CC0). Roofs and dormers: the aerial photo of 2025. The look, the rhythm of windows and balconies,
// 16.4 m to the eaves: the architects' photos and drawing, used as reference only (qvillestaden in docs/reference/photos.md).
// Guesses: ground floors, doors and the walls towards the yard of the old post office; its brick is only known from the air. No signs.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, board, DOWN, field, ledge, moved, range, UP } from './boards.js';
import { edges } from './facade.js';

const RIBS = 37; // ribbed sheet, see landmark-kit.js
const GREY = { zinc: paint('#7f7a73', RIBS), brick: paint('#8b8781', 'brick'), roof: paint('#6a6f73', 'copper'), iron: paint('#5d5954', 0) };
const BLACK = { zinc: paint('#413f3e', RIBS), brick: paint('#474341', 'brick'), roof: paint('#565b60', 'copper'), iron: paint('#2f2d2c', 0) };
const BROWN = { zinc: paint('#5f4b48', RIBS), brick: paint('#63514c', 'brick'), roof: paint('#7b615c', 'copper'), iron: paint('#4d3734', 0) };
const PANE = paint('#46555f', 'pane'), LIT = paint('#4a5862', 'paneLit'), ROOM = paint('#485660', 'paneRoom'), FRAME = paint('#262423', 0), SHOP = paint('#6f7371', 'paneLit');
const SLAB = paint('#77736d', 0), PINE = paint('#9c8468', 'wood'), PINE_DARK = paint('#7a6650', 'wood'), CONCRETE = paint('#a09a90', 0), LID = paint('#74797e', 'roofing');
const OLD = paint('#9b917a', 'brick'), OLD_TRIM = paint('#8d8468', 0), GRAVEL = paint('#aaa598', 'roofing'), WHITE = paint('#e4e5e2', 0), PALE = paint('#a4b0b4', 'roofing');

const BRICK = 3, STOREY = 2.68, EAVES = 16.4, RIDGE = 19.3, HALF = 4.8; // m; HALF: from the street to the ridge
// Local frame: metres east and south of the southern corner. The three street fronts, each from its first corner on, and how deep their wings are.
const S = [0, 0], E = [28.5, -38.6], N = [6.4, -58.2], W = [-48.1, -45.3];
const front = (a, b, out) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], s = u[1] * out[0] - u[0] * out[1] > 0 ? 1 : -1; return Object.assign(board(a, u, [u[1] * s, -u[0] * s]), { a, b, len }); };
const SE = front(S, E, [1, 1]), NE = front(E, N, [1, -1]), SW = front(S, W, [-1, 1]);
SE.deep = 9.5; NE.deep = 12; SW.deep = 10.5;
/** Where the line `d` metres behind front P crosses the line `e` metres behind front Q, at height y. */
function cross(P, d, Q, e, y) {
  const [px, , pz] = P(0, 0, -d), [qx, , qz] = Q(0, 0, -e), [ux, , uz] = P.u, [vx, , vz] = Q.u, t = ((qx - px) * vz - (qz - pz) * vx) / (ux * vz - uz * vx);
  return [px + ux * t, y, pz + uz * t];
}
const flat = ([x, , z], P) => (x - P.a[0]) * P.u[0] + (z - P.a[1]) * P.u[2]; // metres along a front

const NARROW = 50.8; // m along the south-western front, where the wing gets narrower
const FRONTS = [
  { P: SE, parts: [[0, 24, GREY], [24, SE.len, BLACK]], balcony: [3.2, 11.2, 16.2, 21.6, 26.6, 31.4, 36.2, 44.9], window: [7.7, 40.2], dormers: [11.4, 17.7, 30.1, 36.4], wide: [[41.8, 46.6]], none: [44.9] },
  { P: NE, parts: [[0, 10.7, BLACK], [10.7, NE.len, BROWN]], balcony: [7.9, 16.8, 25.7], window: [3.3, 12.7, 21.5], dormers: [6.3, 14.4, 22.5], wide: [[2.4, 8.2]], gates: [[19.8, 23.1]], none: [3.3, 7.9, 21.5] },
  { P: SW, parts: [[0, 9.55, GREY], [9.55, 39.4, BROWN], [39.4, SW.len, BLACK]], french: [2.4, 13.6, 21.1, 27.8, 34.5, 41.3, 48.6, 56, 63.3], window: [7.2, 17.3, 24.5, 31.1, 37.9, 44.6, 52.3, 59.6], dormers: [16.6, 21.4, 29.9, 35, 43.7, 48.6], wide: [[1.6, 6.8]], gates: [[39.8, 42.8]], none: [2.4, 7.2, 41.3] },
];

/** A pane with its dark frame; two leaves for a French window. */
function pane(f, P, t, y, w, h, leaves, seed, d = 0) {
  const r = hash01(seed * 13.7 + t * 3.1 + y * 7.3), hex = r < 0.35 ? LIT : r < 0.6 ? ROOM : PANE, l = w / leaves;
  field(f, P, FRAME, t - w / 2 - 0.07, t + w / 2 + 0.07, y - 0.04, y + h + 0.07, d + 0.02);
  for (const i of range(leaves)) field(f, P, hex, t - w / 2 + i * l + 0.04, t - w / 2 + (i + 1) * l - 0.04, y + 0.05, y + h, d + 0.035);
}

// Half of a balcony seen from above: metres from its middle and out of the wall.
const ROUND = [[2, 0], [2, 0.85], [1.88, 1.25], [1.6, 1.55], [1.2, 1.65]], OUTLINE = [...ROUND, ...ROUND.map(([t, d]) => [-t, d]).reverse()];
function balcony(f, P, t, y, iron) {
  const q = f.fine, V = ([a, d], h, more = 0) => P(t + a * (1 + more / 2), h, d + (d > 0 ? more : 0));
  range(OUTLINE.length - 1).forEach((i) => {
    const a = OUTLINE[i], b = OUTLINE[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [b[1] - a[1], a[0] - b[0]]; // o: out of the outline, along the wall and away from it
    const n = P.u.map((v, k) => v * o[0] + P.n[k] * o[1]), inside = n.map((v) => -v);
    f.quad(iron, V(a, y - 0.2), V(b, y - 0.2), V(b, y), V(a, y), n);
    for (const [h, dir, hex] of [[y, UP, SLAB], [y - 0.2, DOWN, SLAB]]) f.tri(hex, V(a, h), V(b, h), P(t, h, 0), dir);
    q.quad(iron, V(a, y + 1.06, 0.1), V(b, y + 1.06, 0.1), V(b, y + 1.12, 0.1), V(a, y + 1.12, 0.1), n);
    q.quad(iron, V(a, y + 1.06, 0.04), V(b, y + 1.06, 0.04), V(b, y + 1.12, 0.04), V(a, y + 1.12, 0.04), inside);
    q.quad(iron, V(a, y + 1.12, 0.1), V(b, y + 1.12, 0.1), V(b, y + 1.12, 0.04), V(a, y + 1.12, 0.04), UP);
    const bars = Math.max(1, Math.round(len / 0.16)), at = (k) => [a[0] + ((b[0] - a[0]) * k) / bars, a[1] + ((b[1] - a[1]) * k) / bars], s = 0.03 / len;
    for (const k of range(bars)) { // each bar bends outwards, and shows from both sides
      const c = at(k), e = at(k + s * bars);
      for (const m of [n, inside]) q.quad(iron, V(c, y, 0), V(e, y, 0), V(e, y + 1.06, 0.1), V(c, y + 1.06, 0.1), m);
    }
  });
}

/** A box on the roof: its front `d0` metres behind the wall that P stands for, a flat top back to `d1`, sides down to the slope. */
function box(f, P, t0, t1, d0, d1, top, slope, wall, roof) {
  field(f, P, wall, t0, t1, slope(d0), top, -d0);
  f.quad(roof, P(t0, top, -d0), P(t1, top, -d0), P(t1, top, -d1), P(t0, top, -d1), UP);
  for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(wall, P(t, slope(d0), -d0), P(t, top, -d0), P(t, top, -d1), P(t, slope(d1), -d1), P.u.map((v) => v * s));
  ledge(f, P, FRAME, t0 - 0.06, t1 + 0.06, top - 0.08, top + 0.05, -d0 + 0.1, -d0);
}
const street = (d) => EAVES + ((RIDGE - EAVES) * d) / HALF;

function streetFront(f, { P, parts, balcony: round = [], french = [], window, dormers, wide = [], gates = [], none }, seed) {
  const colour = (t) => parts.find(([, end]) => t < end)[2];
  for (const [a, b, c] of parts) { field(f, P, c.brick, a, b, 0.25, BRICK); field(f, P, c.zinc, a, b, BRICK, EAVES); ledge(f, P, c.iron, a, b, BRICK - 0.06, BRICK + 0.04, 0.05); ledge(f, P, c.iron, a, b, EAVES - 0.1, EAVES + 0.06, 0.12); }
  for (const t of [...round, ...french, ...window]) {
    const tall = !window.includes(t);
    for (const k of range(5)) {
      const y = BRICK + 0.1 + k * STOREY;
      pane(f, P, t, tall ? y : y + 0.75, tall ? 1.85 : 1.45, tall ? 2.2 : 1.45, tall ? 2 : 1, seed + k);
      if (round.includes(t)) balcony(f, P, t, y, colour(t).iron);
      else if (tall) { ledge(f.fine, P, colour(t).iron, t - 1, t + 1, y + 1.02, y + 1.08, 0.12, 0.08); for (const i of range(14)) field(f.fine, P, colour(t).iron, t - 0.98 + i * 0.15, t - 0.95 + i * 0.15, y - 0.02, y + 1.02, 0.1); }
    }
    if (!none.includes(t)) pane(f, P, t, 0.3, 1.85, 2.35, hash01(t) < 0.3 ? 2 : 1, seed + 9);
  }
  for (const [a, b] of wide) { field(f, P, FRAME, a - 0.08, b + 0.08, 0.25, 2.75, 0.02); const n = Math.round((b - a) / 1.6), w = (b - a) / n; for (const i of range(n)) field(f, P, SHOP, a + i * w + 0.05, a + (i + 1) * w - 0.05, 0.3, 2.65, 0.035); }
  for (const [a, b] of gates) { field(f, P, FRAME, a, b, 0.05, 2.7, 0.02); for (let t = a + 0.1; t < b - 0.1; t += 0.2) field(f.fine, P, SLAB, t, t + 0.06, 0.1, 2.6, 0.04); }
  for (const t of dormers) { const c = colour(t); box(f, P, t - 1.4, t + 1.4, 0.35, 3.4, 18.45, street, c.roof, c.roof); pane(f, moved(P, -0.35), t, 16.95, 1.2, 1.2, 1, seed); }
}

/** The side towards the yard, all of pine: a gallery along every floor with doors and windows behind it. `Y` stands on the yard's wall and looks into the yard. */
function yardFront(f, Y, t0, t1, corners, boxes, deep, seed) {
  const slope = (d) => EAVES + ((RIDGE - EAVES) * d) / deep; // `deep`: from the yard to the ridge
  const [a, b] = [t0 + (corners[0] ? 1.52 : 0), t1 - (corners[1] ? 1.52 : 0)]; // where galleries meet in a corner of the yard, no parapet runs across the other one
  field(f, Y, PINE, t0, t1, 0, EAVES);
  for (const k of range(6)) {
    const y = k ? BRICK + 0.1 + (k - 1) * STOREY : 0.1;
    for (let t = t0 + 1.6, i = 0; t < t1 - 1.2; t += 2.7, i++) pane(f, Y, t, i % 2 ? y : y + 0.8, i % 2 ? 1 : 1.5, i % 2 ? 2.1 : 1.3, 1, seed + k);
    if (!k) continue;
    ledge(f, Y, PINE_DARK, t0, t1, y - 0.25, y, 1.56);
    for (const [d, n] of [[1.6, Y.n], [1.52, Y.n.map((v) => -v)]]) f.quad(PINE, Y(a, y - 0.3, d), Y(b, y - 0.3, d), Y(b, y + 1.1, d), Y(a, y + 1.1, d), n);
    f.quad(PINE, Y(a, y + 1.1, 1.52), Y(b, y + 1.1, 1.52), Y(b, y + 1.1, 1.6), Y(a, y + 1.1, 1.6), UP);
  }
  for (let t = t0 + 2.8; t < t1 - 0.5; t += 5.4) { const [x, , z] = Y(t, 0, 1.2); for (const s of [1, -1]) f.block(x + Y.n[0] * (s < 0 ? 0.25 : 0), z + Y.n[2] * (s < 0 ? 0.25 : 0), s * Y.n[0], s * Y.n[2], 0.25, 0, BRICK + 4 * STOREY - 0.1, 0.25, CONCRETE); }
  for (const [t, w, c] of boxes) { box(f, Y, t - w / 2, t + w / 2, 1.2, deep - 0.05, RIDGE - 0.02, slope, PINE, c.roof); for (const s of [-1, 1]) pane(f, moved(Y, -1.2), t + (s * w) / 4, 17.05, w / 4, 1.9, 1, seed + t); }
}

function flats(p, f, drop) {
  // Walls below the ground, for the slope of the streets.
  for (const { P } of FRONTS) field(f, P, SLAB, 0, P.len, -drop, 0.25, 0);
  FRONTS.forEach((front, i) => streetFront(f, front, i + 1));

  // The roof: the south-eastern wing runs through to a gable on Hisingsgatan's side; at the eastern corner two slopes meet; the third wing runs into the first.
  const G = cross(SE, HALF, SW, 0, RIDGE), A = cross(SE, SE.deep, SW, 0, EAVES), M = cross(SE, HALF, SW, HALF, RIDGE), R = cross(SE, HALF, NE, HALF, RIDGE);
  const inS = cross(SE, SE.deep, SW, SW.deep, EAVES), inE = cross(SE, SE.deep, NE, NE.deep, EAVES), mid = 24, gable = SW.n;
  f.quad(GREY.roof, SE(0, EAVES), SE(mid, EAVES), SE(mid, RIDGE, -HALF), G, UP); f.quad(BLACK.roof, SE(mid, EAVES), SE(SE.len, EAVES), R, SE(mid, RIDGE, -HALF), UP);
  f.tri(GREY.zinc, SW(0, EAVES), A, G, gable); f.tri(GREY.roof, G, M, A, UP); f.quad(GREY.roof, M, R, inE, inS, UP);
  { const t = 10.7, a = NE(t, EAVES), b = NE(t, RIDGE, -HALF), l = NE.len; // north-eastern wing, its end above the old house
    f.quad(BLACK.roof, NE(0, EAVES), a, b, R, UP); f.quad(BROWN.roof, a, NE(l, EAVES), NE(l, RIDGE, -HALF), b, UP); f.quad(BROWN.roof, R, NE(l, RIDGE, -HALF), NE(l, EAVES, -NE.deep), inE, UP);
    f.quad(BROWN.zinc, NE(l, -drop), NE(l, EAVES), NE(l, EAVES, -NE.deep), NE(l, -drop, -NE.deep), NE.u); f.tri(BROWN.zinc, NE(l, EAVES), NE(l, RIDGE, -HALF), NE(l, EAVES, -NE.deep), NE.u); }
  { const t = 39.4, l = SW.len, w = 6.5, low = 18.3;
    f.quad(BROWN.roof, A, SW(t, EAVES), SW(t, RIDGE, -HALF), M, UP); f.quad(BLACK.roof, SW(t, EAVES), SW(l, EAVES), SW(l, RIDGE, -HALF), SW(t, RIDGE, -HALF), UP);
    f.quad(BROWN.roof, M, SW(t, RIDGE, -HALF), SW(t, EAVES, -SW.deep), inS, UP); f.quad(BLACK.roof, SW(t, RIDGE, -HALF), SW(NARROW, RIDGE, -HALF), SW(NARROW, EAVES, -SW.deep), SW(t, EAVES, -SW.deep), UP);
    f.quad(BLACK.roof, SW(NARROW, RIDGE, -HALF), SW(l, RIDGE, -HALF), SW(l, low, -w), SW(NARROW, low, -w), UP);
    f.quad(BLACK.zinc, SW(NARROW, -drop, -w), SW(l, -drop, -w), SW(l, low, -w), SW(NARROW, low, -w), SW.n.map((v) => -v)); // seen from the yard
    f.quad(BLACK.zinc, SW(l, -drop), SW(l, EAVES), SW(l, low, -w), SW(l, -drop, -w), SW.u); f.tri(BLACK.zinc, SW(l, EAVES), SW(l, RIDGE, -HALF), SW(l, low, -w), SW.u);
    f.quad(BLACK.zinc, SW(NARROW, -drop, -HALF), SW(NARROW, RIDGE, -HALF), SW(NARROW, EAVES, -SW.deep), SW(NARROW, -drop, -SW.deep), SW.u); }

  // The yard.
  const yard = (P) => { const [x, , z] = P(0, 0, -P.deep); return board([x, z], [P.u[0], P.u[2]], [-P.n[0], -P.n[2]]); };
  const ySE = yard(SE), yNE = yard(NE), ySW = yard(SW);
  yardFront(f, ySE, flat(inS, SE), flat(inE, SE), [1, 1], [[17.2, 4.6, GREY], [31.8, 4.6, BLACK]], SE.deep - HALF, 11);
  yardFront(f, yNE, flat(inE, NE), NE.len, [1, 0], [[14, 4.6, BROWN], [20.4, 4.6, BROWN], [26.4, 4.6, BROWN]], NE.deep - HALF, 12);
  yardFront(f, ySW, flat(inS, SW), NARROW, [1, 0], [[18.7, 7.4, BROWN], [32.9, 8, BROWN], [47, 7.4, BLACK]], SW.deep - HALF, 13);
  for (const [ring, top] of [[[[0.9, -24.6], [-4.2, -29.3], [-0.1, -33.8], [5, -29.1]], 21.5], [[[-23.1, -43.4], [-26.7, -46.8], [-21.9, -51.9], [-18.3, -48.5]], 18]]) {
    f.walls(ring, -drop, top, PINE); f.quad(LID, ...ring.map(([x, z]) => [x, top, z]), UP); f.band(ring, top - 0.12, top + 0.06, 0.05, FRAME);
    for (const e of edges(ring)) { const P = along(e); for (let y = 0.3; y < top - 0.4; y += 0.45) field(f.fine, P, PINE_DARK, 0.3, e.len - 0.3, y, y + 0.16, 0.03); }
  }
  for (const k of range(5)) { const y = BRICK + 0.1 + k * STOREY; ledge(f, ySE, PINE_DARK, 21.8, 24.2, y - 0.25, y, 4.3, 1.6); ledge(f, ySW, PINE_DARK, 47.8, 50, y - 0.25, y, 5.3, 1.6); }
}

// The old post office: 3 rows of 13 windows towards the north-west, blank fields at the corners; a lower wing along Herkulesgatan's side.
const TALL = [[-7.9, -67.5], [-32.2, -41.9], [-41.8, -50.9], [-18.3, -75.7]], WING = [[-3.7, -47], [-16.4, -58.9], [-7.9, -67.5], [4.6, -55.7]];
function post(p, f, drop) {
  for (const [ring, top, roof] of [[TALL, 13, GRAVEL], [WING, 9.2, PALE]]) { f.walls(ring, -drop, top, OLD); f.quad(roof, ...ring.map(([x, z]) => [x, top - 0.02, z]), UP); f.band(ring, top - 0.25, top + 0.08, 0.06, OLD_TRIM); f.band(ring, -drop, 0.4, 0.04, OLD_TRIM); }
  f.quad(WHITE, [-12.4, 13.02, -70.9], [-8.2, 13.02, -67.2], [-19.9, 13.02, -55.3], [-24.3, 13.02, -58.4], UP);
  const link = [[-39.1, -48.5], [-40.4, -46.9], [-38.7, -45.4], [-37.4, -46.9]]; f.walls(link, -drop, 3, OLD); f.quad(PALE, ...link.map(([x, z]) => [x, 3, z]), UP); // closes the alley; its height is a guess
  const rows = (e, first, n, pitch, list) => { const P = along(e); for (const i of range(n)) for (const y of list) pane(f, P, first + i * pitch, y, 1.35, 1.35, 1, 21 + y); };
  const [yard, , west, north] = edges(TALL);
  rows(west, 4.4, 13, (west.len - 8.8) / 12, [1.2, 4.7, 7.7, 10.7]); rows(north, 1.6, 6, (north.len - 3.2) / 5, [1.2, 4.7, 7.7, 10.7]); rows(yard, 20, 6, 2.3, [4.7, 7.7, 10.7]);
  const [inner, , street] = edges(WING); rows(street, 1.6, 7, (street.len - 3.2) / 6, [1.2, 4.7]); rows(inner, 1.6, 7, (inner.len - 3.2) / 6, [1.2, 4.7]);
}

export default [
  { name: 'Qvillestaden, Herkulesgatan', origin: [-1168.8, -1003.3], heading: 0, at: [-1183.6, -1024.1], door: [16, -18], fine: true, build(p, f, drop) { flats(p, f, drop); post(p, f, drop); },
    solids: [[[14.2, -35.2], [17.8, -40.1], [16.4, -41.3], [12.8, -36.5]], [[-5.2, -12], [-2, -16.3], [-0.6, -15.1], [-3.8, -10.8]]], // two slots between the outlines of the data
    also: [[-1150.2, -1036.8], [-1209, -1046], [-1168.4, -1032.5], [-1191.3, -1051], [-1174.6, -1060.6], [-1193.8, -1062]] },
];
