// Merkurhuset on Skeppsbron, by Ernst Krüger, 1898-99: offices for shipping companies, pink plaster between buff stone, a square tower over the entrance and a round turret hung on each corner to the river.
// The two gables from the elevations of the architects of the new part beside it (merkurhuset.js), the river front from photographs taken straight on, before and after the repair of 2021-23, the roof from one
// taken by drone (docs/reference/merkurhuset-ekmansgatan.md); the plan from the city's base map.
// Guesses: the walls to the yard, the depth of the square tower, what stands in the openings of the ground floor, which were boarded up in the photographs.
// Local frame: x along the river front from Surbrunnsgatan to the north-east, z = 0 that front, growing towards Stora Badhusgatan.
import { paint } from '../../core/landmark-kit.js';
import { kerb, wallOf } from './avenyn-parts.js';
import { along, DOWN, field, ledge, range, UP } from './boards.js';
import { edges, LIT, rect } from './facade.js';
import { front } from './haga-corners.js';

const PINK = paint('#c79d97', 'ochre'), BUFF = paint('#b4a79a', 'granite'), STONE = paint('#b9ac9e', 0), ROUGH = paint('#a09386', 'granite'), JOINT = paint('#8d8177', 0), GRANITE = paint('#aa9f92', 'granite');
const ROSE = paint('#b58c84', 'ochre'), WINE = paint('#8d6a62', 'granite'), ROSY = paint('#a87f77', 0), BROWN = paint('#4b3026', 0), OAK = paint('#a86b38', 'wood'), GATE = paint('#54504c', 'wood');
const SLATE = paint('#464a4f', 'slate'), SHEET = paint('#3a3e42', 'roofing'), BLACK = paint('#26282b', 0), LEAD = paint('#8a9299', 0);

const L = 58.4, MAIN = 15.9, SOUTH = 22.1, NORTH = 18.6, YARD = [12.7, 45.3], CUT = 2.46, MID = L / 2, HALF = 3.15, OUT = 0.35, DEPTH = 5.6; // the depths of the three wings; the square tower's half width and how far it stands out and back
const RING = [[CUT, 0], [L - CUT, 0], [L, CUT], [L, NORTH], [YARD[1], NORTH], [YARD[1], MAIN], [YARD[0], MAIN], [YARD[0], SOUTH], [0, SOUTH], [0, CUT]];
const SOLID = [[CUT, 0], [MID - HALF, 0], [MID - HALF, -OUT], [MID + HALF, -OUT], [MID + HALF, 0], ...RING.slice(1)];
// Seen from the street, `t` runs from left to right.
const RIVER = wallOf([L - CUT, 0], [CUT, 0], [0, -1]), TOWER = wallOf([MID + HALF, -OUT], [MID - HALF, -OUT], [0, -1]), LEFT = wallOf([0, CUT], [0, SOUTH], [-1, 0]), RIGHT = wallOf([L, NORTH], [L, CUT], [1, 0]);
const C0 = RIVER.len / 2, BAY = 6.4; // the middle of the front; the stone bays by the corners reach this far from them
const HIGH = 2.4, FLOORS = [4.5, 8.28, 11.95, 15.65], S1 = 3.8, S2 = 7.35, FRIEZE = 18.35, EAVE = 19.25, RIDGE = 23.85, LIFT = 24.55; // sills of the four floors, two string courses, the frieze, the eaves, the flat top of the roof and that of the tower
const PAIR = 0.76, SINGLES = [9.4, 17.1], PAIRS = [5.55, 13.25, 20.95], SIDE = 24.8; // window axes of the river front, from its middle

export default [{ name: 'Merkurhuset', at: [-701.3, 404.2], origin: [-721.67, 415.77], heading: 56, door: [MID, -1.2], fine: true, open: true, solids: [SOLID], build }];

