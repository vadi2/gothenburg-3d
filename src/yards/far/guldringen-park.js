// The park south of Guldringen, (-4580, 5650): its paths of red gravel and the asphalt one skates on, off the city's aerial photo of 2025 (T46). Its sand, its squares and what one plays on are in tynnered-open-yards.js.
// m, x east and z south; src/yards/far.js says what is read here.
import { way } from '../far-yards-plan.js';

const RED = '#a28c85'; // as the squares that they lead to

export const COURTS = [
  // From the walk by the kitchen garden past the sand to the round place, past the store to the square, and on to the house with the terrace
  [RED, way(3, [[-4557.2, 5613.9], [-4566, 5619.4], [-4573.7, 5624.9], [-4583.6, 5627.1], [-4592.4, 5631.5], [-4599.5, 5635.9], [-4609, 5643.4]])],
  [RED, way(3, [[-4551.1, 5625.5], [-4555, 5634.8], [-4559.4, 5644.7], [-4562.7, 5651.3], [-4565, 5655.4]])],
  [RED, way(2.2, [[-4555.6, 5665.6], [-4546.2, 5676]])],
];

export const YARDS = [[[[-4595.1, 5664.5], [-4575.9, 5656.3], [-4571.6, 5656], [-4571, 5663.5], [-4571.4, 5668.4], [-4587.4, 5676], [-4590.2, 5672.2]]]];
