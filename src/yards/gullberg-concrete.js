// The yard of the concrete works in Gullbergsvass (features/landmarks/concrete-works-gullberg.js), off the city's aerial photo of 2025: heaps of gravel where the long shed has lost its western end, sand in the
// bins, a few lorries. Heaps and ground stand to about a metre; how high they are, and which lorry stands where, is assumed.

const YARD = [[1118, -1111], [1121, -1124], [1141, -1132], [1171, -1144], [1176, -1127], [1182, -1112], [1176, -1090], [1163, -1086], [1140, -1094]];
/** Yards laid out here: traffic/parked.js puts no cars there. */
export const WORKS = [YARD.flat()];

/** For features/pitches.js: grey with cement and stone dust. */
export const YARD_GROUND = [['stone', YARD]];

/** x, z, half length, half width, height, turn in degrees, what of. */
export const HEAPS = [
  [1170.2, -1129.4, 3, 2.6, 1.9, -20, 'sand'], [1157.8, -1134.5, 3.4, 2, 1.5, 22, 'grit'], [1164.6, -1138.2, 3.2, 2.2, 1.5, 24, 'gravel'],
  [1132.7, -1120.6, 1.9, 1.5, 1.6, 0, 'sand'], [1135.6, -1117, 1.7, 1.3, 1.3, 0, 'gravel'],
];

/** Lorries that carry concrete: x, z, which way the cab looks (degrees counter-clockwise from east), the colours of the drum and the cab. */
export const MIXERS = [[1149.6, -1098.8, 222, '#d5d8d6', '#d8dad7'], [1176.6, -1100.4, -72, '#d5d8d6', '#d8dad7'], [1146, -1083, 18, '#d5d8d6', '#a8342c']];
