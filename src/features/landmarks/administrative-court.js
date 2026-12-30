// The administrative court on Sten Sturegatan: brown-red brick with broad piers, windows in groups between fins of brick, a top storey of blue-grey sheet, a wing whose two upper floors are all glass,
// and since the rebuilding of 2023-25 a low entrance hall between the wing and the northern block, and a wing with solar cells behind.
// Outline and heights are the city's base map's, the roofs the aerial photo's of 2025; the front, the hall and the south-eastern end are read off photographs of the owner and the builder (looked at only).
// Guesses, as no photo shows them: the windows of the northern block, the back, the yard and the new wing. The sign boards are left without letters.
// Local frame: x along Sten Sturegatan from north-west to south-east, z towards the street, y = 0 at SEA metres above the sea, the pavement before the hall. See docs/reference/heden.md.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { range } from './boards.js';
import { rect } from './facade.js';
import { onWall, rod, wallOf } from './on-wall.js';

const SEA = 4.05, Y = (s) => s - SEA;
const BRICK = paint('#94796b', 'brick'), HALL = paint('#8f8782', 'brick'), SHEET = paint('#8696a2', 0), RIB = paint('#73828e', 0), COPE = paint('#7c8a95', 0), PANEL = paint('#a9b1b1', 0), FRAME = paint('#4b545b', 0), SHADE = paint('#b9bdbd', 0);
const DARK = paint('#2a3746', 'enamel'), WHITE = paint('#dfe1e0', 0), STEEL = paint('#c3c7c8', 0), ROOF = paint('#5d6466', 'roofing'), SMOOTH = paint('#5f6b74', 'roofing'), LID = paint('#3a4046', 0), PIT = paint('#33383c', 0), CELL = paint('#27303c', 'enamel');
const PAVING = paint('#b3a69a', 0), STONE = paint('#a9a6a1', 'granite'), WOOD = paint('#8c7a66', 0), BLACK = paint('#1d2023', 0), LEAF = ['#5f7a45', '#4e6a3b', '#718a50'].map((h) => paint(h, 0));

const NORTH = Y(23.13), MAIN = Y(24.9), WING = Y(21.4), NEW = Y(21.5), LOW = Y(8.5), BRICKS = MAIN - 2.15; // the tops of the parts; where the brick ends under the sheet
const GLASS = [WING - 8.1, WING - 6.15, WING - 4.1, WING - 1.95, WING]; // the glass floors: panes, dark band, panes, dark band
const AT = { low: [0.85, 2.85], first: [4.85, 6.8], second: [9, 10.8], third: [12.7, 14.95], strip: [BRICKS - 1.75, BRICKS - 0.1] };

const wallTo = (f, a, b, inside, seed) => onWall(f, wallOf(a, b, inside), 0, seed);

/** A bay from l to r between two piers, from `foot` up to `top`; `strip`: with the low band of windows under the sheet. */
function bay(w, l, r, foot, top, strip) {
  const s = r - l, put = (cols, [y0, y1], o = {}) => { let t = l; for (const [a, b] of cols) { w.quad(BRICK, t, a, y0, y1); w.pane(a, b, y0, y1, { frame: FRAME, reveal: BRICK, depth: 0.24, lit: 0.3, blinds: 0.25, ...o }); t = b; } w.quad(BRICK, t, r, y0, y1); };
  let y = foot;
  const wall = (to) => { w.quad(BRICK, l, r, y, to); y = to; };
  if (foot < AT.low[0]) { // the ground floor: glass from pier to pier over grey panels
    const n = Math.round(s / 0.95); w.quad(BRICK, l, r, foot, 0.12); w.sunk(PANEL, BRICK, l, r, 0.12, AT.low[0], 0.12);
    for (const i of range(n + 1)) w.quad(FRAME, l + (s * i) / n - 0.03, l + (s * i) / n + 0.03, 0.12, AT.low[0], -0.1);
    w.pane(l, r, ...AT.low, { frame: FRAME, reveal: BRICK, depth: 0.14, n, lit: 0.5, blinds: 0.05 }); y = AT.low[1];
  }
  if (foot < AT.first[0]) { wall(AT.first[0]); put(w.cols(4, s * 0.165, l, r), AT.first); y = AT.first[1]; }
  wall(AT.second[0]);
  // Two floors as one group: a broad window at each side, narrow ones between fins of brick, grey panels between the floors.
  const big = s * 0.2, m = s * 0.03, n = 4, gap = (s - 2 * (big + m)) / n, cols = [[l + m, l + m + big], ...range(n).map((i) => [l + m + big + gap * (i + 0.5) - gap * 0.2, l + m + big + gap * (i + 0.5) + gap * 0.2]), [r - m - big, r - m]];
  put(cols, AT.second);
  let t = l; for (const [a, b] of cols) { w.quad(BRICK, t, a, AT.second[1], AT.third[0]); w.sunk(PANEL, BRICK, a, b, AT.second[1], AT.third[0], 0.1); w.quad(FRAME, a, b, AT.second[1] + 1.1, AT.second[1] + 1.13, -0.095); t = b; } w.quad(BRICK, t, r, AT.second[1], AT.third[0]);
  put(cols, AT.third); y = AT.third[1];
  if (strip) { wall(AT.strip[0]); w.pane(l, r, ...AT.strip, { frame: FRAME, reveal: BRICK, depth: 0.2, widths: [0.5, 1.2, 0.4, 0.5, 1.2, 1.2, 0.5, 0.4, 1.2, 0.5], lit: 0.25, blinds: 0.15, bar: 0.12 }); y = AT.strip[1]; }
  wall(top);
  for (const v of [AT.first[1], AT.second[1], AT.third[1]]) if (v > foot) w.box(SHADE, l, r, v, v + 0.09, 0, 0.16); // the rails of the sunblinds
}

