// Rambergsstaden: the plastered houses west of Ramberget and north of Hjalmar Brantingsgatan, Lundbyskolan and Volvo's offices. The hotel at
// Gropegårdsgatan, the towers by Ramberget and Lundbypark: lundbypark.js.
// What each house is: Göteborgs stadsmuseum's conservation programme (part 1, pages 366 to 371 and 411).
// Lundbyskolan: photos and elevations by its architects, D Office. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Roofs, and the walls that show in it: the city's aerial photo of 2025.
// Not known, so a guess: which of the plastered houses has which pale colour and which of the two wooden houses is clad in sheet.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { GLASS_SOLAR, GLASS_WORKS, HALL_RING, HALL_TOP, WOOD_SOLAR, WOOD_WORKS } from './lundby-school-roof.js';

const TILE = { roof: 'gabled', tiles: 1 };

export const LOOKS = {
  // The hall between the two tall slabs of the hotel: panels of pebbled concrete.
  faraHall: { style: MODERN, hall: 1, walls: ['#a3a39d'], seed: 60, roof: 'flat', cap: '#25272a', board: 0.3, deck: ['#4b4e52'] },
  // Three floors of plaster under tiles, and the same on a foot of red brick.
  andersgard: { style: LAMELLA, hall: 3, walls: ['#d9dad8', '#c4c9ce'], foot: [1, '#96584a'], ...TILE, pitch: 0.5 },
  andersPink: { style: LAMELLA, hall: 3, walls: ['#e0cbbb'], ...TILE, pitch: 0.5 },
  ramberg: { style: LAMELLA, hall: 3, walls: ['#dedacd', '#ddd4bc', '#e2ded2', '#d8cda9'], foot: [0.7, '#a39e92'], ...TILE, pitch: 0.5 },
  rambergBent: { style: LAMELLA, hall: 3, walls: ['#dedacd'], foot: [0.7, '#a39e92'], tiles: 1, pitch: 0.5 }, // no `roof`: a bent plan would get a flat one
  rambergEnd: { style: LAMELLA, hall: 3, walls: ['#d9bf7c'], foot: [0.7, '#a39e92'], ...TILE, pitch: 0.5 }, // yellow in a colour photo from the air
  // Round the yard at Östra Andersgårdsgatan each roof is another colour in the aerial photo of 2025: paler on the south side, red with dormers in the west, orange tiles in the north.
  rambergYellowPale: { style: LAMELLA, walls: ['#dccf9c'], ...TILE, pitch: 0.6, sheet: ['#8f7073'] },
  rambergYellowRed: { style: LAMELLA, walls: ['#dccf9c'], ...TILE, pitch: 0.6, sheet: ['#85473f'], dormers: { col: '#85473f', every: 5 } },
  rambergYellowTiled: { style: LAMELLA, walls: ['#dccf9c'], ...TILE, pitch: 0.6 },
  rambergWood: { style: WOOD, walls: ['#d8d3c2', '#cfd2d2'], roof: 'gabled', pitch: 0.55 }, // Inlandsgatan, 1944: two floors
  rambergNew: { style: LAMELLA, fresh: 1, walls: ['#e2dfd6'], ...TILE, pitch: 0.5 }, // stands where the last landshövdingehus was until 1993
  // Lundbyskolan, 2024: two floors of glass between thin piers of red brick over a dark ground floor; the sports hall and its
  // wing are closed walls of dark brown boards with narrow slits of light.
  lundbyGlass: { style: MODERN, hall: 3, walls: ['#34373b'], seed: 210, dress: { piers: '#83503f', from: 4.2 }, roof: 'flat', cap: '#33363a', board: 0.7, deck: ['#6d767c'],
    works: GLASS_WORKS, solar: { at: GLASS_SOLAR }, tower: { ring: HALL_RING, h: HALL_TOP, style: MODERN, seed: 60, wall: '#3a3d41', cap: '#33363a', deck: '#75503f', sedum: 1, noPlant: 1 } },
  lundbyWood: { style: MODERN, hall: 3, walls: ['#34373b'], seed: 210, dress: { slits: '#e9ebe6', boards: '#43352f', from: 4.2 }, roof: 'flat', cap: '#43352f', board: 0.2, deck: ['#6d767c'], works: WOOD_WORKS, solar: { at: WOOD_SOLAR } },
  // Volvo's offices round the rock: red brick, a flat dark roof.
  volvoBrick: { style: MODERN, walls: ['#7d5246'], brick: 1, seed: 150, roof: 'flat', cap: '#4a4e52', board: 0.5, deck: ['#565b60'] },
};

