// The big house on the cathedral's yard, seen from the tower: docs/reference/landmarks-compared.md, "From the cathedral's tower".
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  yardMansard: { style: STONE, walls: ['#bdb0ac'], sheet: '#49544f', dormers: 1 }, // four floors, grey-pink, under dark green sheet
};

// A point inside the house (metres east and north), its look, its height in metres: the map has none.
const HOUSES = [[0, -270, 'yardMansard', 14]];

/** Sets look and height of the house above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
