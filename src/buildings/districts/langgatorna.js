// Långgatorna, house by house: docs/reference/langgatorna.md. The police house, fire station, workshops and corner turrets are models in src/features/landmarks.
import { LAMELLA, MODERN, PLAIN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { keepDecks, settleHouses } from './settle.js';

const GREY = ['#5e6266', '#6d6c68', '#575a5c'], COPPER = '#a3bfae';
const RED = '#8a4f47', PLUM = '#5e5150', SLATE = '#555a5e';
/** Town houses of 1860 to 1910. The seed decides how richly the windows are set: 91 and 100 plain. */
const brick = (walls, more) => ({ style: STONE, walls, brick: 1, seed: 91, sheet: RED, ...more });
const plaster = (walls, more) => ({ style: STONE, walls, sheet: RED, ...more });
const later = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, sheet: RED, roof: 'gabled', ...more });
const OCHRE = ['#a08b6c', '#9b866a', '#958066'], YELLOW = ['#bba983', '#b4a07a', '#c0b08c'], WHITE = ['#d9d6cd', '#d3d1ca'];
const COPPER_OFFICE = { style: LAMELLA, walls: ['#b39a72'], brick: 1, plain: 1, tight: 1, roof: 'gabled', pitch: 0.14, sheet: '#a0c0b0', eaves: 0.3, soffit: '#9db8a9', stack: 0, lights: 0 };

