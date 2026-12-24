// Slakthuset, the slaughterhouse of 1905 in Gamlestaden: docs/reference/slakthuset.md. Halls of one floor in mixed brown brick under low dark sheet
// roofs, with later sheds between them. The entrance houses, the engine house, the tower and the chimney are landmarks of their own.
import { INDUSTRY } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const ZINC = ['#4c5058', '#555960', '#484c53'];
const old = { style: INDUSTRY, hall: 1, seed: 255, brick: 1, roof: 'gabled', sheet: ZINC, eaves: 0.8 }; // seed 255: arched windows and red doors, see oldHall in the shader

export const LOOKS = {
  killHall: { ...old, walls: ['#807470', '#877b74', '#8a7f72'], pitch: 0.2 },
  killStable: { ...old, walls: ['#82766e', '#897d70'], pitch: 0.42 }, // with a hay loft
  killShed: { style: INDUSTRY, hall: 1, walls: ['#cbc3ab', '#c4bca6'], roof: 'flat', cap: '#8d8f8c' }, // later: upright cream sheet
  killLater: { style: INDUSTRY, hall: 1, walls: ['#ab9b7d'], brick: 1, roof: 'flat', cap: '#6d6f6e' }, // later: yellow brick
};

// A point inside each house (metres east and north), its look, its height in metres. The halls are 4 m inside, as the owner's plan says; the ridges are a guess.
const HOUSES = [
  [2011, 2503, 'killHall', 7.8], [2006, 2450, 'killHall', 7.8], // the market halls, for cattle and for small animals
  [2066, 2471, 'killStable', 8], [2038, 2424, 'killStable', 8],
  [2100, 2458, 'killHall', 8], [2083, 2414, 'killHall', 8], [2076, 2377, 'killHall', 7.8], // slaughter halls and the calf hall
  [2134, 2436, 'killShed', 4.6], [2131, 2413, 'killShed', 5.2], [2115, 2402, 'killShed', 4.6],
  [2160, 2445, 'killLater', 6.8], [2198, 2470, 'killShed', 6.8], [2194, 2413, 'killLater', 5.6],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
