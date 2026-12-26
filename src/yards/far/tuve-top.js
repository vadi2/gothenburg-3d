// The terraces round their gardens, the flats, the villas and the garages at the top of Tuve, x -2000 to -1700, z -5150 to -4380 (T65): docs/reference/tuve-top.md. See ../far.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre. How many cars stand in a row was counted, in which bays is a guess.
import { way } from '../far-yards-plan.js';

/** The box of pipeline/far/tuve-top.json. */
export const BUILT = [[-2000, -5150, -1700, -4380]], HEDGED = BUILT;

export const YARDS = [
  // Before the long bent row of garages, and by the garages and the flats in the south-west
  [[[-1779, -4807], [-1767, -4811], [-1760, -4787], [-1751, -4736], [-1747.6, -4689], [-1755, -4650], [-1767, -4652], [-1760, -4686], [-1767, -4736], [-1774, -4780]]],
  [[[-2000, -4694], [-1988, -4694], [-1955, -4677], [-1952, -4670], [-1958, -4656.5], [-1988, -4669], [-2000, -4674]]],
  // Between the short terraces in the north-west, by the garages in the north-east, and the drives of the terraces round the green
  [[[-1989, -5124], [-1970, -5114], [-1970.4, -5036], [-1981, -5033], [-1989, -5038]]],
  [[[-1766, -5081], [-1752, -5083], [-1742, -5077], [-1760, -5038], [-1769, -5036], [-1772, -5049], [-1773, -5058]]],
  [way(4.4, [[-1838, -5052], [-1838.6, -5010]])], [[[-1830, -5057.5], [-1788.5, -5057], [-1788.5, -5050.3], [-1830, -5051]]],
];
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const SAND = '#c2ad93', RED = '#ab9384', GREY = '#9b9890';
export const COURTS = [
  [RED, box(-1946, -4815.4, -1933, -4804)], [RED, box(-1931, -4815, -1917, -4804)], // two pitches of red gravel
  // Playgrounds between the terraces, by the flats and on the green
  [SAND, [[-1853, -4764], [-1846, -4765], [-1845.5, -4753], [-1851, -4752.5], [-1854, -4757]]], [SAND, [[-1852, -4750], [-1846, -4749], [-1846.5, -4745], [-1850, -4744.5]]], [GREY, box(-1860.6, -4777, -1849, -4767)],
  [SAND, box(-1846.4, -4725.4, -1838, -4713)], [GREY, box(-1845, -4706, -1833, -4696)], [SAND, box(-1983.4, -4732.4, -1976, -4727)],
  [SAND, Array.from({ length: 20 }, (_, i) => [-1818 + 5.4 * Math.cos((i * Math.PI) / 10), -5017 + 5.4 * Math.sin((i * Math.PI) / 10)])],
];
export const ROWS = [
  [-1772, -4789, -1764, -4748, 17, 10, 25], [-1762, -4730, -1758.4, -4694, 14, 5, 25], [-1757.6, -4678.7, -1764.6, -4653.7, 10, -15, 45],
  [-1997, -4683, -1961, -4668, 14, 67, 55], [-1985, -5115, -1985, -5053, 23, 0, 45], [-1973.3, -5107, -1973.3, -5060, 17, 0, 50], [-1762.2, -5079.1, -1770.2, -5061.1, 7, 10, 15],
];
/** What stands on the playgrounds, where the photo shows something; which piece it is, is a guess where only its shadow tells. See play-models.js. */
export const PLAY = [
  ['sandpit', -1853.6, -4770, 0, 0.5, 0], ['swings', -1849.8, -4761.6, 0, 0.5, 1], ['tower', -1847.5, -4755.6, 1.6, 0.5, 2], ['rocker', -1851.6, -4755.2, 0.4, 0.5, 0], ['rocker', -1848.8, -4747.6, 0.8, 0.4, 3],
  ['swings', -1842, -4720.6, 1.57, 0.6, 3], ['rocker', -1842, -4715.6, 0.2, 0.5, 1], ['sandpit', -1841.5, -4702, 0, 0.4, 2], ['sandpit', -1979.7, -4729.7, 0, 0.6, 1], ['tower', -1816.6, -5018, 0.3, 0.5, 1],
];
