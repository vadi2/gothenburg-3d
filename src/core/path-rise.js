// Close to a street with kerbs a cycle path lies as high as its pavement: it climbs to the dropped kerb and runs over the slabs down to the
// street's asphalt, instead of disappearing below them. Only the distance to the street counts, so that paths which meet there are level.
// Asphalt and the patches in its bends (roads.js), paint (street-details.js), the bike (bike/ground.js) and people (people-floor.js) ask here. No three.js.
import { noPavement, roadWidth } from './road-width.js';
import { Grid } from './spatial.js';

const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']); // streets that street-details.js gives pavements
const TOP = 0.095;                     // m above the path's own height: just over the dropped kerb, and over the street's edge
const UNDER = 0.035;                   // m: further in the path lies below the street's asphalt
const IN = -0.3, OUT = 0.05;           // m from the street's edge, between which it comes down
const PAVED = 2.3, LEVEL = 4.5;        // m from the street's edge: as far as the paving reaches, and where the path lies on the ground again
const EVERY = 0.35, ALONG = 1.5, FINE = 0.008; // m between two looks along the path, where it crosses a street and where it follows one, and how far from the real height a straight piece may be

/** m that a path lies higher, `over` m from the street's edge. level: beside a lane without a kerb, which it meets as high as the asphalt. */
function riseAt(over, level) {
  if (level) return (UNDER * (LEVEL - Math.max(0, over))) / LEVEL;
  if (over >= LEVEL) return 0;
  if (over > PAVED) return (TOP * (LEVEL - over)) / (LEVEL - PAVED);
  if (over >= OUT) return TOP;
  return over > IN ? UNDER + ((TOP - UNDER) * (over - IN)) / (OUT - IN) : UNDER;
}

/** segments: of roads.json. owns(s): is it drawn as a deck? Those have no kerbs here. */
export function pathRise(segments, owns = () => false) {
  const grid = new Grid(20);
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || s.br || !KERBED.has(s.c) || owns(s)) continue;
    const { p } = s, hw = roadWidth(s) / 2, m = hw + LEVEL;
    let from = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10, len = Math.hypot(bx - ax, bz - az);
      if (len > 0.01) grid.insert({ ax, az, ux: (bx - ax) / len, uz: (bz - az) / len, len, hw, np: s.np, from }, Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
      from += len;
    }
  }
  function above(list, x, z) {
    let over = LEVEL, level = false;
    for (const q of list) {
      const dx = x - q.ax, dz = z - q.az, t = Math.max(0, Math.min(q.len, dx * q.ux + dz * q.uz)), ox = dx - q.ux * t, oz = dz - q.uz * t, far = q.hw + over;
      const d2 = ox * ox + oz * oz;
      if (d2 < far * far) { over = Math.sqrt(d2) - q.hw; level = noPavement(q.np, q.from + t) > 3; }
    }
    return riseAt(over, level);
  }
  /** m that a cycle path lies higher at x, z: a piece of it from a to b, `half` m wide to each side. As shape() lays it, straight from edge to edge. */
  function at(x, z, ax, az, bx, bz, half) {
    if (!grid.near(x, z, 2 * half).length) return 0;
    const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len, off = Math.max(-half, Math.min(half, (z - az) * ux - (x - ax) * uz));
    const edge = (o) => { const px = x - uz * (o - off), pz = z + ux * (o - off); return above(grid.at(px, pz), px, pz); };
    const l = edge(-half), r = edge(half);
    return l + ((r - l) * (off + half)) / (2 * half);
  }

  /** The parts of a line from x, z, len m long, that come within reach m of streets: { streets, parts: [from, to, from, to...], step }. */
  function crossed(x, z, ux, uz, len, reach) {
    const streets = new Set(), spans = [];
    let step = ALONG;
    for (let t = 0, n = Math.ceil(len / 10); t <= n; t++) for (const q of grid.near(x + (ux * len * t) / n, z + (uz * len * t) / n, 5 + reach)) {
      if (streets.has(q)) continue;
      // Beside the street's line and within its length: each holds for one stretch of the path.
      const R = q.hw + LEVEL + reach, dx = x - q.ax, dz = z - q.az, side = dx * -q.uz + dz * q.ux, turn = ux * -q.uz + uz * q.ux || 1e-9, on = dx * q.ux + dz * q.uz, go = ux * q.ux + uz * q.uz;
      let a = Math.min((-R - side) / turn, (R - side) / turn), b = Math.max((-R - side) / turn, (R - side) / turn);
      if (Math.abs(go) > 1e-6) { const c = (-R - on) / go, d = (q.len + R - on) / go; a = Math.max(a, Math.min(c, d)); b = Math.min(b, Math.max(c, d)); } else if (on < -R || on > q.len + R) continue;
      a = Math.max(a, 0); b = Math.min(b, len);
      if (a < b) { streets.add(q); spans.push([a, b]); if (Math.abs(turn) > 0.2) step = EVERY; }
    }
    const parts = [];
    for (const [a, b] of spans.sort((p, q) => p[0] - q[0])) if (parts.length && a <= parts[parts.length - 1]) parts[parts.length - 1] = Math.max(parts[parts.length - 1], b); else parts.push(a, b);
    return { streets: [...streets], parts, step };
  }

  /** Line xz of a path of this width with points added where it climbs: { xz, lifts: m at the left and right edge of each point }, or null if it is level. */
  function shape(xz, width) {
    const out = [], lifts = [], h = width / 2;
    let any = false;
    for (let i = 0; i + 1 < xz.length; i += 2) {
      const x = xz[i], z = xz[i + 1], more = i + 3 < xz.length, j = more ? i : i - 2;
      const dx = xz[j + 2] - xz[j], dz = xz[j + 3] - xz[j + 1], len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
      const { streets, parts, step } = crossed(x, z, ux, uz, more ? len : 0.01, h);
      const look = (t) => { const px = x + ux * t, pz = z + uz * t; return [t, above(streets, px - uz * h, pz + ux * h), above(streets, px + uz * h, pz - ux * h)]; };
      const put = ([t, l, r]) => { out.push(x + ux * t, z + uz * t); lifts.push(l, r); if (l || r) any = true; };
      put(parts.length ? look(0) : [0, 0, 0]);
      if (more) for (let k = 0; k < parts.length; k += 2) {
        const from = parts[k], to = parts[k + 1], n = Math.ceil((to - from) / step);
        let a = look(from), last = a, lo1 = -Infinity, hi1 = Infinity, lo2 = -Infinity, hi2 = Infinity; // a: the last point put; the slopes that still fit all looks since
        if (from > 0.01) put(a);
        for (let m = 1; m <= n; m++) {
          const q = look(from + ((to - from) * m) / n);
          let d = q[0] - a[0], s1 = (q[1] - a[1]) / d, s2 = (q[2] - a[2]) / d;
          if (s1 < lo1 || s1 > hi1 || s2 < lo2 || s2 > hi2) {
            put(last); a = last; lo1 = lo2 = -Infinity; hi1 = hi2 = Infinity;
            d = q[0] - a[0]; s1 = (q[1] - a[1]) / d; s2 = (q[2] - a[2]) / d;
          }
          lo1 = Math.max(lo1, s1 - FINE / d); hi1 = Math.min(hi1, s1 + FINE / d); lo2 = Math.max(lo2, s2 - FINE / d); hi2 = Math.min(hi2, s2 + FINE / d);
          last = q;
        }
        if (to < len - 0.01) put(last);
      }
    }
    return any ? { xz: Float64Array.from(out), lifts } : null;
  }
  return { at, shape };
}
