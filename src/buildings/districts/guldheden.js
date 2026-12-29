// Guldheden, 1947 to 1961: a mix of slabs, bent rows and point houses, each group in a look of its own. Floors, materials and roofs are written
// in the city museum's books on the area; colours are read off an air photo in one of them. See docs/reference/chalmers-and-guldheden.md.
import { LAMELLA, MODERN } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';
import { groundAll } from './ground-doors.js';
import NORTH from './floors-norra-guldheden.js';
import SOUTH from './floors-guldheden.js';
import { SALEN_YARD, ROUNDABOUT, STUDIOS, pointHouseTops, topsOn } from './guldheden-roofs.js';

const WHITE = ['#e4e3de'];
// Balconies where the city's aerial photos of 2017 to 2025 show them: `at` in suburbs.js, seen from outside from left to right.
const seen = (cols, to, at, more) => ({ cols, to, at, every: 1, from: 0, ...more });
const evenly = (n) => Array.from({ length: n }, (_, i) => (i + 0.5) / n);
const YARD = [-0.9, -0.42], DARK = ['#4b4543'], OLIVE = ['#cdc8ba']; // the yards of the red comb open to the west
// Rows of chimneys, read off the city's aerial photo of 2025: see stacks.js.
const PAIRS = { every: 14, rows: [1.3, -1.3], to: [0.94, -0.34], from: 6 }, WIDE = { every: 14, to: [1, 0.3], from: 8, size: [1, 0.45] };

// Mossen's houses in the wood: solar panels from end to end on the four tall ones, inside a pale edge, moss on the two others and the carports.
const mossen = { style: MODERN, walls: ['#8b8c89'], seed: 80, roof: 'flat', cap: '#c3c7ca', bands: { col: '#cbc8c0', from: 0, to: 0.3 } };
/** `x0`, `z0` to `x1`, `z1`: the middle line of the panels, in three strips. */
function sunDeck(x0, z0, x1, z1) {
  const long = Math.hypot(x1 - x0, z1 - z0), ox = (z0 - z1) / long, oz = (x1 - x0) / long;
  return { ...mossen, felt: '#a4abb0', noPlant: 1, solar: { at: [-2.55, 0, 2.55].map((o) => [x0 + ox * o, z0 + oz * o, x1 + ox * o, z1 + oz * o, 2.4]) } };
}
/** `n` columns of panels side by side, 1.75 m apart; `x0`, `z0` to `x1`, `z1`: the middle line of them all. */
function columns(n, x0, z0, x1, z1) {
  const long = Math.hypot(x1 - x0, z1 - z0), ox = (z0 - z1) / long, oz = (x1 - x0) / long;
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 1.75).map((o) => [x0 + ox * o, z0 + oz * o, x1 + ox * o, z1 + oz * o, 1.65]);
}
const careTile = { style: LAMELLA, walls: ['#93705f'], roof: 'gabled', tiles: 1, felt: '#cb8862', plain: 1 };
const careEaves = (at) => ({ at, rows: 1, cols: 1, fill: [1, 1], col: '#a3b7bd' }); // see solar.js
const careCourt = { style: LAMELLA, walls: ['#93705f'], roof: 'gabled', tiles: 1, felt: '#b0704f', plain: 1, sheetBy: { col: '#8996a0', at: [[592, 2517], [600, 2526], [606, 2518]] } };

/** Guldhedsskolan's pavilions and its houses under tiles, each also with solar panels below. */
const SCHOOL_CELLS = { style: LAMELLA, walls: ['#d3d4c8'], fresh: 1, roof: 'flat', cap: '#c3cdd0', board: 0.35, deck: ['#a4b1b6'], plain: 1 };
const SCHOOL_TILED = { style: LAMELLA, walls: ['#a07a69'], brick: 1, roof: 'gabled', pitch: 0.42, tiles: 1, felt: '#c67c4a', trim: 1, plain: 1 };
/** One of the three parts of its long house: fields of panels to the west, at these parts of the ridge from the north, dormers of sheet to the east. */
const schoolSun = (panels, dormers) => ({ ...SCHOOL_TILED, solar: { parts: panels.map((part) => [-0.92, -0.39, ...part, 0.16, 0.82]) }, boxes: { col: '#8d9a96', sill: 0.5, at: dormers, wide: 1, to: [0.92, 0.39] } });

