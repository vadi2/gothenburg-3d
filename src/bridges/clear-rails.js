// Where one deck runs over the edge of another, or of itself: a ramp that ends on a footbridge, two lanes that part, the inside of a sharp bend, a zigzag. The railing there would stand in the way, or come up through the deck above it.
import { mix } from './jetties.js';

const WITHIN = 0.3;             // m inside the edge of the other deck; its own railing stands 0.15 m inside
const BELOW = 0.3, ABOVE = 1.2; // m that the other deck may lie lower, or higher: a railing is 1.05 m high
const STEP = 0.25;              // m

/** Would a railing at x, z, on a deck at height y there, stand in the way on one, other than skip? coveredAt: from bridges/plan.js. */
export const noRailAt = (coveredAt, x, z, y, skip) => coveredAt(x, z, y - BELOW, y + ABOVE, WITHIN, skip);

/** The railing of stretch q of a deck, from a to b, r to the side of its middle, in parts [from, to, clear]: clear where it stands in nobody's way. */
export function railParts(q, a, b, r, coveredAt) {
  const at = (t) => (t === 0 ? a : t === 1 ? b : { ...mix(a, b, t), h: a.h + (b.h - a.h) * t, tilt: a.tilt + (b.tilt - a.tilt) * t });
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / STEP)), parts = [];
  const clear = Array.from({ length: n }, (_, i) => { const m = at((i + 0.5) / n); return !noRailAt(coveredAt, m.x + m.nx * r, m.z + m.nz * r, m.y + r * m.tilt, q); });
  for (let i = 1, from = 0; i <= n; i++) if (clear[i] !== clear[from]) { parts.push([at(from / n), at(i / n), clear[from]]); from = i; }
  return parts;
}
