// Eleven houses round Björkekärr that would begin half a metre or more too low in their slope: the ground floor from the city's survey, by pipeline/house_floors.py (T67).
import { houseAt } from './settle.js';
import FLOORS from './floors-torpa-east.js';

export const HOUSES = FLOORS.filter(([x, z]) => !(x === 4167 && z === -1037)); // the middle one of five parts of a school under one roof, which must stay level

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 38000 || x > 46000 || y < 4000 || y > 20000) continue;
    const floor = houseAt(HOUSES, b.r[0]);
    if (floor) b.floor = floor[2];
  }
  return 0; // it gives no looks
}
