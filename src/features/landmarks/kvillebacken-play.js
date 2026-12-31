// The playgrounds by Kvillebäcken, what the game has no models for: the shed under sedum, the spiral of timber in the sand, the stepped seats, three orange tents, domes of rubber, the merry-go-round.
// Where each stands and how wide it is: the city's aerial photo of 2025 (CC0). Guesses: all heights but the shed's, the shed's boards and doors. Ground, hedges and the rest: yards/kvillebacken-play.js. docs/reference/kvillebacken-play.md
// Local frame: x to the east, z to the south.
import { paint } from '../../core/landmark-kit.js';
import { UP, board, field, range } from './boards.js';
import { SEDUM } from './roof-garden.js';

const TIMBER = paint('#5b4a3a', 0), PALE = paint('#a58f70', 0), STONE = paint('#a8a49b', 'granite'), SEAT = paint('#8f7a60', 0);
const BOARDS = paint('#6e5a45', 'battens'), DOOR = paint('#4a4f50', 0), TRIM = paint('#3c3f40', 0), CANVAS = paint('#d9793f', 0), SHADE = paint('#b9602f', 0), POLE = paint('#8a8f91', 0);
const RED = paint('#b8473f', 0), YELLOW = paint('#d1a43a', 0), ORANGE = paint('#d08434', 0), ROSE = paint('#cf8f92', 0), DISC = paint('#3f5f86', 0);

const SHED = [[0.2, 17.6], [-4.2, 10.1], [-1.5, 8.6], [2.8, 16]], TALL = 2.8;
const SPIRAL = [[-9, 9.9], [-10, 10.8], [-11.2, 11], [-12.6, 10.6], [-13.8, 9.8], [-14.5, 8.5], [-14.7, 7.1], [-14.4, 5.9], [-13.8, 5], [-12.7, 4.2], [-11.5, 3.9], [-10.2, 3.7], [-9, 3.8], [-7.8, 4.2], [-6.8, 4.9], [-6, 5.8], [-5.5, 6.8], [-5.5, 8], [-5.6, 9.1], [-6.2, 10.8]], THICK = 0.18, HIGH = 0.42;
const DOMES = [[-8.9, -22.8, 0.9, RED], [-6.2, -24.2, 0.9, YELLOW], [-9.2, -20.2, 1.15, ORANGE], [-7.2, -21.7, 0.55, ROSE], [-3, -22.8, 0.55, RED]]; // x, z, m from middle to edge
const TENTS = [[10.9, -27.4, 1.6], [14.6, -32, 1.6], [10, -17.8, 1.4]], POINT = 2.4;
const STEPS = { x: -3.8, z: -16, from: 5.5, deep: 1.1, n: 5, rise: 0.3, turn: [-0.02, 0.86] }; // bent round the middle of the round place, angles from east by south

const ringOf = (r0, r1, n = 8) => { const a = (i) => STEPS.turn[0] + ((STEPS.turn[1] - STEPS.turn[0]) * i) / n, on = (r, i) => [STEPS.x + r * Math.cos(a(i)), STEPS.z + r * Math.sin(a(i))]; return [...range(n + 1).map((i) => on(r0, i)), ...range(n + 1).map((i) => on(r1, n - i))]; };
/** Every piece of the spiral as a ring. */
const PIECES = SPIRAL.slice(1).map((b, i) => { const a = SPIRAL[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = ((b[1] - a[1]) / l) * THICK / 2, v = (-(b[0] - a[0]) / l) * THICK / 2; return [[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]]; });

export default [{
  name: 'Playgrounds by Kvillebäcken', at: [-1021.7, -1768.9], origin: [-1021, -1782], heading: 0, build,
  solids: [SHED, ringOf(STEPS.from, STEPS.from + STEPS.n * STEPS.deep), ...PIECES, ...TENTS.map(([x, z, r]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r * 0.75, z + b * r * 0.75]))],
}];

function build(p, f) {
  shed(p, f);
  for (const ring of PIECES) p.prism(ring, p.ground(...ring[0]) - 0.2, p.ground(...ring[0]) + HIGH, TIMBER, PALE);
  for (const [x, z, r, hex] of DOMES) p.lathe([[r, -0.1], [r, 0.02], [r * 0.85, r * 0.2], [r * 0.5, r * 0.36], [0, r * 0.42]], 16, hex, x, p.ground(x, z), z);
  for (const [x, z, r] of TENTS) tent(p, f, x, z, r);
  // stepped seats: each row a wall of stone under a plank of wood
  const { from, deep, n, rise } = STEPS, y = p.ground(STEPS.x, STEPS.z);
  for (const i of range(n)) { const r = from + i * deep, h = y + rise * (i + 1); p.prism(ringOf(r, from + n * deep), h - rise - (i ? 0 : 0.4), h, STONE, STONE); p.prism(ringOf(r + 0.05, r + 0.45), h - 0.01, h + 0.06, SEAT, SEAT); }
  // the merry-go-round on the pale floor
  const [mx, mz] = [-14.2, -13.2], g = p.ground(mx, mz);
  p.cyl(0.8, 0.8, 0.08, 20, DISC, mx, g + 0.2, mz); p.cyl(0.05, 0.05, 0.9, 8, POLE, mx, g + 0.6, mz); p.cyl(0.32, 0.32, 0.04, 14, POLE, mx, g + 0.95, mz);
}

/** Boards, two doors to the place, a roof of sedum that stands out all round. */
function shed(p, f) {
  const low = Math.min(...SHED.map((v) => p.ground(...v))), top = low + TALL, lip = p.grow(SHED, 0.35);
  p.prism(SHED, low - 0.4, top, BOARDS, TRIM);
  p.prism(lip, top, top + 0.22, TRIM, TRIM);
  const [A, B, C, D] = p.grow(SHED, 0.25), at = (u, v) => [0, 1].map((k) => (A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + C[k] * u) * v), P = (i, k) => { const [x, z] = at(i / 8, k / 3); return [x, top + 0.24, z]; };
  for (const i of range(8)) for (const k of range(3)) f.quad(SEDUM[(i * 5 + k * 7) % 9 + 4], P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1), UP);
  const [a, b] = [SHED[3], SHED[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], s = n[0] * (a[0] - SHED[0][0]) + n[1] * (a[1] - SHED[0][1]) > 0 ? 1 : -1, W = board(a, u, n.map((v) => v * s));
  for (const t of [1.2, 5.4]) field(f, W, DOOR, t, t + 1.1, low + 0.05, low + 2.15, 0.03);
}

/** A pointed roof of canvas on four poles. */
function tent(p, f, x, z, r) {
  const y = p.ground(x, z), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r * 0.75, y + 1.1, z + b * r * 0.75]), tip = [x, y + POINT, z];
  c.forEach((q, i) => { const t = c[(i + 1) % 4], out = [(q[0] + t[0]) / 2 - x, 0.6, (q[2] + t[2]) / 2 - z]; f.tri(i % 2 ? SHADE : CANVAS, q, t, tip, out); f.tri(SHADE, q, t, tip, out.map((v) => -v)); p.limb([q[0], y - 0.2, q[2]], q, 0.05, 0.05, TIMBER, 6); });
}
