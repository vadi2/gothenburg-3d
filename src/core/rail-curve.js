// Tracks on bridges are mapped as straight pieces, but their rails are one curve through the points of the map. On the ground street-wear.js does the same.
const STEP = 1.5, KEEP = 0.003; // m between samples in a bend; a piece that leans less than this at both ends (m per m) stays as it is
const keyOf = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`;
const LEAN = 0.35;

/** The ends of all tram tracks: place -> [direction away from there, track]. */
export function trackEnds(segments) {
  const ends = new Map();
  const add = (x, z, tx, tz, s) => {
    const l = Math.hypot(tx - x, tz - z), k = keyOf(x, z);
    if (l > 0) (ends.get(k) ?? ends.set(k, []).get(k)).push([(tx - x) / l, (tz - z) / l, s]);
  };
  for (const s of segments) {
    if (s.t !== 'rail' || s.c !== 'tram') continue;
    const p = s.p, n = p.length;
    add(p[0] / 10, -p[1] / 10, p[2] / 10, -p[3] / 10, s);
    add(p[n - 2] / 10, -p[n - 1] / 10, p[n - 4] / 10, -p[n - 3] / 10, s);
  }
  return ends;
}

/** The samples pts of the deck of track s, moved onto the curve, with more of them where it bends. */
export function bendRails(pts, s, ends) {
  const corners = new Set();
  for (let i = 2; i < s.p.length - 2; i += 2) corners.add(keyOf(s.p[i] / 10, -s.p[i + 1] / 10));
  const nodes = [];
  for (let i = 0; i < pts.length; i++) if (i === 0 || i === pts.length - 1 || corners.has(keyOf(pts[i].x, pts[i].z))) nodes.push(i);
  const way = nodes.slice(1).map((j, k) => { // of the pieces between them
    const a = pts[nodes[k]], b = pts[j], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return { l, ux: (b.x - a.x) / l, uz: (b.z - a.z) / l };
  });
  // The direction of the rails at an end: the straightest way on.
  const beyond = (p, w, out) => {
    let best = 0.94, on = null; // cosine: a sharper turn than 20 degrees is no way through
    for (const [ux, uz, o] of ends.get(keyOf(p.x, p.z)) ?? []) {
      const c = out * (ux * w.ux + uz * w.uz);
      if (o !== s && c > best) { best = c; on = { ux: out * ux, uz: out * uz }; }
    }
    return on;
  };
  const lean = (w, o) => { // how far the way halfway between w and o runs to the left of w, per metre
    const tx = w.ux + o.ux, tz = w.uz + o.uz, along = tx * w.ux + tz * w.uz;
    return along > 0 ? Math.max(-LEAN, Math.min(LEAN, (tz * w.ux - tx * w.uz) / along)) : 0;
  };
  const out = [pts[0]], last = way.length - 1;
  const first = last < 0 ? null : beyond(pts[0], way[0], -1), next = last < 0 ? null : beyond(pts[pts.length - 1], way[last], 1);
  way.forEach((w, k) => {
    const before = way[k - 1] ?? first, after = way[k + 1] ?? next;
    let a = before && lean(w, before), b = after && lean(w, after);
    a ??= -(b ?? 0); b ??= -a;
    const i0 = nodes[k], i1 = nodes[k + 1], bent = Math.abs(a) + Math.abs(b) > KEEP, from = pts[i0];
    for (let i = i0; i < i1; i++) {
      const p = pts[i], q = pts[i + 1], n = bent ? Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / STEP)) : 1;
      for (let j = 1; j <= n; j++) {
        if (!bent) { out.push(q); continue; }
        const m = j / n, mix = (key) => p[key] + (q[key] - p[key]) * m, x = mix('x'), z = mix('z');
        const f = ((x - from.x) * w.ux + (z - from.z) * w.uz) / w.l, off = w.l * f * (1 - f) * (a * (1 - f) - b * f);
        out.push({ ...(j < n ? p : q), x: x - w.uz * off, z: z + w.ux * off, y: mix('y'), s: mix('s'), nx: mix('nx'), nz: mix('nz'), tilt: p.tilt + (q.tilt - p.tilt) * m });
      }
    }
  });
  // Across the curve, not across the straight pieces; to the same side as before. Where the track goes on, across the way that both have in common there.
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], [w, o] = !i ? [way[0], first] : i === out.length - 1 ? [way[last], next] : [];
    const dx = o ? w.ux + o.ux : b.x - a.x, dz = o ? w.uz + o.uz : b.z - a.z, l = Math.hypot(dx, dz);
    if (!l) return p;
    const nx = -dz / l, nz = dx / l, side = nx * p.nx + nz * p.nz < 0 ? -1 : 1;
    return { ...p, nx: nx * side, nz: nz * side };
  });
}
