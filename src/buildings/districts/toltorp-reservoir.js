// The water reservoir on the hill in Toltorp (T63): a round house of concrete without windows under a low cone of grey sheet, off the city's aerial photos of 2017 and 2021. See docs/reference/toltorp.md.
import { PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  toltorpReservoir: { style: PLAIN, walls: ['#c4bfb0'], roof: 'flat', felt: '#6b7071', shut: 1, noPlant: 1, towers: [[1093, -3676.2, 12, 'plate', 0, 99, '#6b7071', '#c4bfb0']] },
};
const HOUSES = [[1093, 3676, 'toltorpReservoir']];
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
