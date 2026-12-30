// Walls are drawn in straight stretches with square ends. Where two of them meet in a bend, a wedge would stay open on its outer side: each one is
// drawn so much longer there that their outer edges meet. Only what is drawn: the rows, and what one bumps into, stay as they are.
const HALF = { wall: 0.2, blocks: 0.16, plain: 0.13, brick: 0.13, ribbed: 0.12, terrace: 0.2, planks: 0.03 }; // m, from the middle of a wall to its face, by shape
const MEET = 0.3;                                                    // m between two ends that are one corner
const STRAIGHT = 0.02, SHARP = 2.3;                                  // radians a wall turns by: less is no bend, more is a wall that comes back

/** [m at its start, m at its end] by which this row reaches further. others: the rows round it, itself may be among them. shapeOf(row): the name of its shape. */
export function cornersOf(row, others, shapeOf) {
  const more = [0, 0];
  if (!HALF[shapeOf(row)]) return more;
  const ux = Math.sin(row.rot), uz = Math.cos(row.rot);
  for (const o of others) {
    const far = (row.len + o.len) / 2 + MEET;
    if (o === row || !(o.len > 0) || Math.abs(o.x - row.x) > far || Math.abs(o.z - row.z) > far) continue;
    const half = HALF[shapeOf(o)];
    if (!half) continue;
    const vx = Math.sin(o.rot), vz = Math.cos(o.rot);
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      if (Math.hypot(o.x + (t * vx * o.len) / 2 - row.x - (s * ux * row.len) / 2, o.z + (t * vz * o.len) / 2 - row.z - (s * uz * row.len) / 2) > MEET) continue;
      const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, s * t * (ux * vx + uz * vz)))), k = s < 0 ? 0 : 1; // both directions point out of their walls
      if (turn > STRAIGHT && turn < SHARP) more[k] = Math.max(more[k], half * Math.tan(turn / 2));
    }
  }
  return more;
}
