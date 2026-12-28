// Backa north of backa.js, z -4500 to -3950 (T72): Sägengatan's courts of red brick, the north of Backa Röd, the new blocks along Litteraturgatan, Litteraturtorget and Backa kyrka.
// Outlines and heights: pipeline/far_houses.py, area "sagengatan". Roofs, solar cells and, as the city's aerial photo of 2025 looks at them from the south-east, the walls on that side are read off it;
// what Sägengatan is made of is from the city museum's Moderna Göteborg, volume 3, the church after photos of it. docs/reference/brunnsbo.md says what is measured and what is a guess.
import { CHURCH, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { DECK, E, NURSERY, PLASTER, POINT, ROW, S, SHEET, STORE, W, WHITE, WHITES, floorsOf, pinDecks, slab } from './backa.js';
import { DECKS } from '../../yards/far/sagengatan.js';
import { settleVillas } from './brunnsbo-hills.js';
import { nameLooks, settleHouses } from './settle.js';

const NOWHERE = 99; // as in backa.js
// The ways the streets run here, turned by 30 degrees
const SOUTH_EAST = [0.87, -0.5], SOUTH_WEST = [-0.5, -0.87];

const WEST = [-0.98, 0.2], DARK = '#3f4443'; // the front of the church, and its openings
const BLACK = '#3c444a', CREAM = '#dbd3b4', LOUVRES = '#8d9499';
/** Sägengatan, 1968 to 1971: red brick on a ground floor of pale plaster, bays of balconies with fronts of blue sheet on the sides `to`, a low hipped roof. */
const brick = (x, z, ...to) => [x, z, { style: LAMELLA, walls: ['#b56a4a'], brick: 1, foot: [2.7, '#d9d0bc'], roof: 'hipped', wings: 1, pitch: 0.2, sheet: BLACK, eaves: 0.35, soffit: WHITE, stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to: to[0] }, dress: { stacks: to.map((t) => ({ to: t, every: 8, w: 3.8, deep: 1.1, rail: WHITE, field: '#8598a5' })) } }, 0, 0, BLACK];
const low = (x, z, to) => slab(x, z, CREAM, to);
/** The slabs of eight floors: cream panels, and up them stacks of balconies behind grey louvres. */
const high = (x, z, to) => [x, z, { ...slab(0, 0, CREAM, to)[2], pitch: 0.2, dress: { stacks: [{ to, every: 14.5, w: 4.2, deep: 0.5, rail: LOUVRES, field: LOUVRES }] } }, 0, 0, SHEET];
const fresh = (wall, sheet, to, more) => ({ style: LAMELLA, fresh: 1, walls: [wall], brick: 0, roof: 'gabled', wings: 1, pitch: 0.3, sheet, eaves: 0.1, stack: 0, sober: 1, lights: 0,
  balcony: { cols: [WHITE], from: NOWHERE, to }, dress: { stacks: [{ to, every: 6.5, w: 3.4, deep: 1.5, rail: '#c9cbc8', field: '#dfe0dd' }] }, ...more });
const PINK = '#e2b6b1', PINK_SHEET = '#dbb0b0', GREY_SHEET = '#9db0bb', PLUM = '#927663';
/** Under a low roof of grass: rubbish, bicycles, prams. */
const sod = (x, z) => [x, z, { ...STORE, walls: ['#7d6a58'], noPlant: 1 }, 0, 0, '#77713f'];
const pavilion = (x, z) => [x, z, { style: WOOD, walls: ['#d9d9d4'], brick: 0, plain: 1, stack: 0, roof: 'pyramidal', pitch: 0.55, sheet: '#dfe2e2', eaves: 0.4, soffit: WHITE }];
const flat = (wall, felt, more) => ({ style: MODERN, walls: [wall], brick: 0, roof: 'flat', felt, cap: '#c3c8c8', ...more });
const TERRACE = { ...DECK, walls: ['#b3aca0'], felt: '#b8ae9c', cap: '#cbc7bd' };

/** The tower of Backa kyrka, which stands beside the outline of the house: east and north, m. */
export const TOWER = [834.4, 4107.7, 842.9, 4106, 844.6, 4114.4, 836.2, 4116.2];

