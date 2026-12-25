// Houses the map lacks, added from the city's survey (pipeline/skar-sheds.json): the garages in the slopes of Skår with a terrace on top, and the halls, the clubhouse
// and the cabins by the woods in the east of Kallebäck; and one garage that the map calls nothing. Roofs off the city's aerial photo of 2025; walls and doors are guesses, see docs/reference/skar.md.
import { INDUSTRY, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const terrace = (felt, gates = [-1, 0]) => ({ style: PLAIN, walls: ['#c4c1b8', '#d2cec2'], roof: 'flat', felt, cap: '#b9b8b2', gates, street: 1, noPlant: 1 });
const cabin = (wall, sheet, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: undefined, sheet, pitch: 0.42, hall: 1, ...more });

export const LOOKS = {
  lateTerrace: terrace('#9f9e99'),
  lateTerracePale: terrace('#c6c3ba'),
  lateTerraceGreen: terrace('#6f6a45'),
  lateTerraceEast: terrace('#c9cac8', [1, 0]),
  lateGarage: { style: PLAIN, plain: 1, walls: ['#d3cfc4'], roof: 'hipped', pitch: 0.4, felt: '#8f8886', gates: [0.42, -0.91], noPlant: 1 }, // the drive ends at its south wall, with a car in front
  lateHall: { style: INDUSTRY, walls: ['#5d3b30'], roof: 'gabled', sheet: '#56616a', pitch: 0.28 },
  lateClub: cabin('#dcd8cc', undefined, { wings: 1, tiles: 1, felt: '#8a6a5c' }),
  lateStand: { style: INDUSTRY, walls: ['#8d8f8e'], blind: 1, gable: '#8d8f8e', roof: 'flat', felt: '#a9adb0', cap: '#8d8f8e', noPlant: 1 },
  lateCabin: cabin('#7c3c2e', '#626b72'),
  // the works yard at 2170, 1800
  lateStore: { style: INDUSTRY, walls: ['#d9dad6'], roof: 'gabled', sheet: '#e4e4e0', pitch: 0.2, noPlant: 1 },
  lateBarrack: { style: PLAIN, walls: ['#a9b0b2'], roof: 'gabled', sheet: '#c4c8ca', pitch: 0.2, noPlant: 1 },
  lateBarn: { style: INDUSTRY, walls: ['#8f8c84'], roof: 'flat', felt: '#b4b2ab', cap: '#8f8c84', noPlant: 1 }, // by the wood at 3650, 2489; height and walls are guesses
  lateRow: { style: PLAIN, walls: ['#8b9194'], roof: 'flat', felt: '#6c757c', cap: '#565d62', gates: [0.24, -0.97], noPlant: 1 },
};

const HOUSES = [
  [3649.8, 2489.1, 'lateBarn'],
  [2169.8, 1813.8, 'lateStore'], [2165, 1767.3, 'lateBarrack'], [2179.9, 1780.9, 'lateBarrack'], [2201.3, 1783.2, 'lateRow'],
  [2319.8, 1616.8, 'lateTerraceGreen'], [2319.3, 1625.2, 'lateTerrace'], [2317, 1647.9, 'lateTerrace'], [2567, 1999.2, 'lateTerrace'], [2562.7, 1904.2, 'lateTerrace'],
  [2565.5, 2023.5, 'lateTerracePale'], [2565.3, 2050, 'lateTerracePale'], [2568.7, 2074.4, 'lateTerracePale'], [2255.4, 996.4, 'lateTerraceEast'], [2700.8, 2082.9, 'lateGarage'],
  [3916.9, 3072.3, 'lateHall'], [3945.8, 3085.9, 'lateHall'], [3975, 3152.6, 'lateClub'], [3989.8, 3138.5, 'lateStand'], [4079.9, 3389.6, 'lateCabin'], [4279.1, 3305.1, 'lateCabin'], [4313.4, 3281.5, 'lateCabin'],
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'lateGarage') b.c = 'garage'; // so that it gets a garage door
  return n;
}
