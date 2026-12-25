// Minelundsvägen, just beyond the northern edge of the map: the building and garden market and, across the lane east of it, the hall under a red roof by the football pitch.
// Plans and heights: the city's base map. Roofs, the orange walls with their portal, the letters on the edge of the roof, the cream walls and the turret: its aerial photos of 2021, 2023 and 2025.
// Guesses: all doors, gates and windows, the walls that no photo shows (north and east), and how far the red roof and the glass roofs rise. The market's name is left out; what stands on its roof only says what it is.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, at, curtain, edges, posts as ribs, rect, wall } from './facade.js';
import { DOWN, UP, range } from './boards.js';

const ORANGE = paint('#cf7f22', 37), EDGE = paint('#dd9a4e', 0), WHITE = paint('#e4e5e0', 0), PLINTH = paint('#8d8c88', 0), GREY = paint('#9aa0a2', 0), STEEL = paint('#6d7478', 0), GATE = paint('#b9bdbc', 37);
const FELT = ['#8d99a2', '#98a4ad'].map((c) => paint(c, 'roofing')), PALE = paint('#dfe3dd', 0), DIM = paint('#99968a', 0), HATCH = paint('#cfccc0', 0), DARK = paint('#3a322c', 'roofing'), SHOP = paint('#44535b', 'enamel'), INSIDE = paint('#33383a', 0);
const TURQUOISE = paint('#9fd6cf', 37), RIB = paint('#86b9b5', 0), GLASS = ['#7f929d', '#c3cccb', '#96a5ac', '#96a5ac'].map((c) => paint(c, 0)), CLEAR = paint('#62757e', 'enamel'), BLUE = paint('#2f5670', 'enamel');
const RED = paint('#b5605c', 37), CREAM = paint('#ded6c4', 0), SASH = { frame: WHITE, bar: WHITE, bars: [1, 0] };

// Local frame of the market: x along it (east), z out of its front (south), y = 0 on the ground before the front.
const HALL = rect(-65.5, 65.9, -32.6, 33.1), TIMBER = [[74.6, -32.6], [121.8, -32.7], [131.8, -27.1], [131.9, 33.1], [74.7, 33.1]], FRONT = rect(60.2, 146, 33.1, 47.1), LINK = rect(65.9, 74.6, 0.7, 17.8);
const GARDEN = rect(-107, -68, -22.5, 36), HOUSES = rect(-136.6, -107, -20.3, 23);
const TOP = 9.3, LOW = 7.5, EAVES = 5.3; // m: the halls, the one before the timber, the garden's
// The hall under the red roof: z along it (south), y = 0 before its south end. Its east side goes on under a lower roof that stands on posts.
const SPORT = [[-15.8, -31], [-12.8, -31], [-12.8, -39.9], [1, -39.9], [9.6, -39.9], [9.6, -30.8], [15.6, -30.8], [15.6, 39.1], [1, 39.1], [-2.8, 39.1], [-2.8, 32.9], [-15.8, 32.9]];
const PORCH = rect(-12.6, -4, 32.9, 41.5), TURRET = range(12).map((i) => [-12.4 + Math.cos(i * Math.PI / 6) * 1.7, 41.4 + Math.sin(i * Math.PI / 6) * 1.7]);

/** The posts outside the walls: x and z of their middle, half their width, height and colour. Bikes stop at them. */
const POSTS = [
  ...[-33.2, -22.4].map((x) => [x, 35.95, 0.2, 4.6, WHITE]), // in the portal
  ...[-58.8, -52.05, -45.3, -10.4, -3.6, 3.2].map((x) => [x, 37.5, 0.12, 5.4, STEEL]), // under the grey canopies beside it
  ...range(8).map((i) => [4.65 + i * 5, 35.25, 0.05, 3.7, STEEL]), // under the white one
  ...range(6).map((i) => [74.4 + i * 6.4, 49.3, 0.1, 5, STEEL]), // before the timber
  ...range(18).map((i) => [[139, 143.3, 145.3][i % 3], -17.5 + Math.floor(i / 3) * 10, 0.1, 5.5, WHITE]), // of the racks
], SHED_POSTS = [-30, -18, -6, 6, 14].map((z) => [23.9, z + 0.2, 0.1, 5.3, STEEL]);
// At least 0.15 m to each side: thinner ones slip between the points at which the bike feels for walls.
const round = ([x, z, half]) => { const r = Math.max(half, 0.15); return rect(x - r, x + r, z - r, z + r); };

