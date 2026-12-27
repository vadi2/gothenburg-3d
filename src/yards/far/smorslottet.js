// The ground round the new quarter at Robertshöjdsgatan (T56), traced on the city's aerial photo of 2025 (CC0) to about half a metre: asphalt north of the lower long house, its terraces towards the street, the walk behind it.
// Its yard was a building site then and is left as lawn. Houses: src/buildings/districts/smorslottet.js. docs/reference/kalltorp.md
import { way } from '../far-yards-plan.js';

export const YARDS = [
  [[[5484, -822.6], [5488, -826.3], [5491.8, -828.4], [5500, -826.8], [5499.4, -820.6], [5496.3, -812.4], [5490.6, -816]]],
  [way(2.6, [[5469, -820], [5465.5, -806], [5459.8, -789.5], [5452.5, -782.5], [5449.5, -770]])],
];
/** The terraces of the ground floor: dark slabs, paler ones before the entrances. */
export const COURTS = [
  ['#6f6259', [[5490.4, -815.2], [5496, -811.8], [5478.6, -752.4], [5472.6, -757]]],
];
export const LINES = [[5490.7, -803.5], [5485, -784], [5479.4, -765.4]].map(([x, z]) => ['#b5b0a8', way(3, [[x - 2, z - 0.6], [x + 2.4, z + 0.7]])]);
/** The trees of the older photo: none is left on that of 2025, but bare ground and heaps of earth. */
export const FELLED = [[5390.5, -804.5], [5406.5, -804.5], [5406.5, -791.5], [5408.5, -809.5], [5409.5, -797.5], [5410.5, -759.5], [5418.5, -817.5], [5418.5, -811.5], [5427.5, -777.5], [5429.5, -754.5], [5433.5, -766.5], [5433.5, -700.5], [5436.5, -782.5], [5437, -694], [5437.5, -763.5], [5439.5, -748.5], [5441.5, -737.5], [5443.5, -826.5], [5443.5, -791.5], [5443.5, -715.5], [5445.5, -767.5], [5446, -819], [5447.5, -727.5], [5448.5, -759.5], [5449.5, -793.5], [5450.5, -754.5], [5454.5, -780.5], [5455.5, -812.5], [5458.5, -696.5], [5460.5, -789.5], [5463.5, -802.5], [5470.5, -816.5], [5470.5, -755.5], [5474.5, -823.5], [5478.5, -766.5], [5495.5, -816.5], [5496.5, -825.5]];
