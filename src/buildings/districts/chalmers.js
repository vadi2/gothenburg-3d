// Chalmers' campus on Johanneberg, 1927 to 1975: red-brown brick under a green copper edge, three to five floors. The map gives most of
// the houses no height, and their class alone made them blocks of flats. From docs/reference/chalmers-and-guldheden.md.
// The entrance with its hall, the students' union and Kopparbunken are modelled in features/landmarks/chalmers.js.
import { INDUSTRY, LAMELLA, MODERN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = '#8ea896', BRICKS = ['#7b5243', '#73493c', '#805847'];

const ARCHITECTURE = { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, dress: { high: 0.95, slats: '#75897a', min: 9 } };

// Brick with MODERN: `seed` under 115 gives upright windows close together, to 190 square ones about every three metres.
export const LOOKS = {
  campusRows: { style: MODERN, walls: BRICKS, brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9 },
  campusSquares: { style: MODERN, walls: BRICKS, brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9 },
  // The administration: a white panel over every window and small grey awnings, half of them down.
  campusOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9, dress: { panel: '#d5d3cb', awning: '#74777a' } },
  // The school of architecture: three rows of square windows, a thin row under the copper, green slats before the ground floor.
  campusSchool: ARCHITECTURE,
  campusLibrary: { style: MODERN, walls: ['#9d9072'], brick: 1, seed: 141, roof: 'flat', cap: '#d8d8d2', board: 0.5 },
  // Parts of the large blocks, with roofs as in the city's aerial photo of 2025.
  schoolTower: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, deck: ['#4a4e53'] },
  schoolGlass: { ...ARCHITECTURE, deck: ['#4a4e53'], pyramid: { at: [577, 2153], half: 13.5, rise: 8, way: [0.924, 0.382] } },
  schoolCopper: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#7c9c8d'] },
  schoolLow: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: '#4a4e53', board: 0.5, deck: ['#4a4e53'] },
  tankHall: { style: INDUSTRY, walls: ['#b3b5b0'], roof: 'gabled', pitch: 0.07, sheet: '#c6cbcd' },
  tank: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'round', pitch: 0.4, sheet: '#ccd1d3' },
  tankOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', sheet: '#7c9c8d' },
  tankBrown: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', pitch: 0.3, sheet: '#7d7464' },
  tankVaults: { style: INDUSTRY, walls: ['#a9a69e'], roof: 'flat', cap: '#a9a69e', deck: ['#a3a099'] },
  workSlab: { style: MODERN, walls: ['#80564a'], brick: 1, seed: 140, roof: 'flat', cap: '#d3d1ca', board: 0.5, deck: ['#4a4e53'] },
  workWing: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', pitch: 0.35, sheet: '#50525a' },
  workRed: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'flat', cap: '#664842', deck: ['#664842'] },
  workCopper: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'gabled', pitch: 0.55, sheet: '#7c9c8d' },
  courtSquare: { style: MODERN, walls: ['#8a6253'], brick: 1, seed: 140, roof: 'flat', cap: '#6c7274', board: 0.6, deck: ['#54595d'] },
  courtShip: { style: MODERN, walls: ['#7f8a8c'], seed: 80, roof: 'flat', cap: '#5a6468', board: 0.5, deck: ['#5a6468'], bands: { col: '#6c777a', from: 0, to: 0.25 } },
  // Beside the court: orange-red brick under dark tiles, as the first union house of 1952 (which of the houses that is, is assumed).
  darkGable: { style: LAMELLA, walls: ['#96604a'], brick: 1, roof: 'gabled' },
  // The oldest part in the north: pale yellow render under hipped copper roofs.
  copperRoofs: { style: STONE, walls: ['#cfbd95', '#d6c7a2'], roof: 'hipped', sheet: '#9fb9ab' },
};

const CAMPUS = [440, -2350, 870, -1760], NORTH = [400, -1760, 640, -1500]; // west, south, east, north in metres
const M = (floors, floor = 3.5) => Math.round((floors * floor + 0.8) * 10);

// By name on the map: look, height in decimetres (written: administration, school of architecture, library; the others read off an air photo).
const NAMED = {
  'CA-Huset': ['campusOffice', M(3, 3.3)],
  'SSPA': ['campusSchool', M(5, 3.2)],
  'Arkitektur-, Bygg- och Miljöteknik': ['campusSchool', M(5, 3.2)],
  'Chalmers Bibliotek Huvudbibliotek': ['campusLibrary', M(3, 3.2)],
  'Kemi och Bioteknik': ['campusSquares', M(4)],
  'Matematiska vetenskaper': ['campusSquares', M(4)],
  'Fysik': ['campusRows', M(4, 3.3)],
  'Maskinteknik': ['campusSquares', M(3, 3.8)],
};
// The blocks that pipeline/blocks/chalmers.py cuts up: x east, z south of the middle, look.
const PARTS = [
  [636, 2340, 'schoolTower'], [624, 2299, 'schoolTower'], [646, 2358, 'schoolTower'], [613, 2281, 'schoolTower'], [629, 2320, 'schoolTower'], [662, 2274, 'schoolLow'], [642, 2314, 'schoolLow'], [600, 2275, 'schoolLow'], [606, 2221, 'schoolTower'], [646, 2281, 'schoolTower'], [671, 2327, 'schoolTower'], [596, 2198, 'schoolCopper'], [578, 2155, 'schoolGlass'],
  [556, 2080, 'tankHall'], [538, 2016, 'tankOffice'], [582, 2027, 'tankBrown'], [601, 2038, 'schoolCopper'], [598, 2088, 'tankVaults'], [645, 2169, 'tank'],
  [709, 2038, 'workSlab'], [678, 1978, 'workWing'], [696, 2037, 'schoolCopper'], [624, 1999, 'schoolTower'], [630, 2052, 'workWing'], [656, 2033, 'workRed'], [660, 2106, 'schoolLow'], [664, 2090, 'workCopper'], [674, 2084, 'workCopper'], [682, 2080, 'workCopper'], [691, 2076, 'workCopper'], [690, 2047, 'workRed'],
  [764, 2195, 'schoolLow'], [720, 2148, 'courtSquare'], [718, 2143, 'courtShip'],
];
const within = ([x0, y0, x1, y1], x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Sets look and height of the campus houses. Returns how many were found. */
export function settle(buildings, chance) {
  let found = settleHouses(buildings, PARTS, LOOKS);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const x = b.r[0][0] / 10, y = b.r[0][1] / 10, campus = within(CAMPUS, x, y), north = !campus && within(NORTH, x, y);
    if (Math.hypot(x - 477, y + 1998) < 25 && b.c == null) { b.look = 'darkGable'; b.h = 82; b.rc = '#4a4d55'; found++; continue; }
    const named = NAMED[b.n];
    if (!(named && within([400, -2400, 870, -1760], x, y)) && !((campus || north) && b.c === 'university' && b.g)) continue;
    const [look, h] = named ?? (north ? ['copperRoofs', M(3, 3.6)] : [chance(b) < 0.5 ? 'campusRows' : 'campusSquares', M(3 + Math.floor(chance(b) * 1.99))]);
    b.look = look; found++;
    if (b.g && !b.e) b.h = h; // not where the height is measured
  }
  return found;
}