const RED_ROW = { style: LAMELLA, walls: ['#875c50'], brick: 1, felt: '#b98f78', roof: 'hipped', tiles: 1, balcony: seen(DARK, YARD, [0.04, 0.4, 0.6, 0.95]) };
const OLIVE_ROW = { style: LAMELLA, walls: ['#a59a7e', '#a0967c'], brick: 1, felt: '#cf9c84', roof: 'hipped', tiles: 1, balcony: [{ cols: OLIVE, every: 2, from: 0, min: 20, to: YARD }, { cols: OLIVE, every: 2, from: 0, min: 20, to: [0.4, -0.92] }] };
const HEYMAN = [seen(WHITE, [-0.75, -0.75], [], { from: 99, min: 6 }), seen(WHITE, [-1, 0], [0.42, 0.6], { min: 6, wide: 1 }), seen(WHITE, [0, -1], [0.7, 0.85], { min: 15, wide: 1 })]; // the first: no doors to the west and south
const WENGBERG = { style: LAMELLA, walls: ['#ab745b'], brick: 1, seed: 40, roof: 'hipped', pitch: 0.14, sheet: '#b4bdc2', balcony: { cols: ['#e2e2de'], every: 2, min: 12 } };
const CREAM = ['#e2dbc4'], SALEN_STREET = [-0.88, -0.48], SALEN_ROW = { style: LAMELLA, walls: ['#c9b48c'], brick: 1, roof: 'hipped', tiles: 1, felt: '#cf8a62', stacks: { every: 8, rows: [0.6], to: [0.9, 0.44] } };
const BENT_TILED = { style: LAMELLA, walls: ['#dfddd3'], roof: 'hipped', tiles: 1, felt: '#d9a283', balcony: seen(WHITE, [-0.71, -0.71], [0.06, 0.2, 0.5, 0.94], { min: 20 }), stacks: { every: 8.5, rows: [1.6], to: [0.6, 0.8] } };
// The southern half of each roof at Syster Estrids gata: its eaves from west to east, then the ridge back.
const ESTRID_ENDS = [[157.9, 2894.1, 181.4, 2892.6, 181.1, 2887.0, 157.5, 2888.5], [178.9, 2920.7, 202.5, 2919.2, 202.1, 2913.6, 178.6, 2915.1], [199.5, 2947.4, 223.0, 2945.9, 222.7, 2940.3, 199.1, 2941.8]];
const BELFRAGE_WEST = [-0.866, -0.5]; // the street side of Toppklockan
const STUDY_HOME = { style: LAMELLA, walls: ['#d3c6a6'], brick: 1, felt: '#a48677', roof: 'gabled', pitch: 0.3, tiles: 1, stack: 0, plain: 1 };
export const LOOKS = {
  // Doktor Linds gata: four slabs in red sheet on a rock, a strip of windows up the end walls, balconies of raw concrete.
  ...Object.fromEntries([ // each with its own fields of solar panels on the roof (photo of 2025)
    [[-4.5, 2806.3, -1.9, 2817.4, 10.8], [0.1, 2825.4, 1.5, 2831.6, 11]],
    [[51, 2808.3, 52.6, 2814.9, 6.5], [49.4, 2815.5, 52.6, 2829.1, 12.5], [53.9, 2838.5, 55.4, 2845.1, 13]],
    [[-20.3, 2871, -17.7, 2881.8, 10.6], [-16.4, 2888.3, -14.6, 2895.5, 10.6]],
    [[26.4, 2905, 29.6, 2918.6, 11], [31.3, 2926.4, 33.1, 2933.6, 10.6]],
  ].map((at, i) => [`linds${i + 1}`, { style: LAMELLA, walls: ['#84584e'], roof: 'flat', cap: '#59636c', board: 0.35, felt: '#6b757e', gable: '#84584e', strip: { from: 0.28, to: 0.72, col: '#dfddd4', seed: 40 }, balcony: { cols: ['#9c9284'], every: 2, long: 1 }, solar: { at } }])),
  // Syster Estrids gata: point houses with white balconies under low orange tiles, by turns yellow and red.
  estridYellow: { style: LAMELLA, walls: ['#d3b183'], brick: 1, felt: '#dc9a72', roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  estridRed: { style: LAMELLA, walls: ['#8b5d50'], brick: 1, felt: '#dc9a72', roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  // Doktor Forselius backe: two long bent houses of grey panels, balconies in blue and green towards the yard. See slabs.js.
  forselius: { style: LAMELLA, walls: ['#aba8a2'], seed: 100, roof: 'flat', cap: '#7f968a', board: 0.4, plain: 1,
    slab: { foot: '#6f766d', ledge: '#c9c5bc', dark: '#85807c', frame: '#5d646b', white: '#e2e1db', pipe: '#56685f', fronts: ['#4f8590', '#7ba062', '#5b8f98', '#4a7f8b', '#729860'] } },
  // Doktor Belfrages gata, "Toppklockan": 180 m in a slow bend. The city's aerial photos of 2019 and 2025 show the west front: salmon-pink render, four stacks of grey
  // balconies to a part, and at every bend a cream bay under a pointed gable whose ridge runs into the main one; the northernmost part has none.
  // Cut into its six parts in pipeline/blocks/guldheden.py.
  ...Object.fromEntries([null, [0.9, -2408.5], [9.7, -2437.3], [23, -2464.3], [40.3, -2488.8], [61, -2510.7]].map((bay, i) => [`belfrage${i + 1}`, {
    style: LAMELLA, walls: ['#cf9f8a'], roof: 'gabled', pitch: 0.34, tiles: 1, felt: '#bd8d78', clay: [0.8, 0.95], fields: { col: '#dccbad', at: [[0, 1]], span: [6.5, 9], to: BELFRAGE_WEST },
    ...(bay && { bays: [[...bay, 7.4, 1.75, 7, 0.3, 0.06, '#dccbad']] }),
    art: [{ kind: 'loggia', to: BELFRAGE_WEST, min: 20, shade: '#4a3a33', wood: '#8a5f3c' }], balcony: { cols: ['#8d9396'], every: 1, from: 0, at: bay ? [0.05, 0.35, 0.6, 0.9] : [0.05, 0.25, 0.4, 0.6, 0.75, 0.95], min: 20, to: BELFRAGE_WEST },
    stacks: { every: 9, rows: [3.2], to: [0.85, 0.5], from: 4, col: '#c9b5a8' }, chimneys: [{ at: bay ? [0.36] : [0.22, 0.46], off: -0.3, size: [0.8, 0.8], up: 1.2, col: '#ddd3bd' }],
  }])),
  // Doktor Saléns gata: yellow brick under low roofs of red sheet; three white slabs with dark roofs.
  salen: { style: LAMELLA, sober: 2, walls: ['#c9b48c'], brick: 1, roof: 'hipped', sheet: '#a56c60', balcony: [seen(WHITE, [-1, 0], [0.3, 0.6], { wide: 1 }), seen(WHITE, [0, -0.72], [0.5], { min: 2.5, max: 4 })] },
  // The house bent round a yard: the same brick as the towers (the city's book on housing, and the same colour in the photo), balconies in the middle of the walls to the yard, in both ends and
  // on the short walls at the bends outside (photo of 2019, which looks into the yard); those on the north side and the places of the doors are a guess. On its roof: SALEN_YARD in guldheden-roofs.js.
  salenYard: { style: LAMELLA, walls: ['#c9b48c'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.42, felt: '#cf9a7f', sober: 1, stacks: 0, balcony: [
    seen(WHITE, [-0.5, -0.87], [0.3, 0.6], { min: 12, both: 1, wide: 1 }), seen(WHITE, [-0.9, 0.44], [0.33, 0.7], { min: 12 }),
    seen(WHITE, [-0.79, -0.61], [0.15], { min: 10.2, max: 11, wide: 1 }), seen(WHITE, [-0.79, -0.61], [0.4], { min: 9.5, max: 10.2, wide: 1 }),
    seen(WHITE, [0.97, 0], [0.2, 0.7], { min: 6, max: 7, wide: 1 }), seen(WHITE, [0.2, 0.98], [0.2, 0.7], { min: 6, max: 7, wide: 1 })] },
  // Cream balconies to the street, a pair where one part steps back from the next, red chimneys behind the ridge; the art school's studios at its foot in the east (2019 and 2025).
  salenBend: { ...SALEN_ROW, balcony: seen(CREAM, SALEN_STREET, [0.1, 0.9], { min: 12, both: 1 }) },
  salenLong: { ...SALEN_ROW, balcony: seen(CREAM, SALEN_STREET, [0.05, 0.2, 0.39, 0.55, 0.81], { min: 20, both: 1 }) },
  studios: { style: MODERN, street: 1, walls: ['#b9b3a2'], roof: 'flat', cap: '#6d7674', board: 0.2, felt: '#6f7b77', noPlant: 1 },
  salenSlab: { style: LAMELLA, walls: ['#e6ddd1'], roof: 'flat', cap: '#5f6b75', felt: '#6d7a85', board: 0.5, balcony: seen(['#e6e1d8'], [-1, 0], [0.03, 0.4, 0.5, 0.95], { wide: 1 }) },
  // Doktor Heymans gata: render in pale yellow, one of them pale green, under grey sheet.
  heyman: { style: LAMELLA, sober: 2, walls: ['#e0cda3', '#dcc494'], roof: 'hipped', bend: 1, pitch: 0.4, sheet: '#7f8f9b', balcony: HEYMAN },
  heymanGreen: { style: LAMELLA, sober: 2, walls: ['#b9c9a8'], roof: 'hipped', bend: 1, pitch: 0.4, sheet: '#7f8f9b', balcony: HEYMAN },
  // Doktor Fries torg: two rows of shops with homes above, dark red-brown under low sheet roofs (see rows.js), and the low grey houses beside them.
  friesRow: { style: LAMELLA, walls: ['#6b5750'], roof: 'gabled', pitch: 0.2, sheet: '#58626b', trim: 1, plain: 1, row: { white: '#e3e1da', inside: '#cfccc3', rail: '#d9d8d2', door: '#5b4636' } },
  friesLow: { style: MODERN, walls: ['#a9aca8'], seed: 60, roof: 'flat', cap: '#59616a' },
  forum: { style: MODERN, walls: ['#c9c3b6'], seed: 140, roof: 'flat', cap: '#59616a' },
  // Syster Ainas and Doktor Liborius gata: two thin volumes pushed past each other, highest where they meet; pale render, no
  // eaves, one row of windows up the end walls, glass from top to bottom at the stairs between them, dark balconies.
  liborius: { style: LAMELLA, sober: 2, stack: 0, walls: ['#d8d3c6'], roof: 'gabled', pitch: 0.18, sheet: '#bfc2c2', gable: '#d8d3c6', strip: { from: 0.5, to: 1, col: '#d8d3c6' }, trim: 1,
    stairs: { from: 0, to: 1, under: 4.5, col: '#6d7375', seed: 20 }, balcony: [seen(WHITE, [-0.75, -0.75], [0.3, 0.72], { min: 20 }), seen(WHITE, [1, 0], [0.5], { min: 9, max: 13 })] },
  // Doktor Liborius gata: red brick of three floors under hipped tiles, dark balconies also on the end walls. Westrings gata: yellow brick, pale balconies.
  redRow: { ...RED_ROW, stacks: WIDE },
  redRowLong: { ...RED_ROW, balcony: [{ cols: DARK, every: 3, to: [0.25, -0.97] }, { cols: DARK, every: 4, to: [-0.95, -0.31], min: 60 }], stacks: WIDE },
  redRowEnd: { ...RED_ROW, balcony: seen(DARK, YARD, [0.06, 0.3, 0.5, 0.7, 0.94]), stacks: WIDE },
  redRowAcross: { ...RED_ROW, balcony: [seen(DARK, [0.4, -0.92], [0.45, 0.6], { min: 20 }), seen(DARK, YARD, [0.5], { max: 12 })], stacks: { ...WIDE, to: [0.45, -0.89] } }, // those that run from west to east
  yellowRow: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, felt: '#e0955f', roof: 'hipped', tiles: 1, balcony: { cols: WHITE, every: 2, min: 20, to: [-0.94, 0.33] }, stacks: PAIRS },
  // Doktor Bex gata: the same roofs over brick in a grey, olive yellow.
  oliveRow: { ...OLIVE_ROW, stacks: { every: 7, rows: [3.2, [0.6, 2]], to: [0.5, 0.87], from: 2 } },
  oliveEnd: { ...OLIVE_ROW, balcony: seen(OLIVE, YARD, [0.3, 0.55, 0.8], { min: 12, wide: 1 }) }, // the square houses at the ends of the rows: along the west front
  // Guldhedens studiehem, 1954: two gabled parts of yellow brick without balconies, a box under pale felt in the eastern slope, a porch under green copper towards the street, its glass a guess (photos of 2017 to 2025).
  studyHome: { ...STUDY_HOME, works: [{ at: [488.4, 2842.2, 494.3, 2841.4, 495.6, 2848.3, 489.2, 2849.3], skin: 'light', walls: 2.3 }] },
  studyHomeNorth: STUDY_HOME,
  studyPorch: { style: MODERN, walls: ['#7d5a44'], roof: 'flat', cap: '#93c6b2', board: 0.2, deck: ['#93c6b2'], noPlant: 1 },
  oliveWide: { style: LAMELLA, walls: ['#a59a7e'], brick: 1, felt: '#a48677', roof: 'hipped', tiles: 1, stack: 0, balcony: { cols: ['#cdc8ba'], every: 3, min: 12 } }, // a low wide roof with only small windows in it
  // Doktor Allards gata: the care home (1993) in flamed, pale red render with tiled wings and lower parts under blue-grey sheet, the students' wedge of grey-green
  // panels under a white roof, and the long pale house of Teknikparken with its green roof.
  careTile, // with pale sheet along the eaves of the eastern wings: towards the forecourt, and on both sides
  careTileLong: { ...careTile, cells: [careEaves([[603.2, 2550.8], [625.1, 2566.3], [626.5, 2564.3], [604.6, 2548.8]])] },
  careTileEast: { ...careTile, cells: [careEaves([[637.2, 2548.6], [622.0, 2570.7], [624.1, 2572.1], [639.3, 2550.0]]), careEaves([[632.1, 2578.1], [646.8, 2555.3], [644.7, 2553.9], [630.0, 2576.7]])] },
  // Round the court the slopes are sheet, and at its corner stands a low square tower of it.
  careCourt,
  careCourtTower: { ...careCourt, tower: { ring: [600.5, -2537, 594, -2545.5, 602.5, -2552, 609, -2543.5], h: 11.4, wall: '#93705f', cap: '#8996a0', tent: { rise: 1.8, sheet: '#8996a0' } } },
  careOctagon: { style: LAMELLA, walls: ['#93705f'], roof: 'flat', cap: '#78858d', deck: ['#78858d'], plain: 1,
    tower: { ring: [566.2, -2518.3, 566.2, -2521.7, 568.6, -2524.1, 572, -2524.1, 574.4, -2521.7, 574.4, -2518.3, 572, -2515.9, 568.6, -2515.9], h: 9.6, ground: 1, wall: '#93705f', cap: '#8996a0', top: '#8996a0' } },
  careSheet: { style: LAMELLA, walls: ['#93705f'], roof: 'flat', cap: '#78858d', deck: ['#78858d'], plain: 1 },
  wedge: { style: LAMELLA, walls: ['#969f9a'], roof: 'flat', cap: '#cfd1cd', board: 0.45, deck: ['#d6d7d3'], plain: 1, noPlant: 1,
    solar: { at: [[555, 2575.8, 551.2, 2581.2, 3], [558.7, 2577.9, 553.7, 2585.4, 3], [562, 2580.4, 556.2, 2588.3, 3], [565.4, 2582, 558.6, 2591.7, 3]] } },
  wedgeEnd: { style: LAMELLA, walls: ['#d9d8dc'], roof: 'flat', cap: '#cfd1cd', board: 0.45, deck: ['#d6d7d3'], plain: 1 },
  teknikpark: { style: MODERN, walls: ['#cdd1cb'], seed: 60, roof: 'flat', cap: '#87a094', board: 0.7, deck: ['#7f978b'] },
  // Doktor Westrings gata 21, "Borgen", a closed hexagon of yellow brick under tiles, and the rows of red brick round it. Walls and roofs from the city's
  // aerial photo of 2025, where the south fronts show.
  borgen: { style: LAMELLA, walls: ['#c3a87c'], brick: 1, roof: 'hipped', tiles: 1, felt: '#d9a283', balcony: seen(['#d8d4c8'], null, [0.02, 0.08, 0.92, 0.98], { min: 40 }), stacks: { every: 14, rows: [1.5] } },
  emma: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'gabled', tiles: 1, felt: '#d9a283', balcony: { cols: ['#d5cfc4'], every: 4, min: 20, to: [-0.65, 0.76] }, stacks: { every: 13.5, rows: [0.6], to: [-0.6, 0.8] } },
  westringRed: { style: LAMELLA, walls: ['#94655a'], brick: 1, roof: 'gabled', pitch: 0.42, tiles: 1, felt: '#c5937e', balcony: seen(WHITE, [-0.71, 0.7], [0.1, 0.3, 0.5, 0.7, 0.9]), stacks: { every: 11, rows: [1.4], to: [-0.6, 0.8] } },
  westringLong: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'hipped', tiles: 1, felt: '#cd9676', balcony: { cols: ['#d5cfc4'], every: 4, min: 20, to: [0.9, 0.42] }, stacks: { every: 13.5, to: [1, 0.2] } },
  emmaBrown: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'hipped', tiles: 1, felt: '#a88c81', balcony: [seen(WHITE, [-0.99, -0.14], [0.05, 0.11, 0.31, 0.36, 0.56, 0.62, 0.81, 0.87], { min: 50 }), seen(WHITE, [0.99, 0.14], [0.24, 0.29, 0.4, 0.43, 0.47, 0.5, 0.73, 0.78], { min: 50 })], stacks: { every: 14, to: [1, 0.2], col: '#a9a49b' } },
  // Doktor Wengbergs gata: a horseshoe and three short rows of red brick under low roofs of white sheet.
  wengberg: WENGBERG,
  wengbergWest: { ...WENGBERG, balcony: seen(WHITE, [-1, -0.1], evenly(8), { min: 20 }) },
  wengbergBoth: { ...WENGBERG, balcony: [seen(WHITE, [-1, -0.1], [0.05, 0.25, 0.35, 0.55, 0.75, 0.85, 0.95], { min: 20, both: 1 }), seen(WHITE, [1, 0.1], [0.04, 0.29, 0.46, 0.62, 0.79, 0.88], { min: 20 })] },
  wengbergSouth: { ...WENGBERG, balcony: seen(WHITE, [-0.2, -0.98], evenly(9), { min: 20 }) },
  // Doktor Weltzins and Doktor Hjorts gata: white render under orange tiles in a long bend round a wood, one row of red brick.
  bentTiled: BENT_TILED,
  bentYard: { ...BENT_TILED, balcony: [seen(WHITE, [-0.7, -0.72], [0.15, 0.42, 0.68, 0.93], { min: 100, both: 1 }), seen(WHITE, [0.33, -0.94], [0.1, 0.6], { min: 40, max: 60 })] }, // the long one round the yard
  bentCourt: { ...BENT_TILED, balcony: seen(WHITE, [-0.95, 0.31], [0.15, 0.8], { min: 12, both: 1 }) },
  bentBrick: { ...BENT_TILED, walls: ['#ab745b'], brick: 1, stacks: { every: 13.5, rows: [0.6], to: [-0.6, 0.8] } },
  // Doktor Bex gata, the long slab north of the rows: dull tiles, broad stacks on the ridge.
  bexSlab: { style: LAMELLA, walls: ['#dfddd3'], roof: 'hipped', tiles: 1, felt: '#c59a82', balcony: { cols: ['#d9d7cf'], every: 3, min: 12, to: [0.89, 0.46] }, stacks: { ...WIDE, to: [0.9, 0.45] } },
  // The house by the roundabout, 1990s: white gables with stacks of balconies under tiles.
  roundabout: { style: LAMELLA, walls: ['#dedcd2'], roof: 'hipped', tiles: 1, joined: [7.5, 0.45, 3], upright: '#e4e2d9', felt: '#c58a6b', balcony: { cols: ['#e4e4de'], every: 1, min: 6, to: [0.77, -0.64], wide: 1 } },
  // Mossen: student slabs in grey, with a pale band under every row of windows.
  mossenSunNorth: sunDeck(692.7, 2690.3, 716.4, 2678.8), mossenSunMiddle: sunDeck(709.4, 2729.8, 734, 2720.8), mossenSunSouth: sunDeck(722.1, 2770.5, 747.7, 2765), mossenSunLow: sunDeck(752.2, 2773.4, 759.5, 2789.1),
  mossenGreen: { ...mossen, felt: '#77703f', planted: 1 },
  mossenCarport: { style: LAMELLA, walls: ['#8b8c89'], plain: 1, roof: 'flat', cap: '#8e8a78', felt: '#77703f', planted: 1 },
  // Syster Estrids gata, the west side, 2020: three alike in white render on a terrace of concrete, paved, over the cars. Read off the city's aerial photos of 2021 to 2025, which show
  // them from both sides: the half of the roof towards the sun stands up along the ridge over the other one, pale sheet both; seven columns of windows to the north; two stacks of
  // balconies to the south and one in the west; a small white house with two hatches on the northern half. A path leads to the middle of the northern front:
  // there is the door, on the terrace, a guess in its looks. The northernmost house has its door in the western end, under the balconies (in entrances.js too): a guess.
  ...Object.fromEntries([
    { at: [169.5, -2885, 27.9], ends: ESTRID_ENDS[0], door: { to: [-1, -0.06], m: 0.834, y: 0.1 } }, { at: [190.3, -2911.6, 26.9], ends: ESTRID_ENDS[1], door: { to: [-0.05, 1], m: 0.465, y: 2.5 } }, { at: [210.9, -2938.2, 27], ends: ESTRID_ENDS[2], door: { to: [-0.05, 1], m: 0.465, y: 2.5 } },
  ].map(({ at: [x, y, h], ends, door }, i) => [`estridNew${i + 1}`, {
    style: LAMELLA, walls: ['#e6e5df'], fresh: 1, roof: 'gabled', pitch: 0.12, sheet: '#aebcc6', trim: 1,
    balcony: { cols: WHITE, every: 1, at: [], from: 99, to: [0.05, -1] }, // the balconies are in `art`; `to` keeps the game's entrances off the south front
    works: [{ at: ends, skin: 'estrid', walls: 0.75, rise: 1.25, ridge: 1 }],
    art: [
      { kind: 'front', to: [0.05, -1], panes: [[0.06, 0.15], [0.2, 0.26], [0.53, 0.56], [0.63, 0.69]], stacks: [[0.28, 0.5], [0.75, 0.98]], out: 1.7, rail: '#d3d8d8' },
      { kind: 'front', to: [-0.05, 1], panes: [[0.08, 0.15], [0.23, 0.27], [0.305, 0.33], [0.44, 0.49], [0.615, 0.64], [0.68, 0.72], [0.85, 0.93]] },
      { kind: 'front', to: [-1, -0.06], stacks: [[0.12, 0.88]], out: 1.7, rail: '#c3cac9' },
      { kind: 'terracedoor', ...door, frame: '#4a5054' },
    ],
    tower: { ring: [x - 2.8, y - 2, x + 2.8, y - 1.6, x + 2.6, y + 2, x - 3, y + 1.6], h, wall: '#e6e5df', cap: '#bcc6cd', top: '#cdd5da', blind: 1, noPlant: 1 },
  }])),
  estridTerrace: { style: LAMELLA, plain: 1, blind: 1, shut: 1, walls: ['#8d8c86'], roof: 'flat', cap: '#d8d8d3', board: 0.3, deck: ['#9b968c'], noPlant: 1 },
  // Two stair towers from the street up to that terrace, by which one gets to the houses: their place and height are surveyed, the render without windows is a guess.
  estridStairs: { style: LAMELLA, walls: ['#e6e5df'], fresh: 1, plain: 1, blind: 1, roof: 'flat', cap: '#5f7484', deck: ['#5c5a48'], noPlant: 1 },
  // Guldhedsskolan of 1960 and the seminary of 1950 west of it (schoolTiled), today the international school: red brick under orange tiles, after a photo the city's
  // paper took from the scaffold in 2025 and the city museum's book. Two white cubes under black felt (one plain box here), pavilions of cream boards or, in one,
  // red brick, dark grey and pale ones by the pitch, and three houses under dark felt at Doktor Saléns gata.
  schoolTiled: { ...SCHOOL_TILED, walls: ['#8c7162'] },
  schoolCubes: { style: LAMELLA, walls: ['#ece8de'], fresh: 1, roof: 'flat', cap: '#e4e4df', board: 0.35, deck: ['#43474a'], plain: 1 },
  // The row of classrooms: six bays like teeth to the south-west, each two slanting walls of glass under a slope of green copper (photos of 2021 to 2025; they end behind the railing that the city's survey has 1.35 m before the wall; "large angled windows", in the book on the city's housing).
  schoolTeeth: { style: MODERN, walls: ['#a07a69'], brick: 1, seed: 60, roof: 'flat', cap: '#7d6156', board: 0.12, deck: ['#7a5d52'], balcony: { cols: ['#dcdad2'], every: 1, at: [], from: 99, to: [-0.435, -0.9] }, art: [{ kind: 'teeth', to: [-0.435, -0.9], n: 6, out: 1.25, tip: 0.54, brick: '#a07a69', frame: '#dcdad2', copper: '#93c6b2' }] },
  schoolGym: { style: LAMELLA, walls: ['#a07a69'], brick: 1, roof: 'flat', cap: '#6d5348', board: 0.35, deck: ['#85655c'], plain: 1 },
  // Two of them and the long school house under orange tiles have solar panels (photo of 2025).
  schoolSunNorth: { ...SCHOOL_CELLS, noPlant: 1, solar: { at: [[65, 2173, 82, 2170.4, 7], [84, 2170, 98, 2168, 7], [99.5, 2167.8, 107, 2166.7, 6]] } },
  schoolSunSouth: { ...SCHOOL_CELLS, walls: ['#8c7162'], brick: 1, solar: { at: [[57.9, 2192.5, 71.1, 2198.1, 5.6]] } },
  schoolTiledSunNorth: schoolSun([[0.1, 0.45], [0.5, 0.93]], [0.3, 0.73]),
  schoolTiledSun: schoolSun([[0.03, 0.24], [0.26, 0.5], [0.51, 0.73], [0.74, 0.97]], [0.12, 0.27, 0.42, 0.73]),
  // On the southern one both are to the west, the dormers above a narrow strip of panels; `at` runs from the south there.
  schoolTiledSunSouth: { ...SCHOOL_TILED, solar: { parts: [[0.12, 0.23], [0.31, 0.54], [0.56, 0.95]].map((part) => [-0.92, -0.39, ...part, 0.6, 0.9]) }, boxes: { col: '#8d9a96', sill: 1.04, at: [0.17, 0.41, 0.67], wide: 1, to: [-0.92, -0.39] } },
  schoolCells: SCHOOL_CELLS,
  schoolFelt: { style: LAMELLA, walls: ['#d9c6b4'], roof: 'flat', cap: '#8b8f8b', board: 0.2, deck: ['#474d4e'], plain: 1 },
  // The shop row of 1950 at the southern end of Doktor Bex gata: drawn by src/features/landmarks/bex-shops.js; this is what stands there if that model cannot be built.
  redSheds: { style: LAMELLA, walls: ['#cfc7b8'], roof: 'gabled', pitch: 0.2, sheet: '#a9635b', plain: 1, sober: 2 },
  // The kindergarten west of Doktor Håléns gata: a low ridge of dark felt, walls guessed.
  kindergarten: { style: LAMELLA, walls: ['#e0dacb'], roof: 'gabled', pitch: 0.25, felt: '#4a4d50', plain: 1, sober: 2 },
  // The international school's house of 2025 along the tramway: four floors of red-brown brick under a dark roof; before it the movement hall, grey boards below a tall band
  // of glass between grey posts, and a flat link to the old school. Two pavilions by the pitch.
  schoolHall: { style: LAMELLA, walls: ['#8f7063'], brick: 1, fresh: 1, roof: 'gabled', pitch: 0.5, sheet: '#454f59', trim: 1, plain: 1, sober: 2 },
  // Beside its southern end a low house under six fields of solar panels; the walls, grey boards, are a guess.
  schoolShed: { style: LAMELLA, walls: ['#6f726f'], fresh: 1, roof: 'flat', cap: '#8f979c', felt: '#aab1b6', board: 0.25, plain: 1, sober: 2, noPlant: 1, solar: { at: [[-23.8, 2236.2, -28, 2243.8, 2.1], [-21.6, 2237.4, -25.8, 2245, 2.1], [-19.5, 2238.6, -23.6, 2246.2, 2.1], [-17.3, 2239.8, -21.4, 2247.4, 2.1], [-15.1, 2241, -19.2, 2248.6, 2.1], [-12.9, 2242.2, -17, 2249.8, 2.1]] } },
  schoolLink: { style: LAMELLA, walls: ['#8b847d'], fresh: 1, shut: 1, roof: 'flat', cap: '#c9c8c3', board: 0.25, deck: ['#6b5a50'], plain: 1, noPlant: 1, dress: { ribbon: { wall: '#8b847d', frame: '#b1aca5', from: 3.7, to: 6.35, every: 99, pier: 0.05 } } },
  schoolWing: { style: LAMELLA, plain: 1, walls: ['#d8d6cf'], fresh: 1, roof: 'flat', cap: '#e4e4df', board: 0.4, deck: ['#6d6a42'], planted: 1 },
  schoolGrey: { style: MODERN, walls: ['#6b7478'], seed: 60, roof: 'flat', cap: '#59616a', board: 0.4, deck: ['#4e5a62'] },
  schoolPale: { style: MODERN, walls: ['#d3d1c8'], seed: 60, roof: 'flat', cap: '#e4e4df', board: 0.4, deck: ['#c9cdcf'] },
  // Doktor Westrings gata: point houses of dark red brick under two gabled roofs that cross, a small lantern where they meet.
  westring: { style: LAMELLA, walls: ['#6e4a42'], brick: 1, roof: 'gabled', cross: 1, pitch: 0.5, tiles: 1, felt: '#d8977a', sober: 2, hood: [1.3, 1.1, 1, '#8b979f', 0, '#9aa8b2'], balcony: [seen(WHITE, [-0.94, 0.33], [0.2, 0.4]), seen(WHITE, [0.33, 0.94], [0.5])] },
  // Doktor Forselius gata: six white slabs down the slope above the valley, each under one dark grey slope; a low shop between the third and the fourth, two rows of garages across the street.
  whiteSlab: { style: LAMELLA, walls: ['#e9e8e3'], roof: 'skillion', sheet: '#50575c', falls: [0, -2950], fresh: 1, trim: 1, glazed: 1, balcony: { cols: ['#e4e4df'], every: 1, from: 1, min: 20, to: [-0.97, 0.23], wide: 1 } },
  // Doktor Forselius backe: two slabs, one roof planted, one full of solar cells. Two rows between Gunvors backe and Syster Estrids gata, dark felt, walls guessed;
  // the kindergartens at Doktor Bex gata and Doktor Lidforss af Geijerstams gångväg, under dark roofs.
  slabPlanted: { style: LAMELLA, walls: ['#d8d4c8'], fresh: 1, roof: 'flat', deck: ['#6f6440'], cap: '#e2e0d8', board: 0.5, balcony: { cols: ['#e4e4df'], every: 2, long: 1 } },
  slabSolar: { style: LAMELLA, walls: ['#cfcabd'], fresh: 1, roof: 'flat', deck: ['#7f8a8f'], noPlant: 1, solar: { at: [...columns(3, 986.1, 3217.2, 987.5, 3256.3), ...columns(4, 993.7, 3213.5, 995.2, 3258)] }, cap: '#e2e0d8', board: 0.5, balcony: { cols: ['#c4683f'], every: 2, long: 1 } },
  slabTerrace: { style: LAMELLA, walls: ['#a5705a'], brick: 1, roof: 'flat', deck: ['#7b8187'], cap: '#5c6268', board: 0.4 },
  // Low parts cut off three houses that have tiles above: pipeline/blocks/guldheden.py.
  slabTerraceLow: { style: LAMELLA, walls: ['#8f5d4c'], brick: 1, plain: 1, sober: 2, roof: 'flat', deck: ['#a39c90'], cap: '#c3bfb4', board: 0.3, noPlant: 1 },
  slabFelt: { style: LAMELLA, walls: ['#8b6a55'], brick: 1, plain: 1, roof: 'flat', deck: ['#565b5e'], cap: '#4b5055', board: 0.4 },
  slabWhite: { style: LAMELLA, walls: ['#dcd9cf'], plain: 1, roof: 'flat', deck: ['#d3d5d3'], cap: '#e2e1db', board: 0.4 },
  schoolWhite: { style: MODERN, walls: ['#e4e2da'], seed: 60, roof: 'flat', deck: ['#565f60'], cap: '#dddbd2', board: 0.4 },
  schoolSlate: { style: LAMELLA, walls: ['#d9d3c4'], roof: 'gabled', pitch: 0.3, felt: '#717c88', plain: 1 },
  slabShop: { style: MODERN, walls: ['#a98d78'], seed: 60, roof: 'flat', cap: '#dcdcd6', board: 0.4, deck: ['#5d7580'] },
  slabGarage: { style: MODERN, walls: ['#c9c6bb'], plain: 1, roof: 'flat', cap: '#d5d2c8', board: 0.3, deck: ['#aaa698'] },
  // Geovetarcentrum: pale yellow brick. The older half lies under dark red sheet, a street of glass between them, the rest under grey.
  geoRed: { style: LAMELLA, walls: ['#d3c096'], brick: 1, plain: 1, sober: 2, roof: 'flat', cap: '#8a4a48', board: 0.4, deck: ['#7d5a54'] },
  geoGlass: { style: MODERN, walls: ['#6d7f8c'], seed: 20, roof: 'flat', cap: '#4b5a66', board: 0.2, deck: ['#33475a'] },
  geoGrey: { style: LAMELLA, walls: ['#d3c096'], brick: 1, fresh: 1, plain: 1, sober: 2, roof: 'flat', cap: '#8d969c', board: 0.4, deck: ['#69737a'] },
};
groundAll(LOOKS);

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [-3, 2814, 'linds1'], [51, 2827, 'linds2'], [-19, 2877, 'linds3'], [28, 2915, 'linds4'],
  [149, 2809, 'estridYellow'], [186, 2841, 'estridRed'], [217, 2875, 'estridYellow'], [247, 2913, 'estridRed'], [275, 2954, 'estridYellow'], [303, 2993, 'estridRed'],
  [169, 2888, 'estridNew1'], [190, 2915, 'estridNew2'], [211, 2941, 'estridNew3'], [217, 2946, 'estridTerrace'], [203, 2923, 'estridTerrace'], [183, 2897, 'estridTerrace'], [169, 2877, 'estridTerrace'], [190, 2891, 'estridStairs'], [211.7, 2919.2, 'estridStairs'],
  [178, 2201, 'schoolTiledSunNorth'], [190, 2240, 'schoolTiledSun'], [214, 2269, 'schoolTiledSunSouth'], [38, 2161, 'schoolTiled'], [27, 2226, 'schoolTiled'], [141, 2157, 'schoolCubes'], [148, 2267, 'schoolTeeth'], [188, 2274, 'schoolGym'],
  [82, 2176, 'schoolSunNorth'], [64, 2198, 'schoolSunSouth'], [58, 2188, 'schoolCells'], [92, 2187, 'schoolCells'], [73, 2213, 'schoolCells'],
  [43, 2271, 'schoolFelt'], [67, 2283, 'schoolFelt'], [95, 2297, 'schoolFelt'], [484, 2902, 'redSheds'], [350, 2871, 'kindergarten'],
  [-1, 2206, 'schoolHall'], [12, 2171, 'schoolLink'], [17, 2184, 'schoolWing'], [131, 2175, 'schoolGrey'], [153, 2190, 'schoolPale'],
  // The studio houses on the same street are models of their own: src/features/landmarks/estrid-studios.js.
  [827, 3196, 'forselius'], [745, 3236, 'forselius'],
  [74, 2514, 'belfrage6', 0, 0, null, 7], [52, 2493, 'belfrage5', 0, 0, null, 7], [34, 2470, 'belfrage4', 0, 0, null, 7], [20, 2445, 'belfrage3', 0, 0, null, 7], [10, 2418, 'belfrage2', 0, 0, null, 7], [3, 2389, 'belfrage1', 0, 0, null, 7],
  [78, 2340, 'salen'], [37, 2314, 'salen'], [114, 2397, 'salen'], [127, 2450, 'salen'], [120, 2501, 'salen'], [143, 2548, 'salen'], [177, 2581, 'salen'],
  [139, 2339, 'salenYard'], [151, 2399, 'salenLong'], [160, 2419, 'salenBend'], [168, 2430, 'salenBend'], [178, 2441, 'salenBend'], [155, 2393, 'studios'], [160, 2402, 'studios'], [165, 2412, 'studios'],
  [185, 2497, 'salenSlab'], [215, 2525, 'salenSlab'], [245, 2556, 'salenSlab'],
  [217, 2328, 'heyman'], [231, 2376, 'heyman'], [245, 2423, 'heyman'], [264, 2469, 'heymanGreen'], [287, 2517, 'heyman'],
  [283, 2585, 'friesRow'], [320, 2600, 'friesRow'], [222, 2596, 'friesLow', 70], [277, 2654, 'forum'],
  [412, 2534, 'liborius'], [454, 2547, 'liborius'], [496, 2560, 'liborius'], [549, 2649, 'liborius'], [523, 2614, 'liborius'], [571, 2690, 'liborius'],
  [594, 2731, 'liborius'], [605, 2773, 'liborius'], [617, 2816, 'liborius'],
  // The two combs of courts and the long row are cut up in pipeline/split_blocks.py.
  [588, 2616, 'redRowAcross'], [615, 2621, 'redRow'], [611, 2648, 'redRowAcross'], [637, 2655, 'redRow'], [631, 2681, 'redRowAcross'], [655, 2690, 'redRow'],
  [647, 2714, 'redRowAcross'], [670, 2725, 'redRow'], [659, 2750, 'redRowAcross'], [681, 2763, 'redRow'], [669, 2787, 'redRowAcross'], [600, 2852, 'redRowLong'], [673, 2840, 'redRowEnd'],
  [372, 2664, 'oliveRow'], [396, 2709, 'oliveRow'], [415, 2760, 'oliveRow'], [428, 2814, 'oliveRow'], [438, 2875, 'oliveRow'],
  [338, 2664, 'oliveEnd'], [362, 2709, 'oliveEnd'], [382, 2757, 'oliveEnd'], [397, 2807, 'oliveEnd'], [408, 2856, 'oliveEnd'], [415, 2906, 'oliveEnd'],
  [486, 2834, 'studyHome'], [482, 2803, 'studyHomeNorth'], [473, 2810.6, 'studyPorch'],
  [583, 2520, 'careCourt', 90, 1], [570, 2527, 'careOctagon', 75, 1], [606, 2537, 'careCourtTower', 90, 1], [605, 2516, 'careSheet', 75, 1], [590, 2538, 'careSheet', 75, 1], [618, 2554, 'careTileLong', 90, 1], [634, 2563, 'careTileEast'],
  [555, 2581, 'wedge'], [571, 2593, 'wedgeEnd'], [670, 2532, 'teknikpark'], // Johanneberg Science Park: landmarks/science-park.js
  [706, 2684, 'mossenSunNorth'], [723, 2725, 'mossenSunMiddle'], [736, 2767, 'mossenSunSouth'], [727, 2695, 'mossenGreen'], [742, 2739, 'mossenGreen'], [758, 2781, 'mossenSunLow'], [696, 2721.3, 'mossenCarport'], [702.4, 2744.8, 'mossenCarport'], [718.2, 2784, 'mossenCarport'],
  [451, 3113, 'yellowRow'], [423, 3088, 'yellowRow'], [394, 3064, 'yellowRow'], [367, 3041, 'yellowRow'], [339, 3019, 'yellowRow'],
  [498, 3257, 'borgen'], [492, 3153, 'emma'], [422, 3245, 'emmaBrown'], [603, 3220, 'westringLong'], [575, 3135, 'emmaBrown'], [572, 3110, 'slabFelt'],
  [569, 3185, 'westringRed'], [577, 3220, 'westringRed'], [580, 3259, 'westringRed'], [544, 3160, 'westringRed'], [538, 3158, 'slabTerraceLow'],
  [344, 3182, 'wengberg'], [355, 3246, 'wengbergBoth'], [333, 3258, 'wengbergWest'], [352, 3297, 'wengbergSouth'],
  [668, 3029, 'bentYard'], [616, 3092, 'bentTiled'], [634, 3070, 'bentTiled'], [653, 3049, 'bentBrick'], [270.9, 3236.1, 'roundabout'], [257.3, 3276.3, 'roundabout'], [263.8, 3296.2, 'roundabout'],
  [400, 2985, 'westring'], [429, 3009, 'westring'], [458, 3033, 'westring'], [487, 3057, 'westring'],
  [831, 2971, 'whiteSlab'], [869, 3023, 'whiteSlab'], [909, 3074, 'whiteSlab'], [952, 3123, 'whiteSlab'], [760, 2864, 'whiteSlab'], [796, 2918, 'whiteSlab'], [757, 2930, 'slabGarage'], [944, 3235, 'slabPlanted'], [993, 3236, 'slabSolar'], [246, 2981, 'slabTerrace'], [273, 3028, 'slabTerrace'],
  [550, 2978, 'bentCourt'], [563, 2954, 'slabWhite'], [552, 2990, 'slabWhite'], [420, 2652, 'bexSlab'], [487, 2637, 'schoolWhite'], [684, 3141, 'schoolSlate'], [840, 3005, 'slabShop'], [855, 3075, 'slabGarage'],
  [-20, 2243, 'schoolShed'], [-46, 2076, 'geoRed'], [-33, 2087, 'geoGlass'], [-2, 2064, 'geoGrey'], [-27, 2103, 'geoGrey'],
];

/** Houses beside a steep drop stand as high as in the survey, not on the game's coarse ground (pipeline/house_floors.py). */
function raise(buildings) {
  const floors = [...NORTH, ...SOUTH];
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < -5000 || x > 9500 || y < -34500 || y > -16500) continue;
    const floor = houseAt(floors, b.r[0]);
    if (floor) b.floor = floor[2];
  }
}

export function settle(buildings) {
  raise(buildings);
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'roundabout') Object.assign(b, { tops: topsOn(ROUNDABOUT, b.r[0]), panes: '' });
  for (const b of buildings) {
    const tops = pointHouseTops(b);
    if (tops) b.tops = tops;
    if (b.look === 'salenYard') b.tops = SALEN_YARD;
    if (b.look === 'studios') b.tops = topsOn(STUDIOS, b.r[0]);
  }
  keepDecks(buildings, LOOKS, /^(estrid|school|geo|slab|study)/);
  return n;
}