function build(p, f, drop) {
  const g = f.fine ?? f;
  riverFront(f, g, drop); tower(p, f, g, drop);
  gable(f, g, LEFT, (z) => z - CUT, drop, [[7.9, 1.8, 1.25], [10.9, 1.8, 1.25], [14.7, 1.25, 1.25], [16.35, 1.25, 1.25], [20.1, 1.8, 1.25]], { gate: 20.1, doors: [14.7], pipe: 12.75, dormers: [10.9, 18.2] });
  gable(f, g, RIGHT, (z) => NORTH - z, drop, [[17.4, 1.5, 1.25], [14.74, 1.6, 1.25], [12.4, 1.6, 1.25], [10, 1.6, 1.25], [7.6, 1.6, 1.25]], { gate: 17.4, doors: [14.74, 7.6], pipe: 13.6, dormers: [11.2] });
  for (const south of [true, false]) turret(p, f, south, drop);
  yard(f, drop); roof(f);
}

const WINDOW = { fw: 0.17, out: 0.03, bars: [1, 2], bar: BROWN, thick: 0.03, sill: 0.09, lit: 0.45 };

/** The stone round the windows on `axes`: strips under the sills and over the heads from t0 to t1, and long and short blocks beside each window. */
function dressed(g, F, P, axes, sill, t0, t1, hex) {
  for (const y of [sill - 0.38, sill + HIGH + 0.12]) field(g, P, hex, t0, t1, y, y + 0.24, 0.015);
  for (const [t, w] of axes) for (const s of [-1, 1]) if (!axes.some(([u]) => (u - t) * s > 0 && Math.abs(u - t) < 2)) for (let k = 0; k < 6; k++) { // not between the two windows of a pair
    const a = t + s * (w / 2 + 0.17), b = a + s * (k % 2 ? 0.14 : 0.32); field(g, P, hex, Math.min(a, b), Math.max(a, b), sill - 0.14 + k * 0.4, sill + 0.26 + k * 0.4, 0.015);
  }
}

/** One of the narrow stone bays beside a corner, with its window at `t`: stone up to the third floor, above it pink between long and short blocks, and three small windows in the wall over the eaves. */
function stoneBay(f, g, F, P, t0, t1, t, drop) {
  field(f, P, GRANITE, t0, t1, -drop, S1); field(f, P, BUFF, t0, t1, S1, FLOORS[2] - 0.7); field(f, P, PINK, t0, t1, FLOORS[2] - 0.7, FRIEZE); field(f, P, BUFF, t0, t1, FRIEZE, EAVE + 1.15);
  F.window(t, 0.75, 1.8, 2.3, { ...WINDOW, frame: STONE, sill: 0 });
  for (const y of FLOORS) F.window(t, y, 1.25, HIGH, { ...WINDOW, frame: STONE });
  for (const y of FLOORS.slice(2)) dressed(g, F, P, [[t, 1.25]], y, t0, t1, BUFF);
  F.corners([t0 + 0.3, t1 - 0.3], FLOORS[2] - 0.6, FRIEZE, 0.6, STONE);
  for (const s of [-1, 0, 1]) F.window(t + s * 1.05, EAVE + 0.35, 0.55, 0.55, { fw: 0.08, out: 0.03, frame: STONE, bars: [0, 0], bar: BROWN, lit: 0.3 });
  F.lines(range(7).map((i) => 0.55 + i * 0.47), 0.03, JOINT, t0, t1); F.lines(range(8).map((i) => S1 + 0.5 + i * 0.4), 0.03, JOINT, t0, t1); F.lines(range(8).map((i) => S2 + 0.5 + i * 0.4), 0.03, JOINT, t0, t1);
  ledge(f, P, STONE, t0, t1, S1, S1 + 0.3, 0.16); ledge(f, P, STONE, t0, t1, S2, S2 + 0.24, 0.13);
  ledge(f, P, STONE, t0, t1, FRIEZE, FRIEZE + 0.2, 0.12); ledge(f, P, STONE, t0, t1, EAVE - 0.3, EAVE - 0.05, 0.22);
  ledge(f, P, BLACK, t0 - 0.05, t1 + 0.05, EAVE + 1.15, EAVE + 1.25, 0.18, -0.9);
  const end = t0 || t1, y0 = EAVE - 0.05, y1 = EAVE + 1.15; kerb(f, P, BUFF, t0, t1, y0, y1, -0.9); // the back of that wall and its end away from the corner
  f.quad(BUFF, P(end, y0, 0), P(end, y0, -0.9), P(end, y1, -0.9), P(end, y1, 0), P.u.map((v) => (t0 ? -v : v)));
}

