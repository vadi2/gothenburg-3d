// Foot and cycle bridges over streets and railways on land. The map has them as flat lines, so this works out their
// height: high enough above whatever passes below, falling away along the connected paths until it meets the ground,
// as gently as the distance to the next street junction allows. Paths are cut where a ramp starts, so that only the
// raised part becomes a deck; the rest stays an ordinary path.
import { distSqToSegment } from '../core/geo.js';

const CLEAR = { road: 4.9, rail: 6.3 }; // m from the street below to the deck (the contact wire hangs at 5.5 m)
const GENTLE = 0.07, STEEPEST = 0.2;    // slope of the ramps; a bridge that would need more stays flat
const STAIRS = 3;                       // steps climb this much faster
const STEP = 3;                         // m between samples
const REACH = 95;                       // m; the longest ramp looked at
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
const CELL = 100;

/**
 * segments, boxes: all streets and their world bounds [x0, z0, x1, z1]. Cut paths are changed in place and their
 * other parts appended to `segments`. Returns { decks: [{ s, pts: [{ x, z, y, base }] }], free(x, z, r) }, y being the
 * height of the deck and free() whether a column of radius r there stands clear of all streets.
 */
export function findFootbridges({ segments, boxes, ground, owned, widths }) {
  const walk = (s) => s.t === 'road' && WALK.has(s.c) && !s.tu;
  const level = (s) => s.lv ?? 0;

  // Only streets near a candidate matter; the city has 36,000.
  const cells = new Set(), start = [];
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (!s.br || !walk(s) || owned.has(s) || level(s) < 1) continue;
    start.push(s);
    for (let x = Math.floor((boxes[4 * i] - REACH) / CELL); x <= Math.floor((boxes[4 * i + 2] + REACH) / CELL); x++)
      for (let z = Math.floor((boxes[4 * i + 1] - REACH) / CELL); z <= Math.floor((boxes[4 * i + 3] + REACH) / CELL); z++) cells.add(x * 10007 + z);
  }
  const near = (i) => {
    for (let x = Math.floor(boxes[4 * i] / CELL); x <= Math.floor(boxes[4 * i + 2] / CELL); x++)
      for (let z = Math.floor(boxes[4 * i + 1] / CELL); z <= Math.floor(boxes[4 * i + 3] / CELL); z++) if (cells.has(x * 10007 + z)) return true;
    return false;
  };

  // Vertices of the local network, and its street and rail pieces by cell.
  const nodes = new Map(), pieces = new Map(), paths = [];
  const id = (p, i) => p[i] * 1e6 + p[i + 1];
  const node = (p, i) => { const k = id(p, i); let n = nodes.get(k); if (!n) nodes.set(k, (n = { x: p[i] / 10, z: -p[i + 1] / 10, links: [], street: false, tops: null })); return n; };
  const others = [];
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i], p = s.p;
    if (s.tu || (s.t !== 'road' && s.t !== 'rail') || s.c === 'unknown' || !near(i)) continue;
    if (walk(s) && !owned.has(s)) {
      const at = [];
      for (let k = 0; k < p.length; k += 2) at.push(node(p, k));
      const cost = s.c === 'steps' ? 1 / STAIRS : 1; // metres walked per metre of ramp
      for (let k = 1; k < at.length; k++) {
        const l = Math.hypot(at[k].x - at[k - 1].x, at[k].z - at[k - 1].z);
        at[k].links.push([at[k - 1], l / cost]); at[k - 1].links.push([at[k], l / cost]);
      }
      paths.push({ s, at, cost });
    } else others.push(s);
  }
  for (const s of others) {
    const p = s.p;
    for (let k = 0; k < p.length; k += 2) { const n = nodes.get(id(p, k)); if (n) n.street = true; } // only where a path meets it
    if (walk(s)) continue; // over water
    for (let k = 2; k < p.length; k += 2) {
      const e = { ax: p[k - 2] / 10, az: -p[k - 1] / 10, bx: p[k] / 10, bz: -p[k + 1] / 10, s, seen: null };
      for (let x = Math.floor(Math.min(e.ax, e.bx) / CELL); x <= Math.floor(Math.max(e.ax, e.bx) / CELL); x++)
        for (let z = Math.floor(Math.min(e.az, e.bz) / CELL); z <= Math.floor(Math.max(e.az, e.bz) / CELL); z++) {
          const c = x * 10007 + z; let a = pieces.get(c); if (!a) pieces.set(c, (a = [])); a.push(e);
        }
    }
  }
  const streets = (x, z) => pieces.get(Math.floor(x / CELL) * 10007 + Math.floor(z / CELL)) ?? [];

  /** Distances (m of ramp) from a spot between two vertices to all vertices around it, over paths only, up to the first beyond REACH. */
  function spread(from) {
    const dist = new Map(), queue = [...from];
    while (queue.length) {
      let b = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][1] < queue[b][1]) b = i;
      const [n, d] = queue.splice(b, 1)[0];
      if (dist.has(n)) continue;
      dist.set(n, d);
      if (!n.street && d < REACH) for (const [m, l] of n.links) if (!dist.has(m)) queue.push([m, d + l]);
    }
    return dist;
  }

  // ---------- What passes below, and how steep the way up has to be.
  const tops = []; // { s, i, t, y, half, slope, dist }
  const byStreet = new Map(paths.map((p) => [p.s, p]));
  for (const s of start) {
    const { at, cost } = byStreet.get(s), found = [];
    let beside = 0, count = 0, blocked = false;
    for (let i = 1; i < at.length && !blocked; i++) {
      const a = at[i - 1], b = at[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), seen = {};
      const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
      for (let k = 0, n = Math.max(1, Math.ceil(l / 10)); k < n; k++) {
        const x = a.x + (dx * (k + 0.5)) / n, z = a.z + (dz * (k + 0.5)) / n, list = streets(x, z);
        count++;
        // A pavement next to a road viaduct has to wait until that rises as well.
        if (list.some((e) => {
          if (!e.s.br) return false;
          const ex = e.bx - e.ax, ez = e.bz - e.az, el = Math.hypot(ex, ez) || 1;
          if (level(e.s) < level(s) || Math.abs(ex * dx + ez * dz) < 0.9 * el * l) return false;
          const t = ((x - e.ax) * ex + (z - e.az) * ez) / (el * el);
          return t > -0.1 && t < 1.1 && Math.abs((x - e.ax) * ez - (z - e.az) * ex) / el < 16;
        })) beside++;
        for (const part of [list, streets(a.x, a.z), streets(b.x, b.z)]) for (const e of part) {
          if (e.seen === seen) continue;
          e.seen = seen;
          if (Math.max(e.ax, e.bx) < x0 || Math.min(e.ax, e.bx) > x1 || Math.max(e.az, e.bz) < z0 || Math.min(e.az, e.bz) > z1 || level(e.s) >= level(s)) continue;
          const ex = e.bx - e.ax, ez = e.bz - e.az, det = dx * ez - dz * ex;
          if (!det) continue;
          const t = ((e.ax - a.x) * ez - (e.az - a.z) * ex) / det, u = ((e.ax - a.x) * dz - (e.az - a.z) * dx) / det;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          if (owned.has(e.s) || (e.s.br && level(e.s) > 0)) { blocked = true; continue; } // its own height is not known here
          const sin = Math.abs(det) / (l * Math.hypot(ex, ez));
          const w = e.s.t === 'rail' ? 3 : widths[e.s.c] ?? 4;
          found.push({ s, i, t, y: ground(a.x + dx * t, a.z + dz * t) + CLEAR[e.s.t], half: Math.min(14, (w / 2 + 1.5) / Math.max(0.3, sin)),
            dist: spread([[a, (l * t) / cost], [b, (l * (1 - t)) / cost]]) });
        }
      }
    }
    if (blocked || !found.length || beside > count * 0.3) continue;
    for (const c of found) {
      c.slope = GENTLE;
      for (const [n, d] of c.dist) if (n.street || d >= REACH) c.slope = Math.max(c.slope, (c.y - ground(n.x, n.z)) / Math.max(0.1, d - c.half));
    }
    if (found.every((c) => c.slope <= STEEPEST)) tops.push(...found);
  }
  const free = (x, z, r) => !streets(x, z).some((e) => distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < (r + (e.s.t === 'rail' ? 1.6 : (widths[e.s.c] ?? 4) / 2)) ** 2);
  if (!tops.length) return { decks: [], free };

  // ---------- Heights along every path within reach, and the cuts.
  for (const c of tops) for (const n of c.dist.keys()) (n.tops ??= []).push(c);
  const out = [];
  for (const { s, at, cost } of paths) {
    if (!at.some((n) => n.tops)) continue;
    const mine = [...new Set(at.flatMap((n) => n.tops ?? []))];
    const pts = [];
    for (let i = 0; i < at.length; i++) {
      const a = at[i], b = at[i + 1], l = b ? Math.hypot(b.x - a.x, b.z - a.z) : 0, n = b ? Math.max(1, Math.ceil(l / STEP)) : 1;
      for (let k = 0; k < n; k++) {
        const x = a.x + (b ? ((b.x - a.x) * k) / n : 0), z = a.z + (b ? ((b.z - a.z) * k) / n : 0), base = ground(x, z);
        let y = base;
        for (const c of mine) {
          let d = Math.min((c.dist.get(a) ?? Infinity) + (l * k) / n / cost, b ? (c.dist.get(b) ?? Infinity) + (l * (1 - k / n)) / cost : Infinity);
          if (c.s === s && c.i === i + 1) d = Math.min(d, (l * Math.abs(k / n - c.t)) / cost);
          y = Math.max(y, c.y - c.slope * Math.max(0, d - c.half));
        }
        pts.push({ x, z, y, base, keep: k === 0 });
      }
    }
    // Runs of raised samples, with one flat sample at either end.
    const runs = [];
    for (let i = 0; i < pts.length; i++) if (pts[i].y - pts[i].base > 0.05) {
      const r = runs[runs.length - 1];
      if (r && i - 1 <= r[1] + 1) r[1] = Math.min(pts.length - 1, i + 1); else runs.push([Math.max(0, i - 1), Math.min(pts.length - 1, i + 1)]);
    }
    if (!runs.length) continue;
    const parts = [];
    let from = 0;
    for (const [a, b] of runs) { if (a > from) parts.push([from, a, false]); parts.push([a, b, true]); from = b; }
    if (from < pts.length - 1) parts.push([from, pts.length - 1, false]);
    parts.forEach(([a, b, up], k) => {
      const own = pts.slice(a, b + 1), flat = [];
      own.forEach((p, i) => { if (p.keep || i === 0 || i === own.length - 1) flat.push(Math.round(p.x * 10), Math.round(-p.z * 10)); });
      const part = k ? { ...s } : s;
      part.p = flat;
      if (k) segments.push(part);
      if (up) out.push({ s: part, pts: own });
    });
  }
  return { decks: out, free };
}
