// The new houses where Robertshöjdsgatan meets Smörslottsgatan by the wood (T67): two towers in shingles, green and beige, with bronze balconies, the folded house round the northern yard, and three white towers across the street.
// Place, outlines and most heights: base map; roofs: the city's aerial photo of 2025 (CC0); the shingles: a picture of the plans in the city's book on BoStad2021, p. 79. What is a guess: docs/reference/kalltorp.md, "Smörslottsparken".
import { LAMELLA, WOOD } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { box } from './rosendal.js';

const flats = (walls, felt, more) => ({ style: LAMELLA, walls: [walls], roof: 'flat', felt, plain: 1, fresh: 1, noPlant: 1, ...more });
/** Three stacks of balconies up either side, at both corners and in the middle, and none towards street and park. */
const stacks = (...sides) => sides.map((to) => ({ cols: ['#7f6d60'], every: 1, from: 0, min: 12, to, at: [0.08, 0.5, 0.92] }));
const shingled = (walls, sides, works) => flats(walls, '#64717a', { brick: 1, cap: '#3f4644', balcony: stacks(...sides), shut: [0, -1], works });
/** White render, balconies at the end towards the street, two hoods and two low hatches on the roof. */
const white = (to, hoods, hatches) => flats('#e8e7e2', '#56636d', { cap: '#b4bcc0', balcony: { cols: ['#c6d0d2'], every: 1, from: 0, min: 5, to },
  works: [...hoods.map(([x, z]) => box(x, z, 1.5, 1.5, 1.3)), ...hatches.map(([x, z]) => box(x, z, 1.6, 1.2, 0.6, 'slate'))] });

/** One wing of the folded roof: from `s` to `e` metres along the outer wall that starts in [x, z] and runs along [dx, dz], solar cells on the long side of every fold. */
const folds = ([x, z], [dx, dz], s, e, rows, skin = ['slate', 'panel']) => {
  const at = (u, v) => [x + u * dx - v * dz, z + u * dz + v * dx], [so, si] = s, [eo, ei] = e;
  return { at: [...at(so, 0.7), ...at(si, 10.4), ...at(ei, 10.4), ...at(eo, 0.7)], rows, rise: 1, ridge: 0.3, skin };
};
const folded = flats('#e4dfcf', '#3f4a54', { cap: '#8d9296', balcony: { cols: ['#e6e5e0'], every: 3, from: 1, min: 12, to: [0, -1] }, works: [
  folds([5353.8, -1551.2], [0.755, -0.656], [1, 1], [59, 55.5], 4),
  folds([5400.5, -1590.9], [1, -0.02], [1, 4.5], [30, 26.5], 2, 'slate'),
  folds([5431.9, -1591.6], [0.755, 0.656], [1.5, 5], [64, 64], 4),
] });

export const { LOOKS, named: HOUSES } = nameLooks('smorslottsparken', [
  [5469.45, -1354.95, shingled('#75827a', [[0.99, 0.15], [-0.99, -0.15]], [box(5469.5, -1355, 3.4, 3.4, 1.8, 'slate'), box(5473.2, -1354.6, 1.4, 1.4, 1)])],
  [5425.35, -1356.75, shingled('#a29d90', [[1, 0], [-1, 0]], [box(5423.5, -1356.4, 3.6, 1.4, 1.2, 'slate'), box(5426.3, -1351.6, 1.5, 1.6, 1.2)])],
  // Between them, by the street: a shed of pale boards under plants gone brown
  [5445.75, -1347.5, { style: WOOD, walls: ['#a59c8d'], roof: 'flat', felt: '#6e4a3e', cap: '#4a4f50', blind: 'boards', gable: '#a59c8d', noPlant: 1 }],
  [5417.35, -1566.1, folded],
  [5440.4, -1674.75, white([-0.74, -0.67], [[5440.1, -1674.8], [5437.6, -1673.8]], [[5437.3, -1680.4], [5446, -1670.2]])],
  [5486.3, -1634.55, white([-0.47, -0.88], [[5485, -1636.4], [5483.1, -1634.5]], [[5480, -1640.2], [5492.2, -1634]])],
  [5539.95, -1613.85, white([-0.26, -0.97], [[5536.4, -1616.6], [5536.4, -1614.1]], [[5530.2, -1619.2], [5543, -1616.3]])],
]);

// Two of the white towers stand higher in the slope than the game puts a house: else the lawn, which is drawn up to 1.5 m higher there than the ground the walls are planned on, cuts through the windows of the
// lowest floor on the downhill side. x, z; height of the ground floor, m; how much lower than that the walls would begin, dm: the eaves stay where the survey has them.
const RAISED = [[5440.4, -1674.75, 69, 16], [5486.3, -1634.55, 66.3, 15]];

export function settle(buildings) {
  const settled = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const tower = b.look?.startsWith('smorslottsparken') && houseAt(RAISED, b.r[0]);
    if (tower) [b.floor, b.exact, b.h] = [tower[2], 1, b.h - tower[3]];
  }
  return settled;
}