export default [
  { name: 'The building market on Minelundsvägen', at: [-1184, -2600], origin: [-1184.2, -2600.7], heading: -2.224, door: [0, 38], build: market, solids: [...[-44.7, -11.6].map((x) => rect(x, x + 0.6, 33, 36.2)), ...[107.7, 133.7].map((x) => rect(x, x + 0.6, 47.1, 48.8)), ...POSTS.map(round)] },
  { name: 'The red hall by the pitch on Minelundsvägen', at: [-1010, -2582], origin: [-1010, -2582], heading: -3.24, door: [4, 41], build: redHall, solids: [PORCH, TURRET, ...SHED_POSTS.map(round)] },
];

/** Strokes of the letters on the roof, in a box 1 wide and 1 high. */
const O = [[0.2, 0, 0.8, 0], [0.8, 0, 1, 0.25], [1, 0.25, 1, 0.75], [1, 0.75, 0.8, 1], [0.8, 1, 0.2, 1], [0.2, 1, 0, 0.75], [0, 0.75, 0, 0.25], [0, 0.25, 0.2, 0]], A = [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]];
const ARCH = [[0, 0, 0, 1], [0, 1, 0.8, 1], [0.8, 1, 0.95, 0.75], [0.95, 0.75, 0.8, 0.5], [0.8, 0.5, 0, 0.5]];
const LETTERS = {
  A, K: [[0, 0, 0, 1], [0, 0.4, 0.9, 1], [0.3, 0.6, 1, 0]], M: [[0, 0, 0, 1], [0, 1, 0.5, 0.3], [0.5, 0.3, 1, 1], [1, 1, 1, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], R: [...ARCH, [0.4, 0.5, 1, 0]],
  B: [...ARCH, [0.8, 0.5, 1, 0.25], [1, 0.25, 0.8, 0], [0.8, 0, 0, 0]], Y: [[0, 1, 0.5, 0.5], [1, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]], G: [...O.slice(0, 2), ...O.slice(3), [1, 0.25, 1, 0.5], [1, 0.5, 0.55, 0.5]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0, 0]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], '+': [[0.5, 0.2, 0.5, 0.8], [0.15, 0.5, 0.85, 0.5]],
  S: [[0, 0.1, 0.3, 0], [0.3, 0, 0.8, 0], [0.8, 0, 1, 0.25], [1, 0.25, 0.8, 0.5], [0.8, 0.5, 0.2, 0.5], [0.2, 0.5, 0, 0.75], [0, 0.75, 0.2, 1], [0.2, 1, 0.7, 1], [0.7, 1, 1, 0.9]],
  Ä: [...A, [0.2, 1.15, 0.2, 1.3], [0.8, 1.15, 0.8, 1.3]], Å: [...A, [0.5, 1.05, 0.35, 1.2], [0.35, 1.2, 0.5, 1.35], [0.5, 1.35, 0.65, 1.2], [0.65, 1.2, 0.5, 1.05]],
};

/** Four slopes up to a ridge along x (or z), from a rectangle. `hexes`: the two long slopes, then the two at the ends. */
function hip(f, [x0, x1, z0, z1], y, rise, hexes, inset = Math.min(x1 - x0, z1 - z0) / 2) {
  const lengthwise = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = y + rise;
  const [r0, r1] = lengthwise ? [[x0 + inset, top, cz], [x1 - inset, top, cz]] : [[cx, top, z0 + inset], [cx, top, z1 - inset]];
  const a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1], [long1, long2, end1, end2] = hexes;
  if (lengthwise) { f.quad(long1, a, b, r1, r0, UP); f.quad(long2, d, c, r1, r0, UP); f.tri(end1, a, d, r0, UP); f.tri(end2, b, c, r1, UP); }
  else { f.quad(long1, a, d, r1, r0, UP); f.quad(long2, b, c, r1, r0, UP); f.tri(end1, a, b, r0, UP); f.tri(end2, d, c, r1, UP); }
}
/** A sloping ring between two rectangles, the outer one at height y0, the inner one `inset` m within it at y1. */
function slopes(f, [x0, x1, z0, z1], y0, inset, y1, hex) {
  const o = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], i = [[x0 + inset, y1, z0 + inset], [x1 - inset, y1, z0 + inset], [x1 - inset, y1, z1 - inset], [x0 + inset, y1, z1 - inset]];
  for (const k of range(4)) f.quad(hex, o[k], o[(k + 1) % 4], i[(k + 1) % 4], i[k], UP);
}
const south = (f, hex, x0, x1, y0, y1, z) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]);
const north = (f, hex, x0, x1, y0, y1, z) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, -1]);
const level = (f, hex, x0, x1, z0, z1, y) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP);

