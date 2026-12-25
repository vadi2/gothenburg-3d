// Where a street or path passes below a deck on land, that deck stands open: near its end it is solid down to the ground, which put a wall across
// whoever goes round the foot of the bridge. No three.js.
import { roadWidth } from '../core/road-width.js';

export const ROOM = 2.4; // m from the ground to the top of a deck under which one passes: 2 m of room below the concrete
const SOLID = 2.5;       // m of height below which a deck is solid
const STEP = 0.5;        // m between the places looked at along a way

/** Is the deck solid from a to the next sample, b? */
export const isSolid = (a, b) => !(a.wet || b.wet || a.piece?.open || Math.min(a.h, b.h) >= SOLID);

/** Marks the pieces of decks that stand open. grid: the pieces of all decks by place; owned: the streets that are decks; ground(x, z). */
export function openPassages(grid, segments, owned, ground) {
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || owned.has(s)) continue;
    const { p } = s, half = roadWidth(s) / 2;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const x0 = p[i] / 10, z0 = -p[i + 1] / 10, dx = p[i + 2] / 10 - x0, dz = -p[i + 3] / 10 - z0, l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / STEP));
      if (!l) continue;
      for (let k = 0; k <= n; k++) {
        const x = x0 + dx * k / n, z = z0 + dz * k / n, near = grid.at(x, z);
        if (!near.some((q) => !q.d.major && isSolid(q.a, q.b))) continue;
        const g = ground(x, z);
        for (const q of near) if (!q.d.major && isSolid(q.a, q.b) && room(q, x, z, half) - g >= ROOM) q.open = true;
      }
    }
  }
}

/** Height of this piece of a deck over a way with its middle at x, z, or -Infinity where it does not lie over it. */
function room({ a, b, d }, x, z, half) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, along = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, along));
  if (Math.abs(along - t) * Math.sqrt(l2) > half || Math.abs((x - a.x) * dz - (z - a.z) * dx) / Math.sqrt(l2) > d.hw) return -Infinity;
  return a.y + t * (b.y - a.y);
}
