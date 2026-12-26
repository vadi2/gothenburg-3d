// Norra Guldheden, most of it 1944 to 1954: slabs of three floors, point houses of six to nine, and the square of the housing fair of 1945.
// Materials are written in the city museum's book on the area; colours, roofs and the sides of the balconies are read off the city's aerial
// photos of 2021 (which shows the south fronts in the sun) and 2025. See docs/reference/norra-guldheden.md.
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';
import { groundAll } from './ground-doors.js';
import { towerTops } from './norra-guldheden-roofs.js';
import { seenBalconies } from './seen-balconies.js';

const ORANGE = '#d9a07c', BROWN = '#a58a80', RED = '#c5937e', WHITE = ['#e4e3de'];
const EAST = [1, 0], ACROSS = { every: 10, rows: [3, -3], to: [-0.49, -0.87], from: 7, col: '#c9c1b4' }, TOP = { every: 7.6, rows: [1.2], to: EAST, from: 6 }, SHEET = { every: 9, rows: [1.4], to: EAST, from: 6, col: '#b5b1a8' };
const LONG = { cols: ['#d5cfc4'] };
const NORTH = [0.1, 1], SOUTH = [-0.49, -0.87], WEST = [-1, 0], TOWER_WEST = [-0.87, 0.49], TOWER_EAST = [0.87, -0.49]; // east, north

// No balconies of the usual rows (`from` beyond every bay), only entrances on the other sides: `art` draws those of the south fronts where the photo of 2021 shows them.
const OWN = { cols: WHITE, from: 99, every: 1, min: 7, to: SOUTH };
const SUNK = { kind: 'front', to: SOUTH, brick: 1, out: 0.45, rail: '#e4e3de', side: '#cfc9be' }, OPEN = { ...SUNK, brick: 0, side: null, out: 0.9 }, HUNG = { ...OPEN, out: 1.1, only: 1 };
// The T-shaped ones: a stack at both corners of the stem with windows between them, and on each arm one next to the stem, the outer half closed.
const STEM = [{ ...SUNK, min: 11, max: 14, corners: 2, stacks: [[0.03, 0.28], [0.72, 0.97]], panes: [[0.3, 0.46], [0.56, 0.72]] }, { ...SUNK, min: 7, max: 12, corners: 1, inner: 1, stacks: [[0.03, 0.46]] },
  { kind: 'glassbow', to: [0.48, 0.88], min: 3, max: 3.8, hex: '#d5cfc6', lid: '#dedcd7', w: 5.2, out: 1.4, back: 0.95 }]; // the two bays to the north (2023)
// The two broad white towers have a stack of balconies and a row of windows on both halves of the north front as well, the outer third closed (2023).
const north = (east, from) => ({ ...OPEN, to: [0.48, 0.88], out: 0.45, near: from, ...(east ? { stacks: [[0.43, 0.62]], panes: [[0.76, 0.91]] } : { stacks: [[0.38, 0.57]], panes: [[0.09, 0.24]] }) });
const washed = (wall, lift) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'gabled', trim: 1, sober: 2, wings: 1, pitch: 0.62, felt: ORANGE, hood: [2.6, 2.1, 1.5, '#8a5647', 1, lift], balcony: OWN, art: STEM });
/** `stacks`: rows of chimneys, read off the city's aerial photo of 2025, see stacks.js. */
const slab = (wall, roof, balcony, stacks) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'hipped', pitch: 0.5, felt: roof, ...(balcony ? { balcony } : { plain: 1 }), stacks });

const FRENCH = { kind: 'french', min: 20, frame: '#e4e0d6', rail: '#3c4042' };
const TORG_ROW = { style: LAMELLA, walls: ['#e0d5bd'], roof: 'hipped', pitch: 0.45, eaves: 0.7, felt: ORANGE, plain: 1, sober: 2 };

const NURSERY = { style: LAMELLA, walls: ['#e4ddcb'], tiles: 1, pitch: 0.6, felt: ORANGE, plain: 1 };

