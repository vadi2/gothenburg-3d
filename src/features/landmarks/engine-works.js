// Nya maskinverkstaden (M2) of the Götaverken shipyard, 1958, offices and a car park since 2004: three halls side by side, 122 m long, the middle one higher.
// Plan: the city's base map. Heights: the section drawn in 1958. Roofs: the city's aerial photo of 2025. Walls: the photos of all four sides in the city's heritage
// study of Lundbyvassen (docs/reference/gotaverken-halls.md), used as reference only.
// Härderiet beside it, the hardening shop of 1962, after the same study: brick ends, long sides behind red sheet, one slope. Guesses there: how far the windows of the long side go.
// Transformatorstationen, 1945, after the same study: a closed box of brick, a spiral stair of steel, a creeper. The board on it carries an invented name.
// Guesses: the north-western hall's end towards the south-west, how many windows stand in the far half of the long sides, and the gate of the car park.
import { paint } from '../../core/landmark-kit.js';
import { beam, edges, rect, wall } from './facade.js';
import { DOWN, UP, board, field, ledge, range, worldOf } from './boards.js';
import { slab, startPanes, win } from './plate-works.js';
import { hash01 } from '../../core/geo.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#957563', 'brick'), RED = paint('#8d3a35', 0), GATE = paint('#a85a45', 0), YELLOW = paint('#d99a3c', 0), DARK = paint('#4a5054', 0), PLINTH = paint('#a19c94', 0);
const FELT = paint('#727b7f', 'roofing'), LID = paint('#7c8487', 'roofing'), SKY = paint('#5a6b7c', 'pane'), STEEL = paint('#8f9695', 0), SHEET = paint('#a23a38', 0), BLIND = paint('#50555a', 0);
const DEEP = paint('#7a5c50', 'brick'), PALE = paint('#c9c6be', 0), ZINC = paint('#a4abad', 0), INK = paint('#2b2c2e', 0), RUST = paint('#96614f', 'brick'), LEAVES = ['#3d5232', '#4b6239', '#34472c', '#566b41', '#7a4638'].map((c) => paint(c, 0));
const BLUE = [paint('#5c7388', 'pane'), paint('#647b8f', 'pane')], PANE = [paint('#4b5a63', 'pane'), paint('#505f67', 'paneRoom')];

// Local frame: x along the halls (north-east, towards Regnbågsgatan), z across them (south-east, away from Lindholmsallén), y = 0 on the street.
const END = 61.1, N = -36.9, A = -13.3, B = 13.5, SOUTH = 37.2, OFFICE = 53.3, OFFICE_S = 36.6, BAY = (2 * END) / 8;
const ORIGIN = [-1390.65, -323.9], TURN = 46.89, spot = worldOf(ORIGIN, TURN);
const northTop = (x, z) => 15.2 + (z - N) * 0.068, naveTop = (x, z) => 20.9 - Math.abs(z - 0.1) * 0.06, southTop = (x, z) => 15.2 + (SOUTH - z) * 0.0675, officeTop = (x, z) => 14.5 + (OFFICE_S - z) * 0.03;

const SWITCH = [-1210.6, -163.6];
const TOWERS = [[-28.7, -23.4], [23.7, 29.1]].map(([a, b]) => rect(a, b, -42.7, N)); // glass stairs towards Lindholmsallén
const LOW = [[-20.5, -7.1], [7.4, 21]].map(([a, b]) => rect(-66.4, -END, a, b)); // two floors before the south-western end
// The posts of the canopies and of the landings at the glass stairs.
const POSTS = [[63.65, -11], [63.65, -7.5], [63.65, 24.6], [63.65, 30.4], [-52, -39.45], [-46.9, -39.45], [-22.1, 39.35], [-18.7, 39.35], [34, 39.35], [37.4, 39.35], [-63.45, -5.9], [-63.45, 0.6], [-20.6, -39.6], [31.9, -39.6]].map(([x, z]) => rect(x - 0.18, x + 0.18, z - 0.18, z + 0.18));

