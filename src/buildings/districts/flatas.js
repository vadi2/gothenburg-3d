// Flatås south of Lantmilsgatan, x -2480 to -1890, z 4720 to 5200: the blocks of 1963 and 1964 round their yards, their common houses, and the new quarter between Nymilsgatan and Famngatan.
// Outlines and heights: pipeline/beyond_edge.py ... farsouth. Roofs, solar cells and which side is the yard are read off the city's aerial photo of 2025. Towards the streets the old blocks are of yellow brick with dark windows; their yard fronts, with
// pale sheet under long windows, red-brown boards between these and glazed loggias, are drawn after photos taken in four of the yards (looked at only). Taken to be so in all of them. docs/reference/kaveros-flatas.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';

const BRICK = ['#c2a987', '#bba17e'], RUST = '#96503a', SHEET = '#c6c8c4', FRAME = '#3b342f', BROWN = '#6c6663';
/** The middle lines of a yard from corner to corner, as points [east, north] for `yards` in gallery-fronts.js; x east and z south in m. */
const yard = (x0, z0, x1, z1) => {
  const at = [], x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  for (let u = x0; u <= x1; u += 4) at.push([u, -z]);
  for (let u = z0; u <= z1; u += 4) at.push([x, -u]);
  return at;
};
const BOARDS = { first: 1, bands: RUST, every: 5, gap: 0.6, frame: FRAME, sill: SHEET };
const FRONT = [{ from: 0, upto: 0.42, ...BOARDS }, { from: 0.58, upto: 1, ...BOARDS }, { from: 0.42, upto: 0.58, first: 1, loggias: '#d3d5d1', n: 1 }];
const STREET = [{ from: 0, upto: 1, bands: 1, every: 3.5, gap: 0.85, frame: FRAME, low: 1 }];
const REACH = 28; // m from a wall to the middle of its own yard at most; the next yard, behind another wing, is 33 m away and more
/** A block round the yards with these `corners`, under a low roof of tiles in this colour. */
export const block = (felt, corners) => {
  const yards = corners.flatMap((c) => yard(...c));
  return { style: LAMELLA, walls: BRICK, brick: 1, plain: 1, grounded: 1, sober: 1, roof: 'hipped', tiles: 1, pitch: 0.3, felt,
    dress: { fronts: [{ yards, reach: REACH, min: 9, every: 23, parts: FRONT }, { yards, reach: REACH, away: 1, min: 14, parts: STREET }] } };
};
/** The common houses in the yards, with their windows to the long sides. */
const common = { style: LAMELLA, walls: BRICK, brick: 1, plain: 1, roof: 'gabled', pitch: 0.3, sheet: '#34383c', hearth: 0, stack: 0 };
const flat = (walls, felt, more) => ({ style: LAMELLA, walls: [walls], roof: 'flat', felt, cap: '#e2e2dd', fresh: 1, grounded: 1, noPlant: 1, balcony: { cols: ['#c9b8ae'], every: 2 }, ...more });
const RED = '#b0675a', OCHRE = '#d0b17c', WHITE = '#dcdad2', TOP = [3, 1.6, '#e3e3de'];
/** The three point houses, their roofs in the blue-grey of the solar cells on them; one is red with a pale top floor in a photo, the walls of the others are a guess. */
const point = (wall) => flat(wall, '#6d7a84', { set: TOP });
const tiled = flat(WHITE, '#c05f3c', { roof: 'gabled', tiles: 1, pitch: 0.25, balcony: { cols: ['#c9cccb'], every: 2, to: [-1, 0] } });
const teal = flat(WHITE, undefined, { roof: 'gabled', pitch: 0.15, sheet: '#7d99a3' });
const works = (wall, felt) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: felt });
const garages = { ...works('#a9a69d', '#5a5f63'), style: PLAIN }; // a gate for each car, where a hall has windows
const shed = { style: INDUSTRY, walls: ['#8b7a66'], roof: 'flat', felt: '#5d6468', noPlant: 1 };

const { LOOKS, named } = nameLooks('flatas', [
  // The blocks, from north to south
  ...floors(4, [[-2033.2, 4763.1, block('#5e5d60', [[-2090, 4745, -2000, 4775]])], [-2121, 4808.6, block('#4c555c', [[-2116, 4808, -2106, 4812]])],
    [-1961, 4884, block(BROWN, [[-2010, 4860, -1940, 4890]])], [-2070, 4914, block('#726a64', [[-2088, 4870, -2045, 4920]])],
    [-2180, 5025, block(BROWN, [[-2200, 4905, -2160, 4950], [-2208, 5002, -2170, 5046], [-2222, 5100, -2182, 5172]])],
    [-1973, 4984, block('#777068', [[-2025, 4960, -1940, 5005]])], [-2078, 5004, block('#5c5753', [[-2100, 4976, -2045, 5025]])],
    [-2301, 5033, block(BROWN, [[-2365, 4985, -2318, 5028], [-2262, 4990, -2235, 5075]])], [-2414, 5069, block(BROWN, [[-2430, 4982, -2395, 5058], [-2442, 5112, -2405, 5152]])],
    [-1983, 5085, block('#4f5a64', [[-2035, 5062, -1950, 5108]])], [-2092, 5119, block('#c0714c', [[-2115, 5085, -2070, 5180]])], [-2096, 5155, block('#69645f', [[-2115, 5085, -2070, 5180]])],
    [-2354, 5125, block(BROWN, [[-2390, 5082, -2342, 5160]])], [-2266, 5150, block(BROWN, [[-2282, 5122, -2240, 5170]])]]),
  ...all(common, [[-2351, 4981], [-2226, 4994], [-2393, 5035], [-2232, 5052], [-2375, 5109], [-2215, 5129]]),
  // The new quarter
  [-2384, 4893, flat(OCHRE, '#8d9296', { set: TOP })], [-2414, 4915, flat(RED, '#85898c', { set: TOP })], [-2360, 4905, flat(RED, '#8d9296', { set: TOP })], [-2381, 4938, flat(OCHRE, '#85898c', { set: TOP })],
  [-2327, 4906, point(RED)], [-2334, 4941, point(OCHRE)], [-2304, 4944, point(RED)], [-2291, 4866, tiled], [-2274, 4901, tiled], [-2279, 4943, tiled], [-2444, 4880, teal], [-2449, 4926, teal],
  ...all(shed, [[-2363, 4872], [-2327, 4874], [-2295, 4900], [-2384, 5031], [-2041, 5137]]),
  [-2093, 4863, flat('#cfcbbf', '#5f6a71', { plain: 1 })], [-2484, 5067, flat('#b0835f', '#565c62', { plain: 1, fresh: undefined })], [-2503, 5151, garages], [-2505, 5167, garages],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
