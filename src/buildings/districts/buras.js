// Burås in Krokslätt: the school, the terraces and stepped blocks behind it, the slabs from Fridkullagatan to Fredriksdalsgatan, and villas that krokslattSlope.js leaves out.
// Colours, floors and roofs after air photos of 2013 and 2025, the school and Kvarteret Rusken after the city museum's book; see docs/reference/buras.md, also for what is a guess.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#cd8672', BROWN = '#83594f', RED = '#a4615a', DARK = '#4b4d52', SLATE = '#5a5e66'; // roofs, before the game darkens them

const RENDER = { plain: undefined, balcony: { cols: ['#dedbd2'], every: 3, min: 9 } };
const villa = (wall, felt, roof = 'gabled') => ({ style: WOOD, felt, walls: [wall], roof });
const block = (wall, felt, more) => ({ style: LAMELLA, felt, walls: [wall], roof: 'gabled', tiles: 1, plain: 1, ...more });

export const LOOKS = {
  // Buråsskolan, 1925 to 1927: yellow brick laid by hand, slate, and in the middle of the bend an entrance like a tower under a gable.
  burasSchool: block('#a89a7c', SLATE, { brick: 1, hall: 4, pitch: 0.45, foot: [1.1, '#8d8a86'], bays: [[1597, -2563, 11, 1.7, 0, 1.8]] }),
  // Terraces of yellow-brown brick under black roofs, white balconies towards the slope; flat garages between them.
  burasTerrace: block('#a3956f', '#4a4d56', { brick: 1, plain: undefined, balcony: { cols: ['#e3e2dc'], every: 2, min: 5 } }),
  burasGarage: { style: LAMELLA, walls: ['#d5d4cd'], roof: 'flat', felt: '#85868a', cap: '#d5d4cd', plain: 1 },
  // Three blocks of red-brown brick on four floors, white balconies.
  burasSteps: { style: LAMELLA, walls: ['#8a6253'], brick: 1, roof: 'flat', felt: '#75665f', cap: '#5b4a43', balcony: { cols: ['#e3e2dc'], every: 2, min: 5 } },
  burasStepsLow: { style: LAMELLA, walls: ['#8a6253'], brick: 1, roof: 'flat', felt: '#6f6a68', cap: '#5b4a43', plain: 1 },
  // One long floor below Framnäsgatan.
  burasLong: block('#c9c4b8', BROWN),
  // Kvarteret Rusken by Fredriksdalsgatan, 1948: three floors of yellow brick, red tiles with slopes all round, balconies of corrugated sheet.
  burasRusken: block('#b0a07a', '#b0705c', { brick: 1, roof: 'hipped', plain: undefined, balcony: { cols: ['#d8d6cc'], every: 3, min: 9 } }),
  // Slabs of the 1940s and 50s, three floors. Their roofs are from the city's aerial photo of 2025. No photo shows the walls of these six kinds: light render is a guess.
  burasWeathered: block('#d6cdb6', '#8d7264', { roof: 'hipped', ...RENDER }),
  burasDormers: block('#d9cfb0', ORANGE, { roof: 'hipped', dormers: 1, ...RENDER }),
  burasSlabOrange: block('#d9d2bd', ORANGE, RENDER),
  burasSlabBrown: block('#d3cdc0', '#6b5750', RENDER),
  burasSlabRed: block('#ddd6c6', '#b0604c', RENDER),
  burasModern: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#d8d4c8'], roof: 'flat', felt: '#55585e', cap: '#d8d4c8' },
  // Seen on a photo: pale render on Fridkullagatan and round Kullegatan, red-brown brick on Brushanegatan.
  burasFridkulla: block('#cfcbae', BROWN, RENDER),
  burasPaleGabled: block('#e0dbca', '#b0705c', RENDER),
  burasPaleHipped: block('#e2d8b8', '#b8694f', { roof: 'hipped', ...RENDER }),
  burasRedBrick: block('#83594b', '#a05c4c', { brick: 1 }),
  // Homes around two yards at Lilla Glasmästaregatan: four and five floors of yellow-brown brick under flat brown roofs with a white edge.
  burasSheltered: { style: LAMELLA, walls: ['#a58f6c'], brick: 1, roof: 'flat', felt: '#7a675d', cap: '#dcdad4', board: 0.4, balcony: { cols: ['#d9d7d0'], every: 3, min: 7 } },
  // Örgryte's hospital for epidemics, 1902: boards on two floors under a broken roof, now with red tiles.
  burasHospital: villa('#dcd3b4', RED, 'gambrel'),
  // 2013 a brown roof, 2025 a black one.
  burasBrick: block('#80574b', DARK, { brick: 1 }),
  burasRoseBrown: block('#a5857a', BROWN),
  burasWhiteRedBig: block('#e2e1dc', RED),
  // Villas: boards or render, the photo does not tell; boards here.
  burasWhiteRed: villa('#dfe0dc', RED),
  burasWhiteOrangeGambrel: villa('#dfe0dc', ORANGE, 'gambrel'),
  burasWhiteBrownFlat: villa('#dfe0dc', '#77706c', 'flat'),
  burasWhiteBrown: villa('#dfe0dc', BROWN),
  burasWhiteBrownHipped: villa('#dfe0dc', BROWN, 'hipped'),
  burasCreamRed: villa('#dfd6b8', RED),
  burasCreamBrown: villa('#dfd6b8', BROWN),
  burasGreyDark: villa('#bcc1c1', DARK),
  burasGreyOrangeGambrel: villa('#bcc1c1', ORANGE, 'gambrel'),
  burasOchreOrange: villa('#bba377', ORANGE),
  burasRustBrown: villa('#7f3d33', BROWN),
  burasRustOrange: villa('#7f3d33', ORANGE),
  burasBrownDark: villa('#66493e', DARK),
  burasBrownDarkLow: villa('#66493e', '#7f858b', 'flat'),
};

