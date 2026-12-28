// Three places in western Grimmered and by Nya Varvet that the game had as plain lawn, off the city's aerial photo of 2025 (T70): the playground on the meadow, (-4810, 4695), the garden of the preschool in the old staff
// building of Nya Varvet, (-4635, 2705), and the cleared plot north of the blasted one, (-4875, 5340). How high things are, and what the swings, towers and tables look like, is a guess.
// m, x east and z south; src/yards/far.js says what is read here.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';
import { bench, boards, table } from '../yard-things.js';

const PINK = '#a08c84', SAND = '#c9b08c', PALE = '#b3aa9a', PAVING = '#8a847e', RUBBER = '#7a9b76', GRIT = '#807c75', SOIL = '#6b6154', EARTH = '#9b8f83';
const WOOD = '#a88a63', RED = '#8a4a40', POST = '#6b5138', STONES = ['#a5a29b', '#8d8a84', '#b7b2a6'];

/** The southern sand of the playground: first its side towards the path, from the north round by the west to the south, then the other. */
const SAND_WEST = [[-4793.3, 4702.3], [-4796, 4699.4], [-4799, 4697.4], [-4802.8, 4696.4], [-4804.4, 4697.6], [-4805.4, 4700], [-4805, 4704], [-4803.6, 4708], [-4801.2, 4711.6]];
const SAND_EAST = [[-4797.6, 4714], [-4794, 4714.9], [-4790.6, 4713.6], [-4789.4, 4710], [-4791, 4706]];
/** The sand under the swings, from its northern end round by the west. */
const SWINGS = disc(-4809.5, 4686, -5.3, -4.7);

/** Where the lane past the cleared plot meets it, from the north. */
const VERGE = [[-4887.2, 5304.4], [-4882.2, 5311.2], [-4873.8, 5319.4], [-4860.8, 5330.8], [-4848.8, 5341.4], [-4840.4, 5350.2]];

/** The strip for boules, and the sand of the preschool: both have boards round them. */
const BOULES = [[-4835.2, 4684.8], [-4831.6, 4682.9], [-4825.6, 4696.5], [-4829.3, 4698.3]], SANDBOX = [[-4636.2, 2705.4], [-4631.6, 2705], [-4631.6, 2713], [-4636.2, 2713]];

export const COURTS = [
  // The playground: two sands, the gravel between them up to the path from north to south, which is in roads.json, and the strip for boules
  [SAND, SWINGS], [SAND, [...SAND_WEST, ...SAND_EAST]],
  [PINK, [[-4816, 4685], ...SWINGS.slice(8, 19), [-4800.5, 4683.6], [-4799, 4689], [-4795, 4692.5], [-4791.5, 4697.5], [-4788.9, 4699.5], ...SAND_WEST, [-4802.9, 4711.3], [-4808.1, 4700.2]]],
  [GRIT, BOULES],
  // The preschool: green rubber under the swings, the half round terrace against the house and the wider one round it, the sand, the paths through the garden, the corner in the south
  [RUBBER, [[-4653.8, 2683], [-4653.2, 2680.5], [-4651, 2678.4], [-4648, 2677.6], [-4645, 2678], [-4642.8, 2680], [-4642, 2683], [-4642, 2686], [-4641.4, 2688], [-4639, 2689.2], [-4638.2, 2691.5], [-4638.6, 2694], [-4640.4, 2695.4], [-4643, 2694.4], [-4646.4, 2690], [-4650, 2689.4], [-4652.6, 2687.2]]],
  [PALE, [[-4638.6, 2721.4], [-4635.4, 2720.8], [-4632.4, 2721.6], [-4629.6, 2723.8], [-4627.6, 2727], [-4627, 2730.4], [-4628, 2733.4], [-4630.4, 2735.8], [-4632.2, 2736]]],
  [PINK, [[-4638.9, 2720.8], [-4640.9, 2716.2], [-4637, 2714.3], [-4632, 2714.3], [-4628, 2716.2], [-4625.4, 2719.2], [-4621.6, 2721], [-4621.4, 2728.8], [-4626.4, 2729.8], [-4627, 2726.7], [-4629.2, 2723.3], [-4632.2, 2721], [-4635.4, 2720.2]]],
  [SAND, SANDBOX],
  [PAVING, way(1.8, [[-4631.1, 2702.8], [-4626, 2704.6], [-4621.5, 2708.8], [-4618.6, 2714], [-4617, 2720], [-4616.6, 2727], [-4617.2, 2732], [-4619, 2737]])],
  [PAVING, way(1.8, [[-4636.8, 2663.2], [-4628, 2669], [-4619.2, 2675.8], [-4613.6, 2682.6], [-4610.6, 2690.6], [-4609.2, 2697.6], [-4609.8, 2701.2], [-4613, 2701.9], [-4617.6, 2701.7], [-4619.7, 2703.4], [-4619.6, 2706.6], [-4618.7, 2709.8]])],
  [SOIL, way(1.6, [[-4638.4, 2662.4], [-4645, 2670.4], [-4651.8, 2674.6], [-4655.8, 2679], [-4656.4, 2683], [-4654.6, 2687.4], [-4651.6, 2690.4]])],
  [PINK, [[-4626, 2733.4], [-4621.8, 2732.6], [-4619.4, 2734.4], [-4621.4, 2739], [-4624, 2743], [-4626.6, 2745.6], [-4628.6, 2742], [-4628.8, 2737.8]]],
  // The cleared plot: bare ground with rubble
  [EARTH, [...VERGE, [-4849, 5356.6], [-4857, 5362.4], [-4865, 5368.2], [-4871, 5372.4], [-4877, 5371], [-4884, 5364.6], [-4889.4, 5356.6], [-4893.6, 5349], [-4899.6, 5342], [-4900.6, 5338], [-4893, 5331.4], [-4888, 5325], [-4888.8, 5316], [-4893.4, 5309.6]]],
];

