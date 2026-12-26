// Outlines on the ground: rings as flat arrays [x0, y0, x1, y1, ...] in metres, x east, y north.

/** Does the outline (house on the left) turn left by more than some 12 degrees at point i? */
export function outsideCorner(r, i) {
  const n = r.length, h = (i + n - 2) % n, k = (i + 2) % n;
  const ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
  return ax * by - ay * bx > 0.2 * Math.hypot(ax, ay) * Math.hypot(bx, by);
}

export function inside(ring, x, y) {
  let odd = false;
  for (let i = 0, k = ring.length - 2; i < ring.length; k = i, i += 2) {
    if (ring[i + 1] > y !== ring[k + 1] > y && x < ring[i] + (ring[k] - ring[i]) * (y - ring[i + 1]) / (ring[k + 1] - ring[i + 1])) odd = !odd;
  }
  return odd;
}
export const NO_CUTS = [0, 1], NO_GATES = [], NO_RINGS = [];

export function signedArea(r) {
  let a = 0;
  for (let i = 0, n = r.length; i < n; i += 2) { const k = (i + 2) % n; a += r[i] * r[k + 1] - r[k] * r[i + 1]; }
  return a / 2;
}

export function longest(r) {
  let most = 0;
  for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; most = Math.max(most, Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1])); }
  return most;
}

/** The way a house runs, one metre long: the side that most of the walls lie along or square to (less so the more they turn from it, up to 5 degrees), of several the longest. */
export function mainWay(r) {
  const sides = [];
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l = Math.hypot(dx, dy);
    if (l > 0.01) sides.push([dx / l, dy / l, l]);
  }
  let most = 0, way = [1, 0];
  for (const [ax, ay, long] of sides) {
    let fits = long * 0.01;
    for (const [bx, by, l] of sides) fits += l * Math.max(0, 1 - Math.min(Math.abs(ax * bx + ay * by), Math.abs(ax * by - ay * bx)) / 0.087);
    if (fits > most) { most = fits; way = [ax, ay]; }
  }
  return way;
}

export function perimeter(r) {
  let p = 0;
  for (let i = 0, n = r.length; i < n; i += 2) { const k = (i + 2) % n; p += Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]); }
  return p;
}

/** Decimetre ring -> metre ring with the wanted winding. */
export function orient(flat, ccw) {
  const n = flat.length, out = new Array(n);
  if (signedArea(flat) > 0 === ccw) for (let i = 0; i < n; i++) out[i] = flat[i] / 10;
  else for (let i = 0; i < n; i += 2) { out[i] = flat[n - 2 - i] / 10; out[i + 1] = flat[n - 1 - i] / 10; }
  return out;
}

export function isConvex(r) {
  const n = r.length;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, l = (i + 4) % n;
    if ((r[k] - r[i]) * (r[l + 1] - r[k + 1]) - (r[k + 1] - r[i + 1]) * (r[l] - r[k]) < -1e-6) return false;
  }
  return true;
}

/** Smallest rectangle aligned with one of the edges: centre, long axis, half length, half width. */
export function orientedBox(r) {
  let best = null, bestA = Infinity;
  for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n;
    let ax = r[k] - r[i], ay = r[k + 1] - r[i + 1];
    const l = Math.hypot(ax, ay);
    if (l < 1) continue;
    ax /= l; ay /= l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (let p = 0; p < n; p += 2) {
      const u = r[p] * ax + r[p + 1] * ay, v = r[p + 1] * ax - r[p] * ay;
      if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
    }
    const A = (u1 - u0) * (v1 - v0);
    if (A < bestA - 1e-6) { bestA = A; best = [ax, ay, u0, u1, v0, v1]; }
  }
  if (!best) return null;
  const [ax, ay, u0, u1, v0, v1] = best;
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
  const cx = um * ax - vm * ay, cy = um * ay + vm * ax;
  const hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
  return hu >= hv ? { cx, cy, ax, ay, hl: hu, hw: hv } : { cx, cy, ax: -ay, ay: ax, hl: hv, hw: hu };
}