/** Brick from t0 to t1 in `n` bays with a pier at each end of a bay; `other(i, l, r)` may fill a bay itself. */
function bays(w, t0, t1, n, foot, top, { strip = false, other = null, pier = 1.15 } = {}) {
  const s = (t1 - t0) / n;
  for (const i of range(n + 1)) { const m = t0 + s * i, a = Math.max(t0, m - pier / 2), b = Math.min(t1, m + pier / 2); w.quad(BRICK, a, b, foot, top); w.box(BRICK, a, b, foot, top, 0, 0.2); }
  for (const i of range(n)) { const l = t0 + s * i + pier / 2, r = l + s - pier; if (!other?.(i, l, r)) bay(w, l, r, foot, top, strip); }
}

/** Glass from one end to the other: two floors of panes with dark bands at the floors. */
function curtain(w, a, b, levels = GLASS, pitch = 1.35, d = 0.1) {
  const n = Math.max(1, Math.round((b - a) / pitch));
  for (let k = 0; k + 1 < levels.length; k++) {
    const y0 = levels[k], y1 = levels[k + 1];
    if (k % 2) { w.quad(DARK, a, b, y0, y1, d); for (const i of range(n + 1)) { const t = a + ((b - a) * i) / n; w.quad(FRAME, Math.max(a, t - 0.03), Math.min(b, t + 0.03), y0, y1, d + 0.03); } w.quad(FRAME, a, b, y0 - 0.03, y0 + 0.03, d + 0.03); w.quad(FRAME, a, b, y1 - 0.05, y1, d + 0.03); }
    else w.pane(a, b, y0, y1, { d: d + 0.02, depth: 0.02, n, frame: FRAME, lit: 0.35, blinds: 0.06, bar: 0.06 });
  }
  w.ledge(DARK, a, b, levels[0], 0, d, [0, -1, 0]);
}

/** Upright sheet with standing seams. */
function sheet(w, a, b, y0, y1, d = 0) {
  w.quad(SHEET, a, b, y0, y1, d); const n = Math.round((b - a) / 0.6); for (const i of range(n)) { const t = a + ((b - a) * (i + 0.5)) / n; w.quad(RIB, t - 0.025, t + 0.025, y0, y1, d + 0.02); }
  w.box(COPE, a, b, y1 - 0.16, y1 + 0.02, d - 0.1, d + 0.08); if (d > 0) w.ledge(SHEET, a, b, y0, 0, d, [0, -1, 0]);
}

/** A side nobody has a photo of: even rows of windows in brick. */
function plain(w, a, b, foot, top, rows) {
  w.grid(BRICK, foot, top, w.cols(Math.max(1, Math.round((b - a) / 2.9)), 1.5, a, b), rows, (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { frame: FRAME, reveal: BRICK, depth: 0.2, n: 1, lit: 0.3 }), a, b);
}
const ROWS = [AT.low, AT.first, [8.9, 10.8], [12.8, 14.7]];

