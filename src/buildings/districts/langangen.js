// Långängen: the ground between Hjalmar Brantingsgatan, Wieselgrensplatsen, Björlandavägen and Kvillebäcken.
// Seen in: two postcards of Göteborgs stadsmuseum (GhmB:17887, Hjalmar Brantingsgatan about 1950; GMA:14154:36, from the air), the
// city's aerial photo of 2025 for every roof, and OpenStreetMap, which has the material and colour of most slabs. Heights are the map's, but for four slabs measured at the eaves (2 after the height).
// Guesses: the walls of the closed blocks one by one, of the houses of two floors, of Hisinge Hus and of the care home.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const slab = (walls, more) => ({ style: LAMELLA, walls, foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5, tiles: 1, ...more });

export const LOOKS = {
  langBlock: slab(['#dccb93'], { plain: 1 }),
  langBlockPale: slab(['#ddd3b6', '#d9cfae', '#e0d9c6'], { plain: 1 }),
  langangenYellow: slab(['#e0c98c', '#dcc384']),
  langangenPink: slab(['#d3a99a', '#cfa293']),
  langangenRed: slab(['#a5503f']),
  langangenBrick: slab(['#b89f74'], { brick: 1 }),
  langangenPale: slab(['#dedacb', '#dbd3bb']),
  langangenYard: slab(['#dedacb'], { roof: undefined }), // no `roof`: its plan has too many corners for a ridge, so it would get a flat one
  twoPale: slab(['#ddd8c6', '#dccfa6', '#e0dccf']),
  twoYellow: slab(['#dfc67d']),
  twoRow: slab(['#dcd4bd', '#d9c9a0'], { plain: 1 }),
  darkRow: slab(['#cfc8b8'], { plain: 1, pitch: 0.3, sheet: '#4a4d50', tiles: 0 }),
  hisingeHus: { style: MODERN, walls: ['#b9b09c'], seed: 62, roof: 'flat', cap: '#86a894', board: 1.6, deck: ['#4b4e50'] },
  copperL: { style: MODERN, walls: ['#b0714d'], seed: 62, roof: 'flat', cap: '#7fae97', board: 0.9 },
  darkHall: { style: MODERN, walls: ['#4c5055'], seed: 62, roof: 'flat', cap: '#34373a', board: 1.2 },
  lowWorks: { style: MODERN, walls: ['#a9a59b'], seed: 62, roof: 'flat', cap: '#5b5e60', board: 0.6 },
  careHome: { style: MODERN, walls: ['#d9d5c9'], seed: 150, roof: 'flat', cap: '#c9cccb', board: 0.6 },
};

// A point inside each house, metres east and north, and its look.
const HOUSES = [
  // The closed blocks along Hjalmar Brantingsgatan, three floors, begun in the 1930s.
  [-1707, 1586, 'langBlock'], [-1543, 1595, 'langBlock'],
  [-1644, 1584, 'langBlockPale'], [-1480, 1589, 'langBlockPale'], [-1419, 1565, 'langBlockPale'], [-1388, 1618, 'langBlockPale'], [-1363, 1617, 'langBlockPale'],
  [-1357, 1592, 'langBlockPale'], [-1358, 1564, 'langBlockPale'], [-1366, 1530, 'langBlockPale'], [-1398, 1542, 'langBlockPale'], [-1396, 1584, 'langBlockPale'],
  [-1397, 1557, 'langBlockPale'],
  // Långängen and the park behind: slabs of the 1940s, material and colour of each as the map has them.
  [-1702, 1729, 'langangenYellow', 11.3, 2], [-1737, 1730, 'langangenYellow', 11.8, 2], [-1699, 1781, 'langangenYellow'], [-1737, 1783, 'langangenYellow'], [-1662, 1729, 'langangenYellow', 11.5, 2],
  [-1665, 1676, 'langangenYellow', 11.5, 2],
  [-1514, 1722, 'langangenPink'], [-1555, 1671, 'langangenPink'], [-1551, 1776, 'langangenPink'], [-1588, 1777, 'langangenPink'], [-1592, 1673, 'langangenPink'],
  [-1553, 1723, 'langangenRed'], [-1591, 1725, 'langangenRed'],
  [-1516, 1669, 'langangenBrick'], [-1477, 1715, 'langangenBrick'],
  [-1627, 1720, 'langangenYard'], [-1774, 1776, 'langangenPale'], [-1354, 1682, 'langangenPale'], [-1433, 1652, 'langangenPale'], [-1432, 1692, 'langangenPale'],
  [-1388, 1672, 'langangenPale'],
  // Two floors, between Gamla Björlandavägen and Björlandavägen.
  [-1478, 2072, 'twoPale'], [-1531, 2078, 'twoPale'], [-1583, 2078, 'twoPale'], [-1583, 2107, 'twoPale'], [-1594, 2148, 'twoPale'],
  [-1580, 2187, 'twoPale'], [-1580, 2218, 'twoPale'], [-1467, 2174, 'twoPale'], [-1544, 2126, 'twoPale'], [-1509, 2124, 'twoPale'],
  [-1457, 2136, 'twoPale'], [-1472, 2100, 'twoPale'], [-1429, 2101, 'twoPale'], [-1399, 2138, 'twoPale'], [-1372, 2098, 'twoPale'],
  [-1340, 2134, 'twoPale'], [-1343, 2164, 'twoPale'], [-1340, 2194, 'twoPale'], [-1391, 2200, 'twoPale'], [-1406, 2169, 'twoPale'],
  [-1456, 2206, 'twoPale'], [-1301, 2151, 'twoPale'], [-1346, 2058, 'twoPale'], [-1406, 2061, 'twoPale'], [-1582, 2306, 'twoPale'],
  [-1536, 2301, 'twoPale'], [-1491, 2297, 'twoPale'], [-1399, 2288, 'twoPale'], [-1445, 2292, 'twoPale'],
  [-1305, 2090, 'twoYellow'],
  // Row houses with a long tiled roof, and with a dark one.
  [-1713, 2314, 'twoRow'], [-1752, 2318, 'twoRow'], [-1809, 2323, 'twoRow'], [-1781, 2320, 'twoRow'], [-1684, 2312, 'twoRow'],
  [-1655, 2309, 'twoRow'], [-1626, 2307, 'twoRow'],
  [-1811, 1950, 'darkRow'], [-1763, 1958, 'darkRow'], [-1773, 2007, 'darkRow'], [-1722, 1994, 'darkRow'], [-1705, 1944, 'darkRow'],
  [-1678, 2000, 'darkRow'], [-1713, 2160, 'darkRow'], [-1777, 2167, 'darkRow'],
  // Gustaf Dalénsgatan.
  [-1304, 1876, 'hisingeHus'],
  [-1248, 2075, 'copperL'],
  [-1231, 1940, 'darkHall'],
  [-1247, 1877, 'lowWorks'], [-1224, 2018, 'lowWorks'],
  [-1662, 2209, 'careHome'],
];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'hisingeHus') b.rc = undefined; // the layer 'roofs' takes its copper edge for the whole roof
  return n;
}