function riverFront(f, g, drop) {
  const F = front(f, RIVER), P = along(RIVER), end = RIVER.len, bay = BAY - CUT;
  for (const s of [-1, 1]) {
    const T = (u) => C0 + s * u, [t0, t1] = s < 0 ? [bay, C0 - HALF] : [C0 + HALF, end - bay], axes = [...PAIRS.flatMap((u) => [[T(u - PAIR), 1.15], [T(u + PAIR), 1.15]]), ...SINGLES.map((u) => [T(u), 1.3])];
    field(f, P, GRANITE, t0, t1, -drop, S1); field(f, P, BUFF, t0, t1, S1, S2); field(f, P, PINK, t0, t1, S2, FRIEZE); field(f, P, BUFF, t0, t1, FRIEZE, EAVE);
    for (const [t, w] of axes) { F.window(t, 0.75, w + 0.12, 2.3, { ...WINDOW, frame: STONE, sill: 0 }); for (const y of FLOORS) F.window(t, y, w, HIGH, { ...WINDOW, frame: STONE }); }
    for (const y of FLOORS.slice(1)) dressed(g, F, P, axes, y, t0, t1, BUFF);
    for (const u of [7.63, 11.17, 15.33, 18.87]) field(f, P, ROUGH, T(u) - 0.5, T(u) + 0.5, FLOORS[0] - 0.1, FLOORS[0] + HIGH, 0.03);
    F.lines(range(7).map((i) => 0.55 + i * 0.47), 0.03, JOINT, t0, t1); F.lines(range(7).map((i) => S1 + 0.5 + i * 0.4), 0.025, JOINT, t0, t1, 0.034); F.lines([FRIEZE + 0.42], 0.03, JOINT, t0, t1);
    ledge(f, P, STONE, t0, t1, S1, S1 + 0.3, 0.16); ledge(f, P, STONE, t0, t1, S2, S2 + 0.24, 0.13); ledge(f, P, STONE, t0, t1, FRIEZE, FRIEZE + 0.12, 0.08);
    ledge(f, P, STONE, t0, t1, EAVE - 0.3, EAVE - 0.12, 0.2); ledge(f, P, BLACK, t0, t1, EAVE - 0.12, EAVE + 0.02, 0.36);
    for (const t of [T(HALF + 0.16), T(MID - BAY - 0.16)]) F.drain(t, 0.2, EAVE - 0.1, BLACK, 0.17);
    stoneBay(f, g, F, P, s < 0 ? 0 : end - bay, s < 0 ? bay : end, T(SIDE), drop);
  }
}

