// The old ferry terminal on Masthuggskajen: docs/reference/stigbergstorget.md for the walls, the city's aerial photo of 2025 for the roofs.
// The long house is white with two rows of dark ribbon windows, the small one beside it white with one row. Two flat grey roofs on posts stand
// over the lanes. By its shadow the one to the north and the small house are about 7 m high; the one to the south keeps the map's guess.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const WHITE = ['#dfe0dc'], FLAT = { roof: 'flat', cap: '#e6e7e3', deck: ['#565b59'] };
export const LOOKS = {
  ferryHouse: { ...FLAT, style: MODERN, walls: WHITE, seed: 60, hall: 2 },
  ferryLodge: { ...FLAT, style: LAMELLA, plain: 1, fresh: 1, walls: WHITE, hall: 1, noPlant: 1 },
  ferryCanopy: {}, // drawn by features/canopies.js
};

// A point inside each (metres east and north), its look, its height where the map only guesses it.
const HOUSES = [[-1730, -731, 'ferryHouse'], [-1766, -714, 'ferryLodge', 6.8]];
const CANOPIES = [[-1710, -714, 'ferryCanopy', 7], [-1713, -740, 'ferryCanopy']];

/** Sets look and height of the houses and the canopies. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, [...HOUSES, ...CANOPIES]);
  for (const b of buildings) if (b.look === 'ferryCanopy') { b.edge = '#a9adab'; b.rc = '#8d9290'; }
  return found;
}
