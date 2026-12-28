// Östergärde, the works between Hisingsleden and Björlandavägen, x -5500 to -5000, z -5170 to -4560 (T52): a lorry terminal, four rows of small workshops, each under a gable of its own, two works with solar roofs, three halls for padel and
// the stand of a golf range. Outlines and heights: the city's survey (pipeline/far/ostergarde.json) and, for the rows, the two works and the padel halls, traced on its aerial photo of 2025 (ostergarde-by-hand-houses.json), from which all roofs are read.
// Walls, gates and windows are a guess. The houses are in public/data/far-houses.json; the ground: src/yards/far/ostergarde.js. docs/reference/ostergarde.md
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const WEST = [-1, 0.07], EAST = [1, -0.07];
const PALE = '#d3d5d0', WHITE = '#e6e7e3', GREY = '#9aa3a6', DARK = '#4a5157', BLUE = '#8295a1';
const FELT = '#4d565d';

const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', felt, cap: GREY, noPlant: 1, ...more });
const blind = (wall, felt) => hall(wall, felt, { blind: 1, gable: wall, cap: undefined });
const office = (wall, felt, more) => hall(wall, felt, { style: MODERN, ...more });
const ridged = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'gabled', pitch, sheet, noPlant: 1, stack: 0, ...more });
/** Its gates look away from the row or the hall that it leans on. */
const shed = (wall, felt, gates = EAST) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'flat', felt, cap: felt, board: 0.18, rim: 0.06, gates });

/** Sheet of the workshops, all of it grey: the slope in the shade to the north, dark with dirt and moss, and the one in the sun. */
const SHEETS = { b: ['#565b5b', '#9b9894'], g: ['#565b5d', '#8b8e90'], d: ['#434446', '#606163'], t: ['#66777d', '#8a999e'], w: ['#3d4246', '#c9ccca'] };
const SOUTH = [[-5190, 0]]; // a spot far to the south of them, for `sheetBy`
/** One row of workshops, 15.5 by 9.5 m each: the middles of the first and the last, the way their gates look, the wall, and the roof of each from north to south, a letter of SHEETS. */
const row = ([x0, z0], [x1, z1], gates, wall, roofs) => [...roofs].map((letter, i) => {
  const t = i / (roofs.length - 1), [sheet, col] = SHEETS[letter];
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, { style: PLAIN, plain: 1, walls: [wall], roof: 'gabled', pitch: 0.3, sheet, sheetBy: { at: SOUTH, col }, stack: 0, lights: 0, gates }];
});

