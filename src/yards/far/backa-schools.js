// The ground round Skälltorpsskolan, its wing south of it, the nursery school east of Sägengatan and the farm by the church in Backa, traced off the city's aerial photo of 2025 (CC0) to about a metre.
// The car parks beside them are in sagengatan.js; the streets and footpaths that lead here belong to the network, not to this list. See docs/reference/brunnsbo.md.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';

const ASPHALT = '#8d8882', WALK = '#a59d92', SAND = '#b89c7d', BARK = '#a98f7a', ORANGE = '#c8703a', TURF = '#3f8558', WOOD = '#b39365', WHITE = '#d4d8d3', BUSHES = '#7d6647';

/** The same line with its corners cut twice: a wave painted by hand. */
const cut = (line) => [line[0], ...line.slice(1).flatMap(([x, z], i) => [0.25, 0.75].map((k) => [line[i][0] + (x - line[i][0]) * k, line[i][1] + (z - line[i][1]) * k])), line[line.length - 1]];
const round = (line) => cut(cut(line));
/** A rectangle round its middle, turned like the school: its long side falls 27 degrees to the south-east. */
const square = (x, z, long, wide) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * long * 0.4455 - j * wide * 0.227, z + i * long * 0.227 + j * wide * 0.4455]);

const NORTH_WALK = [[67.4, -4402.6], [66, -4404.6], [70, -4406], [80, -4404.5], [91, -4405], [98, -4404], [101, -4398], [106, -4391], [110, -4387], [118, -4384.5], [130, -4385.5], [137, -4387], [149, -4388.5], [149.5, -4383], [144, -4377.5], [146, -4371],
  [152, -4366.5], [160, -4363.5], [169, -4362], [180, -4362.5], [190, -4363], [199, -4367], [199.5, -4356], [191.4, -4345.4], [174, -4354.6], [171.8, -4348.8]];
const SOUTH_YARD = [[115.5, -4360], [163, -4335.8], [165, -4329], [168, -4323], [178, -4320], [180, -4314], [170, -4316], [157, -4321], [142, -4315.5], [124, -4315.8], [105, -4323], [84, -4332], [82, -4336], [86, -4342], [108, -4331.5], [119.5, -4333], [117, -4352]];
const WING_COURT = [[111.8, -4270.3], [133, -4259], [126, -4258.6], [119, -4257.6], [118, -4250], [112, -4246], [108, -4248.4], [101, -4250]];
const NURSERY_FRONT = [[283.1, -4151.9], [287, -4160], [291, -4158], [300, -4153], [309, -4150], [316, -4146], [310, -4141], [302, -4136.6], [302, -4123], [290.8, -4121.2], [281, -4126.4], [277, -4128], [271, -4130]];
const NURSERY_YARD = [[235.3, -4155.9], [258.2, -4144.5], [245.4, -4119], [240.8, -4120.6], [240.8, -4126.6], [231, -4131], [228, -4137], [222, -4140], [221, -4149], [226, -4152], [229.6, -4154]];
const FARM_YARD = [[871.8, -4336.9], [870.5, -4327], [875.5, -4320], [873, -4309], [870.5, -4305.5], [876, -4302.5], [887, -4301.5], [888, -4295], [876, -4298.5], [868, -4302.5], [862.5, -4293], [858, -4283], [848, -4276], [843, -4277], [846.6, -4281.1]];
const FARM_PLAY = [[877, -4320], [891.5, -4314.9], [900, -4318], [900, -4305], [897, -4302], [889, -4301.8], [876.8, -4303], [872, -4307]];
// What is set into them, each in a hole of its own: laid on top, the slope would come through
const IN_WALK = [[ORANGE, disc(94, -4401, 4, 2.6)], [SAND, disc(138, -4382, 4)]];
const IN_YARD = [[ORANGE, [[143, -4343], [147, -4340.6], [150.4, -4338], [150.4, -4333.6], [147.6, -4331], [143.4, -4331.6], [140.6, -4334.6], [140.8, -4340]]], [ORANGE, square(159.8, -4330.6, 4.6, 5)], [TURF, [[124.4, -4325.6], [141.8, -4325.6], [141.8, -4316.2], [124.4, -4316.2]]]];
const IN_NURSERY = [[SAND, disc(237.2, -4139, 4)]], IN_FARM = [[SAND, [[880, -4316.2], [887.4, -4313.4], [884.8, -4303], [877.4, -4304]]]];
const holes = (list) => list.map(([, ring]) => ring);

