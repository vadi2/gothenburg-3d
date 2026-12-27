// The building site at the south of Selma Lagerlöfs torg, x 362 to 433, z -3950 to -3880, as on the city's aerial photo of 2025 (CC0), but clear of the two streets, which the game has up to 3 m nearer: worn asphalt and grit where a car park was, and the goods on it (T72).
// The two houses, the crane and the cabins: features/backa-sites.js. Heights are guesses. docs/reference/brunnsbo.md
import { fence } from '../kviberg-grounds.js';
import { container } from '../stacks.js';

const GREEN = '#2f8a66', BROWN = '#7a5a44', CONCRETE = '#c3c1b8', PLANK = '#c2a273', FORM = '#2f5f5a', POST = '#3c4642';

export const COURTS = [
  ['#777370', [[387, -3941], [398, -3949], [427, -3939.4], [432, -3936.2], [431, -3925], [421.5, -3899], [419, -3882.5], [404, -3882], [391, -3879.5], [370.5, -3889.2], [363, -3891.2], [362, -3896], [368, -3910], [380, -3934]]],
];
/** A tree where the cabins stand. */
export const FELLED = [[413.5, -3889.5]];
/** The mats of timber under the crane. */
export const LINES = [['#b99a6c', [[400.6, -3914.2], [410, -3911.6], [407.4, -3903], [395.6, -3907.2]]]];

export const BLOCKS = [
  container(377.7, -3921.6, 66, GREEN),
  [380, -3927, 3.2, 2, 1.2, 66, BROWN], [382, -3930.4, 3.2, 2, 1.2, 66, BROWN],
  // beams and planks of concrete, green forms and boards
  [415.2, -3904.4, 9.5, 0.7, 0.8, 71, CONCRETE], [416.4, -3904, 9.5, 0.7, 0.8, 71, CONCRETE], [419.3, -3898.4, 7, 0.8, 0.7, 72, CONCRETE], [406, -3898, 9.4, 1, 0.7, 67, CONCRETE], [412.6, -3914.8, 9.6, 1.4, 0.9, 72, '#9d9f9d'], [409.6, -3900, 5.6, 0.4, 0.4, 72, BROWN],
  [401.4, -3895.6, 4, 0.8, 0.5, 65, '#e2e3df'], [402.6, -3895, 4, 0.8, 0.5, 65, '#e2e3df'], [400.4, -3900.4, 3.6, 1.1, 0.5, 85, PLANK],
  [393, -3892.4, 7.4, 0.9, 0.9, 62, FORM], [394.6, -3891.8, 7.4, 0.9, 0.9, 62, FORM], [397.4, -3892.4, 3.4, 1.4, 0.8, 62, PLANK], [392, -3883.8, 2.8, 2.2, 1, -10, GREEN],
  [381.6, -3889.4, 3, 2, 0.8, 62, '#4a4f54'], [378.5, -3888.2, 3, 1.2, 0.7, -20, '#5c6064'], [373, -3891, 2.6, 1.8, 0.9, 30, '#c9c5b6'], [384.6, -3884.4, 4, 1, 0.7, -8, '#d8d9d6'], [387.4, -3882.6, 5, 0.6, 0.4, -10, PLANK],
  [396, -3904, 2.4, 2.4, 2, 20, '#77806f'], [398, -3901.2, 1.4, 1.2, 1, 10, '#b5443c'], [413, -3906.8, 2, 1.2, 0.8, -10, BROWN], [367, -3903, 2, 1.2, 1.3, 60, '#3c4247'],
  ...fence([[386.2, -3941.4], [399.2, -3950], [426.9, -3939.9], [432.5, -3936.6], [431.7, -3924.8], [422.2, -3898.8], [419.9, -3883.2]], 2, 6), [419.9, -3883.2, 0.08, 0.08, 2, 0, POST],
  ...fence([[391.2, -3879.2], [370.4, -3889], [362.6, -3891], [361.3, -3896], [367.4, -3910.4], [370.6, -3916.8]], 2, 5), // as far as the wall of the house there
];
