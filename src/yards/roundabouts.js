// The paved ring between the road and the green middle of four roundabouts by Eriksberg and Lundby (T46), off the city's aerial photo of 2025 (CC0), to about half a metre; the first lies under the road all round, which cuts it off. The shrubs in the first: EVERGREEN in yards/thicket.js.
import { oval } from './oval.js';
import { withHoles } from './over-path.js';

/** For BESIDE in features/pitches.js: x, z, the outer edge and the inner one, each half as wide and half as long, turned from north. */
export const ROUNDABOUT_GROUND = [
  ['yardgrey', -3288.8, 568.5, [12.3, 14.4], [8, 10.2], -20],
  ['playstone', -2873.6, -283.4, [11.6, 11.6], [7.5, 7.5], 0],
  ['stone', -2627.2, -285.6, [12.1, 12.1], [7, 7], 0],
  ['yardgrey', -2663.5, 72.3, [11.1, 11.1], [8.6, 8.6], 0],
].map(([surface, x, z, [a, b], [c, d], turn]) => [surface, withHoles(oval(x, z, a, b, turn), [oval(x, z, c, d, turn)])]);
