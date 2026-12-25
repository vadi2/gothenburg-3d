// Five houses on the steepest slopes of Toltorp. The map guesses one floor for each; from the air one sees a garage or an entrance at the level of the drive, and a floor
// more on the side where the ground falls by five or six metres. With one floor the lawn above them reached the eaves. Everything else about them stays as for any villa.
import { houseAt } from './settle.js';

// Middle of each house (x east, z south, metres) and its height in decimetres, up to a part of the roof as in the data: enough for two floors below the eaves, 5.2 m from the ground
// halfway down the slope, which leaves 2.8 to 3.3 m of wall above the drive.
const HOUSES = [[1332, 3530, 61], [1307, 3524, 52], [1358, 3539, 61], [1383, 3544, 57], [1818, 4065, 61]];

// The solar panels on the long house before the school's play yard, see panels.js: 37 m of its southern slope, off the city's aerial photo of 2021.
const PANELS = [1747, 3501, '-13.4:23.7,-7.6:-3.2'];

export const LOOKS = {};
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const house = b.g && !b.mh && houseAt(HOUSES, b.r[0]);
    if (house) { b.h = house[2]; found++; }
    if (b.g && houseAt([PANELS], b.r[0])) b.solar = PANELS[2];
  }
  return found;
}
