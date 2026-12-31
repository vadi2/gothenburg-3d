// "Engelska längan", Dicksonsgatan 2 to 12: six town houses in one row that Arvid Bjerke drew and built from 1914 to 1916 for himself and five neighbours, after the English garden towns. The tall gable is his own house.
// After docs/reference/lorensbergs-villastad.md: the photographs of every house in the city's detailed plan, eaves and bays from its base map, dormers, chimneys and ridges from the aerial photo of 2025.
// Guesses: the windows on the lane in the east, which only one photograph shows; how steep the roofs are; the south gable; which gates are of boards.
// Local frame: x along the row from Skyttegatan to the south, z to the gardens on Dicksonsgatan. y = 0 lies 33 m over the sea, about the level of the gardens; the lane is 4 m lower.
import { rect } from './facade.js';
import { DOWN, field, ledge, range } from './boards.js';
import { bay, BRICK, CREAM, gardenWall, GRANITE, GREEN, HEAD, lucarne, OAK, PIPE, roof, sides, stack, STEP, TILE, windows } from './lorensberg.js';

const HEADHOUSE = rect(-3, 8.3, 0.5, 14.7), ROW = rect(8.3, 50.5, 0.3, 13.7), END = rect(50.5, 70, 0.3, 14.4);
const G = sides(-3, 8.3, 0.5, 14.7), R = sides(8.3, 50.5, 0.3, 13.7), L = sides(50.5, 70, 0.3, 14.4);
const LENGTH = (t, y, d) => [t, y, d], CROSS = (t, y, d) => [d, y, t]; // the ridge along the row, and across it
const WALL = 25.9, PARTY = [20.6, 33.4, 44];
const BAYS = [[18.3, 22.4, 1.7, 7], [26, 31, 1.6, 3], [35.9, 39.5, 1.6, 7], [46.4, 50, 1.2, 3]];

