// Garden huts between Hagen and Tynnered, x -5000 to -4050 and z 2700 to 6750, that the map calls garages: under 20 m², in a garden no car gets into. A garage has a wide door, a hut a narrow one (T70).
// That, and whether the roof has a ridge, is off the city's aerial photo of 2025. The walls stay a guess. Where far_drives.py has been, the lists in pipeline/ call them sheds too, or it would lay a drive to them.
import { houseAt } from './settle.js';

/** Middle of each, x east and z south in metres, and the colour of its roof where the layers have none or a wrong one. */
const RIDGED = [
  [-4951.6, 2951.3], [-4888.4, 2858.2], [-4639.6, 2956.7], [-4651.1, 2974.9], [-4896.4, 3196.9, '#dad6c1'], [-4865.2, 3470.2],
  [-4811.9, 3477.2], [-4888.5, 5179.5], [-4957.1, 5206.2], [-4798.1, 5248.3], [-4859, 5291.9], [-4722.8, 5937.4],
  [-4647.6, 6030.9], [-4793.5, 6077.4], [-4673.4, 6096.1], [-4726.5, 6306.9], [-4884.7, 6348.1], [-4747.9, 6360.1],
  [-4853.9, 6472.9], [-4668.9, 6494.6], [-4906.6, 6599.7], [-4903.6, 6632.1], [-4830.4, 6733.9],
  [-4692.9, 3063.9], [-4806.4, 5065.4], [-4808.9, 5146.6], [-4493.6, 6096.2], [-4962.2, 6222.1], [-4844.2, 6449.2],
  [-4926, 6460.8],
];
const FLAT = [ // or with one slope: too little to see
  [-4788.7, 3423.8], [-4757.5, 2764.9], [-4625.9, 2966.2], [-4949.6, 3910.4], [-4948.1, 3913.2], [-4880, 4735.5],
  [-4977.5, 5054.6], [-4226.1, 6156.5], [-4236.4, 6148.9], [-4966.7, 5404.7], [-4954.3, 5406.1], [-4953.5, 5429.1],
  [-4944.8, 5428.6], [-4905, 5564.9], [-4819.7, 5963.5], [-4781.9, 5988.2], [-4933.5, 6015.6], [-4813.1, 5999.6],
  [-4739.6, 6085.9], [-4654, 6311.9, '#3c444c'], [-4684.9, 6368.1], [-4950.8, 6553.6], [-4738.9, 6555.4], [-4977.6, 6559.2],
  [-4902.2, 6568.1], [-4840, 6592.6], [-4569.5, 6734.7],
  [-4839.6, 3056], [-4873.3, 3176.6], [-4862.6, 3387.1], [-4884.1, 3391.4], [-4698.2, 3988.2], [-4060.3, 4758.6],
  [-4944.2, 5165], [-4646.8, 5697.1], [-4736.4, 5898.8], [-4602.2, 5910.6], [-4731.9, 6004.7], [-4849.1, 6442],
  [-4776.9, 6672.9],
];

export const LOOKS = {};

/** After the other districts: some of these have their look already, and keep its walls. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.c !== 'garage' && b.c !== 'shed') continue;
    const ridged = houseAt(RIDGED, b.r[0]), hut = ridged ?? houseAt(FLAT, b.r[0]);
    if (!hut) continue;
    b.c = 'shed';
    b.rs = ridged ? 'gabled' : 'flat';
    if (hut[2]) b.rc = hut[2];
    found++;
  }
  return found;
}
