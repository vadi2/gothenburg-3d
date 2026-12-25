// Skår south of z 1700, and Kallebäck: doors for houses that had none, and where the ground floor stands, from the city's survey, for the houses that would sink into the slope. The floors are written by pipeline/house_floors.py.
import { giveDoors } from './entrances.js';
import KALLEBACK from './floors-kalleback.js';
import SKAR from './floors-skar.js';
import { houseAt } from './settle.js';

// [x, z] on a wall, in metres. Guesses: the walls towards the turning circle before the office of three wings, where the aerial photo of 2025 has the paths end.
const DOORS = [[3155.6, 3293.4], [3156.6, 3316.7]];

// Its door hangs 1.4 m above the ground: it gets steps.
const STEPS = [[2173, 1941]];

export const LOOKS = {}, FLOORS = [...SKAR, ...KALLEBACK];

/** Sets no looks, only floors and doors: the tables of the district dress these houses. */
export function settle(buildings) {
  for (const b of buildings) {
    if (b.mh) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) b.floor = floor[2];
    if (floor || houseAt(STEPS, b.r[0])) b.dips = 1; // steps as high as the ground at the door needs
  }
  giveDoors(buildings, DOORS.flat());
  return 0;
}
