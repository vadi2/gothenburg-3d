// Round Mariaplan and Gråberget, cut house by house in pipeline/blocks/mariaplan.py: Slottsskogsgatan 20 to 42 and lower Ärlegatan of the 1930s, the new houses at
// Ärlegatan 5 (2021) and 40 (2022), the quarter of 2019 between Stortoppsgatan and Kabelgatan, and the corner houses at Kusttorget and Kommendörsgatan.
// docs/reference/mariaplan.md says what is seen where, and what is assumed.
import { LAMELLA, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const BROWN = '#8a6a5c', ZINC = '#c9cdca', DARK = '#4a4d4f', MINT = '#b9cfc0', WHITE = '#e6e5df';
// The 1930s: plaster, no balconies to the street, tiled roofs that run on over the next house and end in a fire wall where it is lower.
const ROW = { style: LAMELLA, plain: 1, sober: 1, tiles: 1, felt: BROWN, joined: [9, 0.62, 4.4], upright: '#cfc8bb' };
const ARLE = { ...ROW, streetFoot: 1, foot: [0.9, '#8f8d88'] };
// The 2010s and 20s.
const FRESH = { style: LAMELLA, plain: 1, fresh: 1, sober: 1 };
const GREEN = '#89938a', LOW = '#aeb0ae', BOARDS = '#a59c90', BARS = '#6b6863';
const ARLAN = { ...FRESH, walls: [GREEN], roof: 'gabled', tiles: 1, felt: '#cf7747', foot: [2.7, LOW], art: [{ kind: 'front', only: 1, min: 9, max: 16, stacks: [[0.5, 1]], out: 1.5, rail: BARS }] };
const NEW = { ...FRESH, walls: [WHITE], sheet: '#d3d8d6', cap: '#d3d8d6' }, FIELD = '#80877f', GREY = '#8d9291';
/** Balconies between these parts of a wall, seen from the street left to right, before a wall in the colour of `back`. */
const hung = (to, stacks, more) => ({ kind: 'front', to, only: 1, stacks, out: 1.5, rail: WHITE, back: FIELD, ...more });
/** Upright strips from the ground to the eaves of a wall `n` windows long, each before one window: [which, colour, width of its own window on every floor]. */
const strips = (to, n, list) => ({ to, panels: list.map(([k, col, win]) => ({ from: k / n, upto: (k + 1) / n, col, win, low: 2 })) });
const kabel = (n) => ({ ...NEW, roof: 'gabled', pitch: 0.4, dress: { stacks: [strips([0.95, 0.32], n, [[1, GREY, 1.6], [2, FIELD], [7, GREY, 1.6], [8, FIELD]])] } });
const boards = (to, stacks, more) => ({ kind: 'front', to, only: 1, stacks, out: 1.7, rail: BARS, side: BOARDS, ...more });
// The blocks of flats at Kusttorget, 1946, and at Kommendörsgatan.
const ROAD = [0.84, -0.54], BRICK = '#8d5746', YELLOW = '#bfa574';
const concrete = (to, stacks) => ({ kind: 'front', to, only: 1, min: 17, brick: 1, stacks, out: 1.3, rail: '#ddd8cc' });
const offices = { style: LAMELLA, brick: 1, plain: 1, walls: [YELLOW], tiles: 1, felt: '#b9704f', joined: [7, 0.7, 4], dormers: 0 };
// Timmermansgatan 8, G Karman 1903 to 1905: cream brick, a round of yellow brick and dark red frames to every window, shops in rusticated stone.
const CREAM = '#d8cdb2', AMBER = '#bd8a45', COPPER = '#a9cdb3', FLOOR = 3.28;
const karman = (to, L) => ({ kind: 'rows', to, min: 15, max: 19, wall: CREAM, brick: 1, foot: 4.2, frame: '#6d2f2c',
  rows: [0, 1, 2, 3, 4].map((k) => ({ y: 5.95 + k * FLOOR, w: 1.15, h: 2, trim: [AMBER, 0.2], at: [1, 2, 3, 4, 5, 6, 7].map((n) => ((n - 0.5) * L) / 7) })),
  ledges: [[4.1, 0.25, 0.2, '#d6cdb9'], [17.2, 0.14, 0.12, '#cfc5ae'], [20.2, 0.4, 0.35, AMBER]] });

export const LOOKS = {
  slottRow: { ...ROW, walls: ['#e6e1d4'], foot: [0.8, '#a3a09a'], dormers: 6, cheeks: ZINC, arch: 0.35 },
  slottPlain: { ...ROW, walls: ['#e6e1d4'], foot: [0.8, '#a3a09a'] },
  mariaCorner: { ...ROW, walls: ['#ebe9e3'], art: [[[0.14, -0.99], [[0, 0.1], [0.9, 1]], 25], [[-0.83, -0.56], [[0.86, 1]], 20], [[0.99, 0.12], [[0, 0.2]], 15]].map(([to, stacks, min]) => ({ kind: 'front', to, only: 1, min, stacks, out: 1.2, rail: '#e4e3de' })) },
  arleBrown: { ...ARLE, walls: ['#a3835a'] },
  arlePale: { ...ARLE, walls: ['#c3c6c4'] },
  arleOchre: { ...ARLE, walls: ['#a88a5e'] },
  arleMint: { ...ARLE, walls: ['#cbdacf'] },
  arlan: ARLAN,
  arlanBoards: { ...FRESH, style: WOOD, walls: [BOARDS], roof: 'gabled', pitch: 0.25, sheet: '#5b6267', cap: '#4b5054', corners: BOARDS, art: [
    boards([-0.84, -0.55], [[0, 0.3], [0.35, 0.65], [0.7, 1]], { min: 20 }), boards([0.56, -0.83], [[0.12, 0.75]], { min: 9 }), boards([-0.65, 0.76], [[0.08, 0.4], [0.6, 0.92]], { min: 12 })],
    dress: { fronts: [{ to: [0.81, 0.59], min: 15, parts: [{ from: 0, upto: 1, gallery: BARS }] }] } },
  stortopp: { ...NEW, roof: 'gabled', pitch: 0.4, art: [hung([0.31, -0.95], [[0.02, 0.09], [0.28, 0.4], [0.6, 0.72], [0.93, 1]])], dress: { stacks: [strips([0.31, -0.95], 18, [3, 8, 14].map((k) => [k, '#a5aaa8', 1]))] } },
  stortoppWing: { ...NEW, roof: 'gabled', pitch: 0.4 },
  kabelNorth: kabel(13),
  kabelSouth: kabel(12),
  kabelFlat: { ...NEW, roof: 'flat', felt: DARK, cap: WHITE },
  kust: { style: LAMELLA, brick: 1, plain: 1, walls: [BRICK], foot: [3, '#5d5a57'], tiles: 1, felt: '#96694f', joined: [7, 0.7, 4], dormers: 0, art: [
    concrete(ROAD, [[0.1, 0.24], [0.42, 0.56], [0.76, 0.9]]), concrete([0.73, 0.68], [[0.16, 0.25], [0.41, 0.5], [0.62, 0.71]]), concrete([-0.79, 0.61], [[0.08, 0.2], [0.44, 0.56], [0.78, 0.9]])] },
  timmer: { style: STONE, brick: 1, walls: [CREAM], seed: 85, hall: 6, foot: [4.2, '#cfc6b2', 0, 0, 1], sheet: COPPER, cap: COPPER, felt: COPPER, skirt: [2.3, 3, COPPER], dormers: 1, cheeks: COPPER, art: [
    karman([0.85, -0.52], 17.4), karman([-0.26, -0.97], 16.3), ...[2, 3, 4, 5].map((k) => ({ kind: 'balcony', near: [-2874.7, -1496.5], min: 3, hex: '#2e2f30', k, w: 3 }))],
    tower: { ring: [-2872.9, -1495.8, -2876.4, -1497.2, -2877.8, -1493.7, -2874.3, -1492.3], h: 23.4, wall: CREAM, brick: 1, cap: AMBER, tent: { rise: 4.5, sheet: COPPER } } },
  offices,
  officesWhite: { ...offices, clad: { col: '#dfdcd2', faces: [{ to: [-0.87, -0.5] }, { to: [0.49, -0.87] }] } },
  officesEnd: { ...offices, dormers: 1, cheeks: MINT },
  officesSheet: { ...offices, tiles: undefined, sheet: '#6f524b', cap: '#6f524b', dormers: 3, arch: 0.4 },
};

// Middle of each house on the map (x east, z south, metres), its look, its floors
const HOUSES = [
  [-2838.4, 2006.3, 'slottRow', 4], [-2829.2, 2020.2, 'slottRow', 4], [-2819.5, 2034.5, 'slottRow', 4], [-2809.8, 2048.8, 'slottRow', 4], [-2800.2, 2063.1, 'slottRow', 4],
  [-2790.5, 2077.4, 'slottRow', 4], [-2780.8, 2091.8, 'slottRow', 4], [-2770.6, 2108.2, 'slottPlain', 4], [-2756.3, 2130.1, 'slottPlain', 4], [-2731.1, 2152.2, 'mariaCorner', 4],
  [-2717.7, 2137.4, 'arleBrown', 3], [-2720.8, 2126.3, 'arleBrown', 3], [-2727.9, 2115.9, 'arlePale', 3], [-2737.3, 2100.9, 'arleOchre', 3], [-2747, 2085.8, 'arleOchre', 4], [-2758.3, 2068.9, 'arleMint', 4],
  [-2731.3, 2065.7, 'arlan', 5], [-2718.4, 2086.3, 'arlan', 4], [-2754.7, 2011.1, 'arlan', 5], [-2636.7, 2034.8, 'arlanBoards', 5],
  [-2544.2, 1932.4, 'stortopp', 6], [-2569.4, 1920.5, 'stortoppWing', 5], [-2530.6, 1891.1, 'kabelSouth', 4], [-2548.2, 1881.5, 'kabelFlat', 4], [-2546.5, 1845.1, 'kabelNorth', 4], [-2563.9, 1836.7, 'kabelFlat', 4],
  [-2896.5, 1454.1, 'kust', 6], [-2875.2, 1453.6, 'kust', 6], [-2878, 1485.5, 'timmer', 6],
  [-2213.7, 995.2, 'offices', 7], [-2195, 1016.5, 'officesWhite', 7], [-2162.4, 1000.4, 'officesSheet', 7], [-2170.3, 974.5, 'officesEnd', 7],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES.map(([x, z, look, floors]) => [x, z, look, undefined, undefined, undefined, floors]), LOOKS);
