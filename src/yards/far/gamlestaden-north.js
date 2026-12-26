// Gamlestaden north of the map's old edge and the works by the river (T74): docs/reference/gamlestaden-north.md. See ../far.js.
import { GAMLESTADEN, GAMLESTADEN_COURTS, GAMLESTADEN_PLAY } from '../gamlestaden-north-yards.js';
import { GAMLESTADEN_MORE_PLAY, GAMLESTADEN_SOFT, GAMLESTADEN_STADIUM } from '../gamlestaden-north-things.js';

export const GONE = [
  [2690, -2787, 6], [2751.5, -2819, 4], [2746.5, -2792.5, 4], [2738, -2776, 4], [2743, -2723, 4], [2315.5, -2830, 4], [2591, -3011, 4], [2692.5, -3015, 4], [2882, -2671, 3], [2958, -2625.5, 4], // schoolyard, car parks and playgrounds
  ...[[2026, -3367.5], [2027.5, -3357.5], [2064, -3335.5], [2017.5, -3253], [2012, -3243.5], [2050.5, -3222], [2072.5, -3217], [2053.5, -3202.5], [2204.5, -2876.5], [2183, -2857.5], [2147, -2758], [2146.5, -2753], [2142, -2718], [2167.5, -2681.5], [2070, -2670.5], [2160, -2652.5], [2172, -2608.5], [2158, -2584], [2226.5, -2678.5], [3001, -2615], [3023, -2616], [3158.5, -3270]].map(([x, z]) => [x, z, 2]), // by the river and west of Kviberg: containers, heaps, vans, playgrounds
];
export const SURVEYED = ['Gamlestaden, north of the outlines'];
export const YARDS = [...GAMLESTADEN, ...GAMLESTADEN_STADIUM], COURTS = [...GAMLESTADEN_COURTS, ...GAMLESTADEN_SOFT], PLAY = [...GAMLESTADEN_PLAY, ...GAMLESTADEN_MORE_PLAY];
export { GAMLESTADEN_GRAVEL as GRAVEL, GAMLESTADEN_ROWS as ROWS } from '../gamlestaden-north-yards.js';
export { GAMLESTADEN_THINGS as BLOCKS } from '../gamlestaden-north-things.js';
/** On the roof of the shops, over the parking house below (T74): read off the aerial photo of 2025. */
export const DECKS = [{ ring: [[2796.5, -2624.8], [2749.9, -2606.2], [2771.5, -2551.9], [2818.2, -2570.4]], floor: 4.85, high: 9.3, rows: [[2768.2, -2608.3, 2786.8, -2561.7, 20, 21.7, 60], [2780.9, -2610.5, 2785.6, -2598.7, 6, 21.7, 60], [2790.5, -2586, 2793.4, -2578.6, 4, 21.7, 50], [2795.5, -2588, 2797.4, -2583.2, 3, 21.7, 70], [2794.6, -2618.7, 2813, -2572.5, 20, 21.7, 45]] }];
