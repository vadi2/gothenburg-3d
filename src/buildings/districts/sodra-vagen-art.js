// Pieces of front for the block on Södra Vägen (sodra-vagen.js), drawn with the pens of wall-art.js.
import { MODERN } from '../styles.js';

export const SODRA = {
  /** Brick (or plaster with `smooth`) that juts out over the pavement with sharp corners. `at`: where along the wall it begins, `shape`: its corners from left to right, [metres along the wall, metres before it], `y0` to `y1` metres up;
   * `rows`: [middle, height] of its windows, `faces`: for each side the parts of its width that are glass, [from, to], or null. What stands higher than the eaves runs `deep` metres back over the roof. `lid`: colour of its top, `under`: of its underside. */
  jut({ t, at: put, ux, uy, nx, ny, paint, brick, plaster }, { hex, smooth, under = hex, frame, lid, at, shape, y0, y1, rows, faces, deep = 0 }, { L, eaves, cap }) {
    const N = shape.length - 1, first = shape[0], last = shape[N];
    // One side from corner p to corner q, parts `a` to `b` of its width, `off` metres before it.
    const side = (m, p, q, a, b, lo, hi, off, glass) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), du = (q[0] - p[0]) / l, dv = (q[1] - p[1]) / l, nu = -dv, nv = du;
      const on = (s, y, tu, tv) => put(m + p[0] + du * l * s + nu * off, y, p[1] + dv * l * s + nv * off, ...(glass ? [tu, tv, 3, 3] : [p[0] + l * s, y, L, eaves]));
      t.setNormal(ux * nu + nx * nv, 0, -(uy * nu + ny * nv)); on(a, lo, 0.3, 0.6); on(b, lo, 2.7, 0.6); on(b, hi, 2.7, 2.4); on(a, hi, 0.3, 2.4); t.quad();
    };
    const level = (m, y, up) => { t.setNormal(0, up, 0); for (let i = 1; i < N; i++) { const p = [first, shape[i], shape[i + 1], shape[i + 1]]; for (const [u, v] of up > 0 ? p : p.reverse()) put(m + u, y, v); t.quad(); } };
    for (const m of at) {
      (smooth ? plaster : brick)(hex); for (let i = 0; i < N; i++) side(m, shape[i], shape[i + 1], 0, 1, y0, y1, 0);
      if (deep) {
        const back = [[last[0], -deep], [first[0], -deep]], low = eaves - 0.3;
        side(m, last, back[0], 0, 1, low, y1, 0); side(m, back[0], back[1], 0, 1, low, y1, 0); side(m, back[1], first, 0, 1, low, y1, 0);
        paint(lid); t.setNormal(0, 1, 0); for (const [u, v] of [first, last, ...back]) put(m + u, y1, v); t.quad();
      }
      paint(lid); level(m, y1, 1); paint(under); level(m, y0, -1);
      faces.forEach((f, i) => {
        if (!f) return;
        const p = shape[i], q = shape[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = 0.08 / l, [a, b] = f, half = (a + b) / 2;
        for (const [y, h] of rows) {
          paint(frame); side(m, p, q, a, b, y - h / 2, y + h / 2, 0.03);
          t.setColor(cap.set('#3a4144')); t.setFac(MODERN, 200, 1, 0);
          for (const [c, d] of (b - a) * l > 1.3 ? [[a + e, half - e / 2], [half + e / 2, b - e]] : [[a + e, b - e]]) side(m, p, q, c, d, y - h / 2 + 0.08, y + h / 2 - 0.08, 0.05, 1);
        }
      });
    }
  },
};
