// Flat roofs left over between Sävenäs and Robertshöjd (T67): the white houses on the hill east of the half rings, flats by the hospital's wood, two rows of flats in Sävenäs, garages and small annexes.
// Roofs and what is on them: the city's aerial photo of 2025 (CC0). Walls are white where the photo shows one, by the wood; elsewhere they are a guess, see docs/reference/kalltorp.md.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';
import { box } from './rosendal.js';

const flat = (walls, felt, more) => ({ style: LAMELLA, walls: [walls], roof: 'flat', felt, plain: 1, fresh: 1, noPlant: 1, ...more });
const all = (look, at) => at.map(([x, z]) => [x, z, look]);
const garages = (felt) => ({ style: INDUSTRY, walls: ['#a9a69d'], roof: 'flat', felt, noPlant: 1 });
const hill = (at) => flat('#e2dfd6', '#5f6d76', { cap: '#d6dad9', ...(at && { solar: { at: [at] } }) });
const byWood = (to, more) => flat('#e6e4dd', '#5c6a74', { cap: '#aab2b6', balcony: { cols: ['#d5dadb'], every: 2, from: 0, min: 12, to }, ...more });
const annex = (felt) => flat('#c9c4b8', felt, { style: MODERN, cap: '#aeb4b4' });
const OLD = '#d8cdb5'; // the walls in Sävenäs

export const { LOOKS, named: HOUSES } = nameLooks('robertshojdOdds', [
  // On the hill: three rows of flats, then houses for two homes, three of them with solar cells
  ...all(hill(), [[5578.8, -1287.6], [5581.55, -1258.45], [5555, -1242.5], [5640.5, -1292.5], [5618.2, -1269.5], [5611.95, -1247.2], [5597.5, -1229.5], [5579.5, -1216.5]]),
  [5613.25, -1292.1, hill([5608, -1295.9, 5612.5, -1297.3, 4.8])], [5644.5, -1265.5, hill([5641.6, -1261.2, 5648, -1261.2, 5])], [5637.5, -1238.5, hill([5635.5, -1238.5, 5642, -1235, 3.6])],
  ...all(garages('#7c8a8e'), [[5539.1, -1287.9], [5532.4, -1275.55]]),
  // By the hospital's wood
  [5161.85, -1878.55, byWood([0.18, -0.98], { solar: { at: [[5155.5, -1877.4, 5166.5, -1879.5, 4.4]] }, works: [[5152, -1879], [5159.5, -1882.6], [5168, -1882.2]].map(([x, z]) => box(x, z, 1.2, 1.2, 0.9)) })],
  [5199.55, -1872.05, byWood([-1, 0], { works: [[5200.5, -1884.5], [5200.5, -1872.5], [5202.6, -1872.5], [5200.5, -1865.5]].map(([x, z]) => box(x, z, 1.2, 1.2, 0.9)) })],
  [5163.55, -1860.45, { style: WOOD, walls: ['#8d8375'], roof: 'flat', felt: '#665d40', cap: '#9aa09c', blind: 1, noPlant: 1 }],
  [5185.25, -1844.1, garages('#6f808a')], [5249.25, -1838.85, garages('#6f808a'), 29],
  // Sävenäs: a low ridge under red sheet, and one slope of worn grey sheet that falls to the south
  [5005.35, -2435.45, { style: LAMELLA, walls: [OLD], roof: 'gabled', sheet: '#8f655c', pitch: 0.15 }],
  [5020.2, -2400.3, { style: LAMELLA, walls: [OLD], roof: 'skillion', sheet: '#87959b', falls: [7810, -6150], ridge: [0.954, 0.3], pitch: 0.24, eaves: 0.2 }],
  ...all(garages('#8a989e'), [[5042.5, -2376], [5037, -2387.8]]),
  // Garages elsewhere, and annexes of the hospital
  [5151.5, -972, garages('#46545c')], [5275, -728.45, garages('#66727a')], [5371.5, -1462.5, garages('#7c8a90')], ...all(garages('#c0beb8'), [[5362.35, -1300.75], [5385.75, -1315.2], [5340.35, -1278.1]]),
  [5124, -1624, annex('#8e938f')], [5088, -1716.5, annex('#8b938c')], [5033.5, -1355.5, annex('#4f5358')], [5060, -1418.5, annex('#6b7c85')],
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
