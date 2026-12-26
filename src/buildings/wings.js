// Roofs over a T, an L or a cross: every wing has a ridge of its own, and the lower ones run in under the highest. For looks with `wings`, and for `b.gables` (gables.js).
// Plain geometry, metres, x east and y north. Heights are above the eaves.
import { inside, orientedBox, toSegment } from './shapes.js';
import { edgeCuts, hipEnd, roofAt, roofPlanes } from './roofs.js';

const JOG = 1.4, THIN = 3.5, LEFT = 0.04, MOST = 4, MISFIT = 0.13, BEYOND = 1.5; // m: smaller steps in the outline count as straight, and no wing is narrower; stop looking for wings when so small a part of the plan is left; how much of the plan may be without a roof or the roof without a plan; how far outside the house a corner of a wing may lie

/** The lines along one direction on which corners of the outline lie; those close together are one, the outermost where it is the edge. */
function lines(at) {
  const s = [...at].sort((p, q) => p - q), groups = [[s[0]]];
  for (const v of s.slice(1)) if (v - groups.at(-1).at(-1) < JOG) groups.at(-1).push(v); else groups.push([v]);
  return groups.map((g, i) => (i === 0 ? g[0] : i === groups.length - 1 ? g.at(-1) : g.reduce((p, q) => p + q) / g.length));
}

/**
 * The wings of an outline, the main one first, as { cx, cy, ax, ay, hl, hw, ring, planes, rise }; null where the plan is no sum of rectangles.
 * `pitch`: rise per metre, less where a side wing would stand higher than the main one; `shape` as in roofPlanes().
 */
export function wingsOf(outer, pitch, shape) {
  const frame = orientedBox(outer);
  if (!frame) return null;
  const { ax, ay } = frame, us = [], vs = [];
  for (let i = 0; i < outer.length; i += 2) { us.push(outer[i] * ax + outer[i + 1] * ay); vs.push(outer[i + 1] * ax - outer[i] * ay); }
  const U = lines(us), V = lines(vs), across = U.length - 1, along = V.length - 1;
  if (across < 1 || along < 1) return null;
  const full = [], todo = [];
  let area = 0;
  const size = (i, k) => (U[i + 1] - U[i]) * (V[k + 1] - V[k]);
  for (let i = 0; i < across; i++) for (let k = 0; k < along; k++) {
    const u = (U[i] + U[i + 1]) / 2, v = (V[k] + V[k + 1]) / 2, on = inside(outer, u * ax - v * ay, u * ay + v * ax);
    full.push(on); todo.push(on);
    if (on) area += size(i, k);
  }
  let left = area;
  const out = [];
  while (left > area * LEFT && out.length < MOST) {
    // The rectangle that covers most of what has no roof yet; it may run through what has one.
    let best = null, most = 0;
    for (let i0 = 0; i0 < across; i0++) for (let i1 = i0; i1 < across; i1++) for (let k0 = 0; k0 < along; k0++) for (let k1 = k0; k1 < along; k1++) {
      if (Math.min(U[i1 + 1] - U[i0], V[k1 + 1] - V[k0]) < THIN) continue;
      let sum = 0, whole = true;
      for (let i = i0; i <= i1 && whole; i++) for (let k = k0; k <= k1; k++) { const c = i * along + k; if (!full[c]) { whole = false; break; } if (todo[c]) sum += size(i, k); }
      if (whole && sum > most + 0.01) { most = sum; best = [i0, i1, k0, k1]; }
    }
    if (!best) break;
    const [i0, i1, k0, k1] = best;
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) todo[i * along + k] = false;
    left -= most;
    let box = [U[i0], U[i1 + 1], V[k0], V[k1 + 1]], turned = box[3] - box[2] > box[1] - box[0];
    const main = out[0];
    let cut = 0; // the end of a side wing that lies under the main ridge: 1 the far one along its ridge, -1 the near one
    if (main) {
      // A side wing starts under the ridge of the main one; its own runs across, unless the two lie side by side.
      const m = main.turned ? [box[0], box[1], main.box[0], main.box[1]] : [box[2], box[3], main.box[2], main.box[3]], mid = (m[2] + m[3]) / 2, o = main.turned ? 0 : 2;
      const before = m[0] < m[2] - 0.1, after = m[1] > m[3] + 0.1;
      if (before && !after && m[1] > m[2] - 0.1) { box[o + 1] = mid; turned = !main.turned; cut = 1; }
      else if (after && !before && m[0] < m[3] + 0.1) { box[o] = mid; turned = !main.turned; cut = -1; }
      else if (before && after) turned = !main.turned;
    }
    const [u0, u1, v0, v1] = box, u = (u0 + u1) / 2, v = (v0 + v1) / 2, hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
    const w = { cx: u * ax - v * ay, cy: u * ay + v * ax, ax: turned ? -ay : ax, ay: turned ? ax : ay, hl: turned ? hv : hu, hw: turned ? hu : hv, box, turned };
    w.rise = Math.min(w.hw * pitch, main?.rise ?? Infinity);
    w.planes = roofPlanes(shape, w, w.rise);
    if (cut && (shape === 'hipped' || shape === 'half_hipped')) {
      // No hip there where the main roof covers that end: the ridge runs on into it, and stops at its far slope.
      const k = cut > 0 ? 2 : 3, open = w.planes.filter((_, i) => i !== k), at = (s) => [w.cx + w.ax * cut * w.hl - w.ay * s * w.hw, w.cy + w.ay * cut * w.hl + w.ax * s * w.hw];
      if ([-0.9, -0.5, 0, 0.5, 0.9].every((s) => roofAt(main.planes, ...at(s)) > roofAt(open, ...at(s)) - 0.1)) {
        const [p, q] = main.planes, far = ((p[0] - q[0]) * w.ax + (p[1] - q[1]) * w.ay) * cut < 0 ? p : q;
        w.planes[k] = [far[0], far[1], far[2] - 0.02];
      }
    }
    out.push(w);
  }
  return misfit(outer, out) > MISFIT ? null : out;
}

