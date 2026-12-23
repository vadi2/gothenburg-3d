// The big houses of 1950 to 1980, one by one: how high they are and what they are clad in. The map gives most of them no height, and
// the guess stops at six floors. Floors and colours from docs/reference/post-war-buildings.md; 3 m a floor in homes, 3.6 m in offices.
import { LAMELLA, MODERN, INDUSTRY } from './styles.js';
import { inside } from './shapes.js';

const COPPER = '#8ea896';

// `seed` for MODERN: under 115 bands of windows, to 190 separate ones, above that glass from floor to floor.
export const POSTWAR = {
  police: { style: LAMELLA, plain: 1, tight: 1, walls: ['#4a3a36'], brick: 1, roof: 'flat', cap: COPPER, board: 0.8 },
  copperTower: { style: MODERN, walls: ['#55645b'], seed: 140, roof: 'flat', cap: '#7d9489', board: 0.6 },
  redBands: { style: MODERN, walls: ['#54302a'], seed: 60, roof: 'flat', cap: COPPER, board: 0.7 },
  redSlab: { style: LAMELLA, walls: ['#8c685c'], brick: 1, roof: 'flat', cap: '#aec3bf', board: 0.8 },
  enamel: { style: MODERN, walls: ['#6d6b74'], seed: 70, roof: 'flat', cap: '#4d525e' },
  marble: { style: MODERN, walls: ['#e2e6e8'], seed: 150, roof: 'flat', cap: '#e0e1dc' },
  glassBands: { style: MODERN, foot: [8.5, '#342d32'], walls: ['#c9cdd7'], seed: 40, roof: 'flat', cap: '#d4d8de' },
  travertine: { style: MODERN, walls: ['#978e7f'], seed: 130, roof: 'flat', cap: COPPER },
  whiteStone: { style: LAMELLA, plain: 1, tight: 1, foot: [3.2, '#2a2a26'], walls: ['#c2c3c0'], roof: 'flat', cap: COPPER },
  yellowFlat: { style: LAMELLA, walls: ['#a99b84'], brick: 1, roof: 'flat', cap: '#6f6a60' },
  library: { style: LAMELLA, plain: 1, walls: ['#96895a'], brick: 1, roof: 'flat', cap: '#d6d3cb' },
  copperHall: { style: INDUSTRY, walls: ['#5b7468'], roof: 'flat', hall: 2.6 },
  school: {
    style: LAMELLA, plain: 1, walls: ['#6b4f47'], brick: 1, roof: 'flat', cap: '#8f918e',
    tower: { ground: 1, ring: [-245.6, -1077.4, -260.6, -1076.6, -264.3, -1118.2, -249.3, -1119.6], h: 30, style: MODERN, seed: 130, wall: '#8b9a92', gable: '#c0b8af', cap: '#b9b4ac' },
  },
  hospital: {
    style: LAMELLA, plain: 1, walls: ['#85595c'], roof: 'flat', cap: '#8ca2aa',
    tower: { ring: [-359.3, -2787.3, -309.8, -2824.6, -300.7, -2812.7, -350.2, -2775.4], h: 65, wall: '#bfa992', brick: 1, cap: '#8ca2aa' },
  },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [922, -142, 'police', 33],              // police headquarters: nine floors
  [-1186, -1855, 'copperTower', 34],      // Vegahemmet's tower: eleven
  [-2694, -1290, 'redBands', 22],         // Majviken 1 and 2: seven
  [-2769, -1330, 'redBands', 22],
  [-2836, -1374, 'redBands', 28],         // Majviken 3: nine
  [-2825, -1576, 'redSlab', 25],          // Chapmans torg: eight
  [-2839, -1505, 'redSlab', 25],
  [451, -592, 'enamel', 29],              // Södra vägen/Storgatan: eight
  [-586, -649, 'marble', 22],             // Rosenlundsgatan
  [-355, -395, 'travertine', 25],         // Ekelundsgatan: one outline for houses of ten, seven and six floors
  [-760, -836, 'glassBands'],             // Järntorget, south-east side: the map has its height
  [-6, 147, 'whiteStone'],                // Östra Hamngatan 7 and 9: the map has their heights
  [-12, 161, 'whiteStone'],
  [-335, -1175, 'school', 8],             // school of business: wings of two floors, a tower of eight at the corner (its place is a guess)
  [-317, -2588, 'yellowFlat', 17],        // medical library
  [-329, -2800, 'hospital', 17],          // Sahlgrenska: low wings around an eighteen-floor slab
  // Chalmers, docs/reference/chalmers-and-guldheden.md; its other houses are the look `campus` in suburbs.js
  [812, -2195, 'copperHall', 11.5],       // Kopparbunken
  [703, -1867, 'library'],
  [446, -1978, 'campus', 13],             // student union: three floors
  [441, -1946, 'campus', 11],             // administration: three
];

/** Sets `look` and height of the houses above. Returns how many were found. */
export function settlePostwar(buildings) {
  let found = 0;
  for (const [x, y, look, h] of HOUSES) {
    const b = buildings.find(({ r: [o] }) => Math.abs(o[0] / 10 - x) < 200 && Math.abs(o[1] / 10 - y) < 200 && inside(o, x * 10, y * 10));
    if (!b) continue;
    b.look = look; found++;
    if (h && b.g) b.h = h * 10;
  }
  return found;
}