/** A house in steps down the slope: `stacks`: its balconies in the west and `panes`: the windows between them, parts of that wall from north to south, each stack under a wide dormer; `flues`: parts of the ridge from the north; `street`: the dormers in the east, from the south, and how many windows wide they are; `west`: the way the balconies face. Also for landala-town.js. */
export const slopeRow = (stacks, panes, flues, street = { at: [0.09, 0.3, 0.59, 0.8], wide: 1 }, west = WEST) => ({
  style: LAMELLA, walls: ['#b5745a'], brick: 1, roof: 'gabled', pitch: 0.4, sheet: '#8d9ca8', stack: 0, balcony: { cols: WHITE, every: 1, at: [], from: 99, to: west }, // the balconies are in `art`; `to` keeps the entrances in the east
  // The dormers' places run from the south.
  boxes: [{ col: '#97a5b0', sill: 0.5, ...street, to: west.map((v) => -v) }, { col: '#97a5b0', sill: 0.15, at: stacks.map(([a, b]) => 1 - (a + b) / 2), wide: 3, to: west }],
  art: [{ kind: 'front', to: west, brick: 1, stacks, panes, out: 1.8, rail: '#e4e5e1' }], chimneys: [{ at: flues, off: -0.3, size: [0.35, 0.35], up: 1.5, col: '#dfe0db' }],
});

