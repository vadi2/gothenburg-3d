// Between the old eastern edge of the map and Delsjön, x 3759 to 4640, z 200 to 2500: the cabins of the camping ground, Skatås with its wooden huts, the allotments,
// and what stands in the woods by the lake. Outlines, eaves and roof colours: pipeline/beyond_edge.py (southeast) and pipeline/delsjon.json.
// What was read off the photo and what is a guess: docs/reference/delsjon.md.
import { signedArea } from '../shapes.js';
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { PALETTE } from '../colours.js';
import { settleHouses, houseAt } from './settle.js';
import FLOORS from './floors-delsjon.js';

const RED = ['#7d3a2d', '#83402f', '#74372c'], BROWN = ['#5d4a3b', '#6b5544'], PALE = ['#d9d3c0', '#cfc8ae', '#d6d6cf'];
const hut = (walls, more) => ({ style: WOOD, walls, roof: 'gabled', pitch: 0.38, stack: 0, sober: 1, ...more }); // the roof in the colour of the photo; no moulding under eaves as low as these
const low = (walls, more) => ({ style: LAMELLA, walls, roof: 'flat', plain: 1, noPlant: 1, stack: 0, grounded: 1, ...more });

export const LOOKS = {
  // The camping ground: two rows of cabins under small gables, a third under nearly flat dark ones, and the houses with kitchens and showers.
  delsjoCabin: hut(RED, { pitch: 0.45 }),
  delsjoCabinFlat: hut(BROWN, { sheet: '#474c50', pitch: 0.08 }),
  delsjoCampHouse: { style: LAMELLA, walls: ['#8a5a45', '#80523f'], roof: 'skillion', sheet: '#6b7376', pitch: 0.2, ridge: [0.98, 0.21], falls: [3830, -600], plain: 1, villa: 1, noPlant: 1, stack: 0, grounded: 1 }, // each half rises to its north end
  delsjoCampShop: { style: LAMELLA, walls: ['#8a5a45'], roof: 'gabled', sheet: '#6b7376', pitch: 0.12, plain: 1, grounded: 1 },
  delsjoCampWing: low(['#8a5a45'], { felt: '#808482', cap: '#9a9d9b', board: 0.2 }),

  // Skatås: long huts of boards on the slope and round the field, and the house with the changing rooms.
  delsjoHut: hut(RED),
  delsjoHutBrown: hut(BROWN, { sheet: ['#474c50', '#4d4c49'] }),
  delsjoHutGrey: hut(RED, { sheet: '#474c50' }),
  delsjoHutWing: hut(RED, { wings: 1, sheet: '#474c50' }),
  delsjoCentre: low(['#7f5344'], { brick: 1, felt: '#5d6c73', cap: '#c9ced0', noPlant: undefined }),

  // The allotments: a cottage on nearly every plot, the smallest outlines are sheds.
  delsjoCottage: { style: WOOD, walls: PALETTE[WOOD], roof: 'gabled', pitch: 0.5, stack: 0, sober: 1 },
  delsjoShed: { style: WOOD, walls: [...RED, ...BROWN, '#8b8f8a'], roof: 'gabled', pitch: 0.3, stack: 0, sober: 1 },
  delsjoClub: hut(['#d8c9a0'], { tiles: 1, pitch: 0.45, ridge: [0.08, 1] }), // two parts, side by side, each under a gable of its own

  // In the woods and by the water: villas, club houses, and halls of sheet.
  delsjoVilla: hut([...PALE, ...RED], { tiles: 1, pitch: 0.6, stack: undefined }),
  delsjoVillaWing: hut(PALE, { tiles: 1, pitch: 0.55, wings: 1, stack: undefined }),
  delsjoCafe: hut(PALE, { tiles: 1, pitch: 0.55, stack: undefined }), // the café in the wood, under reddish tiles
  delsjoCafeSheet: hut(PALE, { sheet: '#595b58', pitch: 0.55, stack: undefined }), // and its second house
  delsjoLastVilla: hut(PALE, { sheet: '#33373b', pitch: 0.75, ridge: [0.68, -0.73], hall: 2, stack: undefined, sober: undefined }), // the last one before the wood, at the end of the street in the south
  delsjoLastTerrace: low(PALE, { felt: '#808482', noPlant: undefined }), // the low part before it, with a terrace on top
  delsjoLastShed: hut(BROWN, { sheet: '#474c50', pitch: 0.12 }),
  delsjoClubFlat: low(['#7d3a2d'], { roof: 'gabled', sheet: '#6b7376', pitch: 0.08 }),
  delsjoBoats: hut(RED, { wings: 1, pitch: 0.36, sheet: '#6b7376' }),
  delsjoStore: { style: INDUSTRY, walls: ['#6f4236', '#5d5a52'], roof: 'gabled', pitch: 0.25, noPlant: 1 },
  delsjoStoreDark: { style: INDUSTRY, walls: ['#5d5a52'], roof: 'gabled', sheet: '#33383a', pitch: 0.25, noPlant: 1, dug: 1 }, // as the white hall below
  delsjoHall: { style: INDUSTRY, walls: ['#8d9698'], roof: 'gabled', sheet: '#3b444a', pitch: 0.12, gable: '#8d9698', noPlant: 1 },
  delsjoTent: { style: INDUSTRY, walls: ['#d9dcd7'], roof: 'gabled', sheet: '#e3e6e1', pitch: 0.4, gable: '#d9dcd7', noPlant: 1, dug: 1 }, // down to the yard, or its gate hangs half a metre above it
};

