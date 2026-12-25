// Houses clad in one material towards the street and another towards yard or water, in whole faces and round their corners.
import { pairBays } from './attached.js';

/**
 * Which stretch of a wall is clad: { from, to, col, brick } as parts of its length, or null. `clad` is { col, brick, faces: [{ to, wrap, min }] }:
 * every wall that faces along `to` ([east, north], length 1) and, on the walls beside it, the last `wrap` metres before that side of the house.
 * With `gables` in `clad` closed end walls (`gable`) that `faces` picks too.
 * With `min` only walls at least that long, so not the narrow sides of a bay on another front.
 */
export function cladding(clad, ring, ax, ay, dx, dy, L) {
  const { col, brick } = clad;
  for (const { to: [x, y], wrap = 0, min = 0 } of clad.faces) {
    if (L >= min && dy * x - dx * y > 0.7 * L) return { from: 0, to: 1, col, brick };
    const along = dx * x + dy * y; // metres this wall runs towards that side
    if (!wrap || Math.abs(along) < 0.7 * L) continue;
    let far = -Infinity;
    for (let i = 0; i < ring.length; i += 2) far = Math.max(far, ring[i] * x + ring[i + 1] * y);
    const s = Math.min(1, Math.max(0, (far - wrap - ax * x - ay * y) / along));
    const [from, to] = along > 0 ? [s, 1] : [0, s];
    if ((to - from) * L > 0.5) return L * (1 - to + from) < 0.5 ? { from: 0, to: 1, col, brick } : { from, to, col, brick };
  }
  return null;
}

/** A dark line of windows from the ground to the roof up the middle of a wall of at least `min` metres, for a stair: { width, min, col, seed }. */
export function stairLine({ width, min, col, seed }, L) {
  return L < min ? null : { from: 0.5 - width / L / 2, to: 0.5 + width / L / 2, col, seed };
}

/** Does a wall take the `fields` of a look? Every one over 14 m does, or with `span` and `to` those of that length that face that way. */
export const onField = ({ span, to }, dx, dy, L) => (span ? L > span[0] && L < span[1] : L > 14) && (!to || (dy * to[0] - dx * to[1]) / L > 0.5);

/** The stretches of such a wall: with `pairs` the bays where `balcony.pairs` puts its balconies. */
export function fieldsOf(fields, L, bays) {
  return fields.pairs ? { ...fields, at: pairBays(L, bays, fields.pairs).map((b) => [b / bays, (b + 1) / bays]) } : fields;
}

/** Does a wall have the `bands` of a look? All do, or with `side` those that face this way. */
export const onBand = ({ side }, dx, dy, L) => !side || (dy * side[0] - dx * side[1]) / L >= 0.7;
