// Chalmers' campus on Johanneberg, 1927 to 1975: red-brown brick under a green copper edge, three to five floors. The map gives most of
// the houses no height, and their class alone made them blocks of flats. From docs/reference/chalmers-and-guldheden.md.
// The entrance with its hall, the students' union and Kopparbunken are modelled in features/landmarks/chalmers.js.
import { INDUSTRY, MODERN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';
import { ROOF_LIGHTS, withPanels } from './campus-panels.js';

const COPPER = '#8ea896', BRICKS = ['#7b5243', '#73493c', '#805847'];

// Brick with MODERN: `seed` under 115 gives upright windows close together, to 190 square ones about every three metres.
export const LOOKS = {
  campusRows: { style: MODERN, walls: BRICKS, brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9 },
  campusSquares: { style: MODERN, walls: BRICKS, brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9 },
  // The administration: a white panel over every window and small grey awnings, half of them down.
  campusOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9, dress: { panel: '#d5d3cb', awning: '#74777a' } },
  campusLibrary: { style: MODERN, walls: ['#9d9072'], brick: 1, seed: 141, roof: 'flat', cap: '#d8d8d2', board: 0.5 },
  // Parts of the large blocks, with roofs as in the city's aerial photo of 2025.
  schoolTower: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, deck: ['#4a4e53'] },
  // The school of architecture: square windows, a thin row under the copper, green slats before the ground floor, a glass pyramid.
  schoolGlass: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, dress: { high: 0.95, slats: '#75897a', min: 9 }, deck: ['#4a4e53'], noPlant: 1, pyramid: { at: [577, 2153], half: 13.5, rise: 8, way: [0.924, 0.382] } },
  schoolCopper: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#7c9c8d'] },
  schoolLow: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: '#4a4e53', board: 0.5, deck: ['#4a4e53'] },
  tankHall: { style: INDUSTRY, walls: ['#b3b5b0'], roof: 'gabled', pitch: 0.07, sheet: '#c6cbcd' },
  tank: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'round', pitch: 0.4, sheet: '#ccd1d3' },
  tankOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', sheet: '#7c9c8d' },
  tankBrown: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', pitch: 0.3, sheet: '#7d7464' },
  tankVaults: { style: INDUSTRY, walls: ['#a9a69e'], roof: 'flat', cap: '#a9a69e', deck: ['#a3a099'] },
  workSlab: { style: MODERN, walls: ['#80564a'], brick: 1, seed: 140, roof: 'flat', cap: '#d3d1ca', board: 0.5, deck: ['#4a4e53'] },
  workWing: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', pitch: 0.35, sheet: '#50525a' },
  workWingCorner: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', bend: 1, pitch: 0.35, sheet: '#50525a' },
  workRed: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'flat', cap: '#664842', deck: ['#664842'] },
  workCopper: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'gabled', pitch: 0.55, sheet: '#7c9c8d' },
  courtSquare: { style: MODERN, walls: ['#8a6253'], brick: 1, seed: 140, roof: 'flat', cap: '#6c7274', board: 0.6, deck: ['#54595d'] },
  courtShip: { style: MODERN, walls: ['#7f8a8c'], seed: 80, roof: 'flat', cap: '#5a6468', board: 0.5, deck: ['#5a6468'], bands: { col: '#6c777a', from: 0, to: 0.25 } },
  // The lecture halls by Hörsalsvägen: yellow brick under a broad pale edge, dark felt.
  halls: { style: MODERN, walls: ['#b39a68'], brick: 1, seed: 60, roof: 'flat', cap: '#d3d4cf', board: 0.6, deck: ['#4c5154'] },
  // Long and low beside Rännvägen: dark roofs with a pale edge. The walls are a guess.
  channelRow: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: '#c4c8c6', board: 0.4, deck: ['#565d61'] },
  // The front of chemistry towards the park: white sheet and glass, seen from above only. The walls are a guess.
  campusGlass: { style: MODERN, walls: ['#dfe2e0'], seed: 60, roof: 'flat', cap: '#dfe3e2', board: 0.4 },
  // The clean-room laboratory of 2000: grey sheet from the ground to the roof.
  sheetLab: { style: MODERN, walls: ['#a9b2b8'], seed: 80, roof: 'flat', cap: '#b9c3c9', deck: ['#9fafbb'] },
  // The heat and power plant: brick, a taller part in the north-east, coolers in the open middle, a strip of glass along the roof in the south.
  steamPlant: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: '#4a4e53', board: 0.5, deck: ['#50565a'],
    tower: { ring: [631.4, -1977.2, 640.5, -1973, 652.4, -1997.4, 641.1, -2002.6, 631.6, -1981.5], h: 19.4, wall: '#7b5243', brick: 1, cap: '#c9c6bd', deck: '#4d5357', blind: 1 },
    works: [
      { at: [624.5, 1987, 630, 1984.3, 632, 1988.6, 626.5, 1991.3], skin: 'pale', walls: 2.4 }, { at: [627.2, 1992.5, 632.6, 1990, 634.2, 1993.6, 628.8, 1996.2], skin: 'pale', walls: 2.4 },
      { at: [629.8, 1998, 635.3, 1995.4, 637.3, 1999.8, 631.8, 2002.4], skin: 'pale', walls: 2.4 }, { at: [621.5, 1982.5, 629.5, 1978.8, 630.5, 1981, 622.5, 1984.7], skin: 'sheet', walls: 1.6, rows: 2, fill: 0.7 },
      { at: [617.5, 2016.3, 634.5, 2009, 635.6, 2011.6, 618.6, 2018.9], skin: 'glass', walls: 0.3, rise: 0.8 }, { at: [607.5, 2004.5, 616, 2000.8, 618.8, 2007.2, 610.3, 2010.9], skin: 'sheet', walls: 1.8 },
    ] },
  steamPlantWing: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: '#4a4e53', board: 0.5, deck: ['#50565a'] },
  // The oval house of glass in the court of Maskinteknik.
  lens: { style: MODERN, walls: ['#8f9a9e'], seed: 60, roof: 'flat', cap: '#767f83', deck: ['#565d61'] },
  // The oldest part in the north: pale yellow render under hipped copper roofs.
  copperRoofs: { style: STONE, walls: ['#cfbd95', '#d6c7a2'], roof: 'hipped', sheet: '#9fb9ab' },
};
// The same houses with the solar panels that lie on them, and the hall between two of the old wings under rows of roof lights.
for (const [name, base] of [['sheetLab', 'sheetLab'], ['schoolGlass', 'schoolGlass'], ['courtSquare', 'courtSquare'], ['campusWest', 'campusSquares'], ['campusEast', 'campusSquares'], ['campusFront', 'campusGlass'],
  ['schoolNorth', 'schoolTower'], ['schoolSouth', 'schoolTower'], ['schoolRow', 'schoolTower']]) LOOKS[name] = withPanels(LOOKS[base], name);
