import { noPavement } from './road-width.js';

// The street at whose edge something stands. A lay-by (pipeline/lay_bys.py) is a short, narrow street of its own that lies half on the street it belongs to:
// just past its end its middle is nearer than that of the street, though the kerb there is the street's.
export const DEEPEST = 4.5; // m that a lay-by reaches out of its street at most

const isBay = (s) => s.cls === 'layby';
/** Of a street and a lay-by, each { seg, dist } or null, the one whose edge is nearer. */
export const nearerEdge = (street, bay) => (bay && (!street || bay.dist - bay.seg.width / 2 < street.dist - street.seg.width / 2) ? bay : street);

/** As ctx.nearestRoad(), but by the edge where there is a lay-by. `street`: m to the middle of the street itself, r if there is none. */
export function nearKerb(ctx, x, z, r, filter) {
  const street = ctx.nearestRoad(x, z, r, (s) => !isBay(s) && filter(s)), hit = nearerEdge(street, ctx.nearestRoad(x, z, r, isBay));
  if (hit) hit.street = street ? street.dist : r;
  return hit;
}

export const USUAL = 2.1; // m: the pavement of street-details.js with its kerb, where none is measured
/** m from the asphalt to the back of the pavement on the side of x,z of the street { seg } of ctx.nearestRoad(), 0 if there is none: from pipeline/no_pavements.py and pavement_widths.py. */
export function pavementWidth({ seg }, x, z) {
  const { np, pv } = seg.way ?? {}, p = seg.xz;
  if (!np && !pv) return USUAL;
  let from = 0, best = Infinity, at = 0, side = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], len = Math.hypot(dx, dz) || 1, rx = x - p[i], rz = z - p[i + 1];
    const t = Math.max(0, Math.min(len, (rx * dx + rz * dz) / len)), d = Math.hypot(rx - (dx * t) / len, rz - (dz * t) / len);
    if (d < best) { best = d; at = from + t; side = rz * dx - rx * dz > 0 ? 2 : 1; }
    from += len;
  }
  return noPavement(np, at) & side ? 0 : pv?.[side - 1] / 10 || USUAL;
}