/** The square tower over the entrance, with a small eight-sided one on each corner and a bell cote on its steep roof. */
function tower(p, f, g, drop) {
  const F = front(f, TOWER), P = along(TOWER), m = HALF, W = 2 * HALF, ring = rect(MID - HALF, MID + HALF, -OUT, DEPTH), walls = edges(ring), pier = [0.35, W - 0.35];
  field(f, P, GRANITE, 0, W, -drop, S1 + 3); field(f, P, BUFF, 0, W, S1 + 3, FLOORS[2] - 0.75); field(f, P, PINK, 0, W, FLOORS[2] - 0.75, FRIEZE); field(f, P, BUFF, 0, W, FRIEZE, LIFT);
  for (const e of walls) if (e.n[1] > -0.5) { const Q = along(e), side = e.n[1] < 0.5; field(f, Q, PINK, 0, e.len, EAVE - 1, LIFT); const a = e.a[1] < e.b[1] ? 0 : e.len - OUT; if (side) field(f, Q, BUFF, a, a + OUT, -drop, EAVE - 1); for (const t of [0, e.len - 0.6]) field(f, Q, BUFF, t, t + 0.6, EAVE - 1, LIFT, 0.02); if (side) f.window(e.a[0], DEPTH / 2, ...e.n, 22.9, 1.3, 0.8, { fw: 0.14, out: 0.04, frame: STONE, bar: BROWN, bars: [2, 0] }); }
  // Door of oak in a round arch of granite, glass in small panes above it; over it a carved panel.
  F.door(m, 5.35, 3.3, { arch: true, frame: GRANITE, fw: 0.5, out: 0.12, glass: OAK, bar: BROWN, bars: [1, 2], door: true, panes: true, depth: 0.55 });
  F.block(m, 0.5, 5.3, 6.1, 0.26, STONE); F.keep(m - 2.2, m + 2.2, 0, 6);
  field(f, P, ROUGH, m - 2, m + 2, 6.55, 7.45, 0.04); for (const y of [6.45, 7.45]) ledge(g, P, STONE, m - 2.05, m + 2.05, y, y + 0.1, 0.1);
  for (const y of FLOORS.slice(1)) {
    F.window(m, y, 1.05, HIGH, { ...WINDOW, frame: STONE }); for (const s of [-1.25, 1.25]) F.window(m + s, y, 0.55, HIGH, { ...WINDOW, bars: [0, 2], frame: STONE });
    if (y > FLOORS[1]) { dressed(g, F, P, [[m, 3.1]], y, 0, W, BUFF); field(g, P, BUFF, m - 1.55, m + 1.55, y + HIGH + 0.12, y + HIGH + 0.36, 0.02); }
  }
  F.corners(pier, FLOORS[2] - 0.7, FRIEZE, 0.75, STONE);
  F.block(m, 3.9, FLOORS[2] + HIGH + 0.5, FLOORS[2] + HIGH + 0.66, 0.3, STONE); // straight hood on the third floor, on the second one with an arch over a shield
  for (const s of [-1, 1]) F.block(m + s * 1.45, 1.1, FLOORS[1] + HIGH + 0.45, FLOORS[1] + HIGH + 0.61, 0.3, STONE);
  arch(f, P, m, FLOORS[1] + HIGH + 0.45, 0.98, 0.6, 0.2, STONE, ROUGH);
  ledge(f, P, STONE, 0, W, FRIEZE - 0.1, FRIEZE + 0.12, 0.12); lettering(f, P, 'MERKUR', m, EAVE - 0.35, 0.72);
  for (const u of [-1.1, 0, 1.1]) { F.window(m + u, 20.65, 0.75, 1.1, { fw: 0.1, frame: STONE, bar: BROWN, bars: [0, 0], lit: 0.3 }); F.window(m + u, 22.05, 0.75, 0.5, { fw: 0.1, frame: STONE, bar: BROWN, bars: [3, 1], thick: 0.015, lit: 0.3 }); }
  F.lines(range(13).map((i) => 0.5 + i * 0.5), 0.03, JOINT); F.lines(range(9).map((i) => 7.1 + i * 0.45), 0.03, JOINT);
  F.lines(range(14).map((i) => FRIEZE + 0.35 + i * 0.42).filter((y) => y < EAVE - 0.4 || y > EAVE + 0.45), 0.025, JOINT, 0, W);
  ledge(f, P, STONE, 0, W, 20.05, 20.2, 0.1); f.band(ring, LIFT - 0.22, LIFT, 0.16, STONE); f.band(ring, LIFT, LIFT + 0.1, 0.24, BLACK);
  for (const s of [-1, 1]) for (const z of [-0.12, DEPTH - 0.25]) {
    const x = MID + s * (HALF - 0.22), foot = z < 0 ? 19.3 : 21;
    turn(f, [x, z], 8, [[0.2, foot], [0.45, foot + 0.35], [0.66, foot + 0.75], [0.6, foot + 0.9], [0.6, 25.3], [0.76, 25.5], [0.76, 25.7]], BUFF); turn(f, [x, z], 8, [[0.8, 25.7], [0.04, 27.3]], SHEET);
  }
  // The roof, its bell cote and the spike.
  const z = (DEPTH - OUT) / 2, sq = (r) => rect(MID - r, MID + r, z - r, z + r);
  f.slope(ring, sq(0.62), LIFT + 0.1, 30, SHEET); f.band(sq(0.62), 30, 30.12, 0.1, BLACK); f.quad(BLACK, ...sq(0.62).map(([a, b]) => [a, 30.12, b]), UP);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.walls(rect(MID + a * 0.44 - 0.12, MID + a * 0.44 + 0.12, z + b * 0.44 - 0.12, z + b * 0.44 + 0.12), 30.1, 31.5, SHEET);
  f.walls(sq(0.54), 31.15, 31.5, SHEET); f.slope(sq(0.8), sq(0.3), 31.5, 32.2, SHEET); f.slope(sq(0.3), sq(0.04), 32.2, 33, SHEET); f.quad(BLACK, ...sq(0.8).map(([a, b]) => [a, 31.5, b]), DOWN);
  spike(p, f, MID, z, 32.9, 2.4);
}

