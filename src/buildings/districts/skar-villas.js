// Single houses in Skår north of z 1700 whose roof or wall the tables of Örgryte and Skår have wrong. Roofs read off the city's aerial photo of 2025,
// walls where the south side shows on it; the rest is a guess. See docs/reference/skar-north.md.
import { LAMELLA, WOOD } from '../styles.js';
import { LOOKS as ORGRYTE } from './orgryte.js';
import { LOOKS as SKAR } from './skar.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const WHITE = '#e4e2da', PALE = '#dedbd0', YELLOW = '#dccf9f';
const boards = (more) => ({ style: WOOD, walls: [WHITE], tiles: 1, roof: 'gabled', pitch: 0.6, ...more });
const plaster = (more) => ({ style: LAMELLA, walls: [PALE], tiles: 1, roof: 'hipped', pitch: 0.45, plain: 1, ...more });

// [x, z of the middle, look]
const { LOOKS, named } = nameLooks('skarOne', [
  // The long house beside the brick blocks of skar-north.js: grey felt with a thin edge of brick. In the photo it is two roofs with a step between them, here one with a pale edge across it.
  [1902, 1164, { style: LAMELLA, walls: ['#9c5c45'], brick: 1, roof: 'flat', felt: '#838d90', cap: '#96604c', works: [
    { at: [1900.5, 1158.2, 1900.8, 1158.1, 1904, 1170.3, 1903.7, 1170.4], skin: 'pale', walls: 0.5 },
    ...[[1892.6, 1167.5], [1897, 1163.8], [1898.5, 1169.6], [1908.6, 1162.4], [1909.6, 1165.6], [1914, 1159.5]].map(([x, z]) => ({ at: [x, z, x + 0.8, z - 0.2, x + 1, z + 0.6, x + 0.2, z + 0.8], skin: 'white', walls: 0.8 })),
  ] }],
  // The black roof set back behind a broad pale terrace (skarOneLedge below), see pipeline/blocks/skar_villas.py.
  [2033, 1154, plaster({ walls: [WHITE], sheet: '#3b3f44', pitch: 0.4 })],
  // Slate and dark sheet.
  [2165, 913, plaster({ sheet: '#5b656a', sheetBy: { col: '#7fa590', at: [[2174, 940]] } })], // its southern end is green
  [2246, 909, plaster({ sheet: '#44474b', crossSheet: '#66747e' })],
  [1925, 1504, plaster({ sheet: '#59646a' })],
  [2507, 1532, plaster({ sheet: '#5c676b' })],
  [2144, 1042, plaster({ sheet: '#717b82' })],
  [2141, 1004, plaster({ sheet: '#7b8a94' })],
  [2467, 1064, boards({ sheet: '#7f8785', pitch: 0.4 })],
  [2532, 1520, plaster({ sheet: '#4f585d' })],
  [2649, 1583, plaster({ sheet: '#5b656b' })],
  [2609, 931, plaster({ roof: 'gabled', sheet: '#4b5157' })],
  // Green and brown.
  [2198, 1007, plaster({ sheet: '#669a8b' })],
  [2285, 1035, boards({ walls: [YELLOW], sheet: '#54443f', pitch: 0.7 })],
  [2379, 1275, boards({ sheet: '#46594c', pasted: 1, roof: 'gambrel' })],
  [2241, 1319, boards({ sheet: '#4b5e4b', pitch: 0.5 })],
  [2263, 951, boards({ sheet: '#6c6b50', pitch: 0.5 })],
  // Hipped, all in one red with its dormers.
  [2539, 1498, { ...ORGRYTE.orgPlasterHipped, felt: '#b06c50', clay: [0.85, 1.3] }],
  [2482, 1193, plaster({ roof: 'gabled', felt: '#6f6058', pitch: 0.6 })],
  [2638, 1552, plaster({ sheet: '#8cc0a9' })],
  // Orange tiles, with a lower wing under green sheet to the garden and a round white bay to the street.
  [2151, 1060, { ...ORGRYTE.orgBoards, clay: [0.8, 1.45], crossSheet: '#7fa590', towers: [[2143.6, -1059.9, 1.7, 'plate', 0, 0, '#d9dbd6', '#e4e2da']] }],
  // A low one with a broad hipped roof of grey-brown tiles, and one that was still in scaffolding in 2025.
  [2271, 1141, plaster({ felt: '#8b7a72', pitch: 0.55 })],
  [2220, 1083, plaster({ felt: '#8a7667', pitch: 0.5 })],
  // Yellow walls, the roof as it was.
  [2131, 1094, boards({ walls: [YELLOW], roof: 'hipped', pitch: 0.7 })],
  // The house at the end of the lane: one flat roof of grey felt, a strip of glass along its west side.
  [1927, 1556, { style: LAMELLA, walls: [WHITE], roof: 'flat', felt: '#868d8d', cap: '#7d8282', plain: 1, works: [{ at: [1920.3, 1548.4, 1922, 1548.6, 1920.6, 1562, 1918.9, 1561.8], skin: 'glass', walls: 0.35 }] }],
  // By the woods in the west, under smooth grey felt.
  [1959, 1524, { ...SKAR.skarVilla, tiles: undefined, felt: '#535c66', pasted: 1 }],
  // Along the street east of the rock: two of worn pale sheet, a white one, and a flat one of dark felt.
  [2470, 1626, { ...SKAR.skarFunkis, sheet: '#98a2a8' }],
  [2462, 1668, { ...SKAR.skarFunkis, sheet: '#98a2a8' }],
  [2502, 1593, { ...SKAR.skarFunkis, sheet: '#e4e6e4', pitch: 0.12 }],
  [2469, 1582, { ...SKAR.skarFunkisFlat, felt: '#5b6368', cap: '#565d63' }],
]);

// Gables and dormers of some of them, in the words of gables.js.
const GABLES = [
  [2165, 913, 'Hip d@1:5 u@1:2.6'], [2241, 1319, 'UD@-4.4:5 ud@2.3:5'], [2263, 951, 'V[-6.9:0.3] R@0.8:7.4'], [2271, 1141, 'Hip ud@0:5'],
  [2285, 1035, 'u@-3.9:1.3 u@-1.3:1.3 u@1.3:1.3 u@3.8:1.3'],
];

// The terrace round the black roof: the same house, so the same middle, but its outline has a hole.
LOOKS.skarOneLedge = { style: LAMELLA, walls: [WHITE], roof: 'flat', deck: ['#b9b2a3'], cap: '#d8d4c8', plain: 1, works: [{ at: [2024.9, 1158.4, 2030.3, 1155.6, 2033.4, 1161.7, 2028.1, 1164.5], skin: 'light', walls: 2.9 }] };

export { LOOKS };
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('skarOne')) continue;
    if (b.r[1]) { // the terrace
      b.look = 'skarOneLedge';
      b.rs = 'flat';
    } else b.gables = houseAt(GABLES, b.r[0])?.[2];
  }
  return found;
}
