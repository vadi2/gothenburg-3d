// Sankt Sigfridsgatan 83, 2007, three blocks: the top floor is set back behind a terrace the whole length of the side to the woods, under two flat roofs of dark felt with a pale joint
// between them. Traced in the city's aerial photo of 2025; that this floor is one storey high, and its height in the middle block's lower corner, are guesses. docs/reference/skar-north.md
import { LOOKS as SOUTH } from './skar-south.js';
import { settleHouses } from './settle.js';

const TOP = 30; // dm, the floor that is set back

// `ring`: the top floor, metres east and north. `works`: the joint, hatches and fans, from the terrace up, see ../roof-works.js.
const PARTS = {
  north: {
    ring: [2141, -1567.3, 2154.5, -1564.1, 2151.4, -1551, 2137.9, -1554.2],
    works: [
      { at: [2145.3, 1552.6, 2145.5, 1552.6, 2148.5, 1565.3, 2148.3, 1565.4], skin: 'pale', walls: 3.06 },
      { at: [2147.7, 1557.5, 2148.7, 1557.3, 2148.9, 1558.2, 2147.9, 1558.5], skin: 'white', walls: 3.7 },
      { at: [2145, 1559.8, 2145.8, 1559.6, 2146, 1560.4, 2145.2, 1560.6], skin: 'white', walls: 3.7 },
      { at: [2142.9, 1556.5, 2143.5, 1556.3, 2143.7, 1557, 2143, 1557.2], skin: 'white', walls: 3.7 },
    ],
  },
  middle: {
    ring: [2145.9, -1603.9, 2159.9, -1600.7, 2156, -1583.4, 2151.5, -1584.5, 2149.5, -1576, 2140, -1578.2],
    works: [
      { at: [2150.3, 1584.8, 2150.5, 1584.8, 2154.4, 1601.8, 2154.2, 1601.8], skin: 'pale', walls: 3.06 },
      { at: [2152, 1587, 2153, 1586.8, 2153.2, 1587.8, 2152.2, 1588], skin: 'white', walls: 3.7 },
      { at: [2149.6, 1590.5, 2150.4, 1590.4, 2150.6, 1591.1, 2149.8, 1591.3], skin: 'white', walls: 3.7 },
      { at: [2146.8, 1584.1, 2147.4, 1583.9, 2147.6, 1584.6, 2146.9, 1584.7], skin: 'white', walls: 3.7 },
      { at: [2150, 1596.2, 2150.8, 1596, 2151, 1596.8, 2150.2, 1597], skin: 'white', walls: 3.7 },
      { at: [2153.9, 1595.3, 2154.7, 1595.1, 2154.9, 1595.9, 2154.1, 1596.1], skin: 'white', walls: 3.7 },
      { at: [2149.6, 1576, 2154, 1575, 2155.9, 1583.3, 2151.5, 1584.3], skin: 'dark', walls: 2.2 },
    ],
  },
  south: {
    ring: [2160, -1639, 2173, -1635.8, 2166.4, -1609.7, 2153.4, -1612.9],
    works: [
      { at: [2161.2, 1611.2, 2161.4, 1611.1, 2167.9, 1636.9, 2167.7, 1636.9], skin: 'pale', walls: 3.06 },
      { at: [2165.1, 1621.9, 2166.1, 1621.6, 2166.3, 1622.6, 2165.4, 1622.9], skin: 'white', walls: 3.7 },
      { at: [2162.8, 1625.5, 2163.6, 1625.3, 2163.8, 1626.1, 2163, 1626.3], skin: 'white', walls: 3.7 },
      { at: [2159.8, 1618.9, 2160.5, 1618.8, 2160.6, 1619.4, 2160, 1619.6], skin: 'white', walls: 3.7 },
      { at: [2163.3, 1631.2, 2164.2, 1631, 2164.4, 1631.9, 2163.5, 1632.1], skin: 'white', walls: 3.7 },
      { at: [2167.2, 1630.3, 2168, 1630.1, 2168.2, 1630.9, 2167.4, 1631.1], skin: 'white', walls: 3.7 },
    ],
  },
};

const flats = ({ ring, works }, h) => ({
  ...SOUTH.skarFlats, deck: ['#8d8a84'], works,
  tower: { ring, h, wall: '#b9b6ad', cap: '#5a6066', deck: '#4b545b', noPlant: 1 },
});
export const LOOKS = { skarFlatsNorth: flats(PARTS.north, 9.2), skarFlatsMiddle: flats(PARTS.middle, 12.1), skarFlatsSouth: flats(PARTS.south, 12.3) };

const HOUSES = [[2145, 1559, 'skarFlatsNorth', 92 - TOP], [2149, 1590, 'skarFlatsMiddle', 121 - TOP], [2162, 1625, 'skarFlatsSouth', 123 - TOP]];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
