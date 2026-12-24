// Where a ramp has hardly left the ground, its roadway leans to the side as the ground does: it goes on from the street, which
// lies on the slope, without a step, and no grass comes through it on the upper side. Higher up it is level. No three.js.

const LOW = 1;     // m above the ground: from here on level
const MOST = 0.12; // steepest; a rock beside the road is no slope to follow

/**
 * Sets `tilt` on the samples of low ramps for cars: m that the deck rises for every metre to its left. fits(d): which decks.
 * Where a footway of its own lies on the edge of the roadway, that stays level, or it would rise through the paving.
 */
export function tiltDecks(decks, ground, fits) {
  const paths = decks.filter((d) => d.land && !d.rail && !fits(d));
  for (const d of decks) if (fits(d)) {
    const low = d.pts.filter((p) => p.h < LOW && !p.wet);
    const beside = low.length ? paths.filter((e) => near(d, e)) : [];
    for (const p of low) {
      if (beside.some((e) => touches(p, d.hw, e))) continue;
      // Between the edges and between places halfway to them: where a rock starts at the edge, only the first is steep.
      const slope = (r) => (ground(p.x + p.nx * r, p.z + p.nz * r) - ground(p.x - p.nx * r, p.z - p.nz * r)) / (2 * r);
      const wide = slope(d.hw), mid = slope(d.hw / 2), across = wide * mid <= 0 ? 0 : Math.abs(wide) < Math.abs(mid) ? wide : mid;
      p.tilt = Math.max(-MOST, Math.min(MOST, across)) * (1 - Math.max(0, p.h) / LOW);
    }
  }
}

const boxes = new WeakMap();
function box(d) {
  let b = boxes.get(d);
  if (!b) {
    b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of d.pts) { b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.z); b[2] = Math.max(b[2], p.x); b[3] = Math.max(b[3], p.z); }
    boxes.set(d, b);
  }
  return b;
}
function near(d, e) {
  const a = box(d), b = box(e), r = d.hw + e.hw;
  return a[0] - r < b[2] && b[0] - r < a[2] && a[1] - r < b[3] && b[1] - r < a[3];
}

/** Does deck e reach within hw of the sample p, at about its height? */
function touches(p, hw, e) {
  for (let i = 1; i < e.pts.length; i++) {
    const a = e.pts[i - 1], b = e.pts[i], dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z) < hw + e.hw && Math.abs(a.y + (b.y - a.y) * t - p.y) < 1.5) return true;
  }
  return false;
}

const TWIST = 0.05; // m from corner to corner: two triangles then stay within a quarter of that of the true surface

/** The stretch from sample a to b in as many parts as a strip `wide` m across needs: where its lean changes, it is twisted. */
export function untwisted(a, b, wide) {
  const n = Math.ceil((Math.abs((a.tilt || 0) - (b.tilt || 0)) * wide) / TWIST);
  if (n < 2) return [[a, b]];
  const at = (k) => (k === 0 ? a : k === n ? b : Object.fromEntries(['x', 'y', 'z', 'nx', 'nz', 's', 'tilt'].map((c) => [c, a[c] + ((b[c] - a[c]) * k) / n])));
  return Array.from({ length: n }, (_, k) => [at(k), at(k + 1)]);
}