LOOKS.lightHall = { style: MODERN, walls: ['#cfbd95'], seed: 60, roof: 'flat', cap: '#8f9698', deck: ['#bcb7a8'], noPlant: 1, solar: { at: ROOF_LIGHTS } };

const CAMPUS = [440, -2350, 870, -1760], NORTH = [400, -1760, 640, -1500]; // west, south, east, north in metres
const M = (floors, floor = 3.5) => Math.round((floors * floor + 0.8) * 10);

// By name on the map: look, height in decimetres (written: administration, library; the others read off an air photo).
const NAMED = {
  'CA-Huset': ['campusOffice', M(3, 3.3)],
  'Chalmers Bibliotek Huvudbibliotek': ['campusLibrary', M(3, 3.2)],
  'Fysik': ['campusRows', M(4, 3.3)],
  'Maskinteknik': ['campusSquares', M(3, 3.8)],
};
// The blocks that pipeline/blocks/chalmers.py cuts up: x east, z south of the middle, look.
const PARTS = [
  [636, 2340, 'schoolTower'], [624, 2299, 'schoolTower'], [646, 2358, 'schoolTower'], [613, 2281, 'schoolTower'], [629, 2320, 'schoolTower'], [662, 2274, 'schoolLow'], [642, 2314, 'schoolLow'], [600, 2275, 'schoolLow'], [606, 2221, 'schoolRow'], [646, 2281, 'schoolNorth'], [671, 2327, 'schoolSouth'], [596, 2198, 'schoolCopper'], [578, 2155, 'schoolGlass'],
  [556, 2080, 'tankHall'], [537, 2030, 'tankOffice'], [549, 2003, 'tankOffice'], [582, 2027, 'tankBrown'], [601, 2038, 'schoolCopper'], [598, 2088, 'tankVaults'], [645, 2169, 'tank'],
  [709, 2038, 'workSlab'], [678, 1978, 'workWing'], [696, 2037, 'schoolCopper'], [624, 1999, 'steamPlant', 150, 1, '#50565a'], [606.5, 1980.5, 'steamPlantWing'], [630, 2052, 'workWing'], [656, 2033, 'workRed'], [660, 2106, 'schoolLow'], [664, 2090, 'workCopper'], [674, 2084, 'workCopper'], [682, 2080, 'workCopper'], [691, 2076, 'workCopper'], [690, 2047, 'workRed'],
  [710, 1973, 'halls'], [743, 2051, 'halls'], [778, 2127, 'halls'],
  [624, 2091, 'channelRow'], [637, 2121, 'channelRow'], [658, 2168, 'channelRow'], [678, 2217, 'channelRow'], [691, 2248, 'channelRow'],
  [476, 1783, 'sheetLab'], [469, 1858, 'workWingCorner'], [713, 2149, 'lens'],
  // Chemistry and mathematics, cut by pipeline/blocks/johanneberg.py, then physics and its neighbours: roofs as in the photo.
  [569.2, 1802.7, 'campusWest', 0, 0, '#9a6a5c', 7], [623.9, 1805.2, 'campusEast', 0, 0, '#9a6a5c', 5], [615.2, 1786.7, 'campusRows', 0, 0, '#a9b4bf', 1],
  [631.1, 1820.7, 'campusFront', 0, 0, '#dfe3e2', 3], [671, 1787.8, 'campusRows', 0, 0, '#8a9496', 1],
  [641.6, 1890.5, 'campusSquares', 0, 0, '#857062', 4], [607.1, 1903, 'campusRows', 0, 0, '#b5bfc9', 2], [616.7, 1923.5, 'campusRows', 0, 0, '#4a5054', 2],
  [524, 1885, 'campusRows', 0, 0, '#6a747a'], [553.5, 1881, 'campusRows', 0, 0, '#e2dfda'], [486, 1883, 'campusSquares', 0, 0, '#76838c'], [556, 1940, 'campusSquares', 0, 0, '#7b858b'],
  [764, 2195, 'schoolLow'], [720, 2148, 'courtSquare'], [718, 2143, 'courtShip'],
  [488, 1542, 'lightHall'],
];
const within = ([x0, y0, x1, y1], x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Sets look and height of the campus houses. Returns how many were found. */
export function settle(buildings, chance) {
  let found = settleHouses(buildings, PARTS, LOOKS);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const x = b.r[0][0] / 10, y = b.r[0][1] / 10, campus = within(CAMPUS, x, y), north = !campus && within(NORTH, x, y);
    const named = NAMED[b.n];
    if (!(named && within([400, -2400, 870, -1760], x, y)) && !((campus || north) && b.c === 'university' && b.g)) continue;
    const [look, h] = named ?? (north ? ['copperRoofs', M(3, 3.6)] : [chance(b) < 0.5 ? 'campusRows' : 'campusSquares', M(3 + Math.floor(chance(b) * 1.99))]);
    b.look = look; found++;
    if (b.g && !b.e) b.h = h; // not where the height is measured
  }
  return found;
}
