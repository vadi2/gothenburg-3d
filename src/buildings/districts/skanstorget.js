// Skanstorget and what stands round it: Haga's wooden row, the tall houses along Övre Husargatan and Annedal's blocks of the 1970s behind them.
// Materials, colours, roofs and balconies are read off two photos from Skansberget: docs/reference/skanstorget.md.
import { LAMELLA, MODERN, STONE, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const CLAY = '#c9774f', RED = '#8f3a35', BROWN = '#6a4a44', GREY_BROWN = '#6f605a', PALE = '#aeb8bd';
/** Tan brick of the 1940s with a stack of balconies. */
const tan = (balcony, sheet) => ({ style: LAMELLA, walls: ['#9a8968'], brick: 1, foot: [3.6, '#6f675c'], roof: 'gabled', sheet, balcony: { cols: [balcony], every: 2, from: 1, long: 1 } });
/** A long block of the 1970s: brick, a pale top floor set back from the edge, a flat roof. */
const TOP = 2.8; // metres of the top floor that stands back
const block = (wall, balcony, more) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'flat', felt: PALE, cap: '#d9d8d0', set: [TOP, 1.6, '#c3c8c8'], balcony: { cols: [balcony], every: 3, min: 14 }, ...more });

export const LOOKS = {
  // Two floors of upright boards under tiles; the second house has a dark roof.
  skPale: { style: WOOD, walls: ['#cdd0c9'], roof: 'gabled', felt: CLAY },
  skWhite: { style: WOOD, walls: ['#dedbd0'], roof: 'gabled', felt: '#6b6d6e' },
  skIvory: { style: WOOD, walls: ['#ded6c0'], roof: 'gabled', felt: CLAY },
  skYellow: { style: WOOD, walls: ['#d8c68c'], roof: 'gabled', felt: CLAY },
  skCorner: { style: LAMELLA, plain: 1, walls: ['#d6c5b8'], tiles: 1, felt: CLAY },
  // The university of 1991 and 1994: yellow brick over grey stone; its entrance between two houses is glass under red sheet.
  skCampus: { style: LAMELLA, plain: 1, walls: ['#a1917a'], brick: 1, foot: [3.4, '#a09d95'], tiles: 1, felt: '#b06a4e' },
  skEntry: { style: MODERN, walls: ['#a5a39c'], seed: 220, sheet: RED },
  skGlass: { style: MODERN, walls: ['#b9c0c1'], seed: 220, roof: 'flat', cap: '#aab0b1' },
  skDeck: { style: MODERN, walls: ['#8f8d86'], seed: 60, roof: 'flat', cap: '#7f7d77' },
  // The row, from the north.
  skCopper: { style: LAMELLA, walls: ['#b39662'], brick: 1, roof: 'hipped', sheet: '#8fb39c', balcony: { cols: ['#8fb39c'], every: 3, min: 14 } },
  skTan: { style: LAMELLA, plain: 1, walls: ['#978668'], brick: 1, foot: [3.6, '#6f675c'], roof: 'gabled', sheet: BROWN },
  skTanPale: tan('#d9d2b4', '#a4483a'),
  skTanYellow: tan('#d3b95e', RED),
  // Four roofs in a row of the same grey-brown sheet on the aerial photo of 2025.
  skGable: { style: STONE, walls: ['#d3cdb8'], sheet: GREY_BROWN },
  skMansard: { style: STONE, walls: ['#dcdcd8'], sheet: GREY_BROWN },
  skBrick: { style: STONE, walls: ['#9b7354'], brick: 1, seed: 91, sheet: GREY_BROWN },
  skDark: { style: STONE, walls: ['#83695a'], brick: 1, seed: 100, sheet: RED },
  // Annedal
  anSlab: block('#80563e', '#dfe2e2', { felt: '#5a5f64', solar: { at: [ // two rows nearly from end to end, broken where the shafts stand
    [-450, 1362.7, -444.1, 1355.9, 3.4, TOP], [-443.1, 1354.7, -440.5, 1351.7, 3.4, TOP], [-436.9, 1347.6, -429.6, 1339.3, 3.4, TOP], [-428.3, 1337.8, -424.7, 1333.6, 3.4, TOP], [-422.1, 1330.6, -419.1, 1327.2, 3.4, TOP], [-417.5, 1325.4, -414.8, 1322.3, 3.4, TOP], [-413.2, 1320.5, -409.3, 1315.9, 3.4, TOP], [-407.3, 1313.7, -400.7, 1306.2, 3.4, TOP],
    [-445.7, 1363.7, -441.8, 1359.2, 2.8, TOP], [-435.5, 1352.7, -431.6, 1348.2, 3, TOP], [-430.3, 1346.7, -426.7, 1342.6, 3, TOP], [-420.4, 1335.4, -415.8, 1330.1, 3, TOP], [-414.5, 1328.6, -411.9, 1325.6, 3, TOP], [-405.3, 1318.1, -401.3, 1313.6, 3, TOP], [-400, 1312.1, -395.4, 1306.8, 3, TOP],
    [-451.1, 1364.8, -453, 1373.6, 3.6, TOP], [-453.7, 1376.5, -454.8, 1381.4, 3.6, TOP], [-456.3, 1384.3, -459.9, 1398, 3.6, TOP], [-447.7, 1367.7, -449.2, 1374, 2.8, TOP], [-453.1, 1385.8, -454.3, 1390.1, 2.6, TOP], [-455, 1392, -456.2, 1396.6, 2.6, TOP],
    [-461.1, 1400.6, -457.8, 1406.8, 4.2, TOP], [-454.2, 1408.8, -440.4, 1416.8, 3.2, TOP], [-437.5, 1418.6, -433.6, 1420.9, 3.2, TOP], [-432.6, 1422.1, -429.6, 1423.9, 3, TOP]] } }),
  anBrown: { style: LAMELLA, walls: ['#7f5a44'], brick: 1, roof: 'flat', felt: '#7b8488', noPlant: 1, cap: '#d9d8d0', balcony: { cols: ['#d8d6cc'], every: 3, min: 14 } },
  anYellow: block('#a59377', '#e4e5e2', { bands: { col: '#5d4a45', from: 0.16, to: 0.27 }, cap: '#3f3a38', solar: { at: [[-492.6, 1348.8, -503, 1388.4, 3.2, TOP], [-509.1, 1407.5, -519.7, 1447.7, 3.2, TOP]] } }), // its arm on columns is a model, landmarks/annedal-slabs.js
  anTan: block('#978060', '#cfc6a6', { solar: { at: [[-318.8, 1341.1, -319.6, 1358.5, 3, TOP], [-320.6, 1358.8, -321.2, 1370.8, 5, TOP], [-320.8, 1371.3, -321.2, 1381.3, 3, TOP], [-322.5, 1381.5, -322.7, 1387.7, 4.8, TOP], [-325.4, 1399.6, -341.6, 1411.4, 3, TOP], [-342.6, 1411.7, -358.0, 1422.9, 3.8, TOP]] } }),
  anTiled: { style: LAMELLA, plain: 1, walls: ['#b08258'], brick: 1, roof: 'gabled', felt: CLAY },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, and 1 where the photos go over the map's.
const HOUSES = [
  // Skanstorget's north side, from the west: three of 1867 and, gable to the square, one of 1859.
  [-540, 1218, 'skPale'], [-526, 1222, 'skWhite'], [-512, 1223, 'skIvory'], [-493, 1221, 'skYellow'],
  // The corner of Skansberget; the white house at Husargatan, and no. 46 behind it, wood of 1858 with a broad gable to the south.
  [-458, 1221, 'skCorner'], [-471, 1211, 'skIvory'],
  // The university behind it. Its yard wings are guesses in height, as high as the houses round them.
  [-419, 1173, 'skCampus'], [-426, 1148, 'skCampus'], [-449, 1149, 'skCampus'], [-450, 1167, 'skCampus'],
  [-439, 1170, 'skGlass', 110], [-447, 1198, 'skCampus', 97], [-435, 1199, 'skEntry'],
  [-524, 1203, 'skDeck', 30],
  // Övre Husargatan and Sprängkullsgatan, from the north: the bank, then eight houses in a row.
  [-363, 1223, 'skCopper'], [-417, 1245, 'skTan'], [-428, 1259, 'skTanPale'],
  [-440, 1272, 'skTanYellow', 188, 1], [-444, 1290, 'skGable'], [-451, 1299, 'skMansard'], [-463, 1313, 'skBrick'],
  [-470, 1320, 'skBrick'], [-484, 1336, 'skDark', 182, 1],
  // Annedal, 1970s.
  [-422, 1364, 'anSlab', 256, 1], [-381, 1371, 'anBrown'], [-504.8, 1397.7, 'anYellow'], [-341, 1375, 'anTan'],
  // Föreningsgatan.
  [-317, 1290, 'anTiled'],
];

// The boxes on the roof of Nilssonsberg's eastern house, off the city's aerial photo of 2025, see ../slope-works.js; how high they are is a guess. It has two parts: one runs north to south, one from there to the south-west.
const NORTH = [0, 1], WEST = [-0.56, 0.83], BOX = { kind: 'stack', col: '#c4ae9c' }, SMALL = { ...BOX, w: 1.4, d: 0.8, up: 0.5 };
const TOPS = [
  [-381, 1371, [
    { ...BOX, w: 3.4, d: 2.4, up: 1.6, way: NORTH, at: [-365.4, 1334.3, -366.9, 1356.7] }, { ...BOX, w: 2.4, d: 3.2, up: 1.6, way: WEST, at: [-375.1, 1377.9, -393.2, 1390.7] },
    { ...SMALL, way: NORTH, at: [-359.9, 1333.4, -363.4, 1332.1, -360.8, 1339.4, -360.2, 1341.3, -360.2, 1342.7, -363.4, 1343.4, -364.4, 1349.4, -364.4, 1355.6, -361.9, 1361.6, -361.9, 1363.7, -361.9, 1365.7, -365.1, 1365.4, -366.1, 1366.6, -364.2, 1373.6, -365.1, 1375.4] },
    { ...SMALL, way: WEST, at: [-372.4, 1377.8, -372.4, 1380.7, -375.9, 1385, -377.5, 1386.2, -379.1, 1387.4, -381, 1384.8, -386.3, 1388, -400.5, 1396.1, -399.1, 1397.9, -397.5, 1400, -391.8, 1392.3] }]],
];

/** [x, z, ground floor in m]: the terrace behind this house lies about 10 m above the street. With five floors over a storey of stone, one begins just above the terrace, and the
 * windows of the one below end in the slope. That there are five is a guess; the eaves are the city's base map's. */
export const FLOORS = [[-484.1, 1335.65, 13.4]];

/** Sets look and height of the houses above, and what stands on their roofs. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS), dark = buildings.find((b) => b.look === 'skDark');
  if (dark) Object.assign(dark, { floor: FLOORS[0][2], exact: 1, e: dark.h, f: 5 });
  for (const b of buildings) if (b.look === 'anBrown') b.tops = houseAt(TOPS, b.r[0])?.[2];
  return found;
}