export default [
  { name: 'Nya maskinverkstaden', at: ORIGIN, also: [[0, 25], [0, -25]].map(spot), origin: ORIGIN, heading: TURN, door: [62, 0], build: works, solids: [rect(-END, END, N, OFFICE_S), ...TOWERS, ...LOW, ...POSTS],
    gone: [[-1398.4, -371.5]] }, // a shed where a glass stair stands
  { name: 'Härderiet', at: [-1282.85, -274], origin: [-1282.85, -274], heading: -43.1, door: [14, 0], build: hardening, solids: [rect(-12.65, 12.65, -8.45, 8.45)] },
  { name: 'Transformatorstationen', at: SWITCH, origin: SWITCH, heading: 30.5, door: [-14, 2], build: transformers, open: true, unplanted: true, // the outline on the map lies up to 2 m off the walls
    solids: [rect(-13.1, 13.1, -6.1, 6.1), rect(-16.2, -13.1, -4.6, 1.9), rect(6.8, 9.8, 6.1, 8.9)] },
];

/** A canopy of heavy yellow steel before a door, open to the wall. */
function canopy(f, p, P, t0, t1, out, h) {
  field(f, P, RED, t0 + 0.3, t1 - 0.3, 0, h - 0.9, 0.05); field(f, P, PANE[1], t0 + 0.5, t1 - 0.5, 0.15, h - 1.1, 0.08); field(f, P, RED, (t0 + t1) / 2 - 0.05, (t0 + t1) / 2 + 0.05, 0.15, h - 1.1, 0.1);
  ledge(f, P, YELLOW, t0, t1, h - 0.12, h, out);
  for (const t of [t0, t1]) { ledge(f, P, YELLOW, t - 0.16, t + 0.16, h - 0.75, h - 0.12, out); beam(p, P(t, 0, out - 0.35), P(t, h - 0.7, out - 0.35), 0.36, YELLOW); }
  ledge(f, P, YELLOW, t0, t1, h - 0.75, h - 0.12, out, out - 0.2);
}
/** Slats of dark red wood on a steel frame before a window high up, from level at `y0` to the slope of the roof. */
function screen(f, P, t0, t1, y0, top) {
  const h = (t) => top(t) - 0.5 - y0, n = Math.round(Math.max(h(t0), h(t1)) / 0.45), back = P.n.map((v) => -v);
  for (const i of range(n)) {
    const y = (t) => y0 + (h(t) * i) / n, d = 1.3;
    for (const N of [P.n, back]) f.quad(RED, P(t0, y(t0), d), P(t1, y(t1), d), P(t1, y(t1) + 0.24, d), P(t0, y(t0) + 0.24, d), N);
  }
  for (const i of range(6)) { const t = t0 + ((t1 - t0) * i) / 5; ledge(f, P, DARK, t - 0.06, t + 0.06, y0, y0 + h(t), 1.25, 1.13); ledge(f, P, DARK, t - 0.05, t + 0.05, y0, y0 + 0.1, 1.2); }
}

