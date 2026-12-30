// Björngårdsvillan in Slottsskogen, the park's café and art school of 1962 (architect Per Lindfors), with the terrace in front, the steps down to
// the walk and the open-air stage behind the trees. Roofs, walls and their heights from the city's base map, the paving and the things on the
// roof from its aerial photos of 2023 and 2025, the front and the steps from two photos (looked at only), the year and the materials from
// Swedish Wikipedia. Guesses: the back, both ends, how the ground floor is divided, the stage under the sail and its benches, the colours by day
// of the green front (both photos were taken in the dark). The school's name and its emblem are left out: the sign says what it is.
// Local frame: x north, z east (out of the front), y = 0 on the terrace. That lies 1 m lower than in reality, as the hill does here.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { along, deckHeight } from '../../landmarks/bank.js';
import { edges, LIT, rect, ROOM, UNLIT } from './facade.js';

const PLASTER = paint('#dcd9ce', 'ochre'), BRICK = paint('#dbd9d2', 'brick'), WHITE = paint('#e5e5e0', 0), SHEET = paint('#8b9294', 0), RIB = paint('#5b6264', 0), FASCIA = paint('#a9aeae', 0), COPING = paint('#c3c8c9', 0);
const FELT = paint('#4a4e51', 'roofing'), CEILING = paint('#e3e2d8', 0), LIME = paint('#aab268', 202), LIME_PALE = paint('#cdd2a0', 202), LIME_GLASS = paint('#8e9a6a', 202), BLUE_GLASS = paint('#9fc0c4', 0), OXIDE = paint('#8a4a3c', 0);
const GLOBE = paint('#f7f1dd', 42), TUBE = paint('#eef2f3', 42), NEON = paint('#8fb4ff', 170), DARK = paint('#2a2d2f', 0), STEEL = paint('#9aa1a3', 0), DUCT = paint('#c2c8ca', 0), ANTENNA = paint('#dfe2e2', 0), DOOR = paint('#4c5452', 0);
const ASPHALT = paint('#7b7872', 0), SLABS = paint('#9c857c', 'paving'), PALE_SLABS = paint('#aaa49a', 'paving'), KERB = paint('#99968f', 'granite'), TREAD = ['#b3afa6', '#a7a39a'].map((h) => paint(h, 'step')), TIMBER = paint('#7a624c', 'wood'), CLOTH = paint('#cbbfa8', 0);
const SAIL = paint('#e2e4e0', 0), SAIL_UNDER = paint('#c5c9c7', 0), BOARDS = paint('#6f5a47', 'wood'), SKIRT = paint('#5b5148', 'wood'), BLACK = paint('#2c2e31', 0), TRUSS = paint('#d5d9d9', 0);

const Y1 = 3.45, SILL = 4.05, RAIL = 5.2, HEAD = 6.6, TOP = 7.83, UP = [0, 1, 0], DOWN = [0, -1, 0], OUT = [0, 0, 1];
const GLASS = [-5.8, 13.6, 3.5]; // the glazed room before the upper floor: from, to, how far out
const S = [-17, -5.8, -12.8, 4.25], M = [-5.8, 7.5, -15.6, 0], N = [7.5, 17, -13, 0], LOW_BACK = [7.5, 17, -19.2, -13], ANNEXE = [-3.7, 5.8, -20, -15.6]; // roofs: south, middle, north, and the two low parts behind
const UPPER = [[17, 0], [17, -13], [7.5, -13], [7.5, -15.6], [-5.8, -15.6], [-5.8, -12.8], [-17, -12.8], [-17, 4.25], [-5.8, 4.25], [-5.8, 0]];
const GROUND = [[15, 0], [15, -6.3], [17, -6.3], [17, -13], [7.5, -13], [7.5, -15.6], [-5.8, -15.6], [-5.8, -12.8], [-14.9, -12.8], [-14.9, 2.2], [-5.8, 2.2], [-5.8, 0]];

// The terrace: its edge towards the park as [north, how far out], from south to north, and the side by the house.
const EDGE = [[-17.2, 8], [-16.6, 13], [-15, 17.8], [-11.2, 21.4], [-7, 22.7], [-3.5, 22.8], [4.8, 22.8], [11, 23], [17, 24], [22, 25.7], [26.6, 27.2]], INNER = [[-17.2, 4], [-14.9, 3.9], [-14.8, 1.6], [-5.8, 1.6], [-5.7, -0.4], [17, -0.4], [17.6, 0.6], [19.4, 4], [20.2, 9], [23.3, 17], [26.6, 23]], DECK = [...EDGE, ...INNER.toReversed()];
const PITCH = 0.625, FIRST = [2.75, 3, 9], LANDING = 6, WIDER = LANDING - 1.2, SECOND = [3.75, 3.6, 12], RISE = 0.163, FOOT = LANDING + SECOND[1]; // middle of the steps; each flight: half its width, its length, its treads; m from the edge where the second begins and where the landing widens to it
const BANK = { shelf: 1.7, slope: 0.45, reach: 11 }, CHEEK = 0.24; // the turf round the terrace; how wide the stones beside the steps are
const FLIGHT = { from: [PITCH, 22.8], to: [PITCH, 22.8 + FOOT], half: [[WIDER, FIRST[0]], [FOOT, SECOND[0]]], line: [[0, 0], [FIRST[1], -FIRST[2] * RISE], [LANDING, -FIRST[2] * RISE], [FOOT, -(FIRST[2] + SECOND[2]) * RISE]] };

