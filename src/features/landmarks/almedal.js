// The textile mill at Almedal: the weaving mill of 1888 and 1904 along the old main road, the boiler house with its chimney, the finishing
// house with three saw-teeth, and the old dye house by the river. Walls and windows are read off the photos in the city's study of the mill,
// outlines and roofs off the map and the aerial photo; docs/reference/almedal.md says what is a guess. Without the tenants' signs.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { course, piece, slopes, teeth } from './lyckholms.js';
import { at } from './school-jarntorget.js';

const TAN = paint('#a5967c', 'brick'), GOLD = paint('#ac9b7b', 'brick'), CONCRETE = paint('#a39f96', 'granite'), STONE = paint('#c9c5ba', 'granite'), STEEL = paint('#a9b0b3', 'copper'), BLUE = paint('#7f8c95', 'copper'), DECK = paint('#a3a299', 0), FELT = paint('#5c6063', 0), SOOT = paint('#3d4043', 'wood');
const RUST = paint('#85594f', 0), PANE = paint('#8fa3ab', 0), PALE = paint('#c0b498', 'brick'), IRON = paint('#34373a', 0), WHITE = paint('#bcc1c2', 'copper'), MOSS = paint('#a9b3a8', 'copper'), DOOR = paint('#7d534b', 0), GREY = paint('#8d9498', 'copper');

export default [
  { name: 'Almedal, weaving mill', at: [1973, 2292], origin: [1948.8, 2260.1], heading: -39.8, door: [15, 0], build: weaving },
  { name: 'Almedal, boiler house', at: [1941, 2294], origin: [1932.7, 2280], heading: -42, door: [15, 10], solids: [rect(-4.6, -0.2, -4.4, 0)], build: boiler },
  { name: 'Almedal, finishing house', at: [1971, 2333], origin: [1952.9, 2318.5], heading: 24.2, door: [0, 10], build: finishing },
  { name: 'Almedal, dye house', at: [1932, 2335], origin: [1916, 2314.6], heading: 25.6, door: [8, 0], build: dyeing },
];

const old = { frame: RUST, bar: RUST, fw: 0.06, out: 0.01, depth: 0.2, bars: [2, 3], lit: 0.25, arch: 0.28 };

/** Skylights in a row on a flat or sloping roof: `P(u, v)` = the point `u` along and `v` across. */
function skylights(f, P, n, u0, u1, v0, v1, dir = [0, 1, 0]) {
  const s = (u1 - u0) / n;
  for (let i = 0; i < n; i++) f.quad(PANE, P(u0 + i * s + 0.12, v0), P(u0 + (i + 1) * s - 0.12, v0), P(u0 + (i + 1) * s - 0.12, v1), P(u0 + i * s + 0.12, v1), dir);
}

