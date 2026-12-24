// The halls of the trade fair at Korsvägen, behind the offices and the entrance of src/features/landmarks/trade-fair.js: closed boxes, not flats.
// Their outlines and heights are in pipeline/blocks/trade_fair.py. Roofs: the aerial photo of 2025. The colour of the walls is a guess: no photo of the back was at hand.
import { INDUSTRY, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const hall = (wall, deck) => ({ style: INDUSTRY, walls: [wall], blind: 1, gable: wall, roof: 'flat', cap: '#b4b7b5', board: 0.5, deck: [deck] });
const glass = { style: MODERN, walls: ['#b9c2c4'], seed: 220, roof: 'flat', cap: '#98a6ad', deck: ['#a9adab'], noPlant: 1 };

export const LOOKS = {
  fairWest: hall('#c6c8c4', '#6c7163'), fairEast: hall('#bfc2bf', '#5f6469'),
  fairLink: hall('#bcbfbd', '#8d918f'), // from the arena to the halls
  fairGlass: glass, // the low wings at the feet of the towers and the gallery along the river
};

/** [x east, y north, look, height in metres, 2 to use it even so]: above the ground at each, so that the link's roof lies 18.5 m above the sea as in the
 *  city's base map, and those between the towers 16.4. */
const HOUSES = [
  [1331, -1002, 'fairWest'], [1439, -1001, 'fairEast'], [1234, -949, 'fairLink', 15, 2], [1274, -941, 'fairLink', 16.8, 2],
  [1320.8, -1084.8, 'fairGlass', 10.8, 2], [1368, -1068, 'fairGlass', 13, 2], [1464.8, -1005.9, 'fairGlass'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) { b.rs = 'flat'; b.rc = undefined; } // the map's grey is one average for all of the block
  return found;
}
