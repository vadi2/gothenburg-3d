// Kristinedal in Mölndal, x 4640 to 5040 and z 4440 to 4770: terraces of 1964 in red brick with blue and white boards, under black roofs.
// Outlines and roofs: pipeline/kristinedal.json. What was read off the photo and the estate's own guide, and what is a guess: docs/reference/kristinedal.md.
import { LAMELLA, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const BRICK = '#9c6a52', BLUE = '#46596a', WHITE = '#dcdbd5', TRIM = '#543c37', DARK = '#4a3a30', TEAK = '#8f5f38', SHADE = '#35322f';
const FAR = 1e5, WAY = { N: [0, FAR], S: [0, -FAR], E: [FAR, 0], W: [-FAR, 0] }; // east, north
const to = (way) => WAY[way].map(Math.sign);
const boards = (col, ...ways) => ({ col, faces: ways.map((w) => ({ to: to(w) })) });
const brick = (more) => ({ style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, noPlant: 1, stack: 0, lights: 0, sober: 1, soffit: TRIM, grounded: 1, ...more });
const slope = (way, more) => brick({ roof: 'lean_to', falls: WAY[way], pitch: 0.24, steep: 1, gable: BRICK, eaves: 0.1, ...more });
const flat = (more) => brick({ roof: 'flat', cap: TRIM, ...more });

// The two kinds below are drawn on closed walls of brick, piece by piece.
const pane = (win, u, w, y) => ({ win, u, w, y }), UP = [3.6, 4.8];
/** Two storeys under one slope, the higher side to the north; a white foot, at the end towards the street with a door of teak, white slats beside it and the garage. */
const two = (street) => slope('S', { pitch: 0.17, street: 1, blind: 1, terrace: { unit: 9, white: WHITE, alike: 1, fronts: [
  { to: to(street), parts: [{ board: WHITE, raised: 1, u: 0.2, w: 8.4, y: [0.1, 2.2] }, { door: TEAK, u: 1.2, w: 1 }, { door: WHITE, u: 2.3, w: 1.1, glass: 1 }, { door: '#5d4a42', u: 4.1, w: 2.5 }, pane(1, 1.8, 1.3, [3, 4.1])] },
  { to: to('S'), parts: [{ board: BLUE, raised: 1, u: 0, w: 9, y: [2.3, 4.3] }, pane(2, 0.8, 2.2, [2.8, 4]), pane(1, 3.6, 1, [2.8, 4]), pane(2, 5.4, 2.4, [2.8, 4])] },
] } });
/** A home of the long terrace: an open place for the car under the upper floor, the door beside it, blue boards and a balcony above. */
const home = { unit: 12.4, white: WHITE, alike: 1, fronts: [{ to: to('S'), parts: [
  { board: WHITE, raised: 1, u: 6.3, w: 5.9, y: [0.1, 2.5] }, { board: SHADE, u: 0.7, w: 5.6, y: [0, 2.5] }, { door: TEAK, u: 7.4, w: 1 }, { door: WHITE, u: 8.5, w: 1.1, glass: 1 },
  { board: BLUE, raised: 1, u: 0, w: 12.4, y: [2.6, 5.5] }, pane(2, 0.7, 2.4, UP), pane(1, 3.5, 1, UP), pane(2, 4.9, 1.9, UP), pane(3, 7.6, 2.6, UP),
  { balcony: WHITE, u: 6.8, w: 5, y: 2.85, deep: 1.3 },
] }, { to: to('N'), parts: [pane(2, 1.5, 2, UP), pane(2, 5, 2, UP), pane(1, 9, 1.2, UP)] },
  ...['E', 'W'].map((side) => ({ to: to(side), parts: [{ board: WHITE, raised: 1, u: 0, w: 12.4, y: [0.1, 2.6] }] }))] };

export const LOOKS = {
  // One storey round a garden: a deep slope towards the sun, which starts a step above the short one towards the street, and a low wing beside the garden.
  kriSunS: slope('S', { clad: boards(BLUE, 'S') }),
  kriSunE: slope('E', { clad: boards(BLUE, 'E') }),
  kriSunW: slope('W', { clad: boards(BLUE, 'W') }),
  kriBackN: slope('N'),
  kriBackE: slope('E'),
  kriBackW: slope('W'),
  kriWing: flat({ clad: boards(WHITE, 'E', 'W'), shut: 1 }),
  kriTwoW: two('W'),
  kriTwoE: two('E'),
  kriRow: flat({ blind: 1, gable: BRICK, street: 1, terrace: home }),
  kriCube: flat({ street: 1, clad: boards(BLUE, 'S') }),
  kriShed: { style: WOOD, walls: [DARK], brick: 1, roof: 'flat', cap: DARK, noPlant: 1, stack: 0 },
};

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  kriSunS: [[5033.4, 4478.2], [5030.4, 4494.2], [5027.4, 4510.7], [5023.6, 4526.8], [4853.1, 4548.0], [4913.3, 4549.2], [4758.0, 4551.4], [4945.4, 4552.3], [4787.6, 4553.1], [5012.1, 4560.6], [4851.2, 4565.1], [4910.9, 4567.9], [4751.2, 4568.1], [4943.4, 4569.2], [4785.6, 4569.6], [5006.6, 4576.4], [4848.9, 4582.1], [4747.9, 4584.6], [4908.9, 4584.7], [4782.6, 4585.8], [4941.5, 4585.8], [5001.0, 4592.2], [4670.2, 4594.5], [4995.6, 4607.7], [4669.9, 4611.3], [4747.6, 4611.4], [4781.8, 4612.6], [4705.1, 4619.8], [4989.9, 4623.1], [4669.1, 4627.4], [4750.1, 4627.9], [4786.4, 4629.4], [4704.4, 4636.3], [4668.6, 4643.7], [4754.1, 4644.7], [4791.1, 4645.7], [4703.9, 4652.6], [4668.2, 4660.2], [4759.9, 4661.6], [4767.3, 4678.1], [4712.7, 4722.8], [4706.9, 4740.1], [4739.5, 4752.1]],
  kriBackN: [[5036.6, 4474.2], [5033.7, 4490.1], [5030.6, 4506.6], [5026.9, 4522.8], [4852.4, 4542.9], [4912.6, 4544.1], [4760.5, 4546.9], [4785.5, 4548.4], [4949.1, 4548.7], [5015.8, 4557.0], [4850.5, 4559.9], [4910.1, 4562.8], [4753.8, 4563.6], [4783.4, 4564.9], [4947.1, 4565.6], [5010.3, 4572.8], [4848.1, 4577.1], [4908.2, 4579.6], [4750.4, 4580.0], [4780.4, 4581.1], [4945.2, 4582.2], [5004.8, 4588.7], [4668.1, 4589.8], [4999.3, 4604.1], [4667.6, 4606.6], [4750.1, 4606.9], [4779.6, 4607.9], [4707.8, 4615.2], [4993.7, 4619.5], [4666.9, 4622.7], [4752.6, 4623.4], [4784.2, 4624.6], [4706.9, 4631.8], [4666.4, 4639.0], [4756.6, 4640.1], [4788.9, 4641.1], [4706.5, 4648.1], [4666.1, 4655.5], [4762.4, 4657.1], [4769.8, 4673.6], [4710.0, 4718.3], [4704.2, 4735.7], [4741.5, 4747.4]],
  kriWing: [[5028.9, 4469.1], [5025.9, 4482.1], [5022.9, 4498.1], [4805.9, 4499.1], [4789.1, 4509.2], [4818.8, 4509.8], [4821.9, 4514.3], [5019.9, 4514.6], [5016.1, 4530.7], [4941.4, 4541.5], [4751.2, 4542.2], [4795.2, 4544.6], [4941.6, 4555.1], [4857.6, 4555.2], [4937.5, 4555.2], [4917.7, 4556.4], [4751.3, 4556.6], [4794.0, 4558.7], [5004.1, 4563.4], [4935.4, 4572.1], [4855.6, 4572.2], [4744.6, 4573.3], [4915.3, 4575.1], [4791.9, 4575.1], [4998.6, 4579.2], [4665.6, 4586.6], [4933.6, 4588.7], [4853.3, 4589.4], [4741.2, 4589.6], [4788.9, 4591.4], [4913.4, 4591.9], [4993.1, 4595.1], [4676.5, 4600.1], [4987.6, 4610.6], [4740.9, 4616.6], [4746.2, 4616.8], [4676.2, 4616.9], [4788.1, 4618.1], [4698.4, 4624.8], [4982.0, 4626.0], [4675.4, 4632.9], [4743.4, 4633.1], [4792.8, 4634.9], [4697.6, 4641.4], [4700.9, 4642.4], [4760.6, 4648.6], [4675.0, 4649.3], [4747.4, 4649.9], [4751.1, 4651.2], [4797.4, 4651.3], [4697.2, 4657.6], [4660.9, 4664.8], [4674.5, 4665.8], [4753.2, 4666.7], [4698.1, 4672.1], [4698.4, 4675.2], [4682.0, 4676.1], [4714.6, 4676.1], [4760.6, 4683.2], [4719.6, 4727.6], [4713.9, 4744.9], [4733.4, 4757.9]],
  kriSunE: [[4797.6, 4500.8], [4810.4, 4511.4]],
  kriBackW: [[4792.5, 4499.6], [4805.4, 4510.2]],
  kriSunW: [[4703.9, 4681.7], [4687.6, 4682.4], [4719.9, 4682.8]],
  kriBackE: [[4708.6, 4684.0], [4692.2, 4684.6], [4724.4, 4685.2]],
  kriTwoE: [[5001.0, 4469.8], [4998.2, 4485.4], [4995.2, 4501.6], [4991.8, 4517.4], [4979.8, 4553.4], [4974.4, 4569.1], [4969.1, 4584.8], [4963.6, 4600.2]],
  kriTwoW: [[4886.6, 4546.9], [4820.4, 4556.8], [4884.6, 4564.9], [4817.2, 4575.8], [4882.2, 4581.6], [4815.0, 4592.0], [4815.2, 4609.0], [4819.4, 4625.4], [4823.8, 4641.7]],
  kriCube: [[4737.6, 4456.6], [4719.4, 4462.4], [4700.9, 4467.7], [4682.8, 4473.9], [4741.0, 4484.9], [4720.4, 4491.6], [4699.7, 4498.1], [4679.0, 4504.5]],
  kriRow: [[4791.9, 4459.4], [4802.1, 4467.6], [4812.2, 4475.4], [4822.4, 4483.8], [4832.6, 4491.9], [4842.6, 4500.2], [4852.9, 4508.5], [4863.4, 4515.7], [4876.4, 4516.5], [4889.5, 4517.1], [4902.6, 4517.4], [4919.1, 4517.9]],
  kriShed: [[4821.9, 4505.8], [4979.6, 4521.3], [4780.4, 4534.9], [4915.4, 4541.4], [4745.4, 4601.4], [4770.5, 4622.3], [4765.4, 4635.3], [4766.1, 4668.4], [4686.8, 4670.2], [4682.9, 4689.6]],
};
const PORTS = [[5026.8, 4471.6], [4734.2, 4481.7], [4715.2, 4485.6], [5023.9, 4487.6], [4798.6, 4491.4], [4694.4, 4492.2], [4672.4, 4501.1], [4811.4, 4502.1], [5020.8, 4504.1], [5017.1, 4520.2], [4939.8, 4544.9], [4862.1, 4545.6], [4750.4, 4546.0], [4922.2, 4546.9], [4795.6, 4548.2], [5006.4, 4553.1], [4937.8, 4561.8], [4743.7, 4562.8], [4860.2, 4562.8], [4793.5, 4564.7], [4919.9, 4565.6], [5000.9, 4568.9], [4935.9, 4578.4], [4740.4, 4579.1], [4857.9, 4579.9], [4790.6, 4580.9], [4917.9, 4582.4], [4995.4, 4584.9], [4678.1, 4589.6], [4989.9, 4600.2], [4740.1, 4606.1], [4677.8, 4606.4], [4789.8, 4607.6], [4697.6, 4614.2], [4984.4, 4615.6], [4677.0, 4622.5], [4742.5, 4622.6], [4794.4, 4624.4], [4696.8, 4630.8], [4676.6, 4638.9], [4746.6, 4639.3], [4799.0, 4640.9], [4696.4, 4647.1], [4676.2, 4655.4], [4752.4, 4656.1], [4759.8, 4672.7], [4708.9, 4673.9], [4692.5, 4674.5], [4725.1, 4675.1], [4720.1, 4717.1], [4714.2, 4734.4], [4731.4, 4747.6]]; // carports with a broad white edge, see canopies.js