function build(p, f, drop, ground) {
  const win = windows(f, ground), low = (ring) => Math.min(...ring.map((v) => ground(...v))) - 0.6;
  const plinth = (P, t0, t1, z) => { const n = Math.ceil((t1 - t0) / 4); for (const i of range(n)) { const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n, at = (t) => { const [x, , w] = P(t, 0, 0.2); return ground(x, w); }; ledge(f, P, GRANITE, a, b, Math.min(at(a), at(b)) - 0.6, Math.max(at(a), at(b)) + 0.55, 0.05); } };
  /** A door from the lane: steps, a round arch, a hood of its own bricks. */
  const door = (P, t, w = 1.15, h = 2.5) => {
    const [x, , z] = P(t, 0), y = f.threshold(x, z, P.n[0], P.n[2], w + 0.5), sill = y + 0.45;
    for (const i of range(3)) ledge(f, P, STEP, t - w / 2 - 0.35, t + w / 2 + 0.35, y - 0.4, y + 0.15 * (i + 1), 1.05 - i * 0.35);
    f.window(x, z, P.n[0], P.n[2], sill, w, h, { glass: OAK, frame: HEAD, fw: 0.2, out: 0.03, arch: true, depth: 0.35 });
  };

  // Bjerke's own house: three floors under a roof whose gables look over the gardens and the lane.
  f.walls(HEADHOUSE, low(HEADHOUSE), 9.8, BRICK);
  const T = roof(f, CROSS, { t0: 0.5, t1: 14.7, d0: -3, d1: 8.3, y0: 9.9, y1: 9.7, ridge: [2.65, 16.6] });
  for (const P of [G.S, G.N]) { win(P, 2.65, 10.9, 1.15, 1.25); win(P, 2.65, 13.75, 0.62, 0.62, { arch: true, bars: [1, 1], head: null }); }
  for (const P of [G.S, G.N]) for (const [t, y] of [[1.15, 10.4], [4.15, 10.4], [2.65, 13]]) ledge(f, P, PIPE, t - 0.05, t + 0.05, y, y + 0.65, 0.05); // wall anchors
  win(G.S, -0.6, 7.3, 1.1, 1.5); win(G.S, -0.6, 4, 1.15, 1.7); win(G.S, -0.7, 0.75, 1.9, 1.75, { arch: true, bars: [3, 2] });
  win(G.S, [3.7, 4.95, 6.2], 7.1, 0.92, 1.95, { arch: true, bars: [1, 2], lit: 0.2 });
  field(f, G.S, HEAD, 3, 6.9, 6.86, 7, 0.02);
  bay(f, G.S, 2.9, 7, 1.4, 7, ground(5, 16) - 0.4, 6.6, [[0.9, 1.7], [4, 1.7]]);
  win(G.W, [2.4, 5.4, 9.6, 12.8], 7.4, 0.95, 1.4); win(G.W, [2.4, 9.6, 12.8], 4, 0.95, 1.85, { arch: true }); win(G.W, 5.4, 2.6, 1.1, 3.4, { arch: true, bars: [2, 6] }); win(G.W, [9.6, 12.8], 0.8, 0.95, 1.5); win(G.W, [2.4, 5.4], -1.6, 0.9, 1.3);
  win(G.E, 13.95, 7.4, 0.6, 1.3, { bars: [1, 2] });
  win(G.N, [-1, 2.65, 6.3], 7.3, 1.1, 1.5); win(G.N, [-1, 6.3], 4, 1.15, 1.7); win(G.N, 2.65, 3.2, 1.2, 2.9, { arch: true, bars: [2, 5] }); win(G.N, [-1, 6.3], 0.7, 1.15, 1.7); win(G.N, [-1, 6.3], -2.4, 1, 1.1); door(G.N, 2.65, 1.3, 2.7);
  lucarne(f, T, CROSS, 6.5, -1.2, [-1, 0], 1.3, 1.35, BRICK, TILE, { rise: 0.45 }); lucarne(f, T, CROSS, 10.8, -1.2, [-1, 0], 1.3, 1.35, BRICK, TILE, { rise: 0.45 });
  stack(f, 5.2, 6.4, 12.5, 18, 1.5, 0.95);

  // The long row, two floors to the gardens and three to the lane.
  f.walls(ROW, low(ROW), 6.7, BRICK); f.quad(BRICK, R.S(8.3, 6.6), R.S(50.5, 6.6), R.S(50.5, 7.2), R.S(8.3, 7.2), R.S.n);
  const M = roof(f, LENGTH, { t0: 8.3, t1: 50.5, d0: 0.3, d1: 13.7, y0: 6.7, y1: 7.15, ridge: [7, 13.3], hips: [0, 0] });
  for (const t of [9.4, 12.2, 15.4, 18.4, 22.4, 25.4, 29, 32.2, 35.8, 38.6, 41.6, 45, 47.6]) lucarne(f, M, LENGTH, t, 12.3, [0, 1], 1.05, 1.15, CREAM, TILE);
  for (const t of [10, 11.8, 14.6, 25.2, 28.6, 31, 33.4, 40]) lucarne(f, M, LENGTH, t, 1.9, [0, -1], 1.05, 1.15, CREAM, TILE);
  for (const t of [20.2, 46.2]) crossGable(f, win, t, M);
  for (const [a, b] of [[8.3, PARTY[0]], [PARTY[0], PARTY[1]], [PARTY[1], PARTY[2]], [PARTY[2], 50.5]]) f.drain({ a: [b, 13.7], b: [a, 13.7], n: [0, 1], len: b - a }, 0.25, ground(b, 14) - 0.1, 6.7, { out: 0.1, hex: PIPE });
  win(R.S, [10.2, 12.8, 15.4, 19.2, 21.8, 24.6, 27.2, 29.8, 32.2, 35, 37.7, 40.4, 42.6, 45.6, 48.4], 4.25, 1.1, 1.6);
  win(R.S, [10.3, 24.4, 33.9, 41.4], 0.45, 1.25, 2.45, { bars: [2, 4] }); win(R.S, [12.6, 14.6, 16.6, 43.2, 45.2], 1, 1.15, 1.75);
  for (const [t0, t1, out, n] of BAYS) bay(f, R.S, t0, t1, out, n, ground((t0 + t1) / 2, 15.5) - 0.5, 3.45, [[0.95, 1.75]]);
  win(R.N, [10, 12.6, 15.2, 24.6, 27.2, 29.8, 32.4, 35.6, 38.2, 41], 4.1, 1.05, 1.5); win(R.N, [10, 15.2, 24.6, 35.6, 41, 49], 0.8, 1.1, 1.7); win(R.N, [12.6, 27.4, 38.2], 0.1, 1.2, 3.1, { arch: true, bars: [2, 5] }); win(R.N, [10, 15.4, 18.7, 24.4, 37.4, 41, 49], -2.35, 1, 1.15);
  door(R.N, 12.7); door(R.N, 21.4); door(R.N, 39.4); door(R.N, 44.9);
  porch(f, ground, win);
  stack(f, 20.6, 7, 12, 15.2, 1.7, 1.1); stack(f, 33.4, 7, 12, 15.2, 1.7, 1.1); stack(f, 50, 6.8, 11.5, 15, 1.5, 1);

  // The southern house, a little lower, plain, with three green dormers.
  f.walls(END, low(END), 6.5, BRICK);
  const S = roof(f, LENGTH, { t0: 50.5, t1: 70, d0: 0.3, d1: 14.4, y0: 6.6, ridge: [7.35, 12.8] });
  for (const t of [54.4, 60.3, 65.4]) lucarne(f, S, LENGTH, t, 12.7, [0, 1], 1.35, 1.2, GREEN, GREEN, { round: 0.36, rise: 0.02 });
  for (const t of [54.6, 63.5]) lucarne(f, S, LENGTH, t, 2, [0, -1], 1.2, 1.2, CREAM, TILE);
  win(L.S, [52.4, 55.2, 58, 60.8, 63.6, 66.6], 4, 1.1, 1.6); win(L.S, [52.6, 55.4, 63.4, 66.6], 0.8, 1.2, 1.9);
  f.window(...pair(L.S(59.4, 0)), 0, 1, f.threshold(59.4, 14.4, 0, 1, 1.5), 1.25, 2.5, { glass: OAK, frame: HEAD, fw: 0.2, out: 0.03, arch: true, depth: 0.35 });
  for (const t of [57.4, 61.4]) { f.window(...pair(L.S(t, 0)), 0, 1, 1.35, 0.5, 1, { glass: HEAD, frame: BRICK, fw: 0.05, out: 0.02, arch: true, bars: [0, 0], depth: 0.22 }); } // niches
  win(L.N, [53, 56, 59, 62, 65, 68], 4, 1.05, 1.5); win(L.N, [53, 56, 62, 65, 68], 0.7, 1.1, 1.7); win(L.N, 59, 0, 1.2, 3.1, { arch: true, bars: [2, 5] }); win(L.N, [53, 56, 62, 65, 68], -2.6, 1, 1.15); door(L.N, 59.2);
  win(L.E, [3.4, 7.35, 11.2], 4, 1.1, 1.6); win(L.E, [3.4, 11.2], 0.7, 1.1, 1.7); win(L.E, [5.9, 8.8], 7.9, 1, 1.3); win(L.E, 7.35, 10.6, 0.6, 0.6, { arch: true, bars: [1, 1], head: null });
  stack(f, 59.8, 7.2, 11.5, 15, 1.7, 1.1);

  // Plinths of rough red granite, and the course between the floors.
  for (const [P, a, b] of [[G.S, -3, 8.3], [R.S, 8.3, 50.5], [L.S, 50.5, 70], [G.N, -3, 8.3], [R.N, 8.3, 50.5], [L.N, 50.5, 70], [G.W, 0.5, 14.7], [L.E, 0.3, 14.4]]) plinth(P, a, b);
  for (const [P, a, b, y] of [[G.S, -3, 8.3, 3.5], [G.W, 0.5, 14.7, 3.5], [L.S, 50.5, 70, 3.3], [R.S, 8.3, 50.5, 3.72]]) if (P !== R.S && P !== G.W) field(f, P, HEAD, a, b, y, y + 0.12, 0.014);

  // The gardens.
  gardens(p, f, ground);
}

