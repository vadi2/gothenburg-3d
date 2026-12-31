// Kapellplatsen: no 1, a timber house of the 1880s with two slate towers over a plastered ground floor, and no 2 of 1923, yellow brick with four half columns. Off the National Heritage
// Board's photos of 2012 to 2014, roofs off the city's aerial photo of 2025, eaves off its base map: docs/reference/landala.md, which also says what is a guess.
import { LANDSHOVDING } from '../styles.js';
import { settleHouses } from './settle.js';
import { dormers } from './viktoriagatan.js';

const S1 = [0.41, -0.91], E1 = [1, -0.03], W1 = [-0.73, -0.69], S2 = [-0.28, -0.96];
const CREAM = '#cdc9bd', OLIVE = '#6d6249', PLASTER = '#988a70', RED = '#6d342a', SLATE = '#5b6166', SHEET = '#45494d';

// The timber floors: windows in olive frames, ledges over those of the first floor. `every`: how far apart.
const timber = (more, first = {}, second = {}) => ({ kind: 'evenrows', every: 2.6, wall: CREAM, foot: 3.7, top: 3.7, frame: RED, ledges: [[3.7, 0.22, 0.14, OLIVE], [9.35, 0.1, 0.06, OLIVE], [9.95, 0.5, 0.45, '#5a5240']],
  rows: [{ y: 5.2, w: 0.95, h: 1.7, trim: [OLIVE, 0.13], head: 1, sill: OLIVE, ...first }, { y: 8.3, w: 0.95, h: 1.65, trim: [OLIVE, 0.13], sill: OLIVE, ...second }], ...more });
const ground = (more, rows) => ({ kind: 'evenrows', every: 2.6, wall: PLASTER, top: 3.7, frame: RED, ledges: [[0, 0.85, 0.03, '#dcdad4'], [1.35, 0.12, 0.05, '#a89a80']], rows: rows ?? [{ y: 2.3, w: 1, h: 1.6 }], ...more });
const FRONT = [1.7, 5.2, 8.35, 9.6, 12.8, 16.8], TOWERS = [1.75, 16.8];
const front = { to: S1, min: 18 };
const rail = (m, w, y) => ({ kind: 'balcony', ...front, hex: OLIVE, front: '#dad6c9', m, w, y });
const tower = { kind: 'slatetower', hex: SLATE, trim: '#d8d3c4', iron: '#2c2e30', w: 3.9, top: 2, rise: 3.1 };

const LEVELS = [5.9, 9.15, 12.4, 15.55]; // the windows of the brick house
const brick = (more) => ({ kind: 'evenrows', every: 3.9, wall: '#a08d6b', brick: 1, foot: 4.2, frame: '#e6e4dc', rows: LEVELS.map((y) => ({ y, w: 1.25, h: 1.6, cross: 3 })), ledges: [[4.05, 0.2, 0.15, '#7d9a8b'], [16.9, 0.35, 0.4, '#5f7a6c']], ...more });
const AXES = [2.8, 7.1, 11.4, 15.7, 20], COLUMNS = [4.95, 9.25, 13.55, 17.85];
const portico = { to: S2, min: 21, max: 24 };

const hovding = { style: LANDSHOVDING, street: 1, walls: [CREAM], seed: 219 };

export const LOOKS = {
  kpTowers: { ...hovding, blind: 'boards', shut: 1, hall: 3, dormers: 0, eaves: 0.4, skirt: [1.8, 2.2, '#6f787d', 1], sheet: SHEET, art: [
    timber({ skip: S1 }), ground({ skip: S1 }), timber({ to: S1, max: 17 }), ground({ to: S1, max: 17 }),
    timber(front, { at: FRONT }, { at: FRONT }), ground(front, [{ y: 2, w: 2, h: 1.9, at: [1.7, 5.2, 12.8, 16.8], bars: 1, cross: 1 }, { y: 1.5, w: 1.7, h: 2.9, at: [8.95], arch: 1, cross: 3, trim: ['#83765c', 0.25] }]),
    ...TOWERS.flatMap((m) => [rail(m, 2.1, 4), rail(m, 2.1, 7.15)]), rail(8.95, 3.3, 4),
    ...TOWERS.map((m) => ({ ...tower, ...front, m })), { ...dormers(S1, '#d8d3c4', 18.6, { w: 1.3, h: 1.9, back: 0.3, arch: 0.4, deep: 2.6 }), min: 18 }, dormers(E1, SHEET, 5, { w: 0.9, h: 0.8, back: 0.7, arch: 0.35, min: 19 }), dormers(W1, SHEET, 5, { w: 0.9, h: 0.8, back: 0.7, arch: 0.35, min: 18.4 })] },
  // Its three neighbours up the street: orange tiles towards it, dark sheet behind (seen from above only; that the walls are pale as those of no 1 is a guess).
  kpPale: { ...hovding, tiles: 1, skirt: [3.4, 2.8, SHEET, 1], felt: '#b9693f', dormers: 1, sheetBy: { col: SHEET, at: [[232, 1472], [215, 1440], [232, 1435]] } },
};

/** The fronts of no 2; its look is ltYellow in ./landala-town.js. */
export const NUMBER_TWO = [
  brick({ ...portico, rows: LEVELS.map((y) => ({ y, w: 1.25, h: 1.6, cross: 3, at: AXES })) }), brick({ to: [-1, 0.01], min: 30 }), brick({ to: [0.8, -0.61], min: 30 }),
  { kind: 'evenrows', ...portico, every: 4.3, wall: '#a08d6b', foot: 4.2, top: 4.2, frame: '#e6e4dc', rows: [{ y: 5.9, w: 1.25, h: 1.6, cross: 3, at: AXES.slice(1, 4), head: 1, trim: ['#c9c4b6', 0.04] }] },
  { kind: 'halfcolumns', ...portico, hex: '#c4c0b4', at: COLUMNS, r: 0.48, from: 4.25, top: 16.6 },
  { kind: 'sheetattic', ...portico, hex: '#56665d', dark: '#3d4a44', at: [4.3, 18.5], h: 2, deep: 2.6, panels: 3, soffit: ['#8a5f4c', 0.65] },
  { kind: 'doorway', ...portico, hex: '#3a3f42', stone: '#c4bfb2', w: 1.5, h: 3.2, m: 11.4 },
];

/** [x, z of the middle of its box, look, height in decimetres, 1 to use it even so] */
const HOUSES = [[237.4, 1502.1, 'kpTowers', 104.5, 1], [247, 1484, 'kpPale', 110, 1], [247, 1473, 'kpPale', 107, 1], [235.3, 1455.7, 'kpPale', 102, 1]];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
