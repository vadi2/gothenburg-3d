// North of Tynnered, off the city's aerial photo of 2025 (T70): what the children of a preschool, two rows of homes and a school play on, the allotments west of the bus depot's office,
// and the two roofs of the petrol station for lorries. What the swings and towers look like, how high the roofs are and what grows on the plots is not in the photo: a guess.
// m, x east and z south; src/yards/far.js says what is read here.
const GREEN = '#41664a', SAND = '#c9b08c', ASPHALT = '#8b8580';

export const COURTS = [
  // The preschool's yard, (-4705, 3688)
  [SAND, [[-4718, 3680], [-4712, 3678], [-4703, 3674.5], [-4697, 3673], [-4689, 3675], [-4686, 3683], [-4690, 3687.5], [-4694, 3690], [-4695, 3697.5], [-4700, 3699], [-4705.5, 3701], [-4708, 3692], [-4716, 3687], [-4719, 3683]]],
  [GREEN, [[-4727.5, 3670.5], [-4719, 3669.6], [-4710.5, 3665], [-4710, 3672], [-4714, 3677.4], [-4718, 3679.4], [-4723, 3676]]],
  [GREEN, [[-4686.5, 3688.5], [-4684, 3688], [-4678, 3688.5], [-4674, 3692], [-4676, 3695.5], [-4684.5, 3698.7], [-4686.5, 3693]]],
  // Between the rows of homes, on both sides of the path, (-4840, 3740) and (-4813, 3730)
  [SAND, [[-4849, 3730], [-4843, 3727.5], [-4838, 3732], [-4836, 3736], [-4829.5, 3743.5], [-4829, 3748.5], [-4839, 3757], [-4841, 3752], [-4840.5, 3749], [-4847, 3741], [-4850, 3736]]],
  [ASPHALT, [[-4830, 3719], [-4819, 3712], [-4811.6, 3723.2], [-4822, 3729.8]]],
  [SAND, [[-4822, 3730], [-4811.5, 3723.5], [-4803.5, 3735], [-4815, 3743.5], [-4819, 3738]]],
  // The school's yard along the hedge, (-4883, 3985), and the sand south of it
  [GREEN, [[-4895.8, 3943.4], [-4891, 3953], [-4884.5, 3966], [-4882.5, 3970], [-4889, 3975], [-4875.6, 3998.5], [-4880, 4003.5], [-4883, 4003.3], [-4887.9, 3998.5], [-4897.6, 3981.3], [-4898.6, 3973.9], [-4894.1, 3973.9], [-4894.7, 3953.5]]],
  [SAND, [[-4882.5, 3970], [-4879.5, 3972.5], [-4866, 3995.4], [-4867.7, 4000], [-4874, 4000], [-4875.6, 3998.5], [-4889, 3975]]],
  [SAND, [[-4878, 4008], [-4873, 4005], [-4868, 4008], [-4864, 4014], [-4864.6, 4020.5], [-4872, 4022], [-4874.5, 4015.5]]],
];

export const PLAY = [
  ['tower', -4710.5, 3684, 0.3, 0.5, 0], ['tower', -4703, 3687, 1.8, 0.4, 2], ['logs', -4702, 3692.6, 0.4, 0.6, 3], ['tower', -4683.5, 3692, 0.1, 0.5, 1],
  ['swings', -4844.3, 3732.8, 0.6, 0.5, 3], ['bar', -4844, 3739, 0.2, 0.5, 0], ['tower', -4839, 3737.2, 0.5, 0.5, 1], ['tower', -4839.4, 3745, 2.1, 0.5, 2], ['swings', -4833.4, 3747, 0.5, 0.5, 0],
  ['tower', -4818, 3732.4, 0.5, 0.5, 3], ['rocker', -4812.5, 3732, 0.3, 0.4, 1], ['rocker', -4808.4, 3732.6, 1, 0.6, 2], ['swings', -4813, 3737, 0.5, 0.5, 3],
  ['nest', -4888.4, 3978.8, 1.1, 0.4, 1], ['swings', -4880.6, 3975.6, 1.1, 0.5, 3], ['bar', -4877, 3984, 1.1, 0.5, 0], ['swings', -4872.6, 3990.4, 1.1, 0.5, 2], ['bar', -4870.8, 3996.8, 0.4, 0.5, 3],
  ['tower', -4873, 4010, 1.4, 0.5, 0], ['tower', -4868.6, 4016, 1.4, 0.4, 2],
];

/** The allotments, (-4883, 5611): rows of plots, each the middle of its western and of its eastern end, two rows between one lane of grass and the next. */
export const PLOTS = [
  [[-4911.4, 5595.3], [-4893.8, 5584.2]], [[-4903.9, 5599.5], [-4878, 5584.5]],
  [[-4905.2, 5608.9], [-4873.4, 5591.6]], [[-4897.2, 5613.6], [-4868.8, 5598.2]],
  [[-4896.3, 5622.4], [-4864.7, 5605.2]], [[-4893.7, 5630], [-4859.9, 5611.7]],
  [[-4887.4, 5636], [-4861.3, 5621.8]], [[-4881.2, 5641.7], [-4860.8, 5630.6]],
];

/** A flat roof on posts: its middle, long, wide, how high its underside is, how thick, turned by, colour; and how many posts on either side, and how far in from the edges they stand. */
const roof = (x, z, long, wide, high, thick, turn, colour, n, inset = 1) => {
  const a = (turn * Math.PI) / 180, at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
  const along = Array.from({ length: n }, (_, i) => (i / (n - 1) - 0.5) * (long - 2 * inset)), across = wide / 2 - inset;
  return [[x, z, long, wide, thick, turn, colour, high],
    ...along.flatMap((u) => [-across, across].map((v) => [...at(u, v), 0.2, 0.2, high, turn, '#c9cdcd']))];
};

const STATION = 86.5; // degrees: how the roofs and pumps of the petrol station are turned

export const BLOCKS = [
  // The lorries' petrol station, (-4680, 5220): solar cells over the pumps, and four roofs of glass, two on either side of the hut; the pumps on their two islands are a guess
  ...roof(-4667.1, 5223.4, 17.4, 8.7, 4.6, 0.5, STATION, '#2b3138', 3, 2),
  ...[-4669.4, -4664.8].flatMap((x) => [[x, 5223.4, 11, 0.9, 0.18, STATION, '#b4b2ac'], ...[[0.2, 5219.6], [-0.2, 5227.2]].map(([aside, z]) => [x + aside, z, 0.9, 0.5, 1.7, STATION, '#e4e6e4', 0.18])]),
  ...[[-4694.1, 5212.4], [-4694.4, 5216.9], [-4694.9, 5225.4], [-4695.4, 5231.2]].flatMap(([x, z]) => roof(x, z, 4.3, 6.2, 2.9, 0.12, STATION, '#a9bcc4', 2, 0.3)),
  // Three square awnings, blue and white in the photo and here all blue, in the school's yard
  ...[[-4890.6, 3985], [-4887.6, 3991], [-4884.6, 3996.8]].flatMap(([x, z]) => roof(x, z, 3.4, 3.4, 2.4, 0.12, -20, '#43538a', 2, 0.15)),
];
