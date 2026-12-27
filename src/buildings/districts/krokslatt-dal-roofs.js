// Older villas between Krokslätt and Mölndal, x 2000 to 2900 and z 3380 to 3930 (T59), whose roofs are not one plain ridge along the house: read by eye off the city's aerial photo of 2021, one by one.
// 90 villas there have no roof shape in the data; most of those not listed here agree with the photo, five could not be settled: docs/reference/molndal-krokslatt.md.
import { houseAt } from './settle.js';

// [x, z of the middle of the house in metres, east and south, roof in the words of ../gables.js]
export const ROOFS = [
  [2034.8, 3525.8, 'D@-4.5:5/1.8'], [2056.1, 3525.2, 'V[-5.6:4.3] R@-2:7'], [2155.7, 3534, 'U@0.3:6'], [2225, 3514.1, 'V[-3:5.6] R@1.9:3.5 L@-0.1:4'],
  [2012.5, 3579, 'U@1.5:6 D@1.5:6'], [2025.4, 3571.1, 'V[-5:4.5] R@-1.1:4 L@-0.2:4.7'], [2039.8, 3562.9, 'V R@2:4'], [2085.8, 3551.1, 'V'],
  [2166.9, 3577.2, 'U@-1.6:3.8'], [2237.2, 3554.7, 'd@3.5:3'], [2034.4, 3617.2, 'U@0:5 d@2.5:3.5'], [2055.1, 3624.3, 'V[-3.2:6]'],
  [2078.3, 3615.2, 'U@-1.5:5 D@0.4:4'], [2118.2, 3624.3, 'V[-4.4:4.7] L@2.6:5'], [2144.9, 3628.2, 'U@2:4.5'], [2158.8, 3658.9, 'V[-5.3:3.6] R@-1.4:3.6'],
  [2164.8, 3617.1, 'V[-4.8:3.3] R@2.4:3.3'], [2180.3, 3646.4, 'V[-6.2:4.8] R@-0.9:3.2'], [2262.6, 3605.8, 'V'], [2010.5, 3701.8, 'V'],
  [2019.5, 3664.8, 'V[-5.8:2.5]'], [2027.2, 3719.2, 'V[-2:6.9] L@1.35:7.5 R@0:4.5'], [2048.2, 3707.8, 'D@0.5:3.5'], [2093.8, 3663.7, 'U@-1.8:4'],
  [2124.2, 3678.6, 'V'], [2010.8, 3732.6, 'V[-5.6:3.9] R@-1.5:3.3'], [2039.4, 3773.6, 'U@0:6 D@0:6'], [2059.6, 3758.5, 'V[-3.1:4.6] L@2:3.2'],
  [2079.7, 3741.1, 'U@2.5:5'], [2017.8, 3786.6, 'U@1:5'], [2074.5, 3799.8, 'U@1:3.2'], [2079.3, 3825.7, 'V[-6.1:3.2] R@2:5.5 L@-1.7:4'],
  [2147.6, 3835.7, 'V[-5.1:4] R@1.9:3.4'], [2869.2, 3818.8, 'V'], [2016.8, 3868.3, 'V[-4.8:3.2] R@2:6 L@-2.1:4'], [2058.7, 3840.1, 'V[-3.5:5.1] L@1.6:3.3'],
];

export const LOOKS = {}; // none of its own: the villas keep the walls and colours that molndal.js and parkgatan.js gave them

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (b.mh || b.rs || x < 19800 || x > 29000 || y > -33500 || y < -39500) continue; // decimetres
    const roof = houseAt(ROOFS, b.r[0]);
    if (!roof) continue;
    b.gables = roof[2]; found++;
  }
  return found;
}