/** A ball and a thin rod on a roof's tip. */
function spike(p, f, x, z, y, high) { turn(f, [x, z], 8, [[0.05, y], [0.2, y + 0.2], [0.05, y + 0.42]], LEAD); p.limb([x, y, z], [x, y + high, z], 0.045, 0.02, LEAD, 6); }

/** Lathe work: a round or many-sided body through `line`, a list of [radius, height] from below. `flat` = the outward angle of one wide face, for a window. */
function turn(f, [x, z], sides, line, hex, flat = null) {
  const w = 0.485, angles = flat === null ? range(sides).map((i) => ((i + 0.5) * 2 * Math.PI) / sides) : range(sides).map((i) => flat + w + ((2 * Math.PI - 2 * w) * i) / (sides - 1)); // `w` = half the angle that the wide face takes up
  for (let k = 0; k + 1 < line.length; k++) {
    const [r0, y0] = line[k], [r1, y1] = line[k + 1];
    angles.forEach((a, i) => { const b = angles[(i + 1) % sides] + (i + 1 === sides ? 2 * Math.PI : 0), m = (a + b) / 2, Q = (q, r, y) => [x + Math.cos(q) * r, y, z + Math.sin(q) * r]; f.quad(hex, Q(a, r0, y0), Q(b, r0, y0), Q(b, r1, y1), Q(a, r1, y1), [Math.cos(m) * (y1 - y0), r0 - r1, Math.sin(m) * (y1 - y0)]); });
  }
}

