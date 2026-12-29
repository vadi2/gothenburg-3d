// What stands on the green play grounds in the yard of Buråsskolan and in the wood by Glasmästareplatsen, and the fences of ball courts at a school on Ebbe Lieberathsgatan and beside the sports hall on Varbergsgatan (T53), after the city's
// aerial photo of 2025. Where each thing stands is seen, to about half a metre; which sort it is and how high the fence is, is partly guessed from the shadows.
// The ground at Buråsskolan and by the sports hall is in the pitches layer (pipeline/krokslatt_yards.py), the other in krokslatt-courts.js; Buråsskolan's fences are in the city's survey. See docs/reference/krokslatt-yards.md.
import { placesOf } from './skar-play.js';
import { baysOf, fenceBars } from './preschool.js';

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['swings', 1561.4, 2541, 0, 0.4, 3], ['tower', 1565.2, 2539.8, 0.6, 0.4, 3], ['logs', 1558.2, 2545, -0.15, 0.4, 3], ['logs', 1562.6, 2545.4, 0.5, 0.6, 3],
  ['tower', 1559.6, 2594.4, 1.5, 0.7, 3], ['rocker', 1556.8, 2597, 0.6, 0.6, 1],
];

const PRESCHOOL = [ // on Södra Krokslätt's slope, (1354,2918): the shed and the open roofs in its yard are houses of the map
  ['tower', 1383.4, 2917.4, 0.3, 0.6, 1], ['rocker', 1377.8, 2914.2, 0.4, 0.4, 0], ['sandpit', 1392, 2931, 0.3, 0.5, 3], ['swings', 1377, 2932.6, 0.3, 0.7, 2], ['logs', 1381.6, 2934.6, 0.6, 0.4, 3],
];

const WOOD = [ // the playground by Glasmästareplatsen, (1372,2632)
  ['swings', 1372, 2636.4, 0.3, 0.6, 2], ['tower', 1380.4, 2636.2, 1.2, 0.5, 2], ['rocker', 1365.4, 2637, 0.4, 0.4, 1], ['pyramid', 1367.1, 2626.6, 0.2, 0.3, 2], ['rocker', 1368.8, 2629.2, 0.9, 0.6, 2], ['logs', 1372.4, 2627.4, 0.4, 0.4, 3],
  ['rocker', 1369.4, 2613, 0.2, 0.7, 0],
];

/** The fence above the wall behind the northern goal, where the wood begins; the walls are in the city's survey. */
const FENCE = { colour: '#4d5452', high: 3.5, bays: baysOf([[1010.6, 2779.6], [1022.9, 2773.6]]), leaves: [] };

/** Round the two courts of the school at (2006,3129) and between them; the way in is a guess. */
const SIDES = [[[2023.8, 3140.6], [2029.7, 3138.3]], [[2029.7, 3138.3], [2034.8, 3151.8]], [[2034.8, 3151.8], [2027.5, 3154.6]], [[2023.8, 3140.6], [2026.6, 3151.2]], [[2029.7, 3138.3], [2037, 3135.8]], [[2037, 3135.8], [2041.5, 3149]], [[2041.5, 3149], [2037.2, 3150.8]]];
const COURTS = { colour: '#4d5452', high: 3, bays: SIDES.flatMap(baysOf), leaves: [] };

/** The yards as places for placePlay(). */
export const krokslattPlay = (ctx) => [
  ...placesOf(ctx, [[1560, 2566, 38, THINGS], [1380, 2925, 20, PRESCHOOL], [1373, 2627, 18, WOOD]]),
  { x: 1017, z: 2777, r: 10, edge: [], things: [], fence: FENCE, posts: fenceBars(FENCE) },
  { x: 2033, z: 3145, r: 14, edge: [], things: [], fence: COURTS, posts: fenceBars(COURTS) },
];
