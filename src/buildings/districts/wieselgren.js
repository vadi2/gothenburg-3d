// Wieselgrensplatsen, the post-war slabs round it and down to Stillestorpsgatan, and the brick blocks along Övre Hallegatan.
// What each house is: Göteborgs stadsmuseum's "Moderna Göteborg", Lundby, with its photos. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Read off the aerial photo: the pale green and
// yellow ends of the slabs at Stillestorpsgatan. Which of the other slabs has which pale colour is a guess.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';
import { DORMERS } from './wieselgren-dormers.js';

const slab = (walls) => ({ style: LAMELLA, walls, foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5 });

export const LOOKS = {
  // Three floors of about 1950, plastered, under a tiled roof.
  lowPlaster: slab(['#ddd2ae', '#e0dac9', '#d8cba0', '#dcd6c0']),
  lowGreen: slab(['#c3cfbd']),
  lowYellow: slab(['#e0c98c', '#dcc384']),
  // The square of 1960s shops: slabs of eight floors with red fields under the bays, a band of copper on top, shops below.
  wieselSlab: { style: LAMELLA, walls: ['#ddd6b8'], rail: '#96625b', glazed: 1, foot: [3.6, '#33332f'], roof: 'flat', cap: '#7f8c83', board: 1.3 },
  wieselCentre: { style: MODERN, walls: ['#5a6c61'], seed: 62, foot: [3.8, '#2b2c2b'], roof: 'flat', cap: '#5a6c61', board: 0.9 }, // folded copper over black slate
  wieselClinic: { style: MODERN, hall: 4, walls: ['#b9603c'], seed: 62, bands: { col: '#5a6c61', from: 0, to: 0.16 }, foot: [3.8, '#2b2c2b'], roof: 'flat', cap: '#5a6c61', board: 1 }, // orange fields under the windows
  virvel: { style: LAMELLA, walls: ['#dad3a9'], roof: 'gabled', tiles: 1, pitch: 0.3 }, // seven floors on a bent plan
  // Övre Hallegatan and Fjällvindsgatan, 1965 to 1969: yellow brick, white windows and balconies, a white edge to a roof that is nearly flat.
  linjal: { style: LAMELLA, walls: ['#ad9566'], brick: 1, rail: '#d5d8d0', roof: 'flat', cap: '#dcdcd6', board: 0.5 },
};

