// What is painted where a street is crossed: stripes for those who walk, lines of white squares for those who ride, and
// red asphalt between them. Measured in the city's aerial photo of 2025: squares of 0.5 m, one every 1.1 m, along both
// edges of the path. Where a zebra lies beside it, there is one line only, on the other side.
import { hash01 } from './geo.js';
import { roadWidth } from './road-width.js';
import { underStreet } from './street-height.js';

const SQUARE = 0.5, EVERY = 1.1, ZEBRA = 3; // m
const RIDE = 2.6;            // the width of a path that the map does not know
const EDGE = 0.2;            // from the edge of the street to the first square
const SKEW = 1.2;            // tan of the sharpest slant
const RED = [2.15, 1.29, 1.2]; // times the grey of a patch in street-wear.js, whose shader tells it by a red above 2: 1.5, 0.9 and 0.84 times the street, as faded as in the aerial photo of 2025

/** The path that crosses street p at x,z: { skew, w }: metres along the street per metre across it, and its width. Null: none there. */
function pathOver(ctx, { x, z, p }) {
  for (const cls of ['cycleway', 'path', 'footway']) {
    let best = null, bd = 9;
    // The filter hook visits every road around, and here all of them are of interest, not the nearest.
    ctx.nearestRoad(x, z, 3, (s) => {
      if (s.cls !== cls || s.level !== 0) return false;
      for (let i = 0; i + 3 < s.xz.length; i += 2) {
        const ax = s.xz[i], az = s.xz[i + 1], bx = s.xz[i + 2] - ax, bz = s.xz[i + 3] - az, len = Math.hypot(bx, bz);
        if (len < 0.5) continue;
        const across = (-bx * p.uz + bz * p.ux) / len, on = (bx * p.ux + bz * p.uz) / len;
        if (Math.abs(across) < 0.5) continue; // it runs along the street
        const t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (len * len))), d = (ax + bx * t - x) ** 2 + (az + bz * t - z) ** 2;
        if (d < bd) { bd = d; best = { way: s.way, skew: on / across }; }
      }
      return false;
    });
    if (!best) continue;
    return { skew: Math.max(-SKEW, Math.min(SKEW, best.skew)), w: cls === 'cycleway' ? Math.min(4, roadWidth(best.way)) : RIDE };
  }
  return null;
}

/** Which way along the street is the nearest junction? The city lets bikes cross on that side of the zebra. */
function junctionSide(streets, { x, z, p }) {
  for (let d = 4; d <= 20; d += 2)
    for (const dir of [1, -1]) if (streets.unpainted(p, x + p.ux * d * dir, z + p.uz * d * dir)) return dir;
  return 1;
}

/** Paints crossing c, one of crossingPoints() with the piece p of the street it is on, into `flat`. y: above the ground. */
export function paintCrossing(ctx, streets, c, wear, flat, y) {
  const { x, z, p } = c, rx = -p.uz, rz = p.ux, path = c.bikes || c.red ? pathOver(ctx, c) ?? { skew: 0, w: RIDE } : null, skew = path?.skew ?? 0;
  // a: across the street, b: along it.
  const pt = (a, b) => { const l = b + a * skew, px = x + rx * a + p.ux * l, pz = z + rz * a + p.uz * l; return [px, underStreet(ctx, px, pz, y) + y, pz]; };
  const box = (a0, a1, b0, b1, len, v) => wear.paint(flat, pt(a0, b0), pt(a0, b1), pt(a1, b1), pt(a1, b0), len, v, p.worn);
  let stripes = 0;
  if (path) {
    const w = path.w * Math.hypot(1, skew), side = c.zebra ? junctionSide(streets, c) : 0;
    const mid = (side * ZEBRA) / 2, half = w / 2;
    stripes = mid - side * (half + ZEBRA / 2 + 0.1);
    if (c.red) {
      const n = Math.max(1, Math.ceil(p.hw / 1.2));
      for (let i = 0; i < n; i++) {
        const a0 = -p.hw + (2 * p.hw * i) / n, a1 = -p.hw + (2 * p.hw * (i + 1)) / n;
        wear.red(flat, pt(a0, mid - half), pt(a0, mid + half), pt(a1, mid + half), pt(a1, mid - half), RED);
      }
    }
    if (c.bikes) {
      const n = Math.max(2, Math.floor((2 * (p.hw - EDGE) - SQUARE) / EVERY) + 1);
      for (const dir of side ? [side] : [1, -1])
        for (let i = 0; i < n; i++) {
          const a = (i - (n - 1) / 2) * EVERY, b = mid + dir * (half + SQUARE / 2);
          box(a - SQUARE / 2, a + SQUARE / 2, b - SQUARE / 2, b + SQUARE / 2, SQUARE, hash01(z + i * dir));
        }
    }
  }
  if (!c.zebra) return;
  const n = Math.max(2, Math.floor(p.hw * 2));
  for (let i = 0; i < n; i++) {
    const a = i - (n - 1) / 2;
    box(a - 0.25, a + 0.25, stripes - ZEBRA / 2, stripes + ZEBRA / 2, ZEBRA, hash01(x + i));
  }
}
