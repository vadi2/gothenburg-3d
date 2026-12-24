// Rambergsstaden: the blocks west of Ramberget, Lundbyskolan, the towers on Virvelvindsgatan and the plastered houses north of Hjalmar Brantingsgatan.
// What each house is: Göteborgs stadsmuseum's conservation programme (part 1, pages 366 to 371 and 411) and its "Moderna Göteborg", Rambergsstaden,
// with a photo of kvarteret Fåraherden. Lundbyskolan: photos and elevations by its architects, D Office. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Roofs, and the walls that show in it: the city's aerial photo of 2025.
// Not known, so a guess: which of the plastered houses has which pale colour, which of the two wooden houses is clad in sheet, and the
// walls of the four new blocks at Lantmannagatan but for their north fronts.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const TILE = { roof: 'gabled', tiles: 1 }, DARK = ['#474a4e', '#4c4f53'], PEBBLE = '#a3a39d';
const block = (wall, brick) => ({ style: LAMELLA, fresh: 1, walls: [wall], brick, ...TILE, pitch: 0.35, sheet: DARK });

export const LOOKS = {
  // Kvarteret Fåraherden, 1972: flats for the shipyard's workers. Panels of pebbled concrete, a black edge to a flat roof, one stack of
  // windows in the end walls. Four houses of four floors with low links between them, two of nine floors.
  faraherden: { style: LAMELLA, hall: 4, plain: 1, walls: [PEBBLE], roof: 'flat', cap: '#25272a', board: 0.3, deck: ['#4b4e52'] },
  faraTower: { style: LAMELLA, hall: 9, plain: 1, walls: [PEBBLE], roof: 'flat', cap: '#25272a', board: 0.3, deck: ['#4b4e52'] },
  faraLink: { style: LAMELLA, hall: 1, plain: 1, walls: ['#6b2d2b'], roof: 'flat', cap: '#25272a', board: 0.3, deck: ['#4b4e52'] }, // red boards
  faraHall: { style: MODERN, hall: 1, walls: [PEBBLE], seed: 60, roof: 'flat', cap: '#25272a', board: 0.3, deck: ['#4b4e52'] },
  // Three floors of plaster under tiles, and the same on a foot of red brick.
  andersgard: { style: LAMELLA, hall: 3, walls: ['#d9dad8', '#c4c9ce'], foot: [1, '#96584a'], ...TILE, pitch: 0.5 },
  andersPink: { style: LAMELLA, hall: 3, walls: ['#e0cbbb'], ...TILE, pitch: 0.5 },
  ramberg: { style: LAMELLA, hall: 3, walls: ['#dedacd', '#ddd4bc', '#e2ded2', '#d8cda9'], foot: [0.7, '#a39e92'], ...TILE, pitch: 0.5 },
  rambergEnd: { style: LAMELLA, hall: 3, walls: ['#d9bf7c'], foot: [0.7, '#a39e92'], ...TILE, pitch: 0.5 }, // yellow in a colour photo from the air
  rambergYellow: { style: LAMELLA, walls: ['#dccf9c'], ...TILE, pitch: 0.6, sheet: ['#6b4a4a'] }, // a roof of wine-red sheet
  rambergWood: { style: WOOD, walls: ['#d8d3c2', '#cfd2d2'], roof: 'gabled', pitch: 0.55 }, // Inlandsgatan, 1944: two floors
  rambergNew: { style: LAMELLA, fresh: 1, walls: ['#e2dfd6'], ...TILE, pitch: 0.5 }, // stands where the last landshövdingehus was until 1993
  // Virvelvindsgatan, 1961: eleven and twelve floors, pale blue-grey, with a low roof of sheet. Five have red-brown balconies to the north.
  windTower: { style: LAMELLA, walls: ['#b7c1c6'], rail: '#cfd5d8', roof: 'hipped', pitch: 0.18, sheet: DARK },
  windTowerBrown: { style: LAMELLA, walls: ['#b7c1c6'], rail: '#80503e', roof: 'hipped', pitch: 0.18, sheet: DARK },
  // Four blocks round yards, about 2016, seven and eight floors under dark sheet.
  blockBrown: block('#8c6f60'), blockGrey: block('#a59d90'), blockBrick: block('#86695a', 1),
  // Lundbyskolan, 2024: two floors of glass between thin piers of red brick over a dark ground floor; the sports hall and its
  // wing are closed walls of dark brown boards with narrow slits of light.
  lundbyGlass: { style: MODERN, hall: 3, walls: ['#34373b'], seed: 210, dress: { piers: '#83503f', from: 4.2 }, roof: 'flat', cap: '#33363a', board: 0.7, deck: ['#6d767c'],
    tower: { ring: [-2333.9, 1455.6, -2314.6, 1460.9, -2309.3, 1441.6, -2328.6, 1436.3], h: 17, style: MODERN, seed: 60, wall: '#3a3d41', cap: '#33363a' } },
  lundbyWood: { style: MODERN, hall: 3, walls: ['#34373b'], seed: 210, dress: { slits: '#e9ebe6', boards: '#43352f', from: 4.2 }, roof: 'flat', cap: '#43352f', board: 0.2, deck: ['#6d767c'] },
  // Volvo's offices round the rock: red brick, a flat dark roof.
  volvoBrick: { style: MODERN, walls: ['#7d5246'], brick: 1, seed: 150, roof: 'flat', cap: '#4a4e52', board: 0.5, deck: ['#565b60'] },
  bjurSchool: { style: LAMELLA, plain: 1, walls: ['#b89f68'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.5 }, // Bjurslättsskolan, 1949
};

// A point inside each house (metres east and north), its look, its height in metres where the map's is not used.
const HOUSES = [
  // Kvarteret Fåraherden
  [-2447, 909, 'faraherden'], // Västra Andersgårdsgatan 4
  [-2477, 935, 'faraherden'], // Västra Andersgårdsgatan 6
  [-2506, 960, 'faraherden'], // Västra Andersgårdsgatan 10
  [-2535, 985, 'faraherden'], // Västra Andersgårdsgatan 12
  [-2394, 863, 'faraTower', 26.1, 1], // Gropegårdsgatan 5
  [-2329, 882, 'faraTower', 26.1, 1], // Gropegårdsgatan 1
  [-2447, 938, 'faraLink', 2.9, 1],
  [-2506, 989, 'faraLink', 2.9, 1],
  [-2477, 964, 'faraLink', 2.9, 1],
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
  [-2339, 976, 'rambergYellow'],
  [-2299, 991, 'rambergYellow'],
  [-2272, 981, 'rambergYellow'], // Inlandsgatan 34
  [-2311, 952, 'rambergYellow'], // Östra Andersgårdsgatan 5
  [-2259, 918, 'rambergWood'], // Inlandsgatan 31A-31F
  [-2287, 852, 'rambergWood'],
  [-2226, 876, 'rambergNew'],
  // Lantmannagatan
  [-2417, 1283, 'blockBrown'], // Hjalmar Brantingsgatan 108
  [-2393, 1302, 'blockGrey'], // Hjalmar Brantingsgatan 102
  [-2329, 1228, 'blockGrey'], // Korstörnegatan 11
  [-2354, 1152, 'blockBrick'],
  [-2329, 1448, 'lundbyGlass', 13.4], [-2297, 1487, 'lundbyWood', 13.4],
  [-2544, 765, 'volvoBrick', 24.8, 1],
  [-2571, 809, 'volvoBrick', 12, 1],
  // Virvelvindsgatan
  [-2030, 1130, 'windTower'],
  [-1979, 1143, 'windTower'],
  [-1954, 1190, 'windTower'],
  [-2051, 1216, 'windTowerBrown'], // Virvelvindsgatan 26
  [-2090, 1176, 'windTowerBrown'], // Virvelvindsgatan 28
  [-2076, 1127, 'windTowerBrown'],
  [-2012, 1253, 'windTowerBrown'], // Virvelvindsgatan 24
  [-1962, 1264, 'windTowerBrown'], // Kastvindsgatan 1
  // North of Hjalmar Brantingsgatan
  [-2162, 1817, 'ramberg'], // Östanvindsgatan 11A
  [-2197, 1782, 'ramberg'], // Östanvindsgatan 13A
  [-2254, 1784, 'ramberg'], // Sockenvägen 20A
  [-2275, 1754, 'ramberg'], // Sockenvägen 18A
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
  [-2576, 1499, 'ramberg'], // Anna Lesselsgatan 6A
  [-2572, 1421, 'ramberg'], // Oterdahlsgatan 8A
  [-2558, 1377, 'ramberg'], // Oterdahlsgatan 6A
  [-2388, 1418, 'ramberg'], // Mötesplatsen 1
  [-2231, 1815, 'ramberg'], // Sockenvägen 22A
  [-2438, 1414, 'rambergEnd'], // Oterdahlsgatan 2A
  // Wieselgrensgatan to Hjalmar Brantingsgatan 17
  [-2102, 1816, 'ramberg'], // Östanvindsgatan 7A
  [-2042, 1813, 'ramberg'], // Östanvindsgatan 3A
  [-2137, 1779, 'ramberg'], // Östanvindsgatan 9A
  [-2078, 1776, 'ramberg'], // Östanvindsgatan 5A
  [-2017, 1774, 'ramberg'], // Nordanvindsgatan 8A
  [-1934, 1791, 'ramberg'], // Wieselgrensgatan 8A
  [-1886, 1790, 'ramberg'], // Wieselgrensgatan 9A
  [-1848, 1787, 'ramberg'], // Kabbeleksgatan 6A
  [-1774, 1776, 'ramberg'], // Kabbeleksgatan 5
  [-1627, 1720, 'ramberg'], // Smörbollsgatan 2A
  [-1516, 1669, 'ramberg'], // Vårlöksgatan 1A
  [-1644, 1584, 'ramberg'], // Hjalmar Brantingsgatan 17
  [-1480, 1589, 'ramberg'], // Hjalmar Brantingsgatan 9
  [-1844, 1903, 'bjurSchool'],
  [-1823, 1839, 'bjurSchool'],
  [-1789, 1838, 'bjurSchool'],
  [-1743, 1833, 'bjurSchool'],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
