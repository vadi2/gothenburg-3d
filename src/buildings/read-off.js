// What somebody read off a photo or a survey for one house, and extrude.js then builds.
import { nearestWall } from './shapes.js';
import { DORMER } from './styles.js';

const [W, H] = DORMER;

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
    if (roof.planes || roof.wings) {
      const up = [upAt(x + 0.1, -z) - upAt(x - 0.1, -z), upAt(x, -z + 0.1) - upAt(x, -z - 0.1)], rise = Math.hypot(...up);
      if (!(rise > 0.01)) { console.warn(`no slope under the dormer at ${x}, ${z}`); continue; }
      const [ux, uy] = up.map((v) => v / rise), slope = rise / 0.2, half = (wide * W) / 2;
      const down = clearOfRidge((d, side) => upAt(x + ux * d - uy * side * half, -z + uy * d + ux * side * half), slope);
      const fx = x - ux * down, fy = -z - uy * down;
      put(fx, fy, uy, -ux, slope, upAt(fx, fy), wide, colour);
    } else {
      const { d, dx, dy } = nearestWall(outer, x, -z, roof.joined), slope = roof.rise / roof.inset;
      put(x, -z, dx, dy, slope, d * slope, wide, colour);
    }
  }
}

/** How far down the slope a dormer has to go so that its roof ends in the slope and not in the air behind the ridge or a hip. `at(d, side)`: height of the roof `d` metres up from it, at its middle or a corner. */
function clearOfRidge(at, slope) {
  let down = 0;
  while (at(-down - 0.1, 0) > 0.1 && [-1, 0, 1].some((side) => at(H / slope - down, side) < at(-down, 0) + H - 0.1)) down += 0.1;
  return down;
}
