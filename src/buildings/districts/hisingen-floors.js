// Houses north of the river and west of x -2600 that would stand too deep in their slope, or have a height that the city's survey contradicts.
import SURVEYED from './floors-hisingen-west.js'; // written by pipeline/house_floors.py
import { houseAt } from './settle.js';

export const LOOKS = {};

// [x, z, height of the walls in dm, height of the ground floor in the game in m, which only ever lifts a house]. The city's roof edges and its laser-scanned ground (docs/reference/heights.md) give the eaves;
// the walls are 2.6 m where that leaves one storey on a slope. The map had only guessed the heights of those, at 4 to 10 m.
export const HEIGHTS = [
  [-3169, -3186, 26, 17.1], [-3967, -3061, 26, 60.0], [-3185, -2615, 26, 22.1], [-4019, -1088, 26, 28.3], [-3607, -1927, 26, 53.9], [-3589, -1738, 26, 47.6],
  [-4230, -1045, 26, 41.6], [-3153, -1583, 26, 34.6], [-3024, -1658, 26, 25.5], [-3230, -1487, 26, 30.8], [-3651, -1880, 26, 51.5],
  [-2684, -1569, 62, 28.2], // two storeys, measured at a lower part before
  [-3410, -2019, 46, 36.4], // orange tiles; the map has its eaves 2 m lower
  [-3222, 521, 85, 8.2],    // beside the brick house in Säterigatan's bend, and 2 m lower than it
];

/** Every ground floor set here, [x, z, height in m]. */
export const FLOORS = [...HEIGHTS.map(([x, z, , floor]) => [x, z, floor]), ...SURVEYED.filter(([x, z]) => !HEIGHTS.some(([u, v]) => u === x && v === z))]; // HEIGHTS goes first

/** Sets the ground floors, and the heights above. Returns 0: it finds no house that the districts did not. */
export function settle(buildings) {
  for (const b of buildings) {
    if (b.r[0][0] > -25000 || b.r[0][1] < -12500) continue;
    const floor = houseAt(FLOORS, b.r[0]), height = houseAt(HEIGHTS, b.r[0]);
    if (floor) b.floor = floor[2];
    if (height) b.h = b.e = height[2]; // the eaves as they are: see isMeasured()
  }
  return 0;
}