/** The part of the footprint where plane i is the lowest one. */
export function clipToPlane(ring, planes, i) {
  let poly = ring;
  const p = planes[i];
  for (let k = 0; k < planes.length && poly.length; k++) {
    if (k === i) continue;
    const a = planes[k][0] - p[0], b = planes[k][1] - p[1], c = planes[k][2] - p[2];
    const out = [];
    for (let v = 0, n = poly.length; v < n; v += 2) {
      const w = (v + 2) % n;
      const d0 = a * poly[v] + b * poly[v + 1] + c, d1 = a * poly[w] + b * poly[w + 1] + c;
      if (d0 >= 0) out.push(poly[v], poly[v + 1]);
      if (d0 >= 0 !== d1 >= 0) { const s = d0 / (d0 - d1); out.push(poly[v] + (poly[w] - poly[v]) * s, poly[v + 1] + (poly[w + 1] - poly[v + 1]) * s); }
    }
    poly = out;
  }
  return poly;
}

/** Does any edge of ring `r` run the other way in `out`, its inset? */
function flips(r, out) {
  for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n;
    if ((out[k] - out[i]) * (r[k] - r[i]) + (out[k + 1] - out[i + 1]) * (r[k + 1] - r[i + 1]) < 0) return true;
  }
  return false;
}

/** Ring moved `d` metres into the solid (left of its edges), or null if an edge would flip. */
export function insetRing(r, d) {
  const n = r.length, out = new Array(n);
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n;
    let ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
    const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
    ax /= la; ay /= la; bx /= lb; by /= lb;
    const m = 1 + ax * bx + ay * by;
    if (m < 0.35) return null;
    out[i] = r[i] - ((ay + by) / m) * d;
    out[i + 1] = r[i + 1] + ((ax + bx) / m) * d;
  }
  return flips(r, out) ? null : out;
}

/** `fixed` without the walls that go straight on into a free one: a lower wing that covers only a part of a front. */
export function wholeWalls(r, fixed) {
  const n = r.length, out = { ...fixed };
  for (let turns = 0; turns < n; turns += 2) for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n, ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
    if (!out[h] !== !out[i] && ax * bx + ay * by > 0 && Math.abs(ax * by - ay * bx) < 0.2 * Math.hypot(ax, ay) * Math.hypot(bx, by)) out[h] = out[i] = 0;
  }
  return out;
}

/** `fixed` with the free walls of less than `most` metres that go straight on from one in it: the ends of two houses that stand a few metres past each other. */
export function longerWalls(r, fixed, most) {
  const n = r.length, out = { ...fixed };
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n, ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (!fixed[h] === !fixed[i] || ax * bx + ay * by < 0 || Math.abs(ax * by - ay * bx) > 0.2 * la * lb) continue;
    if ((fixed[h] ? lb : la) < most) out[h] = out[i] = 1;
  }
  return out;
}

/** insetRing() where the walls with `fixed[i]` stay where they are. Null if an edge would flip, or a corner between a fixed wall and a free one is nearly straight. With `slide` a corner halfway along a fixed wall gives way to the ones beside it. */
export function insetFree(r, d, fixed, slide) {
  const n = r.length, out = new Array(n);
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n, ax = r[i] - r[h], ay = r[i + 1] - r[h + 1], bx = r[k] - r[i], by = r[k + 1] - r[i + 1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), turn = (ax * by - ay * bx) / (la * lb), da = fixed[h] ? 0 : d, db = fixed[i] ? 0 : d;
    if (!(Math.abs(turn) > 0.2)) {
      const m = 1 + (ax * bx + ay * by) / (la * lb);
      if (da !== db || !(m > 0.35)) return null;
      out[i] = r[i] - ((ay / la + by / lb) / m) * da; out[i + 1] = r[i + 1] + ((ax / la + bx / lb) / m) * da;
      continue;
    }
    out[i] = r[i] + ((bx / lb) * da - (ax / la) * db) / turn;
    out[i + 1] = r[i + 1] + ((by / lb) * da - (ay / la) * db) / turn;
  }
  if (slide) for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n;
    if (!fixed[h] || !fixed[i]) continue;
    const ux = r[k] - r[h], uy = r[k + 1] - r[h + 1], along = (a, b) => (out[a] - out[b]) * ux + (out[a + 1] - out[b + 1]) * uy;
    const to = along(i, h) < 0 ? h : along(k, i) < 0 ? k : i;
    out[i] = out[to]; out[i + 1] = out[to + 1];
  }
  return flips(r, out) ? null : out;
}