/** Asphalt: before the school's western front as far as its car park, before the wing, before the nursery school, and the farm's yard. */
export const YARDS = [
  [[[58.5, -4395], [50, -4407], [57, -4410], [64, -4406.5], [68, -4403], [60, -4387], [73, -4380], [71, -4374], [57, -4382], [43, -4356], [38, -4362], [52, -4385]]],
  [[[70, -4298], [80, -4299], [92, -4297], [99, -4290], [93.4, -4279.8], [84, -4281], [72, -4287], [68, -4289]]],
  [NURSERY_FRONT], [FARM_YARD],
];

/** The school's walk and yards, the court of the wing, and where the small children play. */
export const COURTS = [
  [WALK, NORTH_WALK, ...holes(IN_WALK)], ...IN_WALK, [ASPHALT, SOUTH_YARD, ...holes(IN_YARD)], ...IN_YARD, [ASPHALT, WING_COURT],
  [BARK, [[116.6, -4247.4], [122, -4246], [129, -4247.6], [132.6, -4242], [130, -4238], [123, -4240.4]]],
  [SAND, [[171, -4369.6], [182, -4369.6], [182, -4363.4], [171, -4362.8]]],
  [WALK, NURSERY_YARD, ...holes(IN_NURSERY)], ...IN_NURSERY, [WOOD, [[229, -4165], [232.5, -4163.5], [228.5, -4155.2], [225, -4156.7]]], [SAND, disc(215, -4129, 4)], [SAND, disc(223.4, -4129, 3.2)],
  [WALK, FARM_PLAY, ...holes(IN_FARM)], ...IN_FARM, [SAND, [[868.5, -4301.6], [875.8, -4297.6], [870, -4289.5], [862.9, -4293]]],
  ...[[82, -4377.4], [87, -4373.2], [94.4, -4369], [100.4, -4367]].map(([x, z], i) => [WOOD, square(x, z, i % 3 ? 4.6 : 3.2, i % 3 ? 4.6 : 3)]),
];

/** On them: three white waves through the yard, the lines of the small pitch, decks of wood, beds. */
export const LINES = [
  ...[0, 1.1, 2.2].map((k) => [WHITE, way(0.14, round([[118 + k, -4353.4 + k * 0.2], [123 + k, -4351.4], [126.6 + k, -4346], [130 + k * 0.8, -4342.4 - k * 0.5], [135.6 + k, -4341.4 - k * 0.6], [137.6 + k, -4337], [139 + k, -4331.4 - k * 0.5], [145, -4328.6 - k * 0.6], [152, -4329 - k * 0.5], [157, -4327.6 - k * 0.5]]))]),
  ...[[[125, -4325], [141.2, -4325]], [[125, -4316.8], [141.2, -4316.8]], [[125, -4325], [125, -4316.8]], [[141.2, -4325], [141.2, -4316.8]], [[133.1, -4325], [133.1, -4316.8]]].map((line) => [WHITE, way(0.1, line)]),
  [WOOD, square(105.6, -4251.2, 4.6, 5)], [WOOD, square(114, -4251, 5.6, 5.4)],
  [BUSHES, [[284.4, -4140], [286.4, -4139], [288, -4143], [290.4, -4149.6], [289, -4150.4], [285, -4143]]],
];

/** Cars along the pitch before the wing, and by the nursery school's store. */
export const ROWS = [[76.4, -4287, 86.6, -4281.8, 4, 207, 75], [292.8, -4127.2, 298.4, -4127.8, 3, 90, 90]];

/** What one plays on, guessed from the shadows as in sagengatan.js. */
export const PLAY = [
  ['rocker', 94, -4401.4, 0.3, 0.5, 1], ['tower', 138, -4382, 0.5, 0.5, 0], ['swings', 178, -4366, 0.5, 0.5, 1],
  ['rocker', 144.6, -4340.2, 0.2, 0.5, 2], ['rocker', 146.8, -4335, 0.9, 0.5, 0], ['bar', 159.8, -4330.6, 0.5, 0.5, 2],
  ['logs', 121.9, -4243.6, 0.5, 0.5, 0], ['nest', 127.4, -4242.6, 0.4, 0.5, 2],
  ['tower', 237.2, -4139, 0.3, 0.5, 3], ['sandpit', 215, -4129, 0, 0.5, 0], ['rocker', 224.6, -4146, 0.2, 0.5, 1],
  ['swings', 868.6, -4296, 0.6, 0.5, 2], ['rocker', 881.4, -4310, 0.4, 0.5, 1], ['tower', 894, -4308.6, 0.3, 0.5, 0],
];

/** The mapped footpaths end at these yards: they would lie on top of them. */
export const PATHLESS = [NURSERY_FRONT, FARM_YARD], WALKLESS = [NORTH_WALK, SOUTH_YARD, WING_COURT, NURSERY_YARD, FARM_PLAY];
