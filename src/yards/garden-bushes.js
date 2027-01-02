// Bushes where the city's aerial photos show a garden overgrown (pipeline/garden_bushes.py): lilac, hazel, mock orange, rhododendron. That there are bushes is seen,
// how wide each is and which sort is invented. Those of BUSHES in far/<place>.js come with a width. Rows for yards.js, placed by place.js after the paths, tables and sheds of gardens.js, which come first.
import { MARGIN } from '../features/posts.js';

const TO_DOOR = 1.6, APART = 0.55; // m from the leaves to a door; share of its width that a bush keeps from what else stands there
/** The luck of the three sorts of features/yards.js that are green, one of them with white flowers, as in river-scrub.js. */
const WILD = [0.05, 0.2, 0.35];
/** Share of its width that is solid: half of the stems' thickness. */
export const STEMS = 0.32;
const RIM = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047), Math.sin(i * 1.047)]);
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Whether the stems of a bush are clear of posts, frames and fences. place.js's own question about a disc is a cross, and a corner of a carpet frame fits between its arms. */
const clear = (ctx, x, z, wide) => {
  const r = Math.min(MARGIN, wide * STEMS), d = wide * STEMS - r;
  return d > 0 ? !RIM.some(([c, s]) => ctx.postAt?.(x + c * d, z + s * d, r)) : !ctx.postAt?.(x, z, r);
};

/** Generator. bushes: [[east, north, width, wild?], …] in dm; the tools are those of placeRows. Adds the bushes. */
export function* placeGardenBushes(ctx, bushes, { free, lawn, crowded, trunk, doors, add }) {
  for (const [i, [e, n, w, wild]] of bushes.entries()) {
    if (!(i % 20)) yield;
    const x = e / 10, z = -n / 10, wide = w / 10, r = wide / 2;
    if (!free(x, z, r) || crowded(x, z, wide * APART) || trunk(x, z, r * 0.7) || !clear(ctx, x, z, wide)) continue;
    if (doors.near(x, z, r + TO_DOOR).some(([a, b]) => Math.hypot(a - x, b - z) < r + TO_DOOR)) continue;
    if (RIM.some(([c, s]) => ctx.blockedAt(x + c * (r + 0.1), z + s * (r + 0.1)) || !lawn(x + c * r, z + s * r))) continue;
    Object.assign(add(x, z, 1, 0, 1.2, 'bush', 'bush', wild ? WILD[Math.floor(3 * hash(x, z, 91))] : hash(x, z, 91), wide * (0.75 + 0.4 * hash(x, z, 92))), { wide, rot: 6.283 * hash(x, z, 93) });
  }
}
