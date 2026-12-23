// Gårda's last tenements, on both sides of Fabriksgatan: docs/reference/houses-by-address.md. A ground floor of brick or render under two
// floors of upright boards, and nobody has painted them for a long time: the shader's wear hangs on the seed, and these are its worst.
import { LANDSHOVDING } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  wornYellow: { style: LANDSHOVDING, walls: ['#c9b07c'], seed: 140, roof: 'gabled' },
  wornWhite: { style: LANDSHOVDING, walls: ['#d3d4d1'], seed: 70, roof: 'gabled' },
  wornGrey: { style: LANDSHOVDING, walls: ['#bfc3c4'], seed: 210, roof: 'gabled' },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none. Which side is the yellow one is a guess.
const HOUSES = [
  [1615, -870, 'wornYellow', 11],
  [1645, -850, 'wornWhite'], [1628, -775, 'wornGrey'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