/** Fields as `solar` in suburbs.js has them: [x, z, x, z, width]. */
const NORTH_CELLS = [[-5344.3, -4974.2, -5300.4, -4967.2, 8.5], [-5346.7, -4962.6, -5301.3, -4954.7, 8.5]];
const SOUTH_CELLS = [[-5346.2, -4923.1, -5327.9, -4920.2, 8.5], [-5320.4, -4918.6, -5302.7, -4915.3, 9], [-5353.4, -4908, -5335.2, -4904.7, 9], [-5323.4, -4902.4, -5305.3, -4899.2, 9]];

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ostergarde', [
  // The terminal: gates for lorries on both long sides, roofs over them; its wing is cut off where the ground of the game ends, z -5151
  [-5207.6, -5077.7, hall(BLUE, '#70838f')],
  [-5300.6, -5142.2, office(BLUE, '#70838f')],
  ...all(blind(PALE, '#cfd6d6'), [[-5259.5, -5112.9], [-5233.9, -5050.6], [-5195, -5048.3], [-5144.5, -5045.4]]),
  ...all(blind(BLUE, '#70838f'), [[-5200.9, -5110.6], [-5107.8, -5103.6], [-5309.6, -5053.4], [-5296.1, -5055.1], [-5170, -5042.9]]),
  [-5299.4, -4784.8, hall(GREY, '#7f8b94')],
  // The rows
  ...row([-5234.5, -4966.8], [-5244.1, -4833.2], WEST, PALE, 'bbbbgbgggggbbbg'),
  ...row([-5198.2, -4964.1], [-5207.6, -4830.8], EAST, PALE, 'bbbbbgbbbbbbbbg'),
  ...row([-5162.4, -4961.4], [-5171.4, -4837.3], WEST, PALE, 'gggggbggbggddt'),
  ...row([-5126.2, -4959.2], [-5135.1, -4834.6], EAST, PALE, 'dddddddggggggw'),
  // The low offices along their footpaths, and what was added on the other side
  ...all(hall(PALE, '#6d7982'), [[-5228.8, -4899.1], [-5213.4, -4898.2], [-5156.5, -4898.6], [-5141.1, -4897.6]]),
  [-5248.1, -4924.2, shed(DARK, '#3c444a', WEST)], [-5249.2, -4905.1, shed(GREY, '#a7968c', WEST)],
  [-5189.5, -4939.4, shed(WHITE, '#e6e8e6')], [-5193.4, -4873.2, shed(PALE, '#454e55')], [-5194.5, -4852.1, shed('#a8605a', '#b5605c')],
  [-5174, -4955.2, shed(WHITE, '#dfe3dc', WEST)], [-5176.9, -4906.9, shed(DARK, '#3f474c', WEST)], [-5180.1, -4867.5, shed(DARK, '#4a5257', WEST)], [-5181.3, -4858.1, shed(GREY, '#5d6972', WEST)],
  [-5116.1, -4957.5, shed(DARK, '#56504e')], [-5118.7, -4920.1, shed(DARK, '#4b545b')], [-5119.6, -4905.6, shed(WHITE, '#e8eae8')], [-5122.6, -4862.9, shed('#8a9a84', '#8a9a84')],
  // The two works
  [-5322.6, -4964.2, hall(PALE, FELT, { solar: { at: NORTH_CELLS } })], [-5295.1, -4959.6, office(PALE, '#58626a')], [-5288, -4963.8, blind(WHITE, WHITE)],
  [-5327.6, -4911.4, hall(WHITE, FELT, { solar: { at: SOUTH_CELLS } })], [-5362.6, -4916.1, office(WHITE, '#535c63', { solar: { at: [[-5361.6, -4932.2, -5365, -4903.3, 10]] } })],
  // East of the rows
  [-5091.2, -4948.4, ridged(GREY, '#7f8b94', 0.08)],
  ...all(ridged(PALE, '#98aaaa', 0.15), [[-5095.9, -4891.4], [-5099.4, -4856.8]]),
  [-5096.9, -4872, hall(PALE, '#b8c8c8')], [-5103.7, -4897.9, shed(DARK, '#485060', WEST)], [-5106.6, -4860.4, shed(DARK, '#405058', WEST)],
  ...all(shed(WHITE, '#e6e7e4'), [[-5076.7, -4897.1], [-5077.1, -4885.8]]),
  [-5244.1, -4775.3, hall(GREY, FELT, { solar: { at: [[-5247, -4775.5, -5241.2, -4775.1, 6]] } })],
  // The padel halls, dark, their ridges from west to east, the southern slopes under panels
  ...all(ridged(DARK, '#4b5760', 0.09, { ridge: [1, 0.05], solar: { to: [0, -1] } }), [[-5212.1, -4713.2], [-5189.1, -4684.4], [-5169.6, -4655.1]]),
  // The golf range: a roof over the tees, the café, the shop; tees also on the flat roofs east of them
  [-5064.6, -4610, ridged(PALE, '#b4bbb9', 0.08)], [-5063.9, -4602.1, office(DARK, '#5c666e')], [-5036.1, -4593.1, office(DARK, '#5b6a74')], [-5044.2, -4596.1, hall(GREY, '#77807f')],
  [-5094.6, -4614.2, office(DARK, '#47545b')], [-5034.6, -4601.4, hall(PALE, '#a8a29c')],
]);
export { LOOKS };

/** Returns how many of the listed houses there are. */
export function settle(buildings) {
  const settled = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('ostergarde') && LOOKS[b.look].gates) Object.assign(b, { c: 'garage', g: 1 }); // only garages get gates, see isLow() in ../classify.js
  return settled;
}
