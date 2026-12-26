// Utby west of x 5000: what has a look of its own among the villas of pipeline/far/utby-west.json (T54). The others are painted by utby.js, and their roofs are western-villas.js's.
// What was built when, and of what: the city museum's programme for Utby. Heights are the city's survey, roofs its aerial photo of 2025. Which colour the children's home, the parish hall and the schools have is a guess: docs/reference/utby-west.md.
import { LAMELLA, STONE, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';
import { NURSERY } from './backa.js';

const boards = (wall, felt, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: 1, sober: 1, felt, ...more });
const RED_TILE = '#a9654a', HOME = boards('#d9c79a', RED_TILE, { roof: 'gambrel', foot: [0.9, '#8d8980'] }), YELLOW = boards('#d8b765', '#a0705a'), SCHOOL = { style: STONE, walls: ['#ded3bb'], sober: 1, roof: 'gabled', tiles: 1, tiled: 1, pitch: 0.7, felt: '#a8705a', stack: 0 };

export const { LOOKS, named: HOUSES } = nameLooks('utbyWest', [
  [4910.9, -3650, boards('#5a4334', '#8a7a62', { pitch: 0.8 })], // the infants' school of 1910, beside the church: dark boards around 1922
  [4932.7, -3633.05, { style: LAMELLA, walls: ['#8f5a45'], brick: 1, plain: 1, roof: 'gabled', wings: 1, pitch: 0.4, felt: '#85776a', stack: 0 }], // the parish hall, 1972 to 1978
  [4839.15, -3568.1, HOME], [4836.9, -3584.3, HOME], [4832, -3566.75, { style: WOOD, walls: ['#d9c79a'], roof: 'flat', felt: '#788080', noPlant: 1 }], // the ants' home for infants (Arvid Bjerke, 1910)
  [4914.8, -3560.45, { ...NURSERY, wings: 1, felt: '#485058' }],
  [4878.95, -3328.25, SCHOOL], [4909.4, -3348.6, { ...SCHOOL, wings: 1 }], [4875.25, -3334.45, { ...SCHOOL, tiles: undefined, roof: 'flat', felt: '#785050', noPlant: 1 }], // Utby's school (Arvid Bjerke, 1920), one house in three pieces
  [4729.8, -3372.35, YELLOW], [4745.8, -3405.15, YELLOW], // Orrebacksgatan 23 and 25: yellow boards, green joinery
]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.roof === 'gambrel') b.rs = 'gambrel'; // western-villas.js knows only gables and hips
  return found;
}
