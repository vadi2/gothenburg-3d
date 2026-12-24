import { Grid } from './spatial.js';

/** Flat strips lying on the ground (platforms, track beds), to ask how high they are somewhere. */
export class Strips {
  grid = new Grid(10);
  /** From a to b ([x, y, z] on one long edge), w metres wide towards the unit vector rx, rz. The long edges slope down to `drop` lower over `shoulder` m.
   *  farA, farB: heights of the other long edge beside a and b, where the strip lies on ground that slopes sideways. */
  add([ax, ay, az], [bx, by, bz], rx, rz, w, shoulder = 0, drop = 0, farA = ay, farB = by) {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
    if (l < 0.01) return;
    const xs = [ax, bx, ax + rx * w, bx + rx * w], zs = [az, bz, az + rz * w, bz + rz * w];
    this.grid.insert({ ax, ay, az, ux: dx / l, uz: dz / l, l, up: (by - ay) / l, rx, rz, w, shoulder, drop, tilt: (farA - ay) / w, twist: (farB - by - farA + ay) / w / l },
      Math.min(...xs) - 0.1, Math.min(...zs) - 0.1, Math.max(...xs) + 0.1, Math.max(...zs) + 0.1);
  }
  /** Height of the highest strip at x,z, or -Infinity. */
  at(x, z) {
    let best = -Infinity;
    for (const s of this.grid.at(x, z)) {
      const px = x - s.ax, pz = z - s.az, d = px * s.ux + pz * s.uz, o = px * s.rx + pz * s.rz;
      if (d < -0.05 || d > s.l + 0.05 || o < 0 || o > s.w) continue; // a little overlap closes the gaps in curves
      const edge = Math.min(o, s.w - o);
      best = Math.max(best, s.ay + s.up * d + (s.tilt + s.twist * d) * o - (edge < s.shoulder ? s.drop * (1 - edge / s.shoulder) : 0));
    }
    return best;
  }
}