/** The round turret on a corner to the river, over the cut-off corner with the door. */
function turret(p, f, south, drop) {
  const d = 1.1, c = [south ? d : L - d, d], face = south ? -0.75 * Math.PI : -0.25 * Math.PI, sides = 16, body = (line, hex) => turn(f, c, sides, line, hex, face), n = [Math.cos(face), Math.sin(face)];
  const E = south ? wallOf([CUT, 0], [0, CUT], n) : wallOf([L, CUT], [L - CUT, 0], n), F = front(f, E), P = along(E), m = E.len / 2;
  field(f, P, GRANITE, 0, E.len, -drop, S1); field(f, P, BUFF, 0, E.len, S1, EAVE); F.door(m, 3.05, 1.5, { fw: 0.2, frame: STONE, glass: BROWN, bar: BROWN, bars: [1, 2], panes: true, door: true });
  F.lines(range(7).map((i) => 0.55 + i * 0.47), 0.03, JOINT); F.lines(range(7).map((i) => S1 + 0.5 + i * 0.4), 0.03, JOINT); ledge(f, P, STONE, 0, E.len, S1, S1 + 0.3, 0.16);
  body([[0.15, 5.1], [0.36, 5.3], [0.4, 5.6], [0.72, 5.85], [0.78, 6.15], [1.12, 6.4], [1.2, 6.7], [1.55, 6.95], [1.7, 7.15], [1.7, 7.45], [1.5, 7.55]], STONE);
  body([[1.5, 7.55], [1.5, FLOORS[2] - 0.7]], BUFF); body([[1.5, FLOORS[2] - 0.7], [1.5, FRIEZE]], PINK);
  for (const y of FLOORS.slice(1)) for (const q of [y - 0.38, y + HIGH + 0.12]) body([[1.5, q], [1.53, q], [1.53, q + 0.24], [1.5, q + 0.24]], STONE);
  body([[1.5, FRIEZE], [1.72, FRIEZE + 0.3], [1.72, FRIEZE + 0.6], [1.6, FRIEZE + 0.75]], STONE); body([[1.6, FRIEZE + 0.75], [1.6, 21.45]], PINK); body([[1.6, 21.2], [1.64, 21.2], [1.64, 21.6], [1.85, 21.8], [1.85, 22.1], [2.1, 22.25]], STONE);
  body([[2.1, 22.25], [2.18, 22.25], [2.18, 22.36], [1.78, 22.85], [1.5, 23.8], [0.12, 29.1], [0.16, 29.4]], SHEET); body([[0.22, 29], [0.05, 29.9]], LEAD); spike(p, f, c[0], c[1], 29.8, 1.7);
  const W = (a, r, y, w, h, o) => f.window(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, Math.cos(a), Math.sin(a), y, w, h, { ...WINDOW, frame: STONE, fw: 0.1, ...o }), half = 0.485;
  for (const y of FLOORS.slice(1)) W(face, 1.5 * Math.cos(half), y, 1.12, HIGH);
  W(face, 1.6 * Math.cos(half), 19.5, 1.05, 1.6, { sill: 0, bars: [1, 1] });
  const step = (2 * Math.PI - 2 * half) / (sides - 1); for (const s of [-1, 1]) W(face + s * (half + step * 1.5), 1.6 * Math.cos(step / 2), 19.5, 0.44, 1.6, { sill: 0, fw: 0.06, bars: [0, 1] });
  for (const q of [[south ? BAY : L - BAY, 0], [south ? 0 : L, BAY]]) { turn(f, q, 12, [[0.12, 18.2], [0.3, 18.45], [0.34, 18.75], [0.52, 19.05], [0.52, 19.2], [0.46, 19.3], [0.46, 20.9], [0.62, 21.05], [0.62, 21.15]], STONE); turn(f, q, 12, [[0.62, 21.15], [0.42, 21.3], [0.32, 22], [0, 22.02]], SHEET); }
}

/** A gable: pink plaster by the street corner's stone bay, the two lowest floors in darker red. `axes` = [z, width of the windows on the two lowest floors, on the two highest]; `at` turns z into metres along the wall. */
function gable(f, g, e, at, drop, axes, { gate, doors, pipe, dormers }) {
  const F = front(f, e), P = along(e), left = e === LEFT, bay = at(BAY), [t0, t1] = left ? [bay, e.len] : [0, bay], b0 = left ? 0 : bay, b1 = left ? bay : e.len, plain = { ...WINDOW, frame: ROSE };
  field(f, P, ROSE, t0, t1, -drop, S2); field(f, P, PINK, t0, t1, S2, EAVE);
  for (const [z, low, high] of axes) {
    const t = at(z);
    if (z === gate) F.door(t, 2.85, 2.3, { fw: 0.12, frame: ROSY, glass: GATE, bar: BLACK, bars: [3, 1], door: true, fan: false, depth: 0.5 });
    else if (doors.includes(z)) F.door(t, 2.75, 1.15, { fw: 0.14, frame: ROSY, glass: BROWN, bar: BROWN, bars: [1, 2], door: true, panes: true });
    else F.window(t, 0.75, low, 2.25, { ...plain, frame: ROSY, sill: 0 });
    F.window(t, FLOORS[0], low, HIGH, { ...plain, frame: ROSY, bars: [low > 1.4 ? 2 : 1, 2] }); F.window(t, FLOORS[1], low, HIGH, { ...plain, frame: PINK, bars: [low > 1.4 ? 2 : 1, 2] });
    for (const y of FLOORS.slice(2)) F.window(t, y, high, HIGH, { ...plain, frame: PINK });
  }
  const T = axes.map(([z, w]) => [at(z), w]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < T.length; i++) { const a = T[i][0] + T[i][1] / 2 + 0.32, b = T[i + 1][0] - T[i + 1][1] / 2 - 0.32; if (b - a > 0.3) field(f, P, WINE, a, b, FLOORS[0] - 0.1, FLOORS[0] + HIGH, 0.02); }
  F.lines(range(7).map((i) => 0.55 + i * 0.47), 0.03, WINE, t0, t1); F.lines(FLOORS.slice(1).flatMap((y) => [y - 0.35, y + HIGH + 0.3]), 0.03, ROSE, t0, t1);
  ledge(f, P, ROSY, t0, t1, S1, S1 + 0.3, 0.16); ledge(f, P, ROSE, t0, t1, S2, S2 + 0.2, 0.12); ledge(f, P, PINK, t0, t1, FRIEZE - 0.05, FRIEZE + 0.12, 0.08); ledge(f, P, PINK, t0, t1, EAVE - 0.4, EAVE - 0.12, 0.22); ledge(f, P, BLACK, t0, t1, EAVE - 0.12, EAVE + 0.02, 0.36);
  F.drain(at(pipe), 0.2, EAVE - 0.1, BLACK, 0.17);
  stoneBay(f, g, F, P, b0, b1, at(4.4), drop);
  for (const z of dormers) dormer(f, left ? 1.3 : L - 1.3, z, left ? -1 : 1, 0);
}

