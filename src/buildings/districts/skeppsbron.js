// The houses round Otterhall as seen from Skeppsbron: docs/reference/harbour.md. Otterhall and the heat plant are models of their own.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  greenSheet: { style: MODERN, walls: ['#93a497'], seed: 40, bands: { col: '#93a497', from: 0.66, to: 1 }, roof: 'flat', cap: '#a8b8ac', board: 0.9, deck: ['#5f6664'] }, // six floors between unbroken bands of windows
  creamWing: { style: LAMELLA, plain: 1, tight: 1, walls: ['#cdc6bb'], roof: 'flat', cap: '#8ea896', board: 0.9 },
  // The end that everybody sees from the river is blind, painted deep red and stepped; the steps run through the house as two attics.
  redGable: {
    style: LAMELLA, plain: 1, walls: ['#6a5a50'], brick: 1, gable: '#8a4a49', ends: 0.7, roof: 'flat', cap: '#4b4643', board: 0.6,
    tower: [
      { ring: [-664.0, -330.4, -685.2, -355.1, -671.9, -363.9, -653.7, -339.6], h: 29.5, wall: '#6a5a50', brick: 1, gable: '#8a4a49', cap: '#4b4643' },
      { ring: [-661.5, -332.7, -682.0, -357.2, -675.1, -361.8, -656.2, -337.3], h: 33, wall: '#6a5a50', brick: 1, gable: '#8a4a49', cap: '#4b4643' },
    ],
  },
  redGableYard: { style: LAMELLA, plain: 1, walls: ['#6a5a50'], brick: 1, roof: 'flat', cap: '#4b4643', board: 0.6 },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [-560, -332, 'greenSheet', 22],  // Stora Badhusgatan
  [-525, -310, 'creamWing', 22],   // Otterhall's wing: seven floors
  [-670, -347, 'redGable', 26], [-665, -350, 'redGableYard', 26],  // one house in two outlines; 33 m to the top step, estimated from a photo
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