const pair = ([x, , z]) => [x, z];

/** One of the two gables that break the eaves on the lane, with a window in the roof. */
function crossGable(f, win, t, M) {
  const w = 1.7, y = 6.7, top = 9.6, back = 0.3 + (top - 6.7) / M.k(1), P = (u, v, d) => [t + u, v, d];
  f.tri(BRICK, P(-w, y, 0.28), P(w, y, 0.28), P(0, top, 0.28), [0, 0, -1]); f.quad(BRICK, P(-w, y - 0.6, 0.28), P(w, y - 0.6, 0.28), P(w, y, 0.28), P(-w, y, 0.28), [0, 0, -1]);
  for (const s of [-1, 1]) { f.quad(TILE, P(s * (w + 0.3), y - 0.4, 0), P(0, top + 0.08, 0), P(0, top + 0.08, back), P(s * (w + 0.3), y - 0.4, 0.3), [s, 1, 0]); f.quad(HEAD, P(s * (w + 0.3), y - 0.55, 0), P(0, top - 0.08, 0), P(0, top + 0.08, 0), P(s * (w + 0.3), y - 0.4, 0), [0, 0, -1]); f.quad(HEAD, P(s * (w + 0.3), y - 0.55, 0), P(0, top - 0.08, 0), P(0, top - 0.08, 0.3), P(s * (w + 0.3), y - 0.55, 0.3), DOWN); }
  win(R.N, t, 6.9, 0.9, 1.2, { proud: 0.03 }); win(R.N, [t - 0.75, t + 0.75], 4.1, 0.95, 1.5); win(R.N, t, 0.8, 1.5, 1.7);
}