/** A wide dormer under a lid of sheet metal, 1.3 m in from the wall below. */
const dormer = (f, x, z, nx, nz) => f.dormer(x, z, nx, nz, 20.25, 2.6, 1.7, 2.7, SHEET, SHEET, { rise: 0.25, trim: 0.3, sill: 0.15, frame: BROWN, fw: 0.08, bars: [5, 2], thick: 0.02 });

/** An arched hood `r` wide on both sides of `t` and `rise` high, its face `d` out, with a carved field in it. */
function arch(f, P, t, y, r, rise, d, hex, inner) {
  const n = 10, Q = (i, q, o) => P(t - Math.cos((Math.PI * i) / n) * q, y + Math.sin((Math.PI * i) / n) * (q + rise - r), o);
  for (let i = 0; i < n; i++) {
    f.quad(hex, Q(i, r, d + 0.1), Q(i + 1, r, d + 0.1), Q(i + 1, r - 0.2, d + 0.1), Q(i, r - 0.2, d + 0.1), P.n); f.tri(inner, Q(i, r - 0.2, 0.05), Q(i + 1, r - 0.2, 0.05), P(t, y, 0.05), P.n);
    const a = (Math.PI * (i + 0.5)) / n, up = P.u.map((v, k) => -v * Math.cos(a) + UP[k] * Math.sin(a)); f.quad(hex, Q(i, r, 0), Q(i + 1, r, 0), Q(i + 1, r, d + 0.1), Q(i, r, d + 0.1), up); f.quad(hex, Q(i, r - 0.2, 0.05), Q(i + 1, r - 0.2, 0.05), Q(i + 1, r - 0.2, d + 0.1), Q(i, r - 0.2, d + 0.1), up.map((v) => -v));
  }
}

/** The house's name in dark metal letters, `h` high, their middle at `t`: strokes in a box 1 wide and 1 high. */
const STROKES = { M: [[0, 0, 0, 1], [0, 1, 0.5, 0.15], [0.5, 0.15, 1, 1], [1, 1, 1, 0]], E: [[0.1, 0, 0.1, 1], [0, 1, 0.9, 1], [0.1, 0.52, 0.7, 0.52], [0, 0, 0.9, 0]], R: [[0.1, 0, 0.1, 1], [0.1, 1, 0.7, 1], [0.7, 1, 0.88, 0.76], [0.88, 0.76, 0.7, 0.5], [0.7, 0.5, 0.1, 0.5], [0.45, 0.5, 0.95, 0]], K: [[0.1, 0, 0.1, 1], [0.9, 1, 0.1, 0.42], [0.35, 0.6, 0.95, 0]], U: [[0.05, 1, 0.05, 0.25], [0.05, 0.25, 0.3, 0], [0.3, 0, 0.7, 0], [0.7, 0, 0.95, 0.25], [0.95, 0.25, 0.95, 1]] };
function lettering(f, P, text, t, y, h) {
  const w = h * 0.68, pitch = w + 0.17, r = 0.055;
  [...text].forEach((c, i) => STROKES[c].forEach(([a, b, u, v]) => {
    const A = [t + (i - text.length / 2) * pitch + 0.08 + a * w, y + b * h], B = [t + (i - text.length / 2) * pitch + 0.08 + u * w, y + v * h], l = Math.hypot(B[0] - A[0], B[1] - A[1]), k = [((B[0] - A[0]) / l) * r, ((B[1] - A[1]) / l) * r];
    f.quad(BLACK, P(A[0] - k[0] + k[1], A[1] - k[1] - k[0], 0.06), P(B[0] + k[0] + k[1], B[1] + k[1] - k[0], 0.06), P(B[0] + k[0] - k[1], B[1] + k[1] + k[0], 0.06), P(A[0] - k[0] - k[1], A[1] - k[1] + k[0], 0.06), P.n);
  }));
}

