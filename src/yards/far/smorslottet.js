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
