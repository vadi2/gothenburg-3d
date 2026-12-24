// Three odd ones in Skår: the terrace of homes that step back one by one behind Sankt Sigfridsgatan, the brick house by the old churchyard, and the roofs of Skårsskolan.
// Roofs after the city's aerial photo of 2025; the walls of the terrace are a guess. See docs/reference/skar.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const school = (felt, more) => ({ style: LAMELLA, walls: ['#8a5a4a'], brick: 1, hall: 2, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.36, felt, ...more });

export const LOOKS = {
  // Flat roofs in a pale colour with a low edge; `felt` stays this light only if it is nearly grey.
  skarSteps: { style: LAMELLA, walls: ['#ddd5c6'], roof: 'flat', felt: '#dad6d0', cap: '#e8dfd0', plain: 1, fresh: 1 },
  // Red-brown brick with an edge of brick round a flat grey roof. Cut into its parts in pipeline/blocks/skar_kalleback_levels.py.
  skarBrickBlocks: { style: LAMELLA, walls: ['#80503f'], brick: 1, roof: 'flat', deck: ['#80888b'], cap: '#a87a66', plain: 1 },
  skarBrickLow: { style: LAMELLA, walls: ['#80503f'], brick: 1, roof: 'flat', deck: ['#8f8580'], cap: '#a87a66', plain: 1 }, // the low part, under a paler, redder felt
  schoolSolar: school('#b06a49', { solar: { to: [-0.8, -0.6] } }),
  schoolOrange: school('#c77a54', { roof: 'hipped' }),
  schoolBrown: school('#8a7566', { roof: 'hipped' }),
};

const HOUSES = [
  [2127, 1313, 'skarSteps'],
  [1868, 1095, 'skarBrickBlocks'], [1880, 1111, 'skarBrickBlocks'], [1896, 1116, 'skarBrickLow'], [1890, 1116, 'skarBrickLow'],
  [2394, 1903, 'schoolSolar'], [2447, 1906, 'schoolOrange'], [2436, 1869, 'schoolBrown'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
