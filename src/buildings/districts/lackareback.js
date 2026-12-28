// Beyond the south-eastern corner of the map in Mölndal, x 3380 to 4640 and up to z 4750: Lackarebäck with its villas, terraces and home for the old, the new houses on Larssons berg, and Stensjöberg.
// Outlines, roofs and heights: pipeline/lackareback.json. What was read off the photo of 2021 and what is a guess: docs/reference/lackareback.md.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const GREY = '#6b7074', EDGE = '#8d908f';
const LIGHT = ['#e3e2dc', '#dfdcd1', '#e2dccb', '#d9dad7'], BRICK = ['#8f5a48', '#a5795c', '#7f5344'];
const flat = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', fresh: 1, plain: 1, cap: EDGE, noPlant: 1, stack: 0, ...more });
const ridged = (walls, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, plain: 1, pitch: 0.4, ...more });

export const LOOKS = {
  // The streets named after the post: low houses with dark, shallow roofs, and four terraces with a step between the homes.
  lackDark: ridged(BRICK, { brick: 1, pitch: 0.3 }),
  lackRow: ridged(['#a5795c'], { brick: 1, tiles: undefined, sheet: '#474c50', pitch: 0.16 }),
  lackVilla: ridged(LIGHT, { pitch: 0.55 }),
  lackVillaDark: ridged(LIGHT, { pitch: 0.42 }),
  lackShed: { style: WOOD, walls: ['#6b5344', '#7c3f31', '#5a5c5b'], roof: 'flat', felt: '#5d6163', cap: '#5d6163', noPlant: 1, stack: 0 },
  lackGarage: flat(['#8d8f8c'], { felt: '#4b4f52' }),

  // Larssons berg, from 2018: towers of five floors with balconies, small blocks with a dark wing of one floor, terraces and cubes up the hill.
  lackPoint: flat(['#d9d8d2', '#cfcac0'], { plain: undefined, felt: GREY, balcony: { cols: ['#8d9396'], from: 1, every: 9 }, noPlant: undefined }),
  lackSmall: flat(['#dcdad2'], { plain: undefined, felt: '#8d9498' }),
  lackSide: flat(['#4c4f51'], { felt: '#43484c', cap: '#43484c' }),
  lackTank: { style: MODERN, walls: ['#b1b2ad'], blind: 1, gable: '#b1b2ad', roof: 'flat', felt: '#7d8388', cap: '#b1b2ad', noPlant: 1, shut: 1 },

  // Stensjöberg: cubes of two floors with flat grey roofs, all alike, and five larger houses at the way in.
  lackCube: flat(['#e2e1dc', '#4f5355'], { felt: '#7d8388' }),
  lackModern: flat(['#e2e1dc', '#c9c6bd'], { felt: '#8b9092' }),

  // The home for the old: tiled wings, a middle under green copper and a long house with a flat roof.
  lackHospTile: ridged(['#d9cfb8'], { felt: '#a5614a', pitch: 0.5 }),
  lackHospCopper: { style: LAMELLA, walls: ['#d9cfb8'], roof: 'hipped', sheet: '#8fae9f', plain: 1, pitch: 0.2 },
  lackHospLong: { style: LAMELLA, walls: ['#d3c7ae'], roof: 'flat', felt: '#a2948a', cap: '#8d7f72', plain: 1, noPlant: 1 },
  lackLink: flat(['#d9cfb8'], { felt: '#c3c7c8' }),
  lackHospDark: ridged(['#d9cfb8'], { felt: '#565b5e' }),
  lackHospGreen: { style: LAMELLA, walls: ['#d9cfb8'], roof: 'gabled', sheet: '#6f8577', plain: 1, pitch: 0.35 },
  lackHospBrown: ridged(['#8f5a48'], { brick: 1, felt: '#5e5046', pitch: 0.3 }),
  lackNursery: ridged(['#c9b48c'], { felt: '#b5694a', pitch: 0.35 }),

  lackKinder: flat(['#a5795c'], { brick: 1, felt: GREY }),
  lackKinderLow: flat(['#a5795c'], { brick: 1, felt: '#6b7278' }),
  lackSchoolDark: flat(['#8f5a48'], { brick: 1, felt: '#474a4b' }),
  lackSchoolLong: flat(['#8f5a48'], { brick: 1, felt: '#6b7278' }),
  lackSchoolLow: flat(['#8f5a48'], { brick: 1, felt: '#8b9092' }),
  lackSchoolWhite: flat(['#8f5a48'], { brick: 1, felt: '#d3d5d5' }),
  lackSchoolNorth: ridged(['#8f5a48'], { brick: 1, tiles: undefined, sheet: '#dfe3e4', fold: [[-9.4, 17.6, 4], [5.9, -20.9, 4]] }), // one white sheet: its eastern side is blue in the photo because it lies in the shade
  lackSchoolMiddle: ridged(['#8f5a48'], { brick: 1, tiles: undefined, sheet: '#7f878b', pitch: 0.22 }),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1; // doors on the real ground, see ground-doors.js

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  lackShed: [[3911.8, 4329.9], [3902.2, 4373.0], [3896.7, 4375.9], [3890.6, 4379.4], [3884.8, 4382.8], [3920.9, 4385.6], [3866.4, 4408.4], [3866.8, 4415.6], [3867.4, 4422.5], [3861.2, 4429.7], [3861.6, 4436.6], [3861.8, 4443.2], [3862.3, 4449.9], [3862.9, 4456.7], [3863.8, 4488.9], [3988.2, 4494.9], [4344.9, 4498.6], [3906.8, 4509.0], [3801.1, 4514.6], [3927.4, 4521.3], [4182.6, 4529.1], [3938.4, 4537.6], [4140.1, 4542.4], [3805.8, 4557.8], [3981.7, 4563.6], [4148.7, 4564.2], [4119.7, 4571.2], [3806.3, 4574.6], [3795.7, 4578.1], [4039.8, 4579.1], [4101.2, 4582.9], [3845.5, 4594.3], [4355.1, 4595.8], [3966.6, 4598.9], [4176.5, 4604.2], [3858.8, 4607.9], [3773.1, 4610.1], [3929.5, 4615.0], [3411.4, 4623.9], [4191.8, 4627.5], [3908.1, 4635.2], [3901.7, 4645.3], [4570.2, 4654.6], [3810.8, 4658.0], [3945.2, 4663.4], [4463.1, 4676.6], [4228.8, 4678.4], [3873.1, 4686.1], [3769.2, 4698.9], [4353.1, 4699.6], [3774.0, 4703.1], [3762.8, 4713.8], [3564.0, 4717.9], [4266.3, 4731.1], [3420.2, 4734.1], [3557.9, 4734.7], [4177.6, 4748.2], [4108.6, 4749.5]],
  lackVillaDark: [[3928.4, 4339.6], [3959.4, 4478.9], [3912.2, 4500.2], [3973.6, 4506.8], [3993.7, 4522.6], [3864.9, 4529.8], [4009.2, 4543.8], [3820.4, 4579.6], [3804.8, 4588.7], [4012.9, 4596.9], [3836.7, 4604.0], [3792.2, 4605.3], [3817.9, 4624.2], [3767.0, 4639.8], [3921.3, 4639.6], [3853.6, 4640.8], [3797.8, 4646.1], [3820.4, 4673.6], [3887.9, 4678.0], [3713.9, 4690.2], [3763.2, 4693.1], [3914.8, 4695.4], [3701.8, 4704.1], [3749.9, 4707.1], [3384.3, 4712.5], [3856.6, 4714.6], [3416.9, 4718.2], [3736.9, 4719.4], [3687.5, 4723.6], [3723.0, 4730.4], [3446.2, 4734.1], [3409.4, 4738.5], [3706.9, 4742.7], [3752.1, 4743.6]],
  lackDark: [[3951.8, 4343.1], [3973.7, 4351.1], [3877.8, 4358.9], [3994.8, 4360.2], [4016.1, 4368.9], [3943.8, 4374.1], [3860.7, 4374.6], [4036.7, 4378.6], [3978.1, 4383.6], [3848.8, 4392.5], [3952.9, 4392.9], [4003.1, 4394.5], [4027.8, 4404.6], [3963.1, 4411.0], [3837.9, 4420.4], [3975.1, 4427.1], [3985.8, 4442.4], [3835.9, 4444.0], [3996.8, 4457.4], [4054.1, 4470.4], [3837.4, 4471.2], [4007.1, 4473.2], [4095.6, 4480.8], [4079.6, 4488.0], [4062.6, 4494.8], [4023.1, 4494.9], [3936.0, 4498.3], [3838.5, 4501.6], [4045.2, 4502.0], [4131.8, 4502.9], [4111.1, 4510.6], [4090.6, 4518.4], [3941.4, 4519.1], [3827.8, 4526.1], [4073.2, 4526.0], [4053.8, 4532.8], [3994.9, 4533.1], [4011.6, 4555.9]],
  lackVilla: [[3898.4, 4346.7], [4041.1, 4455.9], [3880.7, 4514.2], [3958.8, 4548.5], [3832.2, 4553.9], [3976.2, 4560.1], [3986.3, 4579.0], [4029.3, 4579.9], [3860.6, 4582.1], [3872.2, 4592.2], [3959.6, 4605.5], [3883.9, 4607.4], [3998.9, 4610.2], [3946.3, 4620.4], [3870.9, 4626.6], [3984.3, 4627.9], [3966.6, 4643.8], [3835.9, 4657.3], [3731.2, 4659.8], [3906.1, 4660.2], [3778.2, 4666.1], [3740.5, 4669.1], [3938.4, 4671.9], [3802.4, 4692.6], [3873.1, 4697.1], [3779.2, 4711.9], [3835.3, 4716.8], [3889.8, 4720.6], [3841.1, 4729.1], [3769.6, 4734.4]],
  lackRow: [[3888.9, 4392.4], [3894.8, 4389.1], [3900.7, 4385.9], [3906.6, 4382.6], [3944.8, 4448.4], [3940.5, 4440.8], [3936.2, 4433.1], [3931.8, 4426.0], [3929.3, 4418.9], [3925.4, 4413.0], [3921.1, 4405.9], [3873.7, 4457.4], [3873.2, 4450.6], [3872.8, 4443.6], [3872.3, 4436.9], [3875.2, 4429.8], [3878.3, 4422.6], [3877.8, 4415.9], [3877.4, 4408.9], [3887.5, 4479.1], [3896.4, 4476.1], [3905.4, 4473.0], [3914.2, 4469.9], [3923.1, 4466.9]],
  lackTank: [[4367.5, 4447.1]],
  lackPoint: [[4219.6, 4558.9], [4243.1, 4597.6], [4267.8, 4634.9], [4292.6, 4667.6], [4325.9, 4698.0], [4374.0, 4723.1]],
  lackKinder: [[4132.8, 4565.4]],
  lackKinderLow: [[4082.6, 4576.7]],
  lackGarage: [[4258.9, 4583.6], [4262.8, 4617.3], [4342.0, 4688.7]],
  lackSide: [[4199.9, 4592.5], [4221.5, 4621.9], [4238.4, 4644.2], [4258.6, 4673.3], [4273.4, 4695.0], [4294.4, 4720.3], [4316.5, 4737.9], [4345.5, 4753.9]],
  lackHospTile: [[3385.3, 4597.4], [3446.7, 4629.4]],
  lackHospCopper: [[3428.0, 4598.6]],
  lackSmall: [[4190.7, 4601.4], [4210.2, 4630.9], [4228.2, 4653.4], [4247.8, 4680.7], [4262.9, 4702.1], [4284.1, 4729.8], [4308.9, 4748.1], [4339.4, 4766.2]],
  lackHospLong: [[3486.9, 4604.1]],
  lackLink: [[3461.9, 4604.3]],
  lackModern: [[4505.4, 4628.2], [4515.2, 4649.9], [4471.0, 4652.4], [4515.9, 4674.1], [4486.1, 4691.9]],
  lackHospDark: [[3381.1, 4647.8]],
  lackSchoolDark: [[4058.6, 4665.1]],
  lackCube: [[4565.6, 4666.8], [4553.5, 4671.5], [4541.4, 4674.3], [4583.6, 4688.4], [4570.9, 4689.8], [4558.1, 4692.4], [4546.1, 4696.6], [4533.8, 4701.9], [4521.4, 4706.9], [4580.4, 4711.3], [4568.4, 4711.6], [4555.9, 4715.3], [4543.9, 4719.5], [4532.1, 4723.9], [4519.9, 4726.7], [4572.8, 4732.8], [4560.1, 4735.3], [4548.2, 4739.6], [4536.1, 4744.0], [4524.2, 4748.4], [4570.8, 4753.2], [4559.1, 4758.6], [4547.0, 4763.7], [4534.9, 4768.2], [4574.9, 4772.4], [4562.9, 4777.6], [4550.8, 4782.2]],
  lackHospGreen: [[3475.4, 4692.9]],
  lackHospBrown: [[3494.2, 4702.6]],
  lackSchoolWhite: [[4080.6, 4710.8], [4071.3, 4716.1]],
  lackSchoolNorth: [[4093.8, 4675.3]],
  lackSchoolMiddle: [[4113.8, 4722.3]],
  lackNursery: [[3585.3, 4719.3, 62, 1]],
  lackSchoolLow: [[4042.7, 4745.5], [4105.7, 4688]],
  lackSchoolLong: [[4125.8, 4781.8]],
};

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z, ...more]) => [x, z, look, ...more])), LOOKS);
