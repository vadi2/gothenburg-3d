// Maskinverkstaden (M1) of the Götaverken shipyard, 1906 to 1951: a gable with steps towards the park, a workshop of 1946 with two towers behind it, and towards the south
// seven houses of different height that grew in front of the old hall.
// Plan and heights: the city's base map. Walls: the elevations and photos in the city's heritage study of Lundbyvassen (docs/reference/gotaverken-halls.md), used as reference only.
// Roofs: the city's aerial photo of 2025.
// Guesses: the east side of the block of 1938 above the long wing, how high the red plaster on the end towards Regnbågsgatan goes, the backs of the stair houses. The board on the gable carries the name of the place only.
import { paint } from '../../core/landmark-kit.js';
import { beam, lid, rect, wall } from './facade.js';
import { DOWN, UP, board, field, ledge, range } from './boards.js';
import { slab, startPanes, win as panes } from './plate-works.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#846253', 'brick'), OLD = paint('#98705d', 'brick'), DEEP = paint('#785a4d', 'brick'), RIB = paint('#7f5d4e', 'brick'), PALE = paint('#b3aa9a', 0), PLINTH = paint('#97928a', 0), PLASTER = paint('#a26c5e', 'ochre');
const FRAME = paint('#6f4a44', 0), GATE = paint('#8f5f54', 0), SHAFT = paint('#a87159', 0), GROOVE = paint('#8d5b47', 0), EDGE = paint('#5f4843', 0), COPING = paint('#8b8d8c', 0);
const FELT = paint('#7f8589', 'roofing'), SLOPE = paint('#747b80', 'roofing'), SKY = paint('#5a6b7c', 'pane'), DOME = paint('#dfe2dc', 0), ZINC = paint('#a4abad', 0), DARK = paint('#33373a', 0), INK = paint('#2b2c2e', 0);

// Local frame: x along the north front (east-north-east), z across the works (south-south-east), y = 0 on the yard. Walls stand 0.4 m inside the edges of the roofs on the base map.
const W = 1.1, E = 121.6, N = -0.5, INNER = 21.4, HALL = 44.4, SOUTH = 67.7;
const HEAD = 23.7; // eaves of the long workshop of 1946
const TOWERS = [[-2.6, 8], [111.9, 121.9]], TOWER = [9, INNER], TOP = 27, CROWN = [59.6, 65.8, 6.6, 14];
const MID = (N + INNER) / 2, headTop = (x, z) => HEAD + (MID - N - Math.abs(z - MID)) * 0.1, hallTop = (x, z) => 16.3 + (11.5 - Math.abs(z - 32.9)) * 0.08, oldTop = (x, z) => (z < 52.7 ? 17.8 - (52.7 - z) * 0.14 : 17.8 - (z - 52.7) * 0.22);

// What stands before the old hall in the south: [x0, x1, z1], from west to east.
const STAIR = [29.4, 38.6, 74.2], LOW = [38.6, 48.9, 72.9], BLOCK = [48.9, 61.8, 87.4], WING = [61.8, 102.6, 87.3], COLD = [71.3, 81.2, 87.5], LAST = [102.6, 109.2, 87.4], FLUE = [109.2, 111.3, 87.6], TURRET = [111.3, 116.1, 87.9], TAIL = [115, 119.2, 75.7];
const SPIRAL = [77.7, 89.2], PORCH = [-2.7, W, 44.4, 52.1], ENTRANCE = [E, E + 0.5, 28.8, 35.4];

const front = ([x0, x1, z1]) => rect(x0, x1, SOUTH, z1);
export default [
  { name: 'Maskinverkstaden', at: [-1278, -201], origin: [-1351.1, -199.9], heading: 30.48, door: [-4, 48], build: works, open: true, unplanted: true, // the outline on the map cuts off the south-eastern corner and leaves out the houses in the south-west
    solids: [rect(W, E, N, SOUTH), ...TOWERS.map(([a, b]) => rect(a, b, ...TOWER)), ...[STAIR, LOW, BLOCK, WING, LAST, FLUE, TURRET, TAIL].map(front), rect(33.1, 34.9, 74.2, 75.8), rect(...PORCH), rect(...ENTRANCE), rect(116.7, 118.7, 75.7, 77.7), rect(SPIRAL[0] - 1.6, SPIRAL[0] + 1.6, 87.3, 90.8)] },
];

