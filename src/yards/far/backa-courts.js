// The courts and forecourts of Backa's estates that sagengatan.js does not have, traced off the city's aerial photo of 2025 (CC0) to about a metre: the L-shaped houses' court (870,-4535),
// the new houses north of it, two courts at Backa Röd, and the yard of the nursery school at (945,-4445). The streets and footpaths that lead here belong to the network. See docs/reference/brunnsbo.md.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';

const SLABS = '#8a7b71', CREAM = '#a29985', WORN = '#83786f', SAND = '#b89c7d', SOIL = '#7f6c58', GRASS = '#6f7f45', RUBBER = '#4d6e4a', TURF = '#35603f', WHITE = '#d4d8d3', BUSHES = '#7d6647', WOOD = '#9a7650';

// The L-shaped houses: one walk round two lawns. Its outer edge from the corner between the houses, clockwise
const WALK = [[852, -4560], [858, -4563.4], [865, -4562], [883, -4557.8], [884, -4556.4], [882.5, -4552.5], [885, -4550], [891, -4545.5], [897, -4538.5], [900, -4534], [907, -4533], [910, -4531], [900, -4530.5], [890, -4528], [881, -4524.5], [877.4, -4518.5],
  [869, -4507], [865, -4505], [860.4, -4510], [858.6, -4513.6], [868, -4512.4], [874, -4520.6], [876.6, -4525], [876.6, -4538], [871, -4541], [864, -4545], [861, -4548.5], [859, -4555], [855, -4555.5], [854, -4551.5], [849, -4543], [844, -4534], [843.5, -4531], [836.9, -4533.2], [850.1, -4558]];
const LAWNS = [[[860, -4556.5], [865, -4558.3], [871, -4558.4], [875, -4554], [876.6, -4549], [876.2, -4540.8], [871, -4543.8], [865, -4546.6], [862, -4549]],
  [[881, -4551.5], [885, -4548.4], [891, -4543], [896.5, -4536.2], [896, -4533.5], [888, -4531], [884, -4530.2], [880.4, -4533], [880.2, -4543]]];
const PLAYGROUND = [[864.4, -4540.4], [870.4, -4540.4], [876.2, -4537.6], [876.2, -4525.2], [873.4, -4521], [868.2, -4514.2], [864, -4516]];
// The new houses: slabs between the first two and round the beds, and paving with room for cars between the next two
const BEDS = [[[845, -4626.5], [849, -4625.4], [848, -4620], [846, -4621.4]], [[850.4, -4625], [857.5, -4623], [856, -4617.5], [849.6, -4619.2]], [[833.6, -4633.4], [842.6, -4630.4], [840, -4621.8], [831.4, -4624]]];
const PASSAGE = [[850.8, -4604.6], [858.4, -4602.6], [865.4, -4629], [866.4, -4633], [848, -4632], [839, -4634.8], [833, -4636], [828.4, -4619.6], [830.1, -4619.8], [854.8, -4612.6]];
const PARKING = [[872.8, -4606.8], [876.3, -4619], [877.5, -4627], [898, -4622], [899, -4613], [896.9, -4600.9], [893, -4594], [873.6, -4598.5]];
const EDGE = [[149, -4043.7], [155, -4041], [151.5, -4035.5], [149, -4030], [146.5, -4024], [142, -4017], [140.8, -4012], [138.4, -4009.4], [137.4, -4003.2], [128, -4004.4]];
// The gardens between that walk and the house, a patio's width apart: [from, to] in metres along the wall
const GARDENS = [[3, 11], [15, 22], [26, 33], [36, 42]].map(([from, to]) => [[from, 0.8], [to, 0.8], [to, 3.4], [from, 3.4]].map(([s, out]) => [128 + 0.471 * s + 0.881 * out, -4004.4 - 0.881 * s + 0.471 * out]));
const LONG_YARD = [[183, -4060], [192, -4056.5], [203, -4060], [204.4, -4070], [208.4, -4073], [206.6, -4079], [202.4, -4084], [200.6, -4089], [202.6, -4096.8], [206, -4100.4], [213, -4103.4], [209, -4116], [205, -4117.6], [206.6, -4110], [200.8, -4107], [196.4, -4099.5], [194.6, -4090], [189, -4080]];
const OFFICE_YARD = [[221.5, -4096], [226, -4093.8], [227, -4095.6], [236.3, -4090.8], [234.6, -4088], [238.6, -4084], [234.4, -4076.6], [222.8, -4082], [221, -4089], [213.5, -4086], [212, -4088], [217, -4091.6]];
// The nursery school: soft green ground with a small pitch, and a sandpit against the wall
const NURSERY = [[935, -4434.9], [975.9, -4439.7], [975, -4443.6], [970, -4446], [964, -4450.4], [958.4, -4450], [953.6, -4450.6], [949.8, -4449], [944, -4453], [939.5, -4454], [932.9, -4453]];
const SOFT = [[935.4, -4443], [935.4, -4450], [937, -4452.8], [940, -4453], [949.4, -4448.4], [950.4, -4443.6], [949.6, -4440.6], [942, -4441.4]], PITCH = [[940.6, -4452], [947.7, -4448], [945.7, -4444.2], [938.4, -4448.2]], SECOND = [[960, -4449], [966.6, -4445.6], [960, -4443.6]], PIT = [[935.6, -4438.6], [941.2, -4439.4], [941, -4441.2], [935.5, -4442.4]];

