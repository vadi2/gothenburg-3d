// Plåtverkstaden, the plate shop of the Götaverken shipyard, about 1950: a nave of 121 m, a hall towards the north-east with two gates 8 m high, a wide low hall towards the south-west, an office house of five floors.
// Plan and heights: the city's base map. Roofs: its aerial photo of 2025. The three sides that show most: the drawings and photos in a master's thesis at Chalmers (docs/reference/gotaverken-halls.md), used as reference only.
// Guesses: the long south-west side and the south-west hall's ends below their upper windows, and what the lanterns are made of.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { beam, edges, lid, wall } from './facade.js';
import { DOWN, UP, board, field, ledge, range, worldOf } from './boards.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#a97b63', 'brick'), PLASTER = paint('#ad7265', 'ochre'), TRIM = paint('#b67d6d', 0), CONCRETE = paint('#948c80', 0), PLINTH = paint('#a19c94', 0), GATE = paint('#91625e', 0), GROOVE = paint('#80544f', 0), DOOR = paint('#5f757a', 0);
const FRAME = paint('#7d4139', 0), OLD = paint('#5c5049', 0), EDGE = paint('#9a665b', 0), FELT = paint('#5b6468', 'roofing'), SLOPE = paint('#727b7f', 'roofing'), SHADE = paint('#444c51', 'roofing'), GREEN = paint('#6d7168', 'roofing'), PINK = paint('#a08a86', 0), SKY = paint('#5a6b7c', 'pane'), DOME = paint('#dfe2e1', 0), STEEL = paint('#8f9695', 0), INK = paint('#2b2c2e', 0);
const PANE = [paint('#4b5a63', 'pane'), paint('#505f67', 'paneRoom')], DULL = [paint('#544f49', 'pane'), paint('#5f5a53', 'pane')], HALL = paint('#52626a', 'paneHall');

// Local frame: x along the nave (towards the river, south-east), z across it (south-west), y = 0 on the yard before the gates.
const END = 60.7, WEST = -60.7, N = 12.8, HALL_N = -61.5, OFFICE_N = -77.5, NOTCH = 11.7, STEP = -36.8, SIDE = -16.9, SOUTH = 61.5, BAY = 121.4 / 20;
const ORIGIN = [-1078.65, -176.475], TURN = -21.109, spot = worldOf(ORIGIN, TURN);
const naveTop = (x, z) => 18.9 - Math.abs(z) * 0.047, hallTop = (x, z) => 18.5 - Math.abs(z + 37.1) * 0.053, southTop = (x, z) => 16.4 - (z - N) * 0.0637, officeTop = (x, z) => 14.6 - Math.abs(z + 69.5) * 0.075, sideTop = (x) => 14.3 + (x + 0.7) * 0.037;

