// A hipped roof over any outline: all slopes equally steep, ridges along the middle of every wing, valleys in the corners of a yard.
import { inside, signedArea } from './shapes.js';

const NEAR = 1e-4, FLAT = 2e-7; // metres; two walls whose directions add up to less than this (0.04 degrees off) face each other

/**
 * The slopes over `rings` (the outer one anticlockwise, yards clockwise), or null if the outline is too crooked for it or a ridge further than `widest` from its wall:
 * { faces: [[x, y, d, x, y, d, ...]], u: [[dx, dy]] the direction of the wall below each face, depth }. d: how far a point is from that wall, so
 * its height is d times the slope of the roof. All walls move inwards at the same speed; where a wall shrinks to nothing or a corner
 * runs into another wall, a ridge or a valley ends (the "straight skeleton" of the outline).
 */
export function hipRoof(rings, widest = 200) {
  const nodes = new Set(), faces = [], u = [];
  let now = 0, area = 0, got = 0;
  const emit = (e, pts) => {
    const f = [];
    for (const p of pts.reverse()) if (!f.length || Math.hypot(p[0] - f[f.length - 3], p[1] - f[f.length - 2]) > NEAR) f.push(p[0], p[1], p[2]);
    if (f.length > 3 && Math.hypot(f[0] - f[f.length - 3], f[1] - f[f.length - 2]) <= NEAR) f.length -= 3;
    if (f.length < 9) return;
    let a = 0;
    for (let i = 0, n = f.length; i < n; i += 3) { const k = (i + 3) % n; a += f[i] * f[k + 1] - f[k] * f[i + 1]; }
    got += a / 2;
    if (Math.abs(a) > 0.01) { faces.push(f); u.push([e.dx, e.dy]); }
  };
  /** How a corner moves, given the walls on both sides of it. */
  const aim = (v) => {
    const a = v.prev.wall, b = v.wall, m = 1 + a.dx * b.dx + a.dy * b.dy;
    v.stuck = m < FLAT;
    v.vx = v.stuck ? 0 : -(a.dy + b.dy) / m; v.vy = v.stuck ? 0 : (a.dx + b.dx) / m;
    v.reflex = !v.stuck && a.dx * b.dy - a.dy * b.dx < -1e-6;
  };
  const pos = (v) => [v.x, v.y, now];
  const link = (a, b) => { a.next = b; b.prev = a; };

  for (const ring of rings) {
    area += signedArea(ring);
    const r = [];
    for (let i = 0; i < ring.length; i += 2) if (!r.length || Math.hypot(ring[i] - r[r.length - 1][0], ring[i + 1] - r[r.length - 1][1]) > 0.02) r.push([ring[i], ring[i + 1]]);
    while (r.length > 1 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) <= 0.02) r.pop();
    if (r.length < 3) return null;
    const loop = r.map(([x, y]) => ({ x, y }));
    loop.forEach((v, i) => {
      const w = loop[(i + 1) % loop.length], L = Math.hypot(w.x - v.x, w.y - v.y);
      link(v, w);
      v.wall = { dx: (w.x - v.x) / L, dy: (w.y - v.y) / L };
      v.left = [[v.x, v.y, 0]]; v.right = [[w.x, w.y, 0]]; // the paths of the two corners of the wall that starts here
      nodes.add(v);
    });
    loop.forEach(aim);
  }

  for (let turn = nodes.size * 6 + 20; nodes.size; turn--) {
    if (!turn) return null;
    // The next thing to happen: the wall from `at` to at.next is gone, or the corner `at` runs into the wall from `hit` on.
    let soon = Infinity, at = null, hit = null;
    for (const v of nodes) {
      const w = v.next, { dx, dy } = v.wall, L = (w.x - v.x) * dx + (w.y - v.y) * dy, rate = (w.vx - v.vx) * dx + (w.vy - v.vy) * dy;
      const t = L <= NEAR || v.next.next === v ? 0 : v.stuck || w.stuck ? Infinity : rate < -1e-9 ? L / -rate : Infinity;
      if (t < soon) { soon = t; at = v; hit = null; }
      if (v.stuck) { // two walls have met along a line: the shorter one ends here
        const back = Math.hypot(v.x - v.prev.x, v.y - v.prev.y), on = Math.hypot(w.x - v.x, w.y - v.y);
        if (soon > 0) { soon = 0; at = back < on ? v.prev : v; hit = null; }
      }
    }
    if (soon > 0) for (const v of nodes) {
      if (!v.reflex) continue;
      for (const a of nodes) {
        if (a === v || a.next === v || a === v.prev) continue;
        const b = a.next, { dx, dy } = a.wall, D = (v.y - a.y) * dx - (v.x - a.x) * dy, speed = 1 - (v.vy * dx - v.vx * dy);
        if (D < -NEAR || speed < 1e-6) continue;
        const t = Math.max(0, D / speed);
        if (t >= soon) continue; // most of them
        const x = v.x + v.vx * t, y = v.y + v.vy * t;
        if ((x - a.x - a.vx * t) * dx + (y - a.y - a.vy * t) * dy < -NEAR || (b.x + b.vx * t - x) * dx + (b.y + b.vy * t - y) * dy < -NEAR) continue;
        soon = t; at = v; hit = a;
      }
    }
    if (!at || now + soon > widest) return null;
    if (soon > 0) { now += soon; for (const v of nodes) { v.x += v.vx * soon; v.y += v.vy * soon; } }
    if (hit) {
      // The house falls into two parts here, or two walls round a yard become one.
      const a = hit, b = a.next, v = at, p = pos(v), end = pos(b), from = pos(a);
      emit(a.wall, [...a.left, from, end, ...a.right.reverse()]);
      const one = { x: v.x, y: v.y, wall: a.wall, left: [p], right: [end] }, two = { x: v.x, y: v.y, wall: v.wall, left: [...v.left, p], right: v.right };
      a.left = [from]; a.right = [p]; v.prev.right.push(p);
      link(v.prev, one); link(one, b); link(two, v.next); link(a, two);
      nodes.delete(v); nodes.add(one); nodes.add(two);
      for (const q of [one, two, a, b, one.prev, two.next]) aim(q);
    } else {
      const v = at, w = v.next, p = v.stuck && !w.stuck ? pos(w) : pos(v), q = pos(w);
      emit(v.wall, [...v.left, pos(v), q, ...v.right.reverse()]);
      if (w.next === v) { // nothing left between two walls
        emit(w.wall, [...w.left, q, pos(v), ...w.right.reverse()]);
        nodes.delete(v); nodes.delete(w);
        continue;
      }
      if (!v.stuck && !w.stuck) { p[0] = (v.x + w.x) / 2; p[1] = (v.y + w.y) / 2; }
      const m = { x: p[0], y: p[1], wall: w.wall, left: [...w.left, q, p], right: w.right };
      v.prev.right.push(pos(v), p);
      link(v.prev, m); link(m, w.next);
      nodes.delete(v); nodes.delete(w); nodes.add(m);
      aim(m); aim(m.prev); aim(m.next);
    }
  }
  return Math.abs(got - area) < 0.02 * area && faces.length ? { faces, u, depth: now } : null;
}

