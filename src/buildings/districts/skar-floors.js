// Skår south of z 1700, and Kallebäck: where the ground floor stands, from the city's survey, for the houses that would sink into the slope. Written by pipeline/house_floors.py.
import KALLEBACK from './floors-kalleback.js';
import SKAR from './floors-skar.js';
import { houseAt } from './settle.js';

export const LOOKS = {}, FLOORS = [...SKAR, ...KALLEBACK];

/** Sets no looks, only floors: the tables of the district dress these houses. */
export function settle(buildings) {
  for (const b of buildings) {
    if (b.mh) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) { b.floor = floor[2]; b.dips = 1; } // dips: steps as high as the ground at the door needs
  }
  return 0;
}
