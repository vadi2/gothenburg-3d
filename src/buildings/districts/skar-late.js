// Houses the map lacks, added from the city's survey (pipeline/skar-sheds.json): the garages in the slopes of Skår with a terrace on top, and the halls, the clubhouse
// and the cabins by the woods in the east of Kallebäck. Roofs off the city's aerial photo of 2025; walls and doors are guesses, see docs/reference/skar.md.
import { INDUSTRY, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const terrace = (to, felt) => ({ style: PLAIN, walls: ['#c4c1b8', '#d2cec2'], roof: 'flat', felt, cap: '#b9b8b2', gates: to, street: 1, noPlant: 1 });
const cabin = (wall, sheet, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: undefined, sheet, pitch: 0.42, hall: 1, ...more });

export const LOOKS = {
  lateTerrace: terrace([-1, 0], '#9f9e99'),
  lateTerracePale: terrace([-1, 0], '#c6c3ba'),
  lateTerraceGreen: terrace([-1, 0], '#6f6a45'),
  lateTerraceEast: terrace([1, 0], '#c9cac8'),
  lateHall: { style: INDUSTRY, walls: ['#5d3b30'], roof: 'gabled', sheet: '#56616a', pitch: 0.28 },
  lateClub: cabin('#dcd8cc', undefined, { wings: 1, tiles: 1, felt: '#8a6a5c' }),
  lateStand: { style: INDUSTRY, walls: ['#8d8f8e'], blind: 1, gable: '#8d8f8e', roof: 'flat', felt: '#a9adb0', cap: '#8d8f8e', noPlant: 1 },
  lateCabin: cabin('#7c3c2e', '#626b72'),
};

const HOUSES = [
  [2319.8, 1616.8, 'lateTerraceGreen'], [2319.3, 1625.2, 'lateTerrace'], [2317, 1647.9, 'lateTerrace'], [2567, 1999.2, 'lateTerrace'], [2562.7, 1904.2, 'lateTerrace'],
  [2565.5, 2023.5, 'lateTerracePale'], [2565.3, 2050, 'lateTerracePale'], [2568.7, 2074.4, 'lateTerracePale'], [2255.4, 996.4, 'lateTerraceEast'],
  [3916.9, 3072.3, 'lateHall'], [3945.8, 3085.9, 'lateHall'], [3975, 3152.6, 'lateClub'], [3989.8, 3138.5, 'lateStand'], [4079.9, 3389.6, 'lateCabin'], [4279.1, 3305.1, 'lateCabin'], [4313.4, 3281.5, 'lateCabin'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
