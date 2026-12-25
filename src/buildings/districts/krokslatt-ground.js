// Krokslätt south of z 2300 stands on slopes of four to seven metres in the depth of a house. Where the game's ground, one height every 16 m, lies too low beside such a drop,
// the ground floor begins where the city's survey has it; the eaves then come out as high above the sea as measured.
import { houseAt } from './settle.js';
import FLOORS from './floors-krokslatt.js';

// The school gains half a metre by it and loses its door to the yard.
const AS_IT_WAS = [[1582, 2566]];

export const LOOKS = {};
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const floor = b.e && !houseAt(AS_IT_WAS, b.r[0]) && houseAt(FLOORS, b.r[0]);
    if (floor) { b.floor = floor[2]; found++; }
  }
  return found;
}