/** Asphalt: the bays by the first of the new houses, and the car park at Backa Röd. */
export const YARDS = [
  [[[807.6, -4612], [810, -4622.6], [817.6, -4622.9], [828, -4619.7], [829.8, -4618.8], [827.1, -4609.4], [819, -4609.4]]],
  [[[188, -4025.6], [199, -4021.6], [206.6, -4017.6], [202.6, -4011], [197.8, -4000.6], [194.4, -3996.4], [187.6, -3999], [183.4, -3990], [176.5, -3990], [184, -4005], [191.4, -4019.4]]],
];

/** Walks and slabs with the lawns and beds cut out of them, sand and plots. */
export const COURTS = [
  [SLABS, WALK, ...LAWNS], [SAND, PLAYGROUND], ['#8b857c', disc(872.8, -4549.6, 2.6, 4)],
  [SOIL, [[881.6, -4523.4], [889.6, -4526.8], [900.5, -4529.2], [901.8, -4521], [890, -4517.6], [882.6, -4510.8], [878, -4516.8]]],
  [CREAM, PASSAGE, ...BEDS], ...BEDS.map((bed, i) => [i < 2 ? GRASS : SOIL, bed]), [CREAM, PARKING],
  [SLABS, EDGE, ...GARDENS], ...GARDENS.map((bed) => [GRASS, bed]), [SLABS, [[154, -4038.4], [166, -4033], [164.8, -4029.2], [152.8, -4035.4]]], [WORN, LONG_YARD], [WORN, OFFICE_YARD],
  [SLABS, NURSERY, SOFT, SECOND, PIT], [RUBBER, SOFT, PITCH], [RUBBER, SECOND], [TURF, PITCH], [SAND, PIT],
  [SAND, [[980, -4459.6], [987.6, -4460.4], [988, -4453], [980.4, -4452.4]]], [SAND, [[985.4, -4444.6], [990, -4445], [989.6, -4440], [985.6, -4439.4]]],
];

/** Beds along the walks, the planted strip between the cars, and the lines of the small pitch. */
export const LINES = [
  [BUSHES, [[855.2, -4555.2], [857.6, -4555], [858.8, -4550], [856, -4549.6]]], [BUSHES, [[871.4, -4557.6], [874.6, -4553.6], [876, -4549], [875.2, -4549], [873.4, -4553.4], [871, -4556]]], [BUSHES, [[881.4, -4551], [884.4, -4548.4], [881, -4547.4]]],
  [BUSHES, way(1.5, [[887.6, -4620.4], [886.6, -4614], [884.4, -4606], [881.6, -4596.4]])], [BUSHES, disc(887.2, -4620, 2.6)], [BUSHES, disc(155.6, -4037.9, 1.2, 0.8)],
  ...PITCH.map((a, i) => [WHITE, way(0.08, [a, PITCH[(i + 1) % 4]])]),
];

/** Rows of bays: by the new houses, slanting in the paving between them, and at Backa Röd, where the photo has none taken. */
export const ROWS = [[812.9, -4618.8, 811.5, -4614, 3, 344, 35], [823.9, -4616.4, 822.6, -4611.6, 3, 344, 35], [881.9, -4612.6, 879, -4603.6, 4, 311, 90], [889.8, -4612, 888.3, -4608.8, 2, 311, 100], [198.2, -4011.6, 194.4, -4003.8, 4, 333, 0]];

/** Boxes of wood in the plots; the blue and white covers behind the office; the nursery school's shed, and its canopy, which is round on one side in the photo. Heights are guesses. */
export const BLOCKS = [
  ...[[884.6, -4521.6], [888.4, -4522.8], [893.6, -4525.4], [896.8, -4525.8], [886.4, -4518]].map(([x, z]) => [x, z, 2.2, 1.1, 0.35, 340, WOOD]),
  ...[[223.9, -4087.3, '#c9ccca'], [226.6, -4086, '#2f6ea3'], [229.4, -4084.7, '#3f8ab0'], [232.2, -4083.4, '#b5b3a4']].map(([x, z, colour]) => [x, z, 2.9, 6, 2.6, 335, colour]),
  [952.3, -4446.8, 3, 6, 2.4, 0, '#5c5a55'], [971.6, -4451.4, 6.4, 9.6, 2.8, 345, '#737d7b'],
];

/** What one plays on: which it is was guessed from the shadows. */
export const PLAY = [
  ['tower', 869.6, -4527, 0.4, 0.5, 1], ['swings', 868.4, -4534.6, 0.3, 0.5, 2], ['rocker', 873.6, -4533, 0.2, 0.5, 0], ['rocker', 867.4, -4519, 0.8, 0.5, 3], ['logs', 872.8, -4549.6, 1.2, 0.5, 0],
  ['tower', 956.8, -4446.4, 0.1, 0.5, 2], ['swings', 984, -4456.4, 0.1, 0.5, 1], ['rocker', 987.6, -4442.4, 0.4, 0.5, 2],
];

/** The mapped footpaths end at these courts: they would lie on top of them. */
export const WALKLESS = [WALK, PASSAGE, PARKING, EDGE, LONG_YARD, OFFICE_YARD, NURSERY];
