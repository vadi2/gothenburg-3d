// Gårda, docs/reference/garda.md: brick from every decade. Old factories along Åvägen, brick offices of the 1980s, the last tenements on both
// sides of Fabriksgatan. Heights are in the map, measured. Kineum, Citygate, Gröna skrapan and Gårda Vesta are landmarks of their own.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { settleHouses } from './settle.js';

const RED = ['#7b5144', '#73493d', '#855a48']; // brick of the 1980s and 90s
const OLD = ['#a16c56', '#a6735b']; // the spinning mill's lighter red
const YELLOW = ['#b3a27e', '#ab9a75'];
const brick = (walls, more) => ({ style: LAMELLA, plain: 1, walls, brick: 1, roof: 'flat', ...more });
const render = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'flat', ...more });

export const LOOKS = {
  // A ground floor of brick or render under two floors of upright boards, and nobody has painted them for a long time: the shader's wear
  // hangs on the seed, and these are its worst.
  wornYellow: { style: LANDSHOVDING, walls: ['#c9b07c'], seed: 140, roof: 'gabled' },
  wornBeige: { style: LANDSHOVDING, walls: ['#bfae8c'], seed: 210, roof: 'gabled' },
  neptun: { style: LANDSHOVDING, walls: ['#cdc1a2'], seed: 205, roof: 'hipped', tiles: 1, felt: '#b0593f' }, // 1931: beige boards, red tiles
  gardaRed: brick(RED), gardaRedRoof: brick(RED, { cap: '#a3524a' }),
  gardaBands: { style: MODERN, walls: ['#7b5144'], brick: 1, seed: 60, roof: 'flat' }, // rows of windows from end to end
  gardaMint: { style: MODERN, walls: ['#7b5144'], brick: 1, seed: 60, roof: 'flat', cap: '#9bbba6' }, // Drivhuset, its roof green sheet
  canon: { style: MODERN, walls: ['#643a33'], brick: 1, seed: 130, roof: 'flat', cap: '#4a4644' }, // 1989, 17 floors
  gardaDark: brick(['#5a3b34']), // after 2000
  gardaDeck: brick(['#935a43'], { hall: 2 }), // a car park behind brick
  tomten: brick(['#96573f']),
  spinning: brick(OLD, { roof: 'gabled', sheet: '#55585a', hall: 3 }), spinningRed: brick(OLD, { roof: 'gabled', sheet: '#8b3f3c', hall: 3 }),
  spinningLow: brick(OLD, { roof: 'gabled', sheet: '#8b3f3c', hall: 1 }), spinningTwo: brick(OLD, { hall: 2 }),
  belts: brick(['#8f4f3f'], { roof: 'gabled', sheet: '#8b3f3c', hall: 3 }), beltsTwo: brick(['#8f4f3f'], { hall: 2 }), beltsLow: brick(['#8f4f3f'], { hall: 1 }), // Remfabriken
  nails: { style: WOOD, walls: ['#dedbd0'], roof: 'gabled', tiles: 1, felt: '#c06a45' }, // Hästskosömfabriken: white boards
  gardaFalu: { style: WOOD, walls: ['#7c3026'], roof: 'gabled', sheet: '#54565a' }, // the belt works' store
  gardaLodge: { style: WOOD, walls: ['#5e3029'], roof: 'gabled', sheet: '#4e5053' }, // the spinning mill's gatekeeper
  knitting: brick(YELLOW), // Gårda Fabriker, 1910 and 1937
  waterWorks: brick(['#a1926e']), waterTwo: brick(['#a1926e'], { hall: 2 }), // Apotekarnes, 1936
  waterOld: brick(['#a5977a'], { roof: 'gabled', tiles: 1, hall: 1, felt: '#c06a45' }), // steep roofs of orange tiles
  carton: render('#8d8676', { roof: 'hipped', tiles: 1, hall: 3 }), cartonLow: render('#8d8676', { hall: 1 }), // Skarstedts: worn grey-brown render
  gardaSchool: brick(['#b08a64'], { roof: 'hipped', sheet: '#93423a', hall: 3 }), // 1901: yellow brick with red, a red roof
  gardaGym: { style: LANDSHOVDING, walls: ['#bfc4c8'], seed: 70, roof: 'hipped', sheet: '#6d3a36' }, // 1922: pale panels over brick
  gardaHomes: { style: LAMELLA, walls: ['#dcdbd6'], roof: 'gabled', sheet: '#34363a' }, // Vädursgatan: white render, black roofs
  gardaWhite: { style: LAMELLA, walls: ['#d9d8d2'], roof: 'flat' }, // homes after 2000, white render
  gardaCrimson: { style: LAMELLA, walls: ['#96473b'], roof: 'flat', foot: [3.4, '#8a8c8c'] }, // red render over a grey ground floor
  riverOffice: render('#d3d0c6'),
  ullevigatan: { style: MODERN, walls: ['#d3d4ce'], seed: 60, roof: 'flat' }, // white bands
  tramHall: brick(['#93503d'], { roof: 'gabled', hall: 1 }), // Gårdahallen, 1930
  gardaDepot: { style: MODERN, walls: ['#6f5a50'], brick: 1, seed: 60, roof: 'flat' },
};

