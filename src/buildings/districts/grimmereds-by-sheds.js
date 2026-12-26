// The garden sheds of the terraces at Grimmereds by, x -4500 to -4310 and z 4640 to 4850: one between each home and the lane, two under one roof where the homes stand back (T70).
// Off the city's aerial photos of 2017 to 2025: nearly all of one size and under tiles, and never white like the homes when they lean the same way.
// That they are of brown-stained boards, and that the door looks at the home, is a guess. Three stand right against it: their door opens to the garden.
import { PLAIN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** `gates`: which way the door looks, east and north. */
const shed = (gates) => ({ style: PLAIN, walls: ['#7a4c3a'], roof: 'gabled', pitch: 0.5, stack: 0, gates });

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('grimmeredsByShed', [
  ...all(shed([-0.3, 0.95]), [[-4352.2, 4681.1], [-4341.9, 4676.3], [-4361.8, 4687.7], [-4328.5, 4694.1], [-4462.2, 4743], [-4451.8, 4738.4]]),
  ...all(shed([0.3, -0.95]), [[-4373, 4682.6], [-4333.8, 4661], [-4342.9, 4657.3], [-4454, 4791.2], [-4442.6, 4789.8], [-4465.1, 4793.1], [-4420, 4779.6]]),
  ...all(shed([0.5, -0.87]), [[-4328.9, 4700.9], [-4336.8, 4704.2], [-4353.5, 4709.9], [-4429.1, 4783.1]]),
  ...all(shed([0.92, 0.39]), [[-4447.8, 4751.1], [-4446.4, 4759.8]]),
  [-4441.6, 4770, { ...shed([0.92, 0.39]), roof: 'flat' }], // of two halves, without a ridge in the photo
  [-4332.7, 4681.4, shed([0.95, 0.3])],
  [-4472, 4755.5, shed([-0.58, 0.81])],
]);
export { LOOKS };

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.c = 'shed'; // the map calls some of them garages
  return found;
}
