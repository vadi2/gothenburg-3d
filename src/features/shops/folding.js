// Small folding tables and chairs outside cafés, mostly in old houses: collected over the years, the paint drawn for each piece by itself.
import { hash01 } from '../../core/geo.js';

const PAINTS = ['#3f6b5c', '#8c2f2b', '#d9d4c6', '#2f5277', '#c79a3a', '#a9855a', '#3a3d3f', '#7f9a86', '#b86a3c'];

/** The paint of one piece; `k` tells the pieces of a shop apart. */
export const foldingPaint = (s, k) => PAINTS[Math.floor(hash01('fp' + s.seed + k) * PAINTS.length)];

/** A leg that leans, from (a0, y0) to (a1, y1), `half` thick both ways, at b on the other axis. `flip`: a runs out from the wall instead of along it. */
function leg(t, { u, y, d }, flip, a0, y0, a1, y1, b, half, color) {
  const at = (a, h, c) => (flip ? [u + c, y + h, d + a] : [u + a, y + h, d + c]);
  const ring = [[-half, -half], [half, -half], [half, half], [-half, half]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % 4]];
    const face = [at(a0 + p[0], y0, b + p[1]), at(a1 + p[0], y1, b + p[1]), at(a1 + q[0], y1, b + q[1]), at(a0 + q[0], y0, b + q[1])];
    t.quad(flip ? face.reverse() : face, color);
  }
}

/** A square table of slats on crossed legs, its top as high as that of the others. */
export function foldingTable(t, p, color, { WOOD }) {
  const { u, y, d } = p;
  t.k = WOOD;
  for (let i = 0; i < 6; i++) t.box(u - 0.31, u + 0.31, y + 0.708, y + 0.73, d - 0.31 + i * 0.105, d - 0.215 + i * 0.105, color, true);
  for (const b of [-0.24, 0.24]) {
    t.box(u - 0.29, u + 0.29, y + 0.68, y + 0.708, d + b - 0.012, d + b + 0.012, color, true);
    for (const e of [-1, 1]) leg(t, p, false, e * 0.25, 0, -e * 0.25, 0.69, b * (e > 0 ? 1 : 0.88), 0.012, color);
  }
  t.k = 0;
}

/** A chair of slats with crossed legs. side: where its back is, away from the table; out: it stands on the street side, not beside the table. */
export function foldingChair(t, p, side, color, { WOOD }, out = false) {
  const { u, y, d } = p, w = 0.2;
  const slat = (a0, a1, y0, y1) => (out ? t.box(u - w, u + w, y + y0, y + y1, d + a0, d + a1, color, true) : t.box(u + a0, u + a1, y + y0, y + y1, d - w, d + w, color, true));
  t.k = WOOD;
  for (let i = 0; i < 4; i++) slat(-0.19 + i * 0.097, -0.11 + i * 0.097, 0.44, 0.458);
  for (const b of [-w + 0.012, w - 0.012]) {
    leg(t, p, out, -side * 0.2, 0, side * 0.12, 0.44, b * 0.9, 0.011, color); // to the back of the seat
    leg(t, p, out, side * 0.21, 0, -side * 0.15, 0.44, b, 0.011, color); // to its front
    leg(t, p, out, side * 0.17, 0.42, side * 0.23, 0.84, b, 0.011, color); // the back
  }
  for (const [h, a] of [[0.6, 0.195], [0.75, 0.215]]) slat(side * a - 0.009, side * a + 0.009, h, h + 0.075);
  t.k = 0;
}
