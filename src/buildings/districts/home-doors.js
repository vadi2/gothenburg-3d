// Doors for a row of homes that is one house in the map, which would get one door in all: a guess, one for every home on both long sides, to the street and to the garden.
const HOME = 8, LEAST = 4; // m of wall for each home, and the shortest wall that gets a door

/** The direction of the longest wall of the ring `r`, dm, as [east, north] of length 1. */
export function longest(r) {
  let long = 0, way = [1, 0];
  for (let i = 0; i < r.length; i += 2) {
    const dx = r[(i + 2) % r.length] - r[i], dy = r[(i + 3) % r.length] - r[i + 1], l = Math.hypot(dx, dy);
    if (l > long) { long = l; way = [dx / l, dy / l]; }
  }
  return way;
}

/** [x, z, x, z, ...] in metres, for `b.doors`. */
export function homeDoors(r) {
  const [ux, uy] = longest(r), doors = [];
  for (let i = 0; i < r.length; i += 2) {
    const dx = r[(i + 2) % r.length] - r[i], dy = r[(i + 3) % r.length] - r[i + 1], l = Math.hypot(dx, dy);
    if (l < LEAST * 10 || Math.abs(dx * ux + dy * uy) < 0.95 * l) continue;
    const homes = Math.max(1, Math.round(l / HOME / 10));
    for (let k = 0; k < homes; k++) { const m = (k + 0.4) / homes; doors.push((r[i] + dx * m) / 10, -(r[i + 1] + dy * m) / 10); }
  }
  return doors;
}
