// Dormers, cross gables and wide roof boxes in Majorna, Masthugget and Kungsladugård, one by one off the city's survey of the roofs, where the eaves jump up over each of them, and its
// aerial photo of 2025 (both CC0): place and width are measured, how far they reach up the slope and their colours are read off the photo. What their fronts look like is a guess.
import { LAMELLA } from '../styles.js';
import { houseAt } from './settle.js';

const TIN = '#7f8d96', GREY = '#a3b1b8', RED = '#b5533f', GREEN = '#93b3a6', WHITE = '#d9d6cd';
const small = (...at) => ({ perched: at.map(([x, z]) => [x, z, 1, TIN]) });
const box = (w, d, col, ...at) => ({ kind: 'box', w, d, col, at });
const stack = (w, d, up, col, ...at) => ({ kind: 'stack', w, d, up, col, at });

/** Sjömansgatan: green sheet with half-hipped ends, a broad gable with a hipped tip to the street, a small one to the park, two chimneys on the ridge.
 * The hips begin 3.3 m above the eaves in the survey, which gives the pitch. U is the street. The outline of the first one had a bent front and a rounded end: buildings.json has the straight ones of the survey. */
const sjomans = (...at) => ({ look: 'gablesGreen', rs: 'half_hipped', gables: 'U@0:12.2h/0.95 D@0:4.4', tops: [stack(1.1, 1.9, 1.4, GREEN, ...at)] });

// The middle of a house (x east, z south, metres) and what is set on it.
const HOUSES = [
  // The block at Sannaplan: to the yard twelve; to the streets five, off the photo alone.
  [-2966.6, 2602.7, small([-2958.8, 2599.6], [-2963.6, 2599.3])], [-2946.4, 2601.5, small([-2941.1, 2595.6], [-2949.9, 2597.6])], [-2925.3, 2594.1, small([-2931.9, 2593.6])],
  [-2977.6, 2586.8, small([-2968.3, 2591.3], [-2968.9, 2585.2])], [-2945.4, 2550.2, small([-2944.1, 2557.3])],
  [-2930.8, 2559.8, small([-2937.7, 2559.3], [-2934, 2566.3], [-2926.6, 2559.4])], [-2925.9, 2572.6, small([-2930.2, 2575.1], [-2920.6, 2572])], [-2922.6, 2580.8, small([-2926.8, 2583.1])],
  [-2962.8, 2567.3, small([-2958.6, 2557.6], [-2964.9, 2564.7], [-2971.2, 2571.8])],
  // Bäckegatan: three wide ones under pale sheet towards the lower side, five rendered chimneys along the ridge
  [-1547.4, 1451, { tops: [box(4.1, 4.4, GREY, -1555.2, 1458.4, -1549.1, 1449.2, -1542.8, 1439.8), stack(0.8, 1.2, 1.1, WHITE, -1550.4, 1458.6, -1547.4, 1454, -1544.4, 1449.5, -1541.4, 1444.6, -1538.2, 1439.6)] }],
  // Two under red sheet towards the park, and its chimneys
  [-1495.5, 1390.5, { tops: [box(4, 4.2, RED, -1498.6, 1385.2, -1498.8, 1396.7), stack(1.3, 2.2, 1, WHITE, -1494.6, 1385.4, -1495, 1392, -1494.8, 1397)] }],
  [-1405.1, 1336.9, sjomans(-1407.6, 1331.2, -1404, 1340)], [-1389.6, 1359.6, sjomans(-1391.7, 1353, -1387.9, 1362.4)],
  // Behind Första Långgatan stands no house but a deck over the yard, with a low wall round it and the slats of a stair house
  [-1124.4, 858.9, { look: 'gablesDeck', h: 60, e: 60, rs: 'flat', ro: 'flat', works: [{ at: [-1125.4, 861.5, -1121.3, 860.7, -1120.3, 866, -1124.4, 866.8], skin: 'timber', walls: 2.8 }] }],
];

export const LOOKS = {
  gablesGreen: { style: LAMELLA, plain: 1, walls: ['#e3e1da'], roof: 'half_hipped', pitch: 0.85, steep: 1, highest: 6.2, sheet: '#a4c6b8', cap: '#a4c6b8' },
  gablesDeck: { style: LAMELLA, plain: 1, dress: { fronts: [{ parts: [{ from: 0, upto: 1, bare: 1 }] }] }, walls: ['#bdb4a4'], roof: 'flat', noPlant: 1, cap: '#d5cdbf', deck: ['#867b70'] },
};

export function settle(buildings) {
  for (const b of buildings) if (!b.mh) Object.assign(b, houseAt(HOUSES, b.r[0])?.[2]);
}
