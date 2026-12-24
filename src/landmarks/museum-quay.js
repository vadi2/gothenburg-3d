// The quay by the museum ships, Packhuskajen: heavy timber benches in a row along the edge (docs/reference/torget-library-kuggen.md).
// No three.js here: furniture.js places and draws them.
const EDGE = [-380, 230.9], ALONG = [0.517, 0.856], BACK = 2; // e, n of a point on the edge; the way it runs; m from it to the benches
const FROM = -48, TO = 92, DEEP = 14; // m along the edge and away from it: the map's benches in here, or up to 1 m outside the edge, are of this sort
const WAYS = [0.1, 17, 27.3], WIDE = 2.8, APART = 3.1; // where gangways land, m along; room kept to both sides; from bench to bench

/** For one of the map's benches at world x, z: its place in the row and the way it faces, or null if it is not on this quay. taken: along the edge, those already placed. */
export function quayBench(x, z, taken) {
  const e = x - EDGE[0], n = -z - EDGE[1], t = e * ALONG[0] + n * ALONG[1], away = e * ALONG[1] - n * ALONG[0];
  if (t < FROM || t > TO || away < -1 || away > DEEP) return null;
  const free = (u) => WAYS.every((w) => Math.abs(u - w) >= WIDE) && taken.every((o) => Math.abs(u - o) >= APART);
  for (let d = 0; d < 20; d += 0.25) for (const u of [t - d, t + d]) if (free(u)) {
    taken.push(u);
    return { x: EDGE[0] + ALONG[0] * u + ALONG[1] * BACK, z: -(EDGE[1] + ALONG[1] * u - ALONG[0] * BACK), rot: Math.atan2(-ALONG[1], -ALONG[0]) };
  }
  return null;
}
