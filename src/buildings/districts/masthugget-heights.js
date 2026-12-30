// Houses in Masthugget, Majorna and Sandarna that stood far too high or too low, by the roof edges and the ground of the city's base map. docs/reference/masthugget-heights.md says what is
// measured and what is assumed.
import { LAMELLA, MODERN } from '../styles.js';
import { LARGE_WORKS, LEVELS, PAVED_WORKS } from '../../yards/majviken-decks.js';
import { DOOR_PATHS, SOUTH_WORKS, WALK_BEDS } from '../../yards/nordost-deck.js';
import { houseAt, settleHouses } from './settle.js';

const GREY = { style: MODERN, walls: ['#a9a79f'], seed: 60, plain: 1 }, GARDEN = { ...GREY, roof: 'flat', cap: '#8a877d', deck: ['#6f7350'], planted: 1, rim: 0.1, noPlant: 1 };
const COURT = { style: MODERN, walls: ['#a9a79f'], blind: 1, plain: 1, roof: 'flat', cap: '#8a877d', rim: 0.1, noPlant: 1 }, ON = 0.1; // m from the floor up to the edge
export const LOOKS = {
  // The hall by the river: clad in grey sheet, without windows in its high part.
  masthuggetHall: { style: MODERN, walls: ['#8d9292'], gable: '#8d9292', blind: 1, roof: 'flat', cap: '#6d7374', deck: ['#82898a'], noPlant: 1 },
  masthuggetWing: { style: MODERN, walls: ['#9a9b97'], seed: 60, hall: 1, plain: 1, roof: 'flat', cap: '#6d7374', deck: ['#6f7577'], noPlant: 1 },
  masthuggetRow: { ...GREY, sheet: '#b4706c' }, // the low row on Tredje Långgatan, between the high wings of the block
  roofGarden: GARDEN,
  nordostStrip: { ...GARDEN, works: DOOR_PATHS }, nordostSouth: { ...GARDEN, works: SOUTH_WORKS },
  // The courts by Majviken: walls without windows.
  majvikenPaved: { ...COURT, deck: ['#8e938c'], works: PAVED_WORKS }, majvikenHall: { ...COURT, deck: ['#5f6a48'], planted: 1 }, majvikenSmall: { ...COURT, deck: ['#95978f'] }, majvikenLarge: { ...COURT, deck: ['#85847f'], works: LARGE_WORKS },
  oljekvarn: { style: LAMELLA, walls: ['#96543f'], brick: 1, roof: 'gabled', felt: '#a87465', tiles: 1, balcony: { cols: ['#c9c6bd'], to: [0.22, -0.98], every: 3 } }, // the brick is what the game had
  roofWalk: { ...GREY, roof: 'flat', cap: '#8a877d', deck: ['#b3aea2'], rim: 0.1, noPlant: 1, works: WALK_BEDS },
};

/** The entrances of Oljekvarnsgatan 8 to 14 and Djurgårdsgatan 47 A to D: the address points of OpenStreetMap, which lie in the middle of the house, moved out to the street. */
const DOORS = [-1908.3, 1441.5, -1918.8, 1443.9, -1929.2, 1446.1, -1939.7, 1448.4, -1950.1, 1450.7, -1960.5, 1453.0, -1980.4, 1457.4, -1999.2, 1461.6, -1897.9, 1439.3, -1884.2, 1448.3, -1880.2, 1455.3, -1876.3, 1462.1];

/** Middle of each house on the map (x east, z south, metres), its look (0: the one it has), its floor and its eaves in metres over the game's sea, which are those over the real one less 2; its doors and its storeys. */
const HOUSES = [
  [-1360.4, 760.8, 'masthuggetHall', 0, 22.8], [-1394.1, 767.2, 'masthuggetWing', 0, 7.2], [-1372.7, 777.8, 'masthuggetWing', 0, 4.7], [-1352.8, 774.3, 'masthuggetWing', 0, 6.3], [-1338.8, 771.6, 'masthuggetWing', 0, 7.3],
  [-1326.6, 765.4, 'masthuggetWing', 0, 4.8], [-1339, 782.5, 'masthuggetWing', 0, 3.2],
  [-1321, 929.4, 'masthuggetRow', 1, 10.3], [-1255.5, 889.7, 0, 3.4, 9.6], [-1250.6, 897.9, 0, 3.4, 9.6],
  [-1242.6, 980.4, 'roofGarden', 2.2, 9.8],
  [-1159.8, 1685.5, 'nordostStrip', 28, 32.5], [-1155.4, 1691.7, 'roofWalk', 28, 32.5], [-1161.7, 1740.5, 'nordostSouth', 28, 32.5],
  // The courts by Majviken, whose middles are those in pipeline/blocks/majviken_decks.py
  [-2655.3, 1340.7, 'majvikenPaved', 8.3, LEVELS.paved + ON], [-2636.7, 1333.2, 'majvikenHall', 9, LEVELS.hall + ON], [-2642.5, 1324.2, 'majvikenSmall', 9.5, LEVELS.small + ON], [-2623.2, 1319.6, 'majvikenLarge', 10.5, LEVELS.large + ON],
  [-3490.9, 2833.6, 0, 28.2, 34], [-3526.3, 2835, 0, 28.2, 34.7], [-3512.7, 2842.3, 0, 28.2, 31.3],
  [-2886, 1949, 0, 10.2, 25],
  // Djurgårdsgatan 47, then Oljekvarnsgatan 8, 10, 12, 14 A and 14 B
  [-1888, 1454.6, 'oljekvarn', 18, 29.4, DOORS, 4], [-1911, 1448.2, 'oljekvarn', 17, 28.4, DOORS, 4], [-1931.8, 1453, 'oljekvarn', 16, 28.1, DOORS, 4], [-1954.9, 1458.2, 'oljekvarn', 15.5, 28.1, DOORS, 4], [-1977.3, 1463.3, 'oljekvarn', 15.4, 29, DOORS, 5], [-1997.1, 1467.8, 'oljekvarn', 16, 30.6, DOORS, 5],
];

/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.map(([x, z, , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.filter((h) => h[2]).map((h) => h.slice(0, 3)), LOOKS);
  for (const b of buildings) {
    const house = houseAt(HOUSES, b.r[0]);
    if (house) { b.floor = house[3]; b.exact = 1; b.h = b.e = Math.round((house[4] - house[3]) * 10); b.doors = house[5] ?? b.doors; b.f = house[6] ?? b.f; }
  }
  return found;
}
