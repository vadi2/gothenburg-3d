// The painted ground between two carriageways that part or join, where it is asphalt (pipeline/road_medians.py): broad arrowheads that point at
// whoever comes driving, as in the aerial photo of 2025. In a wide paved median the half of one on either side of the barrier. Drawn by street-details.js. No three.js.
import { along, MAJOR } from '../features/street-index.js';

const EVERY = 4.2, STROKE = 0.55; // m along the road: from one arrow to the next, and how broad its line is
const REACH = 10;                 // m beyond the edge line: as far as the asphalt of the next carriageway is looked for
const ROOM = 0.25, LEAST = 1.8;   // m from the ends of an arrow to the edge lines, and across an arrow
const PAVED = 1;                  // m of paved ground between the two asphalts: with less the lanes have just parted
const HALF = 5;                   // m of paved ground between two directions, from which half arrows are painted
const BARRIER = 0.7;              // m from the middle of the median, where the barrier stands, to those
const FORK = 120;                 // m from where a ramp leaves a motorway or trunk road or joins it: further on a guard rail stands between them and nothing is painted
const STEP = 0.25;                // m

const way = (p) => (p.ow === 2 ? -1 : 1);
const rightOf = (p, x, z) => (z - p.az) * p.ux - (x - p.ax) * p.uz; // m that x,z lies to the right of the drawn line
const edgeLines = (p) => p.lines.filter((l) => !l.gap).map((l) => (l.off + (l.to ?? l.off)) / 2);
/** Is this piece of the street index a highway or one of its ramps? The ramps of other main streets have no edge lines. */
export const ofHighway = (p) => p.kind === MAJOR && !!(p.lanes || (p.ramp && edgeLines(p).length > 1));

/** Generator returning the strokes: lists of four corners [x, z], the first two along it. */
export function* chevrons(ctx, streets) {
  const out = [];
  if (!ctx.onMedian) return out;
  let n = 0;
  for (const p of streets.marked) {
    if (++n % 100 === 0) yield;
    if (!ofHighway(p)) continue;
    const own = edgeLines(p);
    for (let k = Math.ceil(p.from / EVERY); k * EVERY < p.from + p.len; k++) {
      const t = k * EVERY - p.from, x = p.ax + p.ux * t, z = p.az + p.uz * t;
      for (const side of [1, -1]) { // of the way it is drawn: to the right, to the left
        const right = side * way(p) > 0;
        if (right && p.cls !== 'primary' && !endsNear(p, x, z).length) continue;
        const from = Math.max(...own.map((o) => o * side)), next = across(ctx, streets, p, x, z, side, from);
        if (!next) continue;
        const { same } = next;
        // Between two in the same direction the left one paints; between two directions each paints on its left.
        if (same ? !right || !forks(p, next.q, x, z) : right || next.paved < HALF || !p.lanes || !next.q.lanes) continue; // beside a ramp there is no barrier in the middle
        const a = from + ROOM, b = same ? next.to - ROOM : (from + next.to) / 2 - BARRIER;
        if (b - a < LEAST) continue;
        const at = (off, ahead) => [x - p.uz * side * off + p.ux * way(p) * ahead, z + p.ux * side * off + p.uz * way(p) * ahead];
        const tip = same ? (a + b) / 2 : b, run = Math.min(4, same ? (b - a) * 0.6 : b - a);
        const stroke = (end) => { // shorter where the ground narrows ahead
          for (; Math.abs(end - tip) > LEAST / 3; end += Math.sign(tip - end) * STEP) {
            const all = [at(tip, 0), at(end, run), at(end, run + STROKE), at(tip, STROKE)];
            if (all.every(([u, v]) => free(ctx, streets, u, v))) return all;
          }
          return null;
        };
        const strokes = (same ? [a, b] : [a]).map(stroke);
        if (strokes.every(Boolean)) out.push(...strokes); // no half of an arrow
      }
    }
  }
  return out;
}

/** Do p and q part or join near x,z? Those of a road that is no motorway or trunk road run side by side without a guard rail. */
const forks = (p, q, x, z) => p.cls === 'primary' || endsNear(p, x, z).some(([a, b]) => endsNear(q, x, z).some(([c, d]) => Math.hypot(a - c, b - d) < 0.5));
const endsNear = ({ xz }, x, z) => [[xz[0], xz[1]], [xz[xz.length - 2], xz[xz.length - 1]]].filter(([a, b]) => Math.hypot(a - x, b - z) < FORK + 1);
/** Does the painted ground of a fork lie beside p at x,z, on that side of the way it is drawn (1 right, -1 left)? No guard rail stands there. */
export function forkBeside(ctx, streets, p, x, z, side) {
  if (!ofHighway(p)) return false;
  const right = side * way(p) > 0;
  if (right && p.cls !== 'primary' && !endsNear(p, x, z).length) return false;
  const next = across(ctx, streets, p, x, z, side, p.hw);
  return !!next?.same && (right ? forks(p, next.q, x, z) : forks(next.q, p, x, z));
}

/** May an arrow reach to x,z? It is paved there, and no lane: between the edge lines of no road. */
function free(ctx, streets, x, z) {
  if (streets.around(x, z).some((o) => {
    const t = along(o, x, z);
    if (o.kind !== MAJOR || t === 0 || t === o.len) return false; // before its start or past its end
    const off = rightOf(o, x, z), lines = edgeLines(o), [least, most] = lines.length > 1 ? [Math.min(...lines), Math.max(...lines)] : [-o.hw, o.hw];
    return off > least && off < most;
  })) return false;
  return ctx.onMedian(x, z) || !!streets.covering(x, z, 1 << MAJOR);
}

/** The carriageway on that side of p at x,z, if nothing but paved ground lies between: { q, to: m to its nearer edge line, paved: m between the two asphalts, same: do both drive the same way? }. */
function across(ctx, streets, p, x, z, side, from) {
  let paved = 0;
  for (let d = p.hw + STEP / 2; d < from + REACH; d += STEP) {
    const qx = x - p.uz * side * d, qz = z + p.ux * side * d;
    const q = streets.around(qx, qz).find((o) => {
      if (!ofHighway(o) || o.xz === p.xz) return false;
      const t = along(o, qx, qz);
      return Math.hypot(o.ax + o.ux * t - qx, o.az + o.uz * t - qz) < o.hw;
    });
    if (!q) {
      if (!ctx.onMedian(qx, qz)) return null;
      paved += STEP;
      continue;
    }
    const lines = edgeLines(q), dot = q.ux * p.ux + q.uz * p.uz;
    if (paved < PAVED || Math.abs(dot) < 0.9) return null;
    const mine = rightOf(q, x, z);
    return { q, same: dot * way(p) * way(q) > 0, paved, to: Math.min(...lines.map((o) => Math.abs(mine - o))) };
  }
  return null;
}