const alongX = (z, s) => board([0, z], [1, 0], [0, s]), alongZ = (x, s) => board([x, 0], [0, 1], [s, 0]); // walls measured in x, or in z
const leaf = (f, P, t, w = 1, h = 2.2, hex = GATE) => { field(f, P, FRAME, t - w / 2 - 0.08, t + w / 2 + 0.08, 0, h + 0.08, 0.04); field(f, P, hex, t - w / 2, t + w / 2, 0.04, h, 0.06); if (w > 1.3) field(f, P, FRAME, t - 0.03, t + 0.03, 0.04, h, 0.07); };
const win = (f, P, t, y, w, h, cols, lines, frame = FRAME) => panes(f, P, t, y, w, h, cols, lines, frame);
/** Windows of one size: their middles `ts` on every sill in `ys`. */
const rows = (f, P, ts, ys, w, h, cols, lines, frame = FRAME) => { for (const y of ys) for (const t of ts) win(f, P, t, y, w, h, cols, lines, frame); };
/** A low roof with four slopes over [x0, x1, z0, z1], its edge `y` standing out. */
function hip(f, [x0, x1, z0, z1], y, rise, out = 0.5) {
  const ring = rect(x0 - out, x1 + out, z0 - out, z1 + out), c = [(x0 + x1) / 2, (z0 + z1) / 2];
  for (const [a, b] of ring.map((v, i) => [v, ring[(i + 1) % 4]])) f.quad(EDGE, [a[0], y - 0.3, a[1]], [b[0], y - 0.3, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]]);
  f.quad(EDGE, ...ring.map(([x, z]) => [x, y - 0.3, z]), DOWN);
  lid(f, ring, c, (x, z) => (x === c[0] && z === c[1] ? y + rise : y), FELT);
}

