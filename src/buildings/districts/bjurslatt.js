// Bjurslätts Torg and the streets round it in Tolered: Arvid Lindmansgatan, Karl Staaffsgatan and the wooden houses on Gamla Björlandavägen. Fyrklöversgatan and Rågåkern: fyrklover.js.
// What each house is: Göteborgs stadsmuseum's conservation programme, part 1, pages 348 to 353. Heights: eaves in the city's base map
// (docs/reference/open-geodata.md). Roofs: the city's aerial photo of 2025.
// Not known, so a guess: the colour of the plaster round the yards and west of the square and of the wooden houses.
import { LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { TOPS } from './bjurslatt-tops.js';
import { houseAt } from './settle.js';

const TILE = { roof: 'gabled', tiles: 1 }, SLATE = ['#474a4e', '#4c4f53'];
const SOUTH = [-0.3, -0.95], NORTH = [0.3, 0.95], RED = '#8d4f42', PALE = '#cfcdc6', PLINTH = [0.7, '#a39e92'];
/** A post-war house with gables whose chimneys, dormers and balconies stand where the aerial photo shows them. */
const ridged = (more) => ({ ...TILE, style: LAMELLA, pitch: 0.5, stack: 0, lights: 0, ...more });
/** Balconies on the south side only, at these parts of its length from west to east. */
const balconies = (col, at, more) => ({ cols: [col], every: 1, from: 0, min: 20, to: SOUTH, at, ...more });
const EIGHT = [0.06, 0.18, 0.31, 0.44, 0.56, 0.69, 0.82, 0.94];
/** A row of chimneys along the roof, see `chimneys` in suburbs.js. */
const row = (off, size, up, col, at, brick) => ({ at, off, size, up, col, brick });
/** A house on the square: yellow brick over a floor of stone. */
const onSquare = (...chimneys) => ridged({ plain: 1, walls: ['#b39c6a'], brick: 1, foot: [3.3, '#a8a396'], chimneys });

// The wooden houses of 1948: red dormers of sheet in the middle of both slopes, as in the aerial photo of 2025.
const wood = { style: WOOD, walls: ['#84483b', '#7f463a'], roof: 'gabled', pitch: 0.55, boxes: { col: '#9f574c', sill: 0.5, wide: 1 } };

export const LOOKS = {
  // The square, 1950 to 1952: yellow brick over a floor of stone with arcades, and a house of nine floors with a hipped roof of green copper.
  bjurWest: onSquare(row(0.2, [0.7, 0.4], 0.9, '#8f8b84', [0.05, 0.28, 0.49, 0.71, 0.9])),
  bjurSouth: onSquare(row(0.45, [0.35, 0.9], 0.9, '#8a5a4a', [0.08, 0.18, 0.32, 0.435, 0.56, 0.675, 0.8, 0.92], 1)),
  bjurEast: onSquare(row(0.04, [19, 0.4], 0.5, '#8d9194', [0.56]), row(-0.3, [0.8, 0.4], 0.9, '#8f8b84', [0.2, 0.8])), // a cap of sheet along the ridge
  bjurShop: { style: LAMELLA, hall: 1, plain: 1, walls: ['#a8a396'], roof: 'flat', cap: '#6d6a62' }, // one floor beside them
  bjurTower: { style: LAMELLA, plain: 1, walls: ['#b39c6a'], brick: 1, roof: 'hipped', pitch: 0.55, sheet: ['#7fae9b'] },
  bjurYard: { ...TILE, style: LAMELLA, walls: ['#d9cba2', '#dcd2b4'], pitch: 0.5 }, // three floors round open yards
  bjurSlab: { style: LAMELLA, walls: ['#ddd4bc', '#d8cda9', '#e0dbcb'], foot: PLINTH, ...TILE, pitch: 0.5 },
  bjurZigzag: { style: LAMELLA, plain: 1, brick: 1, walls: ['#b98f7c'], felt: '#b8694f', foot: PLINTH, ...TILE, pitch: 0.5, balcony: { cols: ['#d5d2c6'], every: 4, from: 0, to: [0.7, -0.7] } },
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
    ].map((set) => ({ col: '#bcc3c3', sill: 0.7, ...set })),
    chimneys: [row(0.2, [0.7, 0.4], 0.8, PALE, [0.16, 0.5, 0.82])],
  }),
  bjurPoint: { style: LAMELLA, plain: 1, walls: ['#dfdacb', '#e2ddd0'], foot: PLINTH, roof: 'hipped', pitch: 0.5 }, // six houses of three floors, plastered
  // The three trial houses of 1951. Malmö's: yellow brick, a steep roof with dormers. Stockholm's and Gothenburg's: yellow roughcast.
  malmoHouse: ridged({
    walls: ['#b89f68'], brick: 1, pitch: 0.95, dormers: 'gables', balcony: balconies('#c4c1b8', [0.03, 0.2, 0.42, 0.58, 0.81, 0.97]),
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
  [-2304, 2446, 'bjurYard'], // Karl Staaffsgatan 8A
  [-2221, 2446, 'bjurYard'], // Arvid Lindmansgatan 7A
  [-2139, 2439, 'bjurYard'], // Arvid Lindmansgatan 5A
  [-2054, 2437, 'bjurYard'], // Arvid Lindmansgatan 3A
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
  [-2592.5, 2548, 'bjurZigzag'], // beyond the edge of the map; the three behind it are in biskopsgarden.js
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

export function settle(buildings) {
  const placed = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (GABLED.includes(b.look)) b.rs = 'gabled'; // the map says hipped, the aerial photo gabled
    if (b.look === 'bjurYard' || b.look === 'bjurPoint') { b.tops = houseAt(TOPS, b.r[0])?.[2]; b.panes = ''; } // what the photo shows, nothing left to chance
  }
  return placed;
}
