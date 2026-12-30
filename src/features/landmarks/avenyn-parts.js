// Pieces shared by the houses of Kungsportsavenyn: crowns over windows, balconies of the post-war houses, thin railings.
import { board, ledge, range, UP, DOWN } from './boards.js';

/** A wall from `a` to `b` as edges() gives it. `n` says only which side is outside: rounded, it would leave windows without their hole. */
export function wallOf(a, b, n) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), q = [(b[1] - a[1]) / len, (a[0] - b[0]) / len], k = q[0] * n[0] + q[1] * n[1] < 0 ? -1 : 1;
  return { a, b, n: q.map((v) => k * v || 0), len };
}

/** The inner side of an edge that stands up round a flat roof, `d` metres out of the wall. */
export const kerb = (f, P, hex, t0, t1, y0, y1, d = 0) => f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), P.n.map((v) => -v));

/** The same board, `d` metres further out and starting `t` metres along. */
export const shift = (P, d, t = 0) => { const a = P(t, 0, d); return board([a[0], a[2]], [P.u[0], P.u[2]], [P.n[0], P.n[2]]); };

/** A crown over a window, `w` wide and `rise` high from height y: round, or pointed with n = 2. A sheet lies on it and shows its edge. */
export function crown(f, P, t, w, y, rise, d, hex, sheet, n = 8) {
  const low = n > 2 ? 0.12 : 0, q = range(n + 1).map((i) => { const u = (2 * i) / n - 1; return [t + (u * w) / 2, y + low + (rise - low) * (n > 2 ? 1 - u * u : 1 - Math.abs(u))]; });
  for (let i = 0; i < n; i++) {
    const [a, b] = [q[i], q[i + 1]], e = d + 0.12;
    f.quad(hex, P(a[0], y, d), P(b[0], y, d), P(...b, d), P(...a, d), P.n); f.quad(sheet, P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1] + 0.03, e), P(a[0], a[1] + 0.03, e), UP);
    f.quad(hex, P(a[0], a[1] - 0.13, e), P(b[0], b[1] - 0.13, e), P(b[0], b[1] + 0.03, e), P(a[0], a[1] + 0.03, e), P.n);
  }
}

/** Balcony round an open line of points [x, z] from wall to wall: a floor at height y seen from `m`, and a closed front, smooth on both sides. */
export function tray(f, line, m, y, hex, high = 1.02) {
  const V = ([x, z], h) => [x, y + h, z];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]]; let out = [b[1] - a[1], 0, a[0] - b[0]]; if (out[0] * (a[0] - m[0]) + out[2] * (a[1] - m[1]) < 0) out = out.map((v) => -v);
    f.quad(hex, V(a, -0.18), V(b, -0.18), V(b, high), V(a, high), out); f.quad(hex, V(a, 0), V(b, 0), V(b, high), V(a, high), out.map((v) => -v));
    f.tri(hex, V(a, 0), V(b, 0), V(m, 0), UP); f.tri(hex, V(a, -0.18), V(b, -0.18), V(m, -0.18), DOWN);
  }
}
/** Balcony on a wall, its middle at `t`, `w` wide and `d` deep, with rounded ends; `rib` = colour of the upright ribs of a sheet front. */
export function balcony(f, P, t, y, w, d, hex, rib = null, r = 0.55) {
  const q = [[-w / 2, 0], [-w / 2, d - r], [-w / 2 + r * 0.29, d - r * 0.29], [-w / 2 + r, d], [w / 2 - r, d], [w / 2 - r * 0.29, d - r * 0.29], [w / 2, d - r], [w / 2, 0]].map(([u, v]) => { const [x, , z] = P(t + u, 0, v); return [x, z]; }), m = P(t, 0, 0.05);
  tray(f, q, [m[0], m[2]], y, hex);
  if (!rib) return;
  range(Math.max(0, Math.round(w / 0.2) - 4)).forEach((i) => ledge(f, P, rib, t - w / 2 + 0.46 + 0.2 * i, t - w / 2 + 0.52 + 0.2 * i, y - 0.1, y + 0.95, d + 0.02, d)); ledge(f, P, rib, t - w / 2 + 0.3, t + w / 2 - 0.3, y + 1, y + 1.07, d + 0.05, d - 0.05);
}
/** Thin railing along a wall's edge, `d` metres out of the wall. */
export function rail(p, P, t0, t1, y, d, hex) {
  const n = Math.max(1, Math.round((t1 - t0) / 1.4));
  for (const h of [0.5, 1]) p.limb(P(t0, y + h, d), P(t1, y + h, d), 0.02, 0.02, hex, 4);
  range(n + 1).forEach((i) => { const t = t0 + ((t1 - t0) * i) / n; p.limb(P(t, y, d), P(t, y + 1, d), 0.02, 0.02, hex, 3); });
}
