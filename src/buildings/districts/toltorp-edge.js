// Toltorp beyond the southern edge of the map, x 690 to 1010, z 4140 to 4600: nine rows of terraces with their stores in the front yards, twelve brick houses with wings round a garden, and villas.
// Outlines, heights and roof colours: pipeline/toltorp-edge.json. Sources, and what is a guess: docs/reference/toltorp.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { PARAPET } from '../roofs.js';
import { settleHouses } from './settle.js';

const COPPER = '#7fae9b';
const villa = (more) => ({ style: WOOD, walls: ['#e4e2da', '#dfdccf', '#e6e3dc'], ...more });

// The rows from north to south: the middle of each, x and z, and its chimneys, one for every home, from the western end as parts of the roof's length and depth (`chimneys` in suburbs.js).
// `high`: metres over the roof itself, off their shadows on it.
const PALE = '#d3d2ca', DARK = '#3a3b3b';
const along = (n, first, step, off, half, high, col) => ({ at: Array.from({ length: n }, (_, i) => first + i * step), off, size: [half, half], up: high - PARAPET, col });
const low = (n, first, step, off, vent, ventOff) => [along(n, first, step, off, 0.4, 0.85, PALE), along(n, vent, step, ventOff, 0.2, 0.3, DARK)];
/** The deeper rows: a broad chimney and a thin pipe between every two homes, and one at each end. */
const deep = (first, pipe, col) => [
  { ...along(3, first, 0.247, 0.27, 0.75, 0.9, col), size: [0.65, 0.8] }, along(3, pipe, 0.247, -0.36, 0.13, 1.6, DARK), along(1, 0.03, 0, 0.27, 0.5, 0.9, DARK), along(1, 0.97, 0, -0.36, 0.45, 0.9, DARK),
];
const ROWS = [
  [808.05, 4201.4, low(7, 0.021, 0.141, -0.21, 0.066, -0.67)], [827.85, 4227.9, low(7, 0.02, 0.141, 0.17, 0.052, 0.7)], [838.5, 4255.5, low(5, 0.025, 0.197, -0.18, 0.085, -0.64)],
  [855.5, 4284.7, low(4, 0.026, 0.245, 0.17, 0.096, 0.66)], [877.2, 4305.15, low(5, 0.02, 0.197, -0.2, 0.077, -0.72)], [896.6, 4332.5, low(5, 0.02, 0.198, 0.12, 0.073, 0.65)],
  [914.4, 4360.7, deep(0.253, 0.235, PALE)], [934.65, 4385.7, deep(0.262, 0.235, DARK)], [957.3, 4408.4, deep(0.258, 0.23, DARK)],
];

export const LOOKS = {
  ...Object.fromEntries(ROWS.map(([, , chimneys], i) => [`teRow${i}`, { style: LAMELLA, plain: 1, walls: ['#dedbd0'], roof: 'flat', cap: '#e6e5e0', noPlant: 1, stack: 0, chimneys }])),
  teRowShed: { style: PLAIN, walls: ['#6b5a4c'], roof: 'flat', cap: '#cfcfca', noPlant: 1 },
  teBrick: { style: LAMELLA, plain: 1, villa: 1, walls: ['#87513f', '#8c5644'], brick: 1, roof: 'flat', cap: COPPER, noPlant: 1 },
  teVilla: villa(), teVillaTiles: villa(), teVillaFlat: villa({ roof: 'flat', noPlant: 1 }),
  teShed: { style: PLAIN, walls: ['#cfccc2'] }, teShedTiles: { style: PLAIN, walls: ['#8c4a3a'] },
};

// The middle of each house, x and z.
const HOUSES = {
  teRowShed: [
    [791.3, 4224.8], [798, 4219.7], [804.75, 4214.65], [811.3, 4209.7], [818, 4204.5], [824.65, 4199.55], [831.25, 4194.7], [840.95, 4207], [834.3, 4211.85], [827.7, 4216.95],
    [820.95, 4221.95], [814, 4227.1], [807.35, 4232.2], [800.5, 4237.25], [827.5, 4273.9], [834.35, 4269.35], [841.25, 4264], [848.05, 4258.85], [854.55, 4254.05], [837.35, 4286.85],
    [857.9, 4271.75], [850.9, 4276.8], [844.2, 4281.85], [866.25, 4323.6], [873.05, 4318.95], [879.85, 4313.55], [886.75, 4308.5], [893.25, 4303.75],
    [876.25, 4336.55], [883.05, 4331.1], [889.4, 4326.7], [895.9, 4321.75], [902.35, 4316.45], [895.85, 4362.1], [903, 4356.4], [909.75, 4351.05], [916.8, 4345.6], [916.3, 4386.85], [923.2, 4381.35],
    [930.2, 4375.9], [936.8, 4370.7], [939.1, 4409.25], [946.1, 4404], [952.95, 4398.75], [959.8, 4393.3],
  ],
  teBrick: [[892.5, 4237.5], [946.65, 4232.85], [968.25, 4234.7], [989.75, 4236.1], [962.45, 4264.5], [990.65, 4266.3], [934.2, 4279.75], [950.85, 4295.9], [987.95, 4292.2], [964.8, 4312.1], [978.55, 4327.9], [992.5, 4343.8]],
  teShedTiles: [[790.45, 4149.1], [775.85, 4185.4], [934.8, 4467.55], [702.1, 4584.65]],
  teVilla: [[765.2, 4151.55], [749.05, 4163.9], [736, 4177.65], [721.15, 4192.75], [705.05, 4156], [855.45, 4158.15], [698.05, 4145.5], [929.5, 4202.15], [978.3, 4424.15], [993.65, 4445.55], [961.5, 4464.4], [985.65, 4478.8], [944.8, 4482.95], [959.5, 4502.05], [972.35, 4521.65], [990, 4540.95]],
  teVillaTiles: [[762.5, 4189.15], [784.4, 4173.7], [807, 4158.15], [933, 4448.3], [691.4, 4591.75]],
  teShed: [[753.05, 4196.2], [860.5, 4266.4], [717.6, 4180.9], [922.55, 4198.8], [926.6, 4340.3], [969.75, 4386.75]],
  teVillaFlat: [[883.05, 4177.55], [904.5, 4187.4], [744.95, 4205.5], [736.2, 4208.8]],
};

export const settle = (buildings) => settleHouses(buildings, [...ROWS.map(([x, z], i) => [x, z, `teRow${i}`]), ...Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look]))], LOOKS);