// The low houses are one house under two slopes, but the game lifts each half by the ground under it: their ridges stood up to 1.4 m apart, and five houses in the west lay deep in the hill.
// [x, z, height of the ground floor in the game, m, and x, z of the door down at the ground where the floor is now too high for one of the game's own] of the halves that are raised: until the ridges meet, and 1.3 m of the wall shows on the upper side. By sums from the outlines, not measured in the city.
export const FLOORS = [
  [4666, 4639, 66.7], [4666, 4656, 67.1], [4667, 4623, 67.1], [4668, 4590, 69.7, 4669.7, 4588.1], [4668, 4607, 68.1], [4668, 4660, 66.5], [4669, 4627, 66.6], [4669, 4644, 66.2],
  [4670, 4594, 69.1], [4670, 4611, 67.5], [4692, 4685, 64.6, 4694.2, 4689.4], [4706, 4648, 63.1, 4701.7, 4646.1], [4707, 4632, 63.4, 4702.1, 4629.8], [4707, 4740, 61.2], [4708, 4615, 63.6, 4709.4, 4613.6], [4709, 4684, 62.4, 4710.2, 4679.1],
  [4710, 4718, 61.8], [4724, 4685, 61.5, 4726.2, 4683.6], [4741, 4747, 58.2], [4750, 4580, 64.4], [4750, 4607, 63.4], [4753, 4623, 62.9], [4754, 4564, 65.1], [4757, 4640, 62.3],
  [4761, 4547, 66.1], [4762, 4657, 61.3], [4770, 4674, 60.7],
];

export function settle(buildings) {
  for (const b of buildings) {
    const floor = houseAt(FLOORS, b.r[0]);
    if (!floor || b.h !== 26) continue;
    b.floor = floor[2];
    if (floor.length > 3) b.doors = floor.slice(3);
  }
  settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
  for (const b of buildings) if (b.c === 'carport' && houseAt(PORTS, b.r[0])) b.edge = WHITE;
}
