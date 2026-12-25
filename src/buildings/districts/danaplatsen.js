// The block of 2025 between Danaplatsen and Säterigatan: 175 flats by the old shipyard, "a ship in three hulls". Slate at the street and on the
// gables, pale sheet and grey plaster above it; flat roofs on the ends, a tall dark roof on the middle. Sources: docs/reference/danaplatsen.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const SLATE = '#6f7577', SHEET = '#b2b8b8', PLASTER = '#8c908e', RAIL = '#8f8b80';
const EAST = [0.835, 0.55], NORTH = [-0.55, 0.835];
const part = (more) => ({ style: LAMELLA, fresh: 1, foot: [3.1, SLATE], balcony: { cols: [RAIL], every: 2, min: 16, to: NORTH, both: 1 }, ...more });
const end = (to) => part({ walls: [SHEET], clad: { col: SLATE, faces: [{ to, wrap: 7 }] }, roof: 'flat', cap: '#4a4f51', deck: ['#5d6365'] });

export const LOOKS = {
  danaWest: end([-0.9, -0.43]), danaEast: end(EAST),
  danaMiddle: part({ walls: [PLASTER], fields: { col: SHEET, at: [[0.14, 0.4], [0.52, 0.8]] }, roof: 'gabled', pitch: 0.9, sheet: '#3a3e3f', boxes: { col: SHEET, sill: 0.3, at: [0.3, 0.6, 0.77], wide: 2, to: NORTH } }),
};

const HOUSES = [[-3173, 196, 'danaWest'], [-3139, 176, 'danaMiddle', 163], [-3109, 156, 'danaEast']];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
