// The school of business: the houses of 1995 (Peter Erséus) round its yard, pale stone under low roofs of grey-blue sheet, with glazed corridors between
// them. The house of 2026 and the marble tower at Vasagatan are models: src/features/landmarks/school-of-business.js.
// What is measured and what is assumed: docs/reference/handelshogskolan.md. The outlines are cut in pipeline/blocks/handelshogskolan.py.
import { MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const STONE = '#d9d5cb', SHEET = '#7f929d', FOOT = [2.6, '#9a9b9b'];
const house = { style: MODERN, walls: [STONE], seed: 140, foot: FOOT, roof: 'hipped', pitch: 0.12, eaves: 0.4, sheet: SHEET };
const glass = { style: MODERN, walls: ['#b9c2c4'], seed: 220, roof: 'flat', cap: '#98a6ad', deck: ['#6d767b'], noPlant: 1 };

export const LOOKS = {
  hhHouse: house,
  hhRound: { ...house, roof: 'flat', cap: '#e3e2dd', deck: [SHEET], board: 1 },
  hhWing: { ...house, roof: 'flat', cap: '#d8d5cd', deck: ['#8d817b'] },
  hhGlass: glass,
  hhHall: { ...house, roof: 'flat', cap: '#d8d5cd', deck: ['#8d857c'], noPlant: 1 },
  hhYard: { ...glass, cap: '#7d868b', deck: ['#6f777c'] },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-311.4, 1108.6, 'hhWing'], [-341.4, 1102.8, 'hhRound'], [-348.2, 1144.0, 'hhHouse'], [-347.5, 1180.3, 'hhHouse'], [-311.8, 1186.0, 'hhHouse'], [-273.6, 1188.5, 'hhHouse'],
  [-263.6, 1160.3, 'hhHouse'], [-337.6, 1144.5, 'hhGlass'], [-305.8, 1175.9, 'hhGlass'], [-279.4, 1159.9, 'hhHall'], [-302.4, 1136.1, 'hhYard'],
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