/** The three walls to the yard, and the ends of both wings towards the new part. The two lowest rows of windows are left out: hardly anyone sees down there. */
function yard(f, drop) {
  const walls = edges(RING).slice(3, 8); // north end, north wing, main wing, south wing, south end
  for (const e of walls) field(f, along(e), PINK, 0, e.len, -drop, EAVE);
  for (const e of walls.slice(1, 4)) for (const y of FLOORS.slice(1)) f.row(e, Math.round(e.len / 3.2), y, 1.2, 2.1, { ...WINDOW, frame: PINK });
}

/** A U-shaped roof with a flat top: slate to the river, sheet metal elsewhere; dormers, roof lights and chimneys. */
function roof(f) {
  const y = (q) => [q[0], EAVE, q[1]], t = (q) => [q[0], RIDGE, q[1]], S = 6.3, N = L - 6.3, [a, b] = YARD, s = a - 4.6, n = b + 4.6, back = MAIN - 4.6, tip = NORTH - 4.5, c = 0.3;
  const plane = (hex, p0, p1, q1, q0) => f.quad(hex, y(p0), y(p1), t(q1), t(q0), UP);
  plane(SLATE, [c, 0], [L - c, 0], [N, S], [S, S]); plane(SHEET, [L, c], [L, NORTH], [N, tip], [N, S]); plane(SHEET, [L, NORTH], [b, NORTH], [n, tip], [N, tip]);
  plane(SHEET, [b, NORTH], [b, MAIN], [n, back], [n, tip]); plane(SHEET, [b, MAIN], [a, MAIN], [s, back], [n, back]); plane(SHEET, [a, MAIN], [a, SOUTH], [s, SOUTH], [s, back]); plane(SHEET, [0, SOUTH], [0, c], [S, S], [S, SOUTH]);
  for (const [x, q, u] of [[0, S, 1], [L, N, -1]]) f.tri(SHEET, y([x + u * c, 0]), y([x, c]), t([q, S]), UP); // the corners end inside the turrets
  for (const [x0, x1, z0, z1] of [[S, s, S, SOUTH], [s, n, S, back], [n, N, S, tip]]) f.quad(SHEET, ...rect(x0, x1, z0, z1).map(t), UP);
  f.quad(PINK, [0, EAVE, SOUTH], [a, EAVE, SOUTH], [s, RIDGE - 0.02, SOUTH], [S, RIDGE - 0.02, SOUTH], [0, 0, 1]);
  const slope = (z) => EAVE + (z * (RIDGE - EAVE)) / S;
  for (const u of [-1, 1]) {
    for (const x of [9.05, 15.6]) dormer(f, MID + u * x, 1.3, 0, -1);
    for (const x of [12, 18.4]) f.quad(LIT, ...[[x - 0.75, 2], [x + 0.75, 2], [x + 0.75, 3.2], [x - 0.75, 3.2]].map(([v, z]) => [MID + u * v, slope(z) + 0.06, z]), UP);
    for (const x of [8.2, 13.5, 17.5, 21]) f.chimney(MID + u * x, S + 0.6, RIDGE - 0.4, RIDGE + 1.25, 1.5, 0.75, BLACK);
  }
  for (const z of [13, 18]) f.chimney(S + 0.7, z, RIDGE - 0.4, RIDGE + 1.3, 0.8, 1.3, BLACK);
}
