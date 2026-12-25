// Bagaregården between Ånäsvägen, Härlandavägen and Landerigatan: docs/reference/bagaregarden.md. Landshövdingehus of 1914 to 1925, three
// floors under steep tiled roofs. The map has no height for most of them, and guessed five floors.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// `seed`: under 153 a ground floor of brick, under 190 of stone, above that of plaster; these are the well-kept ones, with white window frames.
// `felt` is the colour of the tiles here, as on the map: extrude.js tones it down.
const boards = (walls, seed, felt) => ({ style: LANDSHOVDING, walls, seed, roof: 'gabled', tiles: 1, felt });
const RED = '#b8694c', WORN = '#a35c47', BROWN = '#5f4335', WHITE = '#f4f1e8';
/** A pediment on the eaves, [x, y] its place; the wide ones have a half-round window and pilasters, as on Härlandavägen. */
const pediment = (at, bays, up) => ({ at, bays, gable: [[1, 0], [0, up]], tiles: RED, edge: WHITE, ...(bays > 3 && { lights: [[0, 0.6, 0.75]], pilasters: { at: [0, bays], foot: 3.6, wide: 0.4, col: WHITE } }) });
/** The broad gable of a corner house at Uddevallaplatsen: windows in an upright group between small half-round ones. */
const swung = (at, bays, up, side) => ({ at, bays, deep: 7, tiles: WORN, edge: '#7a4636', gable: [[1, 0], [0.9, up * 0.26], [0.72, up * 0.52], [0.46, up * 0.76], [0, up]],
  lights: [[-1.1, 0.5, 0.9, 1.4], [0, 0.5, 0.9, 1.4], [1.1, 0.5, 0.9, 1.4], [0, 2.4, 0.9, 1.1], [-side, 0.7, 0.35], [side, 0.7, 0.35]] });

export const LOOKS = {
  uddevallaplatsen: { ...boards([BROWN], 124, WORN), frontons: [swung([2284.8, 1158.8], 6, 5.6, 3.4), swung([2290.6, 1179.4], 3, 4.6, 2.2)],
    art: [{ kind: 'bays', spots: [[2335, 1063], [2349, 1071], [2363, 1079]], w: 2.6, hex: BROWN, roof: WORN }] }, // dark brown boards on handmade red brick
  kinnekulle: { ...boards(['#ddd7c6'], 205, RED), frontons: [pediment([2589, 1090.9], 4, 2.6), pediment([2616.8, 1161.2], 3, 1.5)],
    art: [{ kind: 'bays', spots: [[2616.8, 1161.2]], w: 3, hex: '#ddd7c6', roof: RED }] }, // light boards on plaster
  halleberg: { ...boards(['#e0dccf'], 76, RED), frontons: [pediment([2699.5, 1113.9], 5, 2.9)] }, // light boards on handmade brick
  kungalvNorth: boards(['#8d6f4c'], 124, WORN),      // 1917, national romantic
  kungalvSouth: { ...boards(['#d8d0b8'], 217, RED), // 1924, light, on a light ground floor
    frontons: [{ at: [2403, 1315.6], bays: 2, deep: 4, tiles: RED, edge: WHITE, gable: [[1, 0], [1, 0.5], [0.62, 0.5], [0.57, 1.2], [0.42, 1.85], [0.22, 2.2], [0, 2.3]], lights: [[0, 0.5, 0.8]] }] },
  bagarLight: boards(['#d6c69c', '#cfd2c6', '#d9d3bf', '#c8bb9a'], 205, RED), // the 1920s' classicism
  bagarBrick: boards(['#cdb98a', '#b9c0b2', '#d5cfbd'], 76, WORN),
  widowsHome: boards(['#b3a27c'], 189, WORN),        // on a ground floor of rough stone
  pensionersHome: { style: LAMELLA, plain: 1, walls: ['#dedbd0'], roof: 'hipped', pitch: 0.7, tiles: 1, felt: WORN,
    towers: [[2405, 1239.9, 2.1, 'hat', 0.3, 0, '#4b4f4c'], [2405, 1239.9, 0.6, 'ball', 1.7, 3, '#4b4f4c']] }, // a ball on the low roof of the corner tower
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
