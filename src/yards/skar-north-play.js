// The playground behind the villas of Skår north of z 1700 (2588,1433), after the city's aerial photo of 2025, to about half a metre: asphalt with two pits of sand, a climbing tower and a row of swings.
// See docs/reference/skar-north.md.
import { thingsIn } from './skar-play.js';

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. The asphalt lies in pieces round the sand. */
export const SKAR_NORTH_GROUND = [
  ['sand', [[2583.3, 1420.3], [2589.5, 1420.3], [2589.5, 1424.2], [2591.8, 1424.2], [2591.8, 1429.6], [2584.8, 1429.6], [2584.8, 1424.2], [2583.3, 1424.2]]],
  ['sand', [[2580.6, 1432.2], [2588.8, 1432.2], [2588.8, 1446], [2580.6, 1446]]],
  ['asphalt', [[2583, 1414.5], [2589.5, 1414], [2592, 1418], [2593, 1420.3], [2581.5, 1420.3]]],
  ['asphalt', [[2581.5, 1420.3], [2583.3, 1420.3], [2583.3, 1424.2], [2584.8, 1424.2], [2584.8, 1429.6], [2580.8, 1429.6]]],
  ['asphalt', [[2589.5, 1420.3], [2593, 1420.3], [2594.6, 1424.2], [2595, 1429.6], [2591.8, 1429.6], [2591.8, 1424.2], [2589.5, 1424.2]]],
  ['asphalt', [[2580.8, 1429.6], [2595, 1429.6], [2595.3, 1432.2], [2580.6, 1432.2]]],
  ['asphalt', [[2588.8, 1432.2], [2595.3, 1432.2], [2596.8, 1443.5], [2597, 1446], [2588.8, 1446]]],
  ['asphalt', [[2580.6, 1446], [2597, 1446], [2597.8, 1455.6], [2588, 1453.1], [2580.8, 1451.4]]],
];

const THINGS = [
  ['tower', 2587.3, 1425.8, 1.1, 0.4, 0],
  ['swings', 2584.5, 1434.2, Math.PI / 2, 0.3, 2], ['swings', 2584.5, 1438.4, Math.PI / 2, 0.3, 2], ['swings', 2584.5, 1442.6, Math.PI / 2, 0.3, 2],
  ['rocker', 2594.2, 1433.2, 0.4, 0.6, 1],
];

/** What stands there, or null in another yard. inside(x, z): is that in the yard? */
export const skarNorthThings = (ctx, inside) => thingsIn(ctx, inside, THINGS);
