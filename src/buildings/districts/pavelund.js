// Påvelund by the edge of the map, x -5000 to -4500 and z 4180 to 5160 (pipeline/pavelund.json): the estate on Relingsgatan, 79 homes round gardens with their garages, the villas west and south of it, the tennis hall and the halls on Traneredsvägen.
// Outlines and nearly all eaves are the city's survey; roofs, flues and solar panels were read by eye off its aerial photo of 2025, roof by roof. That the homes on Relingsgatan are white shows where the walls lean into the photos of 2017 to 2025; that they are of brick, and where the doors are, is a guess. docs/reference/pavelund.md
import { settleHouses, houseAt } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';

const WHITE = '#e6e3da', BOARD = '#5b5a57', EDGE = '#3f4447', SHEET = '#59636a';
const RIM = 0.08, UP = 0.7 - RIM; // m: the sheet of the homes' roofs lies almost flush to their edges; what stands on a roof is drawn for one 0.7 m below them (PARAPET in extrude.js)
const ALONG = [0.49, 0.872], GARDEN = [-0.872, 0.49]; // x east and z south: the way every home of the estate runs, and the side of its garden
const FLUES = [[-5.8, 1.5, 0.35], [-0.3, 1.1, 0.28], [3, 1.4, 0.22]]; // m from the middle along the home, away from the garden, half the width; the first is at the end away from the lane

// [x, z of the middle of the box round it, 1 or -1: the end by the lane, solar panels in the form of grimmered-panels.js, x, z of the middle of the home where a wing moves the box].
const HOMES = [
  [-4719.6, 4879.5, -1], [-4751.5, 5012.5, -1], [-4728.1, 4849.6, 1], [-4741.7, 4857.4, 1], [-4755.2, 4865.0, 1], [-4768.7, 4872.7, 1], [-4782.3, 4880.3, 1], [-4795.7, 4888.0, 1], [-4809.3, 4895.8, 1], [-4822.8, 4903.6, 1],
  [-4746.6, 4894.9, -1], [-4760.2, 4902.6, -1], [-4773.6, 4910.3, -1], [-4787.2, 4918.0, -1], [-4793.4, 4749.0, -1], [-4790.9, 4770.3, 1, '-9.1:9.4,-3.1:0.2 4:9.4,0.8:3'], [-4834.0, 4772.2, -1], [-4861.1, 4787.7, -1],
  [-4817.9, 4785.8, 1], [-4743.6, 4950.7, -1], [-4771.0, 4931.6, 1], [-4784.6, 4939.2, 1, '-9.9:9.9,-3.7:0.1'], [-4744.2, 4836.0, -1], [-4771.2, 4851.5, -1, '-9.5:9.5,-3.5:-0.2 -9.8:-4.2,0.1:3.4'], [-4798.4, 4866.8, -1],
  [-4800.7, 4925.7, -1], [-4744.1, 4916.2, 1], [-4724.8, 4962.8, 1], [-4752.9, 4981.2, 1, '', -4757.2, 4981.2], [-4708.5, 4953.5, 1], [-4844.9, 4801.2, 1], [-4871.9, 4816.6, 1], [-4768.9, 4792.5, -1], [-4795.8, 4808.0, -1],
  [-4822.9, 4823.3, -1], [-4752.7, 4806.3, 1], [-4779.8, 4821.5, 1, '-9.2:9.1,-3.3:0.2'], [-4806.8, 4836.9, 1], [-4833.8, 4852.3, 1], [-4849.9, 4838.7, -1], [-4717.0, 4900.7, 1],
  [-4807.0, 4756.8, -1, '-5.2:9,-3.1:0.4 -5.2:-3.5,0.7:2.9 0.8:3.9,0.7:2.9 6.6:9,0.7:2.9'], [-4804.4, 4778.1, 1], [-4820.4, 4764.5, -1], [-4847.5, 4779.8, -1], [-4874.5, 4795.3, -1], [-4831.4, 4793.5, 1], [-4858.5, 4808.9, 1],
  [-4782.3, 4800.3, -1], [-4766.3, 4813.9, 1], [-4793.2, 4829.3, 1], [-4820.3, 4844.7, 1, '-9.8:7.6,-3.4:0.1 -9.8:-6.9,0.3:2.4 3.8:8,0.3:2.4'], [-4847.4, 4860.1, 1], [-4757.8, 4843.8, -1], [-4784.8, 4859.2, -1], [-4811.8, 4874.5, -1],
  [-4825.3, 4882.2, -1], [-4730.5, 4908.4, 1], [-4757.6, 4923.8, 1], [-4733.1, 4887.1, -1], [-4727.4, 4941.4, -1], [-4759.9, 4960.0, -1, '-9.9:9.9,-3.7:-0.2'], [-4779.8, 4969.1, -1, '-9.9:9.9,-3.7:-0.2', -4776.1, 4969.1],
  [-4798.0, 4947.0, 1, '-9.9:9.9,-3.7:-0.2'], [-4736.6, 4972.0, 1, '', -4741.0, 4972.0], [-4773.5, 4990.5, 1], [-4749.0, 5033.8, 1], [-4710.1, 4931.6, -1], [-4706.8, 4985.2, -1, '', -4703.4, 4985.2],
  [-4733.8, 5056.0, -1, '', -4727.1, 5056.0], [-4740.3, 5003.4, -1, '', -4735.5, 5003.4], [-4724.2, 4994.3, -1, '-9:4.4,-3.1:-0.1', -4719.5, 4994.3], [-4715.8, 5046.9, -1, '', -4711.0, 5046.9],
  [-4699.7, 5039.3, -1, '', -4694.9, 5037.7], [-4733.0, 5024.7, 1, '-9.5:-6.7,-3:2.7 -3.6:-0.8,-3:2.7 0.9:2.6,-3:2.7 4:9.5,-3:2.7'], [-4718.2, 5018.4, 1, '', -4717.0, 5015.7], [-4700.8, 5008.5, 1, '', -4700.9, 5006.5],
  [-4812.8, 4815.6, -1, '', -4809.4, 4815.6], [-4836.4, 4831.0, -1],
];

