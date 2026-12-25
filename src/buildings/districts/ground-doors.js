// Doors for looks with `grounded`: a long wall can cross a hollow between its corners, and then a door at the height of the ground floor hangs in the air.
// The wall is told the real ground at every bay, so the shader draws a door only where a few steps lead up to it. The other stairwells get their door here,
// down at the ground with at most a flight of stairs up or down behind it, as in most blocks of the 1950s and 1960s on a slope.
import { DOOR_SHIFT, ENTRANCES, F_BRICK, F_RAISED, LAMELLA } from '../styles.js';

const STEPS = [-0.13, 0.66]; // m the ground may lie below the ground floor at a door of the shader's, see `stairs` there
const REACH = [-1.2, 2.7];   // and at one of these
const TALL = 2.5, WIDE = 1.9, FRESH = 2.5, BAY = 3.3; // m: the piece of wall with a door in it, a wider one over the wide windows of `fresh` houses, and one bay to the shader
const LAST = 62; // bays: the shader's door number has six bits

/** Doors of a wall with `bays`: { door: the shader's (from 1, 0: none), low: bays with a door at the ground }. `want`: a bay; `rise(b)`: from the ground up to the ground floor there; `row`: one at every stairwell. */
export function groundDoors(want, bays, row, rise, clear) {
  const within = (b, [low, high]) => b >= 0 && b < Math.min(bays, LAST) && rise(b) > low && rise(b) < high && clear(b);
  const near = (range) => { for (let d = 0; d < bays; d++) for (const b of [want - d, want + d]) if (within(b, range) && (!row || (b > 0 && b < bays - 1))) return b; return -1; };
  const level = near(STEPS), first = level < 0 ? near(REACH) : level, low = [];
  if (first < 0) return { door: 0, low };
  if (!row) return { door: level + 1, low: level < 0 ? [first] : low };
  for (let b = first % ENTRANCES || ENTRANCES; b < bays - 1; b += ENTRANCES) if (within(b, REACH) && !(level >= 0 && within(b, STEPS))) low.push(b);
  return { door: level + 1, low };
}

/** Such a door, at `u` metres along the wall and `y` above the ground floor: the shader's own, on a piece of wall just before the real one. */
export function lowDoor(t, { ax, ay, ux, uy, base, fh, seed, brick, fresh }, u, y) {
  const wide = fresh ? FRESH : WIDE;
  const top = y + TALL > 0.7 ? Math.max(y + TALL, fh - 0.2) : y + TALL, H = top - y + 0.4; // no strip of a window left over it
  t.setDepth(0); t.setNormal(uy, 0, ux); t.setFac(LAMELLA, seed, 1, F_RAISED | (brick ? F_BRICK : 0) | (1 << DOOR_SHIFT));
  for (const [side, h] of [[-1, 0], [1, 0], [1, top - y], [-1, top - y]]) {
    const s = u + (side * wide) / 2;
    t.vert(ax + ux * s + uy * 0.03, base + y + h, -ay - uy * s + ux * 0.03, (BAY + side * wide) / 2, h, BAY, H);
  }
  t.quad();
}