// Paths that come over the turf: from inside the edge to where the hill is reached again.
const WALKS = [[[-17.15, 7.65], [-22, 7.75]], [[26.55, 26.7], [31.2, 29.3]], [[18.9, 3.2], [19.2, -3.2]]].map(([from, to]) => ({ from, to, half: [[Infinity, 0.95]] }));

const POLES = [[-13.4, 17.6], [-7.4, 21.3], [11.1, 21.7], [17.1, 22.6]];
const PICNIC = [[-12.6, 16.6, 0.9], [-9, 19.4, 0.4], [-5.2, 20.3, 0], [6, 20.3, 0], [9, 20.4, 0], [12, 20.8, -0.1], [15, 21.2, -0.2], [18.2, 21.9, -0.3], [21.2, 22.6, -0.35]], LONG = [[-10, 11], [-7.8, 11], [-5.6, 11]];
const CAFE = [[5.5, 7.2], [5.5, 11.6], [9, 7.6], [9, 12], [12.5, 7.2], [12.5, 11.6], [16, 7.6], [16, 12]], PARASOLS = [[7.3, 9.6], [10.8, 9.8], [14.3, 9.6], [-7.8, 14.4]];
const box = (a, c, u, v, turn = 0) => { const cs = Math.cos(turn), sn = Math.sin(turn); return [[-u, -v], [u, -v], [u, v], [-u, v]].map(([p, q]) => [a + p * cs + q * sn, c - p * sn + q * cs]); };

// The stage: the sail's low rim and its two high corners, and the lattice over the seats uphill, from a corner along `L` and `W`.
const RIDGE = [[35.5, 11.5, 6.75], [25.2, 13.7, 4.45]], WEST = [[33.7, 7.8, 6.76], [31.8, 5.1, 5.29], [25, 7.8, 3.3]], EAST = [[36, 15.5, 5.11], [29.4, 18.3, 3.39]];
const LATTICE = [30.9, 2.3], L = [8.4, 16.8], W = [11.1, -5.6], CELLS = [6, 4], ROOF = 6.45, on = (u, v) => [LATTICE[0] + L[0] * u + W[0] * v, LATTICE[1] + L[1] * u + W[1] * v];
const STAGE = [[32.6, 8.3], [33.6, 14.4], [29.4, 15.9], [27.4, 13], [27.6, 8.8]], ROWS = [0.2, 0.36, 0.52, 0.68, 0.84], HALVES = [[0.08, 0.46], [0.54, 0.92]], CORNERS = [[0, 0], [0.5, 0], [1, 0], [0, 1], [0.5, 1], [1, 1]];

const SIGN = [9.5, 13.1]; // posts of the café's sign
const CHEEKS = [-1, 1].flatMap((s) => [[FIRST[0], 0, WIDER], [SECOND[0], WIDER, FOOT]].map(([half, d0, d1]) => box(PITCH + s * (half + CHEEK / 2), FLIGHT.from[1] + (d0 + d1) / 2, CHEEK / 2, (d1 - d0) / 2)));

export default [
  { name: 'Björngårdsvillan', at: [-1360, 2381], origin: [-1352.1, 2383], heading: 90, door: [20, 7.1], open: true, fine: true, tall: 8, build: villa,
    gone: [[-1341.4, 2347.4]], // the map has a house where the stage is
    deck: { ring: DECK, y: 0, bank: BANK, flight: FLIGHT, walks: WALKS },
    solids: [GROUND, rect(...LOW_BACK), rect(...ANNEXE), rect(16.6, 16.9, 0.9, 1.2), STAGE],
    fences: [...CHEEKS, ...[...RIDGE, WEST[1], WEST[2], EAST[0], EAST[1]].map(([a, c]) => box(a, c, 0.08, 0.08)), ...SIGN.map((a) => box(a, 3.24, 0.08, 0.08)), ...POLES.map(([a, c]) => box(a, c, 0.08, 0.08)), ...PICNIC.map(([a, c, t]) => box(a, c, 0.75, 0.95, t)), ...LONG.map(([a, c]) => box(a, c, 0.75, 2)), ...CAFE.map(([a, c]) => box(a, c, 0.45, 0.45)), ...PARASOLS.map(([a, c]) => box(a, c, 0.35, 0.35)),
      ...CORNERS.map(([u, v]) => box(...on(u, v), 0.12, 0.12)), ...ROWS.flatMap((v) => HALVES.map(([p, q]) => [on(p, v - 0.015), on(q, v - 0.015), on(q, v + 0.02), on(p, v + 0.02)]))] },
];

function villa(p, f, drop, ground) {
  const low = -drop - 0.3;
  walls(f, low); front(p, f); glassRoom(f); behind(p, f, low); roof(p, f); terrace(p, f, ground); steps(p, f, ground); walks(p, f, ground); furniture(p, f); stage(p, f, ground);
}

