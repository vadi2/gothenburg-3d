// The works between the motorway and the roundabout south-west of Grimmered, x -4330 to -4000, z 5030 to 5480: halls of sheet with their offices, and four low rows of homes in the wood above them.
// Outlines and eaves are the city's survey's, all but seven sheds and low roofs, colours of the roofs from its aerial photo of 2025; so are the walls that it shows, those on the north: the rest and how steep the roofs are, are a guess (docs/reference/grimmered.md).
// Those that reach beyond the height grid of the city (z 5168) are in public/data/far-houses.json, the others in buildings.json.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { units } from './grimmered-works-art.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** `sheet`: about three quarters of the grey in the photo (the palest a little more), for the game's sun makes a roof about a third brighter. */
const hall = (sheet, more) => ({ style: INDUSTRY, hall: 1, walls: ['#c6c9c6'], roof: 'gabled', pitch: 0.09, span: 24, sheet, ...more });
const flat = { style: INDUSTRY, hall: 1, walls: ['#b9bcb9'], roof: 'flat' }; // in the colour that the layer 'roofs' has
const brown = { style: LAMELLA, walls: ['#d8d2c4'], plain: 1, roof: 'gabled', pitch: 0.45, sheet: '#6b574c' };
const home = { style: WOOD, walls: ['#8c4a3c'], roof: 'gabled', pitch: 0.12, sheet: '#7d7074' };

const RED = ['#7a4a40'], BLUE = ['#a9bccb'], WHITE = ['#dddedb'], DARK = ['#5f676b'];

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredSouthWorks', [
  ...all(hall('#646869'), [[-4309.0, 5186.3], [-4202.7, 5344.3], [-4094.2, 5102.5]]),
  ...all(hall('#646869', { walls: BLUE }), [[-4145.8, 5280.8]]),
  ...all(hall('#646869', { hall: 2, walls: WHITE }), [[-4072.4, 5194.4]]), // two rows of windows from wall to wall
  ...all(flat, [[-4304.5, 5170.6], [-4257.7, 5201.8], [-4216.8, 5217.5], [-4211.7, 5235.1], [-4211.4, 5169.3], [-4207.5, 5245.7], [-4190.6, 5447.4], [-4189.5, 5285.2], [-4171.3, 5071.1], [-4166.8, 5402.3], [-4166.6, 5265.9], [-4161.8, 5303.3], [-4157.4, 5285.4], [-4130.4, 5343.1], [-4122.1, 5245.2], [-4118.4, 5050.6], [-4105.0, 5239.2], [-4103.7, 5053.7], [-4092.9, 5236.9], [-4092.5, 5257.2], [-4077.9, 5173.0], [-4067.5, 5361.8], [-4064.5, 5382.1], [-4062.7, 5306.9], [-4018.0, 5283.9], [-4006.0, 5307.3]]),
  ...all(units(hall('#646869', { pitch: 0.05, walls: RED }), [0.87, 0.49]), [[-4268.7, 5263.6]]),
  ...all(units(hall('#5a5e60', { pitch: 0.05 }), [0.48, -0.88]), [[-4266.0, 5144.7]]),
  ...all(units(hall('#aaaeb0'), [0.57, -0.82]), [[-4223.0, 5364.6]]),
  ...all(hall('#3a3d40', { walls: BLUE }), [[-4222.0, 5241.2]]),
  ...all(hall('#505456'), [[-4218.4, 5122.5], [-4130.1, 5409.2], [-4106.8, 5400.6], [-4014.4, 5258.0]]),
  ...all(units(hall('#505456', { walls: DARK }), [-0.39, 0.92]), [[-4115.4, 5202.2]]),
  ...all(units(hall('#505456', { walls: DARK }), [-0.96, -0.29]), [[-4082.3, 5308.0]]),
  ...all(hall('#5a5e60'), [[-4016.4, 5311.1]]),
  ...all(hall('#5a5e60', { walls: RED }), [[-4191.6, 5194.5], [-4185.9, 5226.9]]),
  ...all(hall('#5a5e60', { hall: 2, walls: WHITE }), [[-4067.1, 5247.2]]),
  ...all(units(hall('#505456', { pitch: 0.05 }), [-0.95, -0.31, 0, 1, 2]), [[-4131.6, 5094.9]]), // beside its lawn no gates
  ...all(hall('#505456', { pitch: 0.05, walls: BLUE }), [[-4171.4, 5435.2]]),
  ...all(hall('#787c7e'), [[-4155.8, 5342.3], [-4155.5, 5310.3], [-4106.1, 5138.1]]),
  ...all(brown, [[-4110.5, 5268.6]]),
  ...all(home, [[-4031.7, 5108.1], [-4028.4, 5159.1], [-4019.4, 5186.7], [-4003.6, 5155.9]]),
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
