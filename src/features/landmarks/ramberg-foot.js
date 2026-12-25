// Two houses at the foot of Ramberget. Gamla Rambergsvägen 28: flats of 2020 in black panels, stepped back twice towards the road with terraces behind glass, and a chamfered top. Tillgängligheten: a long office house of the
// late 1980s with pointed ends, in pale upright boards since 2018; its western roof runs on past the ridge and ends in a wall of windows.
// Plans and heights: the city's base map; roofs: its aerial photo of 2025; fronts: an estate agent's two air photos of the flats, and the owner's drawing of the new fronts of the offices.
// Guesses: the north side of the flats; the west side of the offices, and whether every window there came out as drawn.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { UP, board, field, ledge, range } from './boards.js';

const pane = [paint('#56646a', 'pane'), paint('#56646b', 'paneRoom')]; // dark at night, lit at night
const glass = (...seed) => pane[hash01(seed.reduce((sum, v, i) => sum + v * [17.3, 7.9, 3.1][i], 0)) < 0.45 ? 1 : 0];

/** A house with its own right angle: `from` = a corner in metres east and north, `u` = the way along it; v runs to the left of u. */
function plan([e0, n0], [ue, un], [e, n]) {
  const l = Math.hypot(ue, un), U = [ue / l, un / l], V = [-U[1], U[0]], flat = ([a, b]) => [a, -b];
  const spot = (u, v) => [e0 + u * U[0] + v * V[0] - e, n - (n0 + u * U[1] + v * V[1])];
  const back = (d) => d.map((c) => -c);
  return {
    spot, at: (u, y, v) => { const [x, z] = spot(u, v); return [x, y, z]; },
    front: (v) => board(spot(0, v), flat(U), flat(back(V))), rear: (v) => board(spot(0, v), flat(U), flat(V)), // metres along: u
    start: (u) => board(spot(u, 0), flat(V), flat(back(U))), end: (u) => board(spot(u, 0), flat(V), flat(U)), // metres along: v
  };
}
/** A window on a board: a dark frame and `n` panes side by side. */
function light(f, P, frame, t, y, w, h, n = 1) {
  field(f, P, frame, t, t + w, y, y + h, 0.03);
  for (const i of range(n)) field(f, P, glass(t, y, i), t + (i * w) / n + 0.05, t + ((i + 1) * w) / n - 0.05, y + 0.06, y + h - 0.06, 0.05);
}

