// The other old houses moved to Slottsskogen: Dalslandsstugan, grey, from Steneby; Hallandsgården, red, from Lindome; Gräfsnäsgården, long and red, with its low house beside
// the round lawn. Outlines from the map, chimneys and porch from the city's aerial photo of 2025, doors and windows from photos (looked at only), heights measured in them.
// docs/reference/korsvagen-liseberg-orgryte.md. Guesses: the backs of Dalslandsstugan and Hallandsgården, Gräfsnäsgården's east end, the shed west of Dalslandsstugan.
// Local frames: x along the ridge, z out of the front.
import { paint } from '../../core/landmark-kit.js';
import { DOWN, range, UP } from './boards.js';
import { edges, rect, wall } from './facade.js';
import { chimney, corners, FIELDSTONE, flagpole, gabled, IRON, leanTo, millstoneTable, plankDoor } from './old-timber.js';

const RED = paint('#83382b', 'battens'), RED_BOARD = paint('#7c3529', 0), GREY = paint('#777a74', 'battens'), GREY_BOARD = paint('#6c6f69', 0), WHITE = paint('#e2e0d8', 0), SOFFIT = paint('#a9a49a', 0);
const TILE = paint('#a55f42', 'tile'), OLD_TILE = paint('#8f5f49', 'tile'), LIME = paint('#dfdcd4', 0), SHEET = paint('#4b4c4d', 0), STONE = paint('#86827a', 'granite');
const DOOR_GREY = paint('#5a6062', 'wood'), DOOR_GREEN = paint('#6d8478', 'wood'), DOOR_BROWN = paint('#54453a', 'wood'), BLUE_GREY = paint('#5c6f78', 0), SILVER = paint('#8d8f8a', 'wood');

export default [
  { name: 'Dalslandsstugan', at: [-1008, 2417.9], also: [[-1013.6, 2418]], origin: [-1008.05, 2417.95], heading: 92, door: [3.4, 4], fine: true, build: dalsland, fences: [rect(-9.6, -7.8, -3.2, -1.4), rect(-8.15, -7.85, 1.6, 1.9)] },
  { name: 'Hallandsgården', at: [-1041, 2479.3], origin: [-1041, 2479.35], heading: -62.4, door: [1.2, 5.4], fine: true, build: halland, solids: [rect(-6.5, -4.7, 3.6, 4.9), rect(0.3, 2.1, 3.6, 4.9)], fences: [rect(3.6, 5.4, 7.2, 9)] },
  { name: 'Gräfsnäsgården', at: [-1030, 2250.7], origin: [-1030, 2250.7], heading: 214.1, door: [0.7, 7.4], fine: true, build: manor },
  { name: "Gräfsnäsgården's low house", at: [-1021.5, 2228.3], also: [[-1026.8, 2220.1]], origin: [-1021.45, 2228.3], heading: -56, door: [2.1, 4.9], fine: true, build: lowHouse },
];

/** A window with crosswise bars in a pale frame that stands out from the boards. */
const pane = (f, x, z, nx, nz, y, w, h, bars = [1, 1], frame = WHITE) => { f.fine.window(x, z, nx, nz, y, w, h, { frame, fw: 0.1, out: 0.06, depth: 0.08, bars, thick: 0.018, lit: 0.6 }); f.fine.block(x, z, nx, nz, w + 0.32, y + h + 0.1, y + h + 0.15, 0.12, frame); };
/** A flat stone before a door, its top at `y`. */
function slab(f, x, z, w, d, y, ground) {
  f.walls(rect(x - w / 2, x + w / 2, z, z + d), Math.min(ground(x - w / 2, z + d), ground(x + w / 2, z + d)) - 0.3, y, STONE);
  f.quad(STONE, [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + d], [x - w / 2, y, z + d], UP);
}