/** As insetFree, but bays and steps in the wall of less than `jog` metres don't bend the ring inside: their corners get the point of it that lies across from them. */
export function insetPastBays(r, d, fixed, jog) {
  const n = r.length, kept = [];
  for (let i = 0; i < n; i += 2) kept.push(i);
  for (;;) {
    let least = jog, at = -1;
    for (let j = 0; j < kept.length && kept.length > 4; j++) {
      const h = kept[(j + kept.length - 1) % kept.length], i = kept[j], k = kept[(j + 1) % kept.length];
      if (fixed[(i + n - 2) % n] || fixed[i]) continue;
      const off = toSegment(r[i], r[i + 1], r[h], r[h + 1], r[k], r[k + 1]);
      if (off < least) { least = off; at = j; }
    }
    if (at < 0) break;
    kept.splice(at, 1);
  }
  const main = insetFree(kept.flatMap((i) => [r[i], r[i + 1]]), d, Object.fromEntries(kept.map((i, j) => [j * 2, fixed[i]])));
  if (!main) return null;
  const out = new Array(n);
  for (let j = 0; j < kept.length; j++) {
    const i = kept[j], k = kept[(j + 1) % kept.length], l = (j + 1) % kept.length, ax = main[j * 2], ay = main[j * 2 + 1], bx = main[l * 2] - ax, by = main[l * 2 + 1] - ay, len = bx * bx + by * by || 1;
    out[i] = ax; out[i + 1] = ay;
    for (let v = (i + 2) % n, last = 0; v !== k; v = (v + 2) % n) {
      last = Math.max(last, Math.min(1, ((r[v] - ax) * bx + (r[v + 1] - ay) * by) / len));
      out[v] = ax + bx * last; out[v + 1] = ay + by * last;
    }
  }
  return out;
}

/** The ring without corners that stand out less than `d` metres from the line between their neighbours, smallest first. */
export function withoutJogs(r, d) {
  const out = [...r];
  for (;;) {
    const n = out.length;
    let least = d, at = -1;
    for (let i = 0; i < n && n > 6; i += 2) {
      const h = (i + n - 2) % n, k = (i + 2) % n, off = toSegment(out[i], out[i + 1], out[h], out[h + 1], out[k], out[k + 1]);
      if (off < least) { least = off; at = i; }
    }
    if (at < 0) return out;
    out.splice(at, 2);
  }
}

export function toSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const s = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + dx * s - x, ay + dy * s - y);
}

/** The wall of `ring` nearest to a point, not those where `skip` is set: how far it is, and the way it runs. */
export function nearestWall(ring, x, y, skip) {
  let best = { d: Infinity };
  for (let i = 0; i < ring.length; i += 2) {
    const k = (i + 2) % ring.length, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy), d = toSegment(x, y, ring[i], ring[i + 1], ring[k], ring[k + 1]);
    if (L > 0 && d < best.d && !skip?.[i]) best = { d, dx: dx / L, dy: dy / L };
  }
  return best;
}

/** Is a circle around (x, y) wholly inside the outer ring and outside the courtyards? */
export function clearOf(rings, x, y, radius) {
  let inside = false;
  for (const r of rings) for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n, ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
    const s = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(ax + dx * s - x, ay + dy * s - y) < radius) return false;
    if (ay > y !== r[k + 1] > y && x < ax + (dx * (y - ay)) / dy) inside = !inside;
  }
  return inside;
}

/**
 * insetRing() for a ring with bays and stair towers that would fold over themselves: the inset of its plain outline, jogs of up to `jog` metres left out.
 * As many corners as the ring: those of a jog lie on the straight line behind it. Null if any of it ends up outside the walls.
 */
export function insetPlain(r, d, jog) {
  const plain = withoutJogs(r, jog), kept = plain.length < r.length ? keptOf(r, plain) : null, s = kept && insetRing(plain, d);
  const out = s && ontoPlain(r, kept, s);
  return out && staysIn(r, out, 0) ? out : null;
}

/** Which corners of the ring `plain` still has, or null. */
function keptOf(r, plain) {
  const kept = [];
  for (let i = 0, k = 0; i < r.length && k < plain.length; i += 2) if (r[i] === plain[k] && r[i + 1] === plain[k + 1]) { kept.push(i); k += 2; }
  return kept.length * 2 === plain.length ? kept : null;
}

