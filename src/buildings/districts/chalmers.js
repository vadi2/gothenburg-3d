// Chalmers' campus on Johanneberg, 1927 to 1975: red-brown brick under a green copper edge, three to five floors. The map gives most of
// the houses no height, and their class alone made them blocks of flats. From docs/reference/chalmers-and-guldheden.md.
// The entrance with its hall, the students' union and Kopparbunken are modelled in features/landmarks/chalmers.js.
import { INDUSTRY, MODERN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';
import { ROOF_LIGHTS, withPanels } from './campus-panels.js';
import { CHEMISTRY, HALL, LECTURE_ROOM, MATHEMATICS, PHYSICS } from './chalmers-roofs.js';

const COPPER = '#8ea896', BRICKS = ['#7b5243', '#73493c', '#805847'];

/** A piece on the roof of Maskin's houses, for roof-works.js: its middle, how far it goes along the long house and across it, m. */
const onMaskin = (x, z, along, across, more) => {
  const at = (u, v) => [x + 0.39 * u + 0.921 * v, z + 0.921 * u - 0.39 * v].map((q) => +q.toFixed(1)), a = along / 2, b = across / 2;
  return { at: [...at(-a, -b), ...at(-a, b), ...at(a, b), ...at(a, -b)], ...more };
};

// Brick with MODERN: `seed` under 115 gives upright windows close together, to 190 square ones about every three metres.
export const LOOKS = {
  campusRows: { style: MODERN, walls: BRICKS, brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9 },
  campusSquares: { style: MODERN, walls: BRICKS, brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9 },
  campusLibrary: { style: MODERN, walls: ['#9d9072'], brick: 1, seed: 141, roof: 'flat', cap: '#d8d8d2', board: 0.5 },
  // Parts of the large blocks, with roofs as in the city's aerial photo of 2025.
  schoolTower: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, board: 0.9, deck: ['#4a4e53'] },
  // The school of architecture: square windows, a thin row under the copper, green slats before the ground floor, a glass pyramid.
  schoolGlass: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.9, evenRows: 1, dress: { high: 0.95, slats: '#75897a', min: 9, sock: '#5a443c' }, deck: ['#4a4e53'], noPlant: 1, pyramid: { at: [577, 2153], half: 13.5, rise: 8, way: [0.924, 0.382] } },
  schoolCopper: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: COPPER, board: 0.7, deck: ['#7c9c8d'] },
  schoolLow: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: '#4a4e53', board: 0.5, deck: ['#4a4e53'] },
  tankHall: { style: INDUSTRY, walls: ['#b3b5b0'], roof: 'gabled', pitch: 0.07, sheet: '#c6cbcd' },
  tank: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'round', pitch: 0.4, sheet: '#ccd1d3' },
  tankOffice: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', sheet: '#9db5a4' },
  tankBrown: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'hipped', pitch: 0.3, sheet: '#7d7464' },
  tankVaults: { style: INDUSTRY, walls: ['#a9a69e'], roof: 'flat', cap: '#a9a69e', deck: ['#a3a099'] },
  // Upright windows close together, taller ones on the ground floor; up one end a strip of glass and white panels in turn.
  workSlab: { style: MODERN, walls: ['#80564a'], brick: 1, seed: 60, roof: 'flat', cap: '#d3d1ca', board: 0.5, deck: ['#4a4e53'], gable: '#80564a', ends: 0.4, strip: { from: 0.17, to: 0.26, col: '#cfcdc6' },
    dress: { ribbon: { frame: '#d9d7d0', from: 0.4, to: 3.05, every: 1, pier: 0.33, ways: 1 } }, stairs: { from: 0, to: 0.02, under: 15, col: '#80564a' },
    works: [onMaskin(698.5, 2016.5, 15, 8.5, { skin: 'concrete', walls: 2.5 }), onMaskin(707, 2037.5, 26, 11, { skin: 'panel', walls: 0.3, rows: 12, fill: 0.8 }), onMaskin(720, 2060.5, 21, 10, { skin: 'brown', walls: 2.5 })] },
  workWing: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', pitch: 0.35, sheet: '#50525a' },
  workWingCorner: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', bend: 1, pitch: 0.35, sheet: '#50525a' },
  workRed: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'flat', cap: '#664842', deck: ['#664842'] },
  workHall: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'flat', cap: '#664842', deck: ['#664842'],
    works: [...[[642.5, 2036.5], [645.5, 2042.5], [649.5, 2051], [652.5, 2057], [656, 2027.5], [660, 2035], [664, 2043.5]].map(([x, z]) => onMaskin(x, z, 3, 4.2, { skin: 'glass', walls: 0.4, rise: 0.5 })),
      onMaskin(637.5, 2022.5, 3.5, 9, { skin: 'glass', walls: 0.4, rise: 0.6 }), onMaskin(638.5, 2027.5, 3.5, 9, { skin: 'glass', walls: 0.4, rise: 0.6 })] },
  workCopper: { style: INDUSTRY, walls: ['#7b5243'], brick: 1, roof: 'gabled', pitch: 0.55, sheet: '#7c9c8d' },
  courtSquare: { style: MODERN, walls: ['#8a6253'], brick: 1, seed: 140, roof: 'flat', cap: '#6c7274', board: 0.6, deck: ['#54595d'],
    works: [{ at: [763.4, 2142.9, 767, 2141.3, 771.5, 2150.6, 767.2, 2152.8], skin: 'copper', walls: 0.3 }, { at: [754.2, 2154.3, 762.6, 2150.2, 765.2, 2154.6, 756.2, 2159.1], skin: 'copper', walls: 0.3 }] },
  // Long and low beside Rännvägen: dark roofs with a pale edge. The walls are a guess.
  channelRow: { style: MODERN, homes: 1, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'flat', cap: '#c4c8c6', board: 0.4, deck: ['#565d61'] },
  // The oldest part in the north: pale yellow render under hipped copper roofs.
  copperRoofs: { style: STONE, walls: ['#cfbd95', '#d6c7a2'], roof: 'hipped', sheet: '#9fb9ab' },
};
// The same houses with the solar panels that lie on them, and the hall between two of the old wings under rows of roof lights.
for (const [name, base] of [['schoolGlass', 'schoolGlass'], ['courtSquare', 'courtSquare'], ['campusWest', 'campusSquares'], ['campusEast', 'campusSquares'],
  ['schoolNorth', 'schoolTower'], ['schoolSouth', 'schoolTower'], ['schoolRow', 'schoolTower']]) LOOKS[name] = withPanels(LOOKS[base], name);
