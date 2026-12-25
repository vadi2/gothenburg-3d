// The works on both sides of Flöjelbergsgatan in Mölndal, round (2740, 3700): roofs of two colours, steps and low boxes, off the city's aerial photo of 2021.
// Walls are a guess but for the ochre gable of the long house. docs/reference/molndal-edge.md. Stands before molndal.js, which has the rest of the works.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const hall = (walls, more) => ({ style: INDUSTRY, walls, roof: 'flat', ...more });
const ridged = (walls, more) => ({ style: LAMELLA, walls, plain: 1, grounded: 1, roof: 'gabled', ...more });
/** A low box on the roof: corners x and z in metres, height above the ground, colour of its top. */
const step = (h, deck, wall, ...at) => ({ style: INDUSTRY, ring: at.map((v, i) => (i % 2 ? -v : v)), h, deck, wall, cap: wall, blind: 1, noPlant: 1 });

const GREEN = '#b7cdc4', GREEN_EDGE = '#c6d6cf', WHITE = '#dcdcd8', EAST = [3000, -3560];

export const LOOKS = {
  // One long house: pale pink sheet towards the motorway, red-brown towards the hill, vents along the ridge; its annexe to the north under red felt.
  flojLong: ridged(['#b3a58c'], { hall: 2, pitch: 0.34, sheet: '#cbb2a4', sheetBy: { col: '#76473b', at: [EAST] }, chimneys: [{ at: [0.2, 0.36, 0.84], off: 0.12, size: [0.35, 0.7], up: 0.9, col: '#6b3a30' }] }),
  flojAnnexe: hall(['#b3bfc6'], { felt: '#b8705f', noPlant: 1 }),
  flojShed: hall(['#8f9493'], { felt: '#70787a', noPlant: 1, hall: 1 }),
  flojTwoTone: ridged(['#c2b59b'], { hall: 2, pitch: 0.16, sheet: '#969c9a', sheetBy: { col: '#5e463c', at: [EAST] } }),
  // Gables and valleys under slate-grey sheet.
  flojSlate: ridged(['#8a5244'], { brick: 1, hall: 2, wings: 1, pitch: 0.34, sheet: '#4d5053' }),
  // Pale green, a long box with a lower one at its north end, solar panels at the south.
  flojGreen: hall(['#d3d4d1'], {
    felt: GREEN, cap: GREEN_EDGE, noPlant: 1, solar: { at: [[2791.8, 3744.4, 2799.2, 3740.6, 5]] },
    tower: [step(9.6, GREEN, GREEN_EDGE, 2775, 3706.6, 2783.6, 3702.2, 2799.6, 3737.4, 2791.4, 3741.2), step(9, GREEN, GREEN_EDGE, 2773.2, 3701.2, 2781.4, 3696.8, 2783.9, 3701.4, 2775.6, 3706)],
  }),
  // The northern half grey, the southern one white and a little higher, with a stair house at its east side.
  flojHalves: hall(['#d3d4d1', '#c9cbca'], {
    felt: '#a4aaaa', cap: '#c9cccb',
    tower: [step(10, WHITE, WHITE, 2811.8, 3788.4, 2831.6, 3779.6, 2840.6, 3799.8, 2836.7, 3801.5, 2838.4, 3805.3, 2834.8, 3806.9, 2838.5, 3815.2, 2826.4, 3820.7), step(12, '#a4aaaa', WHITE, 2830.6, 3797.4, 2837, 3794.6, 2839, 3799.8, 2832.8, 3802.6)],
  }),
};

// Middle of each house (x east, z south, metres), look, height in decimetres.
const HOUSES = [
  [2718, 3674, 'flojLong', 90], [2705, 3647, 'flojAnnexe'], [2691.8, 3625.8, 'flojShed'], [2752, 3674, 'flojTwoTone'], [2729.8, 3752.4, 'flojSlate'], [2785, 3724, 'flojGreen', 78], [2821, 3790, 'flojHalves', 95],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
