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
