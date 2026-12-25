// Guldheden, 1947 to 1961: a mix of slabs, bent rows and point houses, each group in a look of its own. Floors, materials and roofs are written
// in the city museum's books on the area; colours are read off an air photo in one of them. See docs/reference/chalmers-and-guldheden.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = ['#e4e3de'];

// Mossen's houses in the wood: solar panels from end to end on the four tall ones, inside a pale edge, moss on the two others and the carports.
const mossen = { style: MODERN, walls: ['#8b8c89'], seed: 80, roof: 'flat', cap: '#c3c7ca', bands: { col: '#cbc8c0', from: 0, to: 0.3 } };
/** `x0`, `z0` to `x1`, `z1`: the middle line of the panels, in three strips. */
function sunDeck(x0, z0, x1, z1) {
  const long = Math.hypot(x1 - x0, z1 - z0), ox = (z0 - z1) / long, oz = (x1 - x0) / long;
  return { ...mossen, felt: '#a4abb0', noPlant: 1, solar: { at: [-2.55, 0, 2.55].map((o) => [x0 + ox * o, z0 + oz * o, x1 + ox * o, z1 + oz * o, 2.4]) } };
}
const careCourt = { style: LAMELLA, walls: ['#93705f'], roof: 'gabled', tiles: 1, felt: '#b0704f', plain: 1, sheetBy: { col: '#8996a0', at: [[592, 2517], [600, 2526], [606, 2518]] } };

