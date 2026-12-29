// A plant over a whole wall, ivy or creeper: a closed mat that is the wall's green from afar, and small leaves on it for whoever stands before it.
import { hash01 } from '../../core/geo.js';

/**
 * f: the facade of the house; the leaves go into `f.fine`, so its entry has to say `fine: true`.
 * spot(t, y, d): the point `t` m along the wall, `y` up and `d` out of it; n: the way the wall looks.
 * size: [t0, t1, y0, y1]; grows(t, y): whether the plant has got there. greens: four, dark to light, the first two also for the mat; a fifth is that of a leaf here and there.
 */
export function climber(f, spot, n, [t0, t1, y0, y1], grows, greens, seed = 1) {
  const CELL = 0.5, cols = Math.round((t1 - t0) / CELL), rows = Math.round((y1 - y0) / CELL), w = (t1 - t0) / cols, h = (y1 - y0) / rows;
  const rnd = (i, k) => hash01(seed * 917 + i * 31.7 + k * 7.13), lie = (i, j) => rnd(i + j * 131, 1);
  /** A corner of the mat: pushed about and out of the wall, the same for the four cells that meet in it. */
  const corner = (i, j) => spot(t0 + (i + (lie(i, j) - 0.5) * 0.6) * w, y0 + (j + (lie(i + 57, j) - 0.5) * 0.6) * h, 0.13 + 0.12 * lie(i, j + 71));
  const LEAVES = 11;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (!grows(t0 + (i + 0.5) * w, y0 + (j + 0.5) * h)) continue;
    const id = i + j * 131, thick = Math.sin(i * 0.55 + j * 0.23 + seed) + Math.sin(j * 0.61 - i * 0.31); // broad lighter and darker parts
    f.quad(greens[thick > 0.9 ? 1 : 0], corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1), n);
    for (let k = 0; k < LEAVES; k++) {
      const r = (q) => rnd(id * 13 + k, q + 2), t = t0 + (i - 0.3 + r(0) * 1.6) * w, y = y0 + (j - 0.3 + r(1) * 1.6) * h, s = 0.075 + 0.06 * r(2), d = 0.22 + 0.1 * r(3), a = (r(4) - 0.5) * 1.8, c = Math.cos(a) * s, v = Math.sin(a) * s;
      // Three points and a stalk's end, hanging: the tip lowest and farthest out.
      f.fine.quad(greens[greens[4] && r(8) < 0.03 ? 4 : Math.floor(r(5) * 2.4 + (thick > 0.4 ? 1.2 : 0.4))], spot(t + v, y - s * 1.35, d + 0.07), spot(t + c, y + v, d + 0.03 * r(6)), spot(t - v * 0.5, y + s * 0.8, d - 0.02), spot(t - c, y - v, d + 0.03 * r(7)), n);
    }
  }
}