/** The low hall of 2025 with the entrance, its glass roof on white posts, and the raised step with railings before it. */
function hall(p, f, w, ground) {
  const x0 = 49, G = 70, E = 77, x1 = 84.4, t = (x) => x - x0, top = LOW, eave = 3.05, n = 16;
  w.quad(HALL, 0, t(x1), eave, top - 0.35); w.box(SHEET, -0.05, t(x1) + 0.05, top - 0.35, top, 0, 0.18); w.box(STEEL, 0, t(E + 9), eave - 0.08, eave + 0.02, 0, 0.1);
  // Every other course of the band stands out slantwise: thin zigzags in the brick.
  for (const i of range(118)) for (const k of range(2)) { const a = 0.15 + i * 0.298, y = eave + 0.18 + k * 0.42, up = (i + k) % 2; f.fine?.quad(RIBBON, w.P(a, y + (up ? 0 : 0.3), 0.012), w.P(a + 0.29, y + (up ? 0.3 : 0), 0.012), w.P(a + 0.29, y + (up ? 0.36 : 0.06), 0.012), w.P(a, y + (up ? 0.06 : 0.36), 0.012), w.N); }
  w.quad(STONE, 0, t(x1), -1.5, 0.1); w.quad(PANEL, 0, t(G), 0.1, 0.62);
  w.pane(0, t(G), 0.62, eave, { depth: 0.03, d: 0.02, n, frame: STEEL, lit: 0.75, blinds: 0, bar: 0.07 });
  for (const i of range(n / 2 + 1)) w.quad(STEEL, t(G) * (i / (n / 2)) - (i ? 0.07 : 0), t(G) * (i / (n / 2)) + 0.07, 0.1, eave, 0.05);
  w.quad(FRAME, t(G), t(E), 0.1, 0.55); w.pane(t(G) + 0.1, t(E) - 0.1, 0.55, eave, { depth: 0.25, reveal: FRAME, widths: [0.9, 0.9, 0.7, 1, 1, 0.7, 0.9, 0.9], rails: [2.65], frame: STEEL, lit: 0.8, blinds: 0, bar: 0.1 }); w.quad(FRAME, t(G), t(G) + 0.1, 0.5, eave); w.quad(FRAME, t(E) - 0.1, t(E), 0.5, eave);
  w.quad(HALL, t(E), t(x1), 0.1, 2.25); w.quad(HALL, t(E), t(x1), 2.8, eave); w.quad(HALL, t(x1) - 0.4, t(x1), 2.25, 2.8); w.pane(t(E), t(x1) - 0.4, 2.25, 2.8, { n: 4, frame: FRAME, reveal: HALL, lit: 0.4, blinds: 0 });
  const z = w.P(0, 0, 0)[2], roof = [G - 0.3, 86.2, 2.3], y = 3.3;
  p.box(roof[1] - roof[0], 0.05, roof[2], paint('#a9bcc2', 'enamel'), (roof[0] + roof[1]) / 2, y, z + roof[2] / 2 + 0.1);
  for (const q of [0.2, roof[2]]) rod(f, [roof[0], y + 0.06, z + q], [roof[1], y + 0.06, z + q], 0.07, WHITE);
  for (const x of [roof[0], 74, 78.2, 82.3, roof[1]]) { rod(f, [x, y + 0.06, z + 0.1], [x, y + 0.06, z + roof[2]], 0.06, WHITE); rod(f, [x, ground(x, z + 2.2) - 0.2, z + 2.2], [x, y, z + 2.2], 0.07, WHITE); }
  p.box(STEP[1] - STEP[0], 1.5, STEP[2], STONE, (STEP[0] + STEP[1]) / 2, 0.5 - 0.75, z + STEP[2] / 2);
  for (const k of range(3)) p.box(2.6, 1.2, 0.32, STONE, 72.2, 0.38 - 0.125 * k - 0.6, z + STEP[2] + 0.16 + 0.32 * k);
  const rail = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 1.4)); for (const h of [0.95, 0.5]) rod(f, [a[0], 0.5 + h, a[1]], [b[0], 0.5 + h, b[1]], 0.022, STEEL); for (const i of range(m + 1)) { const q = [a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m]; rod(f, [q[0], 0.5, q[1]], [q[0], 1.45, q[1]], 0.022, STEEL); } };
  rail([STEP[0] + 0.1, z + 0.1], [STEP[0] + 0.1, z + STEP[2] - 0.1]); rail([STEP[0] + 0.1, z + STEP[2] - 0.1], [70.75, z + STEP[2] - 0.1]); rail([73.7, z + STEP[2] - 0.1], [STEP[1] - 0.1, z + STEP[2] - 0.1]); rail([STEP[1] - 0.1, z + STEP[2] - 0.1], [STEP[1] - 0.1, z + 0.1]);
  for (const x of [61.5, 77]) { const at = [x, z + (x < 70 ? 1.2 : STEP[2] + 0.7)], g = ground(...at); p.box(2.6, 0.75, 0.8, STONE, at[0], g + 0.2, at[1]); tuft(f, [at[0], g + 0.66, at[1]], [1.1, 0.12, 0.28], 170, x); }
}
const RIBBON = paint('#6b5a55', 0), STEP = [69.8, 86, 2.5];