/** The lane past the cleared plot, closed to cars. */
export const YARDS = [
  [[[-4897.5, 5276], [-4894.5, 5287], [-4890.8, 5297], ...VERGE, [-4835.8, 5347], [-4840.4, 5343], [-4845.4, 5338], [-4856.8, 5328.3], [-4869.3, 5316.4], [-4871, 5314.9], [-4879.1, 5306.2], [-4882.6, 5301.4], [-4886.1, 5294.4], [-4888.6, 5287.5], [-4892.6, 5276]]],
];
/** Round the garden of the preschool, on its eastern side. */
export const HEDGES = [[[-4636, 2659.6], [-4628, 2665.4], [-4618, 2673.2], [-4610, 2681.6], [-4607.4, 2692], [-4604.4, 2709.6], [-4604.6, 2713], [-4610, 2723], [-4615, 2733], [-4620, 2743], [-4625, 2753]]];

/** The pergola over the inner edge of the wide terrace: its posts, the outer row first, then the inner one. */
const PERGOLA = [2.9, 1.6].map((far) => Array.from({ length: 7 }, (_, i) => { const a = ((78 - i * 17) * Math.PI) / 180, r = 7.2 + far; return [-4634.8 + r * Math.cos(a), 2729.2 - r * Math.sin(a)]; }));

export const BLOCKS = [
  [-4877.6, 5312.4, 3.8, 0.5, 1, -40, '#dcdcd6'], // what closes the lane
  ...boards(WOOD, 0.25, 0.12, [...BOULES, BOULES[0]]),
  ...table(-4821.5, 4683.8, 12, WOOD), ...table(-4821.8, 4687.4, 6, WOOD), ...table(-4796.2, 4719.6, 18, WOOD), ...table(-4799.7, 4689.9, -38, RED), ...table(-4795.4, 4695.4, -30, RED),
  ...bench(-4813.2, 4695.9, 120, WOOD), ...bench(-4811.4, 4700.4, 110, WOOD), ...bench(-4799.3, 4694, -30, WOOD), ...bench(-4794.2, 4698.6, -40, WOOD),
  // The preschool: the frame of the sand, the pergola, and what one sits on
  ...boards(POST, 0.25, 0.15, [...SANDBOX, SANDBOX[0]]),
  ...PERGOLA.flat().map(([x, z]) => [x, z, 0.12, 0.12, 2.3, 0, POST]), ...PERGOLA.flatMap((line) => boards(POST, 0.14, 0.08, line).map((b) => [...b, 2.3])),
  ...PERGOLA[0].map(([x, z], i) => { const [u, w] = PERGOLA[1][i]; return [(x + u) / 2, (z + w) / 2, 1.9, 0.08, 0.1, (Math.atan2(w - z, x - u) * 180) / Math.PI, POST, 2.44]; }),
  ...table(-4617, 2697.6, -8, WOOD),
];

export const PLAY = [
  ['swings', -4809.2, 4684.6, 0.27, 0.5, 1], ['tower', -4794.6, 4708.6, 1, 0.6, 2], ['rocker', -4799, 4708.8, 0.4, 0.5, 0], ['rocker', -4801.9, 4704.4, 1.2, 0.5, 2], ['rocker', -4800.8, 4701.4, 2.2, 0.5, 1],
  ['swings', -4648.6, 2683.4, 0.1, 0.5, 1], ['rocker', -4641.4, 2691.4, 0.6, 0.5, 2], ['rocker', -4634, 2710.6, 1.2, 0.5, 0],
];

export const HEAPS = [
  [-4898.5, 5320, 2.8, 2.6, 1.2, 20, STONES], [-4889.5, 5334.6, 1.5, 1, 0.6, 30, STONES], [-4871, 5331.6, 1.2, 1.1, 0.9, 0, STONES], [-4882, 5322.6, 4, 1.4, 0.5, 40, ['#a98f68', '#9c8a70']],
];
