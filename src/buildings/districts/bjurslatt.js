// Bjurslätts Torg and the streets round it in Tolered: Arvid Lindmansgatan, Karl Staaffsgatan and the wooden houses on Gamla Björlandavägen. Fyrklöversgatan and Rågåkern: fyrklover.js.
// What each house is: Göteborgs stadsmuseum's conservation programme, part 1, pages 348 to 353. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Roofs: the city's aerial photo of 2025.
// Not known, so a guess: the colour of the plaster round the yards and west of the square and of the wooden houses.
import { LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { TOPS } from './bjurslatt-tops.js';
import { giveDoors } from './entrances.js';
import { houseAt } from './settle.js';

const TILE = { roof: 'gabled', tiles: 1 }, SLATE = ['#474a4e', '#4c4f53'];
const SOUTH = [-0.3, -0.95], NORTH = [0.3, 0.95], WEST = [-1, 0], EAST = [1, 0], DUE_SOUTH = [0, -1], RED = '#8d4f42', PALE = '#cfcdc6', PLINTH = [0.7, '#a39e92'];
/** A post-war house with gables whose chimneys, dormers and balconies stand where the aerial photo shows them. */
const ridged = (more) => ({ ...TILE, style: LAMELLA, pitch: 0.5, stack: 0, lights: 0, ...more });
/** Balconies on the south side only, at these parts of its length from west to east. */
const balconies = (col, at, more) => ({ cols: [col], every: 1, from: 0, min: 20, to: SOUTH, at, ...more });
/** The same on the walls that face `to` and are longer than `min`, shorter than `max` metres, of a house with several wings: `at` from left to right, seen from outside. */
const onWall = (to, at, min = 20, max = Infinity) => ({ cols: ['#d5d2c6'], every: 1, from: 0, to, both: 1, at, min, max });
const EIGHT = [0.06, 0.18, 0.31, 0.44, 0.56, 0.69, 0.82, 0.94];
/** A row of chimneys along the roof, see `chimneys` in suburbs.js. */
const row = (off, size, up, col, at, brick) => ({ at, off, size, up, col, brick });
/** A house on the square: yellow brick over a floor of stone. */
const onSquare = (...chimneys) => ridged({ plain: 1, walls: ['#b39c6a'], brick: 1, foot: [3.3, '#a8a396'], chimneys });

// The wooden houses of 1948: red dormers of sheet in the middle of both slopes, as in the aerial photo of 2025.
const wood = { style: WOOD, walls: ['#84483b', '#7f463a'], roof: 'gabled', pitch: 0.55, boxes: { col: '#9f574c', sill: 0.5, wide: 1 } };

const YARD = { ...TILE, style: LAMELLA, walls: ['#d9cba2', '#dcd2b4'], pitch: 0.5 };
// Doors of the four houses round yards, [x, z]: where a path ends at the wall in the aerial photo of 2025, else halfway between two stacks of balconies.
const ENTRANCES_4 = [[-2044.9, -2457.5], [-2045.9, -2445], [-2047, -2432.3], [-2048, -2419.6]];
const DOORS = [
  [-2308.6, -2464], [-2310, -2452], [-2311.4, -2440.5], [-2312.9, -2427.5], [-2280.5, -2476.8], [-2266.2, -2475.1], [-2251.8, -2473.4],
  [-2211.9, -2468], [-2213, -2455.7], [-2214.3, -2441.3], [-2215.5, -2427.3], [-2203.5, -2469.4], [-2187.9, -2468], [-2170, -2466.4], [-2275.8, -2416], [-2259.8, -2414.6], [-2245.9, -2413.4], [-2230.1, -2411.9],
  [-2130, -2461], [-2131.1, -2447.7], [-2132.3, -2434], [-2133.5, -2419.7], [-2120.3, -2462.3], [-2104.8, -2460.9], [-2087.5, -2459.4], [-2193.2, -2408.1], [-2176.8, -2406.7], [-2163.2, -2405.5], [-2147.4, -2404.2],
  ...ENTRANCES_4, [-2106.5, -2409.8], [-2091.7, -2408.6], [-2077, -2407.4],
];

export const LOOKS = {
  // The square, 1950 to 1952: yellow brick over a floor of stone with arcades, and a house of nine floors with a hipped roof of green copper.
  bjurWest: onSquare(row(0.2, [0.7, 0.4], 0.9, '#8f8b84', [0.05, 0.28, 0.49, 0.71, 0.9])),
  bjurSouth: onSquare(row(0.45, [0.35, 0.9], 0.9, '#8a5a4a', [0.08, 0.18, 0.32, 0.435, 0.56, 0.675, 0.8, 0.92], 1)),
  bjurEast: onSquare(row(0.04, [19, 0.4], 0.5, '#8d9194', [0.56]), row(-0.3, [0.8, 0.4], 0.9, '#8f8b84', [0.2, 0.8])), // a cap of sheet along the ridge
  bjurShop: { style: LAMELLA, hall: 1, plain: 1, walls: ['#a8a396'], roof: 'flat', cap: '#6d6a62' }, // one floor beside them
  bjurTower: { style: LAMELLA, plain: 1, walls: ['#b39c6a'], brick: 1, roof: 'hipped', pitch: 0.55, sheet: ['#7fae9b'] },
  // Three floors round open yards, from west to east. A stack of balconies on each side of a stairwell, where the photo shows their rails beyond the eaves; those on the first one's west side lie in shadow and are partly guessed. A stack in the same bay as a door is left out, so they stand beside those of DOORS.
  bjurYard1: { ...YARD, balcony: [onWall(WEST, [0.04, 0.188, 0.281, 0.374, 0.46, 0.561, 0.646, 0.747, 0.825]), onWall(DUE_SOUTH, [0.092, 0.168, 0.373, 0.447, 0.652, 0.73, 0.932])] },
  bjurYard2: { ...YARD, balcony: [
    onWall(WEST, [0.074, 0.185, 0.272, 0.459, 0.531, 0.728, 0.845, 0.914]),
    onWall(DUE_SOUTH, [0.064, 0.251, 0.345, 0.595, 0.667, 0.943], 20, 57), // the north wing, to the yard
    onWall(DUE_SOUTH, [0.102, 0.211, 0.355, 0.466, 0.592, 0.691, 0.837, 0.939], 57), // the south wing, to the street
  ] },
  bjurYard3: { ...YARD, balcony: [
    onWall(WEST, [0.089, 0.199, 0.285, 0.476, 0.555, 0.748, 0.859, 0.932]),
    onWall(DUE_SOUTH, [0.089, 0.277, 0.348, 0.619, 0.692, 0.959], 20, 57),
    onWall(DUE_SOUTH, [0.129, 0.232, 0.375, 0.475, 0.617, 0.707, 0.84, 0.948], 57),
  ] },
  // Only two stacks, at the south end of the side to the street, and a small gable of pale sheet over each entrance.
  bjurYard4: { ...YARD, balcony: onWall(EAST, [0.052, 0.153]), frontons: ENTRANCES_4.map(([x, z]) => ({ at: [x, -z], bays: 1, gable: [[1, 0], [0, 1.4]], deep: 2.4, sheet: '#d3d2cc' })) },
  bjurSlab: { style: LAMELLA, walls: ['#ddd4bc', '#d8cda9', '#e0dbcb'], foot: PLINTH, ...TILE, pitch: 0.5 },
  // Arvid Lindmansgatan 2 and 4: one long balcony on each floor for every stairwell (their roofs of glass are left out), three wide caps of sheet south of the ridge of the first; the second got new tiles.
  bjurLong: ridged({ walls: ['#ddd4bc'], foot: PLINTH, balcony: balconies('#d5d2c6', [0.09, 0.14, 0.2, 0.44, 0.5, 0.56, 0.75, 0.81, 0.86], { wide: 1 }), chimneys: [row(-0.1, [2.1, 0.45], 0.7, '#b9c4c0', [0.17, 0.5, 0.83])] }),
  bjurLong2: ridged({ walls: ['#d8cda9'], foot: PLINTH, balcony: balconies('#d5d2c6', [0.09, 0.2, 0.42, 0.53, 0.75, 0.86]), chimneys: [row(-0.12, [0.45, 0.4], 0.9, RED, [0.25, 0.76, 0.8], 1), row(-0.3, [0.3, 0.3], 0.8, '#5b5450', [0.88])] }),
  // Lofts made into flats later: wide dormers of pale sheet.
  bjurLoft: ridged({ walls: ['#e0dbcb'], foot: PLINTH, pitch: 0.7, plain: 1, boxes: { col: '#cfc6b4', sill: 0.8, at: [0.18, 0.82], wide: 4, to: NORTH }, chimneys: [row(-0.25, [1, 0.7], 0.8, PALE, [0.53])] }),
  bjurLofts: ridged({
    walls: ['#ddd4bc'], foot: PLINTH, pitch: 0.7, plain: 1,
    boxes: [
      { at: [0.28, 0.4, 0.61, 0.73], wide: 4, to: NORTH },
      { at: [0.095, 0.91], wide: 2, to: NORTH },
      { at: [0.14, 0.22, 0.47, 0.54, 0.785, 0.865], wide: 2, to: SOUTH },
    ].map((set) => ({ col: '#8d9da3', sill: 0.7, ...set })),
    chimneys: [row(0.2, [0.7, 0.4], 0.8, PALE, [0.16, 0.5, 0.82])],
  }),
  bjurPoint: { style: LAMELLA, plain: 1, walls: ['#dfdacb', '#e2ddd0'], foot: PLINTH, roof: 'hipped', pitch: 0.5 }, // six houses of three floors, plastered
  // The three trial houses of 1951. Malmö's: yellow brick, a steep roof with dormers. Stockholm's and Gothenburg's: yellow roughcast.
  malmoHouse: ridged({
    walls: ['#b89f68'], brick: 1, pitch: 0.95, felt: '#e8a67e', dormers: 'gables', balcony: balconies('#c4c1b8', [0.03, 0.2, 0.42, 0.58, 0.81, 0.97]),
    boxes: { col: PALE, sill: 2.6, at: [0.3, 0.7], wide: 1, to: NORTH },
    chimneys: [row(0.3, [0.3, 0.75], 1, RED, [0.26, 0.34, 0.66, 0.74], 1), row(0, [0.35, 0.45], 1.2, RED, [0.38, 0.6], 1)],
  }),
  stockholmHouse: ridged({
    walls: ['#d9bf7c'], balcony: balconies('#cfcfc6', EIGHT),
    chimneys: [row(0.3, [0.4, 0.8], 1.1, RED, [0.14, 0.28, 0.51, 0.885, 0.975], 1), row(0.3, [0.4, 0.8], 1.1, PALE, [0.75]), row(-0.05, [0.6, 0.6], 1, PALE, [0.155, 0.865])],
  }),
  gothenburgHouse: ridged({
    walls: ['#d9bf7c'], balcony: balconies('#cfcfc6', EIGHT),
    chimneys: [row(0.35, [0.3, 0.9], 1.1, RED, [0.07, 0.22, 0.31, 0.46, 0.55, 0.7, 0.785, 0.93], 1), row(0, [0.35, 0.35], 0.6, PALE, [0.14, 0.39, 0.63, 0.855]), row(-0.35, [0.3, 0.3], 0.8, '#5b5450', [0.07, 0.47, 0.93])],
  }),
  // Later rows south of the street: six homes under pale sheet, and dormers of pale sheet, five on each slope.
  bjurSheet: { style: LAMELLA, plain: 1, walls: ['#d8cba6'], roof: 'gabled', pitch: 0.45, sheet: '#c3cbcc', stack: 0, chimneys: [row(-0.1, [0.5, 0.3], 0.3, '#5b6266', [0.13, 0.38, 0.62, 0.87])] },
  bjurDormers: ridged({ plain: 1, walls: ['#d8cba6'], pitch: 0.75, boxes: { col: '#d6ccb8', sill: 0.8, at: [0.2, 0.35, 0.5, 0.65, 0.81], wide: 1 }, chimneys: [row(0.15, [0.6, 0.6], 0.8, PALE, [0.28, 0.73])] }),
  bjurCare: { style: LAMELLA, fresh: 1, walls: ['#dfe0dc'], roof: 'gabled', pitch: 0.35, sheet: SLATE },
  // Ten flats of wood in two floors, 1948: upright boards with cover strips, tiles.
  bjurWood: { ...wood, boxes: { ...wood.boxes, at: [0.3, 0.39, 0.61, 0.7] } },
  bjurWoodShort: { ...wood, boxes: { ...wood.boxes, at: [0.43, 0.56] } },
};

// A point inside each house (metres east and north), its look, its height in metres where the map's is not used.
const HOUSES = [
  [-2401, 2512, 'bjurTower'], // Karl Staaffsgatan 12
  [-2415, 2475, 'bjurWest'], [-2387, 2445, 'bjurSouth'], [-2340, 2470, 'bjurEast'], [-2330, 2477, 'bjurShop'], [-2342, 2436, 'bjurShop'], // Bjurslätts Torg, Arvid Lindmansgatan 15
  [-2304, 2446, 'bjurYard1'], // Karl Staaffsgatan 8A
  [-2221, 2446, 'bjurYard2'], // Arvid Lindmansgatan 7A
  [-2139, 2439, 'bjurYard3'], // Arvid Lindmansgatan 5A
  [-2054, 2437, 'bjurYard4'], // Arvid Lindmansgatan 3A
  [-2403, 2262, 'bjurCare'],
  [-2474, 2322, 'bjurWood'], // Gamla Björlandavägen 111A
  [-2506, 2337, 'bjurWood'], // Gamla Björlandavägen 113A
  [-2537, 2350, 'bjurWood'], // Gamla Björlandavägen 115A
  [-2599, 2389, 'bjurWoodShort'], // Gamla Björlandavägen 119A
  [-2567, 2371, 'bjurWoodShort'], // Gamla Björlandavägen 117A
  [-2133, 2368, 'malmoHouse'], [-2096, 2362, 'malmoHouse'], // Arvid Lindmansgatan 10A
  [-2199, 2373, 'stockholmHouse'], // Arvid Lindmansgatan 12A
  [-2278, 2381, 'gothenburgHouse'], // Arvid Lindmansgatan 14A
  [-1915, 2350, 'bjurLong'], // Arvid Lindmansgatan 2A
  [-1987, 2357, 'bjurLong2'], // Arvid Lindmansgatan 4A
  [-2354, 2389, 'bjurLoft'], // Klövervallsgatan 3A
  [-2522, 2462, 'bjurLofts'], // Arvid Lindmansgatan 20A
  [-2459, 2472, 'bjurSlab'], // Arvid Lindmansgatan 17A
  [-2446, 2533, 'bjurSlab'], [-2480, 2516, 'bjurSlab'], [-2520, 2500, 'bjurSlab'], // Arvid Lindmansgatan 19
  [-2240, 2552, 'bjurPoint'], [-2201, 2545, 'bjurPoint'],
  [-2053, 2517, 'bjurPoint'], // Scholandersgatan 2
  [-2128, 2531, 'bjurPoint'],
  [-2165, 2538, 'bjurPoint'],
  [-2091, 2524, 'bjurPoint'], // Scholandersgatan 4
  [-2048, 2332, 'bjurSheet'], // Arvid Lindmansgatan 6 E
  [-2044, 2365, 'bjurDormers'], // Arvid Lindmansgatan 6A
];

const GABLED = ['stockholmHouse', 'gothenburgHouse', 'bjurLoft', 'bjurLofts'];
const NO_PANES = ['bjurYard1', 'bjurYard2', 'bjurYard3', 'bjurYard4', 'bjurPoint'];
const TOPPED = ['malmoHouse', ...NO_PANES]; // what stands on their roofs: bjurslatt-tops.js

export function settle(buildings) {
  const placed = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (GABLED.includes(b.look)) b.rs = 'gabled'; // the map says hipped, the aerial photo gabled
    if (b.look === 'malmoHouse') b.rc = LOOKS.malmoHouse.felt; // settlePostwar() leaves the colour of the map
    if (TOPPED.includes(b.look)) b.tops = houseAt(TOPS, b.r[0])?.[2];
    if (NO_PANES.includes(b.look)) b.panes = ''; // what the photo shows, nothing left to chance
  }
  giveDoors(buildings, DOORS.flat());
  return placed;
}
