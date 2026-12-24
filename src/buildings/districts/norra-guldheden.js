// Norra Guldheden, most of it 1944 to 1954: slabs of three floors, point houses of six to nine, and the square of the housing fair of 1945.
// Materials are written in the city museum's book on the area; colours, roofs and the sides of the balconies are read off the city's aerial
// photos of 2021 (which shows the south fronts in the sun) and 2025. See docs/reference/norra-guldheden.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#c58a6b', BROWN = '#957a70', RED = '#ab7d6b', WHITE = ['#e4e3de'];
const SOUTH = [-0.42, -0.91], WEST = [-1, 0]; // east, north

const washed = (wall, roof = ORANGE) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'gabled', trim: 1, sober: 1, wings: 1, pitch: 0.62, felt: roof, hood: [2.6, 1.7, 1.5, '#8a5647', 1], balcony: { cols: WHITE, every: 3, min: 7, to: SOUTH, both: 1 } });
const slab = (wall, roof, balcony) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'hipped', pitch: 0.5, felt: roof, ...(balcony ? { balcony } : { plain: 1 }) });

export const LOOKS = {
  // Outside the bend of Raketgatan: towers on a T-shaped plan of red brick, most of them washed over in a pale pink, under steep tiles without eaves.
  ngWashed: washed('#c3a294'),
  ngWashedRed: washed('#9c6a59'),
  // Inside it: white towers under hipped tiles, balconies along the whole south front (2021).
  ngWhite: { style: LAMELLA, walls: ['#dfddd6'], roof: 'hipped', wings: 1, pitch: 0.55, felt: ORANGE, hood: [2.8, 1.8, 1.6, '#8f5a4c', 0, '#8f5a4c'], balcony: { cols: WHITE, every: 1, from: 0, min: 14, to: SOUTH, both: 1 } },
  ngYellowTower: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'hipped', wings: 1, pitch: 0.5, felt: RED, hood: [2.2, 1.5, 1.4, '#8f5a4c', 0, '#8f5a4c'], balcony: { cols: ['#d8d4c8'], every: 3, min: 10, to: SOUTH, both: 1 } },
  // Dalheimers gata and the streets round it: three floors of yellow brick, three slabs with white balconies along the front.
  ngYellow: slab('#c5a77b', ORANGE, { cols: ['#cdc8ba'], every: 4, min: 20, to: SOUTH }),
  ngYellowWhite: slab('#c5a77b', ORANGE, { cols: WHITE, every: 2, min: 20, to: SOUTH }),
  ngPale: slab('#d9cdb4', ORANGE, { cols: ['#d9d7cf'], every: 3, min: 20, to: SOUTH }),
  // Lövskogsgatan: four towers in pale yellow brick under green copper.
  ngCopper: { style: LAMELLA, walls: ['#d5c39d'], brick: 1, roof: 'hipped', pitch: 0.5, sheet: '#86a99f', hood: [2.6, 1.8, 0.9, '#b9bdb8', 0], balcony: { cols: ['#d8d4c8'], every: 3, min: 12, to: SOUTH, both: 1 } },
  // Four towers clad in pale sheet, pairs of balconies to the south.
  ngSheet: { style: LAMELLA, walls: ['#b9beb6', '#c4c6c0'], seed: 100, roof: 'hipped', pitch: 0.45, felt: RED, balcony: { cols: ['#dcdcd6'], every: 3, min: 12, to: SOUTH, both: 1 } },
  // The slabs round Ängemarken: red brick under brown tiles, some with new orange ones since 2021.
  ngRed: slab('#8f5c4c', BROWN, { cols: ['#d5cfc4'], every: 4, min: 20, long: 1 }),
  ngRedWest: slab('#8f5c4c', BROWN, { cols: WHITE, every: 2, min: 20, to: WEST }),
  ngRedNew: slab('#8f5c4c', ORANGE, { cols: ['#d5cfc4'], every: 4, min: 20, long: 1 }),
  ngDark: slab('#6f473c', BROWN),
  ngSteps: { style: LAMELLA, walls: ['#8f5c4c'], brick: 1, roof: 'gabled', pitch: 0.45, trim: 1, felt: BROWN, balcony: { cols: ['#d5cfc4'], every: 3, min: 10, to: SOUTH } },
  ngBent: { style: LAMELLA, walls: ['#8f5c4c'], brick: 1, roof: 'hipped', pitch: 0.45, wings: 1, felt: BROWN, plain: 1 },
  // Guldhedstorget: shops with homes above in pale roughcast, the collective house, a point house of 1962 in yellow brick.
  torgRow: { style: LAMELLA, walls: ['#e0d5bd'], roof: 'hipped', pitch: 0.45, eaves: 0.7, felt: ORANGE, plain: 1, sober: 1 },
  torgHome: { style: LAMELLA, walls: ['#e4ddcb'], roof: 'hipped', pitch: 0.45, felt: ORANGE, balcony: { cols: WHITE, every: 4, min: 20, long: 1 } },
  torgPoint: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'flat', cap: '#aeb7bd', board: 0.5, deck: ['#a9b3ba'], balcony: { cols: ['#d8c98f', '#a9b79a'], every: 2, min: 7 } },
  // The nursery school Guldhedsgården, and the row houses of a later time in the east.
  ngNursery: { style: LAMELLA, walls: ['#e4ddcb'], roof: 'hipped', wings: 1, tiles: 1, pitch: 0.6, felt: ORANGE, plain: 1 },
  ngRowHouses: { style: LAMELLA, walls: ['#a8644c'], brick: 1, roof: 'gabled', pitch: 0.4, sheet: '#7e8b95', balcony: { cols: WHITE, every: 2, min: 20, to: WEST } },
  geo: { style: MODERN, walls: ['#ddd6c2'], seed: 60, roof: 'flat', cap: '#5d6469', deck: ['#565b60'] },
  ngGarage: { style: LAMELLA, walls: ['#b9ae9a'], roof: 'flat', cap: '#6c7072', board: 0.25, deck: ['#7d8081'], plain: 1 },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-211, 1732, 'ngWashed'], [-145, 1734, 'ngWashed'], [-85, 1737, 'ngWashedRed'], [-6, 1722, 'ngWashedRed'], [52, 1768, 'ngWashed'], [111, 1817, 'ngWashed'], [139, 1887, 'ngWashed'],
  [-51, 1776, 'ngWhite'], [-119, 1784, 'ngWhite'], [-197, 1781, 'ngWhite'], [0, 1775, 'ngWhite'], [56, 1824, 'ngWhite'], [-48, 1945, 'ngYellowTower'],
  [-133, 1865, 'ngYellow'], [-162, 1821, 'ngYellow'], [-78, 1909, 'ngYellow'], [3, 1884, 'ngYellow'], [77, 1920, 'ngYellow'], [78, 1881, 'ngYellow'], [23, 1854, 'ngYellow'],
  [-169, 1859, 'ngYellowWhite'], [-141, 1902, 'ngYellowWhite'], [-99, 1931, 'ngYellowWhite'], [-38, 1852, 'ngPale'], [-19, 1822, 'ngPale'],
  [-351, 1919, 'ngCopper'], [-296, 1911, 'ngCopper'], [-268, 1958, 'ngCopper'], [-317, 1971, 'ngCopper'],
  [-262, 2101, 'ngSheet'], [-291, 2056, 'ngSheet'], [-214, 2049, 'ngSheet'], [-254, 2014, 'ngSheet'],
  [-246, 1910, 'ngRed'], [-222, 1947, 'ngRed'], [-198, 1984, 'ngRedWest'], [-128, 2031, 'ngRed'], [-161, 2028, 'ngBent'],
  [-102, 2085, 'ngRed'], [-111, 2133, 'ngRed'], [-165, 2132, 'ngRed'], [-160, 2089, 'ngRed'], [-150, 2224, 'ngRed'], [-170, 2176, 'ngRed'], [-121, 2180, 'ngRed'], [-99, 2243, 'ngRed'],
  [-202, 2136, 'ngRedNew'], [-196, 2094, 'ngRedNew'], [-211, 2175, 'ngRedNew'], [-209, 2231, 'ngRedNew'], [-67, 2169, 'ngDark'],
  [-72, 2019, 'ngSteps'], [-62, 2006, 'ngSteps'], [-81, 2033, 'ngSteps'],
  [37, 1995, 'torgRow'], [11, 2037, 'torgRow'], [77, 1970, 'torgHome'], [-35, 2028, 'torgPoint'],
  [-93, 1824, 'ngNursery'], [187, 1826, 'ngRowHouses'], [191, 1872, 'ngRowHouses'], [-27, 2093, 'geo'],
  [-39, 1728, 'ngGarage'], [-161, 1784, 'ngGarage'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
