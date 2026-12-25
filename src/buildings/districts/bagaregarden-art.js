// Pieces of front for Bagaregården, drawn with the pens of wall-art.js: gables that stand on the edge of the roof, and bays of two floors.
// Each goes on whichever wall the places it is given lie on.
import { ROOF_TILE } from '../styles.js';

const N = 8; // steps in an arch

// Half outlines of a gable from its foot to its tip: [parts of half the width from the middle, parts of the height].
const SHAPES = {
  pediment: [[1, 0], [0, 1]],
  swung: [[1, 0], [0.9, 0.26], [0.72, 0.52], [0.46, 0.76], [0, 1]], // steep shoulders and a flat tip, as on the gables of about 1915
  arch: [[1, 0], [1, 0.22], [0.62, 0.22], [0.57, 0.52], [0.42, 0.8], [0.22, 0.95], [0, 1]], // half a disc on a low step
};

/** How far along this wall a place [metres east, metres north] lies, or null if it is not on it. */
const along = ([x, y], { ax, ay, ux, uy, L }) => {
  const u = (x - ax) * ux + (y - ay) * uy, off = (x - ax) * uy - (y - ay) * ux;
  return Math.abs(off) < 1.5 && u > 0 && u < L ? u : null;
};

export const BAGAREGARDEN = {
  /** A gable over the wall, its middle at `spot`: `w` wide, `up` high, with a roof that runs `deep` metres back into the one behind it. `windows`: [metres from the
   * middle, foot above the eaves, width, height], `lunettes`: [metres from the middle, foot above the eaves, radius] of half-round windows,
   * `pilasters`: metres from the middle, moved to the nearest strip of wall between two windows. */
  front({ t, at, ux, uy, paint, flat, pane, box, quad }, { spot, w, up, deep, shape, hex, trim, roof, windows = [], lunettes = [], pilasters = [] }, wall) {
    const m = along(spot, wall);
    if (m === null) return;
    const { eaves, floors, cap, L, bays } = wall, half = SHAPES[shape], O = 0.35, pier = L / bays;
    // The outline in the colour of the trim, and the wall a little smaller on top of it: a border along the edge.
    const body = (hw, h, y0, out) => half.slice(1).forEach(([b, v], i) => { const [a, u] = half[i], p = m - a * hw, q = m - b * hw; quad([[p, y0 + u * h], [2 * m - p, y0 + u * h], [2 * m - q, y0 + v * h], [q, y0 + v * h]], out); });
    paint(trim); body(w / 2 + 0.3, up + 0.3, eaves, O); box(m - w / 2 - 0.3, m + w / 2 + 0.3, eaves - 0.35, eaves, O);
    paint(hex); body(w / 2 - 0.25, up - 0.35, eaves + 0.02, O + 0.02);
    for (const p of pilasters) { const u = Math.round((m + p) / pier) * pier; box(u - 0.2, u + 0.2, eaves / floors + 0.3, eaves - 0.35, 0.12); }
    t.setColor(cap.set(roof)); t.setFac(ROOF_TILE, 0, 0, 0);
    for (const e of [-1, 1]) for (let i = 1, up0 = 0; i < half.length; i++) {
      const [a, u] = half[i - 1], [b, v] = half[i], hw = w / 2 + 0.3, h = up + 0.3, dx = (a - b) * hw, dy = (v - u) * h, len = Math.hypot(dx, dy);
      const p = [[m + e * a * hw, eaves + u * h, -deep, 0, up0], [m + e * a * hw, eaves + u * h, O, deep + O, up0], [m + e * b * hw, eaves + v * h, O, deep + O, up0 + len], [m + e * b * hw, eaves + v * h, -deep, 0, up0 + len]];
      t.setNormal((ux * e * dy) / len, dx / len, (-uy * e * dy) / len); for (const q of e < 0 ? p : p.reverse()) at(...q); t.quad();
      up0 += len;
    }
    for (const [u, y, ww, wh] of windows) {
      const a = m + u - ww / 2, b = a + ww, y0 = eaves + y;
      paint('#ece8dc'); flat(a - 0.1, b + 0.1, y0 - 0.1, y0 + wh + 0.1, O + 0.04); pane(a, b, y0, y0 + wh, O + 0.055);
      paint('#ece8dc'); flat(m + u - 0.04, m + u + 0.04, y0, y0 + wh, O + 0.07); flat(a, b, y0 + wh * 0.62, y0 + wh * 0.62 + 0.06, O + 0.07);
    }
    for (const [u, y, r] of lunettes) {
      const disc = (R, out) => {
        for (let i = 0; i < N / 2; i++) {
          const [[c, h0], [d, h1]] = [i, i + 1].map((k) => [Math.cos((k / N) * Math.PI) * R, eaves + y + Math.sin((k / N) * Math.PI) * R]);
          quad([[m + u - c, h0], [m + u + c, h0], [m + u + d, h1], [m + u - d, h1]], out);
        }
      };
      paint('#ece8dc'); disc(r + 0.12, O + 0.04); paint('#3a4144'); disc(r, O + 0.055);
      paint('#ece8dc'); flat(m + u - 0.04, m + u + 0.04, eaves + y, eaves + y + r, O + 0.07);
    }
  },
  /** Bays with slanting sides over all floors but the lowest, one at each of the `spots`, `w` wide at the wall. */
  bays({ t, at, ux, uy, nx, ny, paint, pane, flat }, { spots, w, hex, roof }, wall) {
    const { eaves, floors } = wall, storey = eaves / floors, D = 0.85, foot = storey + 0.35, top = eaves - 0.12;
    for (const spot of spots) {
      const m = along(spot, wall);
      if (m === null) continue;
      const a = m - w / 2, b = m + w / 2, a1 = a + 0.6, b1 = b - 0.6, plan = [[a, 0], [a1, D], [b1, D], [b, 0]], len = Math.hypot(0.6, D);
      for (let i = 0; i < 3; i++) {
        const [u0, o0] = plan[i], [u1, o1] = plan[i + 1], s = i - 1, off = s ? 0.6 / len : 1, side = (s * D) / len;
        const face = (from, to, y0, y1, out) => { t.setNormal(nx * off + ux * side, 0, -(ny * off + uy * side)); for (const [k, y] of [[from, y0], [to, y0], [to, y1], [from, y1]]) at(u0 + (u1 - u0) * k + side * out, y, o0 + (o1 - o0) * k + off * out); t.quad(); };
        paint(hex); face(0, 1, foot, top, 0);
        t.setNormal(0, -1, 0); for (const [u, o] of [[u1, o1], [u0, o0], [m, 0], [m, 0]]) at(u, foot, o); t.quad();
        paint(roof); t.setNormal(0, 1, 0); for (const [u, o] of [[u0, o0], [u1, o1], [m, 0], [m, 0]]) at(u, top, o); t.quad();
        for (let k = 1; k < floors; k++) {
          const y0 = k * storey + 0.95, y1 = y0 + 1.45, e = s ? 0.2 : 0.1;
          paint('#ece8dc'); face(e - 0.05, 1.05 - e, y0 - 0.09, y1 + 0.09, 0.02);
          if (s) { paint('#4c565a'); face(e + 0.03, 0.97 - e, y0, y1, 0.035); } else { pane(a1 + (b1 - a1) * e, b1 - (b1 - a1) * e, y0, y1, D + 0.035); paint('#ece8dc'); flat(m - 0.05, m + 0.05, y0, y1, D + 0.05); }
        }
      }
    }
  },
};