export const LOOKS = {
  // Outside the bend of Raketgatan: towers on a T-shaped plan of red brick, most of them washed over in a pale pink, under steep tiles without eaves.
  // The lift house on the ridge is under red sheet, on one under pale sheet, on two under tiles like the rest (2025).
  ngWashed: washed('#c3a294', '#9a5550'), ngWashedPale: washed('#c3a294', '#b3b5b4'), ngWashedTiled: washed('#c3a294'),
  ngWashedRed: washed('#9c6a59', '#9a5550'),
  // Inside it: white towers under hipped tiles. On the broader ones balconies and windows along the whole south front and the two short walls beside it, on the others two stacks (2021).
  ngWhite: { style: LAMELLA, walls: ['#dfddd6'], roof: 'hipped', wings: 1, pitch: 0.55, felt: ORANGE, hood: [2.8, 1.8, 1.6, '#8f5a4c', 0, '#8f5a4c'], balcony: { ...OWN, min: 3 }, art: [
    { ...OPEN, min: 18, max: 20, stacks: [[0.01, 0.25], [0.75, 0.99]], panes: [[0.29, 0.48], [0.52, 0.71]] }, { ...OPEN, min: 16, max: 17.9, stacks: [[0.12, 0.3], [0.62, 0.8]] }, { ...OPEN, min: 3.2, max: 4.2, stacks: [[0.04, 0.96]] },
    north(0, [-122.8, -1773.8]), north(1, [-110, -1780.7]), north(0, [-3.5, -1764]), north(1, [9.2, -1771.2]),
  ] },
  // The yellow one at Reutersgatan: no lift house and no balconies; the windows of the north front in seven rows, not evenly (2023).
  ngYellowTower: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'hipped', wings: 1, pitch: 0.5, felt: RED, balcony: { ...OWN, min: 10, both: 1 }, art: [
    { kind: 'front', to: [0.6, 0.8], min: 20, brick: 1, panes: [0.08, 0.2, 0.34, 0.425, 0.58, 0.82, 0.92].map((m) => [m - 0.04, m + 0.04]) },
  ] },
  // Slabs name only the colours of their balconies: their places are in the list below.
  // Dalheimers gata and the streets round it: three floors of pale yellow brick, three slabs with white balconies along the front.
  ngYellow: slab('#d8ccb4', ORANGE, { cols: ['#cdc8ba'] }, ACROSS),
  ngYellowWhite: slab('#d8ccb4', ORANGE, { cols: WHITE }, ACROSS),
  // The same with two bay windows towards the street; they show by their shadows in 2019.
  ngYellowBays: { ...slab('#d8ccb4', ORANGE, { cols: WHITE }, ACROSS), art: [{ kind: 'burspraak', to: [0.84, 0.54], at: [0.38, 0.87], wide: 2.6, out: 0.9, col: '#e6dcc8', lid: '#a9aca8' }] },
  ngPale: slab('#d9cdb4', ORANGE, { cols: ['#d9d7cf'] }, { every: 13, to: SOUTH, from: 9, col: '#c9c1b4' }),
  // Lövskogsgatan: four towers in pale yellow brick under green copper. Two stacks of balconies to the south, one to the west and one to the east (2021).
  ngCopper: { style: LAMELLA, walls: ['#d5c39d'], brick: 1, roof: 'hipped', pitch: 0.5, sheet: '#7bae9b', hood: [2.6, 1.8, 0.9, '#b9bdb8', 0], balcony: OWN, art: [
    { ...HUNG, brick: 1, stacks: [[0.22, 0.4], [0.52, 0.7]] }, { ...HUNG, brick: 1, to: TOWER_WEST, stacks: [[0.16, 0.37]] }, { ...HUNG, brick: 1, to: TOWER_EAST, stacks: [[0.6, 0.81]] },
  ] },
  // Four towers clad in pale sheet, under new orange tiles (2025). Red balconies to the west and the east, none to the south.
  ngSheet: { style: LAMELLA, walls: ['#b9beb6', '#c4c6c0'], seed: 100, roof: 'hipped', pitch: 0.45, felt: ORANGE, plain: 1, art: [
    { ...HUNG, rail: '#9c5048', to: TOWER_WEST, stacks: [[0.14, 0.35]] }, { ...HUNG, rail: '#9c5048', to: TOWER_EAST, stacks: [[0.65, 0.86]] },
  ] },
  // The slabs round Ängemarken: red brick under brown tiles, some with new orange ones since 2021.
  ngRed: slab('#8f5c4c', BROWN, LONG, { every: 9, rows: [2.4, -2.4], to: EAST, from: 7 }),
  // Solar panels as in the photo of 2025: on both sides of the slabs that run north, on the east below the chimneys, on the southern side of the two across, and on the first one in the west alone.
  ngRedCells: { ...slab('#8f5c4c', BROWN, LONG, SHEET), solar: { parts: [[...WEST, 0.18, 0.74, 0.14, 0.62], [...EAST, 0.14, 0.45, 0.42, 0.8], [...EAST, 0.54, 0.78, 0.42, 0.8]] } },
  ngRedSouth: { ...slab('#8f5c4c', BROWN, LONG, { ...SHEET, to: NORTH }), solar: { parts: [[...SOUTH, 0.15, 0.49, 0.16, 0.66], [...SOUTH, 0.5, 0.84, 0.16, 0.66]] } },
  ngRedCell: { ...slab('#8f5c4c', BROWN, { cols: WHITE }, SHEET), solar: { parts: [[...WEST, 0.22, 0.57, 0.2, 0.75]] } },
  ngRedNew: slab('#8f5c4c', ORANGE, { cols: WHITE }, TOP),
  ngDark: slab('#6f473c', BROWN, null, { ...SHEET, every: 8, to: NORTH }),
  ngSteps: { style: LAMELLA, walls: ['#8f5c4c'], brick: 1, roof: 'gabled', pitch: 0.45, trim: 1, felt: BROWN, balcony: { cols: ['#d5cfc4'] }, stacks: { every: 12, rows: [1.4], to: [0.76, -0.65], col: '#b5b1a8' }, solar: { parts: [[0.76, -0.65, 0.08, 0.44, 0.35, 0.8], [0.76, -0.65, 0.58, 0.88, 0.35, 0.8]] } },
  // In the bend of the street: one floor and rooms in the roof, three broad dormers to the north.
  ngBend: { style: LAMELLA, walls: ['#8f5c4c'], brick: 1, roof: 'hipped', pitch: 0.75, felt: ORANGE, plain: 1, boxes: { col: '#b06a4a', at: [0.272, 0.316, 0.478, 0.522, 0.684, 0.728], sill: 0.5, to: [0, 1] }, solar: { parts: [[0, -1, 0.17, 0.33, 0.55, 0.9], [0, -1, 0.38, 0.6, 0.55, 0.9], [0, -1, 0.68, 0.87, 0.55, 0.9]] } },
  // Guldhedstorget: shops with homes above in pale roughcast, the collective house, a point house of 1962 in yellow brick.
  torgRow: { ...TORG_ROW, art: [{ ...FRENCH, to: [-0.88, 0.48] }], stacks: { every: 10, rows: [1.3], to: [0.88, -0.48], from: 7 } },
  torgRowAcross: { ...TORG_ROW, art: [{ ...FRENCH, to: [0.48, 0.88] }], stacks: { every: 10, rows: [1.3], to: [0.48, 0.88], from: 7 } }, // the one that runs the other way
  torgHome: { style: LAMELLA, walls: ['#e4ddcb'], roof: 'hipped', pitch: 0.45, felt: ORANGE, balcony: { cols: WHITE, from: 99, every: 1, min: 20, long: 1 } }, // none in the photos
  torgPoint: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'flat', cap: '#aeb7bd', board: 0.5, deck: ['#a9b3ba'], balcony: { cols: ['#d8c98f', '#a9b79a'], every: 2, min: 7 } },
  // The nursery school Guldhedsgården, and the row houses of a later time in the east.
  // The nursery at Raketgatan: two long houses with a link and an eight-sided room between them, all under tiles; pipeline/blocks/raketgatan_nursery.py, which also has the shapes of the roofs.
  ngNursery: { ...NURSERY, stacks: { every: 6, to: [-0.47, -0.88], from: 5, size: [0.4, 0.4], high: 1 } },
  ngNurseryWest: { ...NURSERY, stack: 0, pitch: 0.3 },
  ngNurseryRoom: { ...NURSERY, stack: 0, shut: 1 },
  ngNurseryLow: { ...NURSERY, stack: 0 },
  // Two houses in steps down the slope by Oscar Hanssons trappor, on the city's aerial photos of 2021 to 2025: light red brick, pale blue sheet, to the west dormers 5 m wide that stand
  // flush over stacks of white balconies, to the street smaller ones, and thin white flues.
  ngRowHouses: slopeRow([[0.06, 0.21], [0.305, 0.445], [0.555, 0.7], [0.8, 0.945]], [[0.225, 0.29], [0.47, 0.53], [0.715, 0.785]], [0.22, 0.72]),
  ngRowHousesSouth: slopeRow([[0.055, 0.195], [0.295, 0.425], [0.52, 0.66], [0.75, 0.895]], [[0.215, 0.275], [0.445, 0.5], [0.675, 0.735], [0.915, 0.975]], [0.265, 0.735]),
  // The shops at the foot of the point house, under a paved terrace.
  torgFoot: { style: MODERN, walls: ['#c9c4b8'], seed: 60, roof: 'flat', cap: '#d5d3cb', board: 0.5, deck: ['#8f8a80'], noPlant: 1 },
  ngGarage: { style: LAMELLA, walls: ['#b9ae9a'], roof: 'flat', cap: '#6c7072', board: 0.25, deck: ['#7d8081'], plain: 1 },
  // Half in the slope at Raketgatan: an annexe whose door is a guess, towards the street, and garages with their drive to the south-east.
  ngAnnexe: { style: PLAIN, walls: ['#c3bcae'], roof: 'flat', cap: '#6c7072', board: 0.25, deck: ['#7f868d'], street: 1, gates: [-0.8, -0.6] },
  ngDugIn: { style: PLAIN, walls: ['#b9ae9a'], roof: 'flat', cap: '#5f5f5c', board: 0.25, deck: ['#6b6862'], street: 1, gates: [0.5, -0.87] },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-211, 1732, 'ngWashed'], [-145, 1734, 'ngWashed'], [-85, 1737, 'ngWashedRed'], [-6, 1722, 'ngWashedRed'], [52, 1768, 'ngWashedPale'], [111, 1817, 'ngWashedTiled'], [139, 1887, 'ngWashedTiled'],
  [-51, 1776, 'ngWhite'], [-119, 1784, 'ngWhite'], [-197, 1781, 'ngWhite'], [0, 1775, 'ngWhite'], [56, 1824, 'ngWhite'], [-48, 1945, 'ngYellowTower'],
  [-133, 1865, 'ngYellow'], [-162, 1821, 'ngYellow'], [-78, 1909, 'ngYellow'], [3, 1884, 'ngYellow'], [77, 1920, 'ngYellow'], [78, 1881, 'ngYellow'], [23, 1854, 'ngYellow'],
  [-169, 1859, 'ngYellowBays'], [-141, 1902, 'ngYellowWhite'], [-99, 1931, 'ngYellowWhite'], [-38, 1852, 'ngPale'], [-19, 1822, 'ngPale'],
  [-351, 1919, 'ngCopper'], [-296, 1911, 'ngCopper'], [-268, 1958, 'ngCopper'], [-317, 1971, 'ngCopper'],
  [-262, 2101, 'ngSheet'], [-291, 2056, 'ngSheet'], [-214, 2049, 'ngSheet'], [-254, 2014, 'ngSheet'],
  [-246, 1910, 'ngRedNew'], [-222, 1947, 'ngRedNew'], [-198, 1984, 'ngRedNew'], [-128, 2031, 'ngRed'], [-173, 2022, 'ngRedCell'], [-159, 2045, 'ngBend'],
  [-102, 2085, 'ngRedCells'], [-111, 2133, 'ngRedCells'], [-165, 2132, 'ngRedCells'], [-160, 2089, 'ngRedCells'], [-150, 2224, 'ngRedSouth'], [-170, 2176, 'ngRedCells'], [-121, 2180, 'ngRedCells'], [-99, 2243, 'ngRedSouth'],
  [-202, 2136, 'ngRedNew'], [-196, 2094, 'ngRedNew'], [-211, 2175, 'ngRedNew'], [-209, 2231, 'ngRedNew'], [-67, 2169, 'ngDark'],
  [-72, 2019, 'ngSteps'], [-62, 2006, 'ngSteps'], [-81, 2033, 'ngSteps'],
  [37, 1995, 'torgRow'], [11, 2037, 'torgRowAcross'], [77, 1970, 'torgHome'], [-30, 2025, 'torgPoint'], [-40, 2033, 'torgFoot'],
  [-105, 1824, 'ngNursery'], [-116, 1815, 'ngNurseryWest'], [-90, 1823, 'ngNurseryLow'], [-89, 1832, 'ngNurseryRoom'], [-77, 1826, 'ngNursery'], [187, 1826, 'ngRowHouses'], [191, 1872, 'ngRowHousesSouth'],
  [-39, 1728, 'ngGarage'], [-161, 1784, 'ngGarage'], [-69, 1776, 'ngAnnexe'], [25, 1893, 'ngDugIn'],
];

