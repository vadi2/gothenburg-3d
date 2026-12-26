// The new homes on the hill in Kikås, Mölndal, x 4228 to 4440, z 4390 to 4663 (T64): cubes of two floors under dark felt, joined in pairs by lower parts with garages.
// Outlines: pipeline/kikas-hill.json. What was read off the photo of 2021 and what is a guess: docs/reference/lackareback.md.
import { LAMELLA, PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';

const FELT = '#50565d', EDGE = '#8d908f';
const flat = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'flat', felt: FELT, fresh: 1, plain: 1, cap: EDGE, noPlant: 1, stack: 0, grounded: 1, ...more });

export const LOOKS = {
  hillWhite: flat('#e2e1dc'),
  hillDark: flat('#4f5355', { cap: '#43484c' }),
  hillPair: flat('#e2e1dc'),
  hillRow: flat('#dedcd5'),
  // with solar cells from edge to edge
  hillSun82: flat('#e2e1dc', { solar: { at: [[4366.5, 4487.2, 4365.8, 4491.3, 6.6], [4365.0, 4496.3, 4364.5, 4499.9, 6.6]] } }),
  hillSun87: flat('#e2e1dc', { solar: { at: [[4380.6, 4489.9, 4379.7, 4495.0, 6.5], [4378.9, 4498.9, 4378.2, 4502.8, 6.5]] } }),
  hillSun94: flat('#e2e1dc', { solar: { at: [[4401.7, 4497.1, 4396.5, 4509.3, 5.6]] } }),
  hillSun118: flat('#e2e1dc', { solar: { at: [[4405.5, 4528.4, 4397.6, 4538.4, 7.1]] } }),
};

// The lower parts: middle, and the way to the drive that their garage looks onto, east and north; 1 for one without a garage.
const SIDES = [
  [4319.9, 4407.5, -0.8, -0.55],
  [4297.1, 4401.55, 0.25, -0.97],
  [4264, 4407.4, -0.35, -0.94],
  [4281.1, 4405.7, 0.25, -0.97],
  [4251.7, 4428.5, 0.25, 0.97],
  [4321.8, 4436.05, -0.88, 0.47, 1],
  [4314.3, 4450.2, -0.88, 0.47],
  [4285.55, 4461.6, 0.8, 0.6],
  [4308.25, 4490.45, 0.75, 0.65],
  [4242.2, 4494.1, 0.46, 0.89],
  [4374.65, 4491.35, -0.17, -0.98],
  [4394.85, 4497.15, -0.42, -0.9],
  [4268.2, 4510.65, 0.65, 0.76],
  [4412.35, 4506, -0.58, -0.81],
  [4329.5, 4521.5, 0.68, 0.73],
  [4374.8, 4520.4, 0.28, 0.96],
  [4427.6, 4518.8, -0.74, -0.67],
  [4409.95, 4539.55, 0.7, 0.7],
  [4288.65, 4533.55, 0.86, 0.52],
  [4343.2, 4538.45, 0.9, 0.43],
  [4373.55, 4559.15, -1, 0],
  [4344.75, 4556.5, 1, 0],
  [4298.65, 4562.35, 0.98, 0.18],
  [4337.5, 4573.25, 0.89, -0.45],
  [4312.55, 4592.45, 0.8, 0.6],
];
for (const [i, [, , east, north, none]] of SIDES.entries()) LOOKS[`hillSide${i}`] = { style: PLAIN, plain: 1, walls: ['#565a5b'], roof: 'flat', felt: FELT, cap: '#43484c', ...(none ? { shut: 1 } : { gates: [east, north] }) };

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  hillDark: [[4257.2, 4408.8], [4291.7, 4406.6], [4309.3, 4456.2], [4415.1, 4512.8], [4429.6, 4525.6], [4338, 4580.6]],
  hillWhite: [[4275.8, 4411.6], [4311.8, 4404.4], [4322.3, 4417.2], [4241.9, 4428.7], [4257.8, 4434.6], [4316.2, 4442], [4277.4, 4457.3], [4286.9, 4471.5], [4299.2, 4487.2], [4310.4, 4500.4], [4322.8, 4514.2], [4337.5, 4529.6], [4364.9, 4517.6], [4384.8, 4524.4], [4417.4, 4547.7], [4375.4, 4548.1], [4374.2, 4570.3], [4347.6, 4544], [4347.8, 4563.4]],
  hillSun82: [[4365.4, 4493.4]],
  hillSun87: [[4379.6, 4496]],
  hillSun94: [[4399.3, 4503.4]],
  hillSun118: [[4401.5, 4533.6]],
  hillPair: [[4235.5, 4491], [4248.8, 4497.7], [4262.5, 4506.2], [4274, 4515.6], [4284.7, 4527.4], [4292.6, 4540.1], [4297, 4555.2], [4300, 4569.8], [4308, 4586.8], [4317.2, 4598.6]],
  hillRow: [[4343.4, 4607.4], [4351.7, 4619.3], [4359.9, 4631.1], [4367.7, 4643], [4376.1, 4654.4], [4369.4, 4587.8], [4377, 4603.1], [4388.4, 4616.4], [4394.8, 4630.3], [4397, 4645.1]],
};

export const settle = (buildings) => settleHouses(buildings, [
  ...Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])),
  ...SIDES.map(([x, z], i) => [x, z, `hillSide${i}`]),
], LOOKS);
