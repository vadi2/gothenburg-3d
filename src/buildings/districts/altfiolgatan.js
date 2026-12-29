// Altfiolgatan, Banjogatan and Gånglåten in southern Rud, x -4000 to -3560, z 5168 to 5770 (T57): the coloured rows on the slope and the curved ones of 1961 to 1964 (John Snis), the two long bent houses of 1961 and 1962
// (White Arkitekter, rebuilt after 2000), Slottsbergsskolan and the works on Lergöksgatan. Outlines and heights: the city's survey (pipeline/far/altfiolgatan.json), but the rows' heights are set here, as it has the northern one only 3.5 to 4.2 m high, and Banjogatan was traced off the photo. What the walls of the rows, the long houses and the school
// are like: the city museum's survey of Frölunda (looked at only); roofs: the aerial photo of 2025. The order of the rows' colours, the works, the small houses by the car parks and the four younger blocks are a guess. docs/reference/frolunda.md
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';

const FELT = '#7f8a8d', EDGE = '#33393c', PARTY = '#a3614a';
const home = (wall, more) => ({ style: WOOD, sober: 2, walls: [wall], roof: 'flat', felt: FELT, cap: EDGE, rim: 0.12, board: 0.35, noPlant: 1, stack: 0, ...more });
/** Two floors, a front of coloured boards to the road, and end walls of brick, which stand out by a step from the home below. */
const stepped = (wall) => home(wall, { street: 1, grounded: 2, gable: PARTY, across: { to: [0, 1], brick: 1 }, art: [1, -1].map((x) => ({ kind: 'levelboards', wall, entry: x > 0 ? 0.27 : undefined, to: [x, 0] })) });
const COLOURS = ['#5a7d9f', '#bcc9bf', '#95b8c3', '#486a92', '#8a837b', '#cba445'];
// Row by row from the north, x and z of the middle of each home
export const STEPPED = [
  [[-3950.4, 5313.6], [-3945.5, 5321.8], [-3940.6, 5330], [-3935.6, 5338.2], [-3930.7, 5346.3], [-3925.8, 5354.4], [-3920.8, 5362.6], [-3916, 5370.8], [-3911, 5379]],
  [[-3964.6, 5341.4], [-3960.8, 5347.9], [-3957, 5354.3], [-3953.1, 5360.7], [-3949.2, 5367.2], [-3945.4, 5373.6], [-3941.5, 5380.2], [-3937.6, 5386.6], [-3933.7, 5392.9], [-3929.9, 5399.3], [-3925.8, 5405.8], [-3921.9, 5412.2], [-3918.4, 5418.4]],
  [[-3979, 5378.5], [-3975.2, 5385.1], [-3971.2, 5391.5], [-3967.4, 5397.9], [-3963.4, 5404.3], [-3959.7, 5410.7], [-3956, 5417.2]],
];
/** One floor to the north, where one goes in, two to the south. */
const curved = (wall) => home(wall, { street: 1, grounded: 2, felt: '#3f4a52', cap: '#2f363a' });
const CURVED = [
  [[-3841.9, 5303], [-3834.4, 5302.2], [-3826.6, 5302], [-3819, 5302.4], [-3811.8, 5303.4]],
  [[-3839.6, 5331.4], [-3831.9, 5330.6], [-3824.4, 5330.4], [-3816, 5330.8], [-3808.7, 5332], [-3801.9, 5333.6]],
  [[-3833.8, 5364], [-3826.6, 5362.3], [-3819.2, 5361.2], [-3811.6, 5360.8], [-3803.7, 5361], [-3796.3, 5361.8], [-3788.8, 5363.4], [-3781.6, 5365.3], [-3774.8, 5367.8]],
  [[-3823.4, 5396.1], [-3816.2, 5394], [-3809, 5392.7], [-3801.5, 5392.1], [-3793.4, 5391.8], [-3786, 5392.5], [-3778.8, 5393.5], [-3771.7, 5395.3], [-3764.4, 5397.8]],
];
/** The colour of home `k` of row `i`. */
const colourOf = (colours, k, i) => colours[(k + 2 * i) % colours.length];
const rows = (list, look, colours, h) => floors(2, list.flatMap((row, i) => row.map(([x, z], k) => [x, z, look(colourOf(colours, k, i))]))).map((line) => (h ? line.with(3, h).with(4, 1) : line));

