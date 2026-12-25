// Larger houses west of x -2600 that stand alone or in small groups and that the game drew in brick, or each house of a group in another material: offices by the
// docks, slabs in Lundby and Länsmansgården, rows in Bräcke, the quarter-round building in Lundby. Sources, and what is only assumed: docs/reference/west-odd-houses.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const CREAM = '#ddd2ac', LIGHT = '#d6d5ce', WHITE = '#dedcd2', FRAME = '#e6e5df', STONE = '#8f8c85';
const TILES = '#b99a86';
const OFFICE = { style: LAMELLA, walls: ['#c3c5c3'], roof: 'flat', cap: '#d2d4d2', plain: 1, fresh: 1, seed: 6 };
const slab = (more) => ({ style: LAMELLA, walls: [CREAM], roof: 'gabled', pitch: 0.45, felt: TILES, tiles: 2, foot: [0.9, STONE, 0], boxes: { at: [] }, seed: 6, ...more });
const window = (win, u, w, y = [1, 2.3]) => ({ win, u, w, y });

export const LOOKS = {
  dockOffice: { ...OFFICE, deck: ['#5d6365'] }, dockOfficeWhite: { ...OFFICE, deck: ['#d9dad6'] },
  lundbySlab: slab({ plain: 1 }),
  lansmanSlab: slab({ balcony: { cols: ['#dfdfda'], every: 4, from: 0, to: [-0.35, -0.94] } }),
  brackeRow: { style: LAMELLA, walls: [WHITE], blind: 1, gable: WHITE, roof: 'gabled', pitch: 0.55, tiles: 2, felt: '#d09a7c', plain: 1, lights: 1, seed: 6,
    terrace: { unit: 7.2, white: FRAME, fronts: [
      { to: [0.1, -1], parts: [{ door: '#6d4a35', u: 4.6, w: 1 }, window(3, 1, 2.6)] },
      { to: [-0.1, 1], parts: [{ door: '#6d4a35', u: 0.9, w: 1, over: 1 }, window(2, 3.4, 1.6)] },
    ] } },
  sannSix: slab({ walls: [WHITE], felt: '#a37468', pitch: 0.5, hall: 2, boxes: { col: '#85797a', sill: 0.7, at: [0.09, 0.25, 0.41, 0.58, 0.74, 0.91], wide: 3, to: [0.08, -1] } }),
  jattestenNew: { style: LAMELLA, walls: [LIGHT], roof: 'gabled', wings: 1, pitch: 0.25, sheet: '#4d565b', fresh: 1, seed: 6 },
  biskopNew: { style: LAMELLA, walls: [LIGHT], roof: 'gabled', pitch: 0.3, sheet: '#8ba1ab', fresh: 1, seed: 6 },
  // Fields of panels and the glass roof lie where the photo of 2025 has them, 6.5 m further north: up there the photo leans that much.
  quarterRound: { style: MODERN, walls: ['#a9b7bf'], seed: 140, roof: 'flat', cap: '#8f7a68', deck: ['#7f5a47'], planted: 1, noPlant: 1,
    pyramid: { at: [-2611.5, -1041.5], half: 10, rise: 1.6, way: [0.67, 0.74] },
    solar: { at: [[-2595.6, -1032.1, -2578.8, -1055.2, 9], [-2611.9, -1024.6, -2605, -1020.3, 5], [-2633, -1051.5, -2611.9, -1055.2, 6], [-2611.2, -1057.7, -2587.5, -1057.7, 7.5], [-2634.4, -1045.2, -2618, -1030, 2.5]] } },
};

// Middle of each (x east, z south, metres) and its look.
const HOUSES = [
  [-3409.9, 629, 'dockOffice'], [-3393.2, 616, 'dockOffice'], [-3377.5, 603.4, 'dockOffice'], [-3362.5, 590, 'dockOfficeWhite'], [-3346.9, 577.5, 'dockOffice'],
  [-2628.3, -1436.2, 'lundbySlab'], [-2655.7, -1387.8, 'lundbySlab'], [-2615.3, -1372.5, 'lundbySlab'],
  [-2633.6, -2524.9, 'lansmanSlab'], [-2580.2, -2491.3, 'lansmanSlab'],
  [-3897.8, -870.6, 'brackeRow'], [-3895.8, -839.4, 'brackeRow'], [-3892.6, -808.6, 'brackeRow'],
  [-3001.4, -695.2, 'sannSix'], [-3736.3, -1359.3, 'jattestenNew'], [-3945.1, -32.9, 'biskopNew'], [-2606.8, -1040.9, 'quarterRound'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined; // or the layer 'roofs' wins over the deck
  return found;
};