// A point inside each house (metres east and north) and its look: east of Fabriksgatan, seen from Underåsgatan the yellow one is on the right.
const WORN = [[1645, -850, 'wornYellow'], [1628, -775, 'wornBeige']];

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [1571, 864, 'neptun'], // south of Gudmundsgatan
  [1576, 788, 'waterWorks'], [1521, 810, 'waterTwo'], [1529, 762, 'waterOld'], [1568, 756, 'waterOld'], // Apotekarnes
  [1592, 705, 'tomten'], [1586, 679, 'tomten'], [1584, 662, 'tomten'], [1577, 651, 'tomten'], [1553, 656, 'tomten'], [1538, 657, 'tomten'],
  [1524, 660, 'tomten'], [1586, 724, 'tomten'], [1553, 730, 'tomten'], [1526, 728, 'tomten'], [1546, 719, 'tomten'],
  [1615, 669, 'carton'], [1626, 680, 'cartonLow'], [1617, 594, 'gardaDeck'], [1636, 528, 'gardaSchool'], [1591, 536, 'gardaGym'], // Fabriksgatan, east side
  [1563, 576, 'spinning'], [1529, 628, 'spinningRed'], [1545, 567, 'spinningTwo'], [1538, 555, 'spinningLow'], [1501, 564, 'spinning'], [1510, 597, 'spinningLow'], [1486, 529, 'gardaLodge'],
  [1461, 443, 'beltsTwo'], [1474, 466, 'belts'], [1486, 438, 'beltsLow'], [1484, 487, 'gardaFalu'],
  [1454, 422, 'nails'], [1481, 419, 'nails'], [1505, 416, 'nails'],
  [1482, 376, 'gardaHomes'], [1474, 395, 'gardaHomes'], // homes on Vädursgatan
  [1528, 451, 'gardaRed'], [1596, 434, 'gardaRed'], [1475, 325, 'gardaRedRoof'], [1465, 268, 'gardaRed'], [1459, 217, 'gardaRed'], [1555, 214, 'gardaRed'],
  [1559, 265, 'gardaRed'], [1563, 310, 'gardaRed'], [1620, 208, 'gardaRed'], [1582, 358, 'gardaMint'], [1609, 310, 'gardaBands'],
  [1551, 143, 'canon'], [1538, 148, 'gardaRed'], [1616, 134, 'gardaRed'], // Canonhuset
  [1464, 150, 'knitting'], [1430, 157, 'knitting'],
  [1462, -195, 'riverOffice'], [1449, -164, 'riverOffice'], [1433, -140, 'riverOffice'], [1413, -87, 'riverOffice'], [1491, -251, 'riverOffice'], // Johan Willins gata
  [1489, -83, 'ullevigatan'], [1478, -94, 'ullevigatan'], [1467, -99, 'ullevigatan'],
  [1656, -98, 'gardaDepot', 62, 1], [1542, -360, 'tramHall'], // the map has the depot's lowest eaves, 2.5 m
  [1563, -287, 'gardaWhite'], [1567, -316, 'gardaWhite'], [1582, -341, 'gardaWhite'], [1596, -365, 'gardaWhite'], // by the river, after 2000
  [1582, -437, 'gardaWhite'], [1598, -463, 'gardaWhite'], [1647, -445, 'gardaCrimson'],
  [1639, -540, 'gardaBands'], [1745, -461, 'gardaDark'], [1727, -426, 'gardaDark'], [1753, -424, 'gardaDark'], // Vestagatan
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, WORN) + settleHouses(buildings, HOUSES, LOOKS);