LOOKS.campusWest.works = CHEMISTRY;
LOOKS.campusHall = { ...LOOKS.schoolLow, works: HALL };
LOOKS.campusMaths = { ...LOOKS.campusSquares, works: MATHEMATICS };
LOOKS.campusLecture = { ...LOOKS.campusRows, works: LECTURE_ROOM };
LOOKS.campusPhysics = { ...LOOKS.campusRows, works: PHYSICS };
LOOKS.lightHall = { style: MODERN, walls: ['#cfbd95'], seed: 60, roof: 'flat', cap: '#8f9698', deck: ['#bcb7a8'], noPlant: 1, solar: { at: ROOF_LIGHTS } };

const CAMPUS = [440, -2350, 870, -1760], NORTH = [400, -1760, 640, -1500]; // west, south, east, north in metres
const M = (floors, floor = 3.5) => Math.round((floors * floor + 0.8) * 10);

// By name on the map: look, height in decimetres (written: library; the others read off an air photo).
const NAMED = {
  'Chalmers Bibliotek Huvudbibliotek': ['campusLibrary', M(3, 3.2)],
  'Fysik': ['campusRows', M(4, 3.3)],
  'Maskinteknik': ['campusSquares', M(3, 3.8)],
};
// The blocks that pipeline/blocks/chalmers.py cuts up: x east, z south of the middle, look.
const PARTS = [
  [662, 2274, 'schoolLow'], [642, 2314, 'schoolLow'], [595, 2257, 'schoolLow'], [606, 2221, 'schoolRow'], [646, 2281, 'schoolNorth'], [671, 2327, 'schoolSouth'], [578, 2155, 'schoolGlass'],
  [556, 2080, 'tankHall'], [537, 2030, 'tankOffice'], [549, 2003, 'tankOffice'], [582, 2027, 'tankBrown'], [601, 2038, 'schoolCopper'], [598, 2088, 'tankVaults'], [645, 2169, 'tank'],
  [709, 2038, 'workSlab'], [678, 1978, 'workWing'], [696, 2037, 'schoolCopper'], [630, 2052, 'workWing'], [656, 2033, 'workHall'], [660, 2106, 'schoolLow'], [664, 2090, 'workCopper'], [674, 2084, 'workCopper'], [682, 2080, 'workCopper'], [691, 2076, 'workCopper'], [690, 2047, 'workRed'],
  [624, 2091, 'channelRow'], [637, 2121, 'channelRow'], [658, 2168, 'channelRow'], [678, 2217, 'channelRow'], [691, 2248, 'channelRow'],
  [469, 1858, 'workWingCorner'],
  // Chemistry and mathematics, cut by pipeline/blocks/johanneberg.py, then physics and its neighbours: roofs as in the photo.
  [569.2, 1802.7, 'campusWest', 0, 0, '#9a6a5c', 7], [623.9, 1805.2, 'campusEast', 0, 0, '#9a6a5c', 5], [615.2, 1786.7, 'campusRows', 0, 0, '#a9b4bf', 1],
  [671, 1787.8, 'campusRows', 0, 0, '#8a9496', 1],
  [641.6, 1890.5, 'campusMaths', 0, 0, '#857062', 4], [616.7, 1923.5, 'campusLecture', 0, 0, '#4a5054', 2],
  [553.5, 1881, 'campusPhysics', 0, 0, '#e2dfda'], [556, 1940, 'campusSquares', 0, 0, '#7b858b'],
  [657.2, 2368.2, 'schoolLow'], [764, 2195, 'campusHall'], [720, 2148, 'courtSquare', 0, 0, '#565d61'],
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
