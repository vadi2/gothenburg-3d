// What stands on a sloping roof, piece by piece, in place of the chimneys put there by chance: `b.stacks`, { way: [east, north], at: [[x, z, ...], …] } in metres.
// [x, z]: a chimney of brick; [x, z, 1]: a wide one; [x, z, half its length along `way`, half its width, colour]: a box of sheet, such as the top of a lift, and if need be how far it reaches above its highest side.
// { at: [x, z], wide, to: [east, north], col }: a dormer of so many windows, by the middle of its front and the way that looks.
import { PLAIN, F_BRICK, F_RAISED } from '../styles.js';
import { distSqToSegment } from '../../core/geo.js';
import { chimney, dormer } from '../roofs.js';

const UP = 1.3, BOX = 1; // m above the roof in its middle; of a box: above its highest side

/** The height of a roof with slopes all round over the outline `ring`, at a point (east, north). */
export const slopeAt = (ring, { rise, inset }) => (x, y) => {
  let near = Infinity;
  for (let i = 0; i < ring.length; i += 2) { const k = (i + 2) % ring.length; near = Math.min(near, distSqToSegment(x, y, ring[i], ring[i + 1], ring[k], ring[k + 1])); }
  return rise * Math.min(1, Math.sqrt(near) / inset);
};

/** `roof`: its height above `y` at a point (east, north). `brush`: a colour to work with, `brick`: that of the chimneys. */
export function placedStacks(t, { way: [ax, ay], at }, roof, y, seed, brush, brick) {
  for (const o of at) {
    if (o.wide) {
      const { at: [x, z], wide, to: [e, n] } = o, foot = roof(x, -z), sheet = brush.set(o.col);
      dormer(t, x, -z, y + foot, -n, e, roof(x - e, -z - n) - foot, sheet, sheet, seed, 0, wide);
      continue;
    }
    const [x, z, hu, hv, sheet, over = BOX] = o;
    t.setColor(brush.set(sheet ?? brick)); t.setFac(PLAIN, seed, 1, (sheet ? 0 : F_BRICK) | F_RAISED);
    if (!sheet) { const y0 = y + roof(x, -z); chimney(t, x, -z, ax, ay, hu ? 0.85 : 0.5, 0.42, y0 - 0.8, y0 + UP); continue; }
    const sides = [-hv, hv].map((v) => y + roof(x - ay * v, -z + ax * v));
    chimney(t, x, -z, ax, ay, hu, hv, Math.min(...sides) - 0.3, Math.max(...sides) + over);
  }
}
