// The car dealer and the halls between the roundabout and the motorway south-west of Grimmered, x -4115 to -3955, z 5465 to 5700 (T70; public/data/far-houses.json).
// Outlines and eaves are the city's survey's, roofs its aerial photo's of 2025; the walls and how steep the roofs are, are a guess (docs/reference/grimmered.md).
import { INDUSTRY } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const hall = (wall, more) => ({ style: INDUSTRY, hall: 1, walls: [wall], roof: 'flat', ...more });
const ridged = (wall, sheet) => hall(wall, { roof: 'gabled', pitch: 0.05, span: 24, sheet });
/** A roof of glass on a flat one: its middle, half its sides along the hall and across. */
const glass = (at, half) => ({ pyramid: { at, half, rise: 1.4, way: [0.527, -0.85] } });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredDealer', [
  [-4086, 5523.1, ridged('#d5d9db', '#a9b6bf')], [-4067.7, 5548.9, hall('#d5d9db')], [-4084.8, 5552.5, hall('#3f4346')], [-4076.7, 5563, hall('#d5d9db')], // the dealer
  [-4023.8, 5517.3, ridged('#8d8f8e', '#4b4d51')], [-4047.3, 5478.7, hall('#8d8f8e')],
  [-3995.3, 5563.2, hall('#d9dbd6', { hall: 2, ...glass([-3996, 5561.8], 3.1) })], [-3981.3, 5585.8, hall('#d9cfb8', { hall: 2, ...glass([-3982.3, 5580], 3.2) })],
  [-4046.1, 5635.1, hall('#c9cdcd')], [-4021.4, 5675, hall('#c9cdcd')], [-4016.7, 5682.6, hall('#c9cdcd', { hall: 2 })],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
