// Where a street or path passes below a deck on land, that deck stands open: near its end it is solid down to the ground, which put a wall across
// whoever goes round the foot of the bridge. No three.js.
import { widthOf } from './raised.js';

const ROOM = 2.4; // m from the ground to the top of a deck under which one passes: 2 m of room below the concrete
const TRAM_ROOM = 3.4;   // the same for a tram or train
const SOLID = 2.5;       // m of height below which a deck is solid
const STEP = 0.5;        // m between the places looked at along a way

/** Is the deck solid from a to the next sample, b? */
export const isSolid = (a, b) => !(a.wet || b.wet || a.piece?.open || Math.min(a.h, b.h) >= SOLID);

/** Does this way run on the ground, where decks may pass above it? */
export const onGround = (s, owned) => !s.tu && !owned.has(s) && (s.t === 'road' || (s.t === 'rail' && s.c !== 'unknown' && !s.br));
/** Room that it needs, m from the ground to the top of the deck. */
export const roomFor = (s) => (s.t === 'rail' ? TRAM_ROOM : ROOM);

/** Marks the pieces of decks that stand open. grid: the pieces of all decks by place; owned: the streets that are decks; ground(x, z). */
export function openPassages(grid, segments, owned, ground) {
  for (const s of segments) {
    if (!onGround(s, owned)) continue;
    const { p } = s, half = widthOf(s) / 2, need = roomFor(s);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const x0 = p[i] / 10, z0 = -p[i + 1] / 10, dx = p[i + 2] / 10 - x0, dz = -p[i + 3] / 10 - z0, l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / STEP));
      if (!l) continue;
      for (let k = 0; k <= n; k++) {
        const x = x0 + dx * k / n, z = z0 + dz * k / n, solid = grid.at(x, z).filter((q) => !q.d.major && isSolid(q.a, q.b));
        if (!solid.length) continue;
        const g = ground(x, z);
        for (const q of solid) if (room(q, x, z, half) - g >= need) q.open = true;
      }
    }
  }
}

/** Height of this piece of a deck over a way with its middle at x, z, or -Infinity where less than a quarter of the way lies below it. */
function room({ a, b, d }, x, z, half) {
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, along = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, along));
  if (Math.abs(along - t) * Math.sqrt(l2) > half || Math.abs((x - a.x) * dz - (z - a.z) * dx) / Math.sqrt(l2) > d.hw + 0.4 + half / 2) return -Infinity;
  return a.y + t * (b.y - a.y);
}
