// Three blocks that have stood since 2024 between Bruksgatan and the tram depot in Majorna (T39), in the parts of pipeline/blocks/linnefabriken.py: Linneförrådet in the north and Linnefabriken in the south, brick under
// dark brown sheet, by the architects of their builder, and between them one under clay tiles. Eaves: the city's survey. Walls: the builder's brochure and press picture, both drawn before the houses stood. No picture
// of the walls of the middle block was found: brick in the colour its south-eastern side has from the air, and pale blue render round the yard. What stands on the roofs is read off the city's aerial photo of 2025.
// And the long house on Karl Johansgatan beside the depot: its colour is unknown but for one sunlit corner on that photo, which is tan.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const NW = [-0.75, 0.66], SE = [0.75, -0.66], SW = [-0.67, -0.74], NE = [0.67, 0.74]; // [east, north]
const RAIL = '#4a3a36', SHEET = '#5a4a45', TILES = '#c8694b', BROWN = '#6f5549';

/** Brick, five to eight floors, with balconies towards the street and, where a part is only one room wide, towards the yard as well. */
const house = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, fresh: 1, sober: 1, stack: 0, eaves: 0.2, upright: wall, balcony: { cols: [RAIL], outer: 1, every: 3, from: 1, min: 9, round: 1 }, ...more });
const linne = (wall, more) => house(wall, { sheet: SHEET, cap: SHEET, joined: [8, 0.42, 3, 1], ...more });
const tiled = (yard, felt, more) => house('#b17c62', { tiles: 1, felt, joined: [8, 0.45, 3], clad: { col: '#b9c5cb', faces: yard.map((to) => ({ to })) }, balcony: { cols: ['#d9d3c8'], outer: 1, every: 3, from: 1, min: 9 }, ...more });
const PALE = '#a69f90', DARK = '#6d5647', RED = '#8c5f4a';

/** The long house by the tram depot: cream walls, orange tiles, and towards the motorway half-round stairwells that stand up into the roof under caps of red sheet. */
const RED_SHEET = '#a2594c', CREAM = '#c9b68c';
const long = (towers) => ({ style: LAMELLA, plain: 1, walls: [CREAM], tiles: 1, felt: '#cf7a4e', roof: 'gabled', towers: towers.map((at) => [...at, 2, 'hat', 1.8, 0, RED_SHEET, CREAM]) });

export const LOOKS = {
  bruksBrown: tiled([NE, SE], BROWN), bruksWest: tiled([SE], TILES), bruksNorth: tiled([SE, SW], TILES), bruksEast: tiled([SW], TILES), bruksCorner: tiled([SW, NW], TILES), bruksSouth: tiled([NW], TILES),
  linneLow: linne(PALE), linneMiddle: linne(DARK), linneHigh: linne(DARK),
  linneStairs: { style: LAMELLA, walls: ['#cfcdc6'], blind: 1, gable: '#cfcdc6', shut: 1, plain: 1, stack: 0, noPlant: 1, roof: 'flat', cap: '#9aa3a8', deck: ['#8f9aa0'] },
  linneRed: linne(RED),
  depotSouth: long([[-3369.1, -2037.3], [-3361.3, -2028.4], [-3353.3, -2019.5]]), depotMiddle: long([]), depotNorth: long([[-3329.8, -1993], [-3321.9, -1984.1]]),
  depotCorner: { style: LAMELLA, plain: 1, walls: [CREAM], sheet: RED_SHEET, cap: RED_SHEET, joined: [5.5, 0.62, 3] },
};

/** Doors of the length with three stairwells, x and z: two to the street, one to the yard between two stairwells; left to chance, one would stand half behind a stairwell. */
const SOUTH_DOORS = [-3349.1, 2029.9, -3360.3, 2042.4, -3358.2, 2023.4];
const box = (col, w, at) => ({ kind: 'box', w, d: 2.7, col, at }), pane = (at, w = 0.95, d = 1.2) => ({ kind: 'pane', w, d, col: '#5d7688', at }), solar = (w, at) => ({ kind: 'solar', w, d: 5, at });