/** Asphalt over the turf, where paths of the map reach the terrace. */
function walks(p, f, ground) {
  const deck = { ring: DECK.flat(), y: 0, bank: BANK }, LIFT = 0.07;
  for (const { from: [a0, c0], to: [a1, c1], half: [[, half]] } of WALKS) {
    const len = Math.hypot(a1 - a0, c1 - c0), ua = (a1 - a0) / len, uc = (c1 - c0) / len, n = Math.ceil(len / 0.2);
    const at = (d, o, up = LIFT) => { const a = a0 + ua * d - uc * o, c = c0 + uc * d + ua * o; return [a, deckHeight(deck, a, c, ground(a, c)) + up, c]; };
    for (let i = 0; i < n; i++) {
      const d = (len * i) / n, e = (len * (i + 1)) / n;
      for (const [o, q] of [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((k) => [k * half, (k + 0.25) * half])) f.quad(ASPHALT, at(d, o), at(e, o), at(e, q), at(d, q), UP);
      for (const s of [-1, 1]) f.quad(ASPHALT, at(d, s * half), at(e, s * half), at(e, s * half, -0.05), at(d, s * half, -0.05), [-uc * s, 0, ua * s]);
    }
  }
}

/** The point `t` metres along the wall `e` at height `y`, `d` metres out of it. */
const facing = (e, t, y, d) => { const k = t / e.len; return [e.a[0] + (e.b[0] - e.a[0]) * k + e.n[0] * d, y, e.a[1] + (e.b[1] - e.a[1]) * k + e.n[1] * d]; };
const level = (f, hex, [x0, x1, z0, z1], y, up = UP) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], up);
const pane = (f, hex, x0, x1, y0, y1, z) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], OUT);

function walls(f, low) {
  f.walls(GROUND, low, Y1, PLASTER); f.band(GROUND, low, 0.12, 0.03, KERB);
  f.walls(UPPER, Y1, TOP - 0.16, BRICK);
  for (const r of [[-17, -14.9, -12.8, 4.25], [-14.9, -5.8, 2.2, 4.25], [15, 17, -6.3, 0], [GLASS[0], GLASS[1], 0, GLASS[2]]]) level(f, CEILING, r, Y1, DOWN);
}

function front(p, f) {
  const z = S[3], y0 = Y1, y1 = TOP - 0.16;
  // South block: a white wall with the sign, then sheet between dark ribs and six windows, a narrow pier at the end.
  const a = -14.1, b = -6.2;
  pane(f, SHEET, a, b, y0 + 0.02, y1, z + 0.02);
  for (let i = 0; i <= 12; i++) f.block(a + ((b - a) * i) / 12, z, 0, 1, 0.07, y0 + 0.02, y1, 0.07, RIB);
  for (let i = 0; i < 6; i++) f.window(a + ((b - a) * (i + 0.5)) / 6, z, 0, 1, 4.7, 0.78, 1.1, { frame: WHITE, fw: 0.07, out: 0.08, bars: [0, 0], lit: 0.55 });
  f.block((a + b) / 2, 2.2, 0, 1, b - a - 0.3, Y1 - 0.12, Y1 - 0.04, 0.09, TUBE);
  sign(f, -15.55, 5.0, z + 0.05, 0.34, 'KONSTSKOLA', DARK); f.block(-15.55, z, 0, 1, 2.5, 4.55, 4.68, 0.08, TUBE);
  for (const x of [-12.9, -10.4, -7.9]) f.window(x, 2.2, 0, 1, 1.25, 1.15, 1.15, { frame: OXIDE, fw: 0.09, bars: [0, 0], lit: 0.5 });

  // Ground floor under the glazed room: panels and panes in yellow-green frames, doors in the middle, round lamps under the ceiling.
  const [from, to] = [-5.5, 14.7], many = 16, w = (to - from) / many;
  pane(f, LIME_PALE, -5.8, 15, 0.1, Y1, 0.02);
  for (let i = 0; i < many; i++) {
    const a = from + i * w + 0.05, b = a + w - 0.1, door = i === 4 || i === 5 || i === 13;
    if (door) { pane(f, DOOR, a, b, 0.06, 2.3, 0.05); pane(f, UNLIT, a + 0.14, b - 0.14, 0.35, 2.15, 0.06); f.fine.block(i % 2 ? a + 0.18 : b - 0.18, 0.06, 0, 1, 0.035, 0.9, 1.45, 0.06, STEEL); }
    else { pane(f, i < 4 || i > 10 ? LIME : LIME_GLASS, a, b, 0.2, 1.0, 0.05); pane(f, i % 5 === 2 ? LIME : hash01(i * 3.7) < 0.5 ? LIT : LIME_GLASS, a, b, 1.1, 2.3, 0.05); }
    pane(f, LIME_GLASS, a, b, 2.4, 3.2, 0.05);
  }
  for (let i = 0; i <= many; i++) f.block(from + i * w, 0.02, 0, 1, 0.09, 0.06, 3.3, 0.09, LIME);
  for (const y of [1.0, 2.3, 3.2]) f.block((from + to) / 2, 0.02, 0, 1, to - from, y, y + 0.1, 0.07, LIME);
  for (let i = 0; i < 10; i++) { const x = -4.7 + i * 2.02; p.ball(0.15, GLOBE, x, Y1 - 0.25, 2.6); f.fine.block(x, 2.57, 0, 1, 0.05, Y1 - 0.13, Y1, 0.06, DARK); }
  // The café's sign, blue tubes in a dark frame by the north end.
  for (const y of [2.62, 3.2]) f.block(11.3, 3.2, 0, 1, 3.6, y, y + 0.05, 0.05, DARK);
  for (const x of SIGN) { f.block(x, 3.18, 0, 1, 0.12, 0, Y1, 0.12, DARK); f.back(x, 3.18, 0, 1, 0.12, 0, Y1, DARK); }
  sign(f, 11.3, 2.72, 3.27, 0.42, 'CAFÉ', NEON);

  // North end: the canopy before the side entrance, on one post.
  p.box(3.4, 0.28, 1.5, FASCIA, 15.3, 3.73 - 0.14, 0.72); p.cyl(0.06, 0.06, 3.5, 8, STEEL, 16.75, 1.75, 1.05);
}

