// Färjenäs, what is left of the old village at the ferry: a landshövdingehus with a café and two houses beside it.
// Sources, and what is seen and what only assumed: docs/reference/farjenas.md.
import { LANDSHOVDING } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  // Seed 116: red brick below, dark green casements in white frames, and the shader rounds the tops of the windows in the brick.
  farjeCafe: { style: LANDSHOVDING, walls: ['#d9d9d3'], seed: 116, roof: 'gabled', sheet: '#777a7a', pitch: 0.45, street: 1 },
};

export const settle = (buildings) => settleHouses(buildings, [[-3918, 1315, 'farjeCafe']], LOOKS);
