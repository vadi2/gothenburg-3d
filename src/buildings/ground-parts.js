// The parts of a house that its look puts on the ground beside the outline of the map (`tower` with `ground` and `solid`), as houses of their own to whoever asks what stands in the way.
import { LOOKS } from './suburbs.js';

/** Copies of `b`, each with the outline (decimetres, as in the data) and the height of one such part. */
export const groundParts = (b) => [LOOKS[b.look]?.tower ?? []].flat().filter((o) => o.ground && o.solid)
  .map((o) => ({ ...b, r: [o.ring.map((v) => Math.round(v * 10))], h: Math.round(o.h * 10) }));
