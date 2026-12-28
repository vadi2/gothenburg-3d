// The school that is being built east of the preschool at Grinnekullegatan in Tuve (T73). Its outline is the city's survey, its roof and what stands on it the city's aerial photo of 2025, where it is nearly finished;
// its height comes from its shadow there. No picture shows its walls: their brick and windows are guesses. docs/reference/grinnekullen.md. x east, z south, m.
import { MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const RIM = 0.62; // m from where `works` begin to this roof, which has almost no rim: see grinnekullen.js
const [UX, UZ] = [0.225, -0.974]; // the way its long sides run
const box = (x, z, long, wide, tall, skin) => ({ at: [[-long, -wide], [long, -wide], [long, wide], [-long, wide]].flatMap(([a, b]) => [x + (a * UX - b * UZ) / 2, z + (a * UZ + b * UX) / 2]), skin, walls: RIM + tall });
const VENTS = [[-2676.5, -4738], [-2674.3, -4734], [-2681.4, -4738], [-2702.5, -4690.5], [-2707.2, -4685.2], [-2681.2, -4726.3], [-2671.5, -4726], [-2699.5, -4738.7], [-2696.8, -4738]];
const HOODS = [[-2674.3, -4704], [-2669.3, -4703], [-2695, -4688.2], [-2721.5, -4708.8]];
export const LOOKS = {
  tuveNewSchool: { style: MODERN, walls: ['#b3917a'], brick: 1, plain: 1, fresh: 1, roof: 'flat', cap: '#69757d', rim: 0.08, board: 0.2, deck: ['#5b6872'], stack: 0, noPlant: 1, works: [
    { at: [-2726.6, -4711, -2724.6, -4710.6, -2729.6, -4687.6, -2731.6, -4688], skin: 'panel', walls: RIM + 0.06 }, // the glass between its western end and the rest
    { at: [-2689.5, -4742.6, -2685, -4741.6, -2687, -4732.6, -2691.5, -4733.6], skin: 'panel', walls: RIM + 0.06 },
    ...VENTS.map(([x, z]) => box(x, z, 1.4, 1.1, 0.7, 'pale')), ...HOODS.map(([x, z]) => box(x, z, 2, 1.3, 1.1, 'dark')), ...[[-2667, -4750.2], [-2704.1, -4696.4]].map(([x, z]) => box(x, z, 1.6, 1.6, 0.4, 'white')),
  ] },
};
export const settle = (buildings) => settleHouses(buildings, [[-2696.6, -4723, 'tuveNewSchool']], LOOKS);