/** Three floors of yellow-brown brick, small windows under the eaves, a steep roof of steel towards the road with a row of glass boxes. */
function weaving(p, f, drop) {
  const L = 61, W = 17.6, EAVE = 13, TOP = 17.4, main = rect(0, L, 0, W), E = edges(main), [road, south, yard, west] = E;
  f.walls(main, -drop, EAVE, TAN); f.band(main, -drop, 0.35, 0.05, CONCRETE); f.band(main, 4.75, 5, 0.14, STONE); f.band(main, 11.4, 11.6, 0.05, TAN); f.band(main, EAVE - 0.3, EAVE, 0.32, TAN); f.band(main, EAVE, EAVE + 0.12, 0.45, STEEL);
  for (const e of E) { const n = e === road ? 20 : e === yard ? 20 : 6; teeth(f, e, EAVE - 0.28, TAN, 0.4, 0.55);
    const skip = (i) => e === yard && i > 4 && i < 9;
    f.row(e, n, 1.1, 1.45, 2.55, { ...old, skip: (i) => skip(i) || (e === road && i === 7) || e === south || (e === west && i > 1) || (e === yard && i > 16) }); f.row(e, n, 5.7, 1.45, 2.6, { ...old, skip }); f.row(e, n, 8.95, 1.4, 2.1, { ...old, skip });
    f.row(e, n, 11.85, 0.6, 0.6, { ...old, arch: false, bars: [1, 0], skip }); }
  f.window(...at(road, (7.5 * L) / 20), 0, -1, 0.1, 1.9, 3.2, { ...old, glass: DOOR, door: true, arch: true }); piece(p, road, (7.5 * L) / 20 - 1.4, (7.5 * L) / 20 + 1.4, 3.4, 3.7, 0, 0.12, TAN);
  for (const u of [0.3, 20.7, 41, L - 0.3]) f.drain(road, u, -drop, EAVE, { hex: STEEL });
  // The roof: steep to the road and at both ends, a gentle slope to the yard.
  const lip = rect(-0.4, L + 0.4, -0.4, W + 0.4), ridge = rect(5, L - 5, 5.6, 6.2); f.slope(lip, ridge, EAVE + 0.1, TOP, BLUE); f.quad(BLUE, [5, TOP, 5.6], [L - 5, TOP, 5.6], [L - 5, TOP, 6.2], [5, TOP, 6.2], [0, 1, 0]);
  for (let x = 1.5; x < L - 1; x += 0.95) { const k = Math.min(1, x / 5.4, (L - x) / 5.4); p.limb([x, EAVE + 0.12, -0.4], [x, EAVE + 0.12 + (TOP - EAVE) * k, -0.4 + 6 * k], 0.025, 0.025, BLUE, 3); }
  for (let i = 0; i < 9; i++) { const x = 6.8 + i * 5.3, h = (z) => EAVE + 0.1 + ((TOP - EAVE) * (z + 0.4)) / 6; // boxes of glass let into the slope
    f.quad(PANE, [x, h(0.7) + 0.42, 0.7], [x + 4, h(0.7) + 0.42, 0.7], [x + 4, h(2.9) + 0.3, 2.9], [x, h(2.9) + 0.3, 2.9], [0, 1, -1]); f.quad(GREY, [x, h(0.7) - 0.05, 0.7], [x + 4, h(0.7) - 0.05, 0.7], [x + 4, h(0.7) + 0.42, 0.7], [x, h(0.7) + 0.42, 0.7], [0, 0, -1]);
    for (const q of [x, x + 4]) f.quad(GREY, [q, h(0.7) - 0.05, 0.7], [q, h(0.7) + 0.42, 0.7], [q, h(2.9) + 0.3, 2.9], [q, h(2.9), 2.9], [q === x ? -1 : 1, 0, 0]); for (let k = 0; k <= 4; k++) p.limb([x + k, h(0.7) + 0.44, 0.7], [x + k, h(2.9) + 0.32, 2.9], 0.035, 0.035, GREY, 4); }
  const back = (u, z) => [u, TOP - ((TOP - EAVE - 0.1) * (z - 6.2)) / (W + 0.4 - 6.2) + 0.14, z];
  for (const [n, a, b] of [[5, 7, 12.4], [5, 14, 20], [3, 21.5, 25], [4, 39, 43.6], [6, 45, 52]]) skylights(f, back, n, a, b, 10.6, 13.4);
  for (const x of [30, 55]) { p.box(0.9, 1.4, 0.9, GREY, x, TOP - 0.6, 8.5); p.cyl(0.2, 0.2, 1.4, 8, GREY, x + 2, TOP - 0.4, 8); }
  // The stair tower in the yard, and low buildings at both ends.
  const stair = rect(37, 44, W, 23), S = edges(stair); f.walls(stair, -drop, EAVE + 1, TAN); f.band(stair, EAVE + 0.8, EAVE + 1, 0.3, TAN); f.hip(37, 44, W - 3, 23, EAVE + 1, EAVE + 3.6, STEEL, { over: 0.35 });
  for (const y of [2.4, 6.6, 10]) f.row(S[2], 2, y, 1.2, 2.1, old); f.window(40.5, 23, 0, 1, 0, 1.6, 2.4, { ...old, glass: DOOR, door: true });
  const shed = rect(-1.6, 9, W, 24), low = [[L, -0.6], [83.7, -0.6], [82.4, 15.8], [75, 15.8], [75, 20.2], [L, 19.6]], gate = rect(75, 83, 8, 16);
  f.walls(shed, -drop, 3.6, TAN); p.prism(p.grow(shed, 0.25), 3.6, 3.8, GREY, DECK); f.row(edges(shed)[2], 3, 1, 1.4, 1.7, { ...old, arch: false }); f.row(edges(shed)[3], 2, 1, 1.4, 1.7, { ...old, arch: false });
  f.walls(low, -drop, 3.7, GOLD); f.band(low, -drop, 0.4, 0.06, CONCRETE); p.prism(p.grow(low, 0.3), 3.7, 3.95, GREY, STEEL);
  edges(low).forEach((e, i) => { if (i === 5 || e.len < 5) return; f.row(e, Math.round(e.len / 2.9), 1.05, 1.75, 1.75, { ...old, bars: [3, 3], arch: false }); });
  f.walls(gate, 3.8, 6.8, GOLD); f.hip(75, 83, 8, 16, 6.8, 9.2, GREY, { over: 0.4 }); for (const e of edges(gate)) f.row(e, 3, 4.6, 1, 1.4, { ...old, arch: false });
}

