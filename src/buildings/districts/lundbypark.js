// Lundby between Hjalmar Brantingsgatan and Gropegårdsgatan: Lundbypark, the towers by Ramberget, the ice rink and the workers' hotel. The houses
// of plaster round them: rambergsstaden.js.
// Sources: the architects' own pictures and model of three of the blocks in Lundbypark (divisare.com/projects/511665), Göteborgs stadsmuseum's
// "Moderna Göteborg" for the hotel (GSMArkiv:170012:318) and its air photo of the towers in 1962,
// and the city's aerial photo of 2025, which shows the walls that face north as well as the roofs. Heights: the city's base map.
// Guesses: walls of the block lparkBlack and of lparkBrick that do not face north.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NORTH = [0, 1], WEST = [-1, 0];
// Six to eight floors round a closed yard with white walls, under a ridged roof of dark sheet.
const park = (walls, more) => ({ style: LAMELLA, fresh: 1, walls, well: '#d6d6d0', foot: 0, roof: 'gabled', tiles: 1, sheet: '#3d4349', ...more });
const tower = (more) => ({ style: LAMELLA, hall: 11, walls: ['#b4bbbd'], foot: 0, roof: 'hipped', pitch: 0.18, sheet: '#4b5157', balcony: { cols: ['#c3c9ca'], every: 2, min: 9, to: WEST }, ...more });

export const LOOKS = {
  lparkBlack: park(['#7b584c'], { brick: 1, rail: '#3a3d40', stretch: [{ to: NORTH, from: 0.22, upto: 0.8, col: '#4c5458' }] }),
  lparkBrick: park(['#7c7264'], { brick: 1, rail: '#b3a78f' }),
  parkWeave: park(['#77736b'], { brick: 1, rail: '#2c2d2e' }), // dark bricks in a basket weave, in frames of pale concrete
  parkSand: park(['#b3a184'], { rail: '#a3917a', stretch: [{ to: WEST, from: 0.34, upto: 0.68, col: '#33332f' }] }), // concrete the colour of sand
  hotel: { style: LAMELLA, walls: ['#a9a698'], plain: 1, foot: 0, roof: 'flat', cap: '#3f4144', board: 0.35, deck: ['#5b636b'] }, // panels faced with pebbles
  hotelLink: { style: LAMELLA, walls: ['#7d4339'], plain: 1, foot: 0, roof: 'flat', cap: '#3f4144', board: 0.3, deck: ['#5b636b'] },
  rambergRust: tower({ stretch: [{ to: NORTH, from: 0.33, upto: 0.69, col: '#8a6252' }] }),
  rambergTower: tower(),
  iceRink: { style: INDUSTRY, walls: ['#8e959b'], roof: 'gabled', pitch: 0.24, sheet: '#6c7278' },
};

// A point inside each house (metres east and north), its look; where the map is wrong its height in metres (1: use it, 2: measured at the eaves).
const HOUSES = [
  // Lundbypark, 2018 to 2021.
  [-2438, 1282, 'lparkBlack'],
  [-2371, 1302, 'lparkBrick'],
  [-2350, 1227, 'parkWeave'],
  [-2332, 1152, 'parkSand'],
  // The workers' hotel of 1972: slabs of nine and of four floors, low links between them.
  [-2394, 863, 'hotel', 25.3, 2], [-2329, 882, 'hotel', 25.3, 2],
  [-2447, 909, 'hotel'], [-2477, 935, 'hotel'], [-2506, 960, 'hotel'], [-2535, 985, 'hotel'],
  [-2447, 938, 'hotelLink', 2.8, 1], [-2506, 989, 'hotelLink', 2.8, 1], [-2477, 964, 'hotelLink', 2.8, 1],
  // Virvelvindsgatan and Kastvindsgatan, 1962: eleven floors.
  [-2012, 1253, 'rambergRust'], [-1962, 1264, 'rambergRust'], [-2051, 1216, 'rambergRust'], [-2090, 1176, 'rambergRust'], [-2076, 1127, 'rambergRust'],
  [-2030, 1130, 'rambergTower'], [-1979, 1143, 'rambergTower'],
  // The ice rink: height of the walls from the length of its shadow.
  [-2199, 1236, 'iceRink', 4.6, 1],
];

/** Gives every listed house its look. Returns how many were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]?.deck || LOOKS[b.look]?.sheet) b.rc = undefined; // these roofs are known better than their colour in the sun
  return found;
}
