// Offices and workshops by Gropegårdsgatan and east of Säterigatan, cut by pipeline/blocks/uneven_west.py: heights and roofs from the city's
// survey and aerial photos. Only the pale fronts of the first three were seen; the other walls are assumed: docs/reference/uneven-west.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const PALE = '#d2cdbf', GREY = '#b4b6b3'; // walls
const office = (cap, deck, more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: [PALE], roof: 'flat', cap, deck: [deck], ...more });
const workshop = (deck, more) => ({ style: INDUSTRY, walls: [GREY], roof: 'flat', cap: '#8d9396', deck: [deck], noPlant: 1, ...more });

export const LOOKS = {
  gropeHigh: office('#8a5a4c', '#626a6e', { noPlant: 1, solar: { at: [[-2916, -924, -2916, -876, 7.5], [-2911, -923.3, -2879.5, -923.3, 7]] } }), gropeMid: office('#8d9396', '#626a6e'), gropeEast: office('#8d9396', '#626a6e'),
  gropeNew: office('#cfc6bf', '#877b72'), gropeSedum: workshop('#5d6163'), gropeWhite: workshop('#d3d6d5'), gropeStrip: workshop('#a9adac'),
  saterigatanHigh: workshop('#5a5f62'), saterigatanHall: workshop('#8b9aa3'),
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-2895.6, -892.7, 'gropeHigh'], [-2857, -880.7, 'gropeMid'], [-2845, -922.5, 'gropeEast'],
  [-2713, -856.2, 'gropeNew'], [-2712.9, -807.3, 'gropeSedum'], [-2714.2, -881.6, 'gropeWhite'], [-2705.9, -889, 'gropeStrip'],
  [-2662.3, -483.8, 'saterigatanHigh'], [-2642.2, -457.8, 'saterigatanHall'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  return found;
}
