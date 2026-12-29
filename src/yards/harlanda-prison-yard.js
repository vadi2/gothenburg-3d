// The yards of the old prison of Härlanda (T74), after the city's aerial photo of 2025: fine reddish gravel between the houses and in the round
// exercise yard, with two oval lawns to the east, narrow ways of pale slabs, and the round
// garden's fan of three beds between the hedges of the city's survey, with planting along its wall.

import { way } from './far-yards-plan.js';

/** Metres from the middle of the cell building, for the yards and for src/features/landmarks/harlanda-prison.js. The survey has it at (2942.7,-1068);
 *  the map, whose streets and outlines are all round it, 1.1 m further south along the building. */
export const FRAME = { origin: [2943.3, -1067.05], heading: -68.36 };
const TURN = (FRAME.heading * Math.PI) / 180, C = Math.cos(TURN), S = Math.sin(TURN);
export const world = ([x, z]) => [FRAME.origin[0] + x * C + z * S, FRAME.origin[1] - x * S + z * C];
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const oval = (x, z, a, b) => Array.from({ length: 20 }, (_, i) => [x + a * Math.cos((i * Math.PI) / 10), z + b * Math.sin((i * Math.PI) / 10)]);

/** For BESIDE in features/pitches.js; the later lies on the earlier. */
export const PRISON_GROUND = [
  ['redgravel', box(-53.3, 34.3, 6, 27.4)], ['redgravel', box(34.3, 55, -26, 17.5)], ['redgravel', box(-53.3, 34.3, -26, -6)], ['redgravel', box(-39.2, 33.3, -40.6, -26)],
  ['redgravel', box(-53.3, -47, -6, 6)],
  ['redgravel', [[55, 17], [59.6, 16.8], [62.8, 15.5], [67.3, 12.1], [69.3, 9.6], [71.1, 6.2], [71.8, 3.3], [72.1, -0.4], [71.1, -5.3], [69.7, -8.7], [67.1, -12.1], [63.4, -14.8], [59.2, -16.6], [55, -17]]],
  ['grass', oval(-29.6, -15.6, 9.2, 4.9)], ['grass', oval(16.5, -17.4, 8.6, 5.9)],
].map(([surface, ring]) => [surface, ring.map(world)]);
// In world metres: what is planted, and the ways.
PRISON_GROUND.push(
  ['mud', [[2949.1, -1011.3], [2952.5, -1007.7], [2956.6, -1005.0], [2960.0, -1004.2], [2964.4, -1004.5], [2968.1, -1005.6], [2972.5, -1008.5], [2975.0, -1012.1], [2975.8, -1015.2], [2979.2, -1015.5], [2978.4, -1012.7], [2975.9, -1008.6], [2971.9, -1004.9], [2966.9, -1002.2], [2962.5, -1001.4], [2958.1, -1001.9], [2953.8, -1003.8], [2950.0, -1006.9], [2947.0, -1011.0]]], // along the round wall
  ['mud', [[2947.8, -1015.5], [2952.2, -1017.5], [2956.6, -1019.7], [2961.2, -1022.2], [2966.6, -1024.9], [2972.8, -1025.7], [2973.4, -1021.6], [2965.0, -1017.8], [2952.2, -1012.9], [2948.3, -1012.9]]], // shrubs across the yard
  ['clay', [[2960.2, -1012.4], [2961.6, -1011.9], [2961.1, -1005.5], [2958.8, -1006.1], [2955.8, -1007.8]]],
  ['grass', [[2962.0, -1011.3], [2965.0, -1011.8], [2966.9, -1006.6], [2964.1, -1005.8], [2961.6, -1005.5]]],
  ['paddock', [[2965.5, -1011.8], [2967.2, -1013.2], [2971.7, -1009.9], [2969.7, -1007.8], [2967.0, -1006.6]]],
  ['paved', way(1, [[2930.8, -1063], [2949.8, -1015.6], [2950.6, -1013.9], [2952.4, -1010.0], [2955.2, -1006.8], [2957.9, -1004.9], [2961.0, -1004.1], [2964.4, -1004.2], [2968.1, -1005.2], [2971.5, -1007.2], [2974.2, -1010.0], [2975.6, -1013.6], [2975.9, -1017.4], [2974.7, -1021.3]])],
  ['paved', way(0.9, [[2921.7, -1047.6], [2934.4, -1053.2]])],
  // The place with seats south of the long house, and the beds round it
  ['stone', [[3004.4, -1056], [3009.6, -1057.5], [3012.8, -1043.2], [2996.8, -1039.6], [2993, -1049.6]]],
  ['mud', [[3012.8, -1043.2], [3016.5, -1042.6], [2996.4, -1036.8], [2996.8, -1039.6]]], ['mud', [[3009.6, -1057.5], [3012.4, -1056], [3015.8, -1043.6], [3012.8, -1043.2]]],
  ['mud', [[3003.8, -1073.5], [3009, -1070.5], [3012.4, -1056], [3005.6, -1057.5]]],
);