export const { LOOKS, named: HOUSES } = nameLooks('sagengatan', [
  brick(801.9, -4449.6, SOUTH_WEST, SOUTH_EAST), brick(755.5, -4362, SOUTH_WEST, SOUTH_EAST), brick(705.2, -4274.4, SOUTH_WEST, SOUTH_EAST), brick(657.9, -4185.4, SOUTH_WEST, SOUTH_EAST),
  ...[[867.8, -4471], [818.4, -4382.3], [772, -4294.8], [775.2, -4212.8], [724, -4206.4], [735.7, -4141], [678, -4123.5]].map(([x, z]) => brick(x, z, SOUTH_EAST)), brick(697.8, -4091.2, SOUTH_WEST),

  // Backa Röd north of its middle, from the north
  low(565.6, -4496.6, E), low(648, -4494.5, E), low(610.6, -4493, S), low(596.2, -4459.8, S), low(527.2, -4423.6, E), low(612.8, -4423.2, E), low(574, -4421.5, S), low(558.7, -4386.4, S), low(573.3, -4349.6, E), low(535.8, -4348.5, S),
  low(521.2, -4315, S), low(492.2, -4281.3, S), low(538, -4279, E), low(468.3, -4251.2, S), low(485.1, -4215, E), low(446.4, -4213.2, S), low(429.9, -4180.7, S), low(446.6, -4144.1, E), low(408.1, -4142.6, S),
  low(31, -4075.1, E), low(62.6, -4061.7, E), low(100.5, -4038.6, E), low(63.5, -4020.9, S), low(132.5, -4025.2, E), low(170.4, -4002.6, E), low(133.4, -3985.1, S), low(233.4, -3990.5, S), low(221.2, -3956.4, S), low(348.2, -3963, S),
  high(396.9, -4262.6, S), high(363.3, -4207.2, S), high(333.9, -4149.4, S), high(42.2, -4162.8, W), high(112.1, -4126.3, W), high(182.8, -4089.7, E), high(251.4, -4049, E),
  ...[[63.4, -4111, 4], [132.6, -4075.2, 6], [202.1, -4037.8, 6], [289.3, -3994.2, 6]].map(([x, z, floors]) => [x, z, POINT, 0, 0, '#8f9495', floors]),
  [59.3, -3971.3, WHITES],
  [138.3, -4118.4, flat('#cfcabf', '#46525a')], [156.3, -4102.4, flat('#cfcabf', '#46525a')], [160, -4131.4, { ...NURSERY, walls: ['#c9b9a0'], sheet: '#7d8890' }], [226.7, -4102, { ...NURSERY, walls: ['#c9b9a0'], sheet: '#59656d' }],
  ...[[630.4, -4452.7], [592.7, -4379.1], [555.3, -4312.2], [504.4, -4244.1], [404.8, -4210.1], [376.4, -4164.8]].map((at) => sod(...at)),
  ...[[564, -4446], [531, -4382], [537, -4451], [513, -4295], [437.8, -4246.6], [400, -4174]].map((at) => pavilion(...at)),
  // its nursery schools under brown felt, the one in the wood under a dark roof with a wing, and Skälltorpsskolan
  [259.2, -4141.2, flat('#8b4c3a', '#6d4b43', { planted: 1, deck: ['#6d4b43'], works: [
    { at: [251.5, -4152, 256.5, -4163, 276.5, -4153, 268, -4134.5], skin: 'sedum', walls: 0.9 }, { at: [235.5, -4161, 243, -4172, 253.5, -4167, 247.5, -4153], skin: 'sedum', walls: 0.6 }, { at: [248, -4147.5, 251.5, -4149.5, 257.5, -4144.5, 251.5, -4136.5], skin: 'zinc', walls: 0.35 }] })], [115.1, -4265, { ...NURSERY, roof: 'hipped', wings: 1 }, 0, 0, '#8d827c'], [948.2, -4435.5, { ...NURSERY, walls: ['#b9b3a6'], wings: 1, pitch: 0.12, sheet: BLACK }, 0, 0, BLACK],
  [117.2, -4365, flat('#c9c2b4', '#75828b', { solar: { at: [
    [74.8, -4341.4, 86.4, -4364.7, 1.5], [76.9, -4340.4, 88.5, -4363.6, 1.5], [79, -4339.3, 90.7, -4362.6, 1.5], [81.1, -4338.3, 92.8, -4361.5, 1.5], [86.4, -4343.5, 94.9, -4360.5, 1.5], [88.5, -4342.4, 97, -4359.4, 1.5],
    [90.6, -4341.4, 99.1, -4358.4, 1.5], [92.7, -4340.3, 101.2, -4357.3, 1.5], [94.8, -4339.3, 103.3, -4356.3, 1.5], [96.9, -4338.2, 105.4, -4355.2, 1.5], [99, -4337.2, 107.5, -4354.2, 1.5], [101.1, -4336.1, 109.6, -4353.1, 1.5],
    [103.2, -4335.1, 111.7, -4352.1, 1.5]] } })],

  // The blocks of the 2020s along Litteraturgatan: one all pink, also its roof, one yellow and one brown under pale sheet, the last two round a yard over their garage
  [543.8, -4196.8, fresh(PINK, PINK_SHEET, SOUTH_EAST), 0, 0, PINK_SHEET], [513.6, -4191.1, fresh(PINK, PINK_SHEET, SOUTH_EAST), 0, 0, PINK_SHEET],
  [479.4, -4099.8, fresh('#cbac6d', GREY_SHEET, SOUTH_WEST), 0, 0, GREY_SHEET], [502.2, -4129.1, fresh('#d3bd8e', GREY_SHEET, SOUTH_EAST), 0, 0, GREY_SHEET], [487.9, -4122.1, TERRACE],
  [654.8, -4407.8, fresh(PLUM, '#8ea1ae', SOUTH_EAST), 0, 0, '#8ea1ae'], [631.8, -4379.2, fresh(PLUM, '#8ea1ae', SOUTH_WEST), 0, 0, '#8ea1ae'], [639.8, -4404.4, TERRACE],
  [686, -4479.2, { ...fresh('#d5d3cc', '#4b5862', SOUTH_EAST), roof: 'flat', felt: '#4b5862' }],
  // Litteraturtorget: homes over shops, public rooms, the grocer's
  [455, -4019.6, { ...fresh('#d6d1c4', '#5d6973', SOUTH_EAST), roof: 'flat', felt: '#5d6973', noPlant: 1,
    solar: { at: [[446.9, -3996.1, 468.5, -4042.9, 5.4], [442.3, -4000.4, 444, -4004.1, 4.7], [445.9, -4008.2, 449, -4015, 4.7], [452.8, -4023.1, 458.9, -4036.3, 4.7], [461.2, -4041.3, 463.3, -4045.8, 4.7]] } }],
  [433.8, -3989.4, flat('#a9a296', '#55616a')],
  [398.2, -3983.9, flat('#c3ad94', '#e2e6e6', { brick: 1, noPlant: 1, solar: { at: [[385.9, -3978.5, 414.5, -3986.8, 3.9], [384.8, -3982.1, 401, -3986.8, 3.6], [405.8, -3988.2, 413.5, -3990.4, 3.6], [386.9, -3974.2, 399.8, -3977.9, 3.5]] } })],
  [537.2, -3977, flat('#cfd0cb', '#dde1e1', { plain: 1 })],
  [679.2, -4346.4, DECK], [637.9, -3950.3, DECK], [615.4, -4331, { ...STORE, walls: ['#d5d7d5'], noPlant: 1 }, 0, 0, '#e3e6e6'], [510.2, -4375.1, STORE, 0, 0, '#7b858b'],

  // Backa kyrka, 1864, white plaster and green copper; the tower's pyramid of slate is of 1927
  [861.05, -4107.4, { style: CHURCH, walls: ['#ebe8e0'], brick: 0, roof: 'gabled', pitch: 0.75, sheet: '#8fb0a0', hipAt: [1, -0.2], eaves: 0.35, soffit: '#a98f6a',
    tower: { ring: TOWER, h: 15.5, wall: '#ebe8e0', gable: '#ebe8e0', style: PLAIN, blind: 1, noPlant: 1, cap: '#59635f', ground: 1, tent: { rise: 9, sheet: '#5b6163', over: 0.75, cross: '#d0a640' },
      arches: [[-1.1, 11.2, 0.95, 1.9, DARK], [1.1, 11.2, 0.95, 1.9, DARK], [0, 0.5, 1.7, 2.3, '#55483b', WEST], [0, 6, 1, 0.5, DARK, WEST], [0, 6, 0.6, 1.1, DARK, [0.2, 1]], [0, 6, 0.6, 1.1, DARK, [-0.2, -1]]] } }, 0, 0, '#8fb0a0'],
  [739.6, -4007, { ...PLASTER, walls: ['#8b5a45'], brick: 1, pasted: 1, pitch: 0.2, stack: 0 }, 0, 0, '#6b6966'], [868.3, -4025.2, { ...PLASTER, pitch: 0.6 }, 0, 0, '#8d6757'],
  // what is left of the farm below it: the long barn, the red house, a store; and the red shed of the nursery school at the edge
  [854.2, -4311.2, { style: PLAIN, plain: 1, walls: ['#8b3f30'], brick: 0, stack: 0, gates: SOUTH_EAST, noPlant: 1, roof: 'gabled', pitch: 0.7, eaves: 0.4 }, 0, 0, '#b4654b'], [888.8, -4323.8, { style: WOOD, walls: ['#8b3f30'], brick: 0, roof: 'gabled', pitch: 0.65, eaves: 0.4, corners: WHITE }, 0, 0, '#96685a'],
  [905.2, -4340.1, { ...STORE, walls: ['#8b3f30'], roof: 'gabled', pitch: 0.2, sheet: '#dc9a68' }, 0, 0, '#dc9a68'], [979.3, -4329.75, { ...STORE, walls: ['#8b3f30'], roof: 'gabled', pitch: 0.35 }, 0, 0, '#6d2f35'],
  // the rows of homes that go on from backa.js
  ...[[29.1, -3992], [26.4, -3986.3], [23.6, -3980.6], [20.8, -3975], [30.1, -3961.1], [33.9, -3955.6], [37.8, -3950.2]].map(([x, z]) => [x, z, ROW]),
]);

