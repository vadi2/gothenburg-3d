// Five houses on the steepest slopes of Toltorp. The map guesses one floor for each; from the air one sees a garage or an entrance at the level of the drive, and a floor
// more on the side where the ground falls by five or six metres. With one floor the lawn above them reached the eaves. Everything else about them stays as for any villa.
import { houseAt } from './settle.js';

// Middle of each house (x east, z south, metres) and the height of its eaves in decimetres: from the ground halfway down the slope to 2.4 m above the drive.
const HOUSES = [[1332, 3530, 49], [1307, 3524, 49], [1358, 3539, 47], [1383, 3544, 45], [1818, 4065, 54]];

export const LOOKS = {};
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const house = b.g && !b.mh && houseAt(HOUSES, b.r[0]);
    if (house) { b.h = house[2]; found++; }
  }
  return found;
}