export const LOOKS = {
  // Första Långgatan's offices of 1950 to 1985.
  // The block at Järnvågsgatan's end, cut in pipeline/blocks/forsta_langgatan_south.py. Its walls to the street and the yard are taken over from the photo of 2012 of the row; those of the high house are a guess.
  // The old house in this row: pale plaster, a bay under a gable at each end (round on the photo), a steep slope of green sheet with five dormers.
  laGreenSlope: { style: STONE, walls: ['#d3cac4'], seed: 91, hall: 6, sheet: '#5f8577', skirt: [1.9, 2.4, '#8c9db2', 1], dormers: 0, bays: [[-1117.2, 834.4], [-1094.8, 830.1]].map(([x, z]) => [x, -z, 3.4, 1.1, 1, 1.4, 0.35]) },
  laCornerOffice: { style: MODERN, homes: 0, walls: ['#6b483c'], brick: 1, seed: 40, roof: 'flat', cap: '#a9a9a4', deck: ['#abc6ba'], set: [2.4, 2, '#4a5552'], bands: { col: '#a3a29c', from: 0.9, to: 1 }, overlook: 1 },
  laCopperBlock: { style: MODERN, homes: 0, walls: ['#6b483c'], brick: 1, seed: 40, roof: 'hipped', pitch: 0.3, sheet: '#b7cbbb', stack: 0, bands: { col: '#a3a29c', from: 0.9, to: 1 } },
  laFlatBack: { style: MODERN, homes: 0, walls: ['#6b483c'], brick: 1, seed: 40, roof: 'flat', cap: '#a9a9a4', deck: ['#5f6462'], noPlant: 1, bands: { col: '#a3a29c', from: 0.9, to: 1 } },
  laHighYard: { style: MODERN, homes: 0, walls: ['#8f9291'], seed: 50, roof: 'flat', cap: '#c9c9c4', deck: ['#b9b0ac'] },
  laDeck: { style: MODERN, homes: 0, walls: ['#b9b0a2'], hall: 1, roof: 'flat', cap: '#d9d6cc', deck: ['#b7aa9c'], noPlant: 1 }, // the low deck behind the red roof
  laYardRoofs: { style: MODERN, homes: 0, walls: ['#8f9291'], hall: 1, roof: 'flat', cap: '#6f7674', deck: ['#4d5154'], noPlant: 1 },
  greySheet: { style: MODERN, walls: ['#c3c6c5'], seed: 50, roof: 'flat', cap: '#aeb2b2', deck: GREY },
  darkPanels: { style: MODERN, walls: ['#3a4650'], seed: 30, roof: 'flat', cap: '#c9cac6', board: 0.7, deck: [COPPER] },
  redRoof: later('#99624e', { roof: 'flat', felt: '#9a5848', plain: 1 }),
  // Yellow brick of the 1950s under pale green copper: the wings, and the high bars with a lift house each, where the aerial photo shows one.
  copperWing: COPPER_OFFICE,
  copperBar: { ...COPPER_OFFICE, chimneys: [{ at: [0.76], size: [3, 2.4], up: 1.7, col: '#9db8a9' }] },
  copperHall: { style: MODERN, walls: ['#c9c5b8'], seed: 50, roof: 'hipped', pitch: 0.35, sheet: '#c9c5b8', lights: 0 }, // the pale hall in their east court

  // No. 12: two floors and an attic to the street, its yard house of 1918 behind has four
  laEmpire: plaster(['#c9c9c6'], { seed: 91, tower: { ring: [-995.5, -823.2, -1020.5, -828.2, -1016.8, -845.6, -986.6, -839.8], h: 17, wall: '#e0deda', cap: '#8a4f47' } }),
  laGranite: brick(YELLOW, { foot: [7.6, '#8f8b86'] }),
  laSlate: plaster(['#cdbf9a'], { sheet: '#7f888e' }),
  laWhite: plaster(WHITE),
  laWhiteOrange: plaster(WHITE, { sheet: '#a8674a' }),
  laWhiteDark: plaster(WHITE, { sheet: SLATE }),
  laCream: plaster(['#d2c39c'], { sheet: '#99584a' }),
  laCreamDark: plaster(['#d2c39c'], { sheet: SLATE }),
  laLight: plaster(['#d8cfb9', '#cfcbc2']),
  laPaleSheet: plaster(['#cfcbc2'], { sheet: '#b9bfc3' }),
  laRow: plaster(['#d6ccb0', '#d3cbb4', '#cfcbc0'], { seed: 91 }),
  laOchrePlaster: plaster(['#c6aa78'], { seed: 91 }),
  laOchre: brick(OCHRE),
  laOchreBrown: brick(OCHRE, { sheet: PLUM }),
  laDarkRoof: brick(OCHRE, { sheet: SLATE }),
  laGreyRoof: brick(OCHRE, { sheet: '#8b9296' }),
  laYellow: brick(YELLOW),
  laPaleRoof: brick(YELLOW, { sheet: '#b08c80' }),
  laGreyBrick: brick(['#aa9d86', '#a39781']),
  laPink: brick(['#9f7a68']),
  laPlum: brick(['#96705a'], { sheet: PLUM }),
  laStriped: brick(['#8a5548'], { seed: 143, foot: [4.4, '#cdbb91'] }),
  laNational: brick(['#7a5143'], { seed: 100, sheet: null, tiles: 1, felt: '#a9634c' }),
  laRedFoot: brick(['#a99574'], { foot: [4.2, '#6b3f35'] }),
  laAuction: brick(['#8f5344'], { seed: 104, roof: 'gabled', pitch: 0.4 }), // its outline is cut in pipeline/blocks/andra_langgatan.py
  laAuctionLow: later('#8f5344', { plain: 1, roof: 'flat', felt: '#6a6866', noPlant: 1 }),
  laWorkshop: later('#9a5a45', { plain: 1 }),
  laBlack: { style: PLAIN, walls: ['#3d3e40'], sheet: '#5d6265', roof: 'hipped' },
  la1985: later('#8f6f55', { roof: undefined }),
  la1990: later('#bba983', { plain: 1 }),
  laNewBrick: later('#8c5444'),
  laNewWhite: later('#d9d7cf', { brick: 0, sheet: '#8d959a' }),
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const OFFICES = [
  [-1104, -838, 'laGreenSlope'], [-1072, -834, 'laCornerOffice'], [-1090, -885, 'laCopperBlock'], [-1115, -879, 'laFlatBack'], [-1090, -871, 'laHighYard'], [-1090, -855, 'laYardRoofs'],
  [-1127, -844, 'redRoof'], [-1146, -847, 'greySheet'], [-1190, -858, 'darkPanels'],
  // The comb of the 1950s: pipeline/blocks/forsta_langgatan_offices.py. Three high bars, the wings between them, the hall, and the part by the green tower.
  ...[[-939, -746], [-979, -754], [-1020, -762]].map((p) => [...p, 'copperBar']),
  ...[[-1002, -746], [-997, -770], [-962, -738], [-957, -762], [-1036, -752], [-1034, -762], [-1031, -777]].map((p) => [...p, 'copperWing']),
  [-959, -749, 'copperHall'],
];

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres where the map is wrong.
const HOUSES = [
  // Block 9, Slupen, south side of Första Långgatan: no. 12 of 1857, low to the street, and 6 to 10 of 1905, yellow brick over two floors of granite.
  [-1005, 829, 'laEmpire', 110, 1], [-969, 813, 'laGranite'], [-988, 824, 'laGranite'], [-948, 818, 'laGranite'], [-965, 833, 'laGranite'],
  // Its north side of Andra Långgatan: no. 7 of 1878 under slate-grey sheet, Lindberg's white houses of the 1860s east of it, brick to the west.
  [-968, 851, 'laSlate'], [-942, 847, 'laWhiteOrange'], [-922, 852, 'laWhite'], [-925, 837, 'laWhite'], [-986, 863, 'laCream'], [-1006, 866, 'laOchre'],
  [-1025, 871, 'laOchre'], [-1028, 855, 'laOchre'], [-1030, 842, 'laOchre'],
  // Block 8, Skutan, south side of Andra Långgatan: yellow brick, 1870s to 1890s, one house of the 1990s; behind them the auction house of 1890.
  [-1020, 897, 'laOchreBrown'], [-990, 899, 'laPaleRoof'], [-968, 894, 'laYellow'], [-950, 890, 'laYellow'], [-946.4, 931, 'laAuction'], [-940.5, 914.7, 'laAuction'], [-950.4, 924, 'laAuction'], [-928, 920, 'laAuction'], [-964.6, 920, 'laAuctionLow'], [-953.1, 909.1, 'laAuctionLow', 57], [-990, 917, 'laLight'], [-936, 888, 'la1990'], [-918, 884, 'laYellow'],
  // Block 10, Kryssaren: the deck behind the offices, 8.1 m above the sea in the base map, and the four old houses on Andra Långgatan. The map gave them the eight floors of the offices behind.
  [-1124.3, 859, 'laDeck', 59, 1], [-1195, 895, 'laDarkRoof', 168, 1], [-1173, 891, 'laWhiteDark', 143, 1], [-1159, 889, 'laCreamDark', 161, 1], [-1137, 893, 'laGreyRoof', 125, 1],
  // Block 7, Smacken, north side: a black house of one floor, no. 20 with three floors in ochre plaster, brick round the corner to Nordhemsgatan.
  [-1188, 935, 'laPaleSheet'], [-1168, 923, 'laLight'], [-1149, 920, 'laOchrePlaster'], [-1118, 916, 'laGreyBrick'], [-1086, 917, 'laBlack'], [-1072, 906, 'laOchre'],
  [-1053, 906, 'laOchreBrown'], [-1046, 924, 'laOchre'], [-1045, 943, 'laOchre'], [-1145, 935, 'laWorkshop'],
  // Its south side, Tredje Långgatan 17 to 29, 1884 to 1886: no. 17 of brick, the rest one long row of pale plaster.
  [-1067, 950, 'laGreyBrick'], [-1087, 956, 'laRow'], [-1105, 959, 'laRow'], [-1123, 963, 'laRow'], [-1140, 966, 'laRow'], [-1158, 969, 'laRow'],
  [-1181, 966, 'laRow'],
  // Block 4, Barken, west half: no. 30 of the 1910s. Both corner houses and the telegraph works are models (landmarks/barken-west.js).
  [-1146, 999, 'laLight'], [-1129, 989, 'laNational'], [-1112, 1024, 'laRedFoot'],
  // Block 3, Briggen, and block 2, Skonaren: Fjärde Långgatan 4 to 6 of 1898, brick set in cream plaster, and the corner to
  // Plantagegatan of 1985. Linnégatan 9 to 11 is a model (landmarks/linnegatan-9.js).
  [-956, 964, 'laPink'], [-943, 962, 'laPink'], [-948, 994, 'laGreyBrick'], [-982, 1042, 'laStriped'], [-983, 1074, 'la1985'],
  // Block 1, Fregatten: patterned brick of 1893 to 1905, new houses of the 1990s at both corners of Fjärde Långgatan.
  [-1129, 1082, 'laNewWhite'], [-1029, 1049, 'laNewBrick'], [-1088, 1062, 'laOchre'], [-1071, 1059, 'laDarkRoof'], [-1055, 1056, 'laDarkRoof'], [-1023, 1080, 'laPlum'],
  [-1045, 1092, 'laYellow'], [-1062, 1094, 'laYellow'], [-1082, 1091, 'laOchreBrown'], [-1096, 1103, 'laYellow'], [-1111, 1103, 'laYellow'], [-1048, 1072, 'laOchreBrown'],
  [-1066, 1076, 'laYellow'],
];

// What lies on roofs, read off the aerial photo of 2025. ALONG [east, north]: away from Andra Långgatan, for flat roofs.
const ALONG = [-0.19, 0.98];
const TOPS = {
  laGreenSlope: [{ kind: 'box', at: [-1112.5, 834.4, -1109, 833.7, -1105.5, 833.1, -1101.8, 832.4, -1098.4, 831.7], w: 1.5, d: 1.1, col: '#8fb0a2' }],
  laCopperBlock: [
    { kind: 'pane', at: [-1110.7, 890.9, -1104.9, 889.7, -1098.8, 888.5, -1092.6, 887.4, -1086.6, 886.3], w: 4.4, d: 3.4, col: '#8d8672' }, // ribbed fields towards the street
    { kind: 'pane', at: [-1080.5, 885.6, -1074.6, 884.6], w: 4.4, d: 2.2, col: '#8d8672' }, // narrower, as the roof is here
    { kind: 'pane', at: [-1108.8, 887.2, -1105.6, 886.5, -1102.3, 885.8, -1098.1, 884, -1093.6, 883.1, -1090.2, 882.6, -1086.6, 881.9, -1083.2, 881.1], w: 1.4, d: 1.6, col: '#5f7f9c' },
  ],
  laFlatBack: [{ kind: 'pane', at: [-1071, 872.4], w: 11, d: 3, col: '#56708a', way: ALONG }], // a strip of glass
  laYardRoofs: [
    { kind: 'pane', at: [-1088, 855, -1085, 862.3], w: 29, d: 2.4, col: '#7d9a8b', way: ALONG }, // two ridges of green sheet with rows of dark roof lights
    { kind: 'solar', at: [-1099.5, 857.6, -1086.5, 854.8, -1076, 852.4, -1096.5, 865, -1088, 863.2, -1078.5, 861], w: 6, d: 1.7, way: ALONG },
  ],
};

/** Sets look and height of the houses above, and what lies on some roofs. Returns how many were found. */
export const settle = (buildings) => {
  const found = settlePostwar(buildings, OFFICES) + settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^la(Deck|YardRoofs)$/);
  for (const b of buildings) if (TOPS[b.look]) Object.assign(b, { tops: TOPS[b.look], panes: '' }); // no roof windows by lot
  return found;
};