// A point inside each house (metres east and north), its look, its height in metres (2: measured at the eaves, also where the map has one).
const HOUSES = [
  [-2217, 1737, 'lowPlaster', 11.8, 2], // Östanvindsgatan 8A
  [-2159, 1733, 'lowPlaster', 11.6, 2], // Östanvindsgatan 6A
  [-2102, 1731, 'lowPlaster', 12.3, 2], // Östanvindsgatan 4A
  [-2044, 1729, 'lowPlaster', 12.2, 2], // Nordanvindsgatan 6
  [-1938, 1736, 'lowPlaster', 11.4, 2], // Wieselgrensgatan 6A
  [-1812, 1734, 'lowPlaster', 11.8, 2], // Kabbeleksgatan 3A
  [-1777, 1728, 'lowPlaster', 11.3, 2], // Konvaljegatan 4A
  [-2201, 1693, 'lowPlaster', 11.8, 2], // Västanvindsgatan 9A
  [-2188, 1647, 'lowPlaster', 12.3, 2], // Västanvindsgatan 14A
  [-2143, 1690, 'lowPlaster', 12.0, 2], // Västanvindsgatan 7A
  [-2137, 1646, 'lowPlaster', 12.0, 2], // Västanvindsgatan 10A
  [-2086, 1689, 'lowPlaster', 11.5, 2], // Västanvindsgatan 3A
  [-2080, 1642, 'lowPlaster', 11.5, 2], // Västanvindsgatan 6A
  [-2022, 1685, 'lowPlaster', 11.4, 2], // Nordanvindsgatan 4A
  [-1942, 1683, 'lowPlaster', 11.5, 2], // Wieselgrensgatan 4A
  [-1891, 1684, 'lowPlaster', 11.1, 2], // Långängen 41A
  [-1854, 1684, 'lowPlaster', 11.2, 2], // Kabbeleksgatan 2A
  [-1814, 1683, 'lowPlaster', 11.5, 2], // Kabbeleksgatan 1A
  [-1778, 1680, 'lowPlaster', 11.4, 2], // Konvaljegatan 2
  [-1740, 1679, 'lowPlaster', 11.3, 2], // Konvaljegatan 1
  [-1704, 1677, 'lowPlaster', 11.5, 2], // Tjärblomsgatan 2A
  [-2239, 1633, 'lowPlaster', 11.6, 2], // Sunnanvindsgatan 6
  [-2223, 1582, 'lowPlaster', 11.4, 2], // Sunnanvindsgatan 4
  [-2175, 1602, 'lowPlaster', 12.0, 2], // Västanvindsgatan 12A
  [-2122, 1605, 'lowPlaster', 12.1, 2], // Västanvindsgatan 8A
  [-2068, 1606, 'lowPlaster', 11.1, 2], // Västanvindsgatan 4A
  [-2065, 1564, 'lowPlaster', 11.3, 2], // Guldpokalsgatan 3A
  [-2023, 1603, 'lowPlaster', 11.5, 2], // Guldpokalsgatan 1A
  [-2206, 1530, 'lowPlaster', 11.4, 2], // Sunnanvindsgatan 2
  [-2156, 1539, 'lowPlaster', 10.8, 2], // Guldpokalsgatan 7A
  [-2148, 1490, 'lowPlaster', 11.1, 2], // Guldpokalsgatan 6A
  [-2111, 1552, 'lowPlaster', 11.2, 2], // Guldpokalsgatan 5A
  [-2106, 1501, 'lowPlaster', 10.9, 2], // Guldpokalsgatan 4A
  [-2065, 1512, 'lowPlaster', 10.9, 2], // Guldpokalsgatan 2A
  [-1989, 1526, 'lowPlaster', 11.1, 2], // Nordanvindsgatan 2
  [-2189, 1478, 'lowPlaster', 11.0, 2], // Guldpokalsgatan 8A
  [-1888, 1737, 'lowGreen', 11.6, 2], // Wieselgrensgatan 7
  [-1850, 1735, 'lowGreen', 11.3, 2], // Kabbeleksgatan 4A
  [-2008, 1086, 'lowGreen', 10.9, 2],
  [-1977, 1081, 'lowGreen', 11.1, 2],
  [-1947, 1080, 'lowGreen', 11.0, 2],
  [-1919, 1080, 'lowYellow', 11.0, 2],
  [-1891, 1080, 'lowYellow', 11.0, 2],
  [-1863, 1080, 'lowYellow', 10.7, 2], // Västra Stillestorpsgatan 17A
  [-1836, 1081, 'lowYellow', 10.7, 2], // Rambergsvägen 15A
  [-1807, 1081, 'lowYellow', 11.2, 2],
  [-1758, 1062, 'lundbyCourt', 10.5],
  [-1776, 1086, 'lundbyCourt', 10.1],
  [-1702, 1058, 'lundbyCourt', 11.3],
  [-1667, 1090, 'lundbyCourt', 10.5],
  [-1968, 1622, 'wieselSlab', 23.7, 2], // Wieselgrensplatsen 29
  [-1871, 1619, 'wieselSlab', 23.7, 2], // Wieselgrensplatsen 13
  [-1773, 1615, 'wieselSlab', 26.6, 2], // Wieselgrensplatsen 9
  [-1887, 1316, 'virvel', 23.9, 2], // Virvelvindsgatan 18A
  [-1707, 1425, 'virvel', 22.8, 2], // Virvelvindsgatan 10A
  [-1796, 1575, 'wieselClinic'], [-1843, 1562, 'wieselCentre'],
  [-1753, 1383, 'linjal'], [-1720, 1349, 'linjal'], [-1753, 1320, 'linjal'], [-1720, 1284, 'linjal'], [-1720, 1225, 'linjal'], [-1758, 1194, 'linjal', 12.1, 2],
  [-1720, 1168, 'linjal'], [-1754, 1131, 'linjal'], [-1893, 1180, 'linjal'], [-1862, 1132, 'linjal'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'lowPlaster') { const tops = houseAt(DORMERS, b.r[0])?.[2]; if (tops) { b.tops = tops; b.panes = ''; } }
  return found;
}
