// The tall houses of the 1950s and 60s in Majorna: Karl Johansgatan east of Chapmans torg, Majberget, Gröna gatan and Paternostergatan. Majviken from the city museum's
// Moderna Göteborg (pages 278 to 280, with photos), the others from the walls and roofs on the city's slanting aerial photo of 2025; docs/reference/majberget.md says what is assumed.
// The slab along Karl Johansgatan has the roof and the front of those at Chapmans torg and is in chapmans.js.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const all = { from: 0, upto: 1 }, COPPER = '#93b5a5', WHITE = '#e6e7e3', RED = '#77443a', BRICK = '#96604a';
const flat = { style: LAMELLA, plain: 1, roof: 'flat', felt: '#6d777d', cap: COPPER, board: 0.5 };
const plaster = (wall) => ({ style: LAMELLA, walls: [wall], tiles: 1 });

/** Majviken 1 and 2: red plaster since 2014, white bands of windows between stacks of balconies behind glass, closed gables, a foot of granite. */
const majviken = {
  ...flat, board: 1.1, walls: [RED], gable: RED, ends: 0.3, foot: [2.9, '#66504a'],
  dress: { fronts: [{ min: 20, every: 13, parts: [
    { from: 0, upto: 0.66, first: 1, bands: RED, every: 8, gap: 0.3, frame: WHITE }, { from: 0.66, upto: 0.95, first: 1, bands: '#8d9594', every: 3.7, gap: 0.05, frame: '#c6cccb' },
    { from: 0.95, upto: 1, first: 1, bands: RED, every: 1, gap: 0.6, frame: RED },
  ] }] },
};

export const LOOKS = {
  majviken,
  // Majviken 3, the bricks of 1968: shops behind slanting pillars, offices, then two floors of small windows over each long white band, and a terrace round the top floor.
  majvikenThree: {
    ...flat, walls: [BRICK], brick: 1, hall: 9, set: [2.6, 1.6, '#b9b6ac', 1], gable: BRICK, ends: 0.3,
    dress: { fronts: [{ min: 20, parts: [
      { ...all, bands: 1, only: [1], every: 3.6, gap: 0.3, frame: '#5b5f60' }, { ...all, bands: '#c9c7be', only: [2, 5], every: 4.5, gap: 0.05, frame: WHITE },
      { ...all, ground: '#a39e92', props: '#aaa598' },
    ] }] },
  },
  majOrange: { ...flat, walls: ['#ad6a4e'], brick: 1, cap: '#565d60', hall: 8 },
  majPoint: { ...plaster('#dfcd92'), plain: 1, hall: 8 },
  majSlab: { ...plaster('#dfcd92'), rail: '#e3dcc6', hall: 4 },
  // Two point houses under grey felt: glazed white balconies on their side to the street.
  majGrey: { ...plaster('#dedbd0'), tiles: undefined, roof: 'hipped', pitch: 0.2, felt: '#5f6b73', glazed: 1, hall: 6, balcony: { cols: [WHITE], every: 2, min: 12, to: [0.97, -0.2], both: 1 } },
  gronaTall: { ...flat, walls: [BRICK], brick: 1, hall: 10, plain: 0, rail: WHITE },
  gronaWing: { ...flat, walls: [BRICK], brick: 1, hall: 3 },
  paternoster: { style: LAMELLA, plain: 1, walls: ['#9c826c'], brick: 1, pitch: 0.12, sheet: '#a9ccbd', cap: COPPER },
};

// Middle of each house on the map (x east, z south, metres) and its look. Their heights are measured.
const HOUSES = [
  [-2769.2, 1330.5, 'majviken'], [-2821.6, 1375.8, 'majviken'], [-2694.4, 1290.3, 'majvikenThree'], [-2677.7, 1335.8, 'majOrange'],
  [-2704.7, 1467.5, 'majPoint'], [-2671.6, 1476.4, 'majPoint'], [-2701.3, 1507.7, 'majPoint'], [-2630.7, 1435.9, 'majSlab'],
  [-2628.6, 1477.5, 'majGrey'], [-2616.8, 1516.7, 'majGrey'],
  [-2926.8, 1625.1, 'gronaTall'], [-2978, 1683.5, 'gronaTall'],
  ...[[-2892.1, 1625.3], [-2922.2, 1659.2], [-2943.3, 1683.7], [-2973.3, 1717.6]].map((p) => [...p, 'gronaWing']),
  [-2132.5, 2053.5, 'paternoster'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