// --- Gamla Rambergsvägen 28 -------------------------------------------------------------------------------------------------------------------------------------------------------------
const BLACK = paint('#3d3937', 'enamel'), SEAM = paint('#2a2827', 0), METAL = paint('#34373b', 'copper'), DECK = paint('#8f877b', 'wood'), RAIL = paint('#a9b6b8', 0), SLATS = paint('#574b42', 'wood'), CELLS = paint('#232a35', 'enamel');
const LONG = 21.36, DEEP = 20.14, STEP = [2.73, 5.25, 14.6, 17.4], [LOW, MID, TOP, REAR] = [7.95, 11, 13.75, 8.45], FOOT = -1.2, FLOOR = 2.65;
const flatsAt = [-2018, 681], flats = plan([-2029, 673.9], [21.1, -3.3], flatsAt);
/** A terrace's edge: a glass screen's posts and rail; the glass itself is left out. */
function screen(f, P, t0, t1, y) {
  const n = Math.round((t1 - t0) / 1.2);
  for (const i of range(n + 1)) { const t = t0 + ((t1 - t0 - 0.04) * i) / n; ledge(f, P, RAIL, t, t + 0.04, y, y + 1.05, -0.06, -0.1); }
  ledge(f, P, RAIL, t0, t1, y + 1.05, y + 1.09, -0.05, -0.11);
}
/** A box on a roof, closed on all sides: block() has no back. */
const crate = (f, [x, z], n, w, y0, y1, d, hex) => { f.block(x, z, ...n, w, y0, y1, d, hex); f.back(x, z, ...n, w, y0, y1, hex); };
function rambergsvagen(p, f) {
  const { front, rear, start, end, at, spot } = flats, [a, b, c, d] = STEP, CUT = 0.85;
  const deck = (hex, v0, y0, v1, y1, u0 = 0, u1 = LONG) => f.quad(hex, at(u0, y0, v0), at(u1, y0, v0), at(u1, y1, v1), at(u0, y1, v1), UP);
  // The two gables, in upright strips from the road to the hill: [from, to, height there, height here].
  const strips = [[0, 0.5, LOW - 0.5, LOW], [0.5, a, LOW, LOW], [a, b, MID, MID], [b, b + CUT, TOP - 1.1, TOP], [b + CUT, c, TOP, TOP], [c, d, TOP, MID], [d, DEEP, REAR, REAR]];
  for (const [u, P] of [[0, start(0)], [LONG, end(LONG)]]) {
    for (const [v0, v1, y0, y1] of strips) f.quad(BLACK, P(v0, FOOT), P(v1, FOOT), P(v1, y1), P(v0, y0), P.n);
    for (const y of [FLOOR, 2 * FLOOR]) field(f, P, SEAM, 0, DEEP, y - 0.02, y + 0.02, 0.015);
    for (const [v, w, n, floors] of [[1.1, 2.2, 2, [0, 1, 2]], [5.6, 3, 3, [1, 2, 3]], [9.6, 3.4, 4, [0, 1, 2, 3]], [13.8, 2.9, 3, [1, 2, 3]], [6.8, 1.8, 2, [4]], [10, 2.6, 3, [4]], [13.4, 1.5, 2, [4]]])
      for (const k of floors) { const sill = [0, FLOOR, 2 * FLOOR, LOW, MID][k] + 0.55; if (Math.max(...[v, v + w].map((q) => p.ground(...spot(u, q)))) < sill + 0.1) light(f, P, SEAM, v, sill, w, k ? 1.85 : 1.6, n); } // none where the hill covers it
  }
  // Towards the road: three closed floors, then two set back behind terraces.
  const road = front(0), second = front(a), third = front(b);
  field(f, road, BLACK, 0, LONG, FOOT, LOW - 0.5); deck(METAL, 0, LOW - 0.5, 0.5, LOW); deck(DECK, 0.5, LOW, a, LOW);
  for (const t of range(16).slice(1)) field(f, road, SEAM, t * 1.335 - 0.012, t * 1.335 + 0.012, 0, LOW - 0.5, 0.015);
  for (const [k, h] of [[1, 2.05], [2, 1.75]]) for (const [u, w, n] of [[0.5, 2.4, 3], [9.6, 0.9, 1], [LONG - 2.9, 2.4, 3]]) light(f, road, SEAM, u, k * FLOOR + 0.35, w, h, n);
  for (const [t, w, n] of [[0.6, 2.2, 3], [4.6, 2.4, 3], [8.2, 1, 1], [11, 2.4, 3], [15, 1, 1], [LONG - 2.9, 2.2, 3]]) light(f, road, SEAM, t, 0.05, w, 2.1, n);
  screen(f, front(0.5), 0, LONG, LOW);
  field(f, second, BLACK, 0, LONG, LOW, MID); ledge(f, second, METAL, 0, LONG, MID - 0.3, MID, 0.35); deck(DECK, a, MID, b, MID);
  for (const [t, w, n] of [[0.4, 2.8, 4], [LONG - 3.2, 2.8, 4], [7, 0.9, 1], [13.4, 0.9, 1]]) light(f, second, SEAM, t, LOW + 0.05, w, 2.2, n);
  for (const t of [5.6, 11.6, LONG - 4.6]) { ledge(f, end(t), SLATS, 0.7, a, LOW, LOW + 1.9, 0.08); field(f, start(t), SLATS, 0.7, a, LOW, LOW + 1.9); } // screens between the terraces
  screen(f, second, 0, LONG, MID);
  field(f, third, BLACK, 0, LONG, MID, TOP - 1.1); deck(METAL, b, TOP - 1.1, b + CUT, TOP);
  for (const t of [0.4, LONG - 2.8]) { ledge(f, third, METAL, t - 0.1, t + 2.5, MID, TOP - 0.12, 0.05, -CUT); light(f, front(b - 0.05), SEAM, t, MID + 0.05, 2.4, 2.2, 3); }
  for (const t of [8, 14.6]) { const o = spot(t, b + 0.45), n = [third.n[0], third.n[2]]; crate(f, o, n, 1.5, MID, TOP + 1.05, 1, BLACK); crate(f, o, n, 1.56, TOP + 1.05, TOP + 1.15, 1.06, METAL); }
  // The roof with its solar cells, and the side towards the hill.
  deck(METAL, b + CUT, TOP, c, TOP); deck(METAL, c, TOP, d, MID); deck(METAL, d, REAR, DEEP, REAR);
  for (const i of range(4)) for (const [u0, u1] of i === 1 ? [[0.5, 6.2], [8.4, LONG - 0.6]] : [[0.5, 9.4], [11, LONG - 0.6]]) { const v = b + CUT + 0.35 + i * 2.1; deck(CELLS, v, TOP + 0.08, v + 1.85, TOP + 0.24, u0, u1); }
  field(f, rear(d), BLACK, 0, LONG, REAR, MID); field(f, rear(DEEP), BLACK, 0, LONG, FOOT, REAR);
  for (const t of [1.2, 5.6, 10, 14.4, 18.2]) for (const [P, y] of [[rear(d), REAR + 0.2], [rear(DEEP), 2 * FLOOR + 0.6]]) light(f, P, SEAM, t, y, 1.9, 1.8, 2);
}

