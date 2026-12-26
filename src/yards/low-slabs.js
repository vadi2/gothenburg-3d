// How high the paved slabs beyond the city's streets lie (far-yards.js): nearly level with the lawn, unless something lies or stands on them.
import { pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const SLAB = 0.06; // m above the ground as it is drawn
export const OVER = 0.01; // m that those which stay up lie over gravel, courts and yards
const STEP = 1; // m between the places on an edge that are looked at

/** Those of the slabs' rings that stay up: touching an outline that is no slab, or with one of `points` or an edge of `rings` on them. `outlines`: a Grid of { xz, holes, ring }, the slabs too. */
export function raisedSlabs(slabs, outlines, points, rings) {
  const all = new Set(slabs), raised = new Set(), low = new Grid(8);
  const on = (x, z) => outlines.at(x, z).some((o) => !all.has(o.ring) && pointInRing(x, z, o.xz) && !o.holes.some((h) => pointInRing(x, z, h)));
  for (const ring of all) {
    if (ring.some(([x, z], i) => { const [u, w] = ring[(i + 1) % ring.length]; return on(x, z) || on((x + u) / 2, (z + w) / 2); })) { raised.add(ring); continue; }
    const xz = ring.flatMap(([x, z]) => [x, z]), { minx, minz, maxx, maxz } = ringBounds(xz);
    low.insert({ ring, xz }, minx, minz, maxx, maxz);
  }
  const raise = (x, z) => { for (const { ring, xz } of low.at(x, z)) if (pointInRing(x, z, xz)) raised.add(ring); };
  for (const [x, z] of points) raise(x, z);
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [u, w] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(u - x, w - z) / STEP) || 1;
    for (let k = 0; k < n; k++) raise(x + ((u - x) * k) / n, z + ((w - z) * k) / n);
  }
  return raised;
}

/** How far from the height `court` of the other yards a low slab lies: as low as it may, so high that no crest of the ground `high(x, z)` between its corners comes through. */
export function slabLift(triangles, high, court) {
  let crest = 0;
  const corners = triangles.map(([x, , z]) => [x, high(x, z), z]);
  for (let i = 0; i < corners.length; i++) {
    const [x, y, z] = corners[i], [u, h, w] = corners[i % 3 === 2 ? i - 2 : i + 1];
    crest = Math.max(crest, high((x + u) / 2, (z + w) / 2) - (y + h) / 2);
  }
  return Math.min(SLAB + crest - court, 0);
}
