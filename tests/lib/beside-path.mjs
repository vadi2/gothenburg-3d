// For cyclists.mjs, which also hands it to the page as text, and cyclist-rules.mjs: so it uses nothing from outside.
/** Metres that r is beside the path it rides, less than 0 on it, and whether it is on the left half of one where there is a right one: of the piece that r is on, not of one that ended behind r. */
export function beside(r) {
  let best = Infinity, left = false, past = Infinity, near = Infinity;
  for (const { xz, mid, half, base } of r.route.slice(0, 4)) for (let k = 0; k + 3 < xz.length; k += 2) {
    const [ax, az, bx, bz] = xz.subarray(k, k + 4), l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l;
    const on = (r.x - ax) * ux + (r.z - az) * uz, t = Math.max(0, Math.min(l, on)), d = Math.hypot(r.x - ax - ux * t, r.z - az - uz * t) - Math.abs(mid) - half, beyond = Math.abs(on - t);
    best = Math.min(best, d);
    if (d <= 0.5 && (beyond < past || (beyond === past && d < near))) { past = beyond; near = d; left = base > mid && (r.z - az) * ux - (r.x - ax) * uz < mid - 0.2; }
  }
  return [best, left];
}