// --- Tillgängligheten 1-3 ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const BOARDS = paint('#b3a493', 'wood'), DUSK = paint('#5b5048', 'wood'), FRAME = paint('#d9d3c8', 0), ROOF = paint('#69737b', 'copper'), RIM = paint('#d8d8d4', 0), SOLAR = paint('#2b3442', 'enamel'), HATCH = paint('#2c3338', 'pane');
const END = [0, 76.8], EAST = 21.7, WALL = 20.2, RIDGE = 10, CREST = 15, PENT = 6.5, EAVE = 9.3, HIGH = 12.8, PITCH = (HIGH - EAVE) / RIDGE;
const officesAt = [-2313, 515], offices = plan([-2311.2, 475.4], [-23, 73.5], officesAt); // u runs north; v = 0 is the west front, the east front lies at v = -21.7
const POINTS = [[-5.8, -10], [82.6, -10]]; // the pointed ends
function tillgangligheten(p, f) {
  const { at, spot, front, rear } = offices, [s, n] = END, slope = (v) => HIGH - PITCH * Math.abs(v + RIDGE);
  const seen = [front(-EAST), rear(0)], quad = (hex, a, b, c, d, normal = UP) => f.quad(hex, ...[a, b, c, d].map(([u, v, y]) => at(u, y, v)), normal);
  const row = (P, t0, t1, step, y, w, h, tall = 0) => { for (const i of range(Math.floor((t1 - t0) / step))) { const t = t0 + i * step + (step - w) / 2, more = tall && i % 5 === 2 ? tall : 0; light(f, P, FRAME, t, y - more, w, h + more); } };
  // The east front: glass and boards on the ground, a row of tall windows, a narrow roof, and one floor more under the eaves.
  const [east, west] = seen, upper = front(-WALL), crest = front(-CREST);
  field(f, east, BOARDS, 1, 75.6, -1, PENT); row(east, 1.6, 75, 2.1, 3.9, 1.15, 1.9);
  for (const t of range(9)) if (t !== 4) light(f, east, FRAME, 4 + t * 7.8, 0.1, 5.2, 2.7, 4);
  ledge(f, east, DUSK, 36, 39.4, 2.75, 3, 1.2); light(f, east, FRAME, 36.4, 0.1, 2.6, 2.6, 2);
  quad(ROOF, [1, -EAST - 0.25, PENT], [75.6, -EAST - 0.25, PENT], [76, -WALL, PENT + 0.5], [0.2, -WALL, PENT + 0.5]); ledge(f, east, RIM, 1, 75.6, PENT - 0.14, PENT, 0.25);
  field(f, upper, BOARDS, 0.2, 76, PENT, slope(-WALL)); row(upper, 1.2, 75.6, 2.1, 7.1, 1.15, 1.75); ledge(f, upper, RIM, 0.2, 76, slope(-WALL) - 0.16, slope(-WALL), 0.2);
  // The west front stands a storey higher in the slope.
  field(f, west, BOARDS, s, n, -1, EAVE); row(west, 1, 76, 2.1, 4.1, 1.15, 1.7); row(west, 1, 76, 2.1, 7, 1.15, 1.6); ledge(f, west, RIM, s, n, EAVE - 0.16, EAVE, 0.2);
  // The pointed ends: dark boards on the ground, pale ones above, up to the slopes of the roof.
  for (const [k, [u, v]] of POINTS.entries()) for (const [to, side] of [[[END[k], 0], EAVE], [[k ? 76 : 0.2, -WALL], slope(-WALL)], [[k ? 75.6 : 1, -EAST], PENT]]) {
    const a = spot(u, v), b = spot(...to), len = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], m = spot(38, -RIDGE), o = [dir[1], -dir[0]], out = o[0] * (a[0] - m[0]) + o[1] * (a[1] - m[1]) > 0 ? o : o.map((x) => -x);
    const P = board(a, dir, out), low = side === PENT;
    if (low) { field(f, P, DUSK, 0, len, -1, 3.3); field(f, P, BOARDS, 0, len, 3.3, PENT); continue; }
    f.quad(BOARDS, P(0, -1), P(len, -1), P(len, side), P(0, HIGH), P.n);
    for (const t of [2.2, 4.6, 7]) for (const y of side === EAVE ? [4, 7] : [7]) light(f, P, FRAME, t, y, 1.15, 1.7);
  }
  for (const [[u, v], inner, outer] of [[POINTS[0], 0.2, 1], [POINTS[1], 76, 75.6]]) f.tri(ROOF, at(u, PENT, v), at(inner, PENT + 0.5, -WALL), at(outer, PENT, -EAST), UP);
  // The roof: two slopes, and the western one again beyond the ridge, on a wall of small windows.
  const [S, N] = POINTS, eaves = slope(-WALL);
  quad(ROOF, [s, 0.2, EAVE], [n, 0.2, EAVE], [...N, HIGH], [...S, HIGH]);
  quad(ROOF, [0.2, -WALL - 0.2, eaves], [76, -WALL - 0.2, eaves], [...N, HIGH], [...S, HIGH]);
  const a = 7, b = 74, peak = HIGH + PITCH * (CREST - RIDGE), foot = slope(-CREST);
  quad(ROOF, [a, -RIDGE, HIGH], [b, -RIDGE, HIGH], [b, -CREST - 0.15, peak], [a, -CREST - 0.15, peak]);
  field(f, crest, BOARDS, a, b, foot, peak - 0.02); ledge(f, crest, RIM, a, b, peak - 0.2, peak, 0.16);
  row(crest, a + 0.6, b - 0.4, 1.9, peak - 1.25, 1.05, 0.62, 0.75);
  for (const [u, k] of [[a, -1], [b, 1]]) { const m = spot(u + k, -CREST), o = spot(u, -CREST); f.tri(BOARDS, at(u, HIGH, -RIDGE), at(u, peak, -CREST), at(u, foot, -CREST), [m[0] - o[0], 0, m[1] - o[1]]); }
  // Solar cells in steps along the western eaves, roof windows, and the open well for the machines.
  const lying = (hex, u0, u1, v0, v1, lift) => quad(hex, ...[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [u, v, HIGH + PITCH * (-v - RIDGE) + lift]));
  for (const [u0, u1, v1] of [[4, 11, -8], [11, 19, -7.6], [19, 24, -3.4], [24, 38, -4.6], [38, 60, -4.6], [60, 73, -8.6]]) lying(SOLAR, u0, u1, -0.9, v1, 0.09);
  for (const [u, v, w, d] of [[63, -8.6, 2.6, 2.4], [57.4, -9, 1.6, 1.6], [50.6, -9.2, 3, 2], [30.4, -9.6, 3, 2], [22.4, -8.4, 1.6, 1.6], [17, -7.4, 3, 2.4]]) lying(HATCH, u - w / 2, u + w / 2, v + d / 2, v - d / 2, 0.12);
  lying(HATCH, 37.2, 43, -7.6, -13.2, 0.1); for (const [u, v] of [[39, -9.4], [41, -11]]) { const y = HIGH + PITCH * (-v - RIDGE); crate(f, spot(u, v), [0, 1], 1.6, y - 0.4, y + 0.7, 1.3, RIM); }
}

const ring = (house, corners) => corners.map((c) => house.spot(...c));
const site = (name, house, [e, n], door, corners, tall, build, open = false) => { const solid = ring(house, corners); return { name, at: [e, -n], origin: [e, -n], heading: 0, door: house.spot(...door), solids: [solid], tall, open, build }; };
export default [
  site('Gamla Rambergsvägen 28', flats, flatsAt, [8.7, -2], [[0, 0], [LONG, 0], [LONG, DEEP], [0, DEEP]], TOP, rambergsvagen, true), // the map's outline lies 2 m too far south
  site('Tillgängligheten', offices, officesAt, [37.7, -EAST - 2], [[0, 0], POINTS[0], [1, -EAST], [75.6, -EAST], POINTS[1], [76.8, 0]], HIGH, tillgangligheten),
];