// Middle of each house on the map, x east and z south in metres, by look.
const HOUSES = {
  delsjoCabin: [[3774.5, 275.7], [3792.3, 283.1], [3777.5, 286.6], [3794.9, 290.9], [3780.7, 297.6], [3796.7, 298.4], [3782.2, 305.6], [3797.3, 306.6], [3783.8, 313.4], [3797.7, 314.7],
    [3785.2, 321.1], [3799.3, 322.4], [3786.9, 329.1], [3800.6, 330.1], [3809.2, 343.4]],
  delsjoCabinFlat: [[3814.7, 353.2], [3814.4, 361.8], [3818.4, 369.1], [3817.6, 377.8], [3821.7, 385.2], [3821.2, 393.6], [3824.9, 401.2], [3824.6, 409.4], [3828.5, 416.9], [3828.2, 425.4]],
  delsjoCampHouse: [[3797, 359.2], [3799.4, 371.9], [3805.9, 401.3], [3808.1, 414.4]],
  delsjoCampShop: [[3830.8, 437.6]],
  delsjoCampWing: [[3831.2, 449.6]],

  delsjoHut: [[4066.7, 211.8], [4082, 227.1], [4131.6, 242.8], [4006.6, 248.8], [4056.7, 269.9], [4141.6, 281.5], [4031.3, 285.1], [4065.4, 285.9], [4172.4, 293.4], [4232.4, 294.2],
    [4101.4, 309.9], [4055.8, 316.8]],
  delsjoHutGrey: [[4269.6, 277.4], [4246.4, 415.4], [4168.8, 419.8], [4173.9, 437.2], [4179.1, 454.3], [4249.4, 441.9], [4263.4, 269.3], [4257.7, 289.8], [4254.2, 303.9],
    [4598.7, 716.1], [4580.6, 732.5]],
  delsjoHutBrown: [[4022.3, 213.6], [3998.2, 222.3], [4030.3, 239.2], [4037.8, 253.7], [4073.2, 255.4], [4117.8, 261.9], [4154.9, 267], [4017.6, 269.6], [4096.4, 283.4],
    [4046.2, 302.9], [4079.6, 302.9], [4152.4, 363.6], [4165.8, 364.6], [4229.2, 448.9], [4215.2, 457.9], [4200.2, 467.4], [4341.6, 489.2], [4558, 846.6], [4558.1, 860.2], [4573.4, 871.1], [4560.1, 874]],
  delsjoHutWing: [[4228, 425.3]],
  delsjoCentre: [[4107.1, 366.1]],

  delsjoClub: [[4104.6, 1027.7], [4109.8, 1039]],

  delsjoVilla: [[4099.5, 747.8], [4115.2, 1513.6], [4103.1, 1593.4], [4123.5, 1613.3], [4146.6, 1638.5], [3962.9, 1530.3]],
  delsjoVillaWing: [[3920.4, 1407]],
  delsjoCafe: [[3868.4, 1851.1]],
  delsjoCafeSheet: [[3891.8, 1860.4]],
  delsjoLastVilla: [[3779.8, 2453.1]],
  delsjoLastTerrace: [[3776.2, 2457.4]],
  delsjoLastShed: [[3761.1, 2408.7], [3762.8, 2451.1]],
  delsjoClubFlat: [[4623.7, 950.4], [4617, 933.8]],
  delsjoBoats: [[4169.4, 1742.8]],
  delsjoStore: [[4536.2, 1006.5], [4527, 1023.1], [4549.1, 1051.5], [4178.4, 1457.2], [4136.7, 1489.7], [4130.3, 1781], [4151.9, 1785]],
  delsjoStoreDark: [[4541.5, 1077], [4576.8, 1073.7]],
  delsjoHall: [[4089.2, 1406.2]],
  delsjoTent: [[4566.9, 1044.7]],
  delsjoShed: [[3885.3, 1870.5], [3892.4, 1872.5], [4030.6, 1941.2], [3816.6, 451.8], [3916.2, 1369.8], [3969.8, 1542.8], [4188.5, 1509.2], [4191.4, 1525.2], [4086.7, 1592.5], [4116.1, 1599.3], [4132, 1661.2], [4220.7, 1715.8], [4225.4, 1723.5],
    [3978, 1941.4], [4572.4, 1065.3]],
};
const EDGE = 3759; // m, the map's old eastern edge
const COLONY = [3955, 990, 4312, 1270], COTTAGE = 18; // x0, z0, x1, z1, m; m2

export function settle(buildings) {
  let n = settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look])), LOOKS);
  for (const b of buildings) {
    const r = b.r[0], x = r[0] / 10, z = -r[1] / 10;
    const floor = x > EDGE ? houseAt(FLOORS, r) : null;
    if (floor) b.floor = floor[2]; // sunk into the slope else
    if (b.look || x < COLONY[0] || x > COLONY[2] || z < COLONY[1] || z > COLONY[3]) continue;
    b.look = Math.abs(signedArea(r)) / 100 < COTTAGE ? 'delsjoShed' : 'delsjoCottage';
    n++;
  }
  return n;
}