/** One floor under a dark saddle roof; the round chimney of yellow brick beside it is 32 m high by its shadow. */
function boiler(p, f, drop) {
  const ring = rect(4.4, 25, 0, 10.2), E = edges(ring), S = 4.6, R = 7.9; f.walls(ring, -drop, S, TAN); f.band(ring, -drop, 0.4, 0.06, CONCRETE);
  f.hip(4.4, 25, 0, 10.2, S, R, FELT, { over: 0.35, end: 0, wall: TAN }); for (const e of [E[0], E[2]]) { teeth(f, e, S, TAN, 0.35); f.row(e, 6, 0.9, 1.5, 2.6, { ...old, skip: (i) => i === 2 }); }
  f.window(...at(E[2], 8.6), 0, 1, 0, 2.4, 3, { ...old, glass: DOOR, door: true }); f.row(E[1], 2, 0.9, 1.5, 2.6, old); f.window(25, 5.1, 1, 0, 5.2, 0.9, 1.3, { ...old, arch: true }); f.row(E[3], 2, 0.9, 1.3, 2.3, old);
  const side = rect(-0.2, 4.4, 0, 8.4); f.walls(side, -drop, 3, SOOT); p.prism(p.grow(side, 0.15), 3, 3.15, IRON, FELT);
  const x = -2.4, z = -2.2; p.box(4.4, 2.2 + drop, 4.4, TAN, x, 1.1 - drop / 2, z); p.box(4.7, 0.2, 4.7, CONCRETE, x, 2.3, z); p.cyl(1.22, 1.75, 28.6, 20, PALE, x, 16.7, z); p.cyl(1.42, 1.3, 0.5, 20, PALE, x, 31.2, z); p.cyl(1.42, 1.42, 0.5, 20, CONCRETE, x, 31.7, z);
  for (const y of [9, 15.5, 22, 28.4]) { const r = 1.75 - ((y - 2.4) * 0.53) / 28.6 + 0.03; p.cyl(r, r, 0.12, 20, IRON, x, y, z); } for (let y = 3.2; y < 31; y += 0.42) p.box(0.34, 0.03, 0.03, IRON, x, y, z + 1.86 - ((y - 2.4) * 0.53) / 28.6);
}

