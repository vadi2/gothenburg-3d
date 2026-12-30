// Långängen: the ground between Hjalmar Brantingsgatan, Wieselgrensplatsen, Björlandavägen and Kvillebäcken.
// Seen in: two postcards of Göteborgs stadsmuseum (GhmB:17887, Hjalmar Brantingsgatan about 1950; GMA:14154:36, from the air), the
// city's aerial photo of 2025 for every roof, and OpenStreetMap, which has the material and colour of most slabs. Heights are the map's, but for four slabs measured at the eaves (2 after the height).
// Guesses: the walls of the closed blocks one by one, of the houses of two floors, of Hisinge Hus and of the care home.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const slab = (walls, more) => ({ style: LAMELLA, walls, foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5, tiles: 1, ...more });

// The care home round two courts: low sheet roofs, five wings of them, with solar cells on the slopes that face south or east. Off the photo; how steep is a guess.
// A wing: [ridge or upper edge from, to, lower edge there and here], metres east and south; one slope each, `high` at the ridge.
const HIGH = 1.7, LOW = 0.15;
const slope = ([ax, az, bx, bz, cx, cz, dx, dz], cells = []) => {
  const at = (u, v) => [0, 1].map((i) => ([ax, az][i] * (1 - u) + [bx, bz][i] * u) * (1 - v) + ([dx, dz][i] * (1 - u) + [cx, cz][i] * u) * v), h = (v) => HIGH + (LOW - HIGH) * v;
  const piece = (skin, u0, u1, v0, v1, up) => ({ at: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat(), skin, walls: h(v1) + up, rise: h(v0) - h(v1), ridge: 0 });
  return [piece('light', 0, 1, 0, 1, 0), ...cells.map(([u0, u1, v0, v1]) => piece('panel', u0, u1, v0, v1, 0.1))];
};
const CARE_ROOF = [
  slope([-1696.4, -2227.6, -1624.6, -2221.2, -1623.8, -2228.4, -1696.4, -2235.7]),
  slope([-1695.7, -2227.5, -1626.4, -2221.4, -1627.2, -2213, -1696.4, -2219.6], [[0.09, 0.45, 0.08, 0.45], [0.15, 0.38, 0.5, 0.88], [0.55, 0.91, 0.08, 0.45], [0.62, 0.85, 0.5, 0.88]]),
  slope([-1698.7, -2196.1, -1629.4, -2189.9, -1628.6, -2198.4, -1697.8, -2204.8]),
  slope([-1699.8, -2196.2, -1627.8, -2189.8, -1628.8, -2181, -1701.2, -2188.2], [[0.02, 0.34, 0.12, 0.88], [0.38, 0.62, 0.12, 0.88], [0.66, 0.98, 0.12, 0.88]]),
  slope([-1660.6, -2222, -1662.6, -2194, -1673.8, -2194, -1671.8, -2222]),
  slope([-1660.6, -2222, -1662.6, -2194, -1651.4, -2194, -1649.4, -2222], [[0.12, 0.42, 0.12, 0.55], [0.24, 0.88, 0.6, 0.9], [0.5, 0.92, 0.12, 0.55]]),
  slope([-1695.8, -2225, -1698.8, -2194, -1688.6, -2194, -1686.4, -2225], [[0.18, 0.88, 0.5, 0.9], [0.08, 0.36, 0.1, 0.45]]),
  slope([-1626.7, -2217, -1629, -2192, -1638, -2192, -1636.2, -2217]),
].flat();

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
  darkRow: slab(['#cfc8b8'], { plain: 1, pitch: 0.3, sheet: '#4a4d50', tiles: 0 }),
  hisingeHus: { style: MODERN, walls: ['#b9b09c'], seed: 62, roof: 'flat', cap: '#86a894', board: 1.2, deck: ['#8fb9a0'], noPlant: 1, // a flat roof of green copper; on it a storey and a half more under dark felt, and a box of copper. Heights: the city's base map, the box by its shadow
    tower: [{ ring: [-1320.8, 1886.9, -1283.3, 1885.6, -1284.2, 1861.9, -1321.9, 1864.0], h: 5.4, wall: '#b9b8ae', cap: '#9fb5a8', deck: '#55585b', blind: 1 }, { ring: [-1304.6, 1881.2, -1291.2, 1880.8, -1291.8, 1868.1, -1305.2, 1868.3], from: 5.4, h: 7.8, wall: '#86a894', cap: '#86a894', deck: '#94bfa6', blind: 1, noPlant: 1 }] },
  copperL: { style: MODERN, walls: ['#b0714d'], seed: 62, roof: 'flat', cap: '#7fae97', board: 0.9 },
  darkHall: { style: MODERN, walls: ['#4c5055'], seed: 62, roof: 'flat', cap: '#34373a', board: 1.2 },
  lowWorks: { style: MODERN, walls: ['#a9a59b'], seed: 62, roof: 'flat', cap: '#5b5e60', board: 0.6 },
  careHome: { style: MODERN, walls: ['#d9d5c9'], seed: 150, roof: 'flat', cap: '#d9dad5', felt: '#d9dad5', board: 0.4, works: CARE_ROOF },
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
  [-1536, 2301, 'twoPale'], [-1399, 2288, 'twoPale'],
  [-1305, 2090, 'twoYellow'],
  // Row houses with a dark roof.
  [-1811, 1950, 'darkRow'], [-1763, 1958, 'darkRow'], [-1773, 2007, 'darkRow'], [-1722, 1994, 'darkRow'], [-1705, 1944, 'darkRow'],
  [-1678, 2000, 'darkRow'], [-1713, 2160, 'darkRow'], [-1777, 2167, 'darkRow'],
  // Gustaf Dalénsgatan.
  [-1304, 1876, 'hisingeHus', 93],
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