/** The low entrance building in the middle of the lane. */
function porch(f, ground, win) {
  const ring = rect(28.5, 35.4, -3.3, 0.3), P = sides(28.5, 35.4, -3.3, 0.3), y = -1.6;
  f.walls(ring, Math.min(...ring.map((v) => ground(...v))) - 0.5, y, BRICK); f.band(ring, y - 0.16, y + 0.12, 0.12, CREAM); f.quad(GREEN, ...ring.map(([x, z]) => [x, y + 0.12, z]), [0, 1, 0]);
  const g = f.threshold(31.9, -3.3, 0, -1, 1.6); f.window(31.9, -3.3, 0, -1, g, 1.4, 1.95, { glass: OAK, frame: HEAD, fw: 0.14, out: 0.02, depth: 0.3 }); win(P.N, [29.6, 34.3], g + 0.8, 0.8, 0.9, { bars: [1, 1] });
}

const CROSSWALLS = [[-2.8, 14.7], [7.6, 14.7], [21.6, 16.6], [34, 13.8], [43.8, 13.8], [53, 14.4], [69.8, 14.4]];
function gardens(p, f, ground) {
  gardenWall(p, f, ground, [69.8, WALL], [-2.8, WALL], { gates: [[72.6 - 57.6, 1.3], [72.6 - 47.5, 1.3], [72.6 - 45, 1.3], [72.6 - 32.6, 1.3], [72.6 - 25, 1.3], [72.6 - 13, 1.3], [72.6 - 6, 1.3]].map(([t, w], i) => [t, w, i % 3 === 1 ? 'iron' : 'boards']) });
  for (const [x, z] of CROSSWALLS) gardenWall(p, f, ground, [x, z + 0.05], [x, WALL], { high: x < 0 || x > 60 ? 2.1 : 1.85 });
  const shed = rect(39.4, 42.2, 22.9, 25.6), y = ground(40.8, 24); f.walls(shed, y - 0.4, y + 2.1, BRICK); f.hip(39.4, 42.2, 22.9, 25.6, y + 2.1, y + 3.1, TILE, { over: 0.25 });
}

const strip = ([x, z]) => rect(x - 0.18, x + 0.18, z, WALL);
export default [{
  name: 'Engelska längan', at: [900, 1254.8], origin: [883.9, 1221.6], heading: -52.9, sea: 33, fine: true, open: true,
  solids: [HEADHOUSE, ROW, END, rect(28.5, 35.4, -3.3, 0.3), ...BAYS.map(([a, b, d]) => rect(a, b, 13.7, 13.7 + d)), rect(2.9, 7, 14.7, 16.1), rect(-2.8, 69.8, WALL - 0.18, WALL + 0.18), ...CROSSWALLS.map(strip), rect(39.4, 42.2, 22.9, 25.6)],
  build,
}];
