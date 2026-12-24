// Torpa: Sävenäs farm by the river, and the red-roofed store of the factory east of it. What is seen and what is a guess: docs/reference/torpa.md.
import { INDUSTRY, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  torpaFarm: { style: WOOD, walls: ['#e4d3a2'], roof: 'hipped', tiles: 1 },
  torpaWing: { style: WOOD, walls: ['#e4d3a2'], roof: 'gabled' },
  torpaStore: { style: INDUSTRY, walls: ['#8f4a3c'], roof: 'gabled', sheet: '#a3563f' },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [[3229, -2336, 'torpaFarm'], [3208, -2349, 'torpaWing'], [3218, -2315, 'torpaWing'], [3444, -2421, 'torpaStore']];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