const posts = (p, list, foot) => { for (const [x, z, half, high, hex] of list) p.block(x - half, x + half, foot, high, z - half, z + half, hex); };

function market(p, f, drop, ground) {
  const foot = -drop - 0.5;
  // The large hall: a flat roof of grey felt in four shallow folds behind an orange edge, rows of hatches, a few vents.
  for (const e of edges(HALL)) { wall(f, e, foot, TOP + 0.4, ORANGE); wall(f, { ...e, a: at(e, 0, 0.04), b: at(e, e.len, 0.04) }, foot, 0.5, PLINTH); }
  const FOLD = 65.7 / 8;
  for (const i of range(8)) {
    const z = -32.6 + i * FOLD, [y0, y1] = i % 2 ? [TOP + 0.3, TOP - 0.2] : [TOP - 0.2, TOP + 0.3];
    f.quad(FELT[i % 2], [-65.5, y0, z], [65.9, y0, z], [65.9, y1, z + FOLD], [-65.5, y1, z + FOLD], UP);
  }
  const [x0, x1, z0, z1] = [-65.5, 65.9, -32.6, 33.1];
  for (const r of [[x0, x1, z0, z0 + 0.35], [x0, x1, z1 - 0.35, z1], [x0, x0 + 0.35, z0, z1], [x1 - 0.35, x1, z0, z1]]) p.block(r[0], r[1], TOP - 0.3, TOP + 0.45, r[2], r[3], EDGE);
  for (const [z, x, n] of [[-25.1, -56.5, 10], [-8.3, -63, 11], [5.1, -57, 10], [25.6, -64, 11]]) for (const i of range(n)) p.block(x + i * 12.6, x + i * 12.6 + 2, TOP - 0.1, TOP + 0.7, z - 0.7, z + 0.7, HATCH);
  for (const [x, z] of [[-42, -16.5], [-17, -15.5], [8, -14.5], [46, -13], [-43.5, 14], [7, 16], [45, 17.5]]) p.cyl(0.55, 0.55, 1.5, 10, WHITE, x, TOP + 0.6, z);
  // The portal: an orange frame, higher than the hall, with a dark roof set down between its edges and doors of glass behind it.
  const [a, b] = [-44.7, -11], H = 10.9;
  for (const x of [a, b - 0.6]) p.block(x, x + 0.6, foot, H, 28, 36.2, ORANGE);
  p.block(a, b, 4.6, H, 35.7, 36.2, ORANGE); p.block(a + 0.6, b - 0.6, TOP - 0.2, 10.1, 28, 35.7, DARK);
  level(f, EDGE, a - 0.02, b + 0.02, 35.65, 36.25, H + 0.03);
  curtain(f, { ...edges(rect(a + 0.6, b - 0.6, 28, 33.2))[2] }, 0, 4.4, 4.4, 2.2, [SHOP, SHOP], STEEL, { solid: 0.06 });
  for (const x of range(14)) p.block(a + 2.8 + x * 2.2, a + 2.88 + x * 2.2, foot, 4.2, 33.2, 33.3, STEEL);
  posts(p, POSTS, foot);
  // Grey canopies on either side of it.
  for (const [u, v] of [[-59.4, a], [b, 3.8]]) p.block(u, v, 5.4, 5.7, 33.1, 37.9, GREY);
  // The letters stand on the edge of the roof, on a rail.
  const WORDS = 'BYGGMARKNAD+TRÄDGÅRDSMARKNAD', PITCH = 40 / WORDS.length, HIGH = 1.5, y = TOP + 0.9;
  p.block(-4.5, 35.5, y - 0.2, y - 0.08, 32.86, 32.98, STEEL);
  for (const i of range(9)) p.block(-4 + i * 4.8, -3.9 + i * 4.8, TOP, y - 0.1, 32.86, 32.98, STEEL);
  [...WORDS].forEach((l, i) => { for (const [u, v, s, t] of LETTERS[l]) p.limb([-4.5 + (i + u * 0.7) * PITCH, y + v * HIGH, 32.92], [-4.5 + (i + s * 0.7) * PITCH, y + t * HIGH, 32.92], 0.11, 0.11, WHITE, 4); });
  p.block(4.5, 40, 3.7, 3.85, 33.1, 35.4, WHITE);
  for (const x of [-52, 20, 44]) south(f, x < 0 ? SHOP : GATE, x - 2, x + 2, Math.min(0.1, ground(x, 34)), 3.4, 33.2);
  for (const x of [-54, -30, -6, 18, 42]) { const g = ground(x, -33.5); north(f, GATE, x - 2.2, x + 2.2, g, g + 4.2, -32.66); }

  // The timber hall: a white roof with bands of grey plastic across it, a corner cut off, and a lower hall before it.
  for (const e of edges(TIMBER)) wall(f, e, foot, TOP + 0.3, ORANGE);
  p.prism(TIMBER, TOP - 0.2, TOP, EDGE, PALE); f.walls(p.grow(TIMBER, 0.06), TOP - 0.15, TOP + 0.3, EDGE); f.walls(TIMBER, TOP, TOP + 0.3, EDGE, true);
  for (const i of range(7)) {
    const z = -27.6 + i * 9.45;
    for (const [u, v] of [[74.9, 84], [84.6, 103], [103.6, 122], [122.6, i ? 131.5 : 128.2]]) p.block(u, v, TOP, TOP + 0.1, z - 1.3, z + 1.3, DIM);
  }
  for (const x of [93.8, 112.8]) p.block(x - 0.1, x + 0.1, TOP, TOP + 0.13, -32.4, 33, STEEL);
  for (const x of [86, 106]) { const g = ground(x, -33.5); north(f, INSIDE, x - 3, x + 3, g, g + 5, -32.8); }
  p.prism(LINK, foot, 6, ORANGE, GREY);
  for (const e of edges(FRONT)) { wall(f, e, foot, LOW, ORANGE); }
  level(f, PALE, 60, 146.2, 32.9, 47.3, LOW + 0.05); f.walls(p.grow(FRONT, 0.2), LOW - 0.3, LOW + 0.05, EDGE);
  for (const [x, z] of [[84, 41], [103, 41.5], [122, 42]]) p.cyl(0.3, 0.3, 0.8, 8, STEEL, x, LOW + 0.4, z);
  // Goods under a grey canopy, and the way in for cars: glass leaning out over a gate, in an orange frame.
  p.block(74, 107, 5, 5.25, 47.1, 49.6, GREY);
  south(f, INSIDE, 76, 105, 0.2, 3.6, 47.16);
  f.quad(BLUE, [108, LOW + 0.1, 45.6], [134, LOW + 0.1, 45.6], [134, 5.6, 48.6], [108, 5.6, 48.6], [0, 0.8, 0.6]);
  f.quad(GREY, [108, LOW, 45.6], [134, LOW, 45.6], [134, 5.5, 48.6], [108, 5.5, 48.6], DOWN);
  for (const x of range(8)) p.limb([108 + x * 3.71, LOW + 0.13, 45.6], [108 + x * 3.71, 5.63, 48.6], 0.05, 0.05, WHITE, 4);
  p.block(107.7, 134.3, 4.6, 5.6, 48.4, 48.8, ORANGE); for (const x of [107.7, 133.7]) p.block(x, x + 0.6, foot, 5.6, 48.2, 48.8, ORANGE);
  for (const x of [114, 121, 128]) south(f, INSIDE, x - 2.6, x + 2.6, Math.min(0, ground(x, 48)), 4.2, 47.16);
  for (const x of [66, 71, 138.5, 142.5]) south(f, GATE, x - 1.8, x + 1.8, ground(x, 48), ground(x, 48) + 3.4, 47.16);
  // Racks for timber in the open, east of it: a narrow roof on posts, and beams across to the hall.
  p.block(143.1, 145.5, 5.5, 5.7, -18, 32.9, PALE); p.block(131.9, 136.1, 5.9, 6.1, -5, 29, GREY);
  for (const i of range(6)) p.block(131.9, 145.4, 5.3, 5.5, -17.6 + i * 10, -17.4 + i * 10, WHITE);

  // The garden hall: turquoise sheet with a skirt of glass round a second, higher roof; west of it four glasshouses side by side.
  const G = [-107, -68, -22.5, 36];
  for (const [i, e] of edges(GARDEN).entries()) { if (i === 1) wall(f, e, foot, EAVES, TURQUOISE); else { wall(f, e, foot, 0.6, PLINTH); curtain(f, e, 0.6, EAVES, EAVES - 0.6, 3, [CLEAR, CLEAR], RIB, { solid: 0.12 }); ribs(f, e, 0.6, EAVES, 3, 0.12, 0.12, RIB); } }
  slopes(f, [G[0] - 0.5, G[1] + 0.5, G[2] - 0.5, G[3] + 0.5], EAVES - 0.1, 8.5, 7.6, TURQUOISE); f.walls(p.grow(GARDEN, 0.5), EAVES - 0.35, EAVES - 0.1, RIB);
  { const [u0, u1, v0, v1] = [G[0] - 0.5, G[1] + 0.5, G[2] - 0.5, G[3] + 0.5], u = EAVES - 0.35; for (const [r0, r1, s0, s1] of [[u0, u1, v0, G[2]], [u0, u1, G[3], v1], [u0, G[0], v0, v1], [G[1], u1, v0, v1]]) f.quad(RIB, [r0, u, s0], [r1, u, s0], [r1, u, s1], [r0, u, s1], DOWN); }
  slopes(f, [G[0] + 8, G[1] - 8, G[2] + 8, G[3] - 8], 7.6, 3.3, 9.4, CLEAR);
  const inner = [G[0] + 11.3, G[1] - 11.3, G[2] + 11.3, G[3] - 11.3];
  hip(f, inner, 9.4, 2.6, [TURQUOISE, TURQUOISE, TURQUOISE, TURQUOISE]);
  for (const s of [-1, 1]) for (const i of range(5)) p.block(-87.5 + s * 4 - 1.1, -87.5 + s * 4 + 1.1, 10.4, 10.95, 6.8 + (i - 2) * 4.3 - 0.7, 6.8 + (i - 2) * 4.3 + 0.7, HATCH);
  for (const e of edges(HOUSES).filter((_, i) => i !== 1)) { wall(f, e, foot, 0.5, PLINTH); curtain(f, e, 0.5, EAVES, EAVES - 0.5, 2.4, [CLEAR, CLEAR], GREY, { solid: 0.05 }); ribs(f, e, 0.5, EAVES, 2.4, 0.08, 0.1, GREY); }
  for (const i of range(4)) hip(f, [-136.6, -107, -20.3 + i * 10.825, -20.3 + (i + 1) * 10.825], EAVES, 3, GLASS, 5);
}

