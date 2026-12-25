// Bäckebron, 1924 to 1929, on the corner of Linnégatan and Linnéplatsen: six floors of yellow brick under a red sheet roof.
// Plan and heights follow the open base map (metres over the sea, less 2), chimneys and dormers the city's aerial photo of 2025. The order of windows,
// balconies, bays, piers and mouldings is read off photographs (docs/reference/linneplatsen-and-slottsskogen.md).
// Guesses: the ground floor of the front, half behind trees, the door under the narrow stair windows, and how the windows of the yard's plastered side stand.
// The yard's walls follow the base map; the game's own outline, which stops the bike, differs from them by up to 1.1 m there.
import { paint } from '../../core/landmark-kit.js';
import { front, spread } from './haga-corners.js';
import { bay, edge, ledge, off, plate, rail } from './linne-row.js';
import { corbels, steppedBase } from './masonry.js';
import { onto } from './corner-turrets.js';
import { door } from './linne-east.js';
import { arch, field } from './two-bricks.js';
import { at } from './facade.js';

const BRICK = paint('#c4ad82', 'brick'), SHADE = paint('#ad976e', 'brick'), DARK = paint('#57463b', 'step'), FOOT = paint('#8d867c', 'granite'), SHEET = paint('#a2504b', 'copper');
const PLASTER = paint('#cbbd9b', 'ochre'), SASH = paint('#43352d', 0), PIPE = paint('#5d3a36', 0), MEDAL = paint('#7f9f8d', 0);

const O = [-906, 1756], L = (x, z) => [x - O[0], z - O[1]];
// Corners: west neighbour, the two of the front to the square, north neighbour; then the yard, from north to west.
const W = L(-924.6, 1768.4), A = L(-913.1, 1773.1), B = L(-896.1, 1770.6), N = L(-887, 1742.2), Y0 = L(-902.8, 1738.6), Y1 = L(-907.2, 1757.6), Y2 = L(-911.4, 1758.4), Y3 = L(-920.2, 1755.1);
const EAVE = 33.5, RIDGE = 38.2, DEEP = 7.4;
const SILLS = [15.4, 18.5, 21.6, 24.7, 27.8, 30.95], PANE = { frame: SASH, bar: SASH, fw: 0.09, out: 0.02, depth: 0.16, bars: [1, 2], lit: 0.4 };

export default [
  { name: 'Bäckebron, Linnéplatsen', at: [-906, 1765], origin: O, heading: 0, sea: 2, door: [-12.8, 16.2], fine: true, build },
];

/** Where the lines `d` metres behind two walls meet. */
export function meet(e, g, d) {
  const c = e.n[0] * g.n[1] - e.n[1] * g.n[0], u = e.a[0] * e.n[0] + e.a[1] * e.n[1] - d, v = g.a[0] * g.n[0] + g.a[1] * g.n[1] - d;
  return [(u * g.n[1] - v * e.n[1]) / c, (v * e.n[0] - u * g.n[0]) / c];
}
/** Dormer with a level roof that runs back into a slope of `rise` metres a metre, its window `back` metres in from the wall. */
export function pent(f, e, t, { eave, rise, sheet, pane, back = 1.5, w = 1.1, h = 1.5, round = false }) {
  const y0 = eave + back * rise, top = y0 + h, P = onto(...at(e, t, -back), e.n), end = back - (top - eave) / rise, r = w / 2 + 0.12, S = [e.n[1], 0, -e.n[0]];
  const y1 = top + (round ? 0.22 : 0.08);
  for (const s of [-1, 1]) {
    f.tri(sheet, P(s * r, y0, 0), P(s * r, top, 0), P(s * r, top, end), S.map((v) => v * s));
    f.quad(sheet, P(s * r * 1.12, top - 0.06, 0.14), P(0, y1, 0.14), P(0, y1, end - 0.1), P(s * r * 1.12, top - 0.06, end), [S[0] * s * 0.2, 1, S[2] * s * 0.2]);
  }
  f.quad(sheet, P(-r, y0, 0), P(r, y0, 0), P(r, top, 0), P(-r, top, 0), [e.n[0], 0, e.n[1]]);
  f.tri(sheet, P(-r * 1.12, top - 0.06, 0.13), P(r * 1.12, top - 0.06, 0.13), P(0, y1, 0.13), [e.n[0], 0, e.n[1]]);
  f.window(...at(e, t, -back), ...e.n, y0 + 0.28, w - 0.24, h - 0.45, { ...pane, arch: round, fw: 0.06, out: 0.05, depth: 0.08 });
}

