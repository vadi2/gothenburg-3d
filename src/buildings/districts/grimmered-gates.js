// Houses round Grimmered whose doors stood on the wrong side or nowhere, found from the street by T71 (T70): three garages, with the gate towards their drive.
// Walls, roofs and drives: the city's aerial photo of 2025, where the houses lean and show a side. Colours in shade are a guess.
import { PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const garage = (gates, more) => ({ style: PLAIN, walls: ['#d9d3c4'], roof: 'flat', gates, ...more });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredGates', [
  [-4110.4, 3819.3, garage([-0.94, 0.34], { roof: 'gabled', pitch: 0.3, felt: '#5b4238' })],
  [-4117.1, 3788, garage([0.95, -0.3])],
  [-4054.9, 4451.4, garage([-0.26, 0.97])],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
