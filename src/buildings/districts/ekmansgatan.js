// The house of brick above Ekmansgatan 5 on the hill behind Götaplatsen, seen behind it in photographs. Its two neighbours, Ekmansgatan 7 and Viktor Rydbergsgatan 20, are built by hand (landmarks/lorensberg-ekman.js).
// See docs/reference/merkurhuset-ekmansgatan.md, also for what is a guess.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const base = { style: LAMELLA, plain: 1, sober: 2, dormers: 0, tiles: 1, grounded: 2 };
const NORTH = [-0.42, 0.91];

export const LOOKS = {
  // A steep brick gable towards the street below, its verges in green copper.
  ekmanGable: { ...base, walls: ['#95604c'], brick: 1, hall: 3, roof: 'gabled', ridge: NORTH, pitch: 0.95, steep: 1, cap: '#7fa593', stack: 2, art: [{ kind: 'grid', wall: '#95604c', brick: 1, every: 3.4, w: 1.2, h: 1.2, bars: 2, frame: '#7d3a34' }] },
};

// A point inside the house (metres east and north) and its look.
const HOUSES = [[702, -1298, 'ekmanGable']];

/** Sets the looks above. Returns how many houses were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
