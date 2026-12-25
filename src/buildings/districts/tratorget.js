// Trätorget and the houses round it, 1953 to 1957, HSB's architects (T56): the long houses with balconies of dark boards, the red house round a corner, the shops under a green roof, the cottage Lindekulla.
// After text and photos in the city museum's programme and the photo from the air of 2025 (docs/reference/kalltorp.md, "Trätorget"). Those photos are black and white: tones are a guess.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { box } from './rosendal.js';

const YELLOW = ['#d9c58e'], RED = ['#8f4a3a'], TILES = '#c06a45', COPPER = '#a3c0ae';
const long = (walls, rail, to) => ({ style: LAMELLA, walls, brick: 1, roof: 'hipped', tiles: 1, pitch: 0.42, felt: TILES, clay: [0.92, 1], balcony: { cols: [rail], every: 3, from: 0, min: 12, to } });
const shops = (more) => ({ style: MODERN, walls: ['#a8644c'], brick: 1, blind: 1, gable: '#a8644c', noPlant: 1, street: 1, ...more });

export const HOUSES = [
  [5057, -829, long(YELLOW, '#5a4234', [-1, 0])], [5099.3, -844.45, long(YELLOW, '#5a4234', [-1, 0])],
  [5004, -724, long(RED, '#e6e2d6', [1, 0])], [5022, -643, long(RED, '#e6e2d6', [0.92, 0.4])],
  // The shops: one row under a single slope of green sheet against the long house and round its end, one across the square with a flat dark roof and solar panels
  [5106.05, -859.9, shops({ roof: 'skillion', sheet: COPPER, falls: [9000, 860], pitch: 0.5, eaves: 0.2, shop: { to: [[1, 0]], h: 2.3, canopy: COPPER, portal: null } })],
  [5097.05, -881.15, shops({ roof: 'flat', felt: COPPER, cap: COPPER })],
  [5133.85, -857.6, shops({ roof: 'flat', felt: '#56626b', cap: '#3c4448', works: [box(5134.5, -860, 11.5, 5.5, 0.3, 'panel')], shop: { to: [[-1, 0], [0, 1]], h: 2.6, canopy: '#4d565b', portal: null } })],
  // Lindekulla, of the 1890s, one floor, pale boards, tiles
  [5246, -851, { style: WOOD, walls: ['#e6e0cd'], roof: 'gabled', tiles: 1, felt: '#c0663f', pitch: 0.65, dormers: 'gables' }],
];