/** Three saw-teeth of 1904 with gables to both lanes, and the two floors of 1947 under a flat roof. */
function finishing(p, f, drop) {
  const W = 21.7, S = 4.9, R = 9.2, T = 6.35, tall = rect(0, W, 3 * T, 40.5), H = 8.3, E = edges(tall), base = rect(0, W, 0, 3 * T), B = edges(base);
  f.walls(base, -drop, S, GOLD); f.band(base, -drop, 0.5, 0.06, CONCRETE);
  for (let i = 0; i < 3; i++) {
    const a = i * T, m = a + T * 0.52, b = a + T;
    for (const [x, s] of [[0, -1], [W, 1]]) {
      f.tri(GOLD, [x, S, a], [x, S, b], [x, R, m], [s, 0, 0]);
      for (const [q, w] of [[a, -1], [b, 1]]) p.limb([x + s * 0.06, S - 0.1, q - w * 0.05], [x + s * 0.06, R - 0.1, m], 0.16, 0.16, GOLD, 4);
      f.block(x, m, s, 0, T - 1.6, S - 0.5, S - 0.3, 0.09, GOLD); f.window(x, m, s, 0, 6.1, 0.8, 1.25, { ...old, arch: true, bars: [1, 1], glass: i ? STONE : undefined, door: false });
      if (s < 0 && i === 2) f.window(x, m, s, 0, 0.1, 2.6, 3.6, { ...old, glass: DOOR, door: true }); else for (const d of [-1.25, 1.25]) f.window(x, m + d, s, 0, 1.2, 1.15, 2.7, old);
    }
    for (const [z, hex, dir] of [[a, WHITE, -1], [b, WHITE, 1]]) { const over = i === 0 && dir < 0 ? 0.35 : 0; f.quad(hex, [-0.25, S - over * 0.6, z + dir * over], [W + 0.25, S - over * 0.6, z + dir * over], [W + 0.25, R, m], [-0.25, R, m], [0, 1, dir]);
      for (let x = 0.8; x < W; x += 1.35) p.limb([x, S + 0.02, z], [x, R + 0.02, m], 0.025, 0.025, hex, 3); }
    p.box(W + 0.6, 0.14, 0.3, WHITE, W / 2, R + 0.03, m);
  }
  teeth(f, B[0], S - 0.1, GOLD, 0.35); course(f, B[0], S - 0.1, 0.12, GOLD, 0.2); f.row(B[0], 6, 1.2, 1.5, 2.6, { ...old, skip: (i) => i === 3 }); f.window(...at(B[0], (3.5 * W) / 6), 0, -1, 0.1, 2.6, 3.4, { ...old, glass: DOOR, door: true });
  f.walls(tall, -drop, H, GOLD); f.band(tall, -drop, 0.5, 0.06, CONCRETE); f.band(tall, H - 0.2, H + 0.12, 0.22, GREY); p.prism(tall, H + 0.02, H + 0.08, FELT, FELT);
  E.forEach((e, i) => { if (!i) { f.window(...at(e, 6), 0, -1, 6.4, 1.2, 1.2, old); return; } const n = i === 2 ? 7 : 7; f.row(e, n, 1, 1.3, 2.3, { ...old, skip: (k) => i === 2 && k === 3 }); f.row(e, n, 4.9, 1.3, 2.2, { ...old, arch: false }); });
  f.window(...at(E[2], W / 2), 0, 1, 0.1, 1.9, 2.5, { ...old, glass: DOOR, door: true });
  for (const [x, z0] of [[8.4, 21.6], [9.6, 30]]) { const bed = rect(x - 1, x + 1, z0, z0 + 7.4); f.walls(bed, H, H + 0.4, GREY); p.prism(bed, H + 0.38, H + 0.4, GREY, GREY); skylights(f, (u, v) => [v, H + 0.42, u], 7, z0 + 0.1, z0 + 7.3, x - 0.85, x - 0.1); skylights(f, (u, v) => [v, H + 0.42, u], 7, z0 + 0.1, z0 + 7.3, x + 0.1, x + 0.85); }
  for (const [x, z] of [[4, 23], [4.6, 25.4], [18.6, 36]]) p.box(1.1, 0.9, 1.1, IRON, x, H + 0.5, z);
}