function works(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5;
  const wallX = (z, s, x0, x1, y0, y1, hex = BRICK) => wall(f, { a: [x0, z], b: [x1, z], n: [0, s], len: x1 - x0 }, y0, y1, hex);
  const wallZ = (x, s, cuts, y0, y1, hex = BRICK) => { for (const i of range(cuts.length - 1)) wall(f, { a: [x, cuts[i]], b: [x, cuts[i + 1]], n: [s, 0], len: cuts[i + 1] - cuts[i] }, y0, y1, hex); };
  const plinth = (P, t0, t1, h = 0.6) => field(f, P, PLINTH, t0, t1, foot, h, 0.03);

  // ---- The long workshop of 1946, with a tower at each end: the western one stands 3.7 m before the wall, the eastern one is nearly flush with it.
  const L = alongX(N, -1), back = alongX(INNER, 1), stripes = range(100).map((i) => 1.9 + i * 1.202);
  wallX(N, -1, W, E, foot, HEAD); wallX(INNER, 1, W, E, 15.5, HEAD);
  for (const [x, s] of [[W, -1], [E, 1]]) wallZ(x, s, [N, TOWER[0]], foot, headTop);
  plinth(L, W, 64.3); plinth(L, 74.4, E); ledge(f, L, EDGE, W, E, 9.1, 9.8, 0.12); ledge(f, L, EDGE, W, E, 21.2, 21.4, 0.1);
  for (const i of range(20)) for (const d of [-1.35, 1.35]) { const x = 4.3 + i * 6.006 + d; win(f, L, x, 11, 1.7, 4.6, 2, 7); win(f, L, x, 17.3, 1.7, 2.9, 2, 4); }
  for (const x of stripes) { win(f, L, x, 21.6, 0.8, 1.45, 1, 2); if (x > 8.4 && x < 111.5) win(f, back, x, 21.6, 0.8, 1.45, 1, 2); }
  ledge(f, back, EDGE, 8, 111.9, 21, 21.2, 0.1);
  for (const x of [27.9, 51.87, 79.35, 97.6]) for (const B of [L, back]) ledge(f, B, EDGE, x - 0.07, x + 0.07, B === L ? 0 : 16, HEAD, 0.16); // downpipes
  // The ground floor: strips of glass between narrow piers; the entrance is east of the middle.
  for (const [a, b] of [[5.6, 27], [28.4, 51.2], [52.3, 58.2], [76.1, 97], [98.1, 120.4]]) { const n = Math.round((b - a) / 1.64), k = (b - a) / n; for (const i of range(n)) win(f, L, a + (i + 0.5) * k, 1.1, k - 0.36, 7, 2, 8); }
  field(f, L, FRAME, 64.4, 74.3, 0, 8.1, 0.015); for (const i of range(6)) { win(f, L, 65.3 + i * 1.62, 3, 1.4, 5, 2, 5); win(f, L, 65.3 + i * 1.62, 0.15, 1.4, 2.6, 1, 1); }
  leaf(f, L, 61.35, 3, 2.5); ledge(f, L, FRAME, 58.8, 63.9, 3, 3.25, 2.6);
  slab(f, W, E, N, MID, null, headTop, FELT, [0.4, 0.25, 0.5, 0], EDGE); slab(f, 8, 111.9, MID, INNER, null, headTop, FELT, [0, 0, 0, 0.5], EDGE);
  // The ridge: glass towards the north, a white sheet towards the south, a small house of brick in its middle.
  for (const [a, b] of [[8, CROWN[0]], [CROWN[1], 111.9]]) for (const [z, s, hex] of [[MID - 3.2, -1, SKY], [MID + 3.2, 1, FELT]]) {
    const y = headTop(0, z), M = MID + s * 0.9;
    f.quad(EDGE, [a, y, z], [b, y, z], [b, y + 0.6, z], [a, y + 0.6, z], [0, 0, s]); f.quad(hex, [a, y + 0.6, z], [b, y + 0.6, z], [b, y + 1.65, M], [a, y + 1.65, M], UP); f.quad(DOME, [a, y + 1.65, M], [b, y + 1.65, M], [b, y + 2.05, MID], [a, y + 2.05, MID], UP);
  }
  for (const [x, s] of [[8, -1], [111.9, 1]]) f.quad(EDGE, [x, 24.3, 7.25], [x, 24.3, 9], [x, 25.77, 9], [x, 24.98, 7.25], [s, 0, 0]);
  for (const [x, s] of [[CROWN[0], -1], [CROWN[1], 1]]) wallZ(x, s, CROWN.slice(2), HEAD, 27.6);
  for (const [z, s] of [[CROWN[2], -1], [CROWN[3], 1]]) { wallX(z, s, CROWN[0], CROWN[1], HEAD, 27.6); rows(f, alongX(z, s), [61.6, 63.8], [26.1], 0.9, 0.9, 1, 1); }
  hip(f, CROWN, 27.8, 0.7, 0.4);

  for (const s of [-1, 1]) {
    // The end of the long workshop: three windows a floor, six under the eaves, a gate below.
    const west = s < 0, P = alongZ(west ? W : E, s), T = alongZ(west ? TOWERS[0][0] : TOWERS[1][1], s), [x0, x1] = TOWERS[west ? 0 : 1];
    for (const [y, h, n] of [[5.2, 3.3, 5], [11, 4.6, 7], [17.3, 2.9, 4]]) rows(f, P, [2.2, 4.9, 7.6], [y], 1.75, h, 2, n);
    rows(f, P, range(6).map((i) => 1.8 + i * 1.26), [21.6], 0.8, 1.45, 1, 2);
    ledge(f, P, EDGE, N, TOWER[0], 9.1, 9.8, 0.12); ledge(f, P, EDGE, N, TOWER[0], 21.2, 21.4, 0.1); plinth(P, N, TOWER[0]);
    if (west) { field(f, P, GATE, 1.2, 3.8, 0, 4.6, 0.05); field(f, P, FRAME, 3.9, 8.3, 0, 4.6, 0.04); win(f, P, 6.1, 2.2, 4.2, 2.3, 5, 3); field(f, P, GATE, 4, 8.2, 0.05, 2, 0.06); field(f, P, FRAME, 6.07, 6.13, 0.05, 2, 0.07); }
    else { field(f, P, FRAME, 3.9, 8.6, 0, 4.7, 0.04); field(f, P, GATE, 4, 8.5, 0.05, 4.6, 0.06); field(f, P, FRAME, 6.22, 6.28, 0.05, 4.6, 0.07); win(f, P, 2.2, 2, 1.7, 2.6, 2, 3); }

    // The tower: ribs of brick, two strips of glass up its middle and one at its southern edge.
    wallZ(west ? x0 : x1, s, TOWER, foot, TOP, DEEP); wallZ(west ? x1 : x0, -s, TOWER, HEAD - 0.5, TOP);
    wallX(TOWER[0], -1, x0, x1, foot, TOP); wallX(TOWER[1], 1, x0, x1, foot, TOP); plinth(T, ...TOWER);
    ledge(f, T, EDGE, ...TOWER, 2.6, 2.8, 0.18);
    for (const [a, b] of [[9.15, 13.9], [16.6, 19.7]]) { const n = Math.round((b - a) / 0.53); for (const i of range(n)) { const t = a + ((i + 0.5) * (b - a)) / n; ledge(f, T, RIB, t - 0.14, t + 0.14, 2.8, 25.4, 0.2); } ledge(f, T, RIB, a, b, 25.4, 25.55, 0.22); }
    for (const t of [14.6, 15.85, 20.4]) win(f, T, t, 2.9, 0.72, 23.6, 1, 28);
    rows(f, T, [9.9, 11.1, 12.2, 13.3, 17, 18.1, 19.25], [25.75], 0.72, 0.75, 1, 1);
    leaf(f, T, 15.2, 1.6, 2.2, INK); leaf(f, T, 11, 2.9, 2.3); win(f, T, 20.4, 1.2, 0.7, 0.8, 1, 1);
    rows(f, alongX(TOWER[1], 1), range(5).map((i) => (x0 + x1) / 2 - 2.4 + i * 1.2), [24.1], 0.8, 2.3, 1, 3);
    hip(f, [x0, x1, ...TOWER], TOP + 0.3, 1.2);

    // The hall between the towers and the old works: strips of small panes nearly as high as the wall.
    wallZ(west ? W : E, s, [INNER, 32.9, HALL], foot, hallTop); ledge(f, P, EDGE, INNER, HALL, 15.4, 15.6, 0.1); plinth(P, INNER, HALL);
    if (west) {
      rows(f, P, [23.6, 25.7, 27.8, 38, 40.1, 42.2], [2], 1.65, 11.8, 2, 17); rows(f, P, [30.7, 32.8, 34.9], [9.2], 1.65, 4.6, 2, 7);
      field(f, P, FRAME, 29.8, 35.9, 0, 6.9, 0.04); for (const t of [30.85, 32.85, 34.85]) win(f, P, t, 2.1, 1.8, 4.6, 3, 5); field(f, P, GATE, 29.9, 35.8, 0.05, 1.9, 0.06);
    } else {
      rows(f, P, [23.8, 25.9, 28], [2.1], 1.65, 11.9, 2, 17); rows(f, P, [30, 32.1, 34.2], [3.7], 1.65, 10.3, 2, 15); rows(f, P, [36.3, 38.4, 40.5, 42.6], [11.6], 1.65, 2.4, 2, 4);
      ledge(f, P, PLASTER, 28.8, 35.4, foot, 3.3, 0.5); const D = alongZ(E + 0.5, 1); leaf(f, D, 32.1, 1.1, 2.4); ledge(f, D, PLINTH, 31, 33.2, foot, 0.2, 0.3);
    }
  }
  slab(f, W, E, INNER, HALL, 32.9, hallTop, FELT, [0.4, 0.4, 0, 0.2], EDGE);
  // Its long lantern of sheet, with sloping ends.
  { const [a, b, z0, z1, y, top] = [5, 114.5, 29.3, 36.5, 17, 20.1], m = 32.9;
    for (const [z, s] of [[z0, -1], [z1, 1]]) { f.quad(EDGE, [a, y - 0.3, z], [b, y - 0.3, z], [b, y + 0.6, z], [a, y + 0.6, z], [0, 0, s]); f.quad(SLOPE, [a, y + 0.6, z], [b, y + 0.6, z], [b - 4, top, m], [a + 4, top, m], UP); }
    for (const [x, d] of [[a, 4], [b, -4]]) { f.quad(EDGE, [x, y - 0.3, z0], [x, y - 0.3, z1], [x, y + 0.6, z1], [x, y + 0.6, z0], [-d, 0, 0]); f.tri(SLOPE, [x, y + 0.6, z0], [x, y + 0.6, z1], [x + d, top, m], UP); } }

  oldHall(p, f, { foot, wallX, wallZ, plinth });
  southSide(p, f, { foot, wallX, wallZ, plinth });
}

