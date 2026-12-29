// Mölndalsvägen from the motorway junction at Sankt Sigfridsgatan down to the city's border: works of the 1940s, offices and blocks of flats of after 2000.
// Walls after street photos of 2022 to 2025, roofs after the city's aerial photo of 2025; see docs/reference/molndalsvagen.md, also for what is a guess.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const EAST = [0.95, 0.33], WEST = [-0.95, -0.33], SOUTH = [0.35, -0.94]; // the street runs south-south-east
const TAR = '#4f545a', SLATE = '#5c6670', BRICK = '#7c4a3b', BRICK_RED = '#875444', WOOD = '#c9b08a';

const modern = (wall, felt, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', felt, cap: felt, board: 0.35, ...more });
const wing = (wall, more) => modern(wall, undefined, { roof: 'gabled', pitch: 0.2, sheet: '#737c80', ...more });
const rail = (colour, every, to) => ({ cols: [colour], every, to, min: 6 });

export const LOOKS = {
  // Two blocks round gardens: pale panels. Low ridges under grey sheet on the wings of the northern one, wooden balconies towards the garden or south, glass ones on the western street; sedum on the house in it.
  mileWing: wing('#cfcfc7', { plain: 1, foot: [3.4, '#8a8c8b'], balcony: rail(WOOD, 2, SOUTH) }),
  mileWingEast: wing('#cfcfc7', { plain: 1, foot: [3.4, '#8a8c8b'], balcony: rail(WOOD, 2, WEST) }),
  mileWingWest: wing('#b9bcba', { foot: [3.4, '#6f7473'], balcony: [rail('#c4cdcf', 2, WEST), rail(WOOD, 2, EAST)] }),
  mileGardenHouse: modern('#cfcfc7', '#94803f', { plain: 1, planted: 1, cap: '#c9c8c2', balcony: rail(WOOD, 2, SOUTH) }),
  mileYard: modern('#c3c2ba', '#66757f', { foot: [3.4, '#777a79'], balcony: rail('#b9bfc0', 3, WEST) }),
  // Three works along the tramway: shops in orange brick under red tiles; red-brown brick under green copper; a dark new one.
  mileTiles: { style: LAMELLA, walls: ['#96573f'], brick: 1, plain: 1, roof: 'hipped', tiles: 1, felt: '#b4574a', dormers: 1, foot: [4, '#8b513c', 1] },
  mileCopper: { style: LAMELLA, walls: ['#74493b'], brick: 1, tight: 1, plain: 1, roof: 'hipped', pitch: 0.12, sheet: '#7fb3a2' },
  mileDark: { style: LAMELLA, walls: ['#45403d'], brick: 1, fresh: 1, tight: 1, plain: 1, roof: 'flat', felt: '#7a6348', cap: '#2d2c2c', board: 0.5 },
  // Three offices like a comb: bands of grey sheet and glass, the ends clad in black.
  mileBlack: { style: MODERN, seed: 80, walls: ['#8f9496'], roof: 'flat', felt: TAR, cap: '#2b2d2f', board: 0.6, gable: '#505458', foot: [2.4, '#505458'], bands: { col: '#c4c6c5', from: 0, to: 0.36, fronts: 1 } },
  // Between them and the street two low floors of white sheet, shops, with a car park on the roof.
  mileLow: { style: MODERN, hall: 2, seed: 60, walls: ['#e0e2df'], roof: 'flat', felt: '#767b80', cap: '#e6e7e4', board: 0.7 },
  // The long block at the crossing: pale brick, some of it laid as a lattice, and an ochre floor on top.
  mileLattice: modern('#b1a28d', TAR, { brick: 1, plain: 1, foot: [4, '#4a4643', 1], set: [3, 0.12, '#b98d45'], fields: { col: '#8e8172', at: [[0.18, 0.3], [0.45, 0.57], [0.72, 0.84]] } }),
  mileCream: modern('#d9d4c6', TAR, { balcony: rail('#d5d6d2', 2, SOUTH) }),
  mileWhite: { style: LAMELLA, fresh: 1, walls: ['#e0dfda'], roof: 'gabled', felt: '#4b4f55', plain: 1 },
  mileWhiteSouth: { style: LAMELLA, fresh: 1, walls: ['#e0dfda'], roof: 'gabled', felt: '#565c63', balcony: rail('#e2e2de', 2, SOUTH) },
  // Works of the 1940s: red-brown brick, windows in even rows, tiles with dormers.
  mileBrick: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, roof: 'hipped', tiles: 1, felt: '#a8604f', foot: [4, '#6a4034', 1] },
  mileBrickOrange: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, roof: 'hipped', tiles: 1, felt: '#cc7a4c', foot: [4, '#6a4034', 1] },
  mileBrickStair: { style: LAMELLA, walls: [BRICK], brick: 1, tight: 1, plain: 1, roof: 'hipped', pitch: 0.5, sheet: '#8fb8a6' },
  mileBrickTan: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, roof: 'hipped', tiles: 1, felt: '#d2b48e', foot: [4, '#6a4034', 1] },
  // White uprights with green panels under every window.
  mileGreen: { style: MODERN, seed: 80, walls: ['#d9dcd9'], roof: 'flat', felt: TAR, cap: '#dfe0dc', board: 0.5, bands: { col: '#48605c', from: 0, to: 0.36 }, set: [3, 2, '#8d9498'] },
  mileGreenBack: { style: MODERN, seed: 81, walls: ['#b98a6c'], roof: 'flat', felt: '#6d716c', cap: '#c9c8c2', board: 0.3 },
  // Flats in four slabs beside the river: white, the southern one with balconies edged in blue.
  mileRiver: modern('#e3e3dd', SLATE, { balcony: rail('#d8e0e3', 2, WEST) }),
  mileRiverSouth: modern('#e3e3dd', SLATE, { balcony: { ...rail('#3f7392', 2, SOUTH), cols: ['#dfe3e2', '#3f7392'] } }),
  // The office tower: bands of blue glass and white sheet; the one beside it glass, with white ends and small square windows.
  mileTower: { style: MODERN, seed: 80, walls: ['#3f6785'], roof: 'flat', felt: '#5a5f5a', cap: '#dcdfe0', board: 0.8, bands: { col: '#dadddd', from: 0, to: 0.4 },
    // Solar cells, the plant room and what stands beside it: aerial photo of 2025, moved back by the 6 m that so high a roof leans in it.
    solar: { at: [[2145.9, 2608, 2148.9, 2615.5, 12], [2158, 2618.3, 2159.7, 2622.6, 6.6], [2161.2, 2627.3, 2166.4, 2641, 7], [2154.5, 2636.8, 2156.5, 2642, 10]] },
    works: [{ at: [2145.2, 2623.6, 2153.6, 2620.6, 2156.8, 2629.2, 2148.4, 2632.3], skin: 'dark', walls: 3 }, { at: [2145.4, 2619.8, 2158.6, 2614.8, 2159.4, 2617, 2146.2, 2622], skin: 'white', walls: 1.2 }] },
  // The part of 30 m round it: sedum on the roof, a terrace of pale planks in the west.
  mileTowerLow: { style: MODERN, seed: 80, walls: ['#3f6785'], roof: 'flat', felt: '#6b6440', cap: '#dcdfe0', board: 0.8, bands: { col: '#dadddd', from: 0, to: 0.4 },
    planted: 1, works: [{ at: [2137.8, 2632.6, 2145, 2629.9, 2150.9, 2646.4, 2143.6, 2649.2], skin: 'timber', walls: 0.95 }] }, // this roof has no parapet, and works start 0.7 m under the eaves
  mileTowerHall: { style: MODERN, seed: 80, walls: ['#3f6785'], roof: 'flat', felt: '#6b6440', cap: '#dcdfe0', board: 0.8, hall: 2 },
  // The low link between the two offices, under pale slabs.
  mileLink: { style: MODERN, hall: 1, seed: 60, walls: ['#56707a'], roof: 'flat', felt: '#b3a78f', cap: '#8f9394', board: 0.3, noPlant: 1 },
  mileGlass: { style: MODERN, seed: 60, walls: ['#56707a'], roof: 'flat', felt: '#8b8d8c', cap: '#dcdcd6', board: 0.8,
    tower: { ring: [2072, -2641.5, 2115, -2626, 2118, -2635, 2075.5, -2651.5], h: 43.5, wall: '#55595a', cap: '#55595a', deck: '#77704e', blind: 1, noPlant: 1 } }, // a raised strip under plants; how much higher it is: a guess
  // Between the road bridge and Almedalsvägen, always in the bridge's shade: a hall under blue-grey sheet. Its walls are a guess.
  mileByBridge: { style: INDUSTRY, walls: ['#6d7a82'], roof: 'flat', felt: '#5f7180', cap: '#8b979d', board: 0.4, noPlant: 1 },
  mileYellow: { style: MODERN, seed: 80, walls: ['#b8954a'], roof: 'flat', felt: '#7e8283', cap: '#c3a458' },
  // The works by the river: two floors of red brick with rows of windows round four light wells, and long halls behind, each under a ridge of its own.
  mileWorks: { style: MODERN, seed: 40, hall: 2, walls: ['#96543f'], brick: 1, roof: 'flat', felt: '#565c60', cap: '#6f8f82', board: 0.5 },
  // Its front to the river, on the photo in the city museum's book: the windows of both floors in bands, a third floor between and west of the light wells (its place: the edges of the roofs in the city's base map), copper gone green
  // along every roof. The strip of one floor before it: pipeline/blocks/grafiska_vagen.py; porch and awnings: features/landmarks/krokslatt-printers.js.
  milePrinters: { style: MODERN, seed: 58, hall: 2, walls: ['#96543f'], brick: 1, roof: 'flat', felt: '#565c60', cap: '#86b7a2', board: 0.35, noPlant: 1, bands: { col: '#96543f', blank: 1, ground: 1, from: 0, to: 0.38 },
    tower: { ring: [2217.7, -3052.2, 2231.8, -3089.6, 2242.5, -3085.6, 2238.3, -3074.5, 2257.1, -3067.4, 2252.2, -3054.7, 2233.6, -3061.7, 2228.4, -3048.2], h: 9.6, style: MODERN, seed: 58, brick: 1, wall: '#96543f', cap: '#86b7a2', deck: '#565c60', noPlant: 1 },
    works: [[2240.2, 3094.2, 2261.3, 3087.1, 2263.5, 3093.5, 2242.5, 3101.6], [2256.3, 3135.6, 2277.3, 3128.5, 2279.6, 3134.5, 2258.5, 3142.2]].map((at) => ({ at, skin: 'dark', walls: 1.9 })) },
  milePrintersFront: { style: MODERN, seed: 58, hall: 1, walls: ['#96543f'], brick: 1, bands: { col: '#96543f', blank: 1, ground: 1, from: 0, to: 0.34 }, roof: 'flat', felt: '#565c60', cap: '#86b7a2', board: 0.35, noPlant: 1 },
  mileHall: { style: MODERN, seed: 40, hall: 1, walls: ['#96543f'], brick: 1, roof: 'gabled', pitch: 0.24, sheet: '#4a5054' },
  // The broad gutters between the halls: grey sheet, by the southern ones green copper.
  mileGutter: { style: MODERN, seed: 41, hall: 1, walls: ['#96543f'], brick: 1, roof: 'flat', felt: '#8d9294', cap: '#7f8486' },
  mileGutterGreen: { style: MODERN, seed: 41, hall: 1, walls: ['#96543f'], brick: 1, roof: 'flat', felt: '#a3c2b4', cap: '#9dbcae' },
  // The bent row under the wood: white walls, orange tiles; its dormers stand in krokslatt-roofs.js.
  // Its garden side as the aerial photo shows it: white, nine stacks of balconies; the length tells the walls apart, 16.9, 29 and 27.7 m.
  mileBent: { style: LAMELLA, walls: ['#e6e4de'], plain: 1, roof: 'hipped', tiles: 1, felt: '#cf7a50', balcony: [
    [[0.2], { min: 14, max: 20 }], [[0.245, 0.475, 0.68, 0.9], { min: 28.5 }], [[0.13, 0.37, 0.575, 0.805], { min: 20, max: 28.5 }],
  ].map(([at, length]) => ({ cols: ['#a9a79c'], to: [0, -1], every: 1, from: 0, at, ...length })) },
  // On the hill west of the tramway: four floors under brown tiles, and low wings of one floor under slate grey sheet. The colour of the walls is a guess.
  mileHillHigh: { style: LAMELLA, walls: ['#ddd2bb'], plain: 1, roof: 'gabled', tiles: 1, felt: '#a5694c' },
  mileHillLow: { style: LAMELLA, walls: ['#ddd2bb'], plain: 1, roof: 'gabled', pitch: 0.2, sheet: '#56636d' },
  mileHillLink: { style: LAMELLA, walls: ['#ddd2bb'], plain: 1, roof: 'flat', felt: '#56636d' },
  // The upper car park on the slope behind Krokslätts Parkgata: closed walls of concrete, the tarmac level with the hill.
  mileUpperDeck: { style: MODERN, walls: ['#a3a19a'], gable: '#a3a19a', blind: 1, roof: 'flat', felt: '#8f8c86', cap: '#b3b0a8', board: 0.9 },
  // The gearbox factory on Nellickevägen: red brick under red tiles, bare grey plaster on the gable; a low front along the river with a pale band of windows; the hall behind.
  mileGearHead: { style: LAMELLA, walls: [BRICK_RED], brick: 1, tight: 1, plain: 1, roof: 'hipped', tiles: 1, felt: '#b4704a', foot: [3.6, '#7d4c3e', 1] },
  mileGearLong: { style: LAMELLA, walls: [BRICK_RED], brick: 1, tight: 1, plain: 1, roof: 'gabled', tiles: 1, felt: '#b4704a', gable: '#8f8c86' },
  mileGearFront: { style: MODERN, seed: 40, hall: 2, walls: [BRICK_RED], brick: 1, roof: 'flat', felt: '#7a8186', cap: '#96574b', board: 0.5, bands: { col: '#d8d3ca', from: 0, to: 0.3 } },
  mileGearHall: { style: MODERN, seed: 40, hall: 2, walls: [BRICK_RED], brick: 1, roof: 'flat', felt: '#667079', cap: '#70777c', board: 0.4 },
  // Car dealers: bands of white sheet over glass.
  mileCars: { style: MODERN, hall: 2, seed: 60, walls: ['#cfd2d2'], roof: 'flat', felt: '#737c84', cap: '#dfe1e0', board: 0.9 },
  mileCarsDark: { style: MODERN, hall: 1, seed: 60, walls: ['#33373a'], roof: 'flat', felt: '#768491', cap: '#2c2f31', board: 1 },
};