/** The oldest part, 1870 to 1890: a hall whose northern gable is clad in dark grey, a white-roofed one across it, and a long low row with roof terraces. */
function dyeing(p, f, drop) {
  const hall = rect(0, 13.6, 0, 23), mid = rect(13.6, 19.4, 0, 23), cross = rect(0, 17.6, 23, 42.2), lane = rect(19.4, 26, 5.5, 55), foot = rect(13.6, 19.4, 42.2, 50), H = edges(hall), X = edges(cross), N = edges(lane), S = 5.6;
  f.walls(hall, -drop, S, TAN); f.hip(0, 13.6, 0, 23, S, 9.4, MOSS, { over: 0.35, end: 0, wall: TAN });
  piece(p, H[0], 0, 13.6, -drop, S, 0, 0.12, SOOT); f.tri(SOOT, [0, S, -0.12], [13.6, S, -0.12], [6.8, 9.35, -0.12], [0, 0, -1]); // sheet of a dark grey
  for (const u of [3, 10.6]) f.window(...at(H[0], u), 0, -1, 1, 1.6, 1.9, { ...old, frame: STONE, bar: STONE, arch: false, proud: 0.13, depth: 0.02 }); f.window(6.8, 0, 0, -1, 0.1, 2.2, 2.5, { ...old, frame: STONE, glass: IRON, door: true, arch: false, proud: 0.13, depth: 0.02 }); f.window(6.8, 0, 0, -1, 5.4, 1.3, 1.6, { ...old, frame: STONE, bar: STONE, arch: false, proud: 0.13, depth: 0.02 });
  f.row(H[3], 7, 1, 1.4, 2.5, old); teeth(f, H[3], S - 0.1, TAN, 0.35);
  f.walls(mid, -drop, 6.4, SOOT); p.prism(p.grow(mid, 0.1), 6.4, 6.6, IRON, FELT); f.row(edges(mid)[0], 2, 1.2, 1.6, 1.8, { ...old, frame: STONE, bar: STONE, arch: false });
  for (let i = 0; i < 5; i++) { p.box(2.6, 1.3, 1.7, SOOT, 15.6, 7.2, 6.5 + i * 3.2); f.window(16.9, 6.5 + i * 3.2, 1, 0, 6.8, 1.3, 1, { ...old, arch: false, frame: STONE, bars: [1, 0], depth: 0.02 }); }
  // Across the lane: pale sheet to the south, blue-grey to the north.
  f.walls(cross, -drop, 6.2, TAN); f.hip(0, 17.6, 23, 42.2, 6.2, 9.4, WHITE, { over: 0.35, end: 0, wall: TAN }); f.quad(GREY, [-0.36, 6.24, 22.62], [17.96, 6.24, 22.62], [17.96, 9.44, 32.6], [-0.36, 9.44, 32.6], [0, 1, 0]);
  f.row(X[3], 6, 1, 1.4, 2.5, old); f.row(X[2], 5, 1, 1.4, 2.5, { ...old, skip: (i) => i === 2 }); f.window(...at(X[2], 8.8), 0, 1, 0.1, 2, 2.9, { ...old, glass: DOOR, door: true }); f.row(X[2], 3, 5, 1.1, 1.6, old); teeth(f, X[2], 4.4, TAN, 0.3); skylights(f, (u, v) => [u, 9.4 - ((v - 32.6) * 3.2) / 9.95 + 0.1, v], 2, 3.4, 6.6, 34.6, 37);
  f.walls(foot, -drop, 4.4, TAN); p.prism(p.grow(foot, 0.2), 4.4, 4.6, GREY, DECK); f.row(edges(foot)[2], 2, 1, 1.4, 2, old); f.row(edges(foot)[3], 2, 1, 1.4, 2, old);
  // The row along the lane between the houses.
  f.walls(lane, -drop, S, GOLD); f.band(lane, -drop, 0.4, 0.06, CONCRETE); f.band(lane, S - 0.2, S + 0.1, 0.2, IRON); p.prism(lane, S + 0.02, S + 0.08, FELT, FELT); f.row(N[1], 14, 1, 1.3, 2.4, { ...old, skip: (i) => i % 5 === 2 }); f.row(N[2], 2, 1, 1.5, 2.5, old);
  for (const i of [2, 7, 12]) f.window(...at(N[1], ((i + 0.5) * N[1].len) / 14), 1, 0, 0.1, 1.5, 2.6, { ...old, glass: DOOR, door: true });
  for (let i = 0; i < 9; i++) { const z = 14.5 + i * 4.3; p.box(2.4, 1.7, 2.6, SOOT, 21.7, S + 0.9, z); f.window(22.9, z, 1, 0, S + 0.35, 1.9, 1.1, { ...old, arch: false, frame: STONE, bars: [1, 0], depth: 0.02 }); piece(p, { a: [26, z - 1.6], b: [26, z + 1.6], n: [1, 0], len: 3.2 }, 0, 3.2, S + 0.95, S + 1.02, 0.12, -0.06, IRON); for (let u = 0; u <= 3.2; u += 0.4) p.box(0.03, 0.95, 0.03, IRON, 25.9, S + 0.5, z - 1.6 + u); }
}