/** The hall of 1906 under the floor of 1941: its gable towards the park, its bays towards the south, its other end. */
function oldHall(p, f, { foot, wallX, wallZ, plinth }) {
  slab(f, W + 0.5, E, HALL, SOUTH, 52.7, oldTop, FELT, [0.08, 0.4, 0, 0.5], EDGE);
  { const y = 17.8, [a, b] = [2.6, 117.4]; for (const [z0, z1, y0, y1] of [[51.2, 52, 0, 0.7], [52, 52.7, 0.7, 0.95], [52.7, 53.4, 0.95, 0.7], [53.4, 54.2, 0.7, 0]]) f.quad(DOME, [a, y + y0 - 0.1, z0], [b, y + y0 - 0.1, z0], [b, y + y1 - 0.1, z1], [a, y + y1 - 0.1, z1], UP); for (const x of [a, b]) f.quad(DOME, [x, y - 0.2, 51.2], [x, y - 0.2, 54.2], [x, y + 0.75, 53.2], [x, y + 0.75, 52.2], [x === a ? -1 : 1, 0, 0]); }
  for (const x of [18, 54, 89]) p.block(x, x + 4.6, 16, 18.4, 37.4, 41, SLOPE); for (const i of range(7)) p.block(53 + i * 1.9, 54.5 + i * 1.9, 16.8, 18.1, 47, 48.3, ZINC); // ventilation and cooling

  // The gable. `line` is its upper edge: two slopes and a square head between them.
  const G = alongZ(W, -1), CUTS = [HALL, 49.8, 49.8, 55.4, 55.4, 67.2, 68.1], TOPS = [14.2, 16.7, 18.6, 18.6, 16.7, 11.2, 11.2], line = (z) => { const i = CUTS.findIndex((c, k) => k && z <= c && c > CUTS[k - 1]); return TOPS[i - 1] + ((TOPS[i] - TOPS[i - 1]) * (z - CUTS[i - 1])) / (CUTS[i] - CUTS[i - 1]); };
  wallZ(W + 0.5, -1, [HALL, 52.7, SOUTH], 10, oldTop);
  for (const i of [0, 2, 4, 5]) {
    const [a, b, ya, yb] = [CUTS[i], CUTS[i + 1], TOPS[i], TOPS[i + 1]];
    f.quad(OLD, G(a, foot), G(b, foot), G(b, yb), G(a, ya), G.n); f.quad(OLD, G(a, i === 5 ? foot : 10, -0.5), G(b, i === 5 ? foot : 10, -0.5), G(b, yb, -0.5), G(a, ya, -0.5), [1, 0, 0]);
    f.quad(COPING, G(a, ya, 0.3), G(b, yb, 0.3), G(b, yb, -0.6), G(a, ya, -0.6), UP); f.quad(COPING, G(a, ya - 0.28, 0.3), G(b, yb - 0.28, 0.3), G(b, yb, 0.3), G(a, ya, 0.3), G.n); f.quad(OLD, G(a, ya - 0.28, 0.3), G(b, yb - 0.28, 0.3), G(b, yb - 0.28), G(a, ya - 0.28), DOWN);
  }
  for (const [z, s] of [[49.8, -1], [55.4, 1]]) f.quad(COPING, G(z, 16.4, 0.3), G(z, 18.6, 0.3), G(z, 18.6, -0.6), G(z, 16.4, -0.6), [0, 0, s]);
  wallX(68.1, 1, W, W + 0.5, foot, 11.2, OLD); wallX(HALL, -1, W, W + 0.5, 14, 14.2, OLD); wallX(HALL, 1, W, W + 0.5, 14, hallTop);
  // Bricks laid out in steps along the slope, each a little lower than the one before.
  const steps = [[HALL, 46, 13.2], ...range(5).map((i) => [46 + i * 1.12, 47.12 + i * 1.12, 13.8 + i * 0.5]), [51.6, 53.7, 16.7], ...range(13).map((i) => [53.7 + i * 1.12, 54.82 + i * 1.12, 15.8 - i * 0.5])];
  for (const [a, b, y] of steps) { const cuts = [a, ...[49.8, 55.4, 67.2].filter((c) => c > a && c < b), Math.min(b, 68.1)]; for (const i of range(cuts.length - 1)) { const [t0, t1] = [cuts[i], cuts[i + 1]]; f.quad(OLD, G(t0, y, 0.14), G(t1, y, 0.14), G(t1, line(t1 - 0.001) - 0.2, 0.14), G(t0, line(t0 + 0.001) - 0.2, 0.14), G.n); } ledge(f, G, DEEP, a, Math.min(b, 68.1), y - 0.16, y, 0.18); }
  // The half-round window in three parts.
  { const c = 52.65, R = 3.8, H = 3.05, y0 = 10.2, arch = (t) => y0 + H * Math.sqrt(Math.max(0, 1 - ((t - c) / R) ** 2));
    for (const [a, b, n] of [[-3.72, -1.72, 5], [-1.38, 1.38, 7], [1.72, 3.72, 5]]) for (const i of range(n)) {
      const t0 = c + a + ((b - a) * i) / n, t1 = c + a + ((b - a) * (i + 1)) / n;
      f.quad(FRAME, G(t0, y0 - 0.08, 0.03), G(t1, y0 - 0.08, 0.03), G(t1, arch(t1) + 0.07, 0.03), G(t0, arch(t0) + 0.07, 0.03), G.n);
      for (let y = y0; y < y0 + H; y += 0.75) { const top = (t) => Math.max(y, Math.min(y + 0.7, arch(t) - 0.03)); if (top(t0 + 0.04) > y || top(t1 - 0.04) > y) f.quad(SKY, G(t0 + 0.035, y, 0.05), G(t1 - 0.035, y, 0.05), G(t1 - 0.035, top(t1 - 0.04), 0.05), G(t0 + 0.035, top(t0 + 0.04), 0.05), G.n); }
    }
    ledge(f, G, PALE, c - R - 0.1, c + R + 0.1, y0 - 0.25, y0 - 0.08, 0.14); }
  capitals(f, (u, v, d) => G(52.6 + u, 8.6 + v, 0.05 + d), 'LINDHOLMEN', 0.15, 0.08, PALE);
  // Flat pilasters with pale stones, wider below.
  const pilaster = (P, t, top) => { ledge(f, P, OLD, t - 0.5, t + 0.5, foot, top, 0.22); ledge(f, P, OLD, t - 0.62, t + 0.62, foot, 6.4, 0.32); for (const [y, h, w, d] of [[1.7, 0.3, 0.68, 0.38], [6.4, 0.65, 0.66, 0.36], [8.7, 0.3, 0.54, 0.26], [top, 0.32, 0.54, 0.26]]) ledge(f, P, PALE, t - w, t + w, y, y + h, d); };
  pilaster(G, 60, 11.7); pilaster(G, 67.5, 8.7); { ledge(f, G, OLD, HALL + 0.05, 45.5, 2.8, 11.7, 0.22); for (const [y, h] of [[6.2, 0.5], [8.7, 0.3], [11.7, 0.32]]) ledge(f, G, PALE, HALL + 0.02, 45.55, y, y + h, 0.26); }
  // New glass doors, one tall window, a low house of dark boards.
  const glazed = (t0, t1, h, cols, lines, stone) => { field(f, G, FRAME, t0, t1, 0, h, 0.04); win(f, G, (t0 + t1) / 2, 0.15, t1 - t0 - 0.3, h - 0.3, cols, lines, GATE); const m = (t0 + t1) / 2; field(f, G, GATE, m - 1.6, m + 1.6, 0, 2.7, 0.06); for (const d of [-0.78, 0.78]) field(f, G, DARK, m + d - 0.62, m + d + 0.62, 0.3, 2.5, 0.08); ledge(f, G, PALE, t0 - 0.4, t1 + 0.4, h, h + stone, 0.16); };
  glazed(52.9, 58.8, 5.6, 7, 6, 0.8); glazed(62.1, 66.7, 4.7, 6, 5, 0.35);
  win(f, G, 61.45, 7.4, 1.5, 1.5, 4, 3); field(f, G, GATE, 60.7, 62.2, 6, 7.25, 0.05); ledge(f, G, PALE, 60.6, 62.4, 9.05, 9.3, 0.12); leaf(f, G, 61.3, 0.9, 2.1);
  { const [x0, x1, z0, z1] = PORCH, T = alongZ(x0, -1); wallZ(x0, -1, [z0, z1], foot, 2.2, DARK); for (const [z, s] of [[z0, -1], [z1, 1]]) wallX(z, s, x0, x1, foot, (x) => 2.2 + (x - x0) * 0.17, DARK);
    f.quad(SLOPE, [x0 - 0.3, 2.25, z0 - 0.2], [x0 - 0.3, 2.25, z1 + 0.2], [x1, 2.95, z1 + 0.2], [x1, 2.95, z0 - 0.2], UP); f.quad(EDGE, [x0 - 0.3, 2.05, z0 - 0.2], [x0 - 0.3, 2.05, z1 + 0.2], [x0 - 0.3, 2.25, z1 + 0.2], [x0 - 0.3, 2.25, z0 - 0.2], [-1, 0, 0]); rows(f, T, [45.6, 47.3, 49, 50.6], [0.95], 1, 1, 2, 1, PALE); }

  // Towards the south: tall windows between pilasters, some half bricked up, a row over them, and above that the floor of 1941.
  const Q = alongX(SOUTH, 1); wallX(SOUTH, 1, W, E, foot, 11.1, OLD); wallX(SOUTH, 1, W + 0.5, E, 11.1, oldTop, DEEP); plinth(Q, W, STAIR[0], 0.4); ledge(f, Q, EDGE, W, E, 11.1, 11.4, 0.1);
  for (const x of [1.75, 7.2, 13.2, 19.2, 25.1]) pilaster(Q, x, 9.6);
  rows(f, Q, [3.2, 5.4, 9.1, 11.4, 14.5, 16.2, 18, 20.4, 22.2, 24, 26.4, 28.2, 39.7, 43.2, 45.1, 46.9], [12.3], 1.3, 1.45, 2, 1); win(f, Q, 41.4, 11.6, 1.3, 2.2, 2, 2);
  rows(f, Q, [3.6, 5.5, 14.9, 17.4, 21, 23.4, 27.4, 40.2, 42.4, 45.2, 47.4], [7.8], 1.5, 1.5, 3, 2); rows(f, Q, [8.6, 10.2, 11.9], [7.8], 1.05, 1.5, 2, 2);
  win(f, Q, 4.2, 4.8, 1.5, 1.35, 3, 3); leaf(f, Q, 4.2, 1.5, 2.4); win(f, Q, 4.2, 2.5, 1.5, 0.8, 4, 1);
  win(f, Q, 10.2, 4, 3.8, 2.2, 8, 3); win(f, Q, 9.1, 1.4, 1.5, 2, 3, 3); win(f, Q, 16.2, 3, 3.8, 3.2, 8, 4); win(f, Q, 16.2, 1.7, 3.8, 0.7, 8, 1); win(f, Q, 22.2, 4.2, 3.7, 2, 8, 3); win(f, Q, 27.6, 1.7, 2.7, 4.5, 6, 6);
  for (const [t, w] of [[4.2, 2.1], [10.2, 4.4], [16.2, 4.4], [22.2, 4.3], [27.6, 3.2]]) ledge(f, Q, PALE, t - w / 2, t + w / 2, 6.3, 6.55, 0.08);

  // The other end: the old gable is still there, plastered red below.
  const Z = alongZ(E, 1); wallZ(E, 1, [HALL, 52.7, SOUTH], foot, oldTop); field(f, Z, PLASTER, 35.9, SOUTH, 0.6, 10.9, 0.035); ledge(f, Z, EDGE, 35.9, SOUTH, 10.9, 11.05, 0.12); plinth(Z, HALL, SOUTH); leaf(f, Z, 50, 3, 3); leaf(f, Z, 60, 1.1, 2.3);
}

