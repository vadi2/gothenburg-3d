// Which track lies beside which: track-beds.js lays ballast between them, and trees.js plants nothing there.
export const YARD = 11; // m between the middles of two railway tracks that lie in one field of ballast: never grass there in the city's aerial photo of 2025

/** Puts the line p (x, z, x, z, ...) of track s into a grid that trackBeside() searches. */
export function addTrack(lines, s, p) {
  for (let i = 0; i < p.length - 2; i += 2) {
    const [ax, az, bx, bz] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
    lines.insert({ s, ax, az, dx: bx - ax, dz: bz - az }, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
  }
}

/** How far the next track beside q is on one side (1: where its normal points, -1: the other), between `from` and `to` metres, or Infinity. */
export function trackBeside(lines, own, q, side, from, to) {
  let next = Infinity;
  for (const { s, ax, az, dx, dz } of lines.near(q.x, q.z, to)) {
    const l = Math.hypot(dx, dz), across = (q.nx * dz - q.nz * dx) * side;
    if (s === own || (s.c === 'tram') !== (own.c === 'tram') || Math.abs(across) < 0.94 * l) continue; // not beside but across
    const ox = ax - q.x, oz = az - q.z, u = (ox * dz - oz * dx) / across, t = (ox * q.nz - oz * q.nx) * side / across;
    if (t >= -0.01 && t <= 1.01 && u > from && u <= to && u < next) next = u;
  }
  return next;
}
