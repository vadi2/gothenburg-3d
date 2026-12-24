// Bagaregården between Ånäsvägen, Härlandavägen and Landerigatan: docs/reference/bagaregarden.md. Landshövdingehus of 1914 to 1925, three
// floors under steep tiled roofs. The map has no height for most of them, and guessed five floors.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// `seed`: under 153 a ground floor of brick, under 190 of stone, above that of plaster; these are the well-kept ones, with white window frames.
// `felt` is the colour of the tiles here, as on the map: extrude.js tones it down.
const boards = (walls, seed, felt) => ({ style: LANDSHOVDING, walls, seed, roof: 'gabled', tiles: 1, felt });
const RED = '#b8694c', WORN = '#a35c47';

export const LOOKS = {
  uddevallaplatsen: boards(['#5f4335'], 124, WORN),  // dark brown boards on handmade red brick
  kinnekulle: boards(['#ddd7c6'], 205, RED),         // light boards on plaster
  halleberg: boards(['#e0dccf'], 76, RED),           // light boards on handmade brick
  kungalvNorth: boards(['#8d6f4c'], 124, WORN),      // 1917, national romantic
  kungalvSouth: boards(['#d8d0b8'], 217, RED),       // 1924, light, on a light ground floor
  bagarLight: boards(['#d6c69c', '#cfd2c6', '#d9d3bf', '#c8bb9a'], 205, RED), // the 1920s' classicism
  bagarBrick: boards(['#cdb98a', '#b9c0b2', '#d5cfbd'], 76, WORN),
  widowsHome: boards(['#b3a27c'], 189, WORN),        // on a ground floor of rough stone
  pensionersHome: { style: LAMELLA, plain: 1, walls: ['#dedbd0'], roof: 'hipped', pitch: 0.7, tiles: 1, felt: WORN },
  substation: { style: LAMELLA, plain: 1, walls: ['#c2b69c'], roof: 'gabled', pitch: 0.9, tiles: 1, felt: WORN },
  boardSchool: { style: WOOD, walls: ['#5e4332'], roof: 'gabled', tiles: 1, felt: WORN },
  parishHall: { style: WOOD, walls: ['#d3cbb2'], roof: 'gabled', pitch: 0.9, tiles: 1, felt: RED },
  bakersManor: { style: WOOD, walls: ['#d9cc9f'], roof: 'gabled', tiles: 1, felt: RED },
};

// The middle of the box round each house (metres east and south), its look, its height in decimetres where the map has none: the eaves as
// measured in the city's base map, and 6 for the part of the roof that extrude.js counts in.
const HOUSES = [
  [2327, -1112, 'uddevallaplatsen', 110], [2345, -1197, 'uddevallaplatsen', 106], // Vättlefjäll, Aleklätt
  [2597, -1135, 'kinnekulle', 102], [2671, -1162, 'halleberg', 114],
  [2395, -1351, 'kungalvNorth', 106], [2408, -1311, 'kungalvSouth', 110],
  [2616, -1324, 'bagarLight', 118], [2664, -1286, 'bagarBrick', 113], [2705, -1237, 'bagarLight', 110], [2761, -1169, 'bagarBrick', 92], // Ålleberg, Mösseberg, Gerumsberget, Hunneberg
  [2324, -1266, 'bagarLight', 118], [2371, -1257, 'bagarLight', 108], [2330, -1303, 'bagarBrick', 109], [2470, -1344, 'bagarBrick', 111], // Kynnefjäll
  [2329, -1348, 'bagarLight', 104], [2338, -1390, 'bagarBrick', 101], [2372, -1396, 'bagarLight', 107], [2455, -1372, 'bagarBrick', 105], // Kroppefjäll
  [2373, -1450, 'bagarBrick', 108],          // the block between Svangatan and Ejdergatan
  [2413, -1256, 'pensionersHome', 112],      // Falkgatan and Uddevallagatan, 1921
  [2490, -1310, 'widowsHome', 67], [2449, -1290, 'widowsHome', 79], // for widows, 1915, and for mothers with children, 1916
  [2414, -1401, 'substation', 95], [2435, -1402, 'substation', 56], // 1913, homes since 1995
  [2585, -1210, 'boardSchool', 55],          // Bagaregårdens skola, 1918: one floor
  [2535, -1249, 'parishHall', 64],           // 1931: one floor
  [2540, -1139, 'bakersManor', 84],          // the manor on its hill: two floors
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
