// The three halls beside the concrete works in Gullbergsvass, cut apart by pipeline/blocks/gullberg_concrete.py: one wall, three roofs. Colours of the roofs off the city's aerial photo of 2025 (CC0);
// the red sheet of the walls is the game's own, no photo of them was found.
import { INDUSTRY } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = { gullbergRedHall: { style: INDUSTRY, walls: ['#7d3029'], hall: 1, noPlant: 1, roof: 'flat', cap: '#b9bcb8', board: 0.2 } };
const HOUSES = [ // as in settle.js: the long one, the middle, the south
  [1194.9, -1143.3, 'gullbergRedHall', 0, 0, '#74777a'], [1216.8, -1141.1, 'gullbergRedHall', 0, 0, '#87918f'], [1233.6, -1133.6, 'gullbergRedHall', 0, 0, '#58636a'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
