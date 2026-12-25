// Gamlestaden: the office and the homes at Gamlestads torg, the homes round Holländareplatsen, SKF's old factory along Artillerigatan and two of its houses south of the Säveån, docs/reference/gamlestaden.md.
// The textile mill, SKF's office slab and Gamlestads torg's tower and library are landmarks of their own. Heights are in the map, measured, except at Gamlestads torg.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';
import { CORNER_ROOF, EAST_ROOF, HALL_ROOF, SAW_ROOF, TALL_ROOF } from './skf-roofs.js';

const RED = ['#96584a', '#9a5d4c']; // SKF's red-brown brick
const SLATE = ['#565d62', '#5c6367']; // grey-blue felt, off the city's aerial photo of 2025; shows only where the map has no roof colour of its own
const slab = (wall) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', tiles: 1 });
const brick = (walls, more) => ({ style: LAMELLA, plain: 1, walls, brick: 1, roof: 'flat', ...more });
const STREET = [-0.3717, 0.9284], YARD = [0.3717, -0.9284], SIDE = [0.9284, 0.3717]; // the ways the fronts of SKF's works face, [east, north]
const works = (more) => ({ kind: 'works', to: STREET, min: 8, wall: RED[0], sash: '#6f3a40', ...more });
/** The plain side of SKF's works: windows in pairs under a pale frame, on `rows` floors. */
const plainSide = (rows, to = YARD, wall = RED[0]) => ({ kind: 'grid', to, min: 6, wall, brick: 1, every: 3.1, pair: 1.35, w: 1.05, h: 2.1, frame: '#c9bda6', bars: 2, only: [0, rows] });
const IVORY = { style: LANDSHOVDING, walls: ['#d8d1bd', '#dbd7ca', '#d3cbb4'], seed: 217, roof: 'gabled', tiles: 1 };

// Gamlestads torg, 2018 to 2024: dark felt, dark bars, and a ground floor of glass on every side.
const ROUND = [[1, 0], [0, 1], [-1, 0], [0, -1]], BARS = '#2f3335', DARK = '#3b3f42', WINE_SHEET = '#6b4640', ATTIC = 3.9;
const glassFoot = (h, canopy) => ({ to: ROUND, min: 5, h, canopy, portal: null, frame: '#4d5557' });
const torg = (wall, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], glazed: 1, balcony: { cols: [BARS], every: 2, from: 0, min: 6 }, shop: glassFoot(2.75, wall), ...more });
const river = (wall) => torg(wall, { roof: 'gabled', ridge: [-0.3, 0.95], pitch: 0.7, sheet: DARK, soffit: DARK });
const bricks = (yard) => torg('#8f5245', { hall: 8, brick: 1, roof: 'flat', cap: DARK, deck: [DARK], clad: { col: '#cfc8bb', faces: [{ to: yard }] } });

