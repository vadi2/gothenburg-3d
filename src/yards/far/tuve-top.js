// The terraces round their gardens, the flats, the villas and the garages at the top of Tuve, x -2000 to -1700, z -5150 to -4380 (T65): docs/reference/tuve-top.md. See ../far.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre. How many cars stand in a row was counted, in which bays is a guess.
import { way } from '../far-yards-plan.js';
import { box } from '../hogsbo-play.js';

/** Round the boxes of pipeline/far/tuve-top.json; the south-western corner is Håkansdal's, see tuve-rows.js. */
export const BUILT = [[-2000, -5150, -1700, -4380]], HEDGED = BUILT;

export const YARDS = [
  [[[-1902, -5080.8], [-1890.6, -5080.8], [-1890.6, -5073.4], [-1888.5, -5073.4], [-1888.5, -5068.5], [-1892, -5068.5], [-1895, -5070.5], [-1902, -5075.5]]], // before the villa at the end of the road
  // Before the long bent row of garages, and by the garages and the flats in the south-west
  [[[-1779, -4807], [-1767, -4811], [-1760, -4787], [-1751, -4736], [-1747.6, -4689], [-1755, -4650], [-1767, -4652], [-1760, -4686], [-1767, -4736], [-1774, -4780]]],
  [[[-2000, -4694], [-1988, -4694], [-1955, -4677], [-1952, -4670], [-1958, -4656.5], [-1988, -4669], [-2000, -4674]]],
  // Between the short terraces in the north-west, by the garages in the north-east, and the drives of the terraces round the green
  [[[-1989, -5124], [-1970, -5114], [-1970.4, -5036], [-1981, -5033], [-1989, -5038]]],
  [[[-1766, -5081], [-1752, -5083], [-1742, -5077], [-1760, -5038], [-1769, -5036], [-1772, -5049], [-1773, -5058]]],
  [way(4.4, [[-1838, -5052], [-1838.6, -5010]])], [[[-1830, -5057.5], [-1788.5, -5057], [-1788.5, -5050.3], [-1830, -5051]]],
  // The drive of the house by the main road: ./tuve-top-ground.js has the footpaths and the streets
  [way(3.2, [[-1900.3, -4579.5], [-1901, -4571], [-1903, -4561]])], [way(3, [[-1901, -4571], [-1892.5, -4574]])],
  [[[-1982, -4737], [-1971, -4737], [-1971, -4716], [-1977, -4716], [-1977, -4726], [-1984, -4726.5]]], // round the sandpit between the flats
];
const SAND = '#c2ad93', RED = '#ab9384', GREY = '#9b9890';
export const COURTS = [
  [RED, box(-1946, -4815.4, -1933, -4804)], [RED, box(-1931, -4815, -1917, -4804)], // two pitches of red gravel
  // Playgrounds between the terraces, by the flats and on the green
  [SAND, [[-1853, -4764], [-1846, -4765], [-1845.5, -4753], [-1851, -4752.5], [-1854, -4757]]], [SAND, [[-1852, -4750], [-1846, -4749], [-1846.5, -4745], [-1850, -4744.5]]], [GREY, box(-1860.6, -4777, -1849, -4767)],
  [SAND, box(-1846.4, -4725.4, -1838, -4713)], [GREY, box(-1845, -4706, -1833, -4696)], [SAND, box(-1983.4, -4732.4, -1976, -4727)],
  [SAND, Array.from({ length: 20 }, (_, i) => [-1818 + 5.4 * Math.cos((i * Math.PI) / 10), -5017 + 5.4 * Math.sin((i * Math.PI) / 10)])],
];
export const ROWS = [[-1997, -4683, -1961, -4668, 14, 67, 55]]; // the other rows are in ./tuve-top-ground.js
/** What stands on the playgrounds, where the photo shows something; which piece it is, is a guess where only its shadow tells. See play-models.js. */
export const PLAY = [
  ['sandpit', -1853.6, -4770, 0, 0.5, 0], ['swings', -1849.8, -4761.6, 0, 0.5, 1], ['tower', -1847.5, -4755.6, 1.6, 0.5, 2], ['rocker', -1851.6, -4755.2, 0.4, 0.5, 0], ['rocker', -1848.8, -4747.6, 0.8, 0.4, 3],
  ['swings', -1842, -4720.6, 1.57, 0.6, 3], ['rocker', -1842, -4715.6, 0.2, 0.5, 1], ['sandpit', -1841.5, -4702, 0, 0.4, 2], ['sandpit', -1979.7, -4729.7, 0, 0.6, 1], ['tower', -1816.6, -5018, 0.3, 0.5, 1],
];
/** The slabs through the front gardens of a row, from the footpath to the middle of each of its four homes: where the path ends, where the wall is, the z of the northernmost. */
const slabs = (path, wall, z) => [0, 1, 2, 3].map((i) => ['#b4b0a6', way(1.3, [[path, z + i * 9.37], [wall, z + i * 9.37]])]);
export const PAVED = [
  [-1857, -1850.6, -4818], [-1914.5, -1907.2, -4773.1], [-1838, -1831.1, -4772.3], [-1907, -1899.6, -4728], [-1830.2, -1823.5, -4727.2], [-1898.6, -1892, -4682.6], [-1838.4, -1832, -4682],
  [-1810, -1814.9, -4817.6], [-1865, -1871.4, -4772.9], [-1789, -1795.3, -4772.2], [-1857.4, -1863.7, -4727.8], [-1781.4, -1787.7, -4726.9], [-1849.8, -1856, -4682.4], [-1789.7, -1796, -4681.7],
].flatMap((row) => slabs(...row));
/** A tree of far-trees.txt that would stand on a drive. */
export const FELLED = [[-1962.5, -4602.5]];
