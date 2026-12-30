// Sörred, the north-western corner of the city's ground: eleven warehouses between Hisingsleden and Sörredsvägen with their water tanks, a riding school, farms and allotments, x -6592 to -5500, z -5152 to -2440 (T52).
// Outlines and heights: the city's survey (pipeline/far/sorred.json); three buildings that it lacks or measured wrongly are traced on the city's aerial photo of 2025 (sorred-by-hand-houses.json), from which all roofs are read.
// Walls and doors are a guess. The houses are in public/data/far-houses.json; the ground: src/yards/far/sorred.js. docs/reference/sorred.md
import { INDUSTRY, MODERN, PLAIN, WOOD } from '../styles.js';
import { settlePlots } from './grimmered-allotments.js';
import { all, nameLooks, settleHouses } from './settle.js';

const PALE = '#d5d8d6', WHITE = '#e4e6e3', GREY = '#a3abae', STEEL = '#8b979e', DARK = '#434b51', RED = '#8a4438';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', felt, cap: STEEL, noPlant: 1, blind: 1, gable: wall, ...more });
const tank = hall('#dfe4e2', '#d5dddb', { cap: undefined });
const office = (wall, felt) => hall(wall, felt, { style: MODERN, blind: 0, gable: undefined });
const ridged = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'gabled', pitch, sheet, noPlant: 1, stack: 0, blind: 1, gable: wall, ...more });
const barn = (sheet, pitch = 0.35, more) => ({ style: WOOD, walls: [RED], plain: 1, roof: 'gabled', pitch, sheet, stack: 0, ...more });
const lean = (sheet) => ({ style: PLAIN, plain: 1, walls: [RED], roof: 'flat', felt: sheet, cap: sheet, noPlant: 1 });

/** Panels as `solar` in suburbs.js has them: [x, z, x, z, width]. */
const SOUTH_SLOPE = [[-6084.3, -3736.7, -5983.3, -3671.7, 23.7], [-6105, -3704.3, -5967.7, -3617.3, 46.7], [-5923, -3635, -5803, -3560, 22], [-5958.5, -3610.2, -5822.3, -3526.7, 45]];
const THREE_STRIPS = [[-5678.7, -2997, -5638, -2982.7, 10.3], [-5686, -2975, -5645, -2961.3, 10.3], [-5693.7, -2953.3, -5654.3, -2940, 10.3]];
const FOUR_FIELDS = [[-5804.7, -2589.7, -5773.3, -2572, 16.7], [-5818.7, -2571, -5784, -2552.3, 17], [-5841, -2530.7, -5805.7, -2512.3, 17], [-5851.3, -2511, -5817, -2492.3, 17]];

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('sorred', [
  // The warehouses, from north to south
  [-5847.4, -3803, hall(PALE, '#c3cfcc')], [-5799.4, -3738.1, office(PALE, '#c3cfcc')], [-5950, -3642.6, hall(STEEL, '#65747f', { solar: { at: SOUTH_SLOPE } })],
  ...all(hall(WHITE, '#dfe3e2'), [[-6294.9, -3468.8], [-6095.9, -3491.1]]), [-5954.7, -3428.1, hall(GREY, '#a8a9a9')],
  ...all(hall(STEEL, '#8a98a3'), [[-5641.7, -3460], [-5682.2, -3299.9], [-5981.1, -3103.9], [-5789.9, -2950.4]]),
  [-5698.5, -2863.8, hall(STEEL, '#8a98a3', { solar: { at: THREE_STRIPS } })], [-5798.4, -2572.9, hall(STEEL, '#72868f', { solar: { at: FOUR_FIELDS } })],
  ...all(hall(DARK, '#3a4147'), [[-5874.7, -2909.7], [-5744.3, -3260.3]]),
  // Their tanks for water against fire, and the pumps beside them
  ...all(tank, [[-5718.1, -3718.3], [-5721.6, -3419.2], [-6268.2, -3403.7], [-5544.5, -3286.9], [-6007, -3006.9], [-5978.6, -2996.2], [-5836.1, -2824.8], [-5807.8, -2815.2], [-5753.4, -2716.7], [-5738.6, -2712.6], [-5858.6, -2492], [-5832.1, -2477.5]]),
  ...all(hall(GREY, '#98a3a9', { cap: undefined }), [[-5724.5, -3711.8], [-6260.4, -3414.1], [-5724.3, -3399], [-5552.2, -3278.1], [-5990.9, -3006.3], [-5820.2, -2824.9], [-5726.4, -2712.8], [-5708.8, -2708.8], [-5978.3, -3593.2]]),
  [-5860.1, -3078.2, office(GREY, '#8793a0')], [-5852.9, -2730.3, hall(GREY, '#587890')],
  [-6005.7, -2666.8, ridged(WHITE, '#dfe5e0', 0.06)], [-6004.5, -2639.3, ridged(WHITE, '#d8e0d8', 0.12)],
  // By the quarry
  ...all(office(WHITE, '#cfd8d8'), [[-6262.6, -3130.9], [-6249, -3122.3]]), [-6253.1, -3135.6, hall(DARK, '#30404c')], [-6234.7, -3150.3, hall(WHITE, '#eceeec')], [-6271.6, -3109.5, hall(DARK, '#607880')],
  // The riding school: the hall under its long vault, the stables, their roofs of pale mint-green sheet
  [-6201.2, -4050, ridged('#c9cdbf', '#b0d8be', 0.22, { roof: 'round' })], [-6184.4, -4061.7, barn('#3a3d42', 0.3)],
  [-6128.6, -4037.4, barn('#bcd6c4', 0.3)], [-6142.2, -4036.5, lean('#c4d9ca')], [-6094.1, -4092.3, barn('#bfd9c8')], [-6117.8, -4128.4, lean('#b0d0c0')], [-6129.4, -4125.3, lean('#c57f6c')], [-6120.7, -4133.2, lean('#3f474d')],
  ...all(barn('#c9786c'), [[-6092.7, -4136.9], [-6074.3, -4140.3]]), [-6087.9, -4118.8, lean('#c57f6c')], [-6082.9, -4110.6, lean('#38424b')],
  // Farms: byres and barns of red boards
  [-6391.6, -4986.4, barn('#4c5863')], ...all(barn('#49555f', 0.3), [[-6413.9, -4939.1], [-6381.2, -4929.1]]), [-6424.1, -4916.1, lean('#405060')], [-6394.5, -4962.3, lean('#607888')],
  [-6448.1, -4865.6, ridged('#9fabb0', '#a0b0b8', 0.6)], [-6185.1, -3909.4, barn('#9a9a99', 0.45)], [-6267.8, -3782.9, barn('#76848c', 0.45)], [-6277.9, -3767.1, barn('#384850', 0.45)],
]);
export { LOOKS };

const PLOTS = [-5775, -4775, -5590, -4455]; // the allotments: cottages and sheds

/** Returns how many of the listed houses there are, and how many cottages. */
export const settle = (buildings) => settleHouses(buildings, named, LOOKS) + settlePlots(buildings, PLOTS, []);