export const LOOKS = {
  // Three-storey blocks of 1915 to 1930 under tiles, most in new cladding since the 1980s. gamWhite has none of the brick ground floor left.
  gamWhite: { ...slab('#dcdad2'), felt: '#b8593c' }, // orange-red tiles
  gamIvory: IVORY, // boards still on the oldest corner
  gamIvoryOrange: { ...IVORY, felt: '#b8653f' }, // the same under orange tiles
  gamCream: slab('#d3c49b'), gamYellow: slab('#ccb06c'),
  gamNew: { style: LAMELLA, walls: ['#857a70'], roof: 'flat', deck: ['#5f676c'] }, // brown-grey, balconies all round
  gamHigh: { style: LAMELLA, walls: ['#dcdcd8'], roof: 'flat' },
  gamShop: { style: LAMELLA, plain: 1, walls: ['#cbc4b6'], roof: 'flat', felt: '#a8604f', hall: 1 }, // one floor under a red flat roof
  masen: { style: WOOD, walls: ['#dfdcd2'], roof: 'hipped', tiles: 1 }, // the pharmacy Måsen, 1925: white boards, a steep hipped roof
  // By the river, two houses in one: each half in a colour of its own, the link between them dark.
  torgLime: river('#c3c895'), torgWine: river('#653a3c'), torgOrange: river('#94613a'), torgWhite: river('#cfd3d6'),
  torgLink: { style: LAMELLA, fresh: 1, plain: 1, walls: [DARK], roof: 'flat', cap: DARK, deck: [DARK], shop: glassFoot(2.75, DARK) },
  // Across the square: a dark corner with a terrace behind glass at the top, wings of red brick, pale plaster to the yard.
  torgCorner: torg('#54575a', { plain: 1, hall: 10, roof: 'flat', cap: DARK, deck: [DARK], art: [[-0.917, 0.401], [-0.722, -0.694]].map((to) => ({ kind: 'grid', to, wall: '#54575a', every: 20, w: 10, h: 2.3, frame: DARK, bars: 6, only: [9, 10] })) }),
  torgNorth: bricks([0.917, -0.401]), torgEast: bricks([0.722, 0.694]),
  torgShed: { style: WOOD, plain: 1, walls: ['#8a6d4f'], blind: 1, gable: '#8a6d4f', roof: 'flat', deck: ['#6f7350'], hall: 1 }, // low stores in the yard under sedum
  torgHotel: { style: LAMELLA, plain: 1, fresh: 1, walls: ['#cdc8bc'], hall: 8, roof: 'flat', cap: '#b9b6ad', deck: ['#6d7174'], shop: glassFoot(2.75, '#cdc8bc') }, // a guess but for the roof
  // The office of 2024: brown brick, one wide window beside the other, and a top floor behind sloping red-brown sheet.
  torgOffice: {
    style: LAMELLA, plain: 1, fresh: 1, walls: ['#534641'], brick: 1, hall: 7, sheet: WINE_SHEET, eaves: 0, skirt: [2.4, ATTIC - 0.1, '#6e6c57'], shop: glassFoot(3.1, WINE_SHEET),
    art: [{ kind: 'grid', wall: '#534641', brick: 1, every: 5.9, w: 4.7, h: 1.95, frame: '#2b2624', bars: 5 }, { kind: 'slope', hex: WINE_SHEET, run: 2.4, rise: ATTIC, rows: 1, every: 5.9, w: 4.7, min: 5, hip: [2.4, 2.4] }],
  },
  // SKF: close rows of windows in brick.
  skfWorks: brick(RED, { deck: SLATE, hall: 4, art: [plainSide(4, STREET), plainSide(4)] }),
  // The A-works of 1909 to 1917: patterned fronts to the two streets, plain ones to the yard. The corner, a stretch of 12 m and the ends of the higher middle stand up over the roof.
  skfCorner: brick(RED, { deck: SLATE, hall: 4, art: [works({ rows: 3, up: [[25.6, 37.6, 1.2], [55.5, 60.55, 1.3]] }), works({ to: 0, near: [2714.1, 2362.8], rows: 3, min: 40, up: [[0, 5, 1.3]] }), works({ to: 0, near: [2699.7, 2403.2], min: 2, rows: 3, up: [[0, 99, 1.3]] }), plainSide(4), plainSide(4, SIDE)], works: CORNER_ROOF }),
  skfMiddle: brick(RED, { deck: SLATE, hall: 5, art: [works({ rows: 4, up: [[0, 6.2, 1], [40.4, 46.6, 1]], clock: [25.8, 27.6, 1.5, 3.5] }), plainSide(5)],
    tower: { ring: [2776.22, 2427.89, 2782.72, 2430.5, 2780.11, 2436.99, 2773.62, 2434.39], h: 31, wall: RED[0], gable: RED[0], brick: 1, blind: 1, noPlant: 1, cap: '#8d877c' } }),
  skfEast: brick(['#a0614c'], { deck: SLATE, hall: 5, art: [works({ wall: '#a0614c', rows: 4 }), plainSide(5, YARD, '#a0614c')], works: EAST_ROOF }),
  // The K-works, 1937 to 1943: red piers and wide windows to the street, white with upright red stripes to the yard.
  skfTall: { style: LAMELLA, plain: 1, walls: ['#d9d4c7'], roof: 'flat', deck: SLATE, hall: 6, works: TALL_ROOF, art: [
    { kind: 'grid', to: STREET, wall: '#8a4a40', brick: 1, every: 2.9, w: 2.2, h: 2.7, frame: '#6b3038', bars: 3, pier: '#7f443b', only: [0, 6] },
    { kind: 'grid', to: YARD, wall: '#d9d4c7', every: 2.85, w: 2.3, h: 2.3, frame: '#e8e4d8', bars: 3, only: [0, 6] }, { kind: 'stripes', to: YARD, hex: '#96423a', every: 5.7, w: 0.75 }] },
  skfHall: brick(RED, { deck: SLATE, hall: 1, works: HALL_ROOF }),
  skfTwo: brick(RED, { deck: SLATE, hall: 2 }),
  skfSaw: brick(RED, { deck: SLATE, hall: 2, works: SAW_ROOF }),
  skfOffice1913: brick(['#7f5444'], { roof: 'hipped', tiles: 1 }),
  skfPorch: brick(['#7f5444'], { deck: SLATE, hall: 1, stack: 0 }), // the low strip along the south side of that office
  skfOffice1954: brick(['#a98f62'], { deck: SLATE }),
  skfLab: brick(['#80594a'], { roof: 'hipped', tiles: 1, hall: 2 }), // 1915: two floors under a big tiled roof
  skfD: brick(RED, { deck: SLATE, hall: 3 }), // 1944 to 1953, south of the river: torpa.js builds on this look and on skfDark
  skfHealth: brick(RED, { roof: 'gabled', sheet: '#8aa08c' }), // 1949, green sheet
  skfDark: { style: MODERN, walls: ['#4d3c35'], roof: 'flat', deck: SLATE },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2300, -2244, 'torgLime'], [2314, -2249, 'torgWine'], [2332, -2256, 'torgOrange'], [2346, -2260, 'torgLime'], [2364, -2267, 'torgWhite'], [2378, -2270, 'torgLime'], // Gamlestads torg: by the river
  [2307, -2247, 'torgLink'], [2339, -2258, 'torgLink'], [2371, -2269, 'torgLink'],
  [2322, -2338, 'torgCorner'], [2331, -2361, 'torgNorth'], [2332, -2326, 'torgEast'], [2347, -2346, 'torgShed', 28], [2351, -2331, 'torgShed', 28], [2348, -2356, 'torgShed', 28],
  [2302, -2388, 'torgOffice', 250], [2367, -2355, 'torgHotel', 240],
  [2684, -2512, 'gamWhite'], [2603, -2465, 'gamIvory'], [2502, -2552, 'gamIvoryOrange'], [2507, -2484, 'gamIvoryOrange'], // the blocks round their yards
  [2606, -2520, 'gamYellow'], [2778, -2502, 'gamCream'], [2648, -2517, 'gamNew'], [2898, -2549, 'gamHigh'], [2816, -2518, 'gamShop'],
  [2496, -2291, 'masen'],
  [2732, -2377, 'skfCorner'], [2783, -2428, 'skfMiddle'], [2840, -2450, 'skfEast'], [2911, -2478, 'skfTall'], [3034, -2526, 'skfWorks'], [3093, -2471, 'skfTwo'], // along Artillerigatan
  [2873, -2391, 'skfHall'], [2937, -2410, 'skfSaw'], [2989, -2425, 'skfTwo'], [2796, -2393, 'skfOffice1913'], [2802, -2380, 'skfPorch'], [2754, -2376, 'skfOffice1954'], [2866, -2311, 'skfLab'],
  [2680, -2212, 'skfHealth'], [2662, -2122, 'skfDark'], // south of the river
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