/** x points north, z east. */
function dalsland(p, f, drop, ground) {
  const foot = -drop - 0.3, x = [-5.65, 5.65], z = [-3.65, 3.65], eave = 4.35, ring = rect(...x, ...z);
  gabled(f, { x, z, foot, eave, ridge: 6.35, wall: GREY, roof: OLD_TILE, verge: GREY_BOARD, over: 0.35, ends: [0.4, 0.4] });
  corners(f, ring, foot, eave, 0.17, GREY_BOARD); f.band(ring, foot, 0.14, 0.03, FIELDSTONE);
  chimney(f, -1.9, 0, 5.4, 7.35, [0.45, 0.38], [0.45, 0.38], LIME, SHEET);
  for (const u of [-3.7, 3.2]) pane(f, u, z[1], 0, 1, 3.05, 0.72, 0.95, [1, 2]);
  pane(f, -3.7, z[1], 0, 1, 0.95, 0.85, 1.05, [2, 2]); plankDoor(f, 3.4, z[1], 0, 1, 0.16, 0.95, 1.85, DOOR_BROWN, GREY_BOARD); slab(f, 3.4, z[1], 1.6, 0.9, 0.14, ground);
  for (const y of [0.95, 3.05]) pane(f, x[0], -0.55, -1, 0, y, 0.95, 1.02, [2, 2]);
  for (const y of [0.95, 3.05]) pane(f, x[1], 0.4, 1, 0, y, 0.95, 1.02, [2, 2]);
  for (const u of [-1, 3.2]) pane(f, u, z[0], 0, -1, 3.28, 0.75, 0.8, [1, 2]);
  // The low shed behind, its roof falling away from the house.
  leanTo(f, { x: [-5.4, 5], z: [-6.45, -3.95], foot: foot - 0.4, low: 2.6, high: 2.95, wall: GREY, roof: SHEET, edge: GREY_BOARD, over: 0.3 });
  plankDoor(f, -5.4, -5.2, -1, 0, ground(-5.4, -5.2) + 0.08, 0.85, 1.6, SILVER, GREY_BOARD);
  flagpole(p, -8, 1.75, ground(-8, 1.75), 10, WHITE, IRON); millstoneTable(p, f, -8.7, -2.3, ground(-8.7, -2.3));
}

/** x points south, z west, to the path. */
function halland(p, f, drop, ground) {
  const foot = -drop - 0.4, x = [-8.3, 8.3], z = [-3.65, 3.65], eave = 3.1, ridge = 5.7, ring = rect(...x, ...z);
  gabled(f, { x, z, foot, eave, ridge, wall: RED, roof: TILE, verge: WHITE, edge: RED_BOARD, under: SOFFIT, over: 0.35, ends: [0.4, 0.4] });
  corners(f, ring, foot, eave, 0.17, RED_BOARD); f.band(ring, foot, 0.1, 0.04, FIELDSTONE);
  chimney(f, -2.7, 0.1, 4.7, 6.65, [0.5, 0.42], [0.5, 0.42], LIME, SHEET);
  for (const [u, w] of [[-7.4, 0.7], [-1.6, 0.8], [5.1, 1.15]]) pane(f, u, z[1], 0, 1, 0.95, w, 1.15, [w > 1 ? 2 : 1, 1]);
  pane(f, -1.6, z[1], 0, 1, 2.34, 0.7, 0.34, [2, 0]);
  for (const s of [-1, 1]) { for (const v of [-1.5, 1.5]) pane(f, s * x[1], v, s, 0, 0.95, 0.85, 1.1); pane(f, s * x[1], 0.2, s, 0, 3.25, 0.8, 1.05); }
  for (const u of [-5.6, -1.2, 2.6, 6]) pane(f, u, z[0], 0, -1, 0.95, 0.85, 1.1);
  for (const u of [-5.6, 1.2]) porch(f, u, z[1], ground);
  millstoneTable(p, f, 4.5, 8.1, ground(4.5, 8.1)); // on the grass before the house
}

