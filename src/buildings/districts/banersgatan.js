// Banérsgatan 6 in Gamlestaden, a landshövdingehus of 1929 that never got added insulation: docs/reference/banersgatan-kilsgatan.md.
// Its plan is a U with the arms towards the south. The slope of the roof and the place of the doors are guesses.
import { LANDSHOVDING } from '../styles.js';
import { settleHouses } from './settle.js';

const SHEET = '#7c5045', CHIMNEY = '#7d5244', ENDS = [[2556.6, 2415.7], [2533.6, 2408.1]], PITCH = 0.55; // ENDS: the middles of the arms' outer walls, metres east and north

export const LOOKS = {
  baners: {
    style: LANDSHOVDING, plain: 1, sober: 2, walls: ['#aca596'], foot: [3.37, '#6b4844', 1, 0, 0, 1], sheet: SHEET, pitch: PITCH, stack: 0, lights: 0,
    turn: [ENDS[0], [2551.5, 2428.6], [2528.6, 2419.6], ENDS[1], 5.95],
    // Counted from the box round the eastern arm: two at the ends of the arms, two further in, off the aerial photo of 2025.
    chimneys: [[0.94, 0.01, [0.45, 0.4]], [0.871, -4.06, [0.45, 0.4]], [0.545, 0.01, [0.7, 0.5]], [0.476, -4.06, [0.7, 0.5]]].map(([at, off, size]) => ({ at: [at], off, size, up: 0.9, col: CHIMNEY, brick: 1 })),
    art: ENDS.map((near) => ({ kind: 'sheetGable', near, hex: SHEET, pitch: PITCH })),
  },
};
const HOUSES = [[2541.6, -2420.9, 'baners', 101, 1, '#c09088', 3]];
const DOORS = [2560.4, -2422.8, 2557.2, -2430.8, 2538, -2429.7, 2542, -2418.7]; // x, z: two on the street, one on the north side, one in the yard

/** Returns how many houses it found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'baners') b.doors = DOORS;
  return n;
}
