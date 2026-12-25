// The old ferry terminal on Masthuggskajen: docs/reference/stigbergstorget.md for the walls, the city's aerial photo of 2025 for the roofs.
// The long house is white with two rows of dark ribbon windows, the small one beside it white with one row. Two flat grey roofs on posts stand
// over the lanes. The one to the north is about 6 m high: its shadow beside those of the two houses gives 5.7 and 7.2 m. The one to the south keeps the map's guess.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const LOW_RIBBON = 61; // facade-shader.js draws bands of windows lower for this seed
const WHITE = { walls: ['#dfe0dc'], roof: 'flat', cap: '#e6e7e3' };
export const LOOKS = {
  ferryHouse: { ...WHITE, style: MODERN, seed: LOW_RIBBON, hall: 2 },
  ferryLodge: { ...WHITE, style: LAMELLA, fresh: 1, hall: 1, noPlant: 1 },
  ferryCanopy: { ...WHITE, style: LAMELLA }, // drawn by features/canopies.js; a plain house where that feature is left out (?only=)
};

// A point inside each (metres east and north), its look, its height if the map's is wrong.
const HOUSES = [[-1730, -731, 'ferryHouse'], [-1766, -714, 'ferryLodge'], [-1710, -714, 'ferryCanopy', 6.3], [-1713, -740, 'ferryCanopy']];

/** Sets look and height of the houses and the canopies. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'ferryCanopy') { b.edge = '#a9adab'; b.rc = '#8d9290'; }
  return found;
}