/** Leaves strewn round `c` within `r`. */
function tuft(f, c, r, n, seed) {
  for (const i of range(n)) { const h = (k) => hash01(seed * 131 + i * 17 + k * 7.3) - 0.5, q = c.map((v, k) => v + h(k + 1) * 2 * r[k]), s = 0.085; f.tri(LEAF[i % 3], q, [q[0] + h(4) * s * 2, q[1] + s, q[2] + h(5) * s * 2], [q[0] + h(6) * s * 3 + 0.04, q[1] + h(7) * s, q[2] + h(8) * s * 3], [h(7), 0.6, h(8)]); }
}

/** A flat lid over [x0, x1] by [z0, z1] with a coping round it. */
function lid(f, [x0, x1, z0, z1], y, hex = ROOF, up = 0.12) {
  f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0]);
  if (up) f.band(rect(x0, x1, z0, z1), y - 0.05, y + up, 0.1, COPE);
}

function roofs(p, f) {
  lid(f, [0, 48.9, -49.1, 0], NORTH); lid(f, [48.9, 51, -49.1, -30], NORTH);
  lid(f, [49, 84.4, -9.3, 0], LOW, SMOOTH, 0); lid(f, [84.4, 103.7, -48.7, -32], WING); lid(f, [51, 84.3, -49, -39.3], NEW, SMOOTH);
  lid(f, [4.4, 103.7, -30, -10.3], MAIN, SMOOTH); lid(f, [49, 103.7, -10.4, -9.3], MAIN, SMOOTH, 0); lid(f, [84.4, 103.7, -32, -29.9], MAIN, SMOOTH, 0);
  // The storey of machines set back over the middle, under a thin dark roof that sticks out.
  const pent = rect(51.5, 77, -23.6, -12); for (const [i, a] of pent.entries()) sheet(wallTo(f, a, pent[(i + 1) % 4], [60, -18], 40 + i), 0, Math.hypot(pent[(i + 1) % 4][0] - a[0], pent[(i + 1) % 4][1] - a[1]), MAIN, MAIN + 2.4);
  p.box(27.3, 0.18, 13.4, LID, 64.25, MAIN + 2.55, -17.8);
  const rail = [[52, -10.9], [71, -10.9]]; for (const h of [0.55, 1.05]) rod(f, [rail[0][0], MAIN + h, rail[0][1]], [rail[1][0], MAIN + h, rail[1][1]], 0.025, STEEL); for (const i of range(14)) rod(f, [52 + (19 * i) / 13, MAIN, -10.9], [52 + (19 * i) / 13, MAIN + 1.05, -10.9], 0.025, STEEL);
  // The sunken yard with three rows of white coolers, and what else stands about.
  const yard = rect(13.8, 29.2, -28.4, -13.4); f.quad(PIT, ...yard.map(([x, z]) => [x, MAIN + 0.03, z]), [0, 1, 0]); f.band(yard, MAIN, MAIN + 0.9, 0.2, SHEET); f.walls(yard, MAIN, MAIN + 0.9, SHEET, true);
  for (const x of [19, 22.5, 26.6]) { p.box(2.4, 0.9, 10.4, STEEL, x, MAIN + 0.6, -20.2); for (const k of range(7)) { p.box(2.1, 0.5, 1.15, WHITE, x, MAIN + 1.25, -24.7 + k * 1.5); p.cyl(0.42, 0.42, 0.06, 10, BLACK, x, MAIN + 1.53, -24.7 + k * 1.5); } }
  const box = (x, z, a, h, b, hex, y = MAIN) => p.box(a, h, b, hex, x, y + h / 2, z);
  box(41.2, -26.5, 3.6, 1.6, 2.8, STEEL); box(33, -16.6, 1.6, 1.9, 3, SHEET); box(100, -25.3, 3.4, 1.6, 3.4, STEEL);
  for (const [x, z] of [[41.8, -20.4], [45.6, -20.4], [43.6, -18.8], [41.8, -16.6], [45.6, -16.6]]) box(x, z, 1.5, 0.45, 1.5, FRAME);
  for (const [x, z, y] of [[21.6, -12.2, MAIN], [71.2, -28.8, MAIN], [86.7, -25.8, MAIN], [2, -24.3, NORTH]]) p.cyl(0.8, 0.8, 1.3, 12, STEEL, x, y + 0.65, z);
  for (const [x, z, a, b] of [[91.3, -43, 1.2, 1.2], [95, -36.5, 1.6, 1.4]]) box(x, z, a, 0.8, b, WHITE, WING);
  // Solar cells on the new wing: three fields of three rows.
  for (const i of range(3)) for (const k of range(3)) { const x = 53 + i * 10.1, z = -48.6 + k * 2.95, a = 8.7, b = 2.5, y = NEW + 0.16; f.quad(CELL, [x, y, z], [x + a, y, z], [x + a, y + 0.12, z + b], [x, y + 0.12, z + b], [0, 1, 0]); for (const j of range(8)) f.fine?.quad(RIB, [x + a * (j / 8), y + 0.02, z], [x + a * (j / 8) + 0.04, y + 0.02, z], [x + a * (j / 8) + 0.04, y + 0.14, z + b], [x + a * (j / 8), y + 0.14, z + b], [0, 1, 0]); }
  // The terrace on the glass wing: slabs, tables with chairs, and boxes with plants.
  lid(f, [84.4, 103.7, -9.3, 0], WING - 0.6, PAVING, 0);
  for (const i of range(9)) { const x = 86.6 + (i % 5) * 3.9 + (i > 4 ? 1.5 : 0), z = i > 4 ? -3 : -6.8, y = WING - 0.6; p.cyl(0.42, 0.42, 0.04, 10, WOOD, x, y + 0.72, z); p.cyl(0.04, 0.04, 0.7, 5, FRAME, x, y + 0.35, z); for (const s of [-1, 1]) { p.box(0.42, 0.04, 0.42, FRAME, x + s * 0.75, y + 0.45, z); p.box(0.04, 0.45, 0.42, FRAME, x + s * 0.96, y + 0.68, z); } }
  for (const [i, x] of [92, 94.4, 96.8].entries()) { const y = WING - 0.6; p.box(1.6, 0.5, 0.7, WOOD, x, y + 0.25, -4.9); tuft(f, [x, y + 0.85, -4.9], [0.7, 0.35, 0.35], 150, 20 + i); }
}

