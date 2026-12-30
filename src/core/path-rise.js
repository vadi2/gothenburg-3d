// Close to a street with kerbs a cycle path lies as high as its pavement: it climbs to the dropped kerb and runs over the slabs down to the
// street's asphalt, instead of disappearing below them. Only the distance to the street counts, so that paths which meet there are level.
// In the same way it climbs to the bed of tracks that it crosses (track-beds.js).
// Asphalt and the patches in its bends (roads.js), paint (street-details.js), the bike (bike/ground.js) and people (people-floor.js) ask here. No three.js.
import { flatToXZArray } from './geo.js';
import { KERBED, noPavement, roadWidth } from './road-width.js';
import { Grid } from './spatial.js';
import { lightClass } from './light-rows.js';

const WALK = new Set(['footway', 'path', 'cycleway', 'pedestrian', 'steps', 'bridleway', 'track']); // no carriageways
const TOP = 0.095;                     // m above the path's own height: just over the dropped kerb, and over the street's edge
const UNDER = 0.035, DEEP = 0.012;     // m: at the edge of a lane without a kerb, and further in, where the path lies so far below the asphalt that it stays hidden on bumpy ground too
const BELOW = -0.02, OVERHANG = 0.6;     // m: the same in a carriageway without kerbs, as the asphalt of drives and service lanes lies lower; and m beside it, for a path that runs along it and is a little wider
const IN = -0.3, OUT = 0.05;           // m from the street's edge, between which it comes down
const PAVED = 2.3, LEVEL = 4.5;        // m from the street's edge: as far as the paving reaches, and where the path lies on the ground again
const BED = { tram: 1.5, standard_gauge: 2.1 }, FLAT = 0.4, FOOT = 2.8, ACROSS = 0.4; // m from the middle of a track to the edge of its bed; m from there: as far as a path lies as high as the bed, and on the ground again; sine of the angle from which it crosses
const LANE = 0.6, OFF = 2;             // m beside a carriageway where tracks still lie in its asphalt, without a bed (track-beds.js), and m from there until a path is as high as the bed
const EVERY = 0.35, ALONG = 1.5, FINE = 0.008; // m between two looks along the path, where it crosses a street and where it follows one, and how far from the real height a straight piece may be
const NARROW = 0.8, STONE = 0.2, UNDERLAP = 0.06; // m between a path and a kerb: more can be grass; as wide as the kerbstone, which covers a smaller gap; m that the filling reaches under the path
const LOOK = 2.5, SHORTEST = 1, BESIDE = 0.2; // m between two looks along the path, m of the shortest filling; sine of the angle up to which a street runs beside it

/** m that a path lies higher, `over` m from the street's edge. level: beside a lane without a kerb, which it meets as high as the asphalt. */
function riseAt(over, level) {
  if (level) return over < 0 ? UNDER + (DEEP - UNDER) * Math.min(1, over / IN) : (UNDER * (LEVEL - over)) / LEVEL;
  if (over >= LEVEL) return 0;
  if (over > PAVED) return (TOP * (LEVEL - over)) / (LEVEL - PAVED);
  if (over >= OUT) return TOP;
  return over > IN ? DEEP + ((TOP - DEEP) * (over - IN)) / (OUT - IN) : DEEP;
}

/** The same `over` m from the edge of a track's bed. */
const bedAt = (over) => TOP * Math.max(0, Math.min(1, (FOOT - over) / (FOOT - FLAT)));

