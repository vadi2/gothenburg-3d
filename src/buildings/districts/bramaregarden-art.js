// Brämaregatan 1 at Kvilletorget, 1898 and 1915, new boards and roof in 2010, drawn with the pens of wall-art.js: docs/reference/vaderkvarnsgatan-kvilleskolan.md.
import { ROOF_TILE } from '../styles.js';
import { joinery, offset } from './anas-art.js';
import { tools } from './wall-art.js';

const BOARDS = '#7e8288', JOINT = '#61656b', WHITE = '#e6e6e2', SLATE = '#676254', SHEET = '#565d63', BRICK = '#a08762', SIGN = '#1d1c1d', AWNING = '#a8322b';
const G = 3.4, STOREY = 3.3; // m: the brick ground floor, and each floor of boards over it
const WIDTH = 0.98, HEIGHT = 1.72, SILL = 0.8; // m: a window
const RISE = 2.1, IN = 1.2; // the steep part of the roof, `skirt` in the look

/** A window of two lights under a bar, or a glazed door from the floor up, in a white frame with a small moulding on top. */
function opening({ paint, flat, pane, box }, m, y0, y1, w = WIDTH) {
  const a = m - w / 2, b = m + w / 2, bar = y1 - 0.55;
  paint(WHITE); flat(a - 0.13, b + 0.13, y0 - 0.1, y1 + 0.13, 0.06); box(a - 0.19, b + 0.19, y1 + 0.13, y1 + 0.2, 0.15); box(a - 0.17, b + 0.17, y0 - 0.16, y0 - 0.09, 0.13);
  pane(a + 0.05, b - 0.05, y0 + 0.05, y1 - 0.05, 0.075);
  paint(WHITE); flat(m - 0.035, m + 0.035, y0, y1, 0.085); flat(a, b, bar, bar + 0.06, 0.085);
}

/** Level boards from `y0` up, their joints in shade. */
function boards({ paint, flat }, L, y0, y1, out) {
  paint(BOARDS); flat(0, L, y0, y1, out);
  paint(JOINT); for (let y = y0 + 0.2; y < y1 - 0.1; y += 0.2) flat(0, L, y, y + 0.02, out + 0.004);
}