function glassRoom(f) {
  const [a, b, c] = GLASS, n = 15, w = (b - a) / n, slope = (z) => 7.49 + ((6.68 - 7.49) * z) / c;
  f.block((a + b) / 2, 0, 0, 1, b - a, Y1, SILL, c, FASCIA);
  f.quad(FASCIA, [a, SILL, 0], [b, SILL, 0], [b, SILL, c], [a, SILL, c], UP);
  for (let i = 0; i < n; i++) {
    const x = a + i * w, lit = hash01(i * 7.3 + 2) < 0.6 ? ROOM : UNLIT;
    pane(f, lit, x, x + w, SILL, HEAD, c - 0.06);
    if (i % 2) for (const [x0, x1, y0, y1] of [[0.05, 0.16, RAIL + 0.03, HEAD], [w - 0.16, w - 0.05, RAIL + 0.03, HEAD], [0.05, w - 0.05, RAIL + 0.03, RAIL + 0.15], [0.05, w - 0.05, HEAD - 0.14, HEAD]]) f.block(x + (x0 + x1) / 2, c - 0.05, 0, 1, x1 - x0, y0, y1, 0.07, WHITE);
    // Roof: sheets of glass between white bars; two of them stand open.
    const open = i === 5 || i === 11 ? 0.28 : 0, P = (x1, z, up = 0) => [x1, slope(z) + up, z];
    f.quad(BLUE_GLASS, P(x + 0.03, 0.1), P(x + w - 0.03, 0.1), P(x + w - 0.03, c + 0.05), P(x + 0.03, c + 0.05), UP);
    if (open) { f.quad(BLUE_GLASS, P(x + 0.1, 0.5, 0.06), P(x + w - 0.1, 0.5, 0.06), P(x + w - 0.1, 2, open), P(x + 0.1, 2, open), UP); f.quad(WHITE, P(x + 0.1, 2), P(x + w - 0.1, 2), P(x + w - 0.1, 2, open), P(x + 0.1, 2, open), OUT); }
  }
  for (let i = 0; i <= n; i++) { const x = a + i * w; f.block(x, c - 0.06, 0, 1, 0.07, SILL, HEAD, 0.1, WHITE); f.quad(WHITE, [x - 0.035, slope(0) + 0.05, 0], [x + 0.035, slope(0) + 0.05, 0], [x + 0.035, slope(c) + 0.05, c + 0.06], [x - 0.035, slope(c) + 0.05, c + 0.06], UP); }
  for (const [y, h] of [[SILL, 0.07], [RAIL, 0.07], [HEAD - 0.02, 0.14]]) f.block((a + b) / 2, c - 0.06, 0, 1, b - a + 0.08, y, y + h, 0.11, WHITE);
  // Its north end: glass from the sill up to the slope.
  const side = [1, 0, 0]; f.quad(UNLIT, [b, SILL, 0], [b, SILL, c], [b, slope(c), c], [b, slope(0), 0], side); f.quad(FASCIA, [b + 0.01, Y1, 0], [b + 0.01, Y1, c], [b + 0.01, SILL, c], [b + 0.01, SILL, 0], side);
  for (const z of [0.05, 1.17, 2.33, c]) f.block(b, z, 1, 0, 0.07, SILL, slope(z), 0.05, WHITE);
  f.block(b, c / 2, 1, 0, c, RAIL, RAIL + 0.07, 0.05, WHITE);
}

