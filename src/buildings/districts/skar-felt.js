// Skår north of z 1700: villas under a smooth grey roof. The city's aerial photo of 2025 shows neither seams nor tiles on them, so felt is a guess; the colour is measured there,
// on the sunlit half of each. All else stays as the tables of the district say, so this one runs after them. docs/reference/skar-north.md
import { LOOKS as ORGRYTE } from './orgryte.js';
import { LOOKS as RANGEL } from './rangeltorp.js';
import { LOOKS as SKAR } from './skar.js';
import { LOOKS as SKAR_SOUTH } from './skar-south.js';
import { LOOKS as VILLAS } from './skar-villas.js';
import { houseAt } from './settle.js';

export const LOOKS = Object.fromEntries(Object.entries({ ...ORGRYTE, ...RANGEL, ...SKAR, ...SKAR_SOUTH, ...VILLAS }).map(([name, l]) => [`${name}Felt`, { ...l, tiles: undefined, sheet: undefined, felt: undefined, pasted: 1 }]));

// [x, z of the middle, colour on the photo]
const GREY = [
  [1908, 1462, '#5e6566'], [1925, 1504, '#5e686e'], [1959, 1524, '#535c66'], [1970, 888, '#697379'], [2021, 1482, '#5f676d'], [2024, 848, '#555c61'],
  [2034, 1109, '#6e7070'], [2046, 1087, '#717475'], [2046, 1108, '#323539'], [2143, 1001, '#899197'], [2144, 1042, '#6e7273'], [2165, 913, '#767c7d'],
  [2179, 965, '#464a4f'], [2186, 1423, '#373e44'], [2205, 943, '#57595a'], [2246, 909, '#434649'], [2269, 1606, '#4b5155'], [2272, 976, '#383e42'],
  [2322, 1565, '#50585d'], [2323, 1262, '#41494e'], [2324, 1401, '#5c6060'], [2328, 1586, '#3a4248'], [2361, 1573, '#3f464e'], [2367, 1454, '#929697'],
  [2439, 1523, '#858c91'], [2449, 1561, '#7c8388'], [2456, 1690, '#697379'], [2466, 1646, '#656e73'], [2467, 1064, '#969898'], 
  [2470, 1604, '#787e81'], [2489, 1697, '#808283'], [2496, 1673, '#5a6368'], [2497, 1554, '#586165'], [2499, 1573, '#5f686c'], [2499, 1653, '#6b757c'],
  [2502, 1390, '#646e75'], [2502, 1613, '#848d90'], [2502, 1632, '#707a80'], [2507, 1531, '#606a6e'], [2521, 1096, '#414b51'], [2528, 1691, '#525a5e'],
  [2532, 1520, '#464f55'], [2539, 1559, '#5f6a71'], [2557, 1417, '#7a8388'], [2558, 1378, '#677177'], [2559, 1398, '#636c72'], [2561, 1618, '#495157'],
  [2586, 1621, '#383e43'], [2590, 1646, '#5e6569'], [2609, 931, '#373b41'], [2616, 912, '#5b6064'], [2618, 991, '#474d50'], [2633, 980, '#22282e'],
  [2649, 1583, '#626c72'], [2673, 1447, '#53575b'], [2696, 1627, '#969898'], [2738, 844, '#3f464b'],
];

export function settle(buildings) {
  for (const b of buildings) {
    const house = LOOKS[`${b.look}Felt`] && houseAt(GREY, b.r[0]);
    if (house) { b.look += 'Felt'; b.rc = house[2]; }
  }
  return 0; // counted where they got their look
}
