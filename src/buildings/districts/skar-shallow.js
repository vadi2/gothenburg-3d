// The villas of the 1960s and later on the hill in the south of Skår whose roofs are flat or nearly so: dark sheet or felt with a thin edge, no pale parapet. Read off the city's aerial
// photo of 2025; pitches and walls are guesses, see docs/reference/skar.md. Two of them were cut into a main part and lower ones: pipeline/blocks/skar_shallow.py.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const base = { style: LAMELLA, walls: ['#e2ddd0', '#d9d4c6', '#cfcabd'], plain: 1 };
const flat = (felt, cap) => ({ ...base, roof: 'flat', felt, cap, board: 0.22, noPlant: 1 });
const shallow = (sheet, more) => ({ ...base, roof: 'gabled', pitch: 0.15, sheet, ...more });

export const LOOKS = {
  shallowFlatDark: flat('#50595f', '#646c70'),
  shallowFlatGreen: flat('#66756d', '#7c8880'),
  shallowFlatBlue: flat('#93a5af', '#a9b3b8'),
  shallowTerrace: flat('#86736a', '#a9a7a0'),
  shallowWing: flat('#c9d2cd', '#d4d9d5'),
  shallowDark: shallow('#484f55'),
  shallowGreen: shallow('#5f6a67'),
  shallowWhite: shallow('#c9d2cd'),
  shallowHipped: shallow('#566066', { roof: 'hipped' }),
  // The widest one: rows of glass on both sides of its ridge.
  shallowGlazed: shallow('#474f56', { roof: 'hipped', works: [{ at: [2686.8, 2113.7, 2690, 2113, 2692.3, 2123.1, 2689.1, 2123.8], skin: 'glass', walls: 1.8, rise: 0.5 }] }),
};

// Middle of each house on the map (x east, z south, metres), by look.
const HOUSES = [
  [2690, 1987, 'shallowFlatBlue'], [2707.7, 2269.8, 'shallowFlatBlue'], [2683, 2089, 'shallowFlatDark'], [2706, 2177, 'shallowFlatDark'], [2729, 2324, 'shallowFlatGreen'],
  [2689.4, 2119, 'shallowGlazed'], [2779.2, 2239.1, 'shallowHipped'], [2717, 2231, 'shallowGreen'],
  [2713.2, 2202.2, 'shallowDark'], [2704.6, 2197.3, 'shallowTerrace'], [2707.4, 2210, 'shallowTerrace'],
  [2813, 2227.7, 'shallowWhite'], [2815.6, 2234.3, 'shallowWhite'], [2807.1, 2231.9, 'shallowWing'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'shallowWhite') b.gables = 'V'; // their ridges run north to south, across the longer side
  return found;
}
