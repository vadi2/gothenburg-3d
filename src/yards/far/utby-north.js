// Utby's northern edge: villas, rows and houses by the wood, off the city's survey (pipeline/far/utby-north.json, T56). docs/reference/utby-north.md
export const BUILT = [[5000, -4600, 6000, -4010], [4985, -4046, 5000, -4024]], HEDGED = BUILT;

// All below is off the city's aerial photo of 2025 (CC0): m, x east and z south. The bays along the lane past the rows, and the court at its end
export const YARDS = [
  [[[5043, -4106], [5047.5, -4112], [5069, -4090], [5092, -4073.8], [5088, -4067.5], [5064, -4080.5], [5060, -4087.5]]],
  [[[5096, -4072.8], [5145, -4039.8], [5141.6, -4033.3], [5092.6, -4066]]],
  [[[5146.5, -4034], [5150.7, -4036.8], [5173.3, -4021.3], [5170, -4015], [5147, -4030.3]]],
  [[[5170, -4012.5], [5184.5, -4025.5], [5190, -4019.5], [5195.5, -4018.8], [5199, -4013.5], [5187.5, -4002.8], [5183, -4005]]],
];
export const ROWS = [
  [5046.8, -4108.2, 5063.8, -4089.6, 11, 42, 45], [5070, -4085.5, 5089, -4072.5, 10, 55, 50], [5096.5, -4068, 5118, -4053.9, 11, 57, 36], [5121.7, -4051.2, 5142.1, -4037.1, 10, 55, 50],
  [5149.8, -4032.6, 5170, -4018.7, 10, 55, 50], [5175, -4013.3, 5184.6, -4021.7, 6, 131, 65], [5186.7, -4007.1, 5194.6, -4014.2, 5, 131, 100]];
// The playground at the edge of the wood: three beds of sand and a red ball court with blue rings
const SAND = '#c2a28a', RED = '#b2543f', BLUE = '#4a83ad';
const round = (x, z, r) => Array.from({ length: 14 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 7), z + r * Math.sin((i * Math.PI) / 7)].map((v) => Math.round(v * 10) / 10));
export const COURTS = [
  [RED, [[5113.3, -4242.1], [5119.2, -4248.7], [5134, -4239.6], [5129.2, -4232.9]]],
  [SAND, [[5097.7, -4225.2], [5101.3, -4234.6], [5105.4, -4232.9], [5101.5, -4223.3]]], [SAND, [[5103.8, -4221.5], [5105.8, -4229.2], [5110.4, -4228.5], [5109.3, -4220.7]]], [SAND, [[5114, -4230.8], [5118.8, -4234.2], [5122.1, -4230.8], [5117.5, -4226.8]]],
];
export const LINES = [[BLUE, round(5117.2, -4243.7, 2.1)], [BLUE, round(5122.8, -4240.6, 1)], [BLUE, round(5129, -4236.7, 2.1)]];
export const PLAY = [['tower', 5106.8, -4225, 0.4, 0.5, 2], ['swings', 5118, -4230.5, 0.8, 0.4, 2], ['bar', 5101.5, -4229, 0.4, 0.3, 1]];
// Trees of far-trees.bin in a house or a hedge that was not there when it was made
export const FELLED = [[5089.5, -4498.5]];
