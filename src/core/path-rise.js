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
const LEAST = 0.18, ALIKE = 0.87, STEEPEST = 1.5; // slant (m along the path for each metre across) from which its sections turn with the kerb; cosine between path and street from which it runs beside it; the most that they turn
const TURN = 0.85, STRAIGHT = 0.9;     // m that the edge of a path may run ahead for each metre along it, or sections would cross; cosine up to which the next path goes straight on
const ALIKE_WIDE = 0.05;                 // m: two paths of nearly one width can share a slanted section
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
  const grid = new Grid(20), sections = new Grid(10), ends = pathEnds(segments), Piece = lightClass('ax', 'az', 'ux', 'uz', 'len', 'hw', 'from');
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
    const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len, slanted = sections.at(x, z);
    if (slanted.length) { const up = bySections(slanted, x, z, ax, az, ux, uz, half); if (up !== null) return up; }
    const off = Math.max(-half, Math.min(half, (z - az) * ux - (x - ax) * uz));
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

  /** m along the path for each metre to its left that the kerb or the bed at x, z runs, which a path in the direction ux, uz crosses: 0 where there is none, or it runs beside the path. */
  function slantAt(list, x, z, ux, uz) {
    let over = LEVEL, best = 0;
    for (const q of list) {
      if (q.lane) continue;
      const cos = q.ux * ux + q.uz * uz, sin = q.uz * ux - q.ux * uz;
      if (Math.abs(cos) > ALIKE) continue;
      const dx = x - q.ax, dz = z - q.az, t = Math.max(0, Math.min(q.len, dx * q.ux + dz * q.uz)), off = Math.hypot(dx - q.ux * t, dz - q.uz * t) - q.hw;
      if (off < over) { over = off; best = Math.max(-STEEPEST, Math.min(STEEPEST, cos / sin)); }
    }
    return over > PAVED ? (best * (LEVEL - over)) / (LEVEL - PAVED) : best;
  }

  /** The slant at the end `row` of a path that goes on in the direction vx, vz: both paths work it out from the direction half-way between them, or a gap would stay open where they meet. */
  function sharedSlant({ x, z, ux, uz }, vx, vz) {
    const l = Math.hypot(ux + vx, uz + vz), mx = (ux + vx) / l, mz = (uz + vz) / l, slant = slantAt(grid.at(x, z), x, z, mx, mz);
    if (Math.abs(slant) <= LEAST) return 0;
    const sx = mx * slant - mz, sz = mz * slant + mx; // along the section
    return (sx * ux + sz * uz) / (sz * ux - sx * uz);
  }

  /**
   * As shape(), where the path crosses a kerb at a slant: its sections lie along the kerb there, not square to the path, or one half of it would be down in the street already while the
   * other still lies behind the kerb, and the paving comes through. slants: of each section, as slantAt() gives them. Null where it crosses nothing so.
   */
  function slanted(xz, width, spans) {
    const h = width / 2, rows = [];
    if (!spans.some((o) => o?.streets.some((q) => { const cos = Math.abs(q.ux * o.ux + q.uz * o.uz); return !q.lane && cos > LEAST && cos < ALIKE; }))) return null;
    let any = false, gone = 0;
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const x = xz[i], z = xz[i + 1], { ux, uz, len, streets, parts, step } = spans[i / 2], last = i + 5 > xz.length, at = [0];
      if (len < 1e-6) continue;
      for (let k = 0; k < parts.length; k += 2) { const n = Math.ceil((parts[k + 1] - parts[k]) / step); for (let m = 0; m <= n; m++) at.push(parts[k] + ((parts[k + 1] - parts[k]) * m) / n); }
      if (last) at.push(len);
      at.forEach((t, k) => {
        if (k && t - at[k - 1] < 0.01) { if (t < len || !last) return; rows.pop(); }
        if (t > len - 0.01 && !last) return; // the next piece begins there
        const px = x + ux * t, pz = z + uz * t, slant = streets.length ? slantAt(grid.at(px, pz), px, pz, ux, uz) : 0;
        if (Math.abs(slant) > LEAST) any = true;
        rows.push({ x: px, z: pz, ux, uz, slant, m: gone + t, corner: k === 0 || t === len });
      });
      gone += len;
    }
    if (!any || rows.length < 2) return null;
    for (const [row, way] of [[rows[0], -1], [rows.at(-1), 1]]) {
      const next = ends.next(row.x, row.z, row.ux * way, row.uz * way, width);
      row.slant = next ? sharedSlant(row, next.ux * way, next.uz * way) : 0;
    }
    const calm = (a, b) => { const most = (TURN * Math.abs(b.m - a.m)) / h; b.slant = Math.max(a.slant - most, Math.min(a.slant + most, b.slant)); };
    const from = rows[0].slant;
    for (let i = rows.length - 1; i > 0; i--) calm(rows[i], rows[i - 1]);
    if (Math.abs(rows[0].slant - from) > 1e-9 && rows.length > 2) rows[0].slant = from; // both ends stay as the next path has them
    for (let i = 1; i < rows.length - 1; i++) calm(rows[i - 1], rows[i]);
    for (const r of rows) {
      const along = r.slant * h, edge = (side) => { const px = r.x + (-r.uz * h + r.ux * along) * side, pz = r.z + (r.ux * h + r.uz * along) * side; return above(grid.at(px, pz), px, pz, r.ux, r.uz); };
      r.l = edge(1); r.r = edge(-1);
    }
    // Only the sections that a straight piece between their neighbours would miss.
    const kept = [rows[0]], fits = (p, q, next, k) => Math.abs(q.l - p.l - (next.l - p.l) * k) < FINE && Math.abs(q.r - p.r - (next.r - p.r) * k) < FINE && Math.abs(q.slant - p.slant - (next.slant - p.slant) * k) < 0.06;
    for (let a = 0, i = 1; i < rows.length; i++) {
      const next = rows[i + 1], p = rows[a];
      let keep = !next || rows[i].corner || i - a > 20;
      for (let k = i; k > a && !keep; k--) keep = !fits(p, rows[k], next, (rows[k].m - p.m) / (next.m - p.m));
      if (keep) { kept.push(rows[i]); a = i; }
    }
    for (let i = 1; i < kept.length; i++) {
      const a = kept[i - 1], b = kept[i], m = h * (1 + STEEPEST);
      if (a.slant || b.slant) sections.insert({ a, b, h }, Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m);
    }
    return { xz: Float64Array.from(kept.flatMap((r) => [r.x, r.z])), lifts: kept.flatMap((r) => [r.l, r.r]), slants: kept.map((r) => r.slant) };
  }
  /** at() where the sections of the path from ax, az in the direction ux, uz are slanted: as high as it is laid. Null where they are not. */
  function bySections(list, x, z, ax, az, ux, uz, half) {
    for (const { a, b, h } of list) {
      if (Math.abs(h - half) > 0.01 || Math.abs((a.x - ax) * uz - (a.z - az) * ux) > 0.05 || Math.abs((b.x - ax) * uz - (b.z - az) * ux) > 0.05) continue;
      const len = Math.hypot(b.x - a.x, b.z - a.z), vx = (b.x - a.x) / len, vz = (b.z - a.z) / len;
      const dx = x - a.x, dz = z - a.z, off = Math.max(-h, Math.min(h, dz * vx - dx * vz)), k = (dx * vx + dz * vz - a.slant * off) / (len + (b.slant - a.slant) * off); // off: to the left
      if (k < -1e-6 || k > 1 + 1e-6) continue;
      const l = a.l + (b.l - a.l) * k, r = a.r + (b.r - a.r) * k;
      return r + ((l - r) * (off + h)) / (2 * h);
    }
    return null;
  }

  /** Line xz of a path of this width with points added where it climbs: { xz, lifts: m at the left and right edge of each point, slants: see slanted() }, or null if it is level. */
  function shape(xz, width) {
    const out = [], lifts = [], h = width / 2, spans = [];
    for (let i = 0; i + 1 < xz.length; i += 2) {
      const more = i + 3 < xz.length, j = more ? i : i - 2, dx = xz[j + 2] - xz[j], dz = xz[j + 3] - xz[j + 1], len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
      spans.push({ ux, uz, len, ...crossed(xz[i], xz[i + 1], ux, uz, more ? len : 0.01, h) });
    }
    const turned = slanted(xz, width, spans);
    if (turned) return turned;
    let any = false;
    for (let i = 0; i + 1 < xz.length; i += 2) {
      const x = xz[i], z = xz[i + 1], more = i + 3 < xz.length, { ux, uz, len, streets, parts, step } = spans[i / 2];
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

/**
 * Where cycle paths end on the map: next(x, z, ux, uz, width): the direction { ux, uz } in which another path takes over the slanted section of one of this width that arrives there in the direction ux, uz.
 * Null where the section has to be square: nothing goes straight on there, or a deck, a tunnel or a path of another width.
 */
function pathEnds(segments) {
  const nodes = new Map(), key = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`;
  for (const s of segments) if (s.t === 'road' && (s.c === 'cycleway' || (s.c === 'path' && s.w))) {
    const { p } = s, n = p.length;
    for (const [i, j] of [[0, 2], [n - 2, n - 4]]) {
      const k = key(p[i] / 10, -p[i + 1] / 10), dx = p[j] - p[i], dz = p[i + 1] - p[j + 1], len = Math.hypot(dx, dz) || 1, arm = { ux: dx / len, uz: dz / len, onGround: !s.br && !s.tu, width: roadWidth(s) };
      if (nodes.has(k)) nodes.get(k).push(arm); else nodes.set(k, [arm]);
    }
  }
  return { next(x, z, ux, uz, width) {
    const on = (nodes.get(key(x, z)) ?? []).filter((a) => a.ux * ux + a.uz * uz > STRAIGHT);
    return on.length === 1 && on[0].onGround && Math.abs(on[0].width - width) < ALIKE_WIDE ? on[0] : null;
  } };
}
