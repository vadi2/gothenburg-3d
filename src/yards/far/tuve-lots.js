// Four pieces of ground in Tuve, traced off the city's aerial photo of 2025 (CC0, T73): the red-brown car park between its beds at Arvesgärde and the one by the school at Tuve torg, over the asphalt of their streets (arvesgarde-ground.js, brunnehagen-ground.js);
// the fallow plot with its mound and heap of gravel at Tuvevägen, and a paddock among the villas. docs/reference/grinnekullen.md. Format: ../far.js. x east, z south, m.
import { bayGrid } from '../bay-grid.js';
import { way } from '../far-yards-plan.js';
import { ROWS as ARVESGARDE } from './arvesgarde.js';
import { ROWS as BRUNNEHAGEN } from './brunnehagen.js';

const RED = '#8a7c75', BED = '#6a5846', DRY = '#8b8058', SAND = '#ab9478';
const FLATS = [[-2929.6, -5003.4], [-2926, -5008.6], [-2917, -5012.4], [-2912, -5017], [-2905, -5022.6], [-2898, -5029], [-2892, -5034.4], [-2880.6, -5046], [-2875, -5053], [-2868.4, -5058], [-2851, -5043.4], [-2856, -5034.4], [-2858.6, -5031.4], [-2869.6, -5017], [-2881.6, -5004.4], [-2896.4, -4991], [-2911.4, -4982], [-2916.4, -4983.4]];
const SCHOOL = [[-2451, -5018.6], [-2427.2, -5018.6], [-2426.6, -5010], [-2423, -5007.6], [-2423, -4965], [-2440.2, -4964.6], [-2446.6, -4985], [-2450.2, -5004]];
const PLOT = [[-2196, -4729], [-2188, -4736.4], [-2167.6, -4749.4], [-2126, -4749.4], [-2121, -4738], [-2117, -4722], [-2116.4, -4703], [-2118.4, -4694.6], [-2124.4, -4689.8], [-2140, -4690.2], [-2189, -4692.4]];

const near = ([ax, az, bx, bz], [x0, z0, x1, z1]) => [[ax, az], [bx, bz]].every(([x, z]) => x > x0 && x < x1 && z > z0 && z < z1);
/** The beds with bushes at the ends of the rows at Arvesgärde, and along its two outer ones: how wide, and their middle. */
const PLANTED = [
  [3.2, [[-2864.8, -5026.4], [-2858.2, -5032.4]]], [3.2, [[-2876, -5013.4], [-2871, -5019.9]]], [3.2, [[-2890.4, -5000.2], [-2882.9, -5007]]], [3.2, [[-2904.6, -4987.7], [-2896.4, -4994.1]]],
  [2.4, [[-2867, -5058.6], [-2859.3, -5053], [-2854.3, -5048.2], [-2852.2, -5043.4], [-2852.6, -5039.4]]], [2, [[-2930, -5004.1], [-2915.7, -4982.7]]],
];
export const HEDGES = PLANTED.map(([, line]) => line);
export const COURTS = [[RED, FLATS], [RED, SCHOOL], [DRY, PLOT], [SAND, [[-3317.6, -3009], [-3302, -3013.4], [-3291.2, -2989.6], [-3311.4, -2982.6]]]];
export const LINES = [
  ...PLANTED.map(([wide, line]) => [BED, way(wide, line)]),
  ...bayGrid(ARVESGARDE.filter((row) => near(row, [-2931, -5059, -2850, -4982]))), ...bayGrid(BRUNNEHAGEN.filter((row) => near(row, [-2452, -5020, -2422, -4964]))),
];
export const HEAPS = [[-2128, -4714.6, 9.5, 7, 1.7, -30, DRY], [-2153.8, -4719, 5.6, 3.6, 1.7, -5, '#85868a'], [-2127, -4741.6, 2.6, 2.2, 0.8, 10, '#8b8781']];