const HOUSES = [
  [1916, 2644, 'mileWing'], [1954, 2690, 'mileWingEast'], [1937, 2660, 'mileWingEast'], [1903, 2694, 'mileWingWest'], [1936, 2716, 'mileWing'], [1920, 2680, 'mileGardenHouse'], [1937, 2766, 'mileYard'], [1961, 2758, 'mileYard'],
  [1984, 2679, 'mileTiles'], [2002, 2730, 'mileCopper'], [2012, 2781, 'mileDark'],
  [1995, 2822, 'mileBlack'], [2002, 2853, 'mileBlack'], [2018, 2882, 'mileBlack'],
  [2079, 2962, 'mileLattice'], [2018, 2950, 'mileCream'],
  [2020, 3014, 'mileWhite'], [2038, 2992, 'mileWhite'], [2066, 2996, 'mileWhite'], [2054, 3032, 'mileWhiteSouth'],
  [2117, 3071, 'mileBrick'], [2146, 3120, 'mileBrickOrange'], [2142, 3121, 'mileBrickStair'], [2110, 3095, 'mileBrick'], [2066, 3114, 'mileBrickTan'],
  [2170, 3181, 'mileGreen'], [2162, 3193, 'mileGreenBack'],
  [2091, 2678, 'mileRiver'], [2093, 2724, 'mileRiver'], [2136, 2695, 'mileRiver'], [2132, 2726, 'mileRiverSouth'],
  [2155, 2626, 'mileTower'], [2151, 2634, 'mileTowerLow'], [2161, 2657, 'mileTowerHall'], [2127, 2619, 'mileLink'], [2093, 2638, 'mileGlass'], [2176, 2702, 'mileYellow'], [2159, 2580, 'mileByBridge'],
  [2031, 2843, 'mileLow'], [1509, 2889, 'mileUpperDeck'],
  [2249, 3080.5, 'milePrinters'], [2239.5, 3117.2, 'milePrintersFront'], [2347, 2994, 'mileWorks'], [2285, 2985, 'mileWorks'], [2253, 2990, 'mileWorks'],
  [2290, 3001, 'mileHall'], [2298, 3022, 'mileHall'], [2304, 3043, 'mileHall'], [2301, 3068, 'mileHall'], [2306, 3113, 'mileHall'], [2299, 3094, 'mileHall'], [2314, 3132, 'mileHall'],
  [2287, 2990, 'mileGutter'], [2294, 3011, 'mileGutter'], [2301, 3032, 'mileGutter'], [2298, 3057, 'mileGutter'], [2292, 3083, 'mileGutterGreen'], [2303, 3103, 'mileGutterGreen'], [2310, 3124, 'mileGutterGreen'],
  [1777, 3057, 'mileBent'], [1778, 2640, 'mileHillHigh'], [1811, 2664, 'mileHillLow'], [1781, 2676, 'mileHillLow'], [1795, 2652, 'mileHillLink'],
  [1698, 1675, 'mileGearHead'], [1704, 1703, 'mileGearLong'], [1695, 1705, 'mileGearFront'], [1747, 1697, 'mileGearHall'], [1725, 1629, 'mileGearHall'], [1756, 1648, 'mileGearHall'],
  [2167, 2791, 'mileCars'], [2172, 3278, 'mileCarsDark'],
];

/** The cars on the roof between the halls north of Krokslätts torg, off the aerial photo of 2025, for features/roof-cars.js. East and north, in metres.
 * `rise`: this house stands on the slope, so far above its lowest corner (`up` in buildings/extrude.js). */
export const CARS = [
  { way: [0.344, -0.939], cars: [[2047.9, -2826], [2050.1, -2832], [2052.1, -2837.5]] },
  { way: [0.97, 0.25], cars: [[2053.7, -2846.6], [2054.6, -2849.1], [2055.5, -2851.6]] },
  { way: [0.3, -0.95], cars: [[2025.7, -2831], [2023.7, -2832.3]] },
  { way: [0.94, 0.342], cars: [[2038, -2849.3], [2043, -2847.6], [2028, -2853]] },
].map((row) => ({ on: [2050, -2835], rise: 3.98, ...row }));

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