// The balconies of the slabs, read off the city's aerial photos of 2017 to 2025; where a front was in full view and has none, there are none.
const SW = [-0.84, -0.54], NW = [-0.76, 0.65], IN = { both: 1 }; // IN: the entrances are on the same side
const FOUR = [0.11, 0.42, 0.58, 0.89], SIX = [0.095, 0.28, 0.45, 0.57, 0.74, 0.93], LAST = [0.07, 0.31, 0.49, 0.61, 0.73, 0.86], FULL = { wide: 1 }; // FULL: with `ALL`, one balcony from end to end
const ALL = Array.from({ length: 40 }, (_, i) => i / 40);
seenBalconies(LOOKS, HOUSES, [
  [-133, 1865, SW, FOUR, IN], [-162, 1821, SW, FOUR, IN], [-78, 1909, SOUTH, FOUR, IN], [3, 1884, SOUTH, [0.15, 0.42, 0.57, 0.85]], [-38, 1852, [-0.7, -0.71], [0.15, 0.42, 0.57, 0.85]],
  [77, 1920, SOUTH], [78, 1881, SOUTH], [23, 1854, SOUTH], [-19, 1822, SOUTH],
  [-169, 1859, SW, ALL, FULL], [-141, 1902, SW, ALL, FULL], [-99, 1931, SOUTH, ALL, FULL],
  [-246, 1910, WEST, SIX, IN], [-222, 1947, WEST, SIX, IN], [-198, 1984, WEST, SIX, IN],
  [-202, 2136, SW, [0.115, 0.31, 0.46, 0.54, 0.7, 0.89]], [-196, 2094, SW, [0.15, 0.4, 0.635, 0.89]], [-211, 2175, SW, [0.095, 0.27, 0.43, 0.555, 0.715, 0.89]], [-209, 2231, SW, [0.087, 0.2, 0.32, 0.417, 0.583, 0.68, 0.8, 0.91]],
  [-128, 2031, WEST, [0.05, 0.14, 0.5, 0.59, 0.86, 0.95], { ...FULL, cols: WHITE }], [-173, 2022, WEST, [0.07, 0.19, 0.48, 0.6, 0.717, 0.84]],
  [-102, 2085, WEST, LAST], [-111, 2133, WEST, LAST], [-165, 2132, WEST, [0.08, 0.2, 0.48, 0.6, 0.72, 0.84]], [-160, 2089, WEST, [0.18, 0.35, 0.665, 0.83]], [-170, 2176, WEST, [0.19, 0.335, 0.645]], [-121, 2180, WEST, [0.163, 0.283, 0.403, 0.525, 0.723]],
  [-150, 2224, [-0.15, -0.99], [0.12, 0.23, 0.44, 0.55, 0.77, 0.87]], [-99, 2243, [-0.39, -0.92], LAST],
  ...[[-72, 2019], [-62, 2006], [-81, 2033]].map(([x, z]) => [x, z, NW, [0.17, 0.82]]),
]);
groundAll(LOOKS);

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  towerTops(buildings);
  return n;
}
