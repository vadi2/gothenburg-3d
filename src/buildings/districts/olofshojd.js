// Olofshöjd, student homes of 1968: some fifty houses round yards on a slope, three floors of orange-red brick over one of grey concrete. End walls
// without a window, orange-red roofs with one slope behind a high edge, 1.9 m from eaves to edge (base map; 14 degrees in the city's plan of 2016).
// Colours and floors after an air photo, docs/reference/krokslatt.md. The city museum's book, see docs/reference/chalmers-and-guldheden.md, has the rest. Which
// houses belong to it is read off the book's map.
import { LAMELLA, MODERN } from '../styles.js';
import { boxMiddle, settleHouses } from './settle.js';

const HOME = { style: LAMELLA, walls: ['#a96f50', '#a56b4d', '#ad7454'], brick: 1, roof: 'skillion', steep: 1, pitch: 0.55, highest: 1.9, felt: '#d9764f', clay: [0.76, 0.6], trim: 1, plain: 1,
    pairs: { white: '#e4e3dd', edge: '#7d6b5c', copper: '#6b5344', door: '#2f3a38' } };
// A point far off on each side, in metres east and north: where the roofs fall to.
const SIDES = { E: [1e5, 0], W: [-1e5, 0], S: [0, -1e5], N: [0, 1e5] };
export const LOOKS = Object.fromEntries(Object.entries(SIDES).flatMap(([way, falls]) => [
  [`olofshojd${way}`, { ...HOME, falls }],
  [`olofshojd${way}Tall`, { ...HOME, falls, foot: [3.1, '#96958f'] }], // where the ground falls away, the floor of concrete stands free
]));
LOOKS.olofshojdNew = { ...HOME, falls: SIDES.E, pitch: 1, highest: 4.8, felt: '#d8875e' }; // the two of about 2020: twice as deep, so their high edge is higher
// The porches along the rows, two floors high and glazed under blue-grey sheet (pipeline/krokslatt-north-porches.json).
LOOKS.olofshojdPorch = { style: MODERN, walls: ['#9fb0ae'], seed: 255, roof: 'flat', felt: '#74818c', noPlant: 1 };

const TALL = 117; // dm, measured: four floors
// Middle of each house on the map (x east, z south, metres) by the side its roof falls to, read off the heights of both eaves in the city's base map; a third number: its measured
// height in dm, where the map's is more than 1.5 m off.
const HOUSES = {
  New: [[1546, 2258, 137], [1544, 2213]],
  E: [
    [1456, 2227], [1475, 2262], [1561, 2190], [1633, 2260], [1639, 2292], [1475, 2293], [1496, 2320], [1493, 2355], [1556, 2149],
    [1495, 2166], [1481, 2133], [1540, 2117], [1470, 2107],
  ],
  W: [
    [1489, 2258], [1476, 2229], [1487, 2197], [1577, 2216], [1581, 2185], [1624, 2202], [1635, 2229], [1575, 2249], [1595, 2306], [1581, 2277], [1542, 2306],
    [1601, 2338], [1612, 2365], [1658, 2322], [1658, 2288], [1653, 2260], [1606, 2168, 101], [1574, 2147], [1510, 2159], [1498, 2130], [1556, 2114, 90], [1536, 2078],
  ],
  S: [
    [1505, 2210], [1536, 2172], [1623, 2313], [1512, 2290], [1506, 2070], [1477, 2081],
  ],
  N: [
    [1526, 2337], [1639, 2354], [1514, 2108],
  ],
};

export function settle(buildings) {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([way, list]) => list.map(([x, z, h]) => [x, z, `olofshojd${way}`, h, 1])), LOOKS);
  for (const b of buildings) {
    if (b.c === 'conservatory') {
      const [x, z] = boxMiddle(b.r[0]);
      if (x > 1450 && x < 1670 && z > 2060 && z < 2340) b.look = 'olofshojdPorch';
      continue;
    }
    if (!LOOKS[b.look]) continue;
    b.e = b.h; // all measured at the eaves, see isMeasured()
    if (LOOKS[`${b.look}Tall`] && b.h >= TALL) b.look += 'Tall';
  }
  return found;
}
