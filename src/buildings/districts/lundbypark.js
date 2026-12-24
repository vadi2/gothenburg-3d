// Lundby between Hjalmar Brantingsgatan and Gropegårdsgatan: Lundbypark, the towers by Ramberget, the workers' hotel and the slabs of the 1940s.
// Sources: the architects' own pictures and model of three of the blocks in Lundbypark (divisare.com/projects/511665), Göteborgs stadsmuseum's
// "Moderna Göteborg" for the hotel (GSMArkiv:170012:318) and its air photo of the towers in 1962, its conservation programme, part 1, page 371,
// and the city's aerial photo of 2025, which shows the walls that face north as well as the roofs. Heights: the city's base map.
// Guesses: walls of the block parkBlack and of parkBrick that do not face north, and which slab of the 1940s has which pale plaster.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NORTH = [0, 1], WEST = [-1, 0];
// Six to eight floors round a closed yard with white walls, under a ridged roof of dark sheet.
const park = (walls, more) => ({ style: LAMELLA, fresh: 1, walls, well: '#d6d6d0', foot: 0, roof: 'gabled', tiles: 1, sheet: '#3d4349', ...more });
const slab = (walls, more) => ({ style: LAMELLA, walls, foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5, tiles: 1, ...more });
const tower = (more) => ({ style: LAMELLA, hall: 11, walls: ['#b4bbbd'], foot: 0, roof: 'hipped', pitch: 0.18, sheet: '#4b5157', balcony: { cols: ['#c3c9ca'], every: 2, min: 9, to: WEST }, ...more });

export const LOOKS = {
  parkBlack: park(['#7b584c'], { brick: 1, rail: '#3a3d40', stretch: [{ to: NORTH, from: 0.22, upto: 0.8, col: '#4c5458' }] }),
  parkBrick: park(['#7c7264'], { brick: 1, rail: '#b3a78f' }),
  parkWeave: park(['#77736b'], { brick: 1, rail: '#2c2d2e' }), // dark bricks in a basket weave, in frames of pale concrete
  parkSand: park(['#b3a184'], { rail: '#a3917a', stretch: [{ to: WEST, from: 0.34, upto: 0.68, col: '#33332f' }] }), // concrete the colour of sand
  hotel: { style: LAMELLA, walls: ['#a9a698'], plain: 1, foot: 0, roof: 'flat', cap: '#3f4144', board: 0.35, deck: ['#5b636b'] }, // panels faced with pebbles
  hotelLink: { style: LAMELLA, walls: ['#7d4339'], plain: 1, foot: 0, roof: 'flat', cap: '#3f4144', board: 0.3, deck: ['#5b636b'] },
  rambergRust: tower({ stretch: [{ to: NORTH, from: 0.33, upto: 0.69, col: '#8a6252' }] }),
  rambergTower: tower(),
  iceRink: { style: INDUSTRY, walls: ['#8e959b'], roof: 'gabled', pitch: 0.24, sheet: '#6c7278' },
  lundbyOrange: slab(['#dfd6bb', '#ddd0a6', '#e2dccb']),
  lundbyBrown: slab(['#d9d3b4', '#d3d5b8']),
  lundbyLow: slab(['#ded6c0', '#dccfa8'], { plain: 1 }),
  yardWood: { style: WOOD, walls: ['#d8d2bd', '#dcd6c6'], foot: [0.8, '#9a958a'], roof: 'gabled', tiles: 1 },
};

// A point inside each house (metres east and north), its look; where the map is wrong its height in metres (1: use it, 2: measured at the eaves).
const HOUSES = [
  // Lundbypark, 2018 to 2021.
  [-2438, 1282, 'parkBlack'],
  [-2371, 1302, 'parkBrick'],
  [-2350, 1227, 'parkWeave'],
  [-2332, 1152, 'parkSand'],
  // The workers' hotel of 1972: slabs of nine and of four floors, low links between them.
  [-2394, 863, 'hotel', 25.3, 2], [-2329, 882, 'hotel', 25.3, 2],
  [-2447, 909, 'hotel'], [-2477, 935, 'hotel'], [-2506, 960, 'hotel'], [-2535, 985, 'hotel'],
  [-2447, 938, 'hotelLink', 2.8, 1], [-2506, 989, 'hotelLink', 2.8, 1], [-2477, 964, 'hotelLink', 2.8, 1],
  [-2337, 896, 'hotelLink'],
  // Virvelvindsgatan and Kastvindsgatan, 1962: eleven floors.
  [-2012, 1253, 'rambergRust'], [-1962, 1264, 'rambergRust'], [-2051, 1216, 'rambergRust'], [-2090, 1176, 'rambergRust'], [-2076, 1127, 'rambergRust'],
  [-2030, 1130, 'rambergTower'], [-1979, 1143, 'rambergTower'],
  // The ice rink: height of the walls from the length of its shadow.
  [-2199, 1236, 'iceRink', 4.6, 1],
  // Slabs of the 1940s, three floors.
  [-2277, 1063, 'lundbyOrange'], [-2242, 1056, 'lundbyOrange'], [-2398, 964, 'lundbyOrange'], [-2369, 964, 'lundbyOrange'], [-2457, 1081, 'lundbyOrange'],
  [-2416, 1090, 'lundbyOrange'], [-2435, 980, 'lundbyOrange'], [-2456, 999, 'lundbyOrange'], [-2523, 1057, 'lundbyOrange'], [-2501, 1038, 'lundbyOrange'],
  [-2480, 1019, 'lundbyOrange'], [-2489, 1094, 'lundbyOrange'], [-2435, 1045, 'lundbyOrange'],
  [-2311, 1070, 'lundbyBrown'], [-2347, 1076, 'lundbyBrown'], [-2382, 1083, 'lundbyBrown'], [-1977, 1081, 'lundbyBrown'], [-2008, 1086, 'lundbyBrown'],
  // Two floors.
  [-2299, 991, 'lundbyLow'], [-2272, 981, 'lundbyLow'], [-2339, 976, 'lundbyLow'], [-2311, 952, 'lundbyLow'],
  // Homes of the shipyard's own building society, 1944, in wood.
  [-2259, 918, 'yardWood'], [-2287, 852, 'yardWood'],
];

/** Gives every listed house its look. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]?.deck || LOOKS[b.look]?.sheet) b.rc = undefined; // these roofs are known better than their colour in the sun
  return found;
}
