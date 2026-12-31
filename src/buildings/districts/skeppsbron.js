// The houses round Otterhall as seen from Skeppsbron: docs/reference/harbour.md. Otterhall and the heat plant are models of their own, the house with the red gable is in bryggaregatan.js.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  greenSheet: { style: MODERN, walls: ['#93a497'], seed: 40, bands: { col: '#93a497', from: 0.66, to: 1 }, roof: 'flat', cap: '#a8b8ac', board: 0.9, deck: ['#5f6664'] }, // six floors between unbroken bands of windows
  creamWing: { style: LAMELLA, plain: 1, tight: 1, walls: ['#cdc6bb'], roof: 'flat', cap: '#8ea896', board: 0.9 },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [-560, -332, 'greenSheet', 22],  // Stora Badhusgatan
  [-525, -310, 'creamWing', 22],   // Otterhall's wing: seven floors
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