// Solar cells, as in panels.js. The four courts have the same, and each kind of slab.
const COURT = '-31.6:-27.7,2.8:13.5 -31.6:-27.7,-17.5:-2 -18.6:-10.9,10.7:14.3 -4.6:3.7,10.7:14.3 11.1:19.4,10.7:14.3 21.2:24.9,-4.8:7 21.2:24.9,-19:-7.5';
const SLAB = '-29:-26.7,-5.3:-1.3 -19.5:-11.5,-5.3:-1.3 -3.8:4.3,-5.3:-1.3 11.5:19.8,-5.3:-1.3 26.5:28.9,-5.3:-1.3';
const LONGER = '-30.4:-26.7,-5:-1.3 -18.1:-9.7,-5:-1.3 -2.4:5.9,-5:-1.3 13.4:21.9,-5:-1.3 28.6:31,-5:-1.3';
// Roofs of the villas and all solar cells, as ROOFS in brunnsbo-hills.js
const ROOFS = [
  [801.9, -4449.6, '', COURT], [755.5, -4362, '', COURT], [705.2, -4274.4, '', COURT], [657.9, -4185.4, '', COURT],
  [867.8, -4471, '', SLAB], [818.4, -4382.3, '', SLAB], [772, -4294.8, '', SLAB], [724, -4206.4, '', SLAB], [775.2, -4212.8, '', LONGER], [735.7, -4141, '', LONGER],
  [678, -4123.5, '', '-23:-18.5,-5.2:-1.5 -9.5:-2.5,-5.2:-1.5 6.3:13.3,-5.2:-1.5 21.3:23.7,-5.2:-1.5'], [697.8, -4091.2, '', '-14.4:0.9,-5:-1.3 6.4:12.3,-5:-1.3'],
  [543.8, -4196.8, '', '-28:-20,-18.5:-14.7 -18:1.5,-18.5:-14.7 4:20.6,-18.5:-14.7 22.5:27,-6:19'], [479.4, -4099.8, '', '-17.6:-6.6,-4.9:-0.6 -5.9:4,-4.9:-0.6 6.2:14,-4.9:-0.6'],
  [654.8, -4407.8, '', '14:17.6,-3:9'], [631.8, -4379.2, '', '-9:1,-5:-1 2:10,-5:-1'], [948.2, -4435.5, '', '-18:21,-15.3:-10,#c9d0d0'],
  [1000.4, -3993.4, 'I D@-4.7:3.5'], [993.3, -3978.4, 'I D@-4.7:3.5'], [987.2, -3963.4, 'I D@-4.7:3.5'],
].map(([x, z, ...rest]) => [Math.round(x), Math.round(z), ...rest]);

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

/** The parking decks, as in backa.js. */
export const FLOORS = floorsOf(DECKS);

export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  pinDecks(buildings, FLOORS);
  settleVillas(buildings, [0, -4500, 1003, -3950], ROOFS);
  return placed;
}
