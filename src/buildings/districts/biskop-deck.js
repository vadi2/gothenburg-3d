// The parking deck in Biskopsgården beyond the edge of the map, at (-4186, -1384): a pale slab of concrete in the shape of an L, with asphalt behind it at the same height (T62).
// Its outline is read off the city's aerial photo of 2025, its height off the city's laser scan (both CC0): 50.3 m above the sea, 48.3 in the game. Here it lies 0.3 m higher, as the game's ground comes up to 48.5 m inside it.
// The asphalt and the cars on the slab: src/yards/far/biskop-deck.js. What its walls look like shows in no open photo: a guess.
import { INDUSTRY } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

/** Metres in the game: from here its height counts, so that the slab lies at 48.6. The walls go on down to the ground. */
export const FLOOR = 45.2;
const CONCRETE = '#9b9c8c', WALL = '#9c998f';
const X = -4185.5, Z = -1384.5; // the middle of the deck
const { LOOKS, named } = nameLooks('biskopDeck', [
  [X, Z, { style: INDUSTRY, plain: 1, blind: 1, gable: WALL, walls: [WALL], roof: 'flat', cap: CONCRETE, board: 1.1, deck: [CONCRETE], noPlant: 1, paved: 1, street: 1 }],
]);
export { LOOKS };
/** For tests/solar-panels.mjs: the house whose floor is set here. */
export const FLOORS = [[X, Z, FLOOR]];

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (b.look in LOOKS) { b.floor = FLOOR; b.exact = 1; }
  return found;
}
