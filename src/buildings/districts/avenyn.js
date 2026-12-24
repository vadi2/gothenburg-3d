// The park hotel on Avenyn, 1950: docs/reference/landmarks-compared.md. A low part of yellow-brown brick along the street, a white slab across its back.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const DECK = ['#77797a'], COPPER = '#a9b99c';

export const LOOKS = {
  // A dark restaurant front with round green awnings under three floors of pale brick.
  parkHotel: { style: LAMELLA, plain: 1, fresh: 1, walls: ['#b3a083'], brick: 1, foot: [3.5, '#4a4844'], roof: 'flat', cap: '#d8d5cc', deck: DECK, dress: { domes: '#4f6c64' } },
  parkHotelYard: { style: LAMELLA, plain: 1, fresh: 1, walls: ['#b3a083'], brick: 1, roof: 'flat', cap: '#d8d5cc', deck: DECK },
  // Windows on every side, the top floor in pale green copper. The railings before the wide windows are left out.
  parkSlab: { style: LAMELLA, fresh: 1, walls: ['#e6e3df'], roof: 'flat', cap: COPPER, deck: DECK, set: [3, 0.35, COPPER], plain: 1 },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [690, -975, 'parkHotel', 14], [715, -964, 'parkHotelYard', 10.5], // the heights go by three to four floors in the photo
  [717, -926, 'parkSlab'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