/** The back and both ends: not in any photo I have; plain windows like those of the front. */
function behind(p, f, low) {
  const e = edges(UPPER), o = { frame: WHITE, fw: 0.08, bars: [1, 0], lit: 0.35 }, [north, , , middle, , south, end] = e;
  f.row(north, 3, 4.75, 1.3, 1.15, { ...o, margin: 1.5 }); f.row(middle, 6, 4.75, 1.3, 1.15, { ...o, margin: 0.6 }); f.row(south, 5, 4.75, 1.3, 1.15, { ...o, margin: 0.6 }); f.row(end, 4, 4.75, 1.3, 1.15, { ...o, margin: 2 });
  const g = edges(GROUND); f.row(g[7], 4, 1.2, 1.2, 1, { ...o, margin: 0.8 }); f.row(g[8], 4, 1.2, 1.2, 1, { ...o, margin: 1.5 });
  for (const [r, top, wall] of [[LOW_BACK, 6.7, BRICK], [ANNEXE, 2.65, PLASTER]]) {
    f.walls(rect(...r), low, top, wall); f.band(rect(...r), top - 0.18, top, 0.06, COPING); level(f, FELT, r, top + 0.005);
  }
  const [back, right, , left] = edges(rect(...LOW_BACK));
  f.row(back, 3, 4.1, 1.3, 1.15, { ...o, margin: 0.8 }); f.row(right, 2, 4.1, 1.2, 1.15, { ...o, margin: 0.8 }); f.window(left.a[0], -17.5, -1, 0, 4.1, 1.1, 1.1, o);
  const door = { glass: DOOR, frame: STEEL, fw: 0.08, bars: [0, 0], door: true, panes: false }; // the kitchen's yard behind
  f.window(-1.5, ANNEXE[2], 0, -1, 0.15, 1.6, 2.1, door); f.window(3.6, ANNEXE[2], 0, -1, 0.15, 0.95, 2.1, door);
  p.steps(-1.5, ANNEXE[2], 0, -1, 2.2, 0.14, 1); p.steps(3.6, ANNEXE[2], 0, -1, 1.6, 0.14, 1);
}

function roof(p, f) {
  for (const r of [S, M, N]) level(f, FELT, r, TOP - 0.14);
  for (const { a, b, n, len } of edges(UPPER)) { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; f.block(x - n[0] * 0.3, z - n[1] * 0.3, ...n, len + 0.1, TOP - 0.17, TOP, 0.36, COPING); f.back(x - n[0] * 0.3, z - n[1] * 0.3, ...n, len - 0.5, TOP - 0.17, TOP, COPING); }
  // Air ducts and their fans in the back half, two skylights, and the masts of the telephone network.
  const y = TOP - 0.14;
  p.box(8.6, 0.55, 0.8, DUCT, 1.2, y + 0.65, -10.6); for (const x of [-2.6, 1, 4.9]) p.box(0.12, 0.4, 0.7, STEEL, x, y + 0.2, -10.6);
  p.box(0.8, 0.55, 3, DUCT, -2.8, y + 0.65, -11.9); p.box(2, 1.5, 1.7, ANTENNA, -5, y + 0.85, -10.4); p.box(1.7, 1, 1.5, DUCT, -3.4, y + 0.6, -7.6); p.cyl(0.5, 0.5, 0.9, 16, DUCT, -5.2, y + 2, -10.4); p.cyl(0.32, 0.32, 1.3, 12, DUCT, -7.3, y + 0.65, -11.2);
  for (const [x, z] of [[9.6, -1.8], [-11.5, -1.2]]) { p.box(1.1, 0.35, 1.1, COPING, x, y + 0.17, z); p.box(0.95, 0.08, 0.95, BLUE_GLASS, x, y + 0.38, z); }
  for (const [x, z, h] of [[9.4, -11.6, 4.2], [13.6, -11.9, 3.2]]) {
    p.box(1.3, 0.16, 1.3, RIB, x, y + 0.08, z); p.cyl(0.05, 0.06, h, 8, STEEL, x, y + h / 2, z);
    for (let i = 0; i < 3; i++) { const q = (i / 3) * 6.283 + 0.4, u = Math.cos(q) * 0.42, v = Math.sin(q) * 0.42; p.box(0.28, 1.7, 0.2, ANTENNA, x + u, y + h - 0.7, z + v); p.limb([x, y + h - 0.5, z], [x + u, y + h - 0.5, z + v], 0.025, 0.025, STEEL, 5); }
  }
  for (const [x, z] of [[11.4, -6], [12.6, -4.6], [6.2, -13.2]]) p.cyl(0.09, 0.09, 0.8, 8, STEEL, x, y + 0.4, z);
}

/** Slabs in strips from the house to the edge; a paler strip goes on from the walk to the doors. Where the hill is higher the paving lies on it. */
function terrace(p, f, ground) {
  const [a0, a1] = [EDGE[0][0], EDGE.at(-1)[0]], stops = [...new Set([...Array.from({ length: Math.round(a1 - a0) + 1 }, (_, i) => a0 + ((a1 - a0) * i) / Math.round(a1 - a0)), PITCH - 2.5, PITCH + 2.5, ...EDGE.map((v) => v[0]), ...INNER.map((v) => v[0])])].sort((a, b) => a - b);
  const V = (a, c) => [a, Math.max(0, ground(a, c) - 0.02) + 0.05, c];
  for (let i = 1; i < stops.length; i++) {
    const [p0, p1] = [stops[i - 1], stops[i]], m = (p0 + p1) / 2, hex = Math.abs(m - PITCH) < 2.5 ? PALE_SLABS : SLABS, c0 = [along(INNER, p0), along(INNER, p1)], c1 = [along(EDGE, p0), along(EDGE, p1)], n = Math.ceil(Math.max(c1[0] - c0[0], c1[1] - c0[1]) / 1.5);
    const at = (k, j) => c0[k] + ((c1[k] - c0[k]) * j) / n;
    for (let j = 0; j < n; j++) f.quad(hex, V(p0, at(0, j)), V(p1, at(1, j)), V(p1, at(1, j + 1)), V(p0, at(0, j + 1)), UP);
    p.bare([p0, c0[0]], [p1, c0[1]], [p1, c1[1]], [p0, c1[0]]);
  }
  for (const e of edges(EDGE).slice(0, -1)) { // a kerb of granite along the edge, open at the steps
    if (Math.abs((e.a[0] + e.b[0]) / 2 - PITCH) < 0.1) continue;
    const n = Math.ceil(e.len / 2); for (let i = 0; i < n; i++) { const [x, , z] = facing(e, (e.len * (i + 0.5)) / n, 0, -0.12), y = Math.max(0, ground(x, z)); f.block(x, z, ...e.n, e.len / n + 0.02, y - 0.35, y + 0.09, 0.16, KERB); f.back(x, z, ...e.n, e.len / n, y, y + 0.09, KERB); }
  }
}

