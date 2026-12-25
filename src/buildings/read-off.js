// What somebody read off a photo or a survey for one house, and extrude.js then builds.
import { nearestWall } from './shapes.js';

/** The ground 0.6 m in front of bay `at` of wall `i` of ring `r`: x, z in the game. */
export function before(r, i, at, bays) {
  const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy), m = (at + 0.5) / bays;
  return [r[i] + dx * m + (dy / L) * 0.6, -(r[i + 1] + dy * m - (dx / L) * 0.6)];
}

/** `b.noDoor`: a spot, x, z, where a photo or a wall of the garden says there is no door. Whether bay `at` of wall `i` of ring `r` lies there. */
export function noDoorAt(b, r, i, at, bays) {
  if (!b.noDoor) return false;
  const k = (i + 2) % r.length, m = (at + 0.5) / bays;
  return Math.hypot(r[i] + (r[k] - r[i]) * m - b.noDoor[0], r[i + 1] + (r[k + 1] - r[i + 1]) * m + b.noDoor[1]) < 3;
}

/** `b.perched`: dormers as [x, z, windows side by side, colour], each facing the nearest wall that is not a neighbour's. `put(x, y, dx, dy, slope, sill, wide, colour)` draws one. */
export function perched(b, outer, roof, upAt, put) {
  if (!b.perched || roof.kind === 'flat') return;
  for (const [x, z, wide, colour] of b.perched) {
    const { d, dx, dy } = nearestWall(outer, x, -z, roof.joined), ridged = roof.planes || roof.wings;
    const sill = ridged ? upAt(x, -z) : (d * roof.rise) / roof.inset; // its slope: measured 0.3 m further in, because a roof need not begin at 0 at the wall
    put(x, -z, dx, dy, ridged ? (upAt(x - dy * 0.3, -z + dx * 0.3) - sill) / 0.3 : sill / d, sill, wide, colour);
  }
}