const LEAN = [6.6, NOTCH, -46.6, STEP], PORCH = [-67.2, WEST, -5.1, 9.2], SHED = [38.7, 58.9, -86.4, OFFICE_N], FRONT = [22.8, 48, SOUTH, 63.1];
const plan = ([x0, x1, z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export default [
  { name: 'Plåtverkstaden', at: ORIGIN, also: [[0, 40], [30, -35], [-9, -25], [40, -70], [48, -82]].map(spot), origin: ORIGIN, heading: TURN, door: [62, 0], build: works, solids: [LEAN, PORCH, FRONT, [-19.1, SIDE, -29.5, -27.5], [6.9, 8.1, -49.4, -46.6]].map(plan) },
];

let count = 0;
/** Called first by every model that uses `win`: the same panes whatever was built before. */
export const startPanes = () => { count = 0; };
/** A window in small panes, `t` its middle: `cols` by `rows` of them in a thin frame, with a sill. */
export function win(f, P, t, y, w, h, cols, rows, frame = FRAME, glass = PANE) {
  const a = t - w / 2, b = t + w / 2, m = 0.035;
  field(f, P, frame, a - 0.07, b + 0.07, y - 0.07, y + h + 0.07, 0.03);
  const g = glass === HALL ? HALL : glass[hash01(++count * 7.13) < 0.4 ? 1 : 0];
  for (const i of range(cols)) for (const k of range(rows)) field(f, P, g, a + (w * i) / cols + m, a + (w * (i + 1)) / cols - m, y + (h * k) / rows + m, y + (h * (k + 1)) / rows - m, 0.045);
  ledge(f, P, frame, a - 0.1, b + 0.1, y - 0.17, y - 0.07, 0.12);
}
/** Four slim windows, two and two; a pair of square ones, or of tall ones. */
const slims = (f, P, t, frame, glass, y = 10.6) => { for (const d of [-1.75, -0.72, 0.72, 1.75]) win(f, P, t + d, y, 0.62, 2, 1, 3, frame, glass); };
const pair = (f, P, t, frame, glass, y = 6.65) => { for (const d of [-1.27, 1.27]) win(f, P, t + d, y, 1.65, 2.5, 3, 3, frame, glass); };
const tall = (f, P, t, frame, glass, shut = () => false) => { for (const d of [-1.27, 1.27]) if (!shut(t + d)) win(f, P, t + d, 4.1, 1.65, 5.05, 3, 6, frame, glass); };
const post = (f, P, t, w, y0, y1, hex, d = 0.22) => ledge(f, P, hex, t - w / 2, t + w / 2, y0, y1, d);
/** A gate of upright sheets. */
function gate(f, P, t0, t1, h, hex = GATE) {
  field(f, P, hex, t0, t1, 0, h, 0.06);
  if (hex === GATE) for (let t = t0 + 0.6; t < t1 - 0.2; t += 0.6) field(f, P, GROOVE, t - 0.03, t + 0.03, 0.05, h, 0.075);
}
const door = (f, P, t, w = 1, h = 2.2, hex = DOOR) => { field(f, P, FRAME, t - w / 2 - 0.08, t + w / 2 + 0.08, 0, h + 0.08, 0.04); field(f, P, hex, t - w / 2, t + w / 2, 0.04, h, 0.06); };

/** A lantern on a roof: two slopes, along x or along z, following the roof `top`. */
function lantern(f, [x0, x1, z0, z1], along, top, rise, a, b, end) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, low = (x, z) => [x, top(x, z) - 0.05, z], high = (x, z) => [x, top(x, z) + rise, z];
  if (along === 'x') {
    f.quad(a, low(x0, z0), low(x1, z0), high(x1, mz), high(x0, mz), UP); f.quad(b, low(x0, z1), low(x1, z1), high(x1, mz), high(x0, mz), UP);
    for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(end, low(x, z0), low(x, z1), high(x, mz), high(x, mz), [s, 0, 0]);
  } else {
    f.quad(a, low(x0, z0), low(x0, z1), high(mx, z1), high(mx, z0), UP); f.quad(b, low(x1, z0), low(x1, z1), high(mx, z1), high(mx, z0), UP);
    for (const [z, s] of [[z0, -1], [z1, 1]]) f.quad(end, low(x0, z), low(x1, z), high(mx, z), high(mx, z), [0, 0, s]);
  }
}
/** A roof with two slopes (or one) between z0 and z1, with a red edge over the walls that stand free. */
export function slab(f, x0, x1, z0, z1, mid, top, hex, over, edge = EDGE) {
  const [w, e, n, s] = over, X0 = x0 - w, X1 = x1 + e, Z0 = z0 - n, Z1 = z1 + s, y = (z) => top(0, z) + 0.12;
  for (const [a, b] of mid === null ? [[Z0, Z1]] : [[Z0, mid], [mid, Z1]]) {
    f.quad(hex, [X0, y(a), a], [X1, y(a), a], [X1, y(b), b], [X0, y(b), b], UP);
    f.quad(edge, [X0, y(a) - 0.4, a], [X1, y(a) - 0.4, a], [X1, y(b) - 0.4, b], [X0, y(b) - 0.4, b], DOWN);
    for (const [x, o] of [[X0, -1], [X1, 1]]) f.quad(edge, [x, y(a) - 0.4, a], [x, y(b) - 0.4, b], [x, y(b), b], [x, y(a), a], [o, 0, 0]);
  }
  for (const [z, o] of [[Z0, -1], [Z1, 1]]) f.quad(edge, [X0, y(z) - 0.4, z], [X1, y(z) - 0.4, z], [X1, y(z), z], [X0, y(z), z], [0, 0, o]);
}

function works(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5;
  const alongX = (z, s) => board([0, z], [1, 0], [0, s]), alongZ = (x, s) => board([x, 0], [0, 1], [s, 0]); // walls measured in x, or in z
  const wallX = (z, s, x0, x1, y0, y1, hex) => wall(f, { a: [x0, z], b: [x1, z], n: [0, s], len: x1 - x0 }, y0, y1, hex);
  const wallZ = (x, s, cuts, y0, y1, hex) => { for (const i of range(cuts.length - 1)) wall(f, { a: [x, cuts[i]], b: [x, cuts[i + 1]], n: [s, 0], len: cuts[i + 1] - cuts[i] }, y0, y1, hex); };

  // Walls, each once: the lower houses hide the foot of the higher ones.
  wallZ(END, 1, [-N, 0, N], foot, naveTop, BRICK); wallZ(WEST, -1, [-N, 0, 8.6], foot, naveTop, BRICK); wallZ(WEST, -1, [8.6, N], 16, naveTop, BRICK);
  wallX(-N, -1, WEST, SIDE, foot, naveTop, BRICK); wallX(-N, -1, SIDE, -0.7, 13.5, naveTop, BRICK); wallX(-N, -1, -0.7, END, 17, naveTop, BRICK); wallX(N, 1, WEST, END, 16.2, naveTop, BRICK);
  wallZ(END, 1, [HALL_N, -37.1, -N], foot, hallTop, BRICK); wallX(HALL_N, -1, NOTCH, 20.6, foot, hallTop, BRICK); wallX(HALL_N, -1, 20.6, END, 13.8, hallTop, BRICK);
  wallZ(NOTCH, -1, [HALL_N, STEP], foot, hallTop, BRICK); wallX(STEP, -1, -0.7, NOTCH, foot, hallTop, BRICK); wallZ(-0.7, -1, [STEP, -N], 14, hallTop, BRICK);
  wallX(STEP, -1, SIDE, -0.7, foot, sideTop, BRICK); wallZ(SIDE, -1, [STEP, -N], foot, sideTop, BRICK);
  wallX(OFFICE_N, -1, 20.6, END, foot, officeTop, BRICK); wallZ(END, 1, [OFFICE_N, -69.5, HALL_N], foot, officeTop, BRICK); wallZ(20.6, -1, [OFFICE_N, -69.5, HALL_N], foot, officeTop, BRICK);
  wallZ(END, 1, [N, SOUTH], foot, southTop, PLASTER); wallX(SOUTH, 1, -85.2, END, foot, southTop, PLASTER); wallZ(-85.2, -1, [36.2, SOUTH], foot, southTop, PLASTER);
  wallX(36.2, -1, -85.2, -78.7, foot, southTop, PLASTER); wallZ(-78.7, -1, [12.2, 36.2], foot, southTop, PLASTER); wallX(12.2, -1, -78.7, -66.9, foot, southTop, PLASTER); wallZ(-66.9, -1, [8.6, 12.2], foot, southTop, PLASTER); wallX(8.6, -1, -66.9, WEST, foot, southTop, PLASTER);

  // Roofs with their lanterns.
  slab(f, WEST, END, -N, N, 0, naveTop, GREEN, [0.5, 0.5, 0.5, 0.3]);
  slab(f, NOTCH, END, HALL_N, -N, -37.1, hallTop, FELT, [0.5, 0.5, 0.5, 0]); slab(f, -0.7, NOTCH, STEP, -N, null, hallTop, FELT, [0.4, 0, 0.4, 0]);
  slab(f, 20.6, END, OFFICE_N, HALL_N, -69.5, officeTop, FELT, [0.4, 0.4, 0.5, 0]);
  slab(f, -78.7, END, N, SOUTH, null, southTop, FELT, [0.3, 0.4, 0, 0.4]); slab(f, -78.7, -66.9, 12.2, N, null, southTop, FELT, [0.3, 0, 0.3, 0]); slab(f, -85.2, -79, 36.2, SOUTH, null, southTop, FELT, [0.3, 0, 0.3, 0.4]); slab(f, -66.9, WEST, 8.6, N, null, southTop, FELT, [0.3, 0, 0.3, 0]);
  f.quad(GREEN, [SIDE - 0.3, sideTop(SIDE) + 0.1, STEP - 0.3], [-0.7, 14.4, STEP - 0.3], [-0.7, 14.4, -N], [SIDE - 0.3, sideTop(SIDE) + 0.1, -N], UP);
  f.quad(EDGE, [SIDE - 0.3, 13.4, STEP - 0.3], [-0.7, 14, STEP - 0.3], [-0.7, 14.4, STEP - 0.3], [SIDE - 0.3, sideTop(SIDE) + 0.1, STEP - 0.3], [0, 0, -1]); f.quad(EDGE, [SIDE - 0.3, 13.4, STEP - 0.3], [SIDE - 0.3, 13.4, -N], [SIDE - 0.3, sideTop(SIDE) + 0.1, -N], [SIDE - 0.3, sideTop(SIDE) + 0.1, STEP - 0.3], [-1, 0, 0]);
  f.quad(EDGE, [SIDE - 0.3, 13.4, STEP - 0.3], [-0.7, 14, STEP - 0.3], [-0.7, 14, STEP], [SIDE - 0.3, 13.4, STEP], DOWN); f.quad(EDGE, [SIDE - 0.3, 13.4, STEP - 0.3], [SIDE, 13.4, STEP - 0.3], [SIDE, 13.4, -N], [SIDE - 0.3, 13.4, -N], DOWN);
  const over = (top) => (x, z) => top(x, z) + 0.12, rows = [[-57, -44], [-40.8, -28], [-24.5, -11.5], [-8.2, 8.6], [12.2, 24.6], [28.4, 41], [44.6, 57]];
  for (const [x0, x1] of rows) for (const z of [-6.8, 7]) lantern(f, [x0, x1, z - 1.9, z + 1.9], 'x', over(naveTop), 1.5, SKY, PINK, EDGE);
  lantern(f, [-57, 56, -1.9, 1.9], 'x', over(naveTop), 1.7, SKY, PINK, EDGE);
  for (const x of [15, 27.2, 39.4, 51.6]) for (const [a, b] of x < 20 ? [[-34, -16]] : [[-58, -37.1], [-37.1, -16]]) lantern(f, [x - 2, x + 2, a, b], 'z', over(hallTop), 1.3, SHADE, SLOPE, EDGE);
  for (const x of [-69.4, -53.6, -33.4, -21.3, -9.1, 3, 15.2, 27.2, 39.4, 51.5]) lantern(f, [x - 2.3, x + 2.3, x < -50 && x > -60 ? 23 : 15, x < -50 && x > -60 ? 52 : 55.5], 'z', over(southTop), 1.5, SHADE, SLOPE, EDGE);
  for (const [z0, z1] of [[15, 22.6], [52.4, 60.4]]) p.block(-56, -50.6, southTop(0, z0) - 1, southTop(0, z0) + 2, z0, z1, FELT);
  for (const [x, z] of [[-18.2, 20.6], [-6.1, 20.6], [6, 20.6], [-30.3, 50.4], [-18.2, 50.4], [-6.1, 50.4]]) p.block(x - 0.6, x + 0.6, southTop(0, z) - 0.2, southTop(0, z) + 0.55, z - 1.4, z + 1.4, DOME);
  p.block(6, 11.4, 14, southTop(0, 34) + 1.7, 33.2, 34.6, STEEL); p.block(-9, -7.4, 13.5, 15, -24, -22, STEEL); p.block(-5, -3.4, 13.5, 15.6, -27, -25, STEEL);

  // The room on the nave's roof, and the empty frame of a sign beside it.
  const cabin = plan([56, 60.4, -12.4, -4.8]);
  for (const e of edges(cabin)) wall(f, e, 17.8, 22.2, EDGE); p.block(55.6, 60.9, 22.2, 22.45, -12.8, -4.4, EDGE);
  for (const i of range(5)) win(f, alongZ(60.4, 1), -11.5 + i * 1.46, 19.5, 1.1, 2.1, 1, 1); for (const i of range(3)) win(f, alongX(-12.4, -1), 56.9 + i * 1.3, 19.5, 1, 2, 1, 1);
  for (const x of [57.4, 59]) { for (const y of [19.9, 22]) beam(p, [x, y, -4.8], [x, y, 4.6], 0.1, STEEL); for (const i of range(5)) beam(p, [x, 18.7, -4.4 + i * 2.25], [x, 22, -4.4 + i * 2.25], 0.09, STEEL); }

  // The end towards the river: one belt over all of it.
  const E = alongZ(END, 1);
  ledge(f, E, TRIM, HALL_N, SOUTH, 9.75, 10.4, 0.3); field(f, E, TRIM, HALL_N, SOUTH, 9.2, 9.5, 0.05);
  for (const z of [-N, -4.05, 4.05, N]) post(f, E, z, 0.8, 0, Math.abs(z) > 5 ? naveTop(0, z) : 12.7, TRIM); ledge(f, E, TRIM, -N, N, 12.7, 12.95, 0.2);
  for (const z of [-8.45, -2.85, 2.85, 8.45]) win(f, E, z, 14.3, 4.4, 2.85, 6, 3);
  for (const z of [-8.35, 0, 8.35]) { slims(f, E, z); pair(f, E, z); }
  for (const z of [-3.7, 0.12]) { field(f, E, HALL, z, z + 3.58, 0.1, 4.8, 0.04); for (const i of range(4)) field(f, E, FRAME, z + i * 1.19 - 0.05, z + i * 1.19 + 0.05, 0.1, 4.8, 0.06); field(f, E, FRAME, z, z + 3.58, 2.5, 3.1, 0.07); }
  ledge(f, E, FRAME, -3.9, 3.9, 4.8, 5, 0.9, 0.03); capitals(f, (u, v, d) => [END + 0.1 + d, 5.35 + v, -u], 'CURLINGHALL', 0.1, 0.05, INK);
  for (const z of [-9.3, -11.6]) door(f, E, z, 1.1, 2.2, GATE);
  for (const i of range(12)) { const a = (i * Math.PI) / 6, [c, s] = [Math.cos(a), Math.sin(a)]; f.quad(INK, E(0.8 * s - 0.07 * c, 17.5 + 0.8 * c + 0.07 * s, 0.05), E(0.8 * s + 0.07 * c, 17.5 + 0.8 * c - 0.07 * s, 0.05), E(0.55 * s + 0.07 * c, 17.5 + 0.55 * c - 0.07 * s, 0.05), E(0.55 * s - 0.07 * c, 17.5 + 0.55 * c + 0.07 * s, 0.05), E.n); } // the clock without a dial

  const z = (px) => -N - (px - 382) / 19.4; // read off the drawing, 19.4 px to a metre
  for (const px of [573, 705, 845, 985, 1117, 1318]) post(f, E, z(px), px === 705 || px === 985 ? 0.45 : 0.75, px === 705 || px === 985 ? 10.4 : 0, px === 845 || px === 1318 ? hallTop(0, z(px)) - 0.25 : 15.4, TRIM);
  ledge(f, E, TRIM, HALL_N, -N, 15.4, 15.62, 0.16);
  for (const px of [473, 641, 773, 918, 1047, 1218]) slims(f, E, z(px), OLD, DULL);
  for (const px of [473, 1218]) pair(f, E, z(px), OLD, DULL);
  for (const [a, b] of [[828, 583], [1108, 863]]) { gate(f, E, z(a), z(b), 7.95); field(f, E, GROOVE, z(a), z(b), 4.85, 4.95, 0.09); }
  for (const px of [553, 1138]) door(f, E, z(px));

  // The north-east hall's other sides: grey concrete posts, a gate, a shed of two floors in the corner.
  const Q = alongZ(NOTCH, -1), R = alongX(HALL_N, -1), T = alongX(STEP, -1), q = (i) => HALL_N + 3.06 + i * 6.12;
  for (const i of range(5)) post(f, Q, Math.min(STEP - 0.3, HALL_N + 0.35 + i * 6.1), 0.7, 0, hallTop(0, HALL_N + i * 6.1) - 0.2, CONCRETE);
  for (const i of range(4)) { slims(f, Q, q(i), OLD, DULL); if (i) pair(f, Q, q(i), OLD, DULL); else tall(f, Q, q(0), OLD, DULL); }
  gate(f, Q, q(1) - 2.6, q(1) + 2.6, 5.5); door(f, Q, q(0) + 1.5, 1.1);
  for (const [P, x] of [[R, 14.2], [T, 8.9], [T, 2.4]]) { slims(f, P, x, OLD, DULL); pair(f, P, x, OLD, DULL, 6.7); }
  for (const x of [17.2, NOTCH + 0.35]) post(f, R, x, 0.7, 0, 17, CONCRETE); for (const x of [5.6, -0.4]) post(f, T, x, 0.7, 0, 17.9, CONCRETE);
  gate(f, R, 12, 16.8, 5.6); gate(f, T, -0.1, 5.2, 5.6);
  const [l0, l1, l2, l3] = LEAN, L = alongZ(l0, -1);
  for (const e of edges(plan(LEAN))) if (e.n[0] !== 1 && e.n[1] !== 1) { wall(f, e, foot, 2.9, CONCRETE); wall(f, e, 2.9, 5.5, BRICK); }
  p.block(l0 - 0.5, l1, 5.5, 5.75, l2 - 0.4, l3, INK); gate(f, L, l2 + 0.6, l2 + 4.6, 2.5); gate(f, L, l2 + 5.2, l3 - 0.5, 2.5);
  for (const i of range(6)) win(f, L, l2 + 1.1 + i * 1.5, 3.7, 0.75, 1, 2, 2, PLINTH, DULL);
  for (const i of range(9)) p.block(l0 + 0.4, l0 + 1.4, 0.28 + i * 0.3, 0.36 + i * 0.3, l2 - 2.7 + i * 0.28, l2 - 2.4 + i * 0.28, OLD); for (const x of [l0 + 0.4, l0 + 1.4]) beam(p, [x, 0, l2 - 2.8], [x, 2.8, l2 - 0.1], 0.12, GATE);

  // The flat house between the hall and the nave.
  const U = alongZ(SIDE, -1);
  for (const x of [-13.3, -6.6]) { slims(f, T, x, OLD, DULL, 10); pair(f, T, x, OLD, DULL, 3.8); } door(f, T, -10);
  slims(f, U, -34.3, OLD, DULL, 10); for (const v of [-30.1, -26.8, -25.8, -17, -16]) win(f, U, v, 10, 0.62, 2, 1, 3, OLD, DULL); for (const v of [-34.3, -27.6]) pair(f, U, v, OLD, DULL, 3.8); gate(f, U, -23.4, -19.6, 4.6);

  const sx = SIDE - 1.15, sz = -28.5; // a spiral stair up to a door under the eaves
  beam(p, [sx, 0, sz], [sx, 11.2, sz], 0.16, OLD);
  for (const i of range(50)) { const a = i * 0.42, b = a + 0.4, y = 0.2 + i * 0.2, r = 0.95, A = [sx + r * Math.cos(a), y, sz + r * Math.sin(a)], B = [sx + r * Math.cos(b), y, sz + r * Math.sin(b)]; for (const n of [UP, DOWN]) f.quad(OLD, [sx, y, sz], A, B, [sx, y, sz], n); if (i % 2) beam(p, A, [A[0], y + 1, A[2]], 0.04, OLD); }
  p.block(sx - 0.7, SIDE, 10.1, 10.2, sz - 0.6, sz + 0.6, OLD); field(f, U, DOOR, sz - 0.45, sz + 0.45, 10.2, 12.3, 0.06);

  // The office house.
  const O = alongX(OFFICE_N, -1), o = (px) => END - (px - 88) / 17.9, w = (px) => HALL_N - (px - 1328) / 19.4, W = alongZ(20.6, -1);
  for (const px of [219, 274, 330, 389, 448, 508, 566, 622, 677]) for (const y of [5.7, 8.8, 11.95]) win(f, O, o(px), y, 1.55, 1.5, 2, 2, OLD, DULL);
  for (const px of [130, 766]) { for (const y of [5.7, 8.8]) win(f, O, o(px), y, 1.55, 1.5, 4, 3, OLD, DULL); win(f, O, o(px), 12.65, 1.55, 0.75, 4, 2, OLD, DULL); }
  for (const px of [508, 566, 622, 677, 723]) win(f, O, o(px), 2.1, 1.55, 1.85, 4, 4, OLD, DULL);
  for (const P of [E, W]) {
    for (const px of [1357, 1605]) for (const y of [2.55, 5.65, 8.7, 11.75]) win(f, P, w(px), y, 0.67, 1.5, 2, 4, OLD, DULL);
    for (const px of [1398, 1561]) for (const y of [3.95, 7.15, 10.2]) win(f, P, w(px), y, 0.75, 1.5, 2, 3, OLD, DULL);
    for (const px of [1452, 1507]) { for (const y of [5.65, 8.7, 11.75]) win(f, P, w(px), y, 1.55, 1.5, 4, 3, OLD, DULL); win(f, P, w(px), 3, 1.55, 0.85, 4, 2, OLD, DULL); }
    for (const [px, k, h] of [[1410, 1.55, 2.25], [1458, 2.2, 2.55], [1549, 1.55, 2.25]]) door(f, P, w(px), k, h);
  }
  for (const e of edges(plan(SHED))) if (e.n[1] !== 1) wall(f, e, foot, 3.4, BRICK);
  p.block(SHED[0] - 0.3, SHED[1] + 0.3, 3.4, 3.65, SHED[2] - 0.3, SHED[3], INK); for (const i of range(5)) gate(f, alongX(SHED[2], -1), 40.4 + i * 3.3, 42.7 + i * 3.3, 2.9, i % 2 ? GATE : DOOR); door(f, alongZ(SHED[1], 1), -82);

  // The nave's long side: a band of large windows under the eaves, twenty bays between concrete posts.
  const V = alongX(-N, -1), first = WEST + BAY / 2;
  for (const i of range(20)) win(f, V, first + i * BAY, i < 7 ? 14.3 : 17.35, 4.9, i < 7 ? 3 : 0.6, 6, i < 7 ? 3 : 1);
  for (const i of range(8)) post(f, V, i ? WEST + i * BAY : WEST + 0.4, i ? 0.6 : 0.8, 0, 17.9, CONCRETE);
  for (const i of range(7)) { const x = first + i * BAY; slims(f, V, x, FRAME, PANE, 10.4); for (const y of i === 5 || i === 6 ? [7.6] : [2.9, 6.3]) for (const d of [-1.27, 1.27]) win(f, V, x + d, y, 1.65, y > 7 ? 1.6 : 2.7, 3, y > 7 ? 2 : 3); }
  for (const x of [-28.2, -21.6]) field(f, V, HALL, x - 2.4, x + 2.4, 0.1, 3.2, 0.05);
  // Its canopy of steel and glass over the entrance, and the low one beside it.
  f.quad(STEEL, [-31.1, 7.1, -N], [SIDE - 0.4, 7.1, -N], [SIDE - 0.4, 6.6, -17.6], [-31.1, 6.6, -17.6], UP); f.quad(STEEL, [-31.1, 6.95, -N], [SIDE - 0.4, 6.95, -N], [SIDE - 0.4, 6.45, -17.6], [-31.1, 6.45, -17.6], DOWN); p.block(-31.1, SIDE - 0.4, 6.35, 6.65, -17.7, -17.5, INK);
  for (const x of [-30.9, -24.2, SIDE - 0.6]) { p.block(x - 0.08, x + 0.08, 6.2, 6.5, -17.6, -N, INK); beam(p, [x, 9.2, -N], [x, 6.6, -17], 0.06, INK); }
  p.block(-40.2, -31.2, 2.5, 2.65, -18.1, -N, STEEL); for (const x of [-39.9, -35.7, -31.5]) p.block(x - 0.06, x + 0.06, 0, 2.5, -17.9, -17.78, STEEL);

  // The nave's end towards the town.
  const G = alongZ(WEST, -1);
  for (const v of [-12.4, -6.4, 0, 6.4]) post(f, G, v, 0.75, 0, naveTop(0, v) - 0.2, CONCRETE);
  for (const v of [-9.5, -3.2, 3.2]) { win(f, G, v, 14.3, v < -9 ? 3.9 : 4.4, 2.9, 6, 3); slims(f, G, v); if (v < -9) tall(f, G, v); else pair(f, G, v); }
  for (const e of edges(plan(PORCH))) if (e.n[0] !== 1) wall(f, e, foot, 3.2, PLASTER); p.block(PORCH[0] - 0.3, WEST, 3.2, 3.45, PORCH[2] - 0.3, 8.9, INK);
  for (const v of [-2.5, 1.5, 5.5]) win(f, alongZ(PORCH[0], -1), v, 1.1, 1.8, 1.5, 3, 2);

  // The south-west hall: red plaster, grey posts and foot, a pair of tall windows and four slim ones in each bay.
  const side = (P, t0, t1, belt, shut = () => false) => { // `shut`: no tall window here
    const n = Math.round((t1 - t0) / BAY), k = (t1 - t0) / n;
    field(f, P, PLINTH, t0, t1, foot, 1.6, 0.05);
    for (const i of range(n)) { slims(f, P, t0 + (i + 0.5) * k); if (belt) pair(f, P, t0 + (i + 0.5) * k); else tall(f, P, t0 + (i + 0.5) * k, undefined, undefined, shut); }
    for (const i of range(n + 1)) post(f, P, Math.max(t0 + 0.3, Math.min(t1 - 0.3, t0 + i * k)), 0.6, 0, 12.9, belt ? TRIM : PLINTH, 0.18);
  };
  side(E, N + 0.4, SOUTH, true); side(alongZ(-85.2, -1), 36.2, SOUTH, false); side(alongZ(-78.7, -1), 12.2, 36.2, false);
  side(alongX(SOUTH, 1), -85.2, FRONT[0], false, (x) => x > 6 && x < 14); // the footbridge from the yellow office ends there
  side(alongX(SOUTH, 1), FRONT[1], END, false);
  for (const i of range(4)) slims(f, alongX(SOUTH, 1), FRONT[0] + 3.15 + i * 6.3);
  for (const e of edges(plan(FRONT))) if (e.n[1] !== -1) wall(f, e, foot, 9, PLASTER); p.block(FRONT[0] - 0.2, FRONT[1] + 0.2, 9, 9.2, SOUTH, FRONT[3] + 0.3, INK);
  for (const i of range(8)) for (const y of [1.2, 4.2, 7]) win(f, alongX(FRONT[3], 1), FRONT[0] + 1.6 + i * 3.15, y, 1.3, 1.3, 2, 1);
}