/** Top of a cheek `d` metres from the edge of the terrace: a hand above the steps, or above the turf beside them where that is higher. */
const cheekTop = (d) => 0.14 + Math.max(along(FLIGHT.line, d), -BANK.slope * Math.max(0, d - BANK.shelf));

function steps(p, f, ground) {
  const z0 = FLIGHT.from[1], landing = -FIRST[2] * RISE;
  for (const [start, [half, long, many], y0] of [[0, FIRST, 0], [LANDING, SECOND, landing]]) for (let i = 0; i < many; i++) { // riser, then tread
    const y = y0 - i * RISE, z = z0 + start + (i * long) / many, hex = TREAD[i % 2];
    f.quad(hex, [PITCH - half, y - RISE, z], [PITCH + half, y - RISE, z], [PITCH + half, y, z], [PITCH - half, y, z], OUT); level(f, hex, [PITCH - half, PITCH + half, z, z + long / many], y - RISE);
  }
  level(f, PALE_SLABS, [PITCH - FIRST[0], PITCH + FIRST[0], z0 + FIRST[1], z0 + WIDER], landing); level(f, PALE_SLABS, [PITCH - SECOND[0], PITCH + SECOND[0], z0 + WIDER, z0 + LANDING], landing);
  for (const s of [-1, 1]) {
    for (const [half, ds, posts] of [[FIRST[0], [0, BANK.shelf, FIRST[1], WIDER], [0.1, BANK.shelf, FIRST[1]]], [SECOND[0], [WIDER, LANDING, FOOT + 0.05], [LANDING, LANDING + SECOND[1] / 2, FOOT]]]) {
      const x = PITCH + s * half, X = x + s * CHEEK, foot = Math.min(...[ds[0], ds.at(-1)].map((d) => ground(X, z0 + d))) - 0.4;
      for (let i = 1; i < ds.length; i++) {
        const [a, b] = [ds[i - 1], ds[i]], P = (q, d, y = cheekTop(d)) => [q, y, z0 + d];
        f.quad(KERB, P(x, a), P(X, a), P(X, b), P(x, b), UP);
        for (const [q, way] of [[X, s], [x, -s]]) f.quad(KERB, P(q, a, foot), P(q, b, foot), P(q, b), P(q, a), [way, 0, 0]);
      }
      for (const [d, way] of [[ds[0], -1], [ds.at(-1), 1]]) f.quad(KERB, [x, foot, z0 + d], [X, foot, z0 + d], [X, cheekTop(d), z0 + d], [x, cheekTop(d), z0 + d], [0, 0, way]);
      const top = posts.map((d) => [x + (s * CHEEK) / 2, cheekTop(d), z0 + d]), up = ([a, y, c], h) => [a, y + h, c];
      top.forEach((v, i) => { p.limb(up(v, -0.05), up(v, 0.85), 0.025, 0.025, DARK, 6); if (i) p.limb(up(top[i - 1], 0.85), up(v, 0.85), 0.025, 0.025, DARK, 6); });
    }
    f.block(PITCH + (s * (FIRST[0] + SECOND[0])) / 2 + s * CHEEK, z0 + WIDER - CHEEK, 0, 1, SECOND[0] - FIRST[0], landing - 0.5, cheekTop(WIDER), CHEEK, KERB); // where the landing widens
  }
  const apron = [PITCH - SECOND[0] - 0.24, z0 + FOOT - 0.35, PITCH + SECOND[0] + 0.24, z0 + FOOT + 0.75], G = (x, z, d = 0.14) => [x, ground(x, z) + d, z]; // slabs at the foot, over the end of the map's path
  for (let i = 0; i < 6; i++) {
    const x0 = apron[0] + ((apron[2] - apron[0]) * i) / 6, x1 = apron[0] + ((apron[2] - apron[0]) * (i + 1)) / 6;
    f.quad(PALE_SLABS, G(x0, apron[1]), G(x1, apron[1]), G(x1, apron[3]), G(x0, apron[3]), UP); f.quad(KERB, G(x0, apron[3], -0.1), G(x1, apron[3], -0.1), G(x1, apron[3]), G(x0, apron[3]), OUT);
  }
  p.bare([PITCH - 4.2, z0], [PITCH + 4.2, z0], [PITCH + 4.2, z0 + FOOT + 0.3], [PITCH - 4.2, z0 + FOOT + 0.3]);
}

