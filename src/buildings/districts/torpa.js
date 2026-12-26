// Torpa: the ball-bearing works south of the river with what stands on its roofs, the railway's depot and roundhouse, and Sävenäs farm.
// What is seen and what is a guess: docs/reference/torpa.md.
import { INDUSTRY, MODERN, WOOD } from '../styles.js';
import { LOOKS as WORKS } from './gamlestaden.js';
import { settleHouses } from './settle.js';
import * as roofs from './torpa-roofs.js';

// Felt as the photo shows it is darkened by the game, so these are lighter.
const GREY = '#606c74', flat = (look, felt, works) => ({ ...look, roof: 'flat', felt, ...(works && { works }) });
const YELLOW = { style: MODERN, walls: ['#c2a567'] }, BROWN = { style: MODERN, walls: ['#8f867c'], brick: 1, sheet: '#d9dddd' };

/** A hall under an arched roof of dark sheet with a long lantern on its top, whose lower part stands inside the arch. */
const arched = (pitch, at) => ({ ...YELLOW, roof: 'round', pitch, steep: 1, sheet: '#58626b', works: [{ at, skin: 'tarred', walls: 4.4, rise: 0.7 }] });

export const LOOKS = {
  torpaFarm: { style: WOOD, walls: ['#e4d3a2'], roof: 'hipped', tiles: 1 },
  torpaWing: { style: WOOD, walls: ['#e4d3a2'], roof: 'gabled' },
  torpaStore: { style: INDUSTRY, walls: ['#8f4a3c'], roof: 'gabled', sheet: '#7f5145' },
  torpaWorks: flat(WORKS.skfD, GREY, roofs.WORKS_ROOF),
  torpaHead: flat({ ...WORKS.skfDark, cap: '#dfe0dc' }, GREY, roofs.HEAD_ROOF),
  torpaWhiteHall: flat({ style: MODERN, walls: ['#cfcdc4'], cap: '#c3c7c8' }, '#e0e0e0', roofs.SOLUTION_ROOF),
  torpaOffices: flat(YELLOW, GREY), torpaRange: flat(YELLOW, GREY, roofs.RANGE_ROOF), torpaHalls: flat(YELLOW, GREY, roofs.HALLS_ROOF), torpaSouthHalls: flat(YELLOW, GREY, roofs.SOUTH_HALLS_ROOF),
  torpaRailHalls: flat(YELLOW, GREY, roofs.RAIL_HALLS_ROOF),
  torpaCoolerHouse: flat({ style: MODERN, walls: ['#cfcabb'], noPlant: 1 }, GREY, roofs.COOLER_ROOF),
  torpaClimbing: flat({ style: MODERN, walls: ['#5e342d'], seed: 60, hall: 5, noPlant: 1 }, '#707a80', roofs.CLIMBING_ROOF), // at Kristinedal, once the works' offices: glass in a grid of red sheet
  torpaTall: { ...BROWN, roof: 'hipped' }, torpaLowWing: { ...BROWN, roof: 'gabled' },
  torpaWhiteStore: flat({ style: INDUSTRY, walls: ['#a7adb0'], cap: '#e2e4e2' }, '#dcdcd6', roofs.WHITE_STORE_ROOF),
  torpaEast: flat({ style: INDUSTRY, walls: ['#a98f7f'] }, '#6b7882', roofs.EAST_ROOF),
  torpaEdge: flat({ style: INDUSTRY, walls: ['#a98f7f'] }, GREY, roofs.EDGE_ROOF),
  torpaEdgeFront: flat({ style: MODERN, walls: ['#a98f7f'], cap: '#c9cbc6' }, '#c6cac4'), torpaNorthLights: flat({ style: INDUSTRY, walls: ['#d2c9b4'], hall: 1 }, GREY, roofs.NORTH_LIGHT_ROOF),
  torpaPaleStore: flat({ style: INDUSTRY, walls: ['#cfcdbf'], noPlant: 1 }, '#c9cbbd'), torpaLoading: flat({ style: INDUSTRY, walls: ['#7f8783'], shut: 1 }, '#858d88'),
  torpaDepot: flat({ style: INDUSTRY, walls: ['#a48b82'], fields: { col: '#a9583c', at: [[0, 0.06], [0.13, 0.29], [0.36, 0.64], [0.72, 0.87], [0.94, 1]] } }, GREY, roofs.DEPOT_ROOF),
  torpaRoundhouse: flat({ style: INDUSTRY, walls: ['#8b5a48'], brick: 1 }, '#8a7f7b', roofs.ROUNDHOUSE_ROOF),
  torpaCrescent: flat({ style: MODERN, walls: ['#cbb98f'], noPlant: 1 }, GREY),
  torpaDark: flat({ style: MODERN, walls: ['#d3d0c6'] }, GREY),
  torpaArchWest: arched(0.37, [2537.1, -1964.6, 2544.7, -1934.6, 2547.2, -1935.2, 2539.6, -1965.3]), torpaArchEast: arched(0.47, [2555.5, -1969.3, 2562.4, -1942.2, 2564.9, -1942.8, 2558, -1970]),
  torpaLowShed: flat({ style: INDUSTRY, walls: ['#a3a7a6'] }, '#5a6269'),
  torpaTank: { style: INDUSTRY, walls: ['#cfcfc8'], roof: 'flat', felt: '#dedede' },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [3229, -2336, 'torpaFarm'], [3208, -2349, 'torpaWing'], [3218, -2315, 'torpaWing'], [3444, -2421, 'torpaStore'], [2584, -2200, 'torpaClimbing'],
  [2847, -2111, 'torpaWorks'], [2868, -2207, 'torpaHead'], [3173, -2163, 'torpaWhiteHall'], [3625, -2343, 'torpaEast'], [3777.8, -2397.5, 'torpaEdge'],
  [3800.8, -2325.2, 'torpaEdgeFront'], [3753.9, -2542.1, 'torpaNorthLights'], [3735.4, -2469.9, 'torpaPaleStore'], [3772.9, -2477.3, 'torpaLoading'], [3793.7, -2479.5, 'torpaLoading'],
  [3522, -2061, 'torpaDepot'], [3088, -2005, 'torpaRoundhouse'], [2969, -2091, 'torpaCrescent'], [2978.5, -2088.3, 'torpaCrescent'], [2990, -2082.9, 'torpaCrescent'], [3270, -2292, 'torpaDark'], [3274, -2260, 'torpaTank'],
  // The arched halls by the railway: pipeline/blocks/torpa_arched_halls.py
  [2530.4, -1940.4, 'torpaOffices'], [2542.5, -1948.5, 'torpaArchWest'], [2561, -1953.2, 'torpaArchEast'], [2556.4, -1927.3, 'torpaOffices'], [2558.3, -1919.6, 'torpaOffices'],
  // Two sheds under dark felt
  [2992.3, -2165.4, 'torpaLowShed'], [2952.5, -2127.3, 'torpaLowShed'],
  // The parts of pipeline/blocks/uneven_houses.py: offices and works at the main street, three houses with white roofs, the works by the railway.
  [2607.8, -2013.6, 'torpaCoolerHouse'], [2464, -2097, 'torpaRange'], [2474, -2020, 'torpaOffices'], [2527, -2123, 'torpaOffices'], [2508, -2100, 'torpaOffices'], [2532, -1998, 'torpaSouthHalls'], [2504, -2072, 'torpaHalls'],
  [2669, -2043, 'torpaTall'], [2685, -2045, 'torpaLowWing'], [2715, -2040, 'torpaWhiteStore'], [2616, -1962, 'torpaOffices'], [2662, -1948, 'torpaOffices'], [2655, -1976, 'torpaRailHalls'], [2697, -1960, 'torpaOffices'],
];

const OFFICES = new Set(['torpaHead', 'torpaDark', 'torpaCoolerHouse', 'torpaOffices']);
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (OFFICES.has(b.look)) b.c ??= 'office'; // the map gives no kind, and the yard of a block of flats would come to it
  return found;
}
