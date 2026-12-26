// Gårda, docs/reference/garda.md (roofs: shape and colour off the city's aerial photo of 2025): brick from every decade. Old factories along Åvägen, brick offices of the 1980s, the last tenements on both
// sides of Fabriksgatan. Heights are in the map, measured, except the depot's. Kineum and Gårda Vesta are landmarks of their own.
// `deck` shows only where the map has no roof colour of its own (public/data/roofs.json), as on newly cut houses; `felt` replaces that colour.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = ['#7b5144', '#73493d', '#855a48']; // brick of the 1980s and 90s
const OLD = ['#a16c56', '#a6735b']; // the spinning mill's lighter red
const MILL = '#84503f'; // its house of 1910
const LONG = { kind: 'mill', wall: OLD[0], every: 2.7, w: 1.35, rows: [[1, 3.3], [5.3, 7.8], [9.7, 12]], lines: [[4.1, 4.3], [8.6, 8.8], [12.7, 12.85]] };
const YELLOW = ['#b3a27e', '#ab9a75'];
const brick = (walls, more) => ({ style: LAMELLA, plain: 1, walls, brick: 1, roof: 'flat', ...more });
const render = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'flat', ...more });
const homes = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', ...more }); // like render(), but the shared code may add balconies
const bands = (wall, more) => ({ style: MODERN, walls: [wall], brick: 1, seed: 60, roof: 'flat', ...more }); // upright windows between piers of brick
const boards = (wall, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', ...more });
const HALL = '#a2604c'; // the tram hall's brick
/** A corner on its roof for `works`, `u` metres from the river's side and `v` from the south end. */
const onHall = (u, v) => [1500 + 0.8606 * u + 0.5024 * v, -329.3 + 0.5102 * u - 0.8647 * v];
// Off the aerial photo of 2025: eight long skylights with glass to the north, nine chimneys between them, [u, v, brick?], and seven skylights along the houses' side, [v, half its length].
const HALL_ROOF = [
  ...Array.from({ length: 8 }, (_, i) => { const v = 6.4 + 11.7 * i; return { at: [onHall(4, v + 1.35), onHall(31.1, v + 1.35), onHall(31.1, v - 1.35), onHall(4, v - 1.35)].flat(), skin: ['glass', 'estrid'], walls: 0.45, rise: 0.9 }; }),
  ...[[19.4, 2.3, 1], [15.5, 9.4], [19.4, 21.2, 1], [15.3, 33.2], [19.1, 44.8, 1], [15.1, 56.6], [19, 68.3, 1], [14.9, 80.2, 1], [18.6, 91.7, 1]].map(([u, v, red]) => ({ at: [onHall(u - 0.6, v + 1.1), onHall(u + 0.6, v + 1.1), onHall(u + 0.6, v - 1.1), onHall(u - 0.6, v - 1.1)].flat(), skin: red ? 'orange' : 'concrete', walls: 1.3 })),
  ...[[9.5, 2.5], [19.2, 3], [27.4, 3.5], [47.5, 4], [60.1, 5.5], [70.8, 2], [86, 3]].map(([v, half]) => ({ at: [onHall(37, v - half), onHall(37, v + half), onHall(39.6, v + half), onHall(39.6, v - half)].flat(), skin: 'glass', walls: 0.3, rise: 0.6 })),
];
const LONG_HOUSE = brick([OLD[0]], { roof: 'gabled', pitch: 0.2, sheet: '#5f6b71', hall: 3, sober: 1, shut: 1, art: [LONG] });

export const LOOKS = {
  // A ground floor of brick or render under two floors of upright boards, and nobody has painted them for a long time: the shader's wear
  // hangs on the seed, and these are its worst.
  wornYellow: { style: LANDSHOVDING, walls: ['#c9b07c'], seed: 140, roof: 'gabled', felt: '#5a4a45' },
  wornBeige: { style: LANDSHOVDING, walls: ['#bfae8c'], seed: 210, roof: 'gabled', sheet: '#7f4b47' },
  neptun: { style: LANDSHOVDING, walls: ['#cdc1a2'], seed: 205, roof: 'hipped', tiles: 1, felt: '#b0593f' }, // 1931: beige boards, orange tiles
  gardaRed: brick(RED),
  gardaRedRoof: brick(RED, { cap: '#a3524a', deck: ['#875143'] }),
  gardaWhiteRoof: brick(RED, { deck: ['#a9afb2'] }),
  gardaMintRoof: brick(RED, { cap: '#9bbba6', deck: ['#889b89'] }),
  gardaSlateRoof: brick(RED, { deck: ['#7a868e'] }), // grey-blue sheet
  gardaBands: bands('#7b5144', { deck: ['#5b6166'] }),
  gardaSedum: bands('#7b5144', { deck: ['#5e5136'] }), // the same under stonecrop
  gardaMint: bands('#7b5144', { cap: '#9bbba6', deck: ['#889b89'] }), // Drivhuset, its roof green sheet
  canon: bands('#643a33', { seed: 130, hall: 17, cap: '#4a4644' }), // 1989, 17 floors
  gardaDark: brick(['#5a3b34'], { deck: ['#5d646a'] }), // after 2000
  gardaDarkRed: brick(['#5a3b34'], { roof: 'hipped', sheet: '#9c4a40' }), // after 2000
  gardaDeck: brick(['#935a43'], { hall: 2 }), // a car park behind brick
  tomten: brick(['#96573f'], { deck: ['#94593a'] }), // drawn flat, in the orange of its tiles
  tomtenCopper: brick(['#96573f'], { cap: '#8fbdaa', deck: ['#7f9f91'], // green copper on the corner by the river, and the clock tower; its height is worked out from its shadow in the aerial photo
    tower: { ring: [1527.4, -724.2, 1532, -724.2, 1532, -719.6, 1527.4, -719.6], h: 27.5, wall: '#96573f', gable: '#96573f', brick: 1, blind: 1, noPlant: 1, cap: '#7fae9c', steeple: 'spire' } }),
  // The spinning mill: the long house on Fabriksgatan in three parts between fire walls, its stairs in the yard, and the darker house of 1910 at the river with the tower.
  spinning: LONG_HOUSE, spinningNorth: LONG_HOUSE,
  spinningEnd: brick([OLD[0]], { felt: '#647379', hall: 3, cap: '#8f5340', noPlant: 1, shut: 1, art: [LONG] }),
  spinningStairs: brick([OLD[0]], { roof: 'hipped', pitch: 0.5, sheet: '#a4503f', hall: 4, sober: 1 }),
  spinningRiver: brick([MILL], { deck: ['#687880'], hall: 4, cap: '#6d4034', noPlant: 1, shut: 1,
    art: [{ kind: 'mill', wall: MILL, every: 3.1, w: 1.9, rows: [[0.9, 1.9], [2.9, 5.1], [7, 9.5], [10.4, 12.9]], lines: [[2.2, 2.34], [5.75, 6], [6.4, 6.52], [13.3, 13.42], [14.4, 14.6]], attic: 13.6, panels: [9.75, 10.15] }],
    tower: { ring: [1517.64, -566.6, 1510.4, -568.57, 1512.36, -575.8, 1519.6, -573.83], h: 15.7, wall: MILL, gable: MILL, brick: 1, blind: 1, noPlant: 1, cap: '#a83f36', steeple: 'stepped' } }),
  spinningPorch: brick([MILL], { deck: ['#5b6063'], hall: 2, cap: '#6d4034' }),
  spinningRed: brick(OLD, { roof: 'gabled', sheet: '#8b3f3c', hall: 3 }),
  spinningLow: brick(OLD, { roof: 'gabled', sheet: '#8b3f3c', hall: 1 }),
  spinningGrey: brick(OLD, { roof: 'hipped', sheet: '#66686a', hall: 1 }),
  spinningTwo: brick(OLD, { roof: 'gabled', ridge: [0.23, -0.97], pitch: 0.45, sheet: '#8b3f3c', hall: 2, sober: 1 }),
  belts: brick(['#8f4f3f'], { roof: 'gabled', sheet: '#8b3f3c', hall: 3, // Remfabriken; its end towards the garden is white, without a window
    art: [{ kind: 'rows', near: [1466, -477.5], wall: '#dcdbd4', rows: [] }], frontons: [{ at: [1466, -477.5], bays: 3, deep: 6, wall: '#dcdbd4', edge: '#dcdbd4', sheet: '#8b3f3c', gable: [[1, 0], [0, 1.8]] }] }),
  beltsTwo: brick(['#8f4f3f'], { deck: ['#5d6266'], hall: 2 }), // Remfabriken
  beltsLow: brick(['#8f4f3f'], { deck: ['#a9acab'], hall: 1 }), // Remfabriken
  nails: boards('#dedbd0', { tiles: 1, felt: '#c06a45' }), // Hästskosömfabriken: white boards
  nailsGrey: boards('#dedbd0', { sheet: '#5d6266' }), // Hästskosömfabriken: white boards
  gardaFalu: boards('#7c3026', { sheet: '#54565a' }), // the belt works' store
  gardaLodge: boards('#5e3029', { sheet: '#9a463f' }), // the spinning mill's gatekeeper
  knitting: brick(YELLOW, { deck: ['#5d656b'] }), // Gårda Fabriker, 1910 and 1937
  knittingMint: brick(YELLOW, { cap: '#9bbba6', deck: ['#869b88'] }), // Gårda Fabriker, 1910 and 1937
  waterWorks: brick(['#a1926e'], { deck: ['#8b949a'] }), // Apotekarnes, 1936
  waterTwo: brick(['#a1926e'], { deck: ['#8fa99b'], hall: 2 }), // Apotekarnes, 1936
  waterOld: brick(['#a5977a'], { roof: 'gabled', tiles: 1, hall: 1, felt: '#c06a45' }), // steep roofs of orange tiles
  carton: render('#8d8676', { roof: 'hipped', tiles: 1, hall: 3 }), // Skarstedts: worn grey-brown render
  cartonLow: render('#8d8676', { hall: 1 }), // Skarstedts: worn grey-brown render
  gardaSchool: brick(['#b08a64'], { roof: 'hipped', sheet: '#93423a', hall: 3 }), // 1901: yellow brick with red, a red roof
  gardaGym: { style: LANDSHOVDING, walls: ['#bfc4c8'], seed: 70, roof: 'hipped', sheet: '#6d3a36' }, // 1922: pale panels over brick
  gardaHomes: homes('#dcdbd6', { deck: ['#4d5358'] }), // Vädursgatan: white render, dark roofs that hardly slope
  gardaWhite: homes('#d9d8d2', { deck: ['#7c7f7c'] }), // homes after 2000, white render
  gardaWhiteShade: homes('#d9d8d2', { felt: '#909898' }), // the same; its roof lies in shade in the aerial photo
  gardaWhitePale: homes('#d9d8d2', { deck: ['#a6abab'] }), // homes after 2000, white render
  gardaCrimson: homes('#96473b', { foot: [3.4, '#8a8c8c'] }), // red render over a grey ground floor
  riverOffice: render('#d3d0c6', { roof: 'hipped', sheet: '#a2aaad' }), // pale sheet, sloping on all sides
  riverOfficeBlue: render('#d3d0c6', { roof: 'hipped', sheet: '#94a1ab' }), // pale sheet, sloping on all sides
  ullevigatan: { style: MODERN, walls: ['#d3d4ce'], seed: 60, roof: 'flat', deck: ['#565c60'] }, // white bands
  // Gårdahallen, the tram hall of 1930: gates at both ends, narrow windows along the sides. The eastern side is guessed to be like the one at the river.
  tramHall: brick([HALL], { hall: 1, deck: ['#667079'], cap: '#4d4f50', noPlant: 1, shut: 1, works: HALL_ROOF,
    art: [{ kind: 'tramGates', to: [-0.5, -0.86], wall: HALL }, { kind: 'tramGates', to: [0.5, 0.86], wall: HALL, end: 1 }, { kind: 'tramSide', to: [-0.86, 0.5], wall: HALL, every: 4.3 }, { kind: 'tramSide', to: [0.86, -0.5], wall: HALL, every: 4.3 }] }),
  gardaDepot: bands('#6f5a50'),
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [1654, 854, 'wornYellow'], [1637, 771, 'wornBeige'], // east of Fabriksgatan; seen from Underåsgatan the yellow one is on the right
  [1571, 864, 'neptun'], // south of Gudmundsgatan
  [1576, 788, 'waterWorks'], [1521, 810, 'waterTwo'], [1529, 762, 'waterOld'], [1568, 756, 'waterOld'], // Apotekarnes
  [1592, 705, 'tomten'], [1586, 679, 'tomten'], [1584, 662, 'tomten'], [1577, 651, 'tomten'], [1553, 656, 'tomten'], [1538, 657, 'tomten'],
  [1524, 660, 'tomten'], [1586, 724, 'tomten'], [1553, 730, 'tomten'], [1526, 728, 'tomtenCopper'], [1546, 719, 'tomten'],
  [1615, 669, 'carton'], [1626, 680, 'cartonLow'], [1617, 594, 'gardaDeck'], [1636, 528, 'gardaSchool'], [1591, 536, 'gardaGym'], // Fabriksgatan, east side
  [1556, 539, 'spinningNorth'], [1565, 582, 'spinning'], [1573, 618, 'spinningEnd'], [1557, 605, 'spinningStairs'], [1559, 624, 'spinningEnd'], [1529, 628, 'spinningRed'], [1545, 567, 'spinningTwo'], [1538, 555, 'spinningLow'], [1502, 566, 'spinningRiver'], [1491, 548, 'spinningPorch'], [1510, 597, 'spinningGrey'], [1486, 529, 'gardaLodge'],
  [1461, 443, 'beltsTwo'], [1474, 466, 'belts'], [1486, 438, 'beltsLow'], [1484, 487, 'gardaFalu'],
  [1454, 422, 'nailsGrey'], [1481, 419, 'nails'], [1505, 416, 'nails'],
  [1482, 376, 'gardaHomes'], [1474, 395, 'gardaHomes'], // homes on Vädursgatan
  [1528, 451, 'gardaSlateRoof'], [1596, 434, 'gardaSlateRoof'], [1475, 325, 'gardaRedRoof'], [1465, 268, 'gardaRed'], [1459, 217, 'gardaRed'], [1555, 214, 'gardaRed'],
  [1559, 265, 'gardaWhiteRoof'], [1563, 310, 'gardaWhiteRoof'], [1620, 208, 'gardaMintRoof'], [1582, 358, 'gardaMint'], [1609, 310, 'gardaSedum'],
  [1551, 143, 'canon'], [1538, 148, 'gardaRed'], [1616, 134, 'gardaRed'], // Canonhuset
  [1464, 150, 'knitting'], [1430, 157, 'knittingMint'],
  [1462, -195, 'riverOffice'], [1449, -164, 'riverOffice'], [1433, -140, 'riverOffice'], [1413, -87, 'riverOfficeBlue'], [1491, -251, 'riverOffice'], // Johan Willins gata
  [1489, -83, 'ullevigatan'], [1478, -94, 'ullevigatan'], [1467, -99, 'ullevigatan'],
  [1656, -98, 'gardaDepot', 62, 1], [1542, -360, 'tramHall'], // the map has the depot's lowest eaves, 2.5 m
  [1563, -287, 'gardaWhite'], [1567, -316, 'gardaWhite'], [1582, -341, 'gardaWhite'], [1596, -365, 'gardaWhite'], [1588, -276, 'gardaWhiteShade'], [1602, -277, 'gardaWhite'], [1611, -297, 'gardaWhite'], [1615, -305, 'gardaWhite'],
  [1622, -316, 'gardaWhite'], [1626, -326, 'gardaWhite'], [1634, -337, 'gardaWhite'], [1640, -350, 'gardaWhite'], [1627, -378, 'gardaWhite'], // by the river, after 2000
  [1582, -437, 'gardaWhitePale'], [1598, -463, 'gardaWhite'], [1647, -445, 'gardaCrimson'],
  [1639, -540, 'gardaBands'], [1745, -461, 'gardaDarkRed'], [1727, -426, 'gardaDark'], [1753, -424, 'gardaDark'], // Vestagatan
];

/** The red sheet over the fire walls at both ends of the northern part of the spinning mill's long house, a strip on each slope. */
const FIRE_WALLS = { kind: 'pane', col: '#9a4b3b', w: 0.6, d: 9.6, at: [1546.7, 520.5, 1556.6, 518.8, 1554.8, 559, 1564.6, 557.4] };

/** Sets look and height of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS), long = buildings.find((b) => b.look === 'spinningNorth');
  if (long) long.tops = [FIRE_WALLS];
  return n;
}