/** segments: of roads.json. owns(s): is it drawn as a deck? Those have no kerbs here. onGround(s): where the tracks of a deck lie on the ground, as lines of x, z. hidden(x, z): does the asphalt of a junction cover paths there? */
export function pathRise(segments, owns = () => false, onGround = () => [], hidden = () => false) {
  const grid = new Grid(20), Piece = lightClass('ax', 'az', 'ux', 'uz', 'len', 'hw', 'from');
  function add(s, line, hw, bed, lane = false) {
    const m = hw + LEVEL;
    let from = 0;
    for (let i = 0; i + 3 < line.length; i += 2) {
      const ax = line[i], az = line[i + 1], bx = line[i + 2], bz = line[i + 3], len = Math.hypot(bx - ax, bz - az);
      if (len > 0.01) grid.insert(Object.assign(new Piece(ax, az, (bx - ax) / len, (bz - az) / len, len, hw, from), { bed, lane, np: s.np }), Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
      from += len;
    }
  }
  for (const s of segments) {
    if (s.tu) continue;
    if (s.t === 'rail' && s.c in BED) for (const line of owns(s) ? onGround(s) : s.br ? [] : [flatToXZArray(s.p)]) add(s, line, BED[s.c], true);
    else if (s.t === 'road' && !s.br && !WALK.has(s.c) && !owns(s)) add(s, flatToXZArray(s.p), roadWidth(s) / 2, false, !KERBED.has(s.c));
  }
  Piece.trim();
  const along = (q, ux, uz) => q.bed && Math.abs(ux * q.uz - uz * q.ux) < ACROSS; // a path beside a track stays on the ground
  function above(list, x, z, ux, uz) { // ux, uz: where the path leads
    if (hidden(x, z)) return DEEP;
    let over = LEVEL, level = false, bed = FOOT, lane = LANE + OFF, under = 0; // under: m from the edge of the part of a lane where it lies lower
    for (const q of list) {
      const dx = x - q.ax, dz = z - q.az, t = Math.max(0, Math.min(q.len, dx * q.ux + dz * q.uz)), ox = dx - q.ux * t, oz = dz - q.uz * t, far = q.hw + (q.bed ? bed : over);
      const d2 = ox * ox + oz * oz;
      if (q.bed) { if (d2 < far * far && !along(q, ux, uz)) bed = Math.sqrt(d2) - q.hw; continue; }
      if (q.lane) {
        const off = Math.sqrt(d2) - q.hw;
        lane = Math.min(lane, off);
        under = Math.min(under, off - (Math.abs(ux * q.uz - uz * q.ux) < ACROSS ? OVERHANG : 0));
        continue;
      }
      if (d2 < far * far) { over = Math.sqrt(d2) - q.hw; level = noPavement(q.np, q.from + t) > 3; }
    }
    const low = over >= OUT ? BELOW * Math.min(1, under / IN) : 0;
    const up = riseAt(over, level), rise = up + low * (1 - up / TOP);
    if (over < OUT || bed >= FOOT) return rise; // in a street the tracks lie in its asphalt
    const onBed = bedAt(bed) * (level ? Math.min(1, (over - OUT) / LEVEL) : 1) * Math.max(0, Math.min(1, (lane - LANE) / OFF));
    return onBed > 0 ? Math.max(rise, onBed) : rise;
  }
  /** m that a cycle path lies higher at x, z: a piece of it from a to b, `half` m wide to each side. As shape() lays it, straight from edge to edge. */
  function at(x, z, ax, az, bx, bz, half) {
    if (!grid.near(x, z, 2 * half).length) return 0;
    const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len, off = Math.max(-half, Math.min(half, (z - az) * ux - (x - ax) * uz));
    const edge = (o) => { const px = x - uz * (o - off), pz = z + ux * (o - off); return above(grid.at(px, pz), px, pz, ux, uz); };
    const l = edge(-half), r = edge(half);
    return l + ((r - l) * (off + half)) / (2 * half);
  }

  /** The parts of a line from x, z, len m long, that come within reach m of streets: { streets, parts: [from, to, from, to...], step }. */
  function crossed(x, z, ux, uz, len, reach) {
    const streets = new Set(), spans = [];
    let step = ALONG;
    for (let t = 0, n = Math.ceil(len / 10); t <= n; t++) for (const q of grid.near(x + (ux * len * t) / n, z + (uz * len * t) / n, 5 + reach)) {
      if (streets.has(q) || along(q, ux, uz)) continue;
      // Beside the street's line and within its length: each holds for one stretch of the path.
      const dx = x - q.ax, dz = z - q.az, side = dx * -q.uz + dz * q.ux, turn = ux * -q.uz + uz * q.ux || 1e-9, on = dx * q.ux + dz * q.uz, go = ux * q.ux + uz * q.uz;
      const span = (R) => {
        let a = Math.min((-R - side) / turn, (R - side) / turn), b = Math.max((-R - side) / turn, (R - side) / turn);
        if (Math.abs(go) > 1e-6) { const c = (-R - on) / go, d = (q.len + R - on) / go; a = Math.max(a, Math.min(c, d)); b = Math.min(b, Math.max(c, d)); } else if (on < -R || on > q.len + R) return null;
        a = Math.max(a, 0); b = Math.min(b, len);
        return a < b ? [a, b] : null;
      };
      const near = span(q.hw + LEVEL + reach);
      if (!near) continue;
      streets.add(q);
      const part = q.lane ? span(q.hw + OVERHANG + reach) : near; // further from a lane it stays as it is
      if (part) { spans.push(part); if (Math.abs(turn) > 0.2) step = EVERY; }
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
      const look = (t) => { const px = x + ux * t, pz = z + uz * t; return [t, above(streets, px - uz * h, pz + ux * h, ux, uz), above(streets, px + uz * h, pz - ux * h, ux, uz)]; };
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
  /**
   * Where a kerb runs close beside line xz of a path of this width, no grass grows between them: the paving goes up to the kerb.
   * Ribbons [{ xz, width, halves, lifts, side: 1 on the right of the path, -1 on its left }] that fill those gaps, from just under the path to the middle of the kerbstone, and end at a street that crosses.
   */
  function strips(xz, width) {
    const out = [], h = width / 2;
    let ax, az, ux, uz, len, side;
    /** The gap to the kerb t m along this piece: { x, z, gap, up }, or null if nothing is to be filled there. */
    function look(t) {
      const ox = -uz * side, oz = ux * side, ex = ax + ux * t + ox * h, ez = az + uz * t + oz * h, near = grid.at(ex, ez);
      let gap = NARROW + 0.01, level = false;
      for (const q of near) {
        if (q.bed || q.lane || Math.abs(ux * q.uz - uz * q.ux) > BESIDE) continue;
        const rx = ex - q.ax, rz = ez - q.az, s = rx * q.ux + rz * q.uz, off = rz * q.ux - rx * q.uz, far = Math.abs(off) - q.hw;
        if (s < -0.5 || s > q.len + 0.5 || far >= gap || off * (oz * q.ux - ox * q.uz) > 0) continue; // well past its end (in a bend its pieces leave a wedge), or on the other side of the path
        gap = far; level = noPavement(q.np, q.from + Math.max(0, Math.min(q.len, s))) > 3;
      }
      if (gap > NARROW || gap < STONE) return null;
      const x = ex + (ox * gap) / 2, z = ez + (oz * gap) / 2;
      for (const q of near) { // on a street, its asphalt lies there
        if (q.bed || q.lane) continue;
        const rx = x - q.ax, rz = z - q.az, s = Math.max(0, Math.min(q.len, rx * q.ux + rz * q.uz));
        if (Math.hypot(rx - q.ux * s, rz - q.uz * s) < q.hw) return null;
      }
      const mid = (gap - STONE / 2 - UNDERLAP) / 2;
      return { x: ex + ox * mid, z: ez + oz * mid, half: mid + UNDERLAP, up: riseAt(gap / 2 + OUT, level) };
    }
    for (side of [-1, 1]) {
      let row = [], from = 0, gone = 0;
      const end = (to) => {
        if (row.length > 1 && to - from >= SHORTEST) out.push({ xz: Float64Array.from(row.flatMap((p) => [p.x, p.z])), width: 2 * Math.max(...row.map((p) => p.half)), halves: row.map((p) => p.half), side, lifts: row.flatMap((p) => [p.up, p.up]) });
        row = [];
      };
      const add = (p) => { // inside a corner of the path the next point can lie behind the last
        const o = row.at(-1);
        if (!o || (p.x - o.x) * ux + (p.z - o.z) * uz > 0.1) row.push(p);
      };
      for (let i = 0; i + 3 < xz.length; i += 2) {
        ax = xz[i]; az = xz[i + 1]; ux = xz[i + 2] - ax; uz = xz[i + 3] - az; len = Math.hypot(ux, uz);
        if (len < 0.01) continue;
        ux /= len; uz /= len;
        for (let k = gone ? 1 : 0, n = Math.ceil(len / LOOK), before = 0; k <= n; k++) {
          const t = (len * k) / n, p = look(t);
          if (!p !== !row.length && k) { // it begins or ends between these two
            let on = p ? t : before, off = p ? before : t, last = p;
            for (let m = 0; m < 4; m++) { const half = (on + off) / 2, q = look(half); if (q) { on = half; last = q; } else off = half; }
            if (p) from = gone + on;
            if (last && on !== t) add(last);
            if (!p) end(gone + on);
          }
          if (p) add(p);
          before = t;
        }
        gone += len;
      }
      end(gone);
    }
    return out;
  }
  return { at, shape, strips };
}
