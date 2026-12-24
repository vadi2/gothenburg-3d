// Where a ramp has hardly left the ground, its roadway leans to the side as the ground does: it goes on from the street, which
// lies on the slope, without a step, and no grass comes through it on the upper side. Higher up it is level. No three.js.

const LOW = 1;     // m above the ground: from here on level
const MOST = 0.12; // steepest; a rock beside the road is no slope to follow

/** Sets `tilt` on the samples of low ramps for cars: m that the deck rises for every metre to its left. fits(d): which decks. */
export function tiltDecks(decks, ground, fits) {
  for (const d of decks) if (fits(d)) for (const p of d.pts) {
    if (p.h >= LOW || p.wet) continue;
    const across = (ground(p.x + p.nx * d.hw, p.z + p.nz * d.hw) - ground(p.x - p.nx * d.hw, p.z - p.nz * d.hw)) / (2 * d.hw);
    p.tilt = Math.max(-MOST, Math.min(MOST, across)) * (1 - Math.max(0, p.h) / LOW);
  }
}

const TWIST = 0.05; // m from corner to corner: two triangles then stay within a quarter of that of the true surface

/** The stretch from sample a to b in as many parts as a strip `wide` m across needs: where its lean changes, it is twisted. */
export function untwisted(a, b, wide) {
  const n = Math.ceil((Math.abs((a.tilt || 0) - (b.tilt || 0)) * wide) / TWIST);
  if (n < 2) return [[a, b]];
  const at = (k) => (k === 0 ? a : k === n ? b : Object.fromEntries(['x', 'y', 'z', 'nx', 'nz', 's', 'tilt'].map((c) => [c, a[c] + ((b[c] - a[c]) * k) / n])));
  return Array.from({ length: n }, (_, k) => [at(k), at(k + 1)]);
}
