// What stands on the green play grounds in the yard of Buråsskolan, and the fence of the ball court beside the sports hall on Varbergsgatan (T53), after the city's
// aerial photo of 2025. Where each thing stands is seen, to about half a metre; which sort it is and how high the fence is, is partly guessed from the shadows.
// The ground is in the pitches layer (pipeline/krokslatt_yards.py), the fences at the school in the city's survey. See docs/reference/krokslatt-yards.md.
import { onGround } from './skar-play.js';
import { baysOf, fenceBars } from './preschool.js';

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['swings', 1561.4, 2541, 0, 0.4, 3], ['tower', 1565.2, 2539.8, 0.6, 0.4, 3], ['logs', 1558.2, 2545, -0.15, 0.4, 3], ['logs', 1562.6, 2545.4, 0.5, 0.6, 3],
  ['tower', 1559.6, 2594.4, 1.5, 0.7, 3], ['rocker', 1556.8, 2597, 0.6, 0.6, 1],
];

const PRESCHOOL = [ // on Södra Krokslätt's slope, (1354,2918): the shed and the open roofs in its yard are houses of the map
  ['tower', 1383.4, 2917.4, 0.3, 0.6, 1], ['rocker', 1377.8, 2914.2, 0.4, 0.4, 0], ['sandpit', 1392, 2931, 0.3, 0.5, 3], ['swings', 1377, 2932.6, 0.3, 0.7, 2], ['logs', 1381.6, 2934.6, 0.6, 0.4, 3],
];

/** The fence above the wall behind the northern goal, where the wood begins; the walls are in the city's survey. */
const FENCE = { colour: '#4d5452', high: 3.5, bays: baysOf([[1010.6, 2779.6], [1022.9, 2773.6]]), leaves: [] };

/** The yards as places for placePlay(). */
export const krokslattPlay = (ctx) => [
  { x: 1560, z: 2566, r: 38, edge: [], things: onGround(ctx, THINGS) },
  { x: 1380, z: 2925, r: 20, edge: [], things: onGround(ctx, PRESCHOOL) },
  { x: 1017, z: 2777, r: 10, edge: [], things: [], fence: FENCE, posts: fenceBars(FENCE) },
];
