// Western Sävedalen in Partille, what is no villa, x 5580 to 5800, z -1650 to -1430 (T56): two tower blocks, the home for the old with its rows, three slabs. Houses: pipeline/far/savedalen-west-houses.json. The villas come from western-villas.js.
// Shapes, roofs, the sheds before the rows and the red wall of the towers: the city's aerial photo of 2021. All other walls, and where windows and doors are, are guesses. docs/reference/savedalen.md
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';
import { pane, rowHome } from './utbynas.js';

const PALE = '#e2dccd', RED = '#7d463b', LOW = [0.95, 2.15], HIGH = [3.05, 3.95];
const row = (to, unit, dug = 0.65) => rowHome(to, unit, PALE,
  [{ door: '#6b4a38', u: 0.8, w: 1, glass: 1 }, { porch: '#8c7f6d', u: 0.4, w: 2, y: 2.6, deep: 1.4 }, pane(2, 3.2, 1.5, LOW), pane(1, 0.95, 0.8, HIGH), pane(2, 3.4, 1.3, HIGH)],
  [{ door: '#e9e7df', u: 1, w: 0.95, glass: 1 }, pane(3, 2.4, 2.2, [0.7, 2.15]), pane(2, 1, 1.3, HIGH), pane(2, 3.4, 1.3, HIGH)], { pitch: 0.5, dug }); // so far into the slope that the front doors stand by the ground, not above a high foot; 0 where a door would sink into it

export const LOOKS = {
  savedalenWestTower: { style: MODERN, walls: [RED], brick: 1, plain: 1, roof: 'flat', cap: '#5b4642', noPlant: 1 },
  savedalenWestHome: { style: LAMELLA, walls: [PALE], plain: 1, roof: 'gabled', pitch: 0.45, eaves: 0.5, stack: 0, grounded: 1 },
  savedalenWestSlab: { style: LAMELLA, walls: ['#e8e4d8'], plain: 1, tiles: 1, roof: 'gabled', pitch: 0.6, eaves: 0.4, stack: 1, grounded: 1 },
  savedalenWestSouth: row(-90, 9), savedalenWestSlant: row(-114, 9), savedalenWestPair: row(180, 9, 0),
  savedalenWestWest: row(180, 6.5, 0), savedalenWestEast: row(0, 6.5), savedalenWestTurnedEast: row(-15, 9, 0.5), savedalenWestTurnedWest: row(165, 9, 0),
};

export const HOUSES = [ // x, z, look
  [5609.25, -1609, 'savedalenWestTower'],
  [5591.1, -1606.8, 'savedalenWestTower'],
  [5626.8, -1601.55, 'savedalenWestTower'],
  [5720.25, -1633.15, 'savedalenWestHome'],
  [5674.9, -1605.25, 'savedalenWestHome'],
  [5700.7, -1587.55, 'savedalenWestHome'],
  [5738.1, -1611.3, 'savedalenWestHome'],
  [5789.5, -1527.7, 'savedalenWestSlab'],
  [5790.5, -1485.7, 'savedalenWestSlab'],
  [5791.85, -1449.6, 'savedalenWestSlab'],
  // Two of the rows step down the slope home by home, two at one place, each step under a white edge: the photo of 2021
  [5757.85, -1638, 'savedalenWestSouth'], [5766.8, -1637.95, 'savedalenWestSouth'], [5775.7, -1637.9, 'savedalenWestSouth'],
  [5786.8, -1630.55, 'savedalenWestSlant'], [5794.8, -1626.85, 'savedalenWestSlant'], [5802.8, -1623.2, 'savedalenWestSlant'], [5810.85, -1619.6, 'savedalenWestSlant'],
  [5738.7, -1587.55, 'savedalenWestPair'],
  [5765.55, -1591.25, 'savedalenWestWest'],
  [5787.9, -1598.05, 'savedalenWestEast'], [5788.05, -1585.15, 'savedalenWestEast'],
  [5640.2, -1555.05, 'savedalenWestTurnedEast'],
  [5665.75, -1556.8, 'savedalenWestTurnedWest'], [5662.1, -1543.75, 'savedalenWestTurnedWest'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
