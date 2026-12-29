// Pieces for `works` (../roof-works.js) on a roof that stands askew on the map: placed along one of its edges and in from it.

/** The edge from ax, az to bx, bz (metres east and south), the roof on its right-hand side. Returns piece(u0, v0, u1, v1, more): from u0 to u1 metres along the edge, from v0 to v1 metres in from it. */
export function alongEdge(ax, az, bx, bz) {
  const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long;
  const at = (u, v) => [ax + ux * u - uz * v, az + uz * u + ux * v];
  return (u0, v0, u1, v1, more) => ({ at: [...at(u0, v0), ...at(u1, v0), ...at(u1, v1), ...at(u0, v1)], ...more });
}