/** The homes of the two rows with carports: x, z and colour. */
export const CARPORTS = STEPPED.slice(1).flatMap((row, i) => row.map(([x, z], k) => [x, z, colourOf(COLOURS, k, i)]));

const rails = (more) => ({ cols: ['#e6e6e1'], every: 3, from: 0, min: 14, long: 1, ...more });
const long = (wall, more) => ({ style: LAMELLA, walls: [wall], grounded: 2, stack: 0, sober: 1, lights: 0, noPlant: 1, ...more });
/** The higher middle of the school's roof, x east and y north. */
const MIDDLE = [-3642, -5656, -3619.5, -5652, -3614.5, -5692, -3635, -5696];
/** The higher boxes on the corners of the meander, turned with it. */
const STAIRS = [[-3781.5, 5473.5], [-3711, 5513.5], [-3769, 5529], [-3694.5, 5610.5], [-3752.5, 5626], [-3678, 5707.5]].map(([x, z]) => ({ at: [[-5.5, -4], [5.5, -4], [5.5, 4], [-5.5, 4]].flatMap(([a, b]) => [x + a * 0.986 + b * 0.165, z - a * 0.165 + b * 0.986]), skin: 'zinc', walls: 1.1 }));
/** Solar cells over most of the school's raised middle: each field's corners, and its rows. Its roof is 3.2 m above the others, on which these pieces stand. */
const CELLS = [[[-3639, 5669, -3627.8, 5668, -3626.6, 5684, -3636.2, 5686], 8], [[-3626.4, 5670, -3618.2, 5668.4, -3616.9, 5680.6, -3625.4, 5682], 6], [[-3639.4, 5664.6, -3634.4, 5663.8, -3634, 5667.4, -3639.2, 5668.2], 2], [[-3626, 5664.8, -3619.2, 5662.4, -3618.6, 5666.8, -3626, 5668.4], 2],
  [[-3636, 5687.4, -3631.4, 5686.6, -3630.8, 5692.6, -3635.2, 5693.4], 3], [[-3630, 5689, -3625.2, 5688.4, -3624.8, 5693, -3629.4, 5693.8], 2], [[-3624.4, 5687.6, -3616.4, 5686.6, -3616, 5691, -3624, 5692.4], 2], [[-3623, 5682.8, -3616.6, 5681.8, -3616.4, 5685.6, -3622.8, 5686.6], 2]]
  .map(([at, rows]) => ({ at, rows, fill: 0.92, skin: 'panel', walls: 3.36 }));
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: felt, hall: 1, ...more });
const low = (wall, felt, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'flat', felt, cap: '#3d4448', noPlant: 1, stack: 0, ...more });
const young = long('#e4dfd0', { roof: 'gabled', pitch: 0.16, sheet: '#8f999e', balcony: rails({ every: 2 }) });
const garages = { style: PLAIN, walls: ['#cfc3ae'], roof: 'gabled', pitch: 0.18, felt: '#c9806c', tiles: 1, stack: 0 };