function works(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5;
  const alongX = (z, s) => board([0, z], [1, 0], [0, s]), alongZ = (x, s) => board([x, 0], [0, 1], [s, 0]);
  const wallX = (z, s, x0, x1, y0, y1, hex = BRICK) => wall(f, { a: [x0, z], b: [x1, z], n: [0, s], len: x1 - x0 }, y0, y1, hex);
  const wallZ = (x, s, cuts, y0, y1, hex = BRICK) => { for (const i of range(cuts.length - 1)) wall(f, { a: [x, cuts[i]], b: [x, cuts[i + 1]], n: [s, 0], len: cuts[i + 1] - cuts[i] }, y0, y1, hex); };

  wallX(N, -1, -END, END, foot, northTop); wallX(SOUTH, 1, -END, OFFICE, foot, southTop); wallX(OFFICE_S, 1, OFFICE, END, foot, officeTop);
  for (const [x, s] of [[-END, -1], [END, 1]]) { wallZ(x, s, [N, A], foot, northTop); wallZ(x, s, [A, 0.1, B], foot, naveTop); }
  wallZ(-END, -1, [B, SOUTH], foot, southTop); wallZ(END, 1, [B, OFFICE_S], foot, officeTop); wallZ(OFFICE, 1, [B, SOUTH], 14, southTop); wallZ(OFFICE, 1, [OFFICE_S, SOUTH], foot, 14);
  wallX(A, -1, -END, END, 16.4, naveTop); wallX(B, 1, -END, END, 14.5, naveTop);

  slab(f, -END, END, N, A, null, northTop, FELT, [0.3, 0.3, 0.4, 0], RED); slab(f, -END, END, A, B, 0.1, naveTop, FELT, [0.3, 0.3, 0.4, 0.4], RED);
  slab(f, -END, OFFICE, B, SOUTH, null, southTop, FELT, [0.3, 0.1, 0, 0.4], RED); slab(f, OFFICE, END, B, OFFICE_S, null, officeTop, FELT, [0, 0.3, 0, 0.4], RED);
  // Lanterns across every hall, one in each bay: glass towards the south-west, a steep closed side behind it.
  for (const i of range(8)) for (const [z0, z1, top, rise] of [[-35, -15.4, northTop, 1.5], [-11, 11.4, naveTop, 1.6], [17.6, 35.6, southTop, 1.5]]) {
    const x0 = -59.6 + i * 15.15, x1 = x0 + 2.4, x2 = x0 + 3.2, y = (z) => top(0, z) + 0.12, cuts = top === naveTop ? [z0, 0.1, z1] : [z0, z1];
    for (const k of range(cuts.length - 1)) {
      const [a, b] = [cuts[k], cuts[k + 1]];
      f.quad(SKY, [x0, y(a), a], [x0, y(b), b], [x1, y(b) + rise, b], [x1, y(a) + rise, a], UP); f.quad(LID, [x1, y(a) + rise, a], [x1, y(b) + rise, b], [x2, y(b), b], [x2, y(a), a], [1, 0, 0]);
    }
    for (const [z, s] of [[z0, -1], [z1, 1]]) f.quad(DARK, [x0, y(z), z], [x2, y(z), z], [x1, y(z) + rise, z], [x1, y(z) + rise, z], [0, 0, s]);
  }
  // Round ventilators at the edges of the middle hall.
  for (const i of range(7)) for (const [z, top] of i ? [[-15.4, northTop], [18, southTop]] : [[18, southTop]]) { const x = 45.6 - i * 15.15; beam(p, [x, top(0, z), z], [x, top(0, z) + 1.5, z], 1.5, STEEL); }
  p.block(51.5, 56.8, 20, 22, -7.5, -4.3, STEEL);
  // The band of glass above the lower roofs.
  for (const [z, s] of [[A, -1], [B, 1]]) for (const i of range(16)) win(f, alongX(z, s), -END + 3.82 + i * 7.64, 17.5, 6.9, 1.7, 5, 1, RED, BLUE);

  /** The glass under a hall's sloping roof, from t0 to t1, in panes `step` wide. */
  const gable = (P, t0, t1, y0, top, cols, rows) => {
    field(f, P, RED, t0 - 0.12, t1 + 0.12, y0 - 0.25, y0, 0.12);
    const k = (t1 - t0) / cols, x = P(0, 0)[0];
    for (const i of range(cols)) {
      const a = t0 + i * k, b = a + k, ta = top(x, a) - 0.35, tb = top(x, b) - 0.35, h = (Math.min(ta, tb) - y0) / rows;
      f.quad(RED, P(a, y0, 0.03), P(b, y0, 0.03), P(b, tb, 0.03), P(a, ta, 0.03), P.n);
      for (const r of range(rows)) f.quad(BLUE[(i * 5 + r * 3) % 7 < 4 ? 0 : 1], P(a + 0.04, y0 + r * h + 0.04, 0.05), P(b - 0.04, y0 + r * h + 0.04, 0.05), P(b - 0.04, (r === rows - 1 ? tb : y0 + (r + 1) * h) - 0.04, 0.05), P(a + 0.04, (r === rows - 1 ? ta : y0 + (r + 1) * h) - 0.04, 0.05), P.n);
    }
  };
  const door = (P, t, w = 1, h = 2.2) => field(f, P, RED, t - w / 2, t + w / 2, 0, h, 0.05);

  // The end towards Regnbågsgatan.
  const E = alongZ(END, 1);
  gable(E, -35.4, A - 0.1, 11.4, northTop, 14, 2); for (const i of range(4)) win(f, E, -15.6 - i * 5.2, 8.1, 4.6, 1.7, 5, 1, RED, BLUE);
  field(f, E, GATE, -29.5, -24.5, 0, 3.6, 0.06); door(E, -32);
  gable(E, -5.9, 0.1, 8.2, naveTop, 6, 5); gable(E, 0.1, 6.1, 8.2, naveTop, 6, 5);
  win(f, E, -2.4, 3.5, 3.3, 4, 4, 3, RED); field(f, E, RED, -4.05, -0.75, 0, 3.1, 0.06);
  for (const i of range(5)) win(f, E, -8.6, 5.4 + i * 2.75, 2.2, 0.8, 2, 1, RED, BLUE);
  canopy(f, p, E, -11, -7.5, 2.9, 5); for (const t of [-5.2, 3.6, 7.4, 11.2]) door(E, t);
  for (const i of range(7)) for (const k of range(5)) if (k || i > 3 || i < 1) win(f, E, OFFICE_S - 2.1 - i * 3.05, 1.2 + k * 2.75, 1.9, 1.45, 2, 1, RED);
  canopy(f, p, E, 24.6, 30.4, 2.9, 3.4);
  const O = alongX(OFFICE_S, 1); win(f, O, 55.6, 12.2, 1, 1.45, 2, 1, RED); win(f, O, 55.6, 4, 1, 2.6, 2, 2, RED);

  // Towards Lindholmsallén: ribbons above, tall windows below, two stairs of glass between dark walls, a great window over the entrance at the end. No downpipe where a door is.
  const L = alongX(N, -1), taken = (x, w) => [[-28.7, -23.4], [23.7, 29.1]].some(([a, b]) => x + w / 2 > a - 0.2 && x - w / 2 < b + 0.2);
  for (const i of range(9)) if (i !== 6) ledge(f, L, RED, Math.max(-END + 0.1, Math.min(END - 0.2, -END + i * BAY)) - 0.07, Math.max(-END + 0.1, Math.min(END - 0.2, -END + i * BAY)) + 0.07, 0, 15, 0.14);
  win(f, L, -50.2, 6.2, 7.6, 7, 5, 4, RED, BLUE); canopy(f, p, L, -52, -46.9, 2.9, 5);
  for (const i of range(7)) for (const d of [0.27, 0.73]) { const x = -END + (i + 1 + d) * BAY; if (!taken(x, 5.2)) { win(f, L, x, 8.6, 5.2, 2.1, 6, 1, RED, BLUE); if (i === 1 && d > 0.5) win(f, L, x + 0.7, 1, 3.2, 3.4, 4, 2, RED); else win(f, L, x, 1, 4.6, 3.4, 5, 2, RED); } } // narrower beside the door of the stair
  for (const ring of TOWERS) {
    const [x0, x1] = [ring[0][0], ring[1][0]], z = ring[0][1];
    for (const e of edges(ring)) if (e.n[1] !== 1) wall(f, e, foot, 12.9, DARK);
    p.block(x0 - 0.1, x1 + 0.1, 12.9, 13.1, z - 0.1, N, DARK);
    win(f, alongX(z, -1), x0 + 1.9, 0.3, 3, 12.2, 3, 9, DARK, BLUE); win(f, alongZ(x0, -1), z + 1.9, 0.3, 3, 12.2, 3, 9, DARK, BLUE);
    p.block(x1, x1 + 3, 5.4, 5.7, -39.8, N, YELLOW); beam(p, [x1 + 2.8, 0, -39.6], [x1 + 2.8, 5.4, -39.6], 0.3, YELLOW); door(L, x1 + 1.5, 1.8, 2.6);
  }

  // Away from it: the same bays, two grey stairs flush with the wall, each with an entrance beside it.
  const Q = alongX(SOUTH, 1), stairs = [[-18.7, -13.9], [37.4, 42.2]], busy = (x, w) => stairs.some(([a, b]) => x + w / 2 > a - 4 && x - w / 2 < b + 0.2);
  for (const i of range(8)) if (i !== 3) ledge(f, Q, RED, Math.max(-END + 0.1, -END + i * BAY) - 0.07, Math.max(-END + 0.1, -END + i * BAY) + 0.07, 0, 15, 0.14);
  for (const [a, b] of stairs) { field(f, Q, DARK, a, b, 0, 11.9, 0.02); win(f, Q, b - 1, 5.4, 1.1, 5.2, 1, 3, DARK, BLUE); canopy(f, p, Q, a - 3.4, a, 2.5, 5.2); }
  for (const i of range(7)) for (const d of [0.27, 0.73]) { const x = -END + (i + d) * BAY; if (busy(x, 5)) continue; win(f, Q, x, 9.6, 5, 1.5, 4, 1, RED); field(f, Q, BLIND, x - 2.4, x + 2.4, 10.5, 11.05, 0.07); win(f, Q, x, 1, 3.6, 3.6, 4, 3, RED); field(f, Q, BLIND, x - 1.7, x + 1.7, 3.7, 4.55, 0.07); }
  win(f, Q, 49.6, 9.8, 6, 1.6, 6, 1, RED); field(f, Q, BLIND, 46.7, 52.5, 10.7, 11.35, 0.07);
  for (const y of [0.9, 4.6]) { win(f, Q, 49.6, y, 6, 3, 8, 2, RED); field(f, Q, BLIND, 46.7, 52.5, y + 1.7, y + 2.95, 0.07); }

  // The end towards the canal: slats before the glass, and two low houses with the entrance between them.
  const W = alongZ(-END, -1);
  for (const [t0, t1, y, top, cols] of [[-35.4, A - 0.1, 11.4, northTop, 14], [B + 0.1, 35.6, 11.4, southTop, 14]]) { gable(W, t0, t1, y, top, cols, 2); screen(f, W, t0, t1, y, (t) => top(0, t)); }
  gable(W, -5.9, 0.1, 8.2, naveTop, 6, 5); gable(W, 0.1, 6.1, 8.2, naveTop, 6, 5); for (const [t0, t1] of [[-6.4, 0.1], [0.1, 6.6]]) screen(f, W, t0, t1, 8.2, (t) => naveTop(0, t));
  for (const s of [-1, 1]) {
    for (const [t, w, c] of [[17, 4.6, 4], [23.8, 5.6, 5], [31.5, 7, 6]]) win(f, W, s * t, 8.7, w, 1.6, c, 1, RED);
    win(f, W, s * 31.8, 3.4, 5.6, 2.8, 5, 2, RED); field(f, W, STEEL, s * 25.6 - 2.45, s * 25.6 + 2.45, 0, 5.75, 0.04); field(f, W, GATE, s * 25.6 - 2.2, s * 25.6 + 2.2, 0, 5.5, 0.07); door(W, s * 22);
  }
  for (const ring of LOW) {
    for (const e of edges(ring)) if (e.n[0] !== 1) wall(f, e, foot, 5.8, BRICK);
    const z0 = ring[0][1], z1 = ring[2][1]; p.block(-66.7, -END, 5.8, 6.05, z0 - 0.3, z1 + 0.3, RED);
    for (const i of range(6)) for (const y of [0.9, 3.6]) win(f, alongZ(-66.4, -1), z0 + 1.2 + (i * (z1 - z0 - 2.4)) / 5, y, 1.6, 1.4, 2, 1, RED);
  }
  canopy(f, p, W, -5.9, 0.6, 2.7, 5);

  for (const [P, t0, t1] of [[E, N, OFFICE_S], [W, N, SOUTH], [L, -END, END], [Q, -END, OFFICE], [O, OFFICE, END]]) field(f, P, PLINTH, t0, t1, foot, 0.35, 0.03);
}

