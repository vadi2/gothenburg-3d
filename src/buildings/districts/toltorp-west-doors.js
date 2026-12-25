// Doors of houses in the western half of Toltorp, on the wall towards the street or the lane, where the aerial photo of 2021 shows forecourts, cars and paths; where on that wall is a guess.
// Without them these doors hung in the air on a slope, opened onto a garage, a shed or the next house, or lay behind the garden fence. See docs/reference/toltorp.md.
import { houseAt } from './settle.js';

// [middle of the house, its doors as x, z, ...], metres east and south. No door at all: a part of a house that is entered through another.
const DOORS = [
  // The terraces from 864,3950 to 943,4024: six homes each, as many as pairs of chimneys.
  [864.5, 3950.3, 847.3, 3957.4, 852.4, 3952.7, 857.5, 3947.9, 862.6, 3943.2, 867.7, 3938.4, 872.8, 3933.7],
  [890.8, 3974.6, 874.1, 3981.5, 879.0, 3976.8, 883.9, 3972.1, 888.8, 3967.5, 893.6, 3962.8, 898.5, 3958.1],
  [917.2, 3998.7, 900.2, 4005.5, 905.3, 4000.9, 910.3, 3996.2, 915.4, 3991.6, 920.4, 3986.9, 925.5, 3982.3],
  [943.4, 4023.6, 926.4, 4030.6, 931.4, 4025.9, 936.4, 4021.2, 941.4, 4016.4, 946.4, 4011.7, 951.4, 4007.0],
  // The L-shaped houses round 770,3395 and round 808,3360.
  [747.9, 3389.8, 745.9, 3396.8],
  [759.8, 3391.8, 757.9, 3398.9],
  [771.6, 3395.4, 769.9, 3402.6],
  [783.5, 3397.2, 781.8, 3404.3],
  [795.5, 3399.4, 793.9, 3406.6],
  [794.1, 3320.7, 801.8, 3319.4],
  [796.7, 3334.7, 804.4, 3333.5],
  [802.7, 3347.8, 810.4, 3346.6],
  [808.5, 3360.8, 816.1, 3359.7],
  [810.6, 3374.9, 818.3, 3373.8],
  [818.2, 3387.6, 825.9, 3386.4],
  [820.6, 3401.6, 828.3, 3400.4],
  // Single villas.
  [640.2, 3406.6, 635.0, 3405.8],
  [533.4, 3622.6, 528.1, 3626.6],
  [709.8, 4019.8, 714.5, 4018.4],
  // A villa in four parts; the first has the door.
  [570.6, 3973.1, 571.5, 3968.4],
  [551.9, 3980.1], [556.3, 3977.4], [562.8, 3977.1],
];

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    const house = b.c !== 'shed' && b.c !== 'garage' && b.c !== 'roof' && houseAt(DOORS, b.r[0]);
    if (house) b.doors = house.slice(2);
  }
  return 0; // it sets no looks
}
