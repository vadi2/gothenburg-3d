// Café Slätta Damm, a hut of one room by the pond in Hisingsparken (T73). Outline and eaves are the city's survey, the dark roof its aerial photo of 2025; walls and door are guesses. x east and z south, m.
import { WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = { dammCafe: { style: WOOD, walls: ['#c9b48a'], plain: 1, roof: 'gabled', pitch: 0.3, sheet: '#3f494c', stack: 0 } };
export function settle(buildings) {
  const found = settleHouses(buildings, [[-2234.4, -2921.7, 'dammCafe']], LOOKS);
  const cafe = buildings.find((b) => b.look === 'dammCafe');
  if (cafe) { cafe.rs = 'gabled'; cafe.doors = [-2235, -2926.2]; } // to its tables
  return found;
}
