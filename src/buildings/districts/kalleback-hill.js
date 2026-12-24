// The two offices up on the hill in Kallebäck, by the lake road: one of three wings side by side with round stairs, one of 2002 as large as a village, with four yards.
// And the long hall between the motorway and Kallebäcksvägen. All cut in pipeline/blocks/kalleback_levels.py.
// Heights are the city's survey, roofs, panels and stairs its aerial photo of 2025, walls a guess: see docs/reference/kalleback.md.
import { INDUSTRY, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const ALONG = [0.83, 0.56]; // the wings run to the northeast, x east, y north
const PALE = '#d9dcd9', SHEET = '#c3cbca', FELT = '#97a1a3', WHITE = '#d2d6d3';
/** A round stair of eight sides on the ground, metres x east, y north. */
const stair = (x, z, r, h) => ({ ring: Array.from({ length: 8 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 4), -z + r * Math.sin((k * Math.PI) / 4)]).flat(), h, wall: '#e3e5e2', cap: '#e3e5e2' });
const wing = (more) => ({ style: MODERN, walls: [PALE], seed: 60, roof: 'gabled', pitch: 0.24, ridge: ALONG, sheet: SHEET, ...more });
const low = (felt, more) => ({ style: MODERN, walls: [PALE], seed: 60, roof: 'flat', cap: PALE, felt, ...more });
const large = (more) => ({ style: MODERN, walls: [WHITE], seed: 60, roof: 'flat', cap: WHITE, felt: '#d3d8d4', ...more });
const hall = (felt, more) => ({ style: INDUSTRY, walls: ['#b9b5ab'], roof: 'flat', cap: '#8a8e8f', felt, ...more });

const PANELS = [[3190, 3577, 3212, 3560.5, 4.5], [3230.5, 3567, 3238.5, 3600, 5.5], [3238, 3563, 3246, 3600, 5.5], [3187, 3590, 3207, 3619, 6], [3220, 3628, 3237, 3613, 4]]; // the roof round the yards has no raised edge, so they lie 0.7 m higher than elsewhere

export const LOOKS = {
  hillNorth: wing({ tower: stair(3157.4, 3284, 2.6, 23.5) }),
  hillMiddle: wing(),
  hillSouth: wing({ tower: stair(3119, 3377.5, 2.2, 19.5) }),
  hillFlat: low(FELT),
  hillCourt: low('#5f6769', { noPlant: 1 }),
  hillPorch: low(FELT, { noPlant: 1, hall: 1 }),
  hillLarge: large({ noPlant: 1, solar: { at: PANELS.map((p) => [...p, 0.7]) } }),
  hillTall: large(),
  hillLargeLow: large({ noPlant: 1 }),
  // A long hall in many lengths, workshops and shops, roofed in grey felt.
  hallTall: hall('#676c6e', { hall: 3 }),
  hallMain: hall('#7b878c'),
  hallLow: hall('#7d8080', { hall: 1 }),
};

// Middle of each part (x east, z south, metres), by look.
const HOUSES = {
  hillNorth: [[3137, 3295]], hillMiddle: [[3129, 3332]], hillSouth: [[3144, 3366]],
  hillFlat: [[3130, 3289], [3100, 3332], [3151, 3318]], hillCourt: [[3141, 3346], [3131, 3315]], hillPorch: [[3149, 3383]],
  hillLarge: [[3227, 3615]], hillTall: [[3149, 3509], [3166, 3505], [3284, 3674]], hillLargeLow: [[3322, 3643], [3303, 3699], [3281, 3635]],
  hallTall: [[2443, 2714]], hallMain: [[2475, 2826]], hallLow: [[2412, 2723], [2499, 2795], [2481, 2907], [2422, 2834]],
};
const ALL = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look]));

export const settle = (buildings) => settleHouses(buildings, ALL, LOOKS);