function build(p, f, drop) {
  const WEST = edge(W, A), SQUARE = edge(A, B), LINNE = edge(B, N), PARTY = [edge(N, Y0), edge(Y3, W)], YARD = [edge(Y0, Y1), edge(Y1, Y2), edge(Y2, Y3)], STREET = [WEST, SQUARE, LINNE];
  for (const e of STREET) field(f, e, BRICK, 0, e.len, -drop, EAVE);
  for (const e of YARD) field(f, e, PLASTER, 0, e.len, -drop, EAVE);
  // The stone foot, open at the two doors.
  const part = (e, a, b) => edge(at(e, a), at(e, b));
  steppedBase(p, f, [part(WEST, 0, 5.3), part(WEST, 7.3, WEST.len), SQUARE, part(LINNE, 0, 17.2), part(LINNE, 19.4, LINNE.len)], drop, FOOT, { out: 0.07, above: 0.5, step: 0.3, least: 0 });
  // Two thin mouldings, over the ground floor and under the top one, and the edge of the roof.
  for (const e of STREET) { for (const y of [17.55, 30.2]) { ledge(f, e, y, y + 0.16, 0.1, DARK); } ledge(f, e, EAVE - 0.5, EAVE - 0.3, 0.08, SHADE); ledge(f, e, EAVE - 0.3, EAVE - 0.1, 0.2, BRICK); }

  // The roof: a slope to the street, one to the yard, hipped round both corners of the front.
  const RN = off(N, LINNE.n, -DEEP), R1 = meet(SQUARE, LINNE, DEEP), R2 = meet(WEST, SQUARE, DEEP), RW = off(W, WEST.n, -DEEP), V = ([x, z], y) => [x, y, z], OVER = 0.35;
  const oA = meet(WEST, SQUARE, -OVER), oB = meet(SQUARE, LINNE, -OVER), oW = off(W, WEST.n, OVER), oN = off(N, LINNE.n, OVER);
  for (const [e, a, b, c, d] of [[WEST, oW, oA, R2, RW], [SQUARE, oA, oB, R1, R2], [LINNE, oB, oN, RN, R1]]) { f.quad(SHEET, V(a, EAVE), V(b, EAVE), V(c, RIDGE), V(d, RIDGE), [e.n[0], 1.5, e.n[1]]); f.quad(SHEET, V(a, EAVE - 0.12), V(b, EAVE - 0.12), V(b, EAVE), V(a, EAVE), [e.n[0], 0, e.n[1]]); f.quad(SHADE, V(a, EAVE - 0.1), V(b, EAVE - 0.1), V(e.b, EAVE - 0.1), V(e.a, EAVE - 0.1), [0, -1, 0]); }
  for (const [e, a, b, c, d] of [[YARD[0], Y0, Y1, R1, RN], [YARD[1], Y1, Y2, R2, R1], [YARD[2], Y2, Y3, RW, R2]]) f.quad(SHEET, V(a, EAVE), V(b, EAVE), V(c, RIDGE), V(d, RIDGE), [e.n[0], 1.5, e.n[1]]);
  for (const [e, r] of [[PARTY[0], RN], [PARTY[1], RW]]) { field(f, e, BRICK, 0, e.len, -drop, EAVE); f.tri(BRICK, V(e.a, EAVE), V(e.b, EAVE), V(r, RIDGE), [e.n[0], 0, e.n[1]]); }

  square(p, f, SQUARE);
  { // the short front to Rosengatan: a stair with small windows over the door, a column of balconies beside it
    const F = front(f, WEST);
    SILLS.forEach((y, k) => { F.window(2.2, y, 1.4, 1.55, PANE); if (k) F.window(6.3, y + 0.35, 0.85, 1.1, PANE); if (k > 1) { F.window(9.9, y - 0.75, 1.05, 2.3, { ...PANE, bars: [1, 2] }); rail(f, WEST, 9.9, y - 0.8, 0.95, 0.85); } else F.window(9.9, y, 1.2, 1.55, PANE); });
    door(p, F, 6.3, 1.5, 17.1, { frame: DARK });
  }
  { // Linnégatan: a column of small balconies beside the corner, and two shallow bays that carry the balconies of the top floor
    const F = front(f, LINNE), BAYS = [[11.9, 16.7, 14.7], [21, 25.6, 23.7]], col = (t, k, tall) => F.window(t, tall ? SILLS[k] - 0.75 : SILLS[k], 1.2, tall ? 2.3 : 1.55, { ...PANE, bars: [1, tall ? 2 : 1] });
    for (let k = 1; k < 6; k++) { for (const t of [5.7, 9.2, 18.3, 27.7]) col(t, k); col(2.3, k, k !== 2); if (k !== 2) rail(f, LINNE, 2.3, SILLS[k] - 0.8, 0.85, k > 2 ? 0.75 : 0.2); }
    F.block(2.3, 1.5, 23.6, 23.75, 0.06, DARK);
    for (const [t0, t1, t] of BAYS) {
      const q = bay(f, LINNE, t0, t1, 0.75), G = front(f, q.face), H = front(f, q.left), top = SILLS[5] - 0.85;
      f.walls(q.ring, 17.4, top, BRICK); f.band(q.ring, 17.4, 17.71, 0.1, DARK); p.prism(q.ring, 17.38, 17.42, DARK, DARK);
      for (let k = 1; k < 5; k++) { G.window(t - t0 + 0.2, SILLS[k], 1.3, 1.55, PANE); H.window(0.38, SILLS[k], 0.42, 1.55, { ...PANE, bars: [0, 1] }); }
      rail(f, LINNE, (t0 + t1) / 2, SILLS[5] - 0.75, (t1 - t0) / 2 + 0.15, 1.05); col(t - 1, 5, true);
    }
    // Shops: tall panes down to the pavement, the door of the stairs in varnished wood.
    for (const t of [2.3, 5.9, 9.4, 14, 23.4, 27.4]) { const y = p.ground(...at(LINNE, t, 0.6)) + 0.95; F.window(t, y, 1.9, 16.3 - y, { ...PANE, bars: [1, 1], lit: 0.8 }); }
    door(p, F, 18.3, 1.7, 15.4, { frame: DARK });
    f.drain(LINNE, LINNE.len - 0.25, p.ground(...at(LINNE, LINNE.len - 0.25, 0.2)), EAVE - 0.3, { out: 0.08, hex: PIPE });
  }
  for (const [e, n] of [[YARD[0], 6], [YARD[2], 3]]) for (const t of spread(0, e.len, n)) for (const y of SILLS) f.window(...at(e, t), ...e.n, y, 1.1, 1.5, PANE);

  const rise = (RIDGE - EAVE) / (DEEP + OVER), D = { eave: EAVE + OVER * rise, rise, sheet: SHEET, pane: PANE };
  for (const t of [4.4, 8.4, 12.6, 17, 21.3, 25.6]) pent(f, LINNE, t, D);
  for (const t of [2.2, 5.9, 9.6]) pent(f, WEST, t, { ...D, round: true });
  // Chimneys cased in red sheet along the ridge.
  const on = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  for (const [[x, z], w, d, h] of [[on(R1, RN, 0.04), 1.3, 1.9, 1.9], [on(R1, RN, 0.3), 1.3, 2.1, 1.6], [on(R1, RN, 0.66), 1.3, 2.1, 1.7], [on(R1, RN, 0.91), 0.9, 2.6, 1.6], [on(R2, RW, 0.25), 2.2, 1.2, 1.5], [on(R2, RW, 0.6), 1, 1.1, 1.5]]) f.chimney(x, z, RIDGE - 1.2, RIDGE + h, w, d, SHEET);
}

