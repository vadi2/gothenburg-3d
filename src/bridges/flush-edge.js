// The edge of Packhuskajen since 2021: one row of long pale stones, flush with the setts behind it. Where it lies: src/landmarks/flood-wall.js.
export const PROUD = 0.03; // m, the stones above the street by the water; they fall to the setts, so no rim shows there

/** One piece from a to b. ai, bi: the ends by the water, ao, bo: by the setts, world x, z. street, kerb: heights of the street and of the raised kerb.
 *  raised: does that kerb go on beyond a, beyond b? It shows its end there. */
export function drawFlushEdge(structure, { ai, bi, ao, bo, street, kerb, raised }, ground) {
  const y = street + PROUD;
  structure.quad(ai[0], y, ai[1], bi[0], y, bi[1], bo[0], ground(...bo) + 0.005, bo[1], ao[0], ground(...ao) + 0.005, ao[1], 'dressed');
  const end = (p, q) => structure.quad(p[0], street, p[1], q[0], street, q[1], q[0], kerb, q[1], p[0], kerb, p[1], 'granite');
  if (raised[0]) end(ao, ai);
  if (raised[1]) end(bi, bo);
}