/** Hallandsgården's porch: a small gable, its front cut out to the shape of a keyhole, the blue-grey door inside. */
function porch(f, x, z0, ground) {
  const w = 0.88, deep = 1.25, z = z0 + deep, eave = 2.05, ridge = 3.05, foot = ground(x, z) - 0.3, floor = 0.12, over = 0.14, a = x - w, b = x + w;
  for (const [u, s] of [[a, -1], [b, 1]]) { f.quad(RED, [u, foot, z0], [u, foot, z], [u, eave, z], [u, eave, z0], [s, 0, 0]); f.quad(BLUE_GREY, [u - s * 0.07, foot, z0], [u - s * 0.07, foot, z - 0.07], [u - s * 0.07, eave, z - 0.07], [u - s * 0.07, eave, z0], [-s, 0, 0]); }
  f.quad(STONE, [a, floor, z0], [b, floor, z0], [b, floor, z], [a, floor, z], UP); slab(f, x, z, 1.5, 0.45, floor - 0.02, ground);
  const R = 0.56, cy = 1.55, neck = 0.44, start = -Math.asin(Math.sqrt(1 - (neck / R) ** 2)), arc = range(17).map((i) => { const q = start + ((Math.PI - 2 * start) * i) / 16; return [Math.cos(q) * R, cy + Math.sin(q) * R]; }), hole = [[neck, floor], ...arc, [-neck, floor]]; // from the right foot over the top to the left
  const rim = hole.map(([u, y]) => { if (y < cy - 0.2) return [Math.sign(u) * w, y]; const k = w / Math.max(Math.abs(u), 1e-6), up = eave + (ridge - eave) * (1 - Math.abs(u) / w); return Math.abs(u) > 0.45 ? [Math.sign(u) * w, Math.min(eave, cy + (y - cy) * k)] : [u, up]; });
  for (let i = 0; i + 1 < hole.length; i++) {
    f.quad(RED, [x + hole[i][0], hole[i][1], z], [x + hole[i + 1][0], hole[i + 1][1], z], [x + rim[i + 1][0], rim[i + 1][1], z], [x + rim[i][0], rim[i][1], z], [0, 0, 1]);
    const [u, y] = hole[i], [v, q] = hole[i + 1], mu = -(u + v) / 2, my = cy - (y + q) / 2;
    f.quad(RED_BOARD, [x + u, y, z], [x + v, q, z], [x + v, q, z - 0.09], [x + u, y, z - 0.09], [mu, my, 0]);
  }
  for (const s of [-1, 1]) f.quad(RED, [x + s * neck, foot, z], [x + s * w, foot, z], [x + s * w, floor, z], [x + s * neck, floor, z], [0, 0, 1]);
  const drop = ((ridge - eave) / w) * 0.22, zz = z + over;
  for (const s of [-1, 1]) {
    const e = x + s * (w + 0.22), y = eave - drop;
    f.quad(TILE, [e, y + 0.1, z0], [e, y + 0.1, zz], [x, ridge + 0.1, zz], [x, ridge + 0.1, z0 - 0.3], UP); f.quad(SOFFIT, [e, y, z0], [e, y, zz], [x, ridge, zz], [x, ridge, z0], DOWN);
    f.quad(WHITE, [e, y - 0.12, zz + 0.01], [x, ridge - 0.12, zz + 0.01], [x, ridge + 0.13, zz + 0.01], [e, y + 0.13, zz + 0.01], [0, 0, 1]); f.quad(WHITE, [e, y - 0.04, z0], [e, y - 0.04, zz], [e, y + 0.1, zz], [e, y + 0.1, z0], [s, 0, 0]);
  }
  plankDoor(f, x, z0, 0, 1, floor, 0.9, 1.85, BLUE_GREY, RED_BOARD);
}

/** x points west, z north-west, to the round lawn. */
function manor(p, f, drop, ground) {
  const foot = -drop - 0.4, x = [-11.2, 11.2], z = [-4.45, 4.45], eave = 4.75, ridge = 7.25, ring = rect(...x, ...z);
  gabled(f, { x, z, foot, eave, ridge, wall: RED, roof: OLD_TILE, verge: WHITE, edge: RED_BOARD, under: SOFFIT, over: 0.4, ends: [0.4, 0.4] });
  f.band(ring, foot, 0.14, 0.04, FIELDSTONE);
  corners(f, ring, foot, eave, 0.55, WHITE, 0.08); // broad white boards on the corners, and one in the middle of each gable
  for (const s of [-1, 1]) f.block(s * x[1], 0, s, 0, 0.42, foot, 4.6, 0.08, WHITE);
  for (const u of [-5, 0.5]) f.block(u, z[0], 0, -1, 0.2, foot, eave, 0.05, RED_BOARD);
  for (const u of [-7.6, -3.1, 5.6]) chimney(f, u, u < -5 ? -0.5 : 0, 6.3, 8.1, [0.42, 0.42], [0.42, 0.42], SHEET, SHEET);
  const AXES = [-8.6, -2.1, 3.6, 8.5];
  for (const u of AXES) { pane(f, u, z[1], 0, 1, 3.35, 0.8, 0.95); pane(f, u, z[1], 0, 1, 0.95, u === -2.1 ? 0.7 : 1, 1.3); }
  for (const s of [-1, 1]) for (const v of [-2.3, 2.3]) { pane(f, s * x[1], v, s, 0, 3.35, 0.8, 1); pane(f, s * x[1], v, s, 0, 0.95, 0.95, 1.3); }
  for (const u of [7.8, 3.4, -3.3, -8.6]) pane(f, u, z[0], 0, -1, 3.35, 0.8, 0.95);
  for (const u of [3.7, 1.9, -3.3, -8.7]) pane(f, u, z[0], 0, -1, 1.15, 0.85, 1.15);
  for (const u of [7.8, -6.6]) plankDoor(f, u, z[0], 0, -1, ground(u, z[0]) + 0.1, 1, 1.95, DOOR_GREY, WHITE);
  // The porch: a low white gable on posts over a floor of stone, a red parapet on both sides of the steps.
  const c = 0.7, half = 2.35, z1 = 6.93, floor = 0.32, top = 2.75, deck = rect(c - half, c + half, z[1], z1);
  f.walls(deck, foot - 0.3, floor, STONE); f.quad(STONE, ...deck.map(([a, b]) => [a, floor, b]), UP); p.steps(c, z1, 0, 1, 2.2, floor, 0.35);
  plankDoor(f, c, z[1], 0, 1, floor, 1.05, 2, DOOR_GREEN, WHITE);
  for (const s of [-1, 1]) {
    for (const v of [z[1] + 0.12, z1 - 0.1]) p.box(0.14, top - floor, 0.14, WHITE, c + s * (half - 0.08), (top + floor) / 2, v);
    p.box(0.14, top - floor, 0.14, WHITE, c + s * 1.15, (top + floor) / 2, z1 - 0.1);
    p.box(1.12, 0.85, 0.08, RED_BOARD, c + s * 1.75, floor + 0.43, z1 - 0.1); p.box(0.08, 0.85, z1 - z[1] - 0.2, RED_BOARD, c + s * (half - 0.08), floor + 0.43, (z1 + z[1]) / 2);
    p.box(1.12, 0.06, 0.14, WHITE, c + s * 1.75, floor + 0.88, z1 - 0.1); p.box(0.14, 0.06, z1 - z[1] - 0.2, WHITE, c + s * (half - 0.08), floor + 0.88, (z1 + z[1]) / 2);
    const e = c + s * (half + 0.3), y = top, peak = top + 0.78, zz = z1 + 0.3;
    f.quad(OLD_TILE, [e, y + 0.12, z[1]], [e, y + 0.12, zz], [c, peak + 0.12, zz], [c, peak + 0.12, z[1]], UP); f.quad(SOFFIT, [e, y, z[1]], [e, y, zz], [c, peak, zz], [c, peak, z[1]], DOWN);
    f.quad(WHITE, [e, y - 0.08, zz + 0.01], [c, peak - 0.1, zz + 0.01], [c, peak + 0.15, zz + 0.01], [e, y + 0.15, zz + 0.01], [0, 0, 1]); f.quad(WHITE, [e, y - 0.06, z[1]], [e, y - 0.06, zz], [e, y + 0.12, zz], [e, y + 0.12, z[1]], [s, 0, 0]);
  }
  f.quad(WHITE, [c - half, top - 0.16, z1], [c + half, top - 0.16, z1], [c + half, top + 0.06, z1], [c - half, top + 0.06, z1], [0, 0, 1]); f.tri(RED, [c - half, top + 0.06, z1], [c + half, top + 0.06, z1], [c, top + 0.7, z1], [0, 0, 1]);
}