function furniture(p, f) {
  for (const [a, c] of POLES) { p.cyl(0.035, 0.07, 9, 10, WHITE, a, 4.5, c); p.cyl(0.13, 0.13, 0.25, 10, STEEL, a, 0.15, c); p.ball(0.07, WHITE, a, 9.05, c); }
  const plank = (a, c, t, u0, u1, v0, v1, y0, y1, hex) => { const cs = Math.cos(t), sn = Math.sin(t), P = (u, v) => [a + u * cs + v * sn, c - u * sn + v * cs], m = P((u0 + u1) / 2, v0); f.block(...m, sn, cs, u1 - u0, y0, y1, v1 - v0, hex); f.back(...m, sn, cs, u1 - u0, y0, y1, hex); };
  const table = (a, c, t, half) => { // the top, a bench on each side and two trestles, all in one piece
    for (const u of [-0.24, 0, 0.24]) plank(a, c, t, u - 0.11, u + 0.11, -half, half, 0.74, 0.79, TIMBER);
    for (const s of [-1, 1]) plank(a, c, t, s * 0.68 - 0.13, s * 0.68 + 0.13, -half, half, 0.43, 0.48, TIMBER);
    for (const v of [-half + 0.3, half - 0.35]) { plank(a, c, t, -0.78, 0.78, v, v + 0.05, 0.36, 0.43, TIMBER); for (const s of [-1, 1]) plank(a, c, t, s * 0.42 - 0.05, s * 0.42 + 0.05, v, v + 0.05, 0.05, 0.74, TIMBER); }
  };
  for (const [a, c, t] of PICNIC) table(a, c, t, 0.9);
  for (const [a, c] of LONG) table(a, c, 0, 1.9);
  CAFE.forEach(([a, c], i) => {
    p.box(0.75, 0.04, 0.75, TIMBER, a, 0.76, c); p.cyl(0.04, 0.04, 0.7, 6, DARK, a, 0.4, c); p.box(0.45, 0.04, 0.45, DARK, a, 0.08, c);
    for (const s of [-1, 1]) { // two chairs, pushed in or pulled out a little
      const x = a + s * (0.62 + 0.12 * hash01(i * 5.3 + s)), z = c + 0.1 * (hash01(i * 2.9 + s) - 0.5);
      p.box(0.42, 0.04, 0.42, TIMBER, x, 0.47, z); p.box(0.04, 0.3, 0.42, TIMBER, x + s * 0.2, 0.75, z); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.fine.block(x + u * 0.18, z + v * 0.18 - 0.012, 0, 1, 0.025, 0.05, u === s ? 0.9 : 0.46, 0.025, DARK);
    }
  });
  for (const [a, c] of PARASOLS) { p.cyl(0.03, 0.03, 3, 8, WHITE, a, 1.5, c); p.box(0.6, 0.1, 0.6, STEEL, a, 0.1, c); p.cyl(0.09, 0.2, 1.7, 9, CLOTH, a, 1.95, c); p.cyl(0.02, 0.09, 0.22, 9, CLOTH, a, 2.91, c); }
}

