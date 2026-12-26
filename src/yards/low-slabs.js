// How high the paved slabs beyond the city's streets lie (far-yards.js): nearly level with the lawn, unless something lies or stands on them.
import { pointInRing } from '../core/geo.js';

const SLAB = 0.06; // m above the ground as it is drawn
export const OVER = 0.01; // m that those which stay up lie over gravel, courts and yards

/** Those of the slabs' rings that stay up: with one of `points` on them, or touching an outline that is no slab. `outlines`: a Grid of { xz, holes, ring }, the slabs too. */
export function raisedSlabs(slabs, outlines, points) {
  const all = new Set(slabs), raised = new Set();
  for (const [x, z] of points) for (const { xz, ring } of outlines.at(x, z)) if (all.has(ring) && pointInRing(x, z, xz)) raised.add(ring);
  const on = (x, z) => outlines.at(x, z).some((o) => !all.has(o.ring) && pointInRing(x, z, o.xz) && !o.holes.some((h) => pointInRing(x, z, h)));
  for (const slab of all) if (slab.some(([x, z], i) => { const [u, w] = slab[(i + 1) % slab.length]; return on(x, z) || on((x + u) / 2, (z + w) / 2); })) raised.add(slab);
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
