// Olofshöjd, student homes of 1968: about thirty houses of three floors round yards on a slope. Orange-red brick, end walls without a
// window, roofs that fall towards the yards behind a high edge of brown sheet. From the city museum's book, see
// docs/reference/chalmers-and-guldheden.md. Which houses belong to it is read off the book's map; that every high edge faces out is a guess.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  olofshojd: { style: LAMELLA, walls: ['#ad7552', '#aa7250', '#b17956'], brick: 1, roof: 'skillion', pitch: 0.34, falls: [1560, -2205], sheet: '#5a514a', felt: '#5a514a', trim: 1, plain: 1,
    pairs: { white: '#e4e3dd', edge: '#7d6b5c', copper: '#6b5344', door: '#2f3a38' } },
};

const LOW = 103; // dm, three floors where the map only guesses
// Middle of each house on the map (x east, z south, metres).
const HOUSES = [
  [1477, 2081], [1506, 2070], [1537, 2076], [1470, 2107], [1483, 2131], [1498, 2130], [1514, 2108], [1540, 2117], [1555, 2111], [1556, 2149], [1572, 2150],
  [1510, 2159], [1496, 2167], [1536, 2172], [1470, 2192], [1486, 2199], [1507, 2210], [1561, 2190], [1581, 2185], [1577, 2216], [1575, 2249], [1581, 2277],
  [1458, 2225], [1476, 2229], [1476, 2264], [1489, 2258], [1475, 2293], [1512, 2290], [1496, 2320], [1526, 2337], [1542, 2307], [1543, 2213], [1546, 2258],
  [1605, 2165], [1624, 2202], [1635, 2229], [1633, 2260], [1653, 2260], [1639, 2292], [1658, 2288], [1656, 2324], [1595, 2306], [1623, 2313], [1601, 2338], [1612, 2365],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES.map(([x, z]) => [x, z, 'olofshojd', LOW]), LOOKS);
