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

/** `b.perched`: dormers as [x, z, windows side by side, colour], each facing down the slope it stands on. `put(x, y, dx, dy, slope, sill, wide, colour)` draws one. */
export function perched(b, outer, roof, upAt, put) {
  if (!b.perched || roof.kind === 'flat') return;
  for (const [x, z, wide, colour] of b.perched) {
    const y = -z;
    if (roof.planes || roof.wings) {
      const up = [upAt(x + 0.1, y) - upAt(x - 0.1, y), upAt(x, y + 0.1) - upAt(x, y - 0.1)], rise = Math.hypot(...up);
      if (!(rise > 0.01)) { console.warn(`no slope under the dormer at ${x}, ${z}`); continue; }
      put(x, y, up[1] / rise, -up[0] / rise, rise / 0.2, upAt(x, y), wide, colour);
    } else {
      const { d, dx, dy } = nearestWall(outer, x, y, roof.joined), slope = roof.rise / roof.inset;
      put(x, y, dx, dy, slope, d * slope, wide, colour);
    }
  }
}