const { LOOKS, named } = nameLooks('altfiol', [
  ...rows(STEPPED.slice(0, 1), stepped, COLOURS, 56), ...rows(STEPPED.slice(1), stepped, COLOURS, 54), ...rows(CURVED, curved, ['#d6b254', '#e2dfd4', '#d6b254'], 53),
  // Gånglåten: the wall towards Lergöksgatan, ochre under a hipped roof, and the meander behind it, white
  ...floors(4, [[-3770.1, 5608, long('#d3b36c', { roof: 'hipped', turn: [[-3781.6, -5445.3], [-3862.1, -5458.8], [-3867.6, -5604.6], [-3795, -5607.4], [-3767.9, -5769.5], [-3666.8, -5752.4], 6.4], hips: 1, pitch: 0.24, sheet: '#8a7f78', eaves: 0.7, balcony: rails({ court: 1 }) })]]),
  ...floors(5, [[-3729.2, 5599, long('#eceae4', { works: STAIRS, roof: 'flat', felt: '#a9b2b6', cap: '#a9b2b6', board: 0.5, balcony: rails({ cols: ['#f1f0ec', '#dfe3e4'] }) })]]),
  ...all(low('#6a5a4c', '#4c565c'), [[-3773.1, 5507.7], [-3757, 5604.9], [-3740.6, 5703]]), [-3742, 5749.7, low('#d9dddd', '#cfd8dc')],
  ...floors(3, all(young, [[-3973, 5493], [-3951.7, 5534.3], [-3926.1, 5573.8], [-3902, 5550.1]])),
  // The former boiler house, and two small ones of brick or wood
  [-3868.1, 5410.6, low('#9a5b45', '#8c8f8d', { brick: 1 })], [-3865.8, 5643.8, low('#9a5b45', '#6e6650', { brick: 1 })], [-3647.3, 5643.6, low('#7b6a55', '#6b5a40')],
  // The nursery school of 1979 and Slottsbergsskolan
  [-3657.6, 5604.3, low('#a9553f', undefined, { roof: 'gabled', pitch: 0.3, sheet: '#7f8c90' })], [-3607, 5622.5, low('#9a5b45', undefined, { brick: 1, roof: 'gabled', pitch: 0.14, sheet: '#56626b' })],
  ...floors(2, [[-3580.2, 5599, low('#9a5b45', '#56626b', { brick: 1, grounded: 1 })], [-3633.6, 5678.4, low('#d8cfba', undefined, { skirt: [7, 2, '#9d5650'], sheet: '#9d5650', grounded: 1, works: CELLS, tower: [{ ring: MIDDLE, h: 10.8, wall: '#9d5650', blind: 1, noPlant: 1, deck: '#9d5650', cap: '#8a4a45' }] })]]),
  [-3997.1, 5183.8, { style: WOOD, walls: ['#8c4a3c'], roof: 'gabled', pitch: 0.12, sheet: '#7d7074' }], ...floors(1, [[-3987.5, 5330.8, low('#6d5b4c', '#56626b')]]), [-3917.6, 5539.2, { style: PLAIN, walls: ['#7b6a55'], roof: 'flat', felt: '#7b8588', noPlant: 1 }],
  // Lergöksgatan's works
  [-3959.2, 5623, works('#c9ced0', '#87a0ae')], [-3923.2, 5689, works('#a9aeb0', '#66757c')], [-3909.4, 5725.6, works('#7a8388', '#3b464e')], [-3885, 5724, works('#9aa1a4', '#66757c')], [-3968, 5733.2, works('#b3a48e', '#6b757b')], [-3883.2, 5749.2, works('#d4d2c8', '#5f6d76', { hall: 2 })],
  ...all(garages, [[-3823.2, 5728.9], [-3818.5, 5741.5], [-3811.6, 5757.4]]),
]);
export { LOOKS };

/** Looks for the houses round Altfiolgatan. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (LOOKS[b.look]?.style === PLAIN) b.g = 1; // else no gates: isLow() in ../classify.js
    // The carports: a dark edge and a pale ceiling, drawn by features/canopies.js
    if (b.c === 'carport' && CARPORTS.some(([x, z]) => Math.hypot(b.r[0][0] / 10 - x - 5.3, b.r[0][1] / 10 + z - 1) < 2.5)) Object.assign(b, { edge: EDGE, ceiling: '#dcdbd3' });
  }
  return found;
}