/**
 * Wings that meet at corners of any angle: the free end of the first ridge, the points where one ridge meets the next, the free end of the last, [x, y] each; and half their width.
 * Each runs on past the corner and ends there under the outer slope of the other: a hip on the outside, a valley in the yard, plain gables at the free ends, or with `hips` hips there too, [0, 1]: only at the last.
 */
export function turnedWings(turn, pitch, hips) {
  const points = turn.slice(0, -1), hw = turn.at(-1), rise = hw * pitch, last = points.length - 2;
  const ways = points.slice(1).map((q, i) => { // the last one runs from its free end to its corner, the others on along the line
    const [from, to] = i === last ? [q, points[i]] : [points[i], q], d = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return { from, ax: (to[0] - from[0]) / d, ay: (to[1] - from[1]) / d, d, on: i === last ? -1 : 1 };
  });
  const past = ways.slice(1).map((w, i) => { const v = ways[i], cos = -(v.ax * w.ax + v.ay * w.ay) * v.on * w.on; return hw * Math.max(1, 1 + cos) / Math.sqrt(1 - cos * cos); });
  const wings = ways.map(({ from, ax, ay, d }, i) => {
    const back = i && i < last ? past[i - 1] : 0, hl = (back + d + past[Math.min(i, last - 1)]) / 2, w = { cx: from[0] + ax * (hl - back), cy: from[1] + ay * (hl - back), ax, ay, hl, hw, rise };
    return { ...w, planes: roofPlanes('gabled', w, rise) };
  });
  // Just under the slope it ends in, or the two flicker.
  const end = (w, way, next) => { const [x, y, up] = next.planes.find((p) => (p[0] * w.ax + p[1] * w.ay) * way < 0); return [x, y, up - 0.02]; };
  const ends = wings.map((w, i) => [i < last && end(w, 1, wings[i + 1]), i && end(w, i === last ? 1 : -1, wings[i - 1])].filter(Boolean));
  wings.forEach((w, i) => w.planes.push(...ends[i]));
  const [first, final = first] = [hips].flat();
  for (const [w, tip, hip] of [[wings[0], points[0], first], [wings[last], points[last + 1], final]]) if (hip) w.planes.push(hipEnd(w, rise, tip));
  return wings;
}

/** The part of the plan without a roof plus the roof beyond the plan, against the plan, counted on a grid of one metre. */
function misfit(outer, wings) {
  const xs = outer.filter((_, i) => !(i & 1)), ys = outer.filter((_, i) => i & 1);
  let plan = 0, wrong = 0;
  for (let x = Math.min(...xs) - 2.5; x < Math.max(...xs) + 3; x++) for (let y = Math.min(...ys) - 2.5; y < Math.max(...ys) + 3; y++) {
    const on = inside(outer, x, y), roofed = wings.some((w) => over(w, x, y, 0));
    if (on) plan++;
    if (on !== roofed) wrong++;
  }
  return wrong / plan;
}

const over = (w, x, y, d) => Math.abs((x - w.cx) * w.ax + (y - w.cy) * w.ay) < w.hl + d && Math.abs((y - w.cy) * w.ax - (x - w.cx) * w.ay) < w.hw + d;

/** The corners of a wing, `d` metres further out, `side` along its eaves. */
export const wingRing = ({ cx, cy, ax, ay, hl, hw }, d = 0, side = d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([s, t]) => {
  const u = s * (hl + d), v = t * (hw + side);
  return [cx + ax * u - ay * v, cy + ay * u + ax * v];
});

