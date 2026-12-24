// The flat roofs of the late 1930s, as on Övre Johanneberg: sheet in two steps. A thin edge hangs out over the wall, a low slope rises from it to an
// upright strip further in, and the flat middle lies on top of that. Houses in a row share it, so the sides against a neighbour are not moved in.
import { PLAIN, ROOF_METAL, F_RAISED } from '../styles.js';

const OUT = 0.45, EDGE = 0.17, IN = 2.3, RISE = 0.55, STEP = 0.85; // metres

/** The ring with every edge moved into the house by its own distance. */
function moved(r, by) {
  const n = r.length, out = new Array(n);
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n;
    let ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by1 = r[k + 1] - r[i + 1];
    const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by1) || 1;
    ax /= la; ay /= la; bx /= lb; by1 /= lb;
    const det = ax * by1 - ay * bx, p = by(h), q = by(i);
    // Two edges in one line have no crossing: go straight in.
    out[i] = r[i] + (Math.abs(det) < 0.05 ? -by1 * q : (p * bx - q * ax) / det);
    out[i + 1] = r[i + 1] + (Math.abs(det) < 0.05 ? bx * q : (p * by1 - q * ay) / det);
  }
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n;
    if ((out[k] - out[i]) * (r[k] - r[i]) + (out[k + 1] - out[i + 1]) * (r[k + 1] - r[i + 1]) <= 0) return null;
  }
  return out;
}

/** Draws the roof on the outline `ring`, whose walls end at `y`. `next[i]`: above 0 where a house stands against that wall. Returns { top, y }, or null where it has no room. */
export function dressAttic(t, { ring, next, y, seed, sheet, soffit, triangulate }) {
  const free = (i) => !(next?.[i] > 0), edge = moved(ring, (i) => (free(i) ? -OUT : 0)), foot = moved(ring, (i) => (free(i) ? IN : 0));
  if (!edge || !foot) return null;
  const n = ring.length, y1 = y + EDGE, y2 = y1 + RISE, y3 = y2 + STEP;
  const band = (lo, ya, hi, yb, nx, ny, nz, i, k, L) => {
    const v = Math.hypot(yb - ya, hi[i] - lo[i], hi[i + 1] - lo[i + 1]);
    t.setNormal(nx, ny, nz);
    t.vert(lo[i], ya, -lo[i + 1], 0, 0, 0, 0); t.vert(lo[k], ya, -lo[k + 1], L, 0, 0, 0);
    t.vert(hi[k], yb, -hi[k + 1], L, v, 0, 0); t.vert(hi[i], yb, -hi[i + 1], 0, v, 0, 0);
    t.quad();
  };
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy);
    if (L < 0.01) continue;
    const nx = dy / L, nz = dx / L, run = free(i) ? IN + OUT : 0, sl = Math.hypot(run, RISE);
    if (run) { t.setColor(soffit); t.setFac(PLAIN, seed, 1, F_RAISED); band(ring, y, edge, y, nx * 0.95, -0.3, nz * 0.95, i, k, L); } // the underside
    t.setColor(sheet); t.setFac(PLAIN, seed, 1, F_RAISED);
    band(edge, y, edge, y1, nx, 0, nz, i, k, L);
    t.setFac(ROOF_METAL, seed, 0, 0);
    band(edge, y1, foot, y2, (nx * RISE) / sl, run / sl, (nz * RISE) / sl, i, k, L);
    band(foot, y2, foot, y3, nx, 0, nz, i, k, L);
  }
  // The seams on the flat middle run across the house.
  let long = 0, ux = 1, uy = 0;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy);
    if (L > long && free(i)) { long = L; ux = dx / L; uy = dy / L; }
  }
  t.setNormal(0, 1, 0);
  const start = t.nv;
  for (let v = 0; v < n; v += 2) { const x = foot[v] - ring[0], z = foot[v + 1] - ring[1]; t.vert(foot[v], y3, -foot[v + 1], x * ux + z * uy, z * ux - x * uy, 0, 0); }
  t.faces(start, triangulate([foot]));
  return { top: [foot], y: y3 };
}