export const KVILLETORGET = {
  /**
   * A street front: windows at `at` on both upper floors, metres from the corner by the square, where the wall ends if `end`; `doors`: glazed ones up there. `pipes`: downpipes.
   * `shops`: [middle, width, 1 for a door] in the ground floor; `sign`: [from, to] of the black board over them, and `awning` the same. `dormers`: [middle, how high they stand on the roof, how far out where that is not the steep part of `skirt`].
   */
  kvilleFront(pens, { at, end, doors = [], pipes = [], shops, sign, awning, dormers = [] }, w) {
    const { paint, brick, flat, box, pane, ux, uy, nx, ny } = pens, { L, eaves, foot } = w, { metal, sheet } = joinery(pens, w), S = (s) => (end ? L - s : s);
    const span = ([a, b]) => (end ? [L - b, L - a] : [a, b]), P = (u, d) => [w.ax + ux * u + nx * d, w.ay + uy * u + ny * d];
    boards(pens, L, G, eaves, 0.03);
    paint(WHITE); for (const u of [0, L - 0.14]) flat(u, u + 0.14, G, eaves, 0.05);
    for (const k of [0, 1]) {
      const y = G + k * STOREY;
      for (const s of at) opening(pens, S(s), y + SILL, y + SILL + HEIGHT);
      for (const s of doors) opening(pens, S(s), y + 0.25, y + SILL + HEIGHT);
    }
    paint(SHEET); for (const s of pipes) box(S(s) - 0.05, S(s) + 0.05, foot, eaves, 0.14);
    brick(BRICK); flat(0, L, foot, G - 0.12, 0.03);
    paint(SHEET); box(0, L, G - 0.12, G + 0.04, 0.12);
    for (const [s, wide, door] of shops) {
      const m = S(s), a = m - wide / 2, b = m + wide / 2, y0 = door ? 0.1 : 0.5;
      paint(door ? WHITE : SHEET); flat(a - 0.08, b + 0.08, y0 - 0.06, 2.68, 0.045);
      pane(a, b, door ? 0.7 : y0, 2.62, 0.055);
      paint(door ? WHITE : SHEET); if (wide > 1.5) flat(m - 0.03, m + 0.03, y0, 2.62, 0.065); flat(a, b, 2.05, 2.11, 0.065);
    }
    if (sign) { const [a, b] = span(sign); paint(SIGN); box(a, b, 2.72, 3.2, 0.13); }
    if (awning) {
      const [a, b] = span(awning), out = [P(a, 0.14), P(b, 0.14), P(b, 1.15), P(a, 1.15)], y = [2.76, 2.76, 2.42, 2.42];
      paint(AWNING); for (const up of [1, -1]) sheet(out.map((p, i) => [p, y[i]]), [0, 0, up]);
      for (const see of [1, -1]) sheet([[out[3], 2.2], [out[2], 2.2], [out[2], 2.42], [out[3], 2.42]], [nx * see, ny * see, 0]);
    }
    // Dormers under small gables, a grey front round a white window.
    for (const [s, up = 0.35, D = -IN * (up / RISE)] of dormers) {
      const m = S(s), W = 0.68, back = D - 1.5, y0 = eaves + up, y1 = y0 + 1.4, tip = y1 + 0.42, e = W + 0.16, F = D + 0.16;
      paint(SHEET); box(m - W, m + W, y0 - 0.1, y1, D, back);
      pens.quad([[m - W, y1], [m + W, y1], [m, tip], [m, tip]], D);
      paint(WHITE); flat(m - 0.52, m + 0.52, y0 + 0.08, y1 - 0.06, D + 0.02); pane(m - 0.45, m + 0.45, y0 + 0.15, y1 - 0.13, D + 0.035);
      paint(WHITE); flat(m - 0.03, m + 0.03, y0 + 0.1, y1 - 0.1, D + 0.045); flat(m - 0.45, m + 0.45, y1 - 0.5, y1 - 0.45, D + 0.045);
      for (const q of [-1, 1]) {
        const low = y1 - 0.1, slope = [[P(m + q * e, F), low], [P(m, F), tip + 0.05], [P(m, back), tip + 0.05], [P(m + q * e, back), low]];
        metal(SHEET); sheet(slope, [ux * q, uy * q, 1]); sheet(slope, [-ux * q, -uy * q, -1]);
      }
    }
  },

  /** The bay on Kvillegatan, three-cornered, `from` and `to` metres from the corner by the square and `out` deep, over the ground floor; a window in the side towards the square, a round one over it, and a spire. */
  kvilleBay(pens, { from, to, out }, w) {
    const { ux, uy, nx, ny, paint } = pens, { eaves } = w, { metal, sheet } = joinery(pens, w), P = (s, d) => [w.ax + ux * s + nx * d, w.ay + uy * s + ny * d], m = (from + to) / 2;
    const plan = [P(from, 0), P(m, out), P(to, 0)], top = eaves + 0.15;
    for (const i of [0, 1]) {
      const [a, b] = [plan[i], plan[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), face = tools(pens.t, { ...w, ax: a[0], ay: a[1], ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, L });
      boards(face, L, G, top, 0);
      face.paint(WHITE); for (const u of i ? [0] : [L - 0.12]) face.flat(u, u + 0.12, G, top, 0.02);
      if (i) continue;
      for (const k of [0, 1]) opening(face, L / 2, G + k * STOREY + SILL, G + k * STOREY + SILL + HEIGHT - 0.1, 0.8);
      const disc = (r, d) => { for (let j = 0; j < 6; j++) { const [p, q] = [j, j + 1].map((n) => (n / 6) * Math.PI), y = eaves - 0.28; face.quad([[L / 2 - Math.cos(p) * r, y - Math.sin(p) * r], [L / 2 - Math.cos(q) * r, y - Math.sin(q) * r], [L / 2 - Math.cos(q) * r, y + Math.sin(q) * r], [L / 2 - Math.cos(p) * r, y + Math.sin(p) * r]], d); } };
      face.paint(WHITE); disc(0.25, 0.03); face.paint('#3a4144'); disc(0.16, 0.04);
    }
    paint(SHEET); sheet([[plan[0], G], [plan[1], G], [plan[2], G], [plan[2], G]], [0, 0, -1]);
    // The spire: a skirt that swings up into a needle, one of its corners over that of the bay.
    const c = P(m, out - 1.35), ring = (r) => [[0, r], [r, 0], [0, -r], [-r, 0]].map(([s, d]) => [c[0] + ux * s + nx * d, c[1] + uy * s + ny * d]);
    const STEPS = [[1.6, -0.05], [1.6, 0.1], [0.8, 0.85], [0.5, 1.7], [0.03, 4.3], [0.03, 4.75]];
    metal(SHEET); sheet(ring(1.6).map((p) => [p, top - 0.05]), [0, 0, -1]);
    for (let k = 0; k + 1 < STEPS.length; k++) {
      const [[r, y], [q, z]] = [STEPS[k], STEPS[k + 1]], low = ring(r), high = ring(q);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; sheet([[low[i], top + y], [low[j], top + y], [high[j], top + z], [high[i], top + z]], [low[i][0] + low[j][0] - 2 * c[0], low[i][1] + low[j][1] - 2 * c[1], 0.1]); }
    }
  },

  /** The higher roof of slate over the end by the square: `ring`, [east, north], is the wall `back` metres round each corner; its edges in sheet. */
  kvilleCap(pens, { ring, rise, front, side, ridge }, w) {
    const { eaves, L } = w, { ux, uy, nx, ny, t } = pens, { metal, sheet } = joinery(pens, w), low = offset(ring, 0.42);
    const P = (s, d) => [w.ax + ux * s - nx * d, w.ay + uy * s - ny * d], y = eaves + 0.06, top = eaves + rise;
    const high = [P(side, front + ridge), P(side, front), P(L - side, front), P(L - side, front + ridge)];
    const slate = (hex) => { metal(hex); t.setFac(ROOF_TILE, 7, 0, 0); };
    const faces = [[0, 1], [1, 2], [2, 3], [3, 0]], c = P(L / 2, front + ridge / 2);
    for (const [i, j] of faces) { slate(SLATE); sheet([[low[i], y], [low[j], y], [high[j], top], [high[i], top]], [low[i][0] + low[j][0] - 2 * c[0], low[i][1] + low[j][1] - 2 * c[1], 1]); }
    metal(SHEET); sheet(high.map((p) => [p, top + 0.01]), [0, 0, 1]);
    // A strip of sheet up each edge, on both faces beside it.
    const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    for (const [i, j] of faces.slice(0, 3)) for (const [p, q] of [[i, j], [j, i]]) {
      const n = [low[i][0] + low[j][0] - 2 * c[0], low[i][1] + low[j][1] - 2 * c[1]], l = Math.hypot(...n), lift = ([x, z]) => [x + (n[0] / l) * 0.03, z + (n[1] / l) * 0.03];
      const wide = (a, b) => Math.min(1, 0.22 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));
      sheet([[lift(low[p]), y + 0.03], [lift(lerp(low[p], low[q], wide(low[p], low[q]))), y + 0.03], [lift(lerp(high[p], high[q], wide(high[p], high[q]))), top + 0.03], [lift(high[p]), top + 0.03]], [...n, 1]);
    }
  },
};
