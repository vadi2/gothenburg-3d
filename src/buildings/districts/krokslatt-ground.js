// Krokslätt south of z 2300 stands on slopes of four to seven metres in the depth of a house. Where the game's ground, one height every 16 m, lies too low beside such a drop,
// the ground floor begins where the city's survey has it; the eaves then come out as high above the sea as measured.
import { houseAt } from './settle.js';
import FLOORS from './floors-krokslatt.js';

export const HOUSES = FLOORS.filter(([x, z]) => !(x === 1582 && z === 2566)); // the school gains half a metre by it and loses its door to the yard

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 8000 || x > 19500 || y > -22500 || y < -33500) continue;
    const floor = houseAt(HOUSES, b.r[0]);
    if (floor) b.floor = floor[2];
  }
  return 0; // it gives no looks
}
