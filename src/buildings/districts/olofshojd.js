// Olofshöjd, student homes of 1968: some fifty houses round yards on a slope, three floors of orange-red brick over one of grey concrete. End walls
// without a window, orange-red roofs that fall towards the yards behind a high edge. Colours and floors after an air photo, docs/reference/krokslatt.md. The city museum's book,
// see docs/reference/chalmers-and-guldheden.md, has the rest. Which houses belong to it is read off the book's map; that every high edge faces out is a guess.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const HOME = { style: LAMELLA, walls: ['#a96f50', '#a56b4d', '#ad7454'], brick: 1, roof: 'skillion', pitch: 0.2, falls: [1560, -2205], felt: '#d9764f', trim: 1, plain: 1,
    pairs: { white: '#e4e3dd', edge: '#7d6b5c', copper: '#6b5344', door: '#2f3a38' } };
export const LOOKS = {
  olofshojd: HOME,
  olofshojdTall: { ...HOME, foot: [3.1, '#96958f'] }, // where the ground falls away, the floor of concrete stands free
};

const TALL = 117; // dm, measured: four floors
// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [1468, 2190], [1456, 2227], [1475, 2262], [1489, 2258], [1546, 2258], [1476, 2229], [1505, 2210], [1487, 2197], [1536, 2172], [1544, 2213], [1577, 2216],
  [1561, 2190], [1581, 2185], [1624, 2202], [1635, 2229], [1575, 2249], [1633, 2260], [1639, 2292], [1623, 2313], [1595, 2306], [1581, 2277], [1512, 2290],
  [1475, 2293], [1542, 2306], [1526, 2337], [1496, 2320], [1493, 2355], [1601, 2338], [1612, 2365], [1639, 2354], [1658, 2322], [1658, 2288], [1653, 2260],
  [1606, 2168], [1574, 2147], [1556, 2149], [1510, 2159], [1495, 2166], [1481, 2133], [1498, 2130], [1514, 2108], [1540, 2117], [1556, 2114], [1536, 2078],
  [1506, 2070], [1477, 2081], [1470, 2107],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map(([x, z]) => [x, z, 'olofshojd']), LOOKS);
  for (const b of buildings) if (b.look === 'olofshojd' && b.h >= TALL) b.look = 'olofshojdTall';
  return found;
}
