// The office along the motorway in Kallebäck, built 2022: four parts that step up the slope, and on every one a floor that is set back, under grey roofs full of solar panels.
// Cut in pipeline/blocks/skar_kalleback_levels.py. Heights are the city's survey, roofs and panels its aerial photo of 2025, walls a guess: see docs/reference/kalleback.md.
import { MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

// [x, z of the part, its fields of panels: x, z of the middle of both ends, width]
const LOWER = [
  [2485, 2973, [2489.4, 2981.1, 2492.9, 2989, 13.5]],
  [2504, 3032, [2500.6, 3020, 2507.8, 3038, 16]],
  [2521, 3097, [2517.4, 3074.5, 2518.4, 3079.5, 15], [2522.5, 3103, 2526, 3115, 16]],
  [2540, 3145, [2529.5, 3122.5, 2546.6, 3149, 15]],
];
const UPPER = [
  [2486, 2970, [2484.8, 2965.2, 2487.4, 2975, 10]], [2500, 3010, [2498.7, 3004.8, 2501.4, 3014, 10]], [2513, 3050, [2512.3, 3046, 2514, 3055, 10]],
  [2522, 3091, [2521.3, 3087, 2523.3, 3095.5, 10]], [2558, 3162, [2555, 3157, 2560.5, 3166, 8]],
];
const ROOF = ['#74787b'];

export const LOOKS = {};
const add = (name, walls) => ([x, z, ...at]) => {
  LOOKS[`${name}${z}`] = { style: MODERN, walls, seed: 60, roof: 'flat', noPlant: 1, cap: '#5c6063', deck: ROOF, felt: ROOF[0], solar: { at } };
  return [x, z, `${name}${z}`];
};
const HOUSES = [...LOWER.map(add('kalOffice', ['#98938b'])), ...UPPER.map(add('kalOfficeTop', ['#6f6d69']))];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