// A point inside each house (metres east and north), its look, its height in metres where the map's is not used.
const HOUSES = [
  // Gropegårdsgatan
  [-2337, 896, 'faraHall', 3.7, 1],
  // Andersgårdsgatan and Inlandsgatan
  [-2398, 964, 'andersgard'],
  [-2369, 964, 'andersgard'],
  [-2435, 980, 'andersgard'],
  [-2456, 999, 'andersgard'],
  [-2480, 1019, 'andersPink'],
  [-2501, 1038, 'ramberg'],
  [-2523, 1057, 'ramberg'],
  [-2489, 1094, 'ramberg'],
  [-2457, 1081, 'ramberg'],
  [-2435, 1045, 'ramberg'],
  [-2416, 1090, 'ramberg'],
  [-2382, 1083, 'ramberg'],
  [-2347, 1076, 'ramberg'],
  [-2311, 1070, 'ramberg'],
  [-2277, 1063, 'ramberg'],
  [-2242, 1056, 'ramberg'],
  [-2339, 976, 'rambergYellowRed'],
  [-2299, 991, 'rambergYellowTiled'],
  [-2272, 981, 'rambergYellowTiled'], // Inlandsgatan 34
  [-2311, 952, 'rambergYellowPale'], // Östra Andersgårdsgatan 5
  [-2259, 918, 'rambergWood'], // Inlandsgatan 31A-31F
  [-2287, 852, 'rambergWood'],
  [-2226, 876, 'rambergNew'],
  // Lantmannagatan
  [-2329, 1448, 'lundbyGlass', 13.4], [-2297, 1487, 'lundbyWood', 13.4],
  [-2544, 765, 'volvoBrick', 24.8, 1],
  [-2571, 809, 'volvoBrick', 12, 1],
  // North of Hjalmar Brantingsgatan
  [-2256, 1684, 'ramberg'], // Sunnanvindsgatan 8
  [-2408, 1576, 'ramberg'], // Sockenvägen 3A
  [-2369, 1612, 'ramberg'], // Sockenvägen 5A
  [-2588, 1627, 'ramberg'], // Blackevägen 10A
  [-2588, 1551, 'ramberg'], // Anna Lesselsgatan 3A
  [-2561, 1583, 'ramberg'], // Blackevägen 8A
  [-2527, 1544, 'ramberg'], // Blackevägen 6A
  [-2522, 1642, 'ramberg'], // Tubogatan 10A
  [-2502, 1602, 'ramberg'], // Blackevägen 9A
  [-2472, 1569, 'ramberg'], // Sockenvägen 2A
  [-2440, 1535, 'ramberg'], // Sockenvägen 1A
  [-2479, 1503, 'ramberg'], // Anna Lesselsgatan 2A
  [-2466, 1462, 'ramberg'], // Oterdahlsgatan 1A
  [-2499, 1391, 'ramberg'], // Oterdahlsgatan 4A
  [-2519, 1465, 'ramberg'], // Oterdahlsgatan 5A
  [-2534, 1505, 'ramberg'], // Anna Lesselsgatan 4A
  [-2573, 1465, 'ramberg'], // Oterdahlsgatan 11C
  [-2576, 1499, 'rambergBent'], // Anna Lesselsgatan 6A
  [-2572, 1421, 'ramberg'], // Oterdahlsgatan 8A
  [-2558, 1377, 'ramberg'], // Oterdahlsgatan 6A
  [-2388, 1418, 'ramberg'], // Mötesplatsen 1
  [-2438, 1414, 'rambergEnd'], // Oterdahlsgatan 2A
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
