// The north end of Backa, z -5150 to -4500 (T72): the slabs along Litteraturgatan and Backadalen, the new quarter round Selma Lagerlöfs torg. The villas west of them have what the map says.
import { LAMELLA, MODERN } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { DECK, NURSERY, WHITE, floorsOf, pinDecks, slab } from './backa.js';
import { DECKS } from '../../yards/far/backa-top.js';
import { DECKS as SHOP_DECKS } from '../../yards/far/selma-quarter.js';
import { TOPS, WING_FLOORS } from './selma-tops.js';

const NOWHERE = 99, EAST = [1, 0], SOUTH = [-0.2, -0.98], WEST = [-1, 0]; // east and north
const BLUE_GREY = '#5e6c76', DARK = '#4c565d', SOD = '#77603f', BRICK = '#a5644a', TILE = '#b86848';
/** Six to eight floors, the northernmost four: a dark roof and stacks of balconies with blue fronts. */
const high = (x, z) => [x, z, { ...slab(0, 0, '#d3d5d1', WEST)[2], roof: 'flat', felt: DARK, cap: '#8fb4c6', dress: { stacks: [{ to: WEST, every: 12, w: 4.2, deep: 1.2, rail: '#7fa6b8', field: '#7fa6b8' }] } }];
/** Three floors with a balcony or a garden for each home, under a hipped roof of blue-grey sheet. */
export const long = (x, z, to) => [x, z, { ...slab(0, 0, '#cfcabf', to)[2], sheet: BLUE_GREY, dress: { stacks: [{ to, every: 6.5, w: 3.6, deep: 1.4, rail: WHITE, field: '#b9b4a8' }] } }, 0, 0, BLUE_GREY];
/** The new quarter, of the 2010s and 2020s. */
export const fresh = (x, z, wall, felt, to, more) => [x, z, { style: LAMELLA, fresh: 1, walls: [wall], brick: 0, roof: 'flat', felt, cap: '#8b969c', stack: 0, sober: 1, lights: 0, noPlant: 1,
  balcony: { cols: [WHITE], from: NOWHERE, to }, dress: { stacks: [{ to, every: 6.5, w: 3.4, deep: 1.5, rail: '#c9cbc8', field: '#dfe0dd' }] }, ...more }];
export const ridged = (sheet) => ({ roof: 'gabled', pitch: 0.3, sheet, eaves: 0.1 });
/** Brick under a steep roof with a ridge: `roof` is its tiles or sheet. */
const steep = (x, z, felt, to, roof) => fresh(x, z, BRICK, felt, to, { brick: 1, roof: 'gabled', pitch: 0.55, eaves: 0.2, ...roof });
/** The same, less steep and under sheet. */
const brick = (x, z, sheet, to) => fresh(x, z, BRICK, sheet, to, { brick: 1, ...ridged(sheet), pitch: 0.4 });
/** Brick with a flat roof and no balconies. */
const flatBrick = (x, z, felt, more) => fresh(x, z, BRICK, felt, SOUTH, { brick: 1, dress: undefined, ...more });
const LONG = { style: LAMELLA, fresh: 1, walls: ['#d9d3c3'], brick: 0, sober: 1, lights: 0, roof: 'gambrel', pitch: 0.86, sheet: '#5d666f', eaves: 0.1, stack: 0 };
/** Solar cells on part of it, two rows high. */
const solar = (at, cols) => ({ cells: [{ at, rows: 2, cols, fill: [0.96, 0.96] }] });
export const flat = (wall, felt, more) => ({ style: MODERN, walls: [wall], brick: 0, roof: 'flat', felt, cap: '#c3c8c8', ...more });

/** On the shops' roof, beside the cars (yards/far/selma-quarter.js): sedum along the square, the stairs, the lift, and the wall of the ramp. */
const SHOPS = [
  { at: [877.6, -4727.2, 915.2, -4724, 918.7, -4707.8, 875.6, -4711.6], skin: 'sedum', walls: 0.15 },
  { at: [873.8, -4722.7, 877.4, -4721.7, 874.2, -4708.9, 870.6, -4709.9], skin: 'slate', walls: 2.4 },
  { at: [917.2, -4694.8, 922, -4693.8, 922.7, -4690.9, 917.9, -4691.9], skin: 'slate', walls: 2.4 },
  { at: [873.4, -4681.9, 914.4, -4669.9, 914.5, -4669.6, 873.5, -4681.6], skin: 'light', walls: 1 },
];