// Middle of each house on the map (x east, z south, metres) and its look; the height in decimetres where floors counted on the photo and the measured one disagree.
const HOUSES = [
  [1099, 2560, 'burasWhiteRed'], [1172, 2569, 'burasWhiteRed'], [1318, 2599, 'burasWhiteRed'],
  [1162, 2490, 'burasWhiteRedBig'], [1098, 2491, 'burasWhiteRedBig'], [1131, 2499, 'burasWhiteRedBig'],
  [1148, 2570, 'burasCreamRed'], [1110, 2583, 'burasCreamRed'],
  [1236, 2589, 'burasGreyOrangeGambrel'],
  [1300, 2586, 'burasWhiteBrown'], [1623, 2464, 'burasWhiteBrown'],
  [1128, 2609, 'burasWhiteOrangeGambrel'],
  [1600, 2498, 'burasWhiteBrownFlat'],
  [1626, 2488, 'burasWhiteBrownHipped'],
  [1437, 2419, 'burasCreamBrown'],
  [1290, 2439, 'burasGreyDark'],
  [1282, 2531, 'burasRustBrown'],
  [1452, 2406, 'burasRustOrange'],
  [1622, 2511, 'burasOchreOrange'],
  [1587, 2483, 'burasBrownDark'],
  [1572, 2465, 'burasBrownDarkLow'],
  [1352, 2461, 'burasRoseBrown'],
  [1674, 2555, 'burasLong'],
  [1624, 2438, 'burasBrick'],
  [1835, 2797, 'burasRusken'], [1818, 2811, 'burasRusken'], [1801, 2824, 'burasRusken'], [1785, 2837, 'burasRusken'], [1768, 2850, 'burasRusken'], [1759, 2879, 'burasRusken'], [1865, 2844, 'burasRusken'], [1734, 2940, 'burasRusken'], [1787, 2940, 'burasRusken'], [1832, 2928, 'burasRusken'], [1878, 2915, 'burasRusken'],
  [1674, 2622, 'burasHospital'],
  [1310, 2659, 'burasWeathered'], [1281, 2683, 'burasWeathered'], [1400, 2668, 'burasWeathered'],
  [1329, 2729, 'burasDormers'], [1400, 2738, 'burasDormers'], [1369, 2758, 'burasDormers'],
  [1541, 2686, 'burasSlabOrange'], [1595, 2683, 'burasSlabOrange'], [1624, 2706, 'burasSlabOrange'], [1650, 2740, 'burasSlabOrange'], [1611, 2772, 'burasSlabOrange'], [1415, 2796, 'burasSlabOrange'], [1186, 2771, 'burasSlabOrange'], [1217, 2774, 'burasSlabOrange'], [1222, 2800, 'burasSlabOrange'], [1177, 2810, 'burasSlabOrange'],
  [1478, 2694, 'burasSlabBrown'], [1549, 2763, 'burasSlabBrown'], [1479, 2795, 'burasSlabBrown'],
  [1482, 2739, 'burasSlabRed'],
  [1202, 2660, 'burasFridkulla'], [1219, 2682, 'burasFridkulla'], [1237, 2704, 'burasFridkulla'], [1154, 2702, 'burasFridkulla'],
  [1244, 2647, 'burasRedBrick'],
  [1479, 2969, 'burasPaleGabled'], [1321, 2974, 'burasPaleGabled'], [1383, 3010, 'burasPaleGabled'], [1425, 3001, 'burasPaleGabled'], [1667, 3048, 'burasPaleGabled'],
  [1525, 2993, 'burasPaleHipped'], [1561, 3017, 'burasPaleHipped'], [1599, 3037, 'burasPaleHipped'], [1804, 2986, 'burasPaleHipped'],
  [1475, 2627, 'burasSheltered'], [1440, 2618, 'burasSheltered'],
  [1405, 2614, 'burasModern'],
  [1570, 2567, 'burasSchool'],
  [1559, 2437, 'burasTerrace'], [1590, 2402, 'burasTerrace', 120], [1538, 2404, 'burasTerrace'],
  [1441, 2474, 'burasSteps', 135], [1501, 2461, 'burasSteps', 135], [1469, 2444, 'burasSteps', 135],
  [1461, 2462, 'burasStepsLow'],
  [1542, 2425, 'burasGarage'], [1577, 2422, 'burasGarage'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
