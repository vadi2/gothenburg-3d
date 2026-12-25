// Toltorp beyond the southern edge of the map, x 1000 to 1400, z 4140 to 4405: the preschool behind the brick school, eight more of the brick houses with a wing round a garden,
// and the villas along the road under the rock. The western part: toltorp-edge.js, whose looks for the brick houses and sheds are used here too.
// Outlines, heights and roof colours: pipeline/toltorp-south-edge.json. Sources, and what is a guess: docs/reference/toltorp.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';
import { LOOKS as WEST } from './toltorp-edge.js';

const villa = (more) => ({ style: WOOD, walls: ['#e4e2da', '#dfdccf', '#e6e3dc'], ...more });

export const LOOKS = {
  tsPreschool: { style: LAMELLA, plain: 1, walls: ['#d3c7ad'], roof: 'hipped' }, // three hipped roofs that run into each other
  tsStore: { style: PLAIN, walls: ['#6b5a4c'], roof: 'flat', cap: '#dcdcd8', noPlant: 1 },
  tsVilla: villa(), tsVillaTiles: villa(),
};

// The middle of each house, x and z; or also: its height and whether that counts (0, 0: as in the data), and the colour of its roof in the sun.
const HOUSES = {
  tsPreschool: [[1102.95, 4176.0]],
  tsStore: [[1123.45, 4204.85], [1132.5, 4200.65], [1070.5, 4170.5]],
  teBrick: [[1010.4, 4236.95], [1032.0, 4236.65], [1055.35, 4248.3], [1052.25, 4271.05], [1014.7, 4267.6], [1035.7, 4294.25], [1005.3, 4316.15], [1030.1, 4340.4]],
  teShed: [[1020.65, 4281.15], [1038.85, 4320.0], [1044.0, 4348.35], [1224.6, 4226.2], [1359.75, 4396.8]],
  tsVillaTiles: [[1227.9, 4234.1], [1336.5, 4328.15], [1350.35, 4341.25], [1357.7, 4343.85], [1266.75, 4319.25], [1304.0, 4348.45], [1313.1, 4367.65], [1372.65, 4389.35], [1390.7, 4401.2]],
  tsVilla: [[1252.75, 4256.35, 0, 0, '#999da0'], [1269.45, 4270.7, 0, 0, '#84857f'], [1286.15, 4284.95, 0, 0, '#a2a3a7'], [1302.75, 4298.1, 0, 0, '#7e807b'], [1318.05, 4311.2, 0, 0, '#a19c98'], [1319.25, 4388.7], [1353.55, 4378.2], [1383.3, 4364.55]],
  teShedTiles: [[1244.05, 4265.55]],
};

// Roofs of more than one ridge, in the words of ../gables.js: x, z, words.
const ROOFS = [
  [1102.95, 4176, '~0.42 W'],
  [1318.05, 4311.2, 'W'], [1336.5, 4328.15, 'W'], // a wing towards the rock
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, ...rest]) => [x, z, look, ...rest])), { ...WEST, ...LOOKS });
  for (const b of buildings) if (LOOKS[b.look]) b.gables = houseAt(ROOFS, b.r[0])?.[2] ?? b.gables;
  return found;
};
