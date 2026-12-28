// Dark roofs in the south of Änggården, off the city's aerial photo of 2025: nine houses of the 1950s and later round (-985, 3225) with what stands on each, and the long low houses of the old shooting range.
// Seen: colours, vents, hatches. Guessed: how high those are, and the walls (the photo shows some red brick). docs/reference/anggarden.md
import { LAMELLA, WOOD } from '../styles.js';
import { all, keepDecks, nameLooks, settleHouses } from './settle.js';

const on = (skin, wide, deep, walls) => (x, z) => ({ at: [x - wide / 2, z - deep / 2, x + wide / 2, z - deep / 2, x + wide / 2, z + deep / 2, x - wide / 2, z + deep / 2], skin, walls });
const vent = on('steel', 0.55, 0.55, 0.7), chimney = on('zinc', 1, 1, 1.1), hatch = on('dark', 2, 1.2, 0.5), upright = on('dark', 0.9, 2, 0.5);
const dark = (deck, more) => ({ roof: 'flat', deck: [deck], cap: '#343b41', board: 0.4, plain: 1, ...more });
const HUT = { style: WOOD, walls: ['#6e685e', '#8a8478'], noPlant: 1 };
const felt = (...works) => dark('#41494f', { style: LAMELLA, walls: ['#d9d5ca', '#c9b9a0', '#a88d78'], sober: 2, works });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('angFelt', [
  [-1026, 3230, felt(vent(-1026, 3226.8), vent(-1022.3, 3224.5), hatch(-1028.6, 3231.8))], [-1010, 3212, felt(chimney(-1006.9, 3208.4), vent(-1010.5, 3212.8), hatch(-1012.6, 3206))],
  [-995, 3195, felt(vent(-995.2, 3191.8), vent(-995, 3194.8), hatch(-998, 3197))], [-965, 3193, felt(vent(-963.8, 3188), vent(-963.8, 3189.7), vent(-963.9, 3192), hatch(-967, 3196.3))],
  [-961, 3216, felt(vent(-961.4, 3211.9), vent(-959, 3212.2), vent(-956.8, 3212.6), hatch(-962, 3218.8))], [-982, 3224, felt(vent(-979.8, 3217), vent(-980.2, 3220.8), chimney(-984.2, 3226))],
  [-954, 3239, felt(vent(-956.5, 3233), vent(-953.7, 3235.6), chimney(-955, 3243))], [-972, 3248, felt(vent(-976.5, 3240.5), hatch(-973.5, 3243.3), upright(-968.6, 3251.6))], [-968, 3169, felt(vent(-970.3, 3166))],
  [-1403, 3966, dark('#565b5f', HUT)], [-1360, 3900, dark('#33393d', HUT)], [-1412, 3904, { ...HUT, roof: 'gabled', sheet: '#7f8388', pitch: 0.25 }], [-1418.5, 3891, { ...HUT, roof: 'gabled', sheet: '#8d98a0', pitch: 0.25 }],
]);
export { LOOKS };

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, named, LOOKS);
  keepDecks(buildings, LOOKS);
  return n;
}