/** Middle of the box round each part (x east, z south, metres), its look, eaves in decimetres over the ground floor, floors, how high that floor lies in the game (metres), and what stands on its roof. */
const PARTS = [
  [-3330, 2300, 'bruksBrown', 162, 5, 9.5, [box(TILES, 2.7, [-3339.3, 2282.4, -3345.7, 2289.8, -3343.4, 2295.9, -3337.9, 2300.9, -3332.3, 2305.9, -3324.5, 2313.2]),
    pane([-3337.4, 2280.8, -3341.6, 2286, -3343.4, 2288, -3330.7, 2295.2, -3328.4, 2297.2, -3326.5, 2299.1, -3324.1, 2301.3, -3321.2, 2303.8, -3318.4, 2306.1, -3340.7, 2298.1, -3335.4, 2302.9, -3329.7, 2308.1, -3326.9, 2310.4, -3321.2, 2315.4], 1.2, 1.4)]],
  [-3327.2, 2277.2, 'bruksWest', 219, 7, 9.5, [pane([-3323.9, 2269.9, -3326.1, 2272.4, -3328.2, 2274.4, -3333, 2280.5, -3322.6, 2275.6, -3325.9, 2281.3, -3329.7, 2283.5])]],
  [-3313.1, 2263.6, 'bruksNorth', 249, 8, 9.5, [box(TILES, 2.7, [-3316.2, 2256.8, -3322.5, 2263.8, -3309.3, 2257.9, -3304.1, 2262.5]),
    pane([-3317, 2259.1, -3319.1, 2261.5, -3323.6, 2266.5, -3314.9, 2269.6, -3316.8, 2271.8, -3310.4, 2270, -3307, 2260.9, -3302.8, 2265.1])]],
  [-3297.8, 2275.3, 'bruksEast', 219, 7, 9.5, [box(TILES, 2.7, [-3296.6, 2270, -3292.3, 2274]), pane([-3300.3, 2267.5, -3294.5, 2272.5, -3289.7, 2276.9, -3295.4, 2283.2])]],
  [-3284.5, 2289.4, 'bruksCorner', 189, 6, 9.5, [box(TILES, 2.7, [-3284.4, 2280.1]), pane([-3287.7, 2278.6, -3283.1, 2282.8, -3283.2, 2293.4, -3279.6, 2293.2, -3281.3, 2295.5, -3292.9, 2286.9])]],
  [-3296.3, 2304.5, 'bruksSouth', 220, 7, 9.5, [box(TILES, 3, [-3297.3, 2298.1, -3301, 2302.2]), pane([-3294.5, 2295.6, -3288.2, 2301.7, -3293.6, 2307.6])]],
  [-3308.2, 2317.8, 'bruksSouth', 252, 8, 9.5, [box(TILES, 3.5, [-3312.4, 2314.2])]],
  [-3277.5, 2248.6, 'linneLow', 165, 5, 8.2, [solar(6.5, [-3290.5, 2234.4, -3296.9, 2242.1]), solar(6, [-3289.3, 2248.5, -3284.2, 2252.9])]],
  [-3282.9, 2222.6, 'linneMiddle', 198, 6, 8.2, [solar(6, [-3279.9, 2222.9]), solar(5.5, [-3285.2, 2228.2]), box(SHEET, 6.2, [-3284.9, 2216.4]), box(SHEET, 3.6, [-3291.1, 2224.3])]],
  [-3257.6, 2230.9, 'linneHigh', 226, 7, 8.2, [box(SHEET, 3.6, [-3279.1, 2210.2]), box(SHEET, 6, [-3262.3, 2210.8, -3255.3, 2216.1, -3247.9, 2230.2]), box(SHEET, 4.5, [-3250.9, 2224.6, -3244.4, 2237.6, -3241.8, 2242.9]),
    pane([-3248.5, 2259.9])]],
  [-3278, 2202.4, 'linneStairs', 211, undefined, 8.2],
  [-3283.8, 2342.8, 'linneRed', 158, 5, 10.3],
  [-3269, 2316.6, 'linneRed', 213, 7, 10.3, [solar(6.5, [-3279.5, 2327.4]), solar(5, [-3275.4, 2322.6, -3271.1, 2319.1]), solar(8, [-3266.6, 2315.1]), solar(5.5, [-3256.2, 2315.1])]],
  [-3239.6, 2330, 'linneRed', 188, 6, 10.3],
  [-3242, 2347.1, 'linneRed', 207, 7, 10.3, [pane([-3237.8, 2349.1, -3242.4, 2344.1], 1.2, 1.4)]],
  [-3252.8, 2354.8, 'linneRed', 233, 7, 10.3, [pane([-3245.8, 2353.3, -3252.6, 2360.6, -3256.4, 2364.8], 1.2, 1.4)]],
  [-3267.3, 2359.3, 'linneRed', 209, 7, 10.3],
  [-3358.8, 2032.5, 'depotSouth', 124, 4, 6.6],
  [-3339.6, 2010.9, 'depotMiddle', 126, 4, 6.2, [box(RED_SHEET, 5, [-3346.9, 2013, -3338.9, 2004])]],
  [-3321.4, 1990.5, 'depotNorth', 130, 4, 5.6],
  [-3307.5, 1975.9, 'depotCorner', 138, 4, 5],
];
/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = PARTS.map(([x, z, , , , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, PARTS.map(([x, z, look, h, floors]) => [x, z, look, h, 1, undefined, floors]), LOOKS);
  for (const b of buildings) {
    const part = LOOKS[b.look] && houseAt(PARTS, b.r[0]);
    if (b.look === 'depotSouth') b.doors = SOUTH_DOORS;
    if (part) { b.e = b.h; b.floor = part[5]; b.exact = 1; b.tops = part[6]; } // measured at the eaves, see isMeasured()
  }
  return found;
}
