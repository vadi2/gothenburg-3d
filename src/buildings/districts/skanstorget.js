// Skanstorget and what stands round it: Haga's wooden row, the tall houses along Övre Husargatan and Annedal's blocks of the 1970s behind them.
// Materials, colours, roofs and balconies are read off two photos from Skansberget: docs/reference/skanstorget.md.
import { LAMELLA, MODERN, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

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
  anSlab: block('#80563e', '#dfe2e2', { felt: '#5a5f64' }),
  anBrown: { style: LAMELLA, walls: ['#7f5a44'], brick: 1, roof: 'flat', felt: '#5f5a57', cap: '#d9d8d0', balcony: { cols: ['#d8d6cc'], every: 3, min: 14 } },
  anYellow: block('#a59377', '#e4e5e2', { bands: { col: '#5d4a45', from: 0.16, to: 0.27 }, cap: '#3f3a38', solar: { at: [[-493.3, 1348.8, -503.7, 1388.4, 3.2, TOP], [-509.7, 1407.5, -520.3, 1447.7, 3.2, TOP]] } }), // its arm on columns is a model, landmarks/annedal-slabs.js
  anTan: block('#978060', '#cfc6a6', { solar: { at: [[-318.8, 1341.1, -319.6, 1358.5, 3, TOP], [-319.0, 1358.8, -319.6, 1370.8, 5, TOP], [-320.8, 1371.3, -321.2, 1381.3, 3, TOP], [-320.9, 1381.5, -321.1, 1387.7, 4.8, TOP], [-325.4, 1399.6, -341.6, 1411.4, 3, TOP], [-342.6, 1411.7, -358.0, 1422.9, 3.8, TOP]] } }),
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
  [-440, 1272, 'skTanYellow'], [-444, 1290, 'skGable'], [-451, 1299, 'skMansard'], [-463, 1313, 'skBrick'],
  [-470, 1320, 'skBrick'], [-484, 1336, 'skDark'],
  // Annedal, 1970s.
  [-422, 1364, 'anSlab', 256, 1], [-381, 1371, 'anBrown'], [-504.8, 1397.7, 'anYellow'], [-341, 1375, 'anTan'],
  // Föreningsgatan.
  [-317, 1290, 'anTiled'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
