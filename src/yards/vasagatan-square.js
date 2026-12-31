// The car park on the square south of Vasagatan (68, 1035), after the city's aerial photo of 2025 (CC0), x east and z south in m, to about half a metre: broad clipped hedges, flat on top, across the strip of lawn on either side and the paving south of it.
// Still brown in the photo of April, as beech and hornbeam are then: which of them it is, is a guess. Their height is that of their shadows. The lawns: pipeline/seen_ground.py; the four rows of cars: pipeline/traced_bays.py.
import { row } from './linnegatan-west-gardens.js';

const BLOCKS = [
  [[39.8, 1017], [45.3, 1015.2]], [[41, 1024.2], [47.5, 1022.2]], [[43.2, 1031.9], [49.5, 1030.1]], [[45.5, 1040.4], [52.3, 1038.6]], [[47.8, 1048.7], [54.5, 1046.9]], [[50.7, 1057], [57, 1055.2]],
  [[84.9, 1002.9], [92.8, 1000.8]], [[87.3, 1010.9], [94.8, 1008.7]], [[90.5, 1018.9], [97.3, 1016.7]], [[92.6, 1027.2], [99.5, 1025.2]], [[95.6, 1035.5], [102.6, 1033.4]], [[97.8, 1043.3], [104.5, 1041.5]],
  [[53.1, 1066], [59.4, 1064.2]], [[101.3, 1052], [108, 1050]], [[103.8, 1060.8], [110.5, 1058.8]], // in the shade in the photo; their place is the survey's
];
/** Rows as features/yards.js takes them. */
export const SQUARE_HEDGES = BLOCKS.map(([from, to], i) => row(from, to, { h: 1.35 + 0.02 * (i % 4), wide: 1.9, luck: 0.3 }));
/** For parked.js: its rows of cars come from bays.json, not from the lanes round them. */
export const SQUARE_CARS = [46, 1012, 54, 996, 80, 990, 90, 1015, 106, 1068, 62, 1080];
/** Its lawns, for SEEN_KEPT in seen-yards.js. */
export const SQUARE_KEPT = [[[33, 1006], [45, 1003], [60, 1062], [50, 1065]], [[81, 993], [93, 990], [109, 1046], [97, 1052]]];