/** The ridges of such a roof, level or nearly so, as [x, y, x, y, how far each end lies below the highest one]. A block of one depth has them all the way round its yard. */
export function ridgesOf({ faces, u: walls, slope, depth }) {
  const out = [];
  for (const f of faces) for (let i = 0, n = f.length; i < n; i += 3) {
    const k = (i + 3) % n, [x, y, d, u, v, e] = [f[i], f[i + 1], f[i + 2], f[k], f[k + 1], f[k + 2]], L = Math.hypot(u - x, v - y);
    if (Math.min(d, e) < 0.8 || L < 2 || Math.abs(d - e) > L * 0.1) continue; // the foot, too short, or a hip or a valley
    if (!out.some((r) => Math.hypot(r[0] + r[2] - x - u, r[1] + r[3] - y - v) < 0.5)) out.push([x, y, u, v, slope * (depth - d), slope * (depth - e)]); // both slopes have it
  }
  if (out.length) return out;
  // Four slopes that meet in a point: half a metre to both sides of it.
  let top = [0, 0, -1], along = walls[0];
  for (const [i, f] of faces.entries()) for (let k = 0; k < f.length; k += 3) if (f[k + 2] > top[2]) { top = [f[k], f[k + 1], f[k + 2]]; along = walls[i]; }
  const down = slope * (depth - top[2]);
  return [[top[0] - along[0] / 2, top[1] - along[1] / 2, top[0] + along[0] / 2, top[1] + along[1] / 2, down, down]];
}

/** How far such a roof lies below its highest ridge at x, y; null beside it. */
export function hipBelow({ faces, u: walls, slope, depth }, x, y) {
  const i = faces.findIndex((f) => inside(f.filter((_, q) => q % 3 < 2), x, y));
  if (i < 0) return null;
  const [px, py, d] = faces[i], [dx, dy] = walls[i];
  return slope * (depth - d - (y - py) * dx + (x - px) * dy);
}
