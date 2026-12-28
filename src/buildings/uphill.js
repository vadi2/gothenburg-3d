// The houses beyond the edge of the map that would sink into the slope. How high their walls are was measured on the ground as it is; the game's ground there is coarser, and in places steeper,
// so that a hillside can reach up to the eaves. extrude.js begins the walls there no lower than `floor`: here so high that this much of them shows at the highest corner.
import { signedArea } from './shapes.js';
import { LOOKS } from './suburbs.js';

const HOUSE = 2.1, LEAST = 1.2; // m, guessed: a door fits under the eaves; of a shed, a garage or a large house one sees that it has walls
const LARGE = 800; // m2: such a house would stand on a foot of up to 13 m, for the sake of one corner in the hill, so it gets no more than LEAST
const SHEDS = new Set(['garage', 'garages', 'annexe', 'shed', 'hut', 'allotment_house', null, undefined]);
const LEFT = new Set(['parking', 'carport', 'roof']); // decks and roofs on posts: what stands on them or holds them asks the ground itself

/** Sets `floor` of those of `houses` that have none, and do not stand low in the slope on purpose. */
export function clearTheSlope(houses, heightAt) {
  for (const b of houses) {
    const ring = b.r[0], look = LOOKS[b.look];
    if (b.floor !== undefined || LEFT.has(b.c) || look?.dug || look?.street) continue;
    const large = Math.abs(signedArea(ring)) / 100 > LARGE;
    if (large && b.h / 10 <= LEAST) continue; // a deck with a garden: the houses round it stand at its level
    let top = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      const x = ring[i], y = ring[i + 1], dx = ring[(i + 2) % ring.length] - x, dy = ring[(i + 3) % ring.length] - y;
      const steps = large ? Math.ceil(Math.hypot(dx, dy) / 30) || 1 : 1; // along the long walls the hill can be higher than at their ends
      for (let k = 0; k < steps; k++) top = Math.max(top, heightAt((x + (dx * k) / steps) / 10, -(y + (dy * k) / steps) / 10));
    }
    b.floor = top + Math.min(0, (large || SHEDS.has(b.c) ? LEAST : HOUSE) - b.h / 10);
  }
}
