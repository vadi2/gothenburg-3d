// Houses of 1980 to 2020 by the river, one by one, in the way of ../postwar.js. The ones with a shape of their own are models:
// src/features/landmarks/hisingsbron.js. Read off a photo of July 2026 from the quay east of Kaj 16.
import { MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  steelBands: { style: MODERN, walls: ['#a3a7ab'], seed: 45, roof: 'flat', cap: '#8f9498' }, // bright steel between dark bands of windows
  darkBrick: { style: MODERN, walls: ['#5a3028'], brick: 1, seed: 140, roof: 'flat', cap: '#5c6064', board: 0.9 },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [264, 818, 'steelBands', 20], // five floors
  [345, 855, 'darkBrick', 20],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