function redHall(p, f, drop, ground) {
  const foot = -drop - 0.5, LEFT = -15.8, RISE = 0.19, LOWEST = 8.5, over = (x) => LOWEST + RISE * (16.8 - Math.abs(x - 1)); // Guess: the slope
  for (const e of edges(SPORT)) { wall(f, e, foot, over, CREAM); wall(f, { ...e, a: at(e, 0, 0.05), b: at(e, e.len, 0.05) }, (x) => over(x) - 0.5, (x) => over(x) + 0.1, RED); }
  const sheet = (x0, x1, z0, z1, y = 0.12) => f.quad(RED, [x0, over(x0) + y, z0], [x1, over(x1) + y, z0], [x1, over(x1) + y, z1], [x0, over(x0) + y, z1], UP);
  sheet(LEFT - 0.2, -12.8, -31.2, 33.1); sheet(-12.8, -2.8, -40.1, 33.1); sheet(-2.8, 1, -40.1, 39.3); sheet(1, 9.6, -40.1, 39.3); sheet(9.6, 15.6, -31, 39.3);
  p.block(0.85, 1.15, over(1) + 0.05, over(1) + 0.25, -40.1, 39.3, RED);
  for (const [z, x] of [[-19.5, 12.6], [10, 10]]) { // flatter pieces laid on the east slope
    const y = over(1) - 0.3, w = 2.3;
    f.quad(RED, [2.5, y, z - w], [x, y - 0.7, z - w], [x, y - 0.7, z + w], [2.5, y, z + w], UP);
    for (const s of [-1, 1]) f.quad(CREAM, [2.5, y, z + s * w], [x, y - 0.7, z + s * w], [x, over(x), z + s * w], [2.5, over(2.5), z + s * w], [0, 0, s]);
    f.quad(CREAM, [x, over(x), z - w], [x, over(x), z + w], [x, y - 0.7, z + w], [x, y - 0.7, z - w], [1, 0, 0]);
  }
  for (const [x, z] of [[3, -37.5], [2.8, -6.5], [2.8, 3.8], [-7, 27], [0, 36.5], [7.5, 35.8]]) p.block(x - 1, x + 1, over(x) - 0.3, over(x) + 0.9, z - 0.7, z + 0.7, WHITE);
  // The low side: sheet on posts.
  const y0 = 7.1, y1 = 5.4;
  f.quad(RED, [15.6, y0, -33.8], [24.3, y1, -33.8], [24.3, y1, 15.1], [15.6, y0, 15.1], UP); f.quad(CREAM, [15.6, y0 - 0.2, -33.8], [24.3, y1 - 0.2, -33.8], [24.3, y1 - 0.2, 15.1], [15.6, y0 - 0.2, 15.1], DOWN);
  f.quad(RED, [24.3, y1 - 0.2, -33.8], [24.3, y1 - 0.2, 15.1], [24.3, y1, 15.1], [24.3, y1, -33.8], [1, 0, 0]);
  for (const [z, s] of [[-33.8, -1], [15.1, 1]]) f.quad(RED, [15.6, y0 - 0.2, z], [24.3, y1 - 0.2, z], [24.3, y1, z], [15.6, y0, z], [0, 0, s]);
  posts(p, SHED_POSTS, foot);
  // The way in, at the south end: a lower gable and a round turret with a pointed roof.
  const [a, b] = [PORCH[0][0], PORCH[1][0]], end = PORCH[2][1], mid = (a + b) / 2, gable = (x) => 6.4 + 0.42 * (4.3 - Math.abs(x - mid));
  for (const e of edges([[a, 32.9], [b, 32.9], [b, end], [mid, end], [a, end]]).slice(1)) wall(f, e, foot, gable, CREAM);
  for (const s of [-1, 1]) f.quad(RED, [mid, gable(mid) + 0.1, 32.9], [mid + s * 4.6, gable(mid + 4.6) + 0.1, 32.9], [mid + s * 4.6, gable(mid + 4.6) + 0.1, end + 0.3], [mid, gable(mid) + 0.1, end + 0.3], UP);
  p.prism(TURRET, foot, 4.6, CREAM, CREAM); p.cyl(0.05, 2, 1.8, 12, RED, -12.4, 5.5, 41.4);
  const g = Math.max(0, ground(-7, 42.5)); south(f, ROOM, -8.4, -5.6, g, g + 2.4, end + 0.05); p.block(-9, -5, g + 2.7, g + 2.9, end, end + 1.6, RED);
  for (const x of [0, 4, 8, 12]) { f.window(x, 39.1, 0, 1, 1.1, 1.8, 1.4, SASH); f.window(x, 39.1, 0, 1, 4.3, 1.8, 1.4, SASH); }
  for (const z of [20, 25, 30, 35]) f.window(15.6, z, 1, 0, 1.4, 1.8, 1.4, SASH);
}
