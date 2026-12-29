// A footway of its own that lies on a ramp for cars, along its edge or across it: paving and asphalt are at the same height
// there, or nearly, and came through each other in patches. The paving ends where the roadway begins. No three.js.

const SAME = 1;     // m between the two: further apart, one passes over the other
const STEP = 0.5;   // m along the footway from one cut to the next
const KEEP = 1.3;   // m of a footway along the edge of a roadway that stay, a kerb higher, where the roadway is drawn over nearly all of it
const KERB = 0.08;
const SLIVER = 0.2; // m: paving narrower than this is left out
const LOW = 1.5;    // m: a footway higher than this passes over a street, and does not end at it

/** Returns cuts(a, b, hw): for the stretch a to b of a footway its parts [{ a, b, free: [[r, l, r2, l2, up], …] }], or null where no
 *  roadway touches it. free: from the right edge to the left edge at a and at b, m to the left of the middle, and how far above it.
 *  wide: m to look to each side, the footway itself is hw. roads: decks for cars. inStreet(x, z): is that on a street on the ground? */
export function besideRoads(roads, inStreet) {
  const list = roads.map((d) => {
    const box = [Infinity, Infinity, -Infinity, -Infinity], pts = d.drawn ?? d.pts;
    for (const p of pts) { box[0] = Math.min(box[0], p.x); box[1] = Math.min(box[1], p.z); box[2] = Math.max(box[2], p.x); box[3] = Math.max(box[3], p.z); }
    return { pts, hw: d.hw, box };
  });
  // Where the line across the footway at p runs over roadways, as [from, to] in m to its left.
  const taken = (p, hw, near, own) => {
    const out = [];
    for (const { pts, hw: wide } of near) for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
      if (!a.piece || l < 0.01) continue;
      const ux = dx / l, uz = dz / l, x = p.x - a.x, z = p.z - a.z;
      let from = -hw, to = hw;
      // Along the roadway between its ends, a little more for the wedge at bends; across it between its edges.
      for (const [at, by, low, high] of [[x * ux + z * uz, p.nx * ux + p.nz * uz, -0.15, l + 0.15], [x * uz - z * ux, p.nx * uz - p.nz * ux, -wide, wide]]) {
        if (Math.abs(by) < 1e-6) { if (at < low || at > high) to = -Infinity; continue; }
        const s = (low - at) / by, t = (high - at) / by;
        from = Math.max(from, Math.min(s, t)); to = Math.min(to, Math.max(s, t));
      }
      if (to - from < 0.01) continue;
      const o = (from + to) / 2, t = Math.max(0, Math.min(1, ((x + p.nx * o) * ux + (z + p.nz * o) * uz) / l));
      const y = a.y + (b.y - a.y) * t;
      if (Math.abs(y - p.y) >= SAME) continue;
      let up = 0;
      // Side by side, its middle well to one side: the other edge of the footway stays.
      const middle = -(x * uz - z * ux) / (p.nx * uz - p.nz * ux);
      if (Math.abs(p.nx * ux + p.nz * uz) < 0.3 && Math.abs(middle) > wide / 2) {
        const left = middle < 0, over = left ? to - (own - KEEP) : KEEP - own - from;
        if (over > 0 && (left ? from : -to) < own - KEEP) { if (left) to -= over; else from += over; up = Math.max(0, y - p.y + KERB); }
      }
      out.push([from, to, up]);
    }
    return out.sort((s, t) => s[0] - t[0]);
  };
  const free = (p, hw, near, own) => {
    const out = [], all = taken(p, hw, near, own), up = Math.max(0, ...all.map((t) => t[2]));
    // What is left beyond a roadway, clear of the footway itself, closes a gap there, up to the street that the ramp comes down to: it would hang over it.
    // If nothing is left of it, it stays as a part without width, for the one at the next cut to run into.
    const street = (o) => p.h < LOW && inStreet(p.x + p.nx * o, p.z + p.nz * o);
    const add = (r, l) => {
      if (l - r <= SLIVER) return;
      const [from, to] = [r, l];
      if (from >= own) while (l > r && street(l)) l = Math.max(from, l - 0.1); else if (to <= -own) while (l > r && street(r)) r = Math.min(to, r + 0.1);
      out.push([r, l, up]);
    };
    let at = -hw;
    for (const [from, to] of all) { add(at, from); at = Math.max(at, to); }
    add(at, hw);
    return out;
  };
  return (a, b, hw, own = hw) => {
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
    const near = list.filter(({ box, hw: w }) => box[0] < x1 + w + hw && box[2] > x0 - w - hw && box[1] < z1 + w + hw && box[3] > z0 - w - hw);
    if (!near.length) return null;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / STEP));
    const at = (k) => (k === 0 ? a : k === n ? b : { ...a, ...Object.fromEntries(['x', 'y', 'z', 'nx', 'nz', 's', 'tilt'].map((c) => [c, (a[c] || 0) + (((b[c] || 0) - (a[c] || 0)) * k) / n])) });
    const cut = Array.from({ length: n + 1 }, (_, k) => { const p = at(k); return { p, free: free(p, hw, near, own) }; });
    const whole = (f) => f.length === 1 && f[0][0] === -hw && f[0][1] === hw;
    if (cut.every((c) => whole(c.free))) return null;
    return cut.slice(1).map((c, k) => {
      const f = cut[k].free, g = c.free;
      // As many parts at both ends: each runs over into its own. Otherwise what is free at the end with the fewest.
      const parts = f.length === g.length ? f.map(([r, l, up], i) => [r, l, g[i][0], g[i][1], Math.max(up, g[i][2])]) : (f.length < g.length ? f : g).map(([r, l, up]) => [r, l, r, l, up]);
      return { a: cut[k].p, b: c.p, free: parts };
    });
  };
}