/** The hardening shop. x towards the south-east, where its gate is; z towards the south-west, where the roof is lowest. */
function hardening(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5, X = 12.65, Z = 8.45, top = (x, z) => 8.45 - z * 0.077, G = board([X, 0], [0, 1], [1, 0]), S = board([0, Z], [1, 0], [0, 1]);
  for (const s of [-1, 1]) {
    wall(f, { a: [s * X, -Z], b: [s * X, Z], n: [s, 0], len: 2 * Z }, foot, top, RUST); wall(f, { a: [-X, s * Z], b: [X, s * Z], n: [0, s], len: 2 * X }, foot, top, SHEET);
    const P = board([0, s * Z], [1, 0], [0, s]), end = board([s * X, 0], [0, 1], [s, 0]);
    for (const i of range(60)) ledge(f, P, SHEET, -X + 0.1 + i * 0.42, -X + 0.27 + i * 0.42, 0.5, s > 0 ? 5.5 : top(0, s * Z) - 0.3, 0.06);
    for (const [Q, w] of [[P, X], [end, Z]]) field(f, Q, PLINTH, -w, w, foot, 0.5, 0.07);
    for (const t of [-Z, Z]) ledge(f, end, SHEET, t - 0.1, t + 0.1, 0.5, top(0, t) - 0.1, 0.1);
  }
  slab(f, -X, X, -Z, Z, null, top, FELT, [0.3, 0.3, 0.3, 0.4], DARK);
  // The band of windows under the roof, on the end as slanting as the roof.
  field(f, G, SHEET, -8, 7, 5.55, 5.7, 0.08);
  for (const i of range(14)) { const a = -7.9 + i * 1.05, b = a + 1.05; f.quad(DARK, G(a, 5.7, 0.03), G(b, 5.7, 0.03), G(b, top(0, b) - 0.55, 0.03), G(a, top(0, a) - 0.55, 0.03), G.n); f.quad(PANE[0], G(a + 0.04, 5.75, 0.05), G(b - 0.04, 5.75, 0.05), G(b - 0.04, top(0, b) - 0.6, 0.05), G(a + 0.04, top(0, a) - 0.6, 0.05), G.n); }
  for (const i of range(5)) win(f, S, -10 + i * 5, 5.7, 4.6, 1.5, 5, 1, SHEET);
  field(f, G, SHEET, -0.9, 4.6, 0, 4.7, 0.04); field(f, G, RUST, 3, 4.6, 2.4, 4.7, 0.05); field(f, G, STEEL, -0.4, 2.9, 0.05, 4.4, 0.06);
  for (const t of [0.1, 1.45]) for (const y of [2.2, 2.75]) field(f, G, PANE[0], t, t + 0.95, y, y + 0.48, 0.08); win(f, G, -2.6, 3.5, 0.8, 0.6, 1, 1, SHEET);
  for (const [x, z] of [[-8.6, -5.8], [-3.4, -6.1], [3.6, -5.4]]) beam(p, [x, top(0, z), z], [x, top(0, z) + 1.5, z], 0.9, STEEL);
}

