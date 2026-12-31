// Railings that stand on a wall. In the city's survey the two are lines of their own, up to 0.7 m apart, and the wall is often the more crooked one. Each piece of the railing asks for itself whether
// a wall runs under it, so along such a pair some would stand on the wall and the rest on the ground beside it.
const EVERY = 0.4, PIECE = 0.8, ON = 0.45, NEAR = 0.75, SAME_WAY = 0.8, STRAIGHT = 0.06; // m between two places looked at; m, a piece of a railing; m from the wall that count as on it, and as close by; cosine; m that a point may lie off a straight line and be left out

/** A line [x, z, x, z, ...] without the points that lie nearly straight between their neighbours. */
function straightened(p, from = 0, to = p.length / 2 - 1) {
  const ax = p[2 * from], az = p[2 * from + 1], dx = p[2 * to] - ax, dz = p[2 * to + 1] - az, L = Math.hypot(dx, dz);
  let far = STRAIGHT, at = 0;
  for (let i = from + 1; i < to; i++) {
    const x = p[2 * i] - ax, z = p[2 * i + 1] - az, off = L ? Math.abs(x * dz - z * dx) / L : Math.hypot(x, z);
    if (off > far) { far = off; at = i; }
  }
  return at ? [...straightened(p, from, at), ...straightened(p, at, to).slice(2)] : [ax, az, p[2 * to], p[2 * to + 1]];
}

/** How high the wall is that a fence stands on at x, z, where it runs along (dx, dz); 0 for none. stone: a Grid of places [x, z, height, dx, dz, which wall] along the walls. */
export function wallUnder(stone, x, z, dx, dz) {
  let top = 0;
  for (const q of stone.near(x, z, ON)) if (Math.hypot(q[0] - x, q[1] - z) < ON && Math.abs(q[3] * dx + q[4] * dz) > SAME_WAY) top = Math.max(top, q[2]);
  return top;
}

/** How often a railing along p steps up or down between one piece and the next: from the ground onto a wall, or to one of another height. */
export function stepsOf(p, stone) {
  let steps = 0, last = null;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, many = Math.max(1, Math.round(L / PIECE));
    if (L > 0) for (let n = 0; n < many; n++) {
      const m = ((n + 0.5) * L) / many, top = wallUnder(stone, p[i] + dx * m, p[i + 1] + dz * m, dx, dz);
      if (last !== null && top !== last) steps++;
      last = top;
    }
  }
  return steps;
}

/**
 * The line p of a railing, moved onto the wall where it leaves it by a little; p itself if less than half of what runs close to a wall stands on it (that railing is one beside a wall),
 * and if it would not step up and down less often than before.
 */
export function ontoWall(p, stone) {
  const before = stepsOf(p, stone), line = [];
  if (!before) return p;
  let on = 0, near = 0, last = null; // the wall it follows so far: where two lie close together it would change to and fro
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), many = Math.max(1, Math.round(L / EVERY));
    for (let n = i ? 1 : 0; n <= many; n++) {
      const x = p[i] + (dx * n) / many, z = p[i + 1] + (dz * n) / many;
      let wall = null, off = NEAR;
      for (const q of stone.near(x, z, NEAR)) {
        const d = Math.hypot(q[0] - x, q[1] - z);
        if (d < NEAR && Math.abs(q[3] * dx + q[4] * dz) > SAME_WAY * L && (wall && (wall[5] === last) !== (q[5] === last) ? q[5] === last : d < off)) { off = d; wall = q; }
      }
      if (wall) last = wall[5];
      if (wall) { if (off < ON) on++; else near++; }
      const [u, v] = wall ?? [x, z];
      if (!line.length || Math.hypot(u - line.at(-2), v - line.at(-1)) > 0.05) line.push(u, v);
    }
  }
  if (!near || on < near || line.length < 4) return p;
  const moved = straightened(line);
  return stepsOf(moved, stone) < before ? moved : p;
}