/** x and z of the point `u` along the home and `v` away from the garden. */
const spot = (x, z, u, v) => [x + ALONG[0] * u - GARDEN[0] * v, z + ALONG[1] * u - GARDEN[1] * v];
/** The corners of a piece on a flat roof between `u0` and `u1` along the home and `v0` and `v1` away from the garden. */
const piece = (x, z, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => spot(x, z, u, v));
const home = ([bx, bz, lane, panels, x = bx, z = bz]) => ({
  style: LAMELLA, walls: [WHITE], brick: 1, plain: 1, roof: 'flat', cap: SHEET, rim: RIM, board: 0.22, noPlant: 1,
  works: [
    ...FLUES.map(([u, v, half]) => ({ at: piece(x, z, u * lane - half, u * lane + half, v - half, v + half), skin: 'sheet', walls: 0.6 + UP })),
  ],
  solar: panels ? { at: panels.split(' ').map((field) => { const [u0, u1, v0, v1] = field.split(/[:,]/).map(Number); return [...spot(x, z, u0, (v0 + v1) / 2), ...spot(x, z, u1, (v0 + v1) / 2), v1 - v0, UP]; }) } : undefined,
});
const homeName = ([x, z]) => `pvHome${x},${z}`; // each has a look of its own, as `works` stand where they stand
const flat = (wall, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', noPlant: 1, ...more });

export const LOOKS = {
  ...Object.fromEntries(HOMES.map((h) => [homeName(h), home(h)])),
  pvWing: { style: LAMELLA, walls: [WHITE], brick: 1, plain: 1, roof: 'flat', cap: SHEET, rim: RIM, board: 0.18, noPlant: 1, stack: 0 },
  pvGarages: { style: PLAIN, walls: [WHITE], roof: 'flat', cap: EDGE, noPlant: 1, gates: [-0.872, -0.49], art: [{ kind: 'rowgates', to: [-0.872, -0.49], min: 8, cols: ['#c9c8c2'], post: WHITE, board: BOARD }] },
  pvTennis: flat('#c4c9cb', { blind: 1 }), pvTennisSolar: flat('#c4c9cb', { blind: 1, solar: { at: [[-4997.4, 4304.8, -4961, 4326.8, 9.5]] } }), pvTennisLow: flat('#c4c9cb'),
  pvHall: flat('#c3c7c8'), pvHallNorth: flat('#b9bdbd'),
  pvShop: { style: LAMELLA, walls: ['#b9674f'], brick: 1, plain: 1, roof: 'flat', noPlant: 1 },
};

const NAMED = [
  [-4583.1, 5098.6, 'pvHallNorth'], [-4557.4, 5141.0, 'pvHall'], [-4976.6, 4271.9, 'pvTennis'], [-4978.6, 4313.4, 'pvTennisSolar'], [-4600.8, 5160.6, 'pvShop'], [-4545.6, 5142.4, 'pvHall'], [-4986.6, 4331.9, 'pvTennisLow'],
  [-4953.4, 4328.9, 'pvTennis'], [-5006.9, 4308.9, 'pvTennisLow'], [-4773.1, 5036.3, 'pvGarages'], [-4871.4, 4862.4, 'pvGarages'], [-4797.7, 4992.9, 'pvGarages'], [-4822.2, 4949.4, 'pvGarages'], [-4893.9, 4822.2, 'pvGarages'],
  [-4979.3, 4299.5, 'pvTennisLow'], [-4851.1, 4898.6, 'pvGarages'], [-4947.4, 4315.6, 'pvTennisLow'], [-4955.8, 4310.4, 'pvTennisLow'],
];

// [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [
  [-4878, 4748, 'W Hip'], [-4851, 5156, 'W'], [-4820, 5105, 'W'], [-4934, 5027, ''], [-4930, 5128, ''], [-4867, 4728, 'D@-1.2:3'], [-4878, 4965, ''], [-4812, 5049, ''], [-4984, 5105, ''], [-4895, 5145, ''], [-4917, 4982, 'I'],
  [-4762, 5116, ''], [-4863, 5096, ''], [-4897, 4760, 'Hip'], [-4800, 5109, ''], [-4840, 5100, ''], [-4853, 4980, ''], [-4932, 4942, 'V'], [-4846, 5058, ''], [-4904, 4952, 'V'], [-4951, 4980, 'V'], [-4741, 5120, ''], [-4924, 5007, ''],
  [-4873, 5150, ''], [-4923, 5154, 'Hip'], [-4836, 5004, 'D@2.5:3.5'], [-4985, 5040, 'V r@-0.5:3.5'], [-4952, 5140, 'V'], [-4956, 4812, 'U@2:6.5 D@1.8:3.3'], [-4959, 5115, 'u@0:3.5'], [-4913, 4910, 'V[-8.2:3.1] R@-0.2:6'],
  [-4796, 5073, 'U@-1.2:5.5 D@-1.2:5.5'], [-4887, 5084, ''], [-4964, 4960, 'I'], [-4980, 5138, ''], [-4908, 5075, 'u@0.8:3'], [-4826, 5025, ''], [-4992, 4841, 'W'], [-4757, 5089, ''], [-4818, 5075, ''], [-4962, 5050, 'u@0:4 D@0.3:7'],
  [-4981, 4931, ''], [-4912, 4889, 'D@0.5:3.5 u@0.9:3.3'], [-4932, 4860, 'u@0:4'], [-4984, 4973, 'D@0.7:4.5'], [-4939, 4880, ''], [-4919, 4842, ''], [-4905, 4869, ''], [-4970, 4870, 'V l@1.2:4'], [-4977, 4890, 'V'],
  [-4969, 5012, 'u@1:4'], [-4938, 5072, 'W'], [-4974, 5040, ''], [-4970, 4850, 'V l@2.5:3.5'], [-4948, 4899, 'V r@1.2:3'], [-4910, 4783, 'W'], [-4664, 4281, ''], [-4905, 4777, 'W'], [-4960, 5011, 'V'], [-4989, 4920, ''],
  [-4903, 4892, 'V'],
];
// In the form of grimmered-panels.js.
export const PANELS = [
  [-4930, 5128, '-5.7:-0.6,-3.9:-1.1'], [-4867, 4728, '-4.4:-0.9,-3.6:-0.3 1:5.4,-3.6:-0.3'], [-4895, 5145, '-6.5:-2,0.6:2.9 -6.5:-2,-3.4:-1'], [-4917, 4982, '-4.2:0.7,-2.5:0.9'], [-4897, 4760, '-3.1:3,-3.5:-0.7'],
  [-4800, 5109, '-6.3:0,0.5:3.8 -6.3:0,-3.6:-0.2'], [-4887, 5084, '-5.5:6,-3.7:-1.7'], [-4818, 5075, '-5.2:-2.3,-4.6:-2.1 -1.4:1.5,-4.6:-2.1 2.6:5.4,-4.6:-2.1'], [-4912, 4889, '-5:-1.6,-3.9:-0.6 2.3:5.6,-3.9:-0.6'],
];

const within = (x, z) => x > -5010 && x < -4500 && z > 4180 && z < 5170;
const estate = (x, z) => HOMES.some((h) => Math.hypot(h[0] - x, h[1] - z) < 24);

/** Sets looks, roofs, walls and panels. Comes before hagen-west.js. Returns how many houses it found. */
export function settle(buildings, chance) {
  let found = settleHouses(buildings, NAMED, LOOKS);
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (b.look || !within(x, z)) continue;
    const h = houseAt(HOMES, b.r[0]);
    if (h) { b.look = homeName(h); b.rs = 'flat'; found++; } else if (b.c === 'annexe' && estate(x, z)) { b.look = 'pvWing'; b.rs = 'flat'; found++; }
  }
  return found + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, within });
}