/** The open-air stage: a white sail over the boards, and a lattice of white tubes over the rows of benches on the slope above. */
function stage(p, f, ground) {
  const [A, B] = RIDGE, P = ([x, z, y]) => [x, y, z];
  const fan = (rim, hex, way, lower) => { const line = [A, ...rim, B].map(P).map(([x, y, z]) => [x, y - lower, z]); for (let i = 1; i + 1 < line.length; i++) f.tri(hex, line[0], line[i], line[i + 1], way); };
  for (const rim of [WEST, EAST]) { fan(rim, SAIL, UP, 0); fan(rim, SAIL_UNDER, DOWN, 0.03); }
  const rim = [A, ...WEST, B, ...EAST.toReversed()];
  rim.forEach((v, i) => { const w = rim[(i + 1) % rim.length]; p.limb(P(v), P(w), 0.035, 0.035, TRUSS, 6); });
  for (const v of [A, B, WEST[1], WEST[2], EAST[0], EAST[1]]) { const g = ground(v[0], v[1]); p.limb([v[0], g - 0.2, v[1]], P(v), 0.07, 0.055, TRUSS, 8); }
  // The boards, with a dark cloth at the back, towards the café.
  const top = Math.max(...STAGE.map(([x, z]) => ground(x, z))) + 0.35, m = [30.5, 12.2];
  f.walls(STAGE, Math.min(...STAGE.map(([x, z]) => ground(x, z))) - 0.3, top, SKIRT); STAGE.forEach((v, i) => { const w = STAGE[(i + 1) % STAGE.length]; f.tri(BOARDS, [v[0], top, v[1]], [w[0], top, w[1]], [m[0], top, m[1]], UP); });
  p.bare(STAGE[0], STAGE[1], STAGE[2], STAGE[4]);
  const back = edges(STAGE)[3], cloth = (d, way) => f.quad(BLACK, facing(back, 0.2, top, d), facing(back, back.len - 0.2, top, d), facing(back, back.len - 0.2, top + 1.75, d), facing(back, 0.2, top + 1.75, d), way);
  cloth(-0.1, [back.n[0], 0, back.n[1]]); cloth(-0.14, [-back.n[0], 0, -back.n[1]]);
  // The lattice: square fields, each with a diagonal that leans the other way in every second one, on six posts.
  const [nu, nv] = CELLS, Q = (i, j) => { const [x, z] = on(i / nu, j / nv); return [x, ROOF, z]; }, tube = (a, b, r) => p.limb(a, b, r, r, TRUSS, 5);
  for (let j = 0; j <= nv; j++) tube(Q(0, j), Q(nu, j), 0.06);
  for (let i = 0; i <= nu; i++) tube(Q(i, 0), Q(i, nv), 0.06);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) if ((i + j) % 2) tube(Q(i, j), Q(i + 1, j + 1), 0.03); else tube(Q(i + 1, j), Q(i, j + 1), 0.03);
  for (const [u, v] of CORNERS) { const [x, z] = on(u, v); p.cyl(0.1, 0.1, ROOF - ground(x, z) + 0.2, 10, TRUSS, x, (ROOF + ground(x, z) - 0.2) / 2, z); }
  for (const v of ROWS) for (const [u0, u1] of HALVES) for (let k = 0; k < 3; k++) { // benches, stepping with the slope
    const q = (i) => on(u0 + ((u1 - u0) * i) / 3, v), [a, b] = [q(k), q(k + 0.97)], mid = q(k + 0.485), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], y = Math.max(ground(...a), ground(...b), ground(...mid)) + 0.42;
    f.block(mid[0] - n[0] * 0.18, mid[1] - n[1] * 0.18, ...n, len, y - 0.05, y, 0.36, TIMBER); f.back(mid[0] - n[0] * 0.18, mid[1] - n[1] * 0.18, ...n, len, y - 0.05, y, TIMBER);
    for (const w of [q(k + 0.15), q(k + 0.82)]) p.box(0.1, y - 0.05 - ground(...w) + 0.2, 0.1, DARK, w[0], (y - 0.05 + ground(...w) - 0.2) / 2, w[1]);
  }
}

// Plain letters without serifs, as [width, strokes]: x0, y0, x1, y1 of each, in heights of the letter.
const GLYPH = {
  K: [0.6, [[0.08, 0, 0.08, 1], [0.12, 0.42, 0.56, 1], [0.24, 0.55, 0.6, 0]]], N: [0.7, [[0.08, 0, 0.08, 1], [0.62, 0, 0.62, 1], [0.08, 1, 0.62, 0]]], T: [0.62, [[0.31, 0, 0.31, 1], [0, 0.93, 0.62, 0.93]]],
  L: [0.5, [[0.08, 0, 0.08, 1], [0.08, 0.07, 0.5, 0.07]]], A: [0.72, [[0.05, 0, 0.36, 1], [0.36, 1, 0.67, 0], [0.16, 0.3, 0.56, 0.3]]], F: [0.52, [[0.08, 0, 0.08, 1], [0.08, 0.93, 0.52, 0.93], [0.08, 0.52, 0.46, 0.52]]],
  É: [0.54, [[0.08, 0, 0.08, 1], [0.08, 0.93, 0.52, 0.93], [0.08, 0.5, 0.46, 0.5], [0.08, 0.07, 0.54, 0.07], [0.24, 1.08, 0.42, 1.28]]],
  S: [0.58, [[0.52, 0.86, 0.3, 0.95], [0.3, 0.95, 0.08, 0.84], [0.08, 0.84, 0.1, 0.6], [0.1, 0.6, 0.5, 0.42], [0.5, 0.42, 0.52, 0.18], [0.52, 0.18, 0.3, 0.06], [0.3, 0.06, 0.04, 0.16]]],
  O: [0.8, Array.from({ length: 12 }, (_, i) => { const q = (k) => [0.4 + 0.34 * Math.cos((k * Math.PI) / 6), 0.5 + 0.44 * Math.sin((k * Math.PI) / 6)]; return [...q(i), ...q(i + 1.15)]; })],
  C: [0.72, Array.from({ length: 8 }, (_, i) => { const q = (k) => [0.4 + 0.34 * Math.cos(0.75 + k * 0.598), 0.5 + 0.44 * Math.sin(0.75 + k * 0.598)]; return [...q(i), ...q(i + 1.1)]; })],
};
/** A word on a wall that looks east, its middle at `x`, letters `h` high. */
function sign(f, x, y, z, h, text, hex) {
  const wide = [...text].reduce((s, c) => s + GLYPH[c][0] + 0.12, -0.12) * h;
  let t = x - wide / 2;
  for (const c of text) {
    for (const [x0, y0, x1, y1] of GLYPH[c][1]) { const l = Math.hypot(x1 - x0, y1 - y0), a = (-(y1 - y0) / l) * 0.07, b = ((x1 - x0) / l) * 0.07, P = (u, v) => [t + u * h, y + v * h, z]; f.quad(hex, P(x0 - a, y0 - b), P(x1 - a, y1 - b), P(x1 + a, y1 + b), P(x0 + a, y0 + b), OUT); }
    t += (GLYPH[c][0] + 0.12) * h;
  }
}
