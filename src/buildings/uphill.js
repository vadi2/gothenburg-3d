// The houses beyond the edge of the map that would sink into the slope. How high their walls are was measured on the ground as it is; the game's ground there is coarser, and in places steeper,
// so that a hillside can reach up to the eaves. extrude.js begins the walls there no lower than `floor`: here so high that this much of them shows at the highest corner.
import { signedArea } from './shapes.js';
import { LOOKS } from './suburbs.js';

const HOUSE = 2.1, SHED = 1.2; // m, guessed: a door fits under the eaves; of a shed or a garage one sees that it has walls
const LARGEST = 800; // m2: a larger one would stand on a foot of up to 13 m, for the sake of one corner in the hill; it needs a `floor` of its own
const SHEDS = new Set(['garage', 'garages', 'annexe', 'shed', 'hut', 'allotment_house', null, undefined]);
const LEFT = new Set(['parking', 'carport', 'roof']); // decks and roofs on posts: what stands on them or holds them asks the ground itself

/** Sets `floor` of those of `houses` that have none, and do not stand low in the slope on purpose. */
export function clearTheSlope(houses, heightAt) {
  for (const b of houses) {
    const ring = b.r[0], look = LOOKS[b.look];
    if (b.floor !== undefined || LEFT.has(b.c) || look?.dug || look?.street || Math.abs(signedArea(ring)) / 100 > LARGEST) continue;
    let top = -Infinity;
    for (let i = 0; i < ring.length; i += 2) top = Math.max(top, heightAt(ring[i] / 10, -ring[i + 1] / 10));
    b.floor = top + Math.min(0, (SHEDS.has(b.c) ? SHED : HOUSE) - b.h / 10);
  }
}