/** The front to the square: four flat piers with three columns of windows between them, a plain column at either side, and a raised wall on top. */
function square(p, f, e) {
  const F = front(f, e), M = e.len / 2, AXES = [M - 3.1, M, M + 3.1], PIERS = [-4.65, -1.55, 1.55, 4.65].map((u) => M + u), [x, z] = at(e, M), P = onto(x, z, e.n), N3 = [e.n[0], 0, e.n[1]];
  SILLS.forEach((y, k) => {
    for (const t of [1.6, e.len - 1.6]) F.window(t, y, 1.4, 1.55, PANE);
    AXES.forEach((t, i) => {
      if (k === 2 && i === 1) { F.window(t, y - 0.75, 1.2, 2.3, { ...PANE, bars: [1, 2] }); rail(f, e, t, y - 0.8, 0.85, 0.8); F.block(t, 1.8, y + 2.05, y + 2.2, 0.28, SHADE); for (let j = -3; j < 4; j++) F.block(t + j * 0.24, 0.12, y + 1.88, y + 2.05, 0.2, SHADE); } else F.window(t, y, 1.4, 1.55, PANE);
      if (k > 1 && k < 5) F.block(t, 1.4, y - 0.95, y - 0.83, 0.05, SHADE); // a thin course between the floors
    });
  });
  const lo = 17.71, hi = 29.95;
  for (const t of PIERS) {
    F.block(t, 1.15, lo, hi, 0.2, BRICK); F.block(t, 0.75, lo + 0.5, hi - 0.45, 0.32, BRICK); F.block(t, 1.35, lo, lo + 0.3, 0.3, BRICK); F.block(t, 1.3, hi - 0.2, hi, 0.34, SHADE);
    const foot = Math.ceil((p.ground(...at(e, t, 0.3)) + 0.5) / 0.3) * 0.3; F.block(t, 1.15, foot, 17.55, 0.2, BRICK); F.block(t, 1.27, foot - 2.5, foot, 0.27, FOOT);
    arch(f, e, t, 31.75, 0.72, 0.36, 0.16, SHADE, 0.05); F.block(t - 0.44, 0.16, 30.95, 31.75, 0.05, SHADE); F.block(t + 0.44, 0.16, 30.95, 31.75, 0.05, SHADE);
  }
  f.drain(e, M + 5.62, p.ground(...at(e, M + 5.62, 0.2)), EAVE - 0.5, { out: 0.06, hex: PIPE });
  F.block(M, 11.1, 17.55, 17.71, 0.42, DARK); F.block(M, 11.1, 29.95, 30.2, 0.4, BRICK); F.block(M, 11.3, 30.2, 30.4, 0.5, DARK);
  // The raised wall, in two steps, with a round green medallion over each pier.
  for (const [half, y0, y1] of [[5.6, EAVE - 0.3, EAVE + 1], [4.9, EAVE + 1, EAVE + 1.75]]) {
    const back = -0.9;
    for (const [d, s] of [[0.28, 1], [back, -1]]) f.quad(BRICK, P(-half, y0, d), P(half, y0, d), P(half, y1, d), P(-half, y1, d), N3.map((v) => v * s));
    for (const s of [-1, 1]) f.quad(BRICK, P(s * half, y0, 0.28), P(s * half, y1, 0.28), P(s * half, y1, back), P(s * half, y0, back), [e.n[1] * s, 0, -e.n[0] * s]);
    f.quad(SHEET, P(-half, y1 + 0.02, 0.28), P(half, y1 + 0.02, 0.28), P(half, y1 + 0.02, back), P(-half, y1 + 0.02, back), [0, 1, 0]);
    F.block(M, 2 * half + 0.16, y1 - 0.14, y1 + 0.03, 0.42, SHADE);
  }
  for (const t of PIERS) plate(f, P, N3, t - M, EAVE + 0.42, 0.3, 0.3, 0.32, MEDAL);
  corbels(f, { ...e, a: at(e, M - 5.6), b: at(e, M + 5.6), len: 11.2 }, EAVE - 0.3, SHADE, { pitch: 0.4, w: 0.16, h: 0.2, d: 0.2 });
}