/** The seven houses before the old hall, from west to east. */
function southSide(p, f, { foot, wallX, wallZ, plinth }) {
  /** A plain house from the old hall to z1: walls, foot, a flat roof with a thin edge. */
  const house = ([x0, x1, z1], h, hex, { z0 = SOUTH, y0 = foot, edge = COPING } = {}) => {
    wallX(z1, 1, x0, x1, y0, h, hex); wallZ(x0, -1, [z0, z1], y0, h, hex); wallZ(x1, 1, [z0, z1], y0, h, hex); if (z0 !== SOUTH) wallX(z0, -1, x0, x1, y0, h, hex);
    if (y0 === foot) { plinth(alongX(z1, 1), x0, x1); plinth(alongZ(x0, -1), z0, z1); plinth(alongZ(x1, 1), z0, z1); }
    p.block(x0 - 0.2, x1 + 0.2, h - 0.25, h + 0.05, z0 === SOUTH ? z0 : z0 - 0.05, z1 + 0.25, edge); f.quad(FELT, [x0, h + 0.07, z0], [x1, h + 0.07, z0], [x1, h + 0.07, z1], [x0, h + 0.07, z1], UP);
  };
  // The stair house of 1951, with its shaft of ribbed sheet.
  { const [x0, x1, z1] = STAIR, P = alongX(z1, 1), O = alongZ(x0, -1); house(STAIR, 14.1, DEEP, { edge: EDGE });
    rows(f, P, [31.7, 36.1], [3.8, 6.6, 9.4, 12], 1.4, 1.5, 2, 1); rows(f, O, [70.4], [3.8, 6.6, 9.4, 12], 1.4, 1.5, 2, 1);
    p.block(33.1, 34.9, foot, 15.6, z1 - 3, 75.8, SHAFT); for (const [B, a, b] of [[alongX(75.8, 1), 33.1, 34.9], [alongZ(33.1, -1), z1, 75.8], [alongZ(34.9, 1), z1, 75.8]]) for (let t = a + 0.15; t < b; t += 0.3) field(f, B, GROOVE, t - 0.05, t + 0.05, 0.3, 15.5, 0.02);
    leaf(f, P, 31.6, 2, 2.35); leaf(f, P, 36.3, 2, 2.35, INK); for (const [a, b] of [[x0 + 0.2, 33.1], [34.9, x1]]) ledge(f, P, FRAME, a, b, 2.65, 2.8, 1.8); }
  // A low house with a ramp before it.
  { const P = alongX(LOW[2], 1); house(LOW, 5.4, OLD, { edge: SLOPE }); rows(f, P, [40.1, 42.4, 44.8, 47.3], [3.5], 1.2, 1.35, 2, 2); win(f, P, 40.1, 0.9, 1.2, 1.4, 2, 2); leaf(f, P, 42.6, 1.1, 2.3, INK); leaf(f, P, 47.3, 1.7, 2.5);
    p.block(44, 48.8, foot, 0.3, LOW[2], 74.7, PLINTH); }
  // The block of 1938, its end towards the street.
  { const [x0, , z1] = BLOCK, P = alongX(z1, 1), O = alongZ(x0, -1), R = alongZ(BLOCK[1], 1); house(BLOCK, 13.1, OLD);
    rows(f, P, [50.9, 53.8, 56.9, 59.8], [8, 11], 1.45, 1.6, 2, 1); rows(f, P, [50.9, 53.8, 56.9, 59.8], [1.4, 4.8], 2.3, 1.9, 2, 2);
    rows(f, O, [70.2, 72.8, 75.6, 78.4, 84.2, 86.1], [8, 11], 1.45, 1.6, 2, 1); rows(f, O, [84, 86.2], [1.4, 4.6], 1.6, 1.7, 2, 1);
    ledge(f, O, OLD, 79.8, 82.4, foot, 13.1, 0.25); p.block(x0 - 0.25, x0 + 0.6, 13.1, 13.5, 79.8, 82.4, COPING); { const D = alongZ(x0 - 0.25, -1); field(f, D, GATE, 80.4, 81.8, 0, 13, 0.02); win(f, D, 81.1, 2.7, 0.95, 10, 1, 13); leaf(f, D, 81.1, 1.1, 2.2); }
    field(f, O, GATE, 74.6, 79.2, 0, 7.3, 0.04); for (let t = 74.8; t < 79.1; t += 0.4) field(f, O, GROOVE, t - 0.03, t + 0.03, 4.3, 7.3, 0.055); field(f, O, FRAME, 74.7, 79.1, 4.15, 4.35, 0.07); field(f, O, FRAME, 76.87, 76.93, 0.05, 4.15, 0.07);
    rows(f, R, [71, 74.5, 78, 81.5, 85], [8, 11], 1.45, 1.6, 2, 1); }
  // The long wing, the floors of 1941 set back above it.
  { const [x0, x1, z1] = WING, P = alongX(z1, 1), Q = alongX(SOUTH, 1), low = (x, z) => 6.7 + (z1 - z) * 0.03;
    wallX(z1, 1, x0, x1, foot, 6.7); plinth(P, x0, x1, 0.9); slab(f, x0, x1, SOUTH, z1, null, low, SLOPE, [0, 0, 0, 0.25], COPING);
    for (const y of [1.6, 4.7]) rows(f, P, [63.2, 66, 68.8, 84, 86.9, 89.8, 92.7, 95.6, 98.5, 101.3], [y], 2.25, y < 2 ? 1.9 : 1.5, 4, 2);
    win(f, P, 74.2, 1.6, 2.3, 1.9, 4, 2); rows(f, P, [72.6, 75.3, 80.1], [4.7], 1.2, 1.5, 2, 2); win(f, P, 80.1, 1.6, 1.3, 1.9, 2, 2);
    rows(f, Q, [63.2, 65.8, 69.2], [8.3], 1.9, 1.45, 3, 1); rows(f, Q, [64.1, 66, 69.3], [12.3], 1.4, 1.45, 2, 1);
    win(f, Q, 83.2, 8.3, 2.3, 1.45, 3, 1); rows(f, Q, [88.6, 94.5, 100.3], [8.3], 3.6, 1.45, 5, 1); rows(f, Q, range(9).map((i) => 84.4 + i * 2.9), [12.3], 2.3, 1.45, 3, 1); }
  // The plastered block over it, and the open stair before that.
  { const [x0, x1, z1] = COLD; house([x0, x1, z1], 14, PLASTER, { y0: 6.4, edge: EDGE }); hip(f, [x0, x1, SOUTH, z1], 14.3, 0.8, 0.3); win(f, alongX(z1, 1), 74.6, 9.6, 1, 1.1, 2, 1); leafAt(f, alongX(z1, 1), 77.7, 10.4);
    const [cx, cz] = SPIRAL, R = 1.45, turn = (i) => 1.4 + i * 0.34, y = (i) => i * 0.195, n = 54, rim = (i, h) => [cx + R * Math.cos(turn(i)), y(i) + h, cz + R * Math.sin(turn(i))];
    beam(p, [cx, foot, cz], [cx, 13.6, cz], 0.2, ZINC);
    for (const i of range(n)) { for (const d of [UP, DOWN]) f.quad(ZINC, [cx, y(i), cz], rim(i, 0), [rim(i + 1, 0)[0], y(i), rim(i + 1, 0)[2]], [cx, y(i), cz], d); for (const s of [1, -1]) { const o = [s * Math.cos(turn(i + 0.5)), 0, s * Math.sin(turn(i + 0.5))]; f.quad(ZINC, rim(i, -0.18), rim(i + 1, -0.18), rim(i + 1, 0.04), rim(i, 0.04), o); f.quad(ZINC, rim(i, 0.95), rim(i + 1, 0.95), rim(i + 1, 1.02), rim(i, 1.02), o); } beam(p, rim(i, 0), rim(i, 1), 0.03, ZINC); }
    for (const a of [0.4, 1.97, 3.54, 5.11]) beam(p, [cx + 1.6 * Math.cos(a), foot, cz + 1.6 * Math.sin(a)], [cx + 1.6 * Math.cos(a), 13.6, cz + 1.6 * Math.sin(a)], 0.14, ZINC);
    p.block(cx - 0.9, cx + 0.9, 10.3, 10.4, z1, cz, ZINC); p.block(cx - 1, cx + 1, foot, 0.15, cz - 1, cz + 1, PLINTH);
    const ring = range(16).map((i) => [cx + 1.8 * Math.cos((i * Math.PI) / 8), cz + 1.8 * Math.sin((i * Math.PI) / 8)]); lid(f, ring, SPIRAL, 13.75, ZINC); ring.forEach((a, i) => { const b = ring[(i + 1) % 16]; f.quad(ZINC, [a[0], 13.6, a[1]], [b[0], 13.6, b[1]], [b[0], 13.75, b[1]], [a[0], 13.75, a[1]], [a[0] - cx, 0, a[1] - cz]); f.tri(ZINC, [a[0], 13.6, a[1]], [b[0], 13.6, b[1]], [cx, 13.6, cz], DOWN); }); }
  // Three floors, the foot of a chimney, a stair house, and round the corner the lift tower of 1951.
  { const P = alongX(LAST[2], 1), S = alongX(TURRET[2], 1), R = alongZ(TURRET[1], 1); house(LAST, 9.9, OLD); rows(f, P, [104.6, 107.4], [4.6, 7.8], 2.2, 1.5, 4, 2); rows(f, P, [104.6, 107.4], [1.3], 2.2, 1.9, 4, 2);
    house([FLUE[0], TURRET[1], 84.7], 9.9, OLD); house(FLUE, 12.8, OLD, { z0: 84.7 }); p.block(FLUE[0] + 0.25, FLUE[1] - 0.25, 12.85, 14.1, 85, FLUE[2] - 0.3, PALE);
    house(TURRET, 11.6, OLD, { z0: 84.7, edge: EDGE }); rows(f, S, [112.4], [1.7, 4, 6.3], 1.05, 1.1, 2, 2); rows(f, S, [115.2], [2.8, 5.2, 7.6, 10], 0.95, 1.05, 2, 2); leaf(f, S, 114.6, 1, 2.1);
    for (const [t, y, h] of [[83.3, 7.4, 1.5], [78.8, 7.4, 1.5], [76.8, 7.4, 1.5], [78.8, 4.8, 1.3], [76.8, 4.8, 1.3], [83.3, 3, 0.8], [78.8, 3, 0.8], [76.8, 3, 0.7]]) win(f, R, t, y, 1.25, h, 2, 1);
    for (const [t, y, h] of [[81, 7.4, 1.5], [83.3, 4.8, 1.3], [81, 4.8, 1.3]]) field(f, R, DEEP, t - 0.65, t + 0.65, y, y + h, 0.02);
    leaf(f, R, 81.3, 1.1, 2.1); field(f, R, GATE, 76.3, 79.6, 0, 2.4, 0.05); }
  { const [x0, x1, z1] = TAIL, P = alongX(z1, 1); house(TAIL, 15, DEEP, { edge: EDGE }); wallX(SOUTH, -1, x0, x1, 14, 14.75, DEEP); p.block(x0, x0 + 1.1, 15, 15.6, 68, 70, DEEP); p.block(116.7, 118.7, foot, 1.2, z1, 77.7, PLINTH); field(f, P, FRAME, 116.9, 118.5, 1.2, 3.7, 0.04); field(f, P, GATE, 117, 118.4, 1.2, 3.6, 0.06); }
}
/** The door from the plastered block to its stair, at height y. */
const leafAt = (f, P, t, y) => field(f, P, GATE, t - 0.5, t + 0.5, y, y + 2.1, 0.05);