export const { LOOKS, named: HOUSES } = nameLooks('backaTop', [
  high(708, -5144.45), high(590.4, -5139.25), high(656.2, -5098.9), high(722.4, -5058.7),
  long(929, -5061.6, WEST), long(927.5, -4986, WEST), long(926.3, -4910.8, WEST), long(960.8, -5033.75, EAST), long(959.5, -4944.9, EAST), long(986.5, -4874.35, SOUTH),
  slab(598.2, -4575, '#cdc9bd', SOUTH), slab(632.2, -4529.9, '#cdc9bd', SOUTH), slab(879.1, -4565, '#c9c0ae', SOUTH), slab(837, -4531.9, '#c9c0ae', EAST),
  // the school and the nursery schools
  [769, -4961.5, flat('#a8765c', '#626d70', { brick: 1 })], [727.2, -4993.2, flat('#a8765c', '#606c72', { brick: 1, plain: 1 })], [781.6, -4884.1, { ...NURSERY, walls: ['#8f6a52'], wings: 1, sheet: '#5d656a' }, 0, 0, '#5d656a'],

  // Selma Lagerlöfs torg: the house for culture and sport with its solar cells, the red pavilion, the shop with cars on its roof, the offices, the round tower
  // cut where its roof steps up (pipeline/backa_blocks.py): the lower north with its fans, the south with the terrace cut out of its front
  [894.7, -4794.2, flat('#b9bcb8', '#66757d', { noPlant: 1, solar: { at: [[897.9, -4796.6, 896.4, -4789.2, 8]] }, works: [0, 1, 2, 3].map((k) => 884.2 + k * 1.75).map((x, k) => ({ at: [x, -4793.2 + k * 0.35, x + 1.2, -4792.95 + k * 0.35, x + 0.8, -4791 + k * 0.35, x - 0.4, -4791.25 + k * 0.35], skin: 'light', walls: 1.1 })) })],
  [890.1, -4772.3, flat('#b9bcb8', '#66757d', { noPlant: 1, solar: { at: [[881.9, -4787.4, 876.1, -4762.8, 11.5], [905.9, -4781.7, 900.3, -4757.5, 9], [895.1, -4784.9, 889.9, -4764.5, 8]] }, works: [{ at: [886.6, -4763.1, 892.7, -4761.5, 891.4, -4757.5, 885.5, -4759], skin: 'ash', walls: 0.1 }] })],
  [880.7, -4742.1, { ...flat('#b8432f', '#b8432f'), roof: 'gabled', pitch: 0.2, sheet: '#b8432f', eaves: 0.1, stack: 0 }, 0, 0, '#b8432f'],
  [894.2, -4696.7, flat('#a9a59b', '#a09e9c', { noPlant: 1, works: SHOPS })], [856.8, -4707.4, flat('#8d9599', '#6b7980')],
  fresh(945.5, -4694.55, '#c9c5ba', SOD, SOUTH, { dress: undefined }),
  // round it
  // The four brick houses, cut into their wings (pipeline/selma_wings.py); what lies on their roofs: selma-tops.js. First the one north of the car park, whose broad end has two ridges
  brick(883.15, -4864.25, '#8292a0', EAST), brick(894.6, -4841.3, '#868e97', SOUTH), brick(917.3, -4852.25, '#7b838b', WEST), flatBrick(923.05, -4851.4, '#7b838b'), brick(929.5, -4849.3, '#7b838b', EAST),
  brick(949.65, -4837.75, '#94a0ad', EAST), brick(968.2, -4811.9, '#868e97', SOUTH),
  flatBrick(936.85, -4780.7, SOD, { works: [{ at: [930, -4773.2, 940.9, -4770.4, 938, -4763.4, 927.6, -4766.8], skin: 'timber', walls: 0.1 }] }), brick(960.8, -4788.25, '#4f6373', SOUTH), flatBrick(964.8, -4772.05, SOD),
  brick(959.05, -4741.75, '#94a0ad', EAST), brick(935.75, -4736.8, '#8f98a1', SOUTH), brick(929.05, -4750.3, '#b9705a', EAST),
  // The long house between the courts: two floors and two more in the roof; and its low end in the west
  [993.55, -4834.6, LONG, 0, 0, '#5d666f'], [969.9, -4838.1, { ...LONG, roof: 'flat', felt: '#66544c', noPlant: 1, pitch: undefined, sheet: undefined }],
  fresh(995.9, -4771.95, '#8f9290', '#626f78', SOUTH), fresh(990.9, -4730.95, '#e0c25c', '#e0c572', SOUTH, ridged('#e0c572')), fresh(972.4, -4683.7, '#c9c5ba', '#6f7d85', SOUTH),
  fresh(994.3, -4669.75, '#dfe3e2', '#c3d2d6', EAST, ridged('#c3d2d6')), fresh(967.5, -4655.6, '#c5c2b8', '#55656f', SOUTH),
  // Round three sides of a court: a wing under pale sheet, a front half under tiles and half under sheet, both with solar cells, and a wing under tiles
  steep(978.3, -4715.65, '#a0aab0', WEST, { sheet: '#a0aab0' }),
  steep(980.65, -4703.6, TILE, SOUTH, { tiles: 1, ...solar([[973.9, -4702.6], [985.3, -4697.5], [986.5, -4700.2], [975.1, -4705.3]], 10) }),
  steep(994.45, -4697.25, '#69767e', SOUTH, { sheet: '#69767e', ...solar([[989.6, -4695.5], [996.4, -4692.4], [997.6, -4695.1], [990.8, -4698.2]], 6) }),
  steep(1004.35, -4697.4, TILE, EAST, { tiles: 1 }),
  fresh(870.5, -4642.4, '#d2cec3', '#5b6a74', SOUTH), fresh(929.8, -4616.75, '#d2cec3', '#5b6a74', WEST), fresh(827, -4634.7, '#c9b394', '#5b6a74', EAST), fresh(841, -4611.35, '#c9b394', '#5b6a74', SOUTH), fresh(868.1, -4618.4, '#d2cec3', '#5b6a74', WEST), fresh(904.8, -4609, '#d2cec3', '#5b6a74', EAST),
  // west of the street: two long houses with a ridge, and homes under roofs of sedum
  fresh(808.1, -4733.95, '#b7bab7', '#46525c', EAST, ridged('#46525c')), fresh(785.6, -4680.5, '#b7bab7', '#46525c', EAST, ridged('#46525c')), fresh(731.5, -4554.65, '#a9a59b', '#555c60', [0.87, -0.49]),
  ...[[838, -4854.85], [831.2, -4791.55], [778.9, -4651.45], [768.5, -4628.45], [758.6, -4605.8]].map(([x, z]) => fresh(x, z, '#cfcbc0', SOD, EAST)),
  fresh(677.1, -4570.05, '#8d7a66', '#53595c', SOUTH),
  ...[[877.9, -5039.6], [887.6, -4934.95], [788, -4544.2]].map(([x, z]) => [x, z, DECK]),
]);

const DECK_FLOORS = floorsOf([...DECKS, ...SHOP_DECKS]);
/** The parking decks, as in backa.js, and the wings round Selma Lagerlöfs torg; also for tests/solar-panels.mjs. */
export const FLOORS = [...DECK_FLOORS, ...WING_FLOORS];

export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  pinDecks(buildings, DECK_FLOORS);
  const quarter = buildings.filter(({ r: [[x, y]] }) => x > 8500 && x < 10500 && y > 45500 && y < 49500); // dm: round the torg; the second yellow house has its look from selma.js
  for (const b of quarter) {
    const wing = houseAt(WING_FLOORS, b.r[0]);
    if (wing) Object.assign(b, { floor: wing[2], exact: 1 });
  }
  for (const place of TOPS) {
    const house = quarter.find((b) => houseAt([place], b.r[0]));
    if (house) Object.assign(house, { tops: place[2] }, place[3]);
  }
  return placed;
}
