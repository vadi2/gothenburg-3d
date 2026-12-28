// Roofs of garages and sheds between Hagen, Önnered and Grimmered, x -5000 to -4000 and z 2700 to 6750, that the game had wrong (T70). Most of those with a ridge were flat. Those that are flat
// have no shape in the lists, or a wrong one, so the game gave them a ridge. Most of those in LOW had their ridge, but too steep.
// Read off the city's aerial photo of 2025, where the slope away from the sun is darker than the other, with a sharp line between them, along the walls: the ridge (at an angle to them it is the edge of a shadow). A roof is flat if both halves are equally light, although
// a ridge in that direction would put one of them in shade. Where a ridge would run from north to south both are always light: there the shadow on the ground tells, which has a point behind a gable.
// A roof with one low slope looks the same as a flat one, and is flat here too. How steep they are is a guess.
import { PLAIN } from '../styles.js';
import { all, houseAt } from './settle.js';

/** Middle of each, x east and z south in metres. */
const RIDGED = [ // the ridge runs along the longer side
  [-4015.2, 3799.4], [-4118, 3887.6], [-4482.5, 5943.2], [-4833.6, 5080.1], [-4159.2, 2812.2],
  [-4651, 3537.1], [-4277.4, 3775.2], [-4982, 2947.1], [-4923.9, 3270.6], [-4795.4, 4042.6], [-4245.4, 4576],
  [-4925.1, 5250.6], [-4063.9, 4544.8], [-4445.8, 6015.7], [-4122.1, 5245.2], [-4231.8, 2995.4],
  [-4954.2, 6489.9], [-4932, 4821.4], [-4828.2, 3066.6], [-4868.2, 6570.7], [-4972.5, 3518.8], [-4912.9, 6612.8],
  [-4895.4, 6496.2], [-4652.3, 3668.5], [-4876.1, 3327.9], [-4814, 3001.6], [-4248.4, 5042.5], [-4857.4, 3550.4],
  [-4787.3, 3114.4], [-4259.2, 3800.2], [-4898.6, 3313.2], [-4862.6, 4742.4], [-4793.5, 5289.5], [-4224, 6204],
  [-4845.6, 3556.4], [-4853.4, 3531], [-4742.2, 3191.4], [-4768.4, 5284], [-4673.6, 3973.2], [-4857.2, 3472.4],
  [-4741.8, 4110.4], [-4927.6, 3357], [-4840.9, 2975.2], [-4435.3, 2869.4], [-4174, 4399.4], [-4446.9, 3585.6],
  [-4046.8, 4157.6], [-4029, 2996.7], [-4244.6, 3013.4], [-4464.2, 3731.2], [-4197.6, 2977.6], [-4399.8, 5358.9],
  [-4059, 4026.8], [-4925.2, 2943.4], [-4942.5, 4998.6], [-4028.5, 4172], [-4028.6, 3877], [-4102.6, 3006.8],
  [-4369, 6154], [-4835.6, 2972.4], [-4810.3, 3380], [-4831.8, 6592.5], [-4020.1, 3291.4], [-4997.8, 4877.8],
  [-4234, 3747.6], [-4880, 3107.2], [-4193.2, 6181.4], [-4367.4, 6651.3], [-4850, 6547.6], [-4933.4, 5060.6],
  [-4362.9, 4387], [-4804.5, 3408.6], [-4897.6, 6551.2], [-4404.2, 6474.4], [-4765.9, 4101.2], [-4417.6, 3296.6],
  [-4731.9, 6004.7], [-4883.1, 6432.8], [-4147.3, 4428], [-4911.5, 3423.6], [-4540.4, 3353.1], [-4029.9, 4443],
  [-4803.4, 5078.6], [-4138.8, 2838.8], [-4022.6, 3317.6], [-4087.8, 4142.4], [-4054.9, 4451.4], [-4290.5, 2963.2],
  [-4505.6, 3450], [-4480.5, 3336.1], [-4899.9, 3374], [-4904.4, 2909.4],
  [-4683, 3099.5], [-4807.8, 3121], [-4748.4, 3188.8], [-4914.4, 3185.8], [-4376.3, 3456.2], [-4240.6, 3698.2],
  [-4366.4, 4275.6], [-4949.2, 5045.4], [-4087.5, 4488.2], [-4789.7, 5709.4],
];
const TURNED = [ // the ridge runs across, from one long side to the other
  [-4488, 4781.8], [-4824.5, 5192.6], [-4102.8, 3907.8], [-4309.8, 3413.6], [-4705, 3569.5], [-4065.2, 2969.2],
  [-4000.7, 2973.6], [-4024.6, 2993.8], [-4217.8, 3091], [-4634.6, 3454.6], [-4433.5, 3279.1], [-4848.5, 3443.6],
  [-4558.4, 3665.5], [-4356.8, 3923.9], [-4303, 6203.4], [-4277.2, 6194.2], [-4859.5, 5264.5],
];
const HIPPED = [ // slopes on all four sides
  [-4217.4, 4108.7], [-4641.5, 5703.6], [-4141, 3843.4], [-4738, 3246.9],
];
const LOW = [ // wide, with gates on both sides, and hardly steeper than those with one slope beside them
  [-4600.2, 3810.7], [-4058.5, 3725.2], [-4844.5, 3207.6], [-4986.1, 3731.8], [-4976.8, 3747.4], [-4910.8, 3853.7],
  [-4891.8, 3884.6], [-4882.2, 3900.1], [-4863.3, 3931.1],
];
const FLAT = [
  [-4023.9, 3230.9], [-4072.2, 3772.2], [-4058.8, 3779.6], [-4137.2, 3910.4], [-4093.4, 3965.4], [-4086.3, 4088.6],
  [-4075.2, 4201.4], [-4139.6, 4246.2], [-4184.2, 4393.2], [-4043.9, 4426.8], [-4075, 4482.9], [-4257.7, 3034.2],
  [-4246, 3040.2], [-4239.6, 3050], [-4269.4, 3142], [-4294.5, 3669.2], [-4295.6, 3722], [-4191.7, 3760.8],
  [-4194.6, 4003.3], [-4332.8, 4057.2], [-4331, 4446.8], [-4286, 4586], [-4281.7, 4603.2], [-4167, 4579.2],
  [-4167, 4544.4], [-4009.9, 4699.2], [-4746, 5865.2], [-4697.3, 5859.8], [-4612.6, 5852.7], [-4616, 5884.7],
  [-4990.5, 6030.7], [-4731.8, 6067.3], [-4698.6, 6048.5], [-4879, 6223.4], [-4727.3, 6258], [-4680.2, 6337.8],
  [-4939.2, 6371.9], [-4663.2, 6432.8], [-4717.2, 6472.2], [-4724.6, 6484.2], [-4751, 6722.6], [-4073, 3880.8],
];

export const LOOKS = { doubleGarage: { style: PLAIN, walls: ['#e3dfd3'], pitch: 0.12 } };

const low = { rs: 'gabled', look: 'doubleGarage', hut: 1 }; // `hut`: sheet on the roof, not tiles
/** [x, z, what is set on the house there]. */
const ROOFS = [
  ...all({ rs: 'gabled' }, RIDGED),
  ...all({ rs: 'gabled', rx: 1, way: undefined }, TURNED), // `way`: garages beyond the old map have the degrees of their drive in it, which would keep the ridge from turning
  ...all({ rs: 'hipped' }, HIPPED),
  ...all(low, LOW),
  ...all({ rs: 'flat' }, FLAT),
];

const KINDS = new Set(['garage', 'garages', 'shed', 'annexe']);

/** After the other districts: some of these have a look already, and keep its walls. Returns how many it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const roof = KINDS.has(b.c) && houseAt(ROOFS, b.r[0]);
    if (roof) { Object.assign(b, roof[2]); found++; }
  }
  return found;
}