/** `s`, the inset of the corners `kept` of a ring, with the others put on the straight lines between them */
function ontoPlain(r, kept, s) {
  const n = r.length, out = new Array(n);
  kept.forEach((i, q) => {
    const q1 = (q + 1) % kept.length, k = kept[q1], ax = s[2 * q], ay = s[2 * q + 1], bx = s[2 * q1], by = s[2 * q1 + 1];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let t = 0;
    out[i] = ax; out[i + 1] = ay;
    for (let v = (i + 2) % n; v !== k; v = (v + 2) % n) {
      t = Math.max(t, Math.min(1, ((r[v] - ax) * dx + (r[v + 1] - ay) * dy) / l2));
      out[v] = ax + dx * t; out[v + 1] = ay + dy * t;
    }
  });
  return out;
}

/** Whether the corners of `out`, and the middles between them, lie within ring `r` (outside it if it is a hole), or at most `slack` over the line. */
function staysIn(r, out, slack) {
  const n = r.length, hole = signedArea(r) < 0;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n;
    for (const t of [0, 0.5]) {
      const x = out[i] + (out[k] - out[i]) * t, y = out[i + 1] + (out[k + 1] - out[i + 1]) * t;
      if (inside(r, x, y) === hole && !(slack && near(r, x, y, slack))) return false;
    }
  }
  return true;
}

function near(r, x, y, d) {
  for (let i = 0; i < r.length; i += 2) if (toSegment(x, y, r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length]) < d) return true;
  return false;
}

/**
 * insetRing() that leaves the edges alone where another house stands against them: `joined[i]` is not 0 for the edge from corner i (see partyWalls()).
 * Small jogs are left out, as in insetPlain(), when the ring would fold over itself with them.
 */
export function insetBeside(r, d, joined) {
  for (const jog of [0, 0.5, 1, 2, 3.5]) {
    const plain = jog ? withoutJogs(r, jog) : r, kept = keptOf(r, plain);
    if (!kept) continue;
    // An edge of the plain outline is joined if most of what it replaces is.
    const move = kept.map((from, q) => (joinedShare(r, from, kept[(q + 1) % kept.length], joined) > 0.5 ? 0 : d));
    const s = insetBy(plain, move), out = s && (jog ? ontoPlain(r, kept, s) : s);
    // Along the neighbour's wall it lies on the line itself, so a little over it is no fault; an overhang (d < 0) is outside anyway.
    if (out && (d < 0 || staysIn(r, out, 0.3))) return out;
  }
  return null;
}

/** How much of the wall from corner `from` to corner `to` stands against another house, 0 to 1. */
function joinedShare(r, from, to, joined) {
  let all = 0, part = 0, v = from;
  do {
    const k = (v + 2) % r.length, l = Math.hypot(r[k] - r[v], r[k + 1] - r[v + 1]);
    all += l;
    if (joined[v]) part += l;
    v = k;
  } while (v !== to);
  return part / all;
}

/** insetRing() with a distance of its own for each edge. */
function insetBy(r, by) {
  const n = r.length, out = new Array(n);
  for (let i = 0; i < n; i += 2) {
    const h = (i + n - 2) % n, k = (i + 2) % n, la = Math.hypot(r[i] - r[h], r[i + 1] - r[h + 1]) || 1, lb = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]) || 1;
    const ax = (r[i] - r[h]) / la, ay = (r[i + 1] - r[h + 1]) / la, bx = (r[k] - r[i]) / lb, bv = (r[k + 1] - r[i + 1]) / lb, turn = ax * bv - ay * bx, p = by[h / 2], q = by[i / 2];
    // Where the two moved edges meet. At a shallow bend that would be far along the wall: there straight inwards, or, if one of the two stays, a short way along that one.
    if (Math.abs(turn) < 0.4) {
      if (ax * bx + ay * bv < 0) return null; // an edge that doubles back
      const way = turn < 0 ? -1 : 1;
      if (!p !== !q) {
        out[i] = r[i] + (bx * p - ax * q) * way; out[i + 1] = r[i + 1] + (bv * p - ay * q) * way;
      } else {
        out[i] = r[i] - ay * p; out[i + 1] = r[i + 1] + ax * p;
      }
    } else {
      out[i] = r[i] + (bx * p - ax * q) / turn; out[i + 1] = r[i + 1] + (bv * p - ay * q) / turn;
    }
  }
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n;
    if ((out[k] - out[i]) * (r[k] - r[i]) + (out[k + 1] - out[i + 1]) * (r[k + 1] - r[i + 1]) < 0) return null;
  }
  return out;
}
