// The works between the homes south-west of Grimmered and the roundabout, x -4480 to -4130, z 4800 to 5080: long halls under low roofs of sheet, a white one with its office, three wings round a yard.
// Outlines and eaves are the city's survey's, colours of the roofs from its aerial photo of 2025; the walls and how steep the roofs are, are a guess (docs/reference/grimmered.md).
import { INDUSTRY, LAMELLA } from '../styles.js';
import { units } from './grimmered-works-art.js';
import { nameLooks, settleHouses } from './settle.js';

/** `sheet`: about three quarters of the grey in the photo (the palest a little more), for the game's sun makes a roof about a third brighter. */
const hall = (sheet, more) => ({ style: INDUSTRY, hall: 1, walls: ['#c6c9c6'], roof: 'gabled', pitch: 0.09, span: 24, sheet, ...more });
const flat = { style: INDUSTRY, hall: 1, walls: ['#b9bcb9'], roof: 'flat' }; // in the colour that the layer 'roofs' has
const DARK = hall('#434748'), GREY = hall('#666a6c'), BLUISH = hall('#565b5e');
/** Which way the walls face before which the cars stand; the numbers behind them: firms left out, for a low annex stands before them. */
const SOUTH = [0.37, -0.93], NORTH = [-0.37, 0.93];

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredWorks', [
  [-4230.6, 4829.5, hall('#b0b4b2', { pitch: 0.05 })], [-4187.4, 4819.6, flat],
  [-4275.5, 4846.9, { style: LAMELLA, fresh: 1, walls: ['#d9d9d3'], roof: 'flat' }],
  [-4398.8, 4856.3, units(hall('#a2a6a4'), [...SOUTH, 2, 3, 4])], [-4361.4, 4894, units(GREY, NORTH, [...SOUTH, 10, 11])], [-4340.5, 4947, units(GREY, NORTH, SOUTH)], [-4319.6, 5000, units(DARK, [...NORTH, 9, 10, 11], SOUTH)], [-4299.2, 5045.2, units(DARK, NORTH)],
  [-4242.9, 4896.2, units(BLUISH, [-0.96, -0.27])], [-4208, 4869.2, BLUISH], [-4162.6, 4865.3, BLUISH], [-4223.9, 4943.6, units({ ...DARK, ridge: [0.38, 0.92] }, [0.96, 0.29])],
  [-4163.4, 5008.5, BLUISH], [-4184.4, 4996.8, flat], [-4202, 4997.5, BLUISH],
  ...[[-4432.9, 4883.2], [-4296.9, 4886.4], [-4159.2, 4903.9], [-4151.6, 4902.2], [-4150.1, 4920.9], [-4144, 4940.2], [-4358.8, 4998], [-4140.6, 4992.2], [-4411.9, 5008.6], [-4378.7, 5005.8]].map((at) => [...at, flat]),
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
