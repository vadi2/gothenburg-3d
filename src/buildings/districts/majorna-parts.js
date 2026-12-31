// Houses in Majorna, Masthugget and Sandarna that the map draws as one outline with their neighbours; pipeline/split_blocks.py cuts them apart.
// Storeys, materials and years from the city museum's conservation programme (areas 13, 20 to 23, 25) and the study of Gråberget of 2011; heights
// and the colours of roofs from the city's base map and its aerial photo of 2025, which also shows some of the walls that face south.
// Not known, and a plain guess: the walls of Andra Långgatan 32 to 34, Bangatan 8, Karl Johansgatan 15 with the block behind it, the halls beside
// the brewery, Koopmansgatan and Allmänna Vägen, and the colour of the boards on the landshövdingehus.
import { LAMELLA, LANDSHOVDING, MODERN, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const FELT = '#6a6d6e', PALE = ['#d8d4c8'], YELLOW = ['#b8975a'], SLATE = '#77736d';
const flat = (walls, more) => ({ style: LAMELLA, plain: 1, walls, roof: 'flat', cap: '#55585a', felt: FELT, ...more });
const hall = (cap, felt) => ({ style: MODERN, seed: 60, walls: PALE, roof: 'flat', cap, felt });
const OCHRE = { cols: ['#c4a24e'], every: 3, min: 9 };
export const LOOKS = {
  // Kungssten: the shops under the car park (its deck: parking-west.js) have a terracotta roof along two sides and a box on the corner. Their walls are a guess.
  kungsstenRoof: { style: LAMELLA, plain: 1, blind: 1, walls: ['#cfc3ae'], gable: '#cfc3ae', roof: 'hipped', tiles: 1, felt: '#bd9684', pitch: 1.2, cap: '#b48f7f', stack: 0, lights: 0, noPlant: 1, shop: { to: [[-0.75, 0.66]], h: 2.2, canopy: '#8a5a48', portal: null } },
  kungsstenCorner: { style: LAMELLA, plain: 1, walls: ['#cfc3ae'], gable: '#cfc3ae', roof: 'flat', deck: ['#ad8a7b'], cap: '#b48f7f', noPlant: 1 },
  // Karl Johansskolan. Gunnar Asplund's house of 1922 to 1925: yellow brick, four floors, a low slate roof that hangs far out; the school of 1875: red brick.
  asplund: { style: LAMELLA, plain: 1, hall: 4, walls: ['#b39a68'], brick: 1, roof: 'gabled', pitch: 0.3, span: 22, eaves: 1.1, felt: SLATE, cap: '#5d5a55' },
  asplundWing: { style: LAMELLA, plain: 1, walls: ['#b39a68'], brick: 1, roof: 'gabled', sheet: '#9db0a6', cap: '#9db0a6' },
  school1875: { style: LAMELLA, plain: 1, hall: 2, walls: ['#80493b'], brick: 1, roof: 'hipped', felt: '#b9704a', tiles: 1 },
  // Sannaskolan, 1939 to 1941: three smooth white boxes of three and four floors, windows in long rows, roofs all but flat.
  sanna: flat(['#e3dfd3'], { tight: 1, cap: '#a9b8ad' }),
  sannaHall: flat(['#e3dfd3'], { hall: 2, cap: '#a9b8ad' }),
  // Low yard houses behind the brewery Kronan, which is features/landmarks/kronan.js.
  kronanYard: flat(['#8a5142'], { brick: 1 }),
  // Karl Johansgatan 29, the clothing factory Lyon of the 1930s, now offices: pale yellow, one even row of windows on each floor (their frames are dark, which no look gives yet), a low hipped roof of pale green sheet. The wall is read off the edge of a photo of number 27, the roof off the aerial.
  karlJohan29: { style: LAMELLA, tight: 1, plain: 1, stack: 0, hall: 4, walls: ['#ddcf9f'], roof: 'hipped', pitch: 0.3, sheet: '#b3cbb9', cap: '#b3cbb9' },
  hallGreen: hall('#8fa79b', '#a3b8ac'), hallMoss: hall('#5f6a5e', '#59655a'), hallPale: hall('#8a8f91', '#a8adb0'),
  // Karl Johansgatan 13 and 17, 1881 and 1882, and between and behind them what was built after 1985.
  oktantenSheet: { style: LANDSHOVDING, walls: ['#d6d5cc'], seed: 205, roof: 'gabled', sheet: '#5f6467' },
  // Number 13 on the corner of Kommendörsgatan: boards down to the ground, a wooden balcony on each upper floor of the cut corner, which alone faces
  // `to` squarely enough (docs/reference/klippan-karl-johansgatan-hotel.md).
  karlJohan13: { style: WOOD, walls: ['#a98c75'], foot: [3.4, '#94806f'], roof: 'gabled', tiles: 1, felt: '#c07b5f', cap: '#a3604f', balcony: { cols: ['#8f7460'], every: 2, from: 0, min: 2.5, to: [0.75, -0.1], overDoors: 1 } },
  oktantenNew: { style: LAMELLA, walls: PALE, roof: 'gabled', sheet: '#6b7073', cap: '#6b7073' },
  oktantenFlat: flat(PALE),
  // Bangatan: 10 of 1900, plaster with a little red brick; 16 of 1906, brick, a house on the street and one in the yard; 12 and 14 have
  // landshövdingehus of 1887 and 1892 in their yards; 6 of 1889 with a yard house of 1877, plastered since; 8 and Åsgatan 2 to 4 are of 1996.
  bangatan10: { style: STONE, walls: ['#d9cfb8'], roof: 'gabled', felt: '#a34638', cap: '#a34638' },
  bangatanYard: { style: LANDSHOVDING, walls: ['#d6d5cc'], roof: 'gabled', sheet: '#3f4447' },
  bangatan16: { style: STONE, walls: ['#83503f'], brick: 1, roof: 'gabled', sheet: '#a34638', cap: '#a34638' },
  bangatan18: { style: WOOD, walls: ['#d5cdb9'], roof: 'gabled', tiles: 1, felt: '#c58672' },
  bangatan6: { style: LAMELLA, plain: 1, walls: ['#d9d2c0'], roof: 'gabled', pitch: 0.42, sheet: '#a85a4e' },
  // The house behind it: cream plaster, one low slope of red sheet that falls towards the street, and a bare end wall with a painting (src/landmarks/wall-paintings.js).
  bangatanPainted: { style: LAMELLA, plain: 1, walls: ['#d9d4c0'], gable: '#d9d4c0', across: { to: [-0.18, 0.98] }, shut: 1, street: 1, sober: 1, roof: 'skillion', pitch: 0.36, falls: [-1895, -990], sheet: '#8a2f33', soffit: '#8a2f33', eaves: 0.12 },
  bangatan8: { style: STONE, walls: ['#d6cdb6'], roof: 'gabled', sheet: '#b4c0c6', cap: '#b4c0c6' },
  asgatan: { style: LAMELLA, walls: ['#dcc684'], roof: 'gabled', tiles: 1, felt: '#a8705a' },
  // Mariaplan: a slab under tiles, a row of shops in front of it.
  mariaplanSlab: { style: LAMELLA, walls: ['#c9a77c'], roof: 'gabled', tiles: 1, felt: '#a9735f' },
  mariaplanShops: flat(['#c9a77c'], { style: MODERN, seed: 60, felt: '#9fb6a6', cap: '#9fb6a6' }),
  graHomeLow: { style: LAMELLA, plain: 1, walls: ['#dedbd1'], roof: 'gabled', pitch: 0.35, sheet: '#a3bfae', cap: '#a3bfae' },
  graOldSlab: { style: WOOD, seed: 6, walls: ['#c8974c'], roof: 'gabled', tiles: 1, felt: '#b9775a' },
  koopmans: { style: LAMELLA, plain: 1, walls: PALE, roof: 'gabled', tiles: 1, felt: '#bd7857' },
  koopmansHall: flat(PALE, { felt: '#a5bdb0', cap: '#a5bdb0' }),
  // Yellow brick with yellow balconies, on the hill under Masthuggskyrkan.
  fjallgatan2: { style: LAMELLA, walls: YELLOW, brick: 1, balcony: OCHRE, roof: 'gabled', pitch: 0.4, sheet: '#5b6367', cap: '#5b6367' },
  jungmansgatan: { style: LAMELLA, walls: YELLOW, brick: 1, balcony: OCHRE, roof: 'gabled', pitch: 0.4, sheet: '#7d706e', cap: '#7d706e' },
  andraLang: { style: LAMELLA, walls: ['#b7a48e'], roof: 'gabled', tiles: 1, felt: '#b9664a' }, // 1978
  andraLangShop: flat(PALE, { style: MODERN, homes: 0, seed: 60, felt: '#8d857d' }),
  allmanna2: { style: LAMELLA, plain: 1, walls: PALE, roof: 'gabled', tiles: 1, felt: '#b9808a' },
  // Mariagatan's corner: rough red-brown brick, white boards. From the aerial photo: four small dormers to a side, two bays, long balconies between them.
  mariagatan: { style: LANDSHOVDING, walls: ['#e6e2d6'], seed: 120, roof: 'hipped', tiles: 1, felt: '#c08a70', dormers: 4, bays: [[-2988, -2529.2, 3.2, 0.5, 1, 0.1], [-3005.5, -2549, 3.2, 0.5, 1, 0.1]],
    balcony: { cols: ['#e9e7e0'], to: [0.75, -0.66], both: 1, from: 4, every: 5, min: 40, wide: 1 } },
  // Kulturhuset Oceanen: rough stained plaster, green sheet, no shops (see BARE in features/shops.js).
  oceanen: { style: LAMELLA, plain: 1, walls: ['#b2b1a0'], roof: 'hipped', sheet: '#749c90', cap: '#7faea2' },
  // The flats on the street down to the river at Klippan: red-brown brick, portals of concrete and bays of zinc to the street (./klippan-front-art.js), under a steep saddle of blue-grey sheet.
  // Its ridge is about 22 m above the sea by its lean and shadow on the aerial photos; a box over each portal, eight towards the yard. Left out: the terrace cut into the roof beside each of the three.
  klippanFlats: {
    style: LAMELLA, fresh: 1, walls: ['#6b473b'], brick: 1, roof: 'gabled', pitch: 1, steep: 1, eaves: 0.2, sheet: '#6c7f8d', soffit: '#4b5557', cap: '#4b5557', lights: 0,
    balcony: [{ cols: ['#2f3335'], every: 2, min: 30, to: [-0.8, -0.6] }, { cols: ['#2f3335'], every: 1, from: 0, min: 30, both: 1, to: [0.8, 0.6], overDoors: 1, at: [0.174, 0.501, 0.828] }], art: [{ kind: 'klippanFront', to: [0.815, 0.58], min: 45 }, { kind: 'klippanGable', max: 16, min: 10 }],
    boxes: [{ col: '#5f7078', lid: '#8b9093', sill: 0.5, at: [0.13, 0.466, 0.815], wide: 3, to: [0.815, 0.58] }, { col: '#6c7f8d', sill: 2.2, at: [0.07, 0.2, 0.31, 0.4, 0.52, 0.64, 0.73, 0.86], wide: 2, to: [-0.815, -0.58] }],
  },
  allmannaTiles: { style: LAMELLA, plain: 1, walls: PALE, roof: 'gabled', tiles: 1, felt: '#a8674c' },
};

const THREE = 103; // dm, landshövdingehus
// Middle of each house on the map (x east, z south, metres), its look, its height where it is known better than by measure.
const HOUSES = [
  [-3233.4, 1876.4, 'kungsstenRoof'], [-3241, 1906.2, 'kungsstenCorner'],
  [-2217, 1381, 'asplund'], [-2201, 1337, 'asplundWing'], [-2165, 1346, 'school1875'],
  [-3151, 2477, 'sannaHall'], [-3154, 2504, 'sanna'], [-3163, 2466, 'sanna'], [-3094, 2442, 'sanna'], [-3131, 2446, 'sanna'],
  [-2426, 1136, 'kronanYard'], [-2373, 1111, 'kronanYard'], [-2500, 1176.2, 'hallGreen'], [-2476, 1164, 'hallMoss'], [-2464.5, 1157.5, 'hallPale'], [-2439.2, 1143.2, 'hallPale'], [-2491.7, 1172.2, 'karlJohan29'],
  [-2266, 1059, 'oktantenSheet', THREE, 1], [-2227, 1038, 'karlJohan13', THREE, 1], [-2244, 1053, 'oktantenNew'], [-2268, 1033, 'oktantenNew'], [-2242, 1031, 'oktantenFlat'],
  [-1867, 1065, 'bangatan10'], [-1850, 1097, 'bangatanYard', THREE, 1], [-1861, 1130, 'bangatan16'], [-1839, 1125, 'bangatan16'], [-1848, 1146, 'bangatan18', 72, 1],
  [-1889, 999, 'bangatan6'], [-1873.5, 995.9, 'bangatanPainted'], [-1877.5, 1002.8, 'bangatan6'], [-1884, 1026, 'bangatan8'], [-1861, 1012, 'asgatan'],
  [-2676, 2195, 'mariaplanSlab'], [-2677, 2204, 'mariaplanShops'],
  [-2609, 1958, 'graHomeLow'], [-2871, 1878, 'graOldSlab'],
  [-2120, 1376, 'koopmans'], [-2134, 1382, 'koopmansHall'],
  [-1306, 1246, 'fjallgatan2'], [-1254, 1295, 'jungmansgatan'],
  [-1328, 972, 'andraLang'], [-1320, 994, 'andraLangShop'],
  [-2019, 1010, 'allmanna2'], [-2002, 1002, 'allmannaTiles'], [-1988, 988, 'allmannaTiles'], [-1972.3, 978.8, 'oceanen'], [-3001.1, 2534.5, 'mariagatan', THREE, 1], [-3669.2, 2027.3, 'klippanFlats'],
];

/** Karl Johansgatan 13: a door under the balconies of the cut corner, as on the photo, instead of one beside it; the others, one towards the tram and two to the yard, where the game had put them. */
const CORNER_DOORS = [-2215.6, 1044.4, -2232.4, 1055.2, -2229.5, 1039.2, -2234.8, 1044];

/** One behind each portal of the flats at Klippan, see ./klippan-front-art.js. */
const PORTAL_DOORS = [-3654, 2037.3, -3663.8, 2023.5, -3673.6, 2009.7];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'karlJohan13') b.doors = CORNER_DOORS; else if (b.look === 'klippanFlats') b.doors = PORTAL_DOORS;
  return found;
}