export const LOOKS = {
  // Doktor Linds gata: four slabs in red sheet on a rock, a strip of windows up the end walls, balconies of raw concrete.
  linds: { style: LAMELLA, walls: ['#84584e'], roof: 'flat', cap: '#3c3e46', board: 0.35, felt: '#3a3c43', gable: '#84584e', strip: { from: 0.28, to: 0.72, col: '#dfddd4', seed: 40 }, balcony: { cols: ['#9c9284'], every: 2, long: 1 } },
  // Syster Estrids gata: point houses with white balconies under low orange tiles, by turns yellow and red.
  estridYellow: { style: LAMELLA, walls: ['#d3b183'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  estridRed: { style: LAMELLA, walls: ['#8b5d50'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 2, from: 0 } },
  // Doktor Forselius backe: two long bent houses of grey panels, balconies in blue and green towards the yard. See slabs.js.
  forselius: { style: LAMELLA, walls: ['#aba8a2'], seed: 100, roof: 'flat', cap: '#7f968a', board: 0.4, plain: 1,
    slab: { foot: '#6f766d', ledge: '#c9c5bc', dark: '#85807c', frame: '#5d646b', white: '#e2e1db', pipe: '#56685f', fronts: ['#4f8590', '#7ba062', '#5b8f98', '#4a7f8b', '#729860'] } },
  // Doktor Belfrages gata: 180 m in a slow bend, orange-red with pale parts at every bend.
  belfrage: { style: LAMELLA, walls: ['#8d6354'], roof: 'gabled', panels: { col: '#dccbad', width: 8 }, balcony: { cols: ['#5c5a58'], every: 2, long: 1 } },
  // Doktor Saléns gata: yellow brick under low roofs of red sheet; three white slabs with dark roofs.
  salen: { style: LAMELLA, walls: ['#c29f72'], brick: 1, roof: 'hipped', sheet: '#86605c', balcony: { cols: ['#cfcac0'], every: 4, min: 13 } },
  salenRow: { style: LAMELLA, walls: ['#c29f72'], brick: 1, roof: 'hipped' },
  salenSlab: { style: LAMELLA, walls: ['#e6ddd1'], roof: 'flat', cap: '#3f444a', felt: '#3a3e43', board: 0.5, balcony: { cols: ['#d9d3ca'], every: 3, long: 1 } },
  // Doktor Heymans gata: render in pale yellow, one of them pale green, under grey sheet.
  heyman: { style: LAMELLA, walls: ['#e0cda3', '#dcc494'], roof: 'hipped', sheet: '#9aa6ae', balcony: { cols: ['#dedbd2'], every: 2, min: 11 } },
  heymanGreen: { style: LAMELLA, walls: ['#b9c9a8'], roof: 'hipped', sheet: '#9aa6ae', balcony: { cols: ['#dedbd2'], every: 2, min: 11 } },
  // Doktor Fries torg: two rows of shops with homes above, dark red-brown under low sheet roofs (see rows.js), and the low grey houses beside them.
  friesRow: { style: LAMELLA, walls: ['#6b5750'], roof: 'gabled', pitch: 0.2, sheet: '#4b5157', trim: 1, plain: 1, row: { white: '#e3e1da', inside: '#cfccc3', rail: '#d9d8d2', door: '#5b4636' } },
  friesLow: { style: MODERN, walls: ['#a9aca8'], seed: 60, roof: 'flat', cap: '#59616a' },
  forum: { style: MODERN, walls: ['#c9c3b6'], seed: 140, roof: 'flat', cap: '#59616a' },
  // Syster Ainas and Doktor Liborius gata: two thin volumes pushed past each other, highest where they meet; pale render, no
  // eaves, one row of windows up the end walls, glass from top to bottom at the stairs between them, dark balconies.
  liborius: { style: LAMELLA, walls: ['#d8d3c6'], roof: 'gabled', pitch: 0.18, sheet: '#bfc2c2', gable: '#d8d3c6', strip: { from: 0.5, to: 1, col: '#d8d3c6' }, trim: 1,
    stairs: { from: 0, to: 1, under: 4.5, col: '#6d7375', seed: 20 }, balcony: { cols: ['#4c4f50'], every: 3, min: 12 } },
  // Doktor Liborius gata: red brick of three floors under hipped tiles, dark balconies also on the end walls. Westrings gata: yellow brick, pale balconies.
  redRow: { style: LAMELLA, walls: ['#875c50'], brick: 1, roof: 'hipped', tiles: 1, balcony: { cols: ['#4b4543'], every: 3, min: 9 } },
  yellowRow: { style: LAMELLA, walls: ['#c5a77b'], brick: 1, roof: 'hipped', tiles: 1, balcony: { cols: ['#cdc8ba'], every: 3, min: 12 } },
  // Doktor Bex gata: the same roofs over brick in a grey, olive yellow.
  oliveRow: { style: LAMELLA, walls: ['#a59a7e', '#a0967c'], brick: 1, roof: 'hipped', tiles: 1, balcony: { cols: ['#cdc8ba'], every: 3, min: 12 } },
  // Doktor Allards gata: the care home (1993) in flamed, pale red render with tiled wings and lower parts under blue-grey sheet, the students' wedge of grey-green
  // panels under a white roof, and the long pale house of Teknikparken with its green roof.
  careTile: { style: LAMELLA, walls: ['#93705f'], roof: 'gabled', tiles: 1, felt: '#a8705a', plain: 1 },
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
  borgen: { style: LAMELLA, walls: ['#c3a87c'], brick: 1, roof: 'hipped', tiles: 1, felt: '#c58a6b', balcony: { cols: ['#d8d4c8'], every: 3, min: 8 } },
  emma: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'gabled', tiles: 1, felt: '#c58a6b', balcony: { cols: ['#d5cfc4'], every: 3, min: 12 } },
  westringRed: { style: LAMELLA, walls: ['#94655a'], brick: 1, roof: 'gabled', tiles: 1, felt: '#ab7d6b', balcony: { cols: ['#d5cfc4'], every: 3, min: 20 } },
  westringLong: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'hipped', tiles: 1, felt: '#c58a6b', balcony: { cols: ['#d5cfc4'], every: 3, min: 12 } },
  emmaBrown: { style: LAMELLA, walls: ['#ab745b'], brick: 1, roof: 'hipped', tiles: 1, felt: '#957a70', balcony: { cols: ['#d5cfc4'], every: 3, min: 12 } },
  // Doktor Wengbergs gata: a horseshoe and three short rows of red brick under low roofs of white sheet.
  wengberg: { style: LAMELLA, walls: ['#ab745b'], brick: 1, seed: 40, roof: 'hipped', pitch: 0.14, sheet: '#b4bdc2', balcony: { cols: ['#e2e2de'], every: 2, min: 12 } },
  // Doktor Weltzins and Doktor Hjorts gata: white render under orange tiles in a long bend round a wood, one row of red brick.
  weltzin: { style: LAMELLA, walls: ['#dfddd3'], roof: 'hipped', tiles: 1, felt: '#c58a6b', balcony: { cols: ['#d9d7cf'], every: 3, min: 12 } },
  // The house by the roundabout, 1990s: white gables with stacks of balconies under tiles.
  roundabout: { style: LAMELLA, walls: ['#dedcd2'], roof: 'hipped', tiles: 1, felt: '#c58a6b', balcony: { cols: ['#e4e4de'], every: 2, min: 6 } },
  // Mossen: student slabs in grey, with a pale band under every row of windows.
  mossenSunNorth: sunDeck(692.7, 2690.3, 716.4, 2678.8), mossenSunMiddle: sunDeck(709.4, 2729.8, 734, 2720.8), mossenSunSouth: sunDeck(722.1, 2770.5, 747.7, 2765), mossenSunLow: sunDeck(754, 2772.6, 761.3, 2788.3),
  mossenGreen: { ...mossen, felt: '#77703f', planted: 1 },
  mossenCarport: { style: LAMELLA, walls: ['#8b8c89'], plain: 1, roof: 'flat', cap: '#8e8a78', felt: '#77703f', planted: 1 },
  // Johanneberg Science Park, 2015, two houses: dark brown bands round level glass, terraces of rusty sedum; the lower one in copper brown.
  scienceDark: { style: MODERN, walls: ['#6a5f58'], seed: 80, roof: 'flat', cap: '#41454a', board: 0.5, bands: { col: '#463c38', from: 0, to: 0.32 }, deck: ['#6c5c4e'], planted: 1, set: [10.8, 8.4, '#463c38', 3] },
  scienceBrown: { style: MODERN, walls: ['#7d6552'], seed: 80, roof: 'flat', cap: '#4a4e52', board: 0.5, bands: { col: '#7a5c45', from: 0, to: 0.36 }, deck: ['#6c5c4e'], planted: 1, set: [3.6, 6, '#7a5c45', 1] },
  westring: { style: LAMELLA, walls: ['#6e4a42'], brick: 1, roof: 'gabled', balcony: { cols: WHITE, every: 3, min: 20 } },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [-3, 2814, 'linds'], [51, 2827, 'linds'], [-19, 2877, 'linds'], [28, 2915, 'linds'],
  [149, 2809, 'estridYellow'], [186, 2841, 'estridRed'], [217, 2875, 'estridYellow'], [247, 2913, 'estridRed'], [275, 2954, 'estridYellow'], [303, 2993, 'estridRed'],
  // The studio houses on the same street are models of their own: src/features/landmarks/estrid-studios.js.
  [827, 3196, 'forselius'], [745, 3236, 'forselius'],
  [41, 2450, 'belfrage', 220],
  [78, 2340, 'salen', 227], [37, 2314, 'salen', 227], [114, 2397, 'salen', 227], [127, 2450, 'salen', 227], [120, 2501, 'salen', 227], [143, 2548, 'salen', 227], [177, 2581, 'salen', 227],
  [139, 2339, 'salenRow', 118], [151, 2399, 'salenRow'],
  [185, 2497, 'salenSlab'], [215, 2525, 'salenSlab'], [245, 2556, 'salenSlab'],
  [217, 2328, 'heyman'], [231, 2376, 'heyman'], [245, 2423, 'heyman'], [264, 2469, 'heymanGreen'], [287, 2517, 'heyman'],
  [283, 2585, 'friesRow', 112, 1], [320, 2600, 'friesRow', 112, 1], [222, 2596, 'friesLow', 70], [277, 2654, 'forum'],
  [412, 2534, 'liborius'], [454, 2547, 'liborius'], [496, 2560, 'liborius'], [549, 2649, 'liborius', 290], [523, 2614, 'liborius', 290], [571, 2690, 'liborius', 290],
  [594, 2731, 'liborius', 290], [605, 2773, 'liborius', 290], [617, 2816, 'liborius', 290],
  // The two combs of courts and the long row are cut up in pipeline/split_blocks.py.
  [588, 2616, 'redRow'], [615, 2621, 'redRow'], [611, 2648, 'redRow'], [637, 2655, 'redRow'], [631, 2681, 'redRow'], [655, 2690, 'redRow'],
  [647, 2714, 'redRow'], [670, 2725, 'redRow'], [659, 2750, 'redRow'], [681, 2763, 'redRow'], [669, 2787, 'redRow'], [600, 2852, 'redRow'], [673, 2840, 'redRow'],
  [372, 2664, 'oliveRow'], [396, 2709, 'oliveRow'], [415, 2760, 'oliveRow'], [428, 2814, 'oliveRow'], [438, 2875, 'oliveRow'],
  [338, 2664, 'oliveRow'], [362, 2709, 'oliveRow'], [382, 2757, 'oliveRow'], [397, 2807, 'oliveRow'], [408, 2856, 'oliveRow'], [415, 2906, 'oliveRow'],
  [485, 2825, 'oliveRow'],
  [583, 2520, 'careCourt', 90, 1], [570, 2527, 'careOctagon', 75, 1], [606, 2537, 'careCourtTower', 90, 1], [605, 2516, 'careSheet', 75, 1], [590, 2538, 'careSheet', 75, 1], [618, 2554, 'careTile', 90, 1], [634, 2563, 'careTile'],
  [555, 2581, 'wedge'], [571, 2593, 'wedgeEnd'], [670, 2532, 'teknikpark'], [673, 2447, 'scienceDark', 192, 1], [713, 2431, 'scienceBrown', 196, 1], // measured 13 m, but the game's ground is 3 m too high at the street
  [706, 2684, 'mossenSunNorth'], [723, 2725, 'mossenSunMiddle'], [736, 2767, 'mossenSunSouth'], [727, 2695, 'mossenGreen'], [742, 2739, 'mossenGreen'], [758, 2781, 'mossenSunLow'], [696, 2721.3, 'mossenCarport'], [702.4, 2744.8, 'mossenCarport'], [718.2, 2784, 'mossenCarport'],
  [451, 3113, 'yellowRow'], [423, 3088, 'yellowRow'], [394, 3064, 'yellowRow'], [367, 3041, 'yellowRow'], [339, 3019, 'yellowRow'],
  [498, 3257, 'borgen'], [492, 3153, 'emma'], [422, 3245, 'emmaBrown'], [603, 3220, 'westringLong'], [575, 3125, 'emmaBrown'],
  [569, 3185, 'westringRed'], [577, 3220, 'westringRed'], [580, 3259, 'westringRed'], [541, 3158, 'westringRed', 126],
  [344, 3182, 'wengberg'], [355, 3246, 'wengberg'], [333, 3258, 'wengberg'], [352, 3297, 'wengberg'],
  [668, 3029, 'weltzin'], [616, 3092, 'weltzin'], [634, 3070, 'weltzin'], [653, 3049, 'emma'], [271, 3259, 'roundabout'],
  [400, 2985, 'westring', 118], [429, 3009, 'westring', 118], [458, 3033, 'westring', 118], [487, 3057, 'westring', 118],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
