// The water reservoir on the hill in Toltorp (T63): a round house without windows under a low cone of grey sheet, off the city's aerial photos of 2017 and 2021. See docs/reference/toltorp.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

// Not PLAIN, although it has no windows: a low house of that style gets boards and a shed's door.
export const LOOKS = {
  toltorpReservoir: { style: LAMELLA, blind: 1, gable: '#c4bfb0', walls: ['#c4bfb0'], plain: 1, roof: 'flat', felt: '#6b7071', shut: 1, noPlant: 1, towers: [[1093, -3676.2, 12, 'plate', 0, 99, '#6b7071', '#c4bfb0']] },
};
const HOUSES = [[1093, 3676, 'toltorpReservoir']];
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