function build(p, f, drop, ground) {
  const deep = -1.5, inN = [20, -20], inM = [90, -20];
  // The northern block: blank brick over the fourth floor.
  bays(wallTo(f, [0, 0], [49, 0], inN, 1), 0, 49, 6, deep, NORTH); bays(wallTo(f, [0, -49.1], [0, 0], inN, 2), 0, 49.1, 6, deep, NORTH);
  const back = wallTo(f, [0, -49.1], [51, -49.1], inN, 3); plain(back, 0, 51, deep, NORTH, ROWS);
  const end = wallTo(f, [49, -9.3], [49, 0], inN, 4); // its blank end over the hall, with one upright strip of windows
  end.quad(BRICK, 0, 4.2, LOW - 0.3, NORTH); end.quad(BRICK, 5, 9.3, LOW - 0.3, NORTH);
  let y = LOW - 0.3; for (const [y0, y1] of [AT.first, AT.second, AT.third]) { end.sunk(PANEL, BRICK, 4.2, 5, y, y0, 0.1); end.pane(4.2, 5, y0, y1, { frame: FRAME, reveal: BRICK, depth: 0.22, lit: 0.2, blinds: 0 }); y = y1; } end.quad(BRICK, 4.2, 5, y, NORTH);
  // The top storey of sheet, set back on the northern block, flush over the front.
  for (const [a, b] of [[[4.4, -10.3], [49, -10.3]], [[4.4, -30], [4.4, -10.3]], [[4.4, -30], [51, -30]]]) sheet(wallTo(f, a, b, [30, -20], 5), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), NORTH - 0.1, MAIN);
  sheet(wallTo(f, [49, -10.3], [49, -9.3], [60, -18], 5), 0, 1, NORTH - 0.1, MAIN, 0.03);
  // The front behind the hall: the third bay is glass from floor to floor, under a white board.
  const front = wallTo(f, [49, -9.3], [84.4, -9.3], inM, 6), F = 35.4;
  bays(front, 0, F, 4, LOW - 0.3, BRICKS, { strip: true, other: (i, l, r) => {
    if (i !== 2) return false;
    const L = [LOW - 0.3, 5, 7.1, 9, 11, 12.7, 14.75]; front.quad(DARK, l, r, L[0], L[1], -0.05); curtain(front, l, r, L.slice(1), (r - l) / 5, -0.05);
    front.quad(BRICK, l, r, L[6], AT.strip[0]); front.box(WHITE, l + 0.05, r - 0.05, L[6] + 0.05, L[6] + 1.95, 0, 0.12);
    front.pane(l, r, ...AT.strip, { frame: FRAME, reveal: BRICK, depth: 0.2, n: 8, lit: 0.2, blinds: 0.1, bar: 0.12 }); front.quad(BRICK, l, r, AT.strip[1], BRICKS); return true;
  } });
  sheet(front, 0, 54.7, BRICKS, MAIN, 0.05); front.quad(SHEET, F, 54.7, WING - 0.7, BRICKS); front.pane(F + 1, 53, WING - 0.55, WING + 1.75, { d: 0.05, depth: 0.02, n: 13, frame: FRAME, lit: 0.4 }); // over the terrace
  hall(p, f, wallTo(f, [49, 0], [84.4, 0], [70, -5], 7), ground);
  // The wing towards the street: brick below, glass above.
  const S = wallTo(f, [84.4, 0], [103.7, 0], inM, 8), low = (w, a, b, n, foot) => {
    const s = (b - a) / n, pier = 1.1; for (const i of range(n)) {
      const l = a + s * i + pier / 2, r = l + s - pier; for (const [q, u] of [[a + s * i, l], [r, r + pier / 2]]) w.quad(BRICK, q, u, foot, GLASS[0]);
      if (foot < 0) { const m = Math.round((r - l) / 0.95); w.quad(BRICK, l, r, foot, 0.12); w.sunk(PANEL, BRICK, l, r, 0.12, AT.low[0], 0.12); w.pane(l, r, ...AT.low, { frame: FRAME, reveal: BRICK, depth: 0.14, n: m, lit: 0.6, blinds: 0.05 }); }
      w.grid(BRICK, foot < 0 ? AT.low[1] : foot, GLASS[0], w.cols(4, s * 0.12, l, r), [AT.first], (t0, t1, y0, y1) => w.pane(t0, t1, y0, y1, { frame: FRAME, reveal: BRICK, depth: 0.24, lit: 0.35 }), l, r); w.box(SHADE, l, r, AT.first[1], AT.first[1] + 0.09, 0, 0.16);
    }
    for (const i of range(n + 1)) w.box(BRICK, Math.max(a, a + s * i - pier / 2), Math.min(b, a + s * i + pier / 2), foot, GLASS[0] - 0.6, 0, 0.12);
  };
  low(S, 0, 19.3, 2, deep); curtain(S, 0, 19.3);
  const flank = wallTo(f, [84.4, -9.3], [84.4, 0], inM, 9); low(flank, 0, 9.3, 1, LOW - 0.3); curtain(flank, 0, 9.3);
  for (const [x, z] of [[103.77, 0.07], [84.33, 0.07], [103.77, -48.77]]) p.box(0.14, WING - GLASS[0], 0.14, FRAME, x, (WING + GLASS[0]) / 2, z); // posts where two walls of glass meet
  p.box(0.07, MAIN - BRICKS, 0.07, SHEET, 103.73, (MAIN + BRICKS) / 2, -9.27);
  p.box(0.05, MAIN - NORTH, 0.05, SHEET, 49, (MAIN + NORTH) / 2, -9.275);
  // The end towards the side street: the glass wing, one bay of the main house, its blank shaft of brick, and the glass over the back.
  const e = wallTo(f, [103.7, 0], [103.7, -48.7], inM, 10);
  low(e, 0, 9.3, 1, deep); curtain(e, 0, 9.3); bays(e, 9.3, 18.6, 1, deep, BRICKS, { strip: true }); sheet(e, 9.3, 18.6, BRICKS, MAIN, 0.05); e.quad(BRICK, 18.6, 32, deep, MAIN + 0.1);
  for (const [y0, y1] of [AT.first, AT.second, AT.third]) e.pane(24.6, 25.4, y0, y1, { d: 0.06, depth: 0.02, frame: FRAME, lit: 0.1, blinds: 0 });
  const vents = [AT.first[0], AT.first[1]]; e.grid(BRICK, deep, GLASS[0], [[33.5, 38], [40, 46.5]], [[0.05, 2.7], vents], (a, b, y0, y1, c, r) => {
    if (!r) { if (c) e.quad(BRICK, a, b, y0, y1); else { e.quad(BLACK, a, b, y0, y1, -0.3); for (const [q, dir] of [[a, e.A], [b, e.A.map((v) => -v)]]) f.quad(BRICK, e.P(q, y0, -0.3), e.P(q, y0, 0), e.P(q, y1, 0), e.P(q, y1, -0.3), dir); e.ledge(BRICK, a, b, y1, -0.3, 0, [0, -1, 0]); } return; }
    e.sunk(PANEL, BRICK, a, b, y0, y1, 0.08); const n = Math.round((b - a) / 0.3); for (const i of range(n)) e.quad(FRAME, a + ((b - a) * i) / n, a + ((b - a) * i) / n + 0.05, y0, y1, -0.06);
  }, 32, 48.7); curtain(e, 32, 48.7);
  for (const [w, len] of [[S, 19.3], [flank, 9.3], [e, 9.3]]) { // the parapet of the terrace, seen from inside too
    w.box(COPE, 0, len, WING - 0.04, WING + 0.04, -0.06, 0.16); f.quad(SHEET, w.P(0, WING - 0.6, -0.06), w.P(len, WING - 0.6, -0.06), w.P(len, WING + 0.04, -0.06), w.P(0, WING + 0.04, -0.06), w.N.map((v) => -v));
  }
  roofs(p, f);
  // Back and yard.
  const n = wallTo(f, [84.3, -48.7], [103.7, -48.7], inM, 11); plain(n, 0, 19.4, deep, GLASS[0], ROWS.slice(0, 2)); curtain(n, 0, 19.4); wallTo(f, [84.3, -49], [84.3, -48.7], [60, -45], 20).quad(BRICK, 0, 0.3, deep, NEW);
  plain(wallTo(f, [51, -49], [84.3, -49], [60, -45], 12), 0, 33.3, deep, NEW, ROWS); plain(wallTo(f, [51, -39.3], [84.3, -39.3], [60, -45], 13), 0, 33.3, deep, NEW, ROWS);
  plain(wallTo(f, [51, -30], [84.4, -30], [60, -20], 14), 0, 33.4, deep, MAIN, [...ROWS, [16.8, 18.4]]); plain(wallTo(f, [51, -39.3], [51, -30], inN, 15), 0, 9.3, deep, NORTH, ROWS); plain(wallTo(f, [84.4, -39.3], [84.4, -30], inM, 16), 0, 9.3, deep, WING, ROWS);
  wallTo(f, [84.4, -32], [103.7, -32], inM, 17).quad(SHEET, 0, 19.3, WING - 0.1, MAIN); wallTo(f, [84.4, -32], [84.4, -30], inM, 18).quad(SHEET, 0, 2, WING - 0.1, MAIN);
  const step = wallTo(f, [51, -49], [51, -39.3], inN, 19); step.quad(BRICK, 0, 9.7, NEW - 0.1, NORTH);
}

export default [{
  name: 'Sten Sturegatan 14', at: [895, 507], also: [[866, 463], [877, 509], [893, 530], [922, 508], [908, 484]], origin: [832.2, 459], heading: -51.96, sea: SEA, door: [73.5, 3.6],
  solids: [[[STEP[0], 0], [STEP[1], 0], [STEP[1], STEP[2]], [73.6, STEP[2]], [73.6, STEP[2] + 1], [70.8, STEP[2] + 1], [70.8, STEP[2]], [STEP[0], STEP[2]]]], fences: [rect(60.2, 62.8, 0.8, 1.6), rect(75.7, 78.3, 2.8, 3.6)], build,
}];
