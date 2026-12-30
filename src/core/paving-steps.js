// Where two streets meet, and on the inside of every bend, the paving beside one piece of street lies over that beside another. At one height the graphics card
// shows now the one and now the other: it flickers. So every piece is let down by a step of its own.
import { distSqToSegment } from './geo.js';

const SAME = 0.03; // see overlay()
export const STEP = 0.002, STEPS = 6; // m, and how many: at the lowest, a kerb lowered for a crossing still lies above the asphalt

/** How far the kerbs and paving of piece p are let down, m: the step that is used least by what lies over it. wide: m of paving beside a street, as a rule at most. */
export function letDown(p, streets, wide) {
  if (p.down !== undefined) return p.down;
  const used = new Array(STEPS).fill(0), reach = p.hw + wide;
  for (const q of streets.kerbedNear((p.ax + p.bx) / 2, (p.az + p.bz) / 2, p.len / 2 + reach + wide)) if (q.down !== undefined) used[Math.round(q.down / STEP)] += overlay(p, q, reach + q.hw + wide);
  return (p.down = used.indexOf(Math.min(...used)) * STEP);
}

/**
 * Roughly how much of the paving beside p and q lies over each other, 0 to 1.4: most where they part at a sharp angle. Where the one goes
 * straight on from the other, -SAME: they had better have the same step, so that the pavement has no edge across it; a little overlap elsewhere is worth that.
 * reach: m between their middles at which they no longer meet.
 */
export function overlay(p, q, reach) {
  let away = Infinity;
  for (const [x, z, out] of [[p.ax, p.az, 1], [p.bx, p.bz, -1]]) for (const [u, v, on] of [[q.ax, q.az, 1], [q.bx, q.bz, -1]]) {
    if (Math.hypot(x - u, z - v) < 0.05) return Math.sqrt(Math.max(0, 1 + (p.ux * q.ux + p.uz * q.uz) * out * on)) - SAME;
    away = Math.min(away, distSqToSegment(x, z, q.ax, q.az, q.bx, q.bz), distSqToSegment(u, v, p.ax, p.az, p.bx, p.bz));
  }
  return Math.max(0, 1 - Math.sqrt(away) / reach);
}
