// Where two streets meet, and on the inside of every bend, the paving beside one piece of street lies over that beside another. At one height the graphics card
// shows now the one and now the other: it flickers. So every piece is let down by a step of its own.
import { distSqToSegment } from './geo.js';

const SAME = 0.03; // see overlay()
export const STEP = 0.002, STEPS = 6; // m, and how many: at the lowest, a kerb lowered for a crossing still lies above the asphalt

/** m of paving beside a street, as a rule at most: Avenyn's (p.wide) goes up to the houses. */
const beside = (p) => (p.wide ? 17 : 4);

/** How far the kerbs and paving of piece p are let down, m: the step that is used least by what lies over it. */
export function letDown(p, streets) {
  if (p.down !== undefined) return p.down;
  const used = new Array(STEPS).fill(0);
  for (const q of near(p, streets)) if (q.down !== undefined) used[Math.round(q.down / STEP)] += overlay(p, q);
  return (p.down = used.indexOf(Math.min(...used)) * STEP);
}

/** The pieces of street whose paving may lie over that of p, and p itself. */
export const near = (p, streets) => streets.kerbedNear((p.ax + p.bx) / 2, (p.az + p.bz) / 2, p.len / 2 + p.hw + beside(p) + beside({ wide: true }));

/**
 * Roughly how much of the paving beside p and q lies over each other, 0 to 1.4: most where they part at a sharp angle. Where the one goes
 * straight on from the other, -SAME: they had better have the same step, so that the pavement has no edge across it; a little overlap elsewhere is worth that.
 */
export function overlay(p, q) {
  let away = Infinity;
  for (const [x, z, out] of [[p.ax, p.az, 1], [p.bx, p.bz, -1]]) for (const [u, v, on] of [[q.ax, q.az, 1], [q.bx, q.bz, -1]]) {
    if (Math.hypot(x - u, z - v) < 0.05) return Math.sqrt(Math.max(0, 1 + (p.ux * q.ux + p.uz * q.uz) * out * on)) - SAME;
    away = Math.min(away, distSqToSegment(x, z, q.ax, q.az, q.bx, q.bz), distSqToSegment(u, v, p.ax, p.az, p.bx, p.bz));
  }
  return furtherOn(p, q) ? 0 : Math.max(0, 1 - Math.sqrt(away) / (p.hw + beside(p) + q.hw + beside(q)));
}

/** Is q the next piece but one, or a later one, of the same straight street? */
function furtherOn(p, q) {
  if (Math.abs(p.ux * q.ux + p.uz * q.uz) < 0.9995) return false;
  const x = (q.ax + q.bx - p.ax - p.bx) / 2, z = (q.az + q.bz - p.az - p.bz) / 2;
  return Math.abs(x * p.uz - z * p.ux) < 0.3 && Math.abs(x * p.ux + z * p.uz) >= (p.len + q.len) / 2 - 0.05;
}
