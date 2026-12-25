// The car park on Betongvägen (landmarks/campus-deck.js): here the ground rises to its deck and its ramp, so that bikes and people get up. Its cars: campus-deck-cars.js.
import { pointInRing, ringBounds } from '../core/geo.js';
import { APRON, BAYS, DECK, FOOT, MOUTH, levelAt } from './landmarks/campus-deck.js';

const PARTS = [DECK, APRON, BAYS, MOUTH].map((ring) => { const flat = Float64Array.from(ring.flat()); return { flat, box: ringBounds(flat) }; });
const ends = (pick, key) => pick(...PARTS.map((p) => p.box[key]));
const ROUND = { minx: ends(Math.min, 'minx'), maxx: ends(Math.max, 'maxx'), minz: ends(Math.min, 'minz'), maxz: ends(Math.max, 'maxz') };
/** Which part of the car park lies at x, z: 0 to 3 as in levelAt(), -1 for none. */
export const partAt = (x, z) => (x <= ROUND.minx || x >= ROUND.maxx || z <= ROUND.minz || z >= ROUND.maxz ? -1 : PARTS.findIndex(({ flat, box }) => x > box.minx && x < box.maxx && z > box.minz && z < box.maxz && pointInRing(x, z, flat)));

export default {
  name: 'campus-deck-ramp',
  order: 10, // after landmarks-buildings, before anything is planted
  init(ctx) {
    if (!ctx.terraceAt) return; // ?only=
    const others = ctx.terraceAt;
    ctx.terraceAt = (x, z) => others(x, z) || partAt(x, z) >= 0;
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      const lane = ctx.bareAt(...FOOT);
      ctx.raiseGround((x, z, h) => { const part = partAt(x, z); return part < 0 ? h : Math.max(h, lane + levelAt(part, x, z, h - lane)); }, ROUND);
    });
  },
};
