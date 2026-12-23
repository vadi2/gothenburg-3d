// Första Långgatan's offices of 1950 to 1970, house by house: docs/reference/langgatorna.md. The quarter's own reds and yellows are in ../colours.js,
// its police house, fire station and corner turrets are models in src/features/landmarks.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const GREY = ['#5e6266', '#6d6c68', '#575a5c'];

export const LOOKS = {
  gridBrick: { style: MODERN, walls: ['#6b483c'], brick: 1, seed: 40, roof: 'flat', cap: '#a9a9a4', board: 0.9, deck: GREY, bands: { col: '#a3a29c', from: 0.9, to: 1 } }, // brown-red brick between floors of grey concrete
  greySheet: { style: MODERN, walls: ['#c3c6c5'], seed: 50, roof: 'flat', cap: '#aeb2b2', deck: GREY },
  darkPanels: { style: MODERN, walls: ['#3a4650'], seed: 30, roof: 'flat', cap: '#c9cac6', board: 0.7, deck: GREY },
  copperEdge: { style: LAMELLA, walls: ['#b39a72'], brick: 1, plain: 1, tight: 1, roof: 'flat', cap: '#9db8a9', board: 0.9, deck: GREY }, // five floors of yellow brick
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [-1070, -838, 'gridBrick'], [-1096, -865, 'gridBrick'],
  [-1127, -844, 'darkPanels'], [-1146, -847, 'greySheet'], [-1190, -858, 'gridBrick'],
  [-987, -756, 'copperEdge', 18],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
