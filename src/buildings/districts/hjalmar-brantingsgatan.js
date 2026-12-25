// Between Hjalmar Brantingsgatan and Herkulesgatan, east of Vågmästareplatsen: the old bolt factory, the brick houses at its gate, the police station and two large brick houses.
// Plans, heights at the eaves, which part is higher than which: the city's base map; cut in pipeline/blocks/hjalmar_brantingsgatan.py. Roofs: its aerial photo of 2025.
// Walls: a photo from the air in the city's study of the street (docs/reference/photos.md, `vagmastareplatsen`), which shows the sides towards the south and the west.
// Guesses: the windows on every other side, and all of the walls of the factory's northern part but their brick.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const FELT = '#4d5458', SHEET = '#7f898e', GLASS = '#a9b1b3', PLAIN_ROOF = { stack: 0, lights: 0 };
const brick = (col, more) => ({ style: LAMELLA, plain: 1, walls: [col], brick: 1, ...PLAIN_ROOF, ...more });
/** Something of one colour that stands on a roof, up to `h` metres above the ground. */
const box = (h, col, ring, more) => ({ ring, h, wall: col, gable: col, blind: 1, cap: col, top: col, noPlant: 1, ...more });
const BRICK = '#80503f', WEST = [-0.74, -0.68], NORTH = [-0.68, 0.74]; // the long hall faces the brook and the car park
/** Windows of small panes between piers. */
const tall = (to, every, w, h, bars, more) => ({ kind: 'grid', to, wall: BRICK, brick: 1, every, w, h, frame: '#3a3f41', bars, ...more });
const factory = (more) => ({ style: INDUSTRY, walls: [BRICK], brick: 1, ...PLAIN_ROOF, ...more });
const flat = { roof: 'flat', cap: '#6c7375', board: 0.35, deck: ['#59646a'], noPlant: 1 };

export const LOOKS = {
  // The factory: the long hall with a lantern of sheet along its ridge, the higher end with two roof lights, flat halls behind them, a chimney.
  boltHall: factory({ hall: 1, roof: 'gabled', pitch: 0.12, sheet: [FELT], art: [tall(WEST, 6.1, 4.3, 3.7, 6, { pier: '#744637', only: [0, 1] }), tall(NORTH, 6, 4, 3.4, 5, { only: [0, 1] })], tower: [box(8.9, SHEET, [-1022.5, 1445, -1020.5, 1447, -985.5, 1411, -987.5, 1409])] }),
  boltEnd: factory({ hall: 2, roof: 'gabled', pitch: 0.1, sheet: [FELT], art: [tall(WEST, 3.7, 2.1, 1.9, 3, { only: [0, 2] })], tower: [box(11.7, GLASS, [-980.5, 1398, -977.5, 1400.3, -970.2, 1392.5, -973.2, 1389.7]), box(11.7, GLASS, [-968.2, 1384.8, -965.3, 1387, -957.8, 1378.5, -960.8, 1376.2])] }),
  boltMiddle: factory({ hall: 1, ...flat, tower: [box(11.8, BRICK, [-981.2, 1437.2, -979.8, 1437.2, -979.8, 1435.8, -981.2, 1435.8], { brick: 1 })] }),
  boltFlat: factory({ hall: 1, ...flat }),
  boltShops: factory({ hall: 3, ...flat, cap: '#a5483c' }),
  // Herkulesgatan 3: brick under pale sheet.
  gateHouse: brick('#7d4a3b', { hall: 2, roof: 'gabled', pitch: 0.3, sheet: [SHEET] }),
  gateLean: brick('#7d4a3b', { hall: 1, roof: 'flat', cap: SHEET, board: 0.15, deck: [SHEET], noPlant: 1 }),
  gateShed: brick('#6f4538', { hall: 1, roof: 'gabled', pitch: 0.35, sheet: ['#59636a'] }),
  // The police station of two floors round a small yard, brown tiles falling both ways.
  kvillePolice: brick('#a0674f', { hall: 2, roof: 'hipped', pitch: 0.36, tiles: 1, felt: '#83594b' }),
  // Four floors of brick, 60 m long, under red sheet.
  redRange: brick('#96553f', { hall: 4, roof: 'gabled', pitch: 0.36, sheet: ['#8f4c46'] }),
  redRangeEnd: brick('#96553f', { hall: 1, roof: 'flat', cap: '#4d5458', board: 0.3, deck: [FELT], noPlant: 1 }),
  // Three high floors of brick with pale windows; brown tiles, and white sheet on the western wing.
  kvilleYard: brick('#a8694f', { hall: 3, tight: 1, roof: 'hipped', pitch: 0.36, tiles: 1, felt: '#94644f' }),
  kvilleYardWhite: brick('#a8694f', { hall: 3, tight: 1, roof: 'gabled', pitch: 0.12, sheet: ['#bfc2be'] }),
};

// A point inside each house (metres east and north), its look; its height at the eaves where the data has another.
const HOUSES = [
  [-1000, 1430, 'boltHall'], [-969, 1389, 'boltEnd'], [-991, 1443, 'boltMiddle'], [-958, 1446, 'boltFlat'], [-953, 1413, 'boltFlat'], [-924, 1430, 'boltShops'],
  [-1024, 1384, 'gateHouse'], [-1012, 1382, 'gateLean'], [-1019, 1401, 'gateLean'], [-1042, 1394, 'gateHouse', 5.2, 2], [-1038, 1418, 'gateShed'], [-1026, 1410, 'gateHouse'],
  [-1255, 1428, 'kvillePolice'], [-1127, 1443, 'redRange'], [-1133, 1476, 'redRangeEnd'],
  [-1062, 1450, 'kvilleYard'], [-1089, 1443, 'kvilleYardWhite'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) {
    b.rc = LOOKS[b.look].felt; // the measured colours were read off the outlines before most of them were cut
    b.e = b.h; // all heights are measured at the eaves: see isMeasured()
  }
  return found;
}