/** x points south-east, z to the round lawn. */
function lowHouse(p, f, drop, ground) {
  const foot = -drop - 0.4, x = [-8.68, 8.68], z = [-4.46, 4.46], eave = 2.75, ring = rect(...x, ...z);
  gabled(f, { x, z, foot, eave, ridge: 5.2, wall: RED, roof: TILE, verge: WHITE, edge: RED_BOARD, under: SOFFIT, over: 0.35, ends: [0.3, 0.3] });
  f.band(ring, foot, 0.14, 0.04, FIELDSTONE); corners(f, ring, foot, eave, 0.16, WHITE);
  for (const u of [-5.8, -3.1, -0.4, 5.1]) pane(f, u, z[1], 0, 1, 0.85, 1.05, 1.15);
  plankDoor(f, 2.5, z[1], 0, 1, 0.1, 1.15, 1.95, DOOR_GREEN, WHITE); slab(f, 2.5, z[1], 1.8, 0.6, 0.08, ground);
  for (const u of [-6, -2, 2, 6]) pane(f, u, z[0], 0, -1, 0.85, 1.05, 1.15);
  for (const v of [-2, 2]) pane(f, x[1], v, 1, 0, 0.85, 1.05, 1.15);
  const lid = (u) => 2.12 + ((u + 10.95) / (x[0] + 10.95)) * 0.3; // the shed at its north end, its roof falling away from the house
  for (const e of edges(rect(-10.75, x[0], -2, 2))) wall(f, e, foot, (u) => lid(u) - 0.12, RED);
  for (const [d, hex, n] of [[0, SHEET, UP], [-0.14, SOFFIT, DOWN]]) f.quad(hex, [-10.95, 2.12 + d, -2.2], [x[0], 2.42 + d, -2.2], [x[0], 2.42 + d, 2.2], [-10.95, 2.12 + d, 2.2], n);
  for (const v of [-2.2, 2.2]) f.quad(WHITE, [-10.95, 1.98, v], [x[0], 2.28, v], [x[0], 2.42, v], [-10.95, 2.12, v], [0, 0, Math.sign(v)]);
  f.quad(WHITE, [-10.95, 1.98, -2.2], [-10.95, 1.98, 2.2], [-10.95, 2.12, 2.2], [-10.95, 2.12, -2.2], [-1, 0, 0]);
}
