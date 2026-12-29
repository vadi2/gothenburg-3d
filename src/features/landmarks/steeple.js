// Parts of a Gothic steeple shared by the churches: an eight-sided spire on a square tower, small gables at its foot, wall dormers.
import { rect } from './facade.js';

const UP = [0, 1, 0];
/** Eight corners round (x, z), `r` from the middle to each flat side; the first side looks along +x. */
const octagon = (x, z, r) => Array.from({ length: 8 }, (_, i) => { const a = ((i - 0.5) * Math.PI) / 4, k = r / Math.cos(Math.PI / 8); return [x + Math.cos(a) * k, z + Math.sin(a) * k]; });

/** Eight-sided spire, `r` from its middle to each side at `y0` and `tip` at `y1`; from the eaves of the square tower (`half`) its foot sweeps up in `rise` metres. Returns its half width at a height. */
export function spire(f, x, z, half, r, tip, y0, rise, y1, hex) {
  const at = (y) => r + ((tip - r) * (y - y0)) / (y1 - y0), low = octagon(x, z, at(y0 + rise)), P = ([a, c], y) => [a, y, c], sq = rect(x - half, x + half, z - half, z + half);
  f.slope(low, octagon(x, z, tip), y0 + rise, y1, hex);
  const corner = (v) => sq.find((c) => Math.sign(c[0] - x) === Math.sign(v[0] - x) && Math.sign(c[1] - z) === Math.sign(v[1] - z));
  low.forEach((a, i) => {
    const b = low[(i + 1) % 8], ca = corner(a), cb = corner(b), out = [(a[0] + b[0]) / 2 - x, 1, (a[1] + b[1]) / 2 - z];
    if (ca === cb) f.tri(hex, P(ca, y0), P(a, y0 + rise), P(b, y0 + rise), out); else f.quad(hex, P(ca, y0), P(cb, y0), P(b, y0 + rise), P(a, y0 + rise), out);
  });
  return at;
}

/** Small house front standing `d` metres out from (x, z) and running `back` metres into a roof: `w` wide, eaves at y1, tip at y2. */
export function gablet(f, x, z, nx, nz, w, y0, y1, y2, d, back, wall, roof) {
  const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], h = w / 2, N = [nx, 0, nz], over = 0.14, k = (y2 - y1) / h;
  f.quad(wall, P(-h, y0, d), P(h, y0, d), P(h, y1, d), P(-h, y1, d), N); f.tri(wall, P(-h, y1, d), P(h, y1, d), P(0, y2, d), N);
  f.quad(wall, P(-h, y0, d), P(h, y0, d), P(h, y0, -back), P(-h, y0, -back), [0, -1, 0]);
  for (const s of [-1, 1]) {
    const lip = s * (h + over), low = y1 - over * k + 0.06, side = [nz * s * k, 1, -nx * s * k];
    f.quad(wall, P(s * h, y0, d), P(s * h, y0, -back), P(s * h, y1, -back), P(s * h, y1, d), [nz * s, 0, -nx * s]);
    f.quad(roof, P(lip, low, d + over), P(0, y2 + 0.06, d + over), P(0, y2 + 0.06, -back), P(lip, low, -back), side);
    f.quad(roof, P(lip, low, d + over), P(0, y2 + 0.06, d + over), P(0, y2 - 0.12, d + over), P(lip, low - 0.18, d + over), N);
    f.quad(roof, P(lip, low - 0.18, d + over), P(0, y2 - 0.12, d + over), P(0, y2 - 0.12, d), P(lip, low - 0.18, d), side.map((v) => -v));
    f.quad(roof, P(lip, low, d), P(0, y2 + 0.06, d), P(0, y2 + 0.06, -back), P(lip, low, -back), side.map((v) => -v)); // seen from below, past the wall
    f.quad(roof, P(lip, low, d + over), P(lip, low - 0.18, d + over), P(lip, low - 0.18, d), P(lip, low, d), [nz * s, 0, -nx * s]);
  }
}

/** Gable in the plane of a long wall, `half` wide each side of (x, z), breaking through the eaves at y0 to y1; behind it a small roof runs into one of the slope `k`. */
export function wallDormer(f, x, z, nx, nz, half, y0, y1, k, wall, roof) {
  const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], back = -(y1 - y0) / k, over = 0.2, rise = (y1 - y0) / half;
  f.tri(wall, P(-half, y0, 0), P(half, y0, 0), P(0, y1, 0), [nx, 0, nz]);
  for (const s of [-1, 1]) {
    const lip = s * (half + 0.1), low = y0 - 0.1 * rise + 0.08, top = y1 + 0.08;
    f.tri(roof, P(lip, low, over), P(0, top, over), P(0, top, back), UP); f.tri(roof, P(lip, low, over), P(0, top, back), P(lip, low, -0.1), UP);
    f.quad(roof, P(lip, low, over), P(0, top, over), P(0, top - 0.2, over), P(lip, low - 0.2, over), [nx, 0, nz]);
    f.quad(roof, P(lip, low - 0.2, over), P(0, top - 0.2, over), P(0, top - 0.2, 0), P(lip, low - 0.2, 0), [0, -1, 0]);
    f.quad(roof, P(lip, low, over), P(lip, low - 0.2, over), P(lip, low - 0.2, 0), P(lip, low, 0), [nz * s, 0, -nx * s]);
  }
}
