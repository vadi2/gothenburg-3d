// The Mölndal side of Krokslätt: the slabs along Häradsgatan, and the crossing at Toltorp with its slabs and row houses.
// Walls, balconies and cellar floors after street photos of 2023 to 2025, roofs after the city's aerial photos; see docs/reference/toltorp.md, also for what is a guess.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const EAST = [0.93, -0.36], WEST = [-0.93, 0.36], SOUTH = [-0.55, -0.83]; // the way the balconies face

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', ...more });
const cellar = (colour, high = 1.6) => [high, colour, 0, 1];
const balcony = (colour, every, to) => ({ cols: [colour], every, to });
const villa = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled' });

export const LOOKS = {
  // Häradsgatan, 1950s.
  toltorpYellowBrick: slab('#bfaa7a', { brick: 1, balcony: balcony('#d6d3cc', 3, [0.83, -0.55]), foot: cellar('#a39a8c', 2.5) }),
  toltorpBrownBrick: slab('#998662', { brick: 1, plain: 1, foot: cellar('#b4b5b3', 2.4) }),
  toltorpSalmon: slab('#bb9474', { balcony: balcony('#8c2f2b', 3, EAST), foot: cellar('#8f5443'), tip: '#70453a' }),
  toltorpBeige: slab('#cdb795', { plain: 1, tip: '#70453a' }),
  toltorpCream: slab('#dcd6c3', { balcony: balcony('#c9cdcc', 3, WEST) }),
  toltorpCreamGlass: slab('#d9cdb8', { glazed: 1, balcony: balcony('#c9cdcc', 3, WEST) }),
  toltorpPaleBoards: slab('#d9d8cd', { balcony: balcony('#cfd0ca', 4, EAST), foot: cellar('#a8a7a2') }),
  toltorpGreyBoards: slab('#c6c6be', { balcony: balcony('#b9bab6', 4, WEST), foot: cellar('#a8a7a2') }),
  toltorpYellowBoards: villa('#cdb14f'),
  toltorpSchool: { style: LAMELLA, walls: ['#8a4f3f'], brick: 1, plain: 1, fresh: 1 },
  // The crossing at Toltorp.
  toltorpHighYellow: slab('#bda16c', { brick: 1, pitch: 0.28, balcony: balcony('#d5d2c8', 3, SOUTH), foot: cellar('#b9b6ae') }),
  toltorpOchre: slab('#b9945a', { plain: 1, foot: cellar('#d4d2cb', 2.2) }),
  // Finished about 2020: grey brick, dark balconies, and the end at the crossing in upright brown boards (in the game both ends).
  toltorpNewBlock: { style: LAMELLA, walls: ['#7f7d79'], brick: 1, fresh: 1, roof: 'flat', felt: '#80654f', gable: '#6a5443', strip: { from: 0.15, to: 0.85, col: '#6a5443' }, cap: '#3a3b3c', balcony: { cols: ['#2c2d2f'], every: 2, from: 1, to: [-0.63, 0.77] } },
  toltorpRowHouses: slab('#cdb27a', { brick: 1, plain: 1 }),
  toltorpBlueVilla: villa('#7d8a9b'),
  toltorpWhiteVilla: villa('#e4e4e0'),
  toltorpBrickSchool: { style: LAMELLA, walls: ['#7c4d40'], brick: 1, plain: 1, fresh: 1 },
};

const HOUSES = [
  [1577, 3351, 'toltorpYellowBrick'], [1389, 3362, 'toltorpBrownBrick'],
  [1497, 3496, 'toltorpSalmon'], [1531, 3511, 'toltorpSalmon'], [1471, 3483, 'toltorpSalmon'], [1445, 3470, 'toltorpBeige'],
  [1416, 3455, 'toltorpCreamGlass'], [1388, 3441, 'toltorpCreamGlass'], [1359, 3427, 'toltorpCream'], [1331, 3411, 'toltorpCream'],
  [1525, 3431, 'toltorpPaleBoards'], [1497, 3422, 'toltorpPaleBoards'], [1560, 3444, 'toltorpGreyBoards'], [1470, 3415, 'toltorpYellowBoards'],
  [1661, 3366, 'toltorpSchool'],
  [765, 3724, 'toltorpHighYellow'], [706, 3789, 'toltorpHighYellow'], [667, 3825, 'toltorpOchre'], [709, 3859, 'toltorpOchre'],
  [747, 3842, 'toltorpNewBlock'],
  [865, 3950, 'toltorpRowHouses'], [891, 3975, 'toltorpRowHouses'], [917, 3999, 'toltorpRowHouses'], [943, 4024, 'toltorpRowHouses'],
  [963, 3961, 'toltorpBlueVilla'], [944, 3945, 'toltorpWhiteVilla'], [970, 4096, 'toltorpBrickSchool'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
