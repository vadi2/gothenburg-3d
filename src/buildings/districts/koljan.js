// Kvarteret Koljan on Artillerigatan in Gamlestaden, across from SKF's old factory: landshövdingehus of 1916 and 1917 with new fronts since the 1980s, docs/reference/gamlestaden.md.
// The arched gables stand where the city's aerial photo of 2025 shows their roofs, and look as they do on two oblique air photos in the city's plan for Hornsgatan.
// Dormers, roof windows and fire walls are read by eye off the aerial photo, to about half a metre; the row over the southern wing's yard side is evenly spaced, as that slope lies in shade.
import { LANDSHOVDING } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#cc825e', RED = '#a65f50', BROWN = '#7d665c', SHEET = '#a2543f', WHITE = '#dedcd5', WALL = '#4a312b';
const ARCH = [[1, 0], [0.96, 0.55], [0.85, 1.1], [0.66, 1.65], [0.4, 2.05], [0, 2.2]]; // share of half the width, metres above the eaves
const arch = (at, bays = 2, more) => ({ at, bays, deep: 4.5, gable: ARCH, wall: WHITE, edge: WHITE, sheet: SHEET, lights: [[-0.5, 0.45, 0.7, 1.15], [0.5, 0.45, 0.7, 1.15]], ...more });
const house = (more) => ({ style: LANDSHOVDING, plain: 1, sober: 1, walls: [WHITE], foot: [3.07, '#95695b', 1], roof: 'gabled', tiles: 1, stack: 0, lights: 0, ...more });

export const LOOKS = {
  koljan: house({
    frontons: [
      arch([2690.7, 2434.2]), arch([2714.7, 2443.7]), arch([2737.7, 2452.2]), arch([2755.7, 2460.2]), // Artillerigatan
      arch([2675.4, 2455.2], 3), // Hornsgatan
      arch([2713.5, 2578.5]), arch([2722, 2556.3], 3), arch([2732.5, 2534.5]), arch([2746.5, 2495.5]), arch([2755.3, 2474]), // the street to the east
      arch([2695.2, 2584.7]), arch([2683.7, 2505.4]), arch([2712.3, 2553.7]), // to the north, and to the northern yard
      arch([2688.5, 2475.4], 2, { yard: 1 }),
    ],
  }),
  koljanRed: house(), koljanBrown: house(),
};

const box = (w, d, col, ...at) => ({ kind: 'box', w, d, col, at });
const pane = (w, d, ...at) => ({ kind: 'pane', w, d, at });
/** The middle of each house, its look, the colour of its tiles, and its rows for ../slope-works.js. */
const HOUSES = [
  [2714, -2512, 'koljan', ORANGE, [
    box(1.6, 2.4, SHEET, 2733.2, -2508.7, 2736.3, -2500.2, 2738.5, -2495.2, 2739.7, -2491.7, 2741.5, -2487, 2743, -2483.7, 2745, -2478.7, 2746, -2474.7, 2748.3, -2469.5), // to the yard
    box(1.6, 2.4, SHEET, 2682, -2464.7, 2684, -2458.8, 2685.4, -2455.5, 2688, -2450.2),
    box(1.6, 2.4, SHEET, 2698.5, -2447, 2704, -2449, 2709.6, -2451.1, 2715.1, -2453.1, 2720.6, -2455.2, 2726.2, -2457.2, 2731.7, -2459.3, 2737.2, -2461.3, 2742.8, -2463.4),
    box(1.4, 2, SHEET, 2707.5, -2571.2, 2708.7, -2567.9, 2711, -2562.2, 2712.2, -2559.2, 2718, -2545.7, 2719.3, -2542.2, 2721.5, -2536.7), // to the northern yard
    pane(0.9, 1.3, 2709.5, -2582.1, 2712.5, -2574.4, 2714.2, -2570.4, 2715.8, -2566.4, 2717.5, -2561.9, 2722.5, -2549.4),
    // The sheet over the fire walls, a strip on each slope.
    { ...pane(0.4, 5.2, 2708.7, -2571.4, 2714, -2573.4, 2711.8, -2562.8, 2717.3, -2564.8, 2718.8, -2546.1, 2724.2, -2548, 2725.4, -2528.8, 2731.3, -2531.1, 2733, -2513.1, 2738.2, -2515.2, 2736.2, -2504.6, 2741.4, -2506.5,
      2742, -2487.5, 2747.5, -2489.7, 2745.5, -2478.8, 2751, -2480.9, 2680.3, -2491.8, 2685.7, -2493.7, 2674.2, -2465.6, 2680, -2467.9, 2680.9, -2448.4, 2686.5, -2450.4), col: WALL },
  ]],
  [2675, -2571, 'koljanRed', RED, [
    box(1.6, 3, RED, 2658.5, -2569.9, 2668, -2573.4, 2671, -2574.9, 2678.5, -2577.7, 2687.5, -2581.4), box(2.9, 3, RED, 2661.2, -2570.9, 2674, -2575.9, 2683.2, -2579.4), pane(1.2, 1.3, 2665, -2572.1, 2680.7, -2578.4),
  ]],
  [2634, -2551, 'koljanBrown', BROWN, [
    box(1.5, 2.4, '#91867d', 2609.7, -2550.6, 2617, -2553.6, 2619.8, -2554.6, 2628.5, -2552.6, 2636, -2555.4, 2638.7, -2556.7, 2641.8, -2558, 2644.8, -2559.1, 2652, -2562.2),
    box(2.7, 2.4, '#91867d', 2606.7, -2549.2, 2613.5, -2552.1, 2625.3, -2551.3, 2632.5, -2554, 2648.3, -2560.5, 2654.8, -2563.3),
  ]],
];

/** Returns how many houses it found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES.map(([x, z, look, tiles]) => [x, z, look, 92, 0, tiles, 3]), LOOKS);
  for (const b of buildings) {
    const tops = b.look?.startsWith('koljan') && HOUSES.find((h) => h[2] === b.look)[4];
    if (tops) { b.tops = tops; b.panes = ''; } // no other roof windows than those in the photo
  }
  return n;
}