/** Does a corner of a wing lie well outside the house, whose end is cut at a slant? Its roof would hang in the air there, or over the house next door. */
export function sticksOut(w, outer) {
  const r = wingRing(w);
  return [0, 2, 4, 6].some((i) => !inside(outer, r[i], r[i + 1]) && outer.every((_, k) => k & 1 || toSegment(r[i], r[i + 1], outer[k], outer[k + 1], outer[(k + 2) % outer.length], outer[(k + 3) % outer.length]) > BEYOND));
}

/** Does a wing reach out over this point of the eaves, `d` metres from the wall? Not on a bay with a lid of its own. */
export const coversAt = (wings, x, y, d) => wings.some((w) => over(w, x, y, d + 0.25));

/** How high the roof is over a point on or near the walls; `d`: as far out as the eaves go. */
export function wingsAt(wings, x, y, d = 0) {
  let top = -Infinity;
  for (const w of wings) if (over(w, x, y, d + JOG / 2)) top = Math.max(top, roofAt(w.planes, x, y));
  return d ? (top > -1 ? top : 0) : Math.max(top, 0); // a wall never ends below the eaves: a bay or a corner that no wing covers has a lid there
}

/** Where along a wall the edge of the roof bends, 0 to 1. */
export function wingCuts(wings, x, y, dx, dy) {
  const cuts = new Set([0, 1]);
  for (const w of wings) {
    for (const s of edgeCuts(w.planes, x, y, dx, dy)) cuts.add(s);
    // The sides of the wing: a wall may be the gable of one wing and then run on along another.
    const u = (x - w.cx) * w.ax + (y - w.cy) * w.ay, v = (y - w.cy) * w.ax - (x - w.cx) * w.ay, du = dx * w.ax + dy * w.ay, dv = dy * w.ax - dx * w.ay;
    for (const [p, d, half] of [[u, du, w.hl], [v, dv, w.hw]]) for (const e of [-half, half]) { const s = (e - p) / d; if (s > 0.01 && s < 0.99) cuts.add(s); }
  }
  return [...cuts].sort((p, q) => p - q);
}

const LOOK = 0.25, OPEN = 0.3; // m: how closely the end of a wing is looked at; how much higher than what stands before it before it needs a wall
/**
 * The ends of wings that stand above a lower part of the house, where no wall of the outline closes them: [{ x, y, dx, dy: from its left corner along it, nx, ny: outwards, L, parts: [[from, height, to, height], …] }].
 * Heights are above the eaves; a part starts at them, also where the lower roof hides its foot.
 */
export function innerGables(wings, outer) {
  const out = [];
  for (const w of wings) for (const e of [-1, 1]) {
    const nx = w.ax * e, ny = w.ay * e, dx = -ny, dy = nx, L = 2 * w.hw, x = w.cx + nx * w.hl - dx * w.hw, y = w.cy + ny * w.hl - dy * w.hw;
    const up = (u) => Math.max(0, roofAt(w.planes, x + dx * u, y + dy * u));
    /** How far the end stands open at `u`: nothing where the wall of the house is, or where another roof is as high. */
    const open = (u) => {
      const px = x + dx * u + nx * LOOK, py = y + dy * u + ny * LOOK;
      return inside(outer, px, py) ? up(u) - Math.max(0, ...wings.filter((o) => o !== w && over(o, px, py, 0)).map((o) => roofAt(o.planes, px, py))) : 0;
    };
    const n = Math.ceil(L / LOOK), mid = (i) => ((i + 0.5) * L) / n, on = (u) => inside(outer, x + dx * u + nx * LOOK, y + dy * u + ny * LOOK), here = Array.from({ length: n }, (_, i) => on(mid(i)));
    if (!here.some((yes, i) => yes && open(mid(i)) > OPEN)) continue;
    /** Where the wall of the house begins, between the middles of two looks. */
    const corner = (yes, no) => { for (let q = 0; q < 6; q++) { const u = (yes + no) / 2; if (on(u)) yes = u; else no = u; } return no; };
    const bends = edgeCuts(w.planes, x, y, dx * L, dy * L).map((s) => s * L), parts = [];
    for (let i = 0; i < n; i++) {
      if (!here[i]) continue;
      let k = i;
      while (k + 1 < n && here[k + 1]) k++;
      const from = i ? corner(mid(i), mid(i - 1)) : 0, to = k < n - 1 ? corner(mid(k), mid(k + 1)) : L;
      const at = [from, ...bends.filter((u) => u > from + 0.01 && u < to - 0.01), to];
      for (let q = 0; q + 1 < at.length; q++) parts.push([at[q], up(at[q]), at[q + 1], up(at[q + 1])]);
      i = k;
    }
    out.push({ x, y, dx, dy, nx, ny, L, parts });
  }
  return out;
}