/** The transformer house. x towards the east-north-east, where the creeper is; z towards the south; its stair stands at the western end. */
function transformers(p, f, drop) {
  startPanes();
  const foot = -drop - 0.5, X = 13.1, Z = 6.1, EAVES = 11.6, body = rect(-X, X, -Z, Z), top = (x, z) => EAVES + (Z - Math.abs(z)) * 0.09;
  for (const e of edges(body)) { wall(f, e, foot, 1.5, PLINTH); wall(f, e, 1.5, EAVES, DEEP); }
  for (const x of [-X, X]) for (const z of [-Z, Z]) f.quad(DEEP, [x, EAVES, z], [x, EAVES, 0], [x, top(0, 0), 0], [x, EAVES, z], [Math.sign(x), 0, 0]);
  slab(f, -X, X, -Z, Z, 0, top, FELT, [0.4, 0.4, 0.4, 0.4], STEEL);
  const W = board([-X, 0], [0, 1], [-1, 0]), E = board([X, 0], [0, 1], [1, 0]), Q = board([0, Z], [1, 0], [0, 1]), L = board([0, -Z], [1, 0], [0, -1]);
  const panel = (P, t0, t1, y0, y1, hex = PALE) => field(f, P, hex, t0, t1, y0, y1, 0.05);

  // The western end: four tall openings, a landing with steps, the spiral stair to a door above, a balcony, the board.
  for (const [a, b, glass] of [[-5.6, -3.85], [-2.5, -0.85, 1], [0.25, 2.1], [3.3, 5.3, 1]]) { panel(W, a, b, 1.5, 5.4); field(f, W, BLIND, a + 0.12, b - 0.12, 4.85, 5.25, 0.07); if (glass) field(f, W, PANE[0], a + 0.15, b - 0.15, glass && a < 0 ? 3.9 : 1.8, 4.7, 0.07); }
  panel(W, -1, 0.1, 7, 9.1); panel(W, 4, 5, 7.1, 9.2);
  const x0 = -X - 1.5, z0 = 0.4, y = (i) => 1.6 + i * 0.18, turn = (i) => 0.6 + i * 0.31, R = 1.05;
  const rim = (i, h) => [x0 + R * Math.cos(turn(i)), y(i) + h, z0 + R * Math.sin(turn(i))];
  beam(p, [x0, foot, z0], [x0, 8.2, z0], 0.16, STEEL);
  for (const i of range(30)) {
    for (const n of [UP, DOWN]) f.quad(STEEL, [x0, y(i), z0], rim(i, 0), [rim(i + 1, 0)[0], y(i), rim(i + 1, 0)[2]], [x0, y(i), z0], n);
    for (const s of [1, -1]) f.quad(ZINC, rim(i, -0.15), rim(i + 1, -0.15), rim(i + 1, 0.95), rim(i, 0.95), [s * Math.cos(turn(i + 0.5)), 0, s * Math.sin(turn(i + 0.5))]);
  }
  p.block(-X - 1.5, -X, 6.9, 7, -1.2, 0.6, STEEL); p.block(-X - 1.6, -X, 1.4, 1.5, -2.7, 1.4, STEEL);
  for (const i of range(7)) p.block(-X - 1.4, -X - 0.3, 0.15 + i * 0.19, 0.2 + i * 0.19, -4.5 + i * 0.26, -4.25 + i * 0.26, STEEL);
  p.block(-X - 1.1, -X, 7, 7.1, 3.6, 5.5, STEEL); ledge(f, W, ZINC, 3.6, 5.5, 7.1, 8.1, 1.1, 1.05); for (const z of [3.6, 5.45]) ledge(f, W, ZINC, z, z + 0.05, 7.1, 8.1, 1.1);
  panel(W, -5.3, 1, 9.3, 10.4); capitals(f, (u, v, d) => [-X - 0.07 - d, 9.5 + v, -2.15 + u], 'MUSIKHUSET', 0.11, 0.05, INK);

  // Towards the street: a door under a flat canopy, one at the top of some steps, two boards.
  panel(Q, -11.8, -9.7, 5.2, 6.8); panel(Q, 5.3, 11.8, 9.4, 10.2);
  panel(Q, 1.5, 4, 0.4, 3.6); field(f, Q, PANE[0], 1.7, 3.8, 0.5, 3.4, 0.07); p.block(-1, 4.9, 4.25, 4.4, Z, Z + 1.8, INK);
  panel(Q, 7, 9.6, 1.5, 4.7); field(f, Q, ZINC, 7.3, 9.3, 1.5, 4.4, 0.07); p.block(6.8, 9.8, 0, 1.5, Z, Z + 1.3, PLINTH); for (const i of range(5)) p.block(6.8, 9.8, 0, 1.25 - i * 0.25, Z + 1.3 + i * 0.3, Z + 1.6 + i * 0.3, PLINTH);
  // Towards M1: the old windows, shut with boards.
  for (const [a, b, y0, y1] of [[5.8, 8.9, 2.6, 5], [0.8, 3.7, 2.6, 5], [10.7, 12, 6.4, 8], [10.7, 12, 3.2, 4.7], [-10, -7, 7, 8.6]]) panel(L, a, b, y0, y1);
  field(f, L, RED, 10.8, 11.9, 0.2, 2.4, 0.05);

  // The eastern end: one window in a creeper that leaves only the northern corner free.
  panel(E, 1.2, 3.7, 1.7, 4.6); field(f, E, PANE[0], 1.35, 3.55, 1.85, 4.45, 0.07);
  for (const i of range(3000)) {
    const r = (k) => hash01(i * 7.13 + k * 31.7), z = Z - 0.1 - r(1) * 11.9, h = 0.3 + r(2) * 11.1, s = 0.15 + r(3) * 0.17, d = 0.04 + r(4) * 0.2, a = (r(5) - 0.5) * 1.6, c = Math.cos(a) * s, v = Math.sin(a) * s;
    if ((z > 1 && z < 3.9 && h > 1.6 && h < 4.8) || z < -1.5 - (h - 3) * 0.5 + r(6) * 1.5) continue;
    f.tri(LEAVES[Math.floor(r(7) * 4.6)], [X + d + 0.08, h - s * 1.1, z + v], [X + d, h + v + s * 0.4, z + c], [X + d - 0.02, h - v + s * 0.4, z - c], [1, 0.3, 0]);
  }
}
