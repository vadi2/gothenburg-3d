// Shopping halls: bare walls with a front of glass under a canopy, coloured portals at the entrances and a thin row of windows above.
// A look asks for it with `shop`: { to: the ways its shops face, as [east, north] pairs; h: height of the glass; canopy, portal: colours;
// every: metres from one entrance to the next; row: { y, h, w, step }, small windows on every wall; min: the narrowest wall with
// a shop in it, 14 m if left out; `portal: null` leaves the portals out }. Goes with `blind` walls.
import { MODERN, PLAIN, F_RAISED } from '../styles.js';
import { hash01 } from '../../core/geo.js';

/** Where the glass, `from` to `to`, and the middles of the portals are on a wall `L` metres long that faces (nx, nz) in the game, or null if it has no shops. The same from either end. */
export function shopWall(d, L, nx, nz) {
  if (L < (d.min ?? 14) || !d.to.some(([e, n]) => nx * e - nz * n > 0.6)) return null;
  const from = 1.6, to = L - 1.6, n = d.portal === null ? 0 : Math.max(1, Math.round((to - from) / (d.every ?? 34))), cell = (to - from) / n;
  return { from, to, wide: Math.min(6, cell * 0.4), portals: Array.from({ length: n }, (_, i) => from + (i + 0.5) * cell) };
}
/** Metres from the floor to the canopy, on a house with its eaves at `eaves`. */
export const canopyOver = (d, eaves) => Math.min(d.h ?? 3, eaves - 0.9);

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres, `base` its foot, `eaves` its height, `cap` a colour to work with,
 * `ground` the height of the ground at a part of its length. */
export function dressShop(t, d, { ax, ay, ux, uy, L, base, eaves, seed, col, cap, ground }) {
  const nx = uy, nz = ux, own = col.clone(), high = canopyOver(d, eaves);
  const at = (u, y, out, h, foot = 0) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, u, y - foot, L, h - foot);
  const flat = (u0, u1, y0, y1, out, h = y1) => { t.setNormal(nx, 0, nz); at(u0, y0, out, h); at(u1, y0, out, h); at(u1, y1, out, h); at(u0, y1, out, h); t.quad(); };
  const paint = (hex) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  const glass = (hex) => { t.setColor(cap.set(hex)); t.setFac(MODERN, 254, 1, 0); };
  /** Front, sides, top and underside of a box on the wall. */
  const box = (u0, u1, y0, y1, out) => {
    flat(u0, u1, y0, y1, out);
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const [p, q] = s > 0 ? [out, 0] : [0, out];
      t.setNormal(ux * s, 0, -uy * s); at(u, y0, p, y1); at(u, y0, q, y1); at(u, y1, q, y1); at(u, y1, p, y1); t.quad();
    }
    t.setNormal(0, 1, 0); at(u0, y1, out, y1); at(u1, y1, out, y1); at(u1, y1, 0, y1); at(u0, y1, 0, y1); t.quad();
    t.setNormal(0, -1, 0); at(u0, y0, 0, y1); at(u1, y0, 0, y1); at(u1, y0, out, y1); at(u0, y0, out, y1); t.quad();
  };
  t.setDepth(0);
  if (d.row && L > 6) {
    const { y, h, w, step } = d.row, n = Math.floor((L - 1.6) / step), from = (L - n * step) / 2 + (step - w) / 2;
    paint('#39444b');
    for (let i = 0; i < n; i++) flat(from + i * step, from + i * step + w, y, y + h, 0.03);
  }
  const front = shopWall(d, L, nx, nz);
  if (front) {
    const { from: u0, to: u1, wide } = front;
    const portals = [d.portal].flat(), first = Math.floor(hash01(ax * 0.37 + ay * 0.11) * portals.length);
    const foot = (u) => Math.min(0, ground(u / L)) + 0.03; // the wall's foot is level with the highest ground, so the glass goes on down
    glass(d.frame ?? '#8d9496');
    for (let i = 0, k = Math.ceil((u1 - u0) / 12); i < k; i++) {
      const a = u0 + ((u1 - u0) * i) / k, b = u0 + ((u1 - u0) * (i + 1)) / k;
      const f = Math.min(foot(a), foot(b));
      t.setNormal(nx, 0, nz); at(a, f, 0.05, high, f); at(b, f, 0.05, high, f); at(b, high, 0.05, high, f); at(a, high, 0.05, high, f); t.quad();
    }
    paint(d.canopy); box(u0 - 0.4, u1 + 0.4, high, high + 0.32, 1.5);
    for (const [i, m] of front.portals.entries()) {
      const top = Math.max(high + 0.6, eaves - 0.5);
      paint(portals[(i + first) % portals.length]); box(m - wide / 2, m + wide / 2, high - 0.25, top, 1.7);
      box(m - wide / 2, m - wide / 2 + 0.4, foot(m), high, 1.7); box(m + wide / 2 - 0.4, m + wide / 2, foot(m), high, 1.7);
    }
  }
  t.setNormal(nx, 0, nz); t.setColor(col.copy(own));
}
