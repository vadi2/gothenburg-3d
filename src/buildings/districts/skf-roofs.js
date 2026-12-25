// What stands on the roofs of SKF's old factory on Artillerigatan, for `works` in ../roof-works.js, docs/reference/gamlestaden.md.
// Traced in the city's aerial photo of 2025 (CC0), where tall roofs lean south by up to 4.5 m; put right with the outlines of the map. Metres east and south. Heights are judged by the shadows: a guess to within a metre.

// The works at the corner of Hornsgatan: red huts for lifts and fans.
export const CORNER_ROOF = [
  { at: [2726.4, -2409.4, 2737, -2413.4, 2738.8, -2408.1, 2728.5, -2404.3], skin: 'orange', walls: 3.2 },
  { at: [2751.3, -2411.5, 2757.1, -2413.9, 2758.1, -2410.8, 2752.6, -2408.1], skin: 'orange', walls: 2.4 },
  { at: [2717.9, -2398.4, 2723.3, -2400.5, 2724.3, -2397.1, 2719, -2394.8], skin: 'orange', walls: 2.4 },
  { at: [2713.7, -2372.1, 2720.5, -2374.7, 2724, -2364.1, 2717.2, -2361.7], skin: 'orange', walls: 3.2 },
];

// The eastern part.
export const EAST_ROOF = [
  { at: [2846.4, -2455.9, 2849.4, -2457.2, 2851, -2453.4, 2848, -2452], skin: 'orange', walls: 2.4 },
  { at: [2850, -2461.4, 2851.7, -2462, 2854.9, -2453.8, 2853.2, -2453.2], skin: 'orange', walls: 2.8 },
  { at: [2860.8, -2458, 2866.5, -2460.5, 2867.6, -2457.8, 2861.8, -2455.7], skin: 'orange', walls: 2.2 },
  { at: [2816.4, -2444.9, 2821, -2446.6, 2822.2, -2443.9, 2817.6, -2442.2], skin: 'pale', walls: 2.4 },
];

// The tall works of 1937 to 1943.
export const TALL_ROOF = [
  { at: [2897.2, -2466.5, 2903.8, -2468.7, 2905, -2464.2, 2898.6, -2461.8], skin: 'orange', walls: 3 },
  { at: [2937.8, -2485.1, 2944.2, -2487, 2947.7, -2481.2, 2940, -2478.5], skin: 'sheet', walls: 3 },
];

// The machine hall of 1913: two halls under orange tiles with a glass ridge, then grey ones with north-lights.
export const HALL_ROOF = [
  { at: [2822.7, -2420.8, 2856.4, -2335.3, 2874.2, -2342.4, 2840.4, -2427], skin: 'orange', walls: 0.6, rise: 3.6, ridge: 0.6 },
  { at: [2833.8, -2417.3, 2864.1, -2341.8, 2867.7, -2343.1, 2837.7, -2418.7], skin: 'panel', walls: 3.8 },
  { at: [2834.4, -2417.5, 2864.7, -2342, 2867.1, -2342.9, 2837.1, -2418.5], skin: 'white', walls: 3.85, rise: 0.4 },
  { at: [2840.6, -2427, 2874.4, -2342.6, 2877.9, -2343.8, 2845.5, -2428.8], skin: 'orange', walls: 0.6, rise: 1.7, ridge: 1 },
  { at: [2862.2, -2428.6, 2868.1, -2430.7, 2875.3, -2411.7, 2869.4, -2409.5], skin: ['glass', 'white'], rise: 1.3, ridge: 0.6, rows: 4, fill: 0.4 },
  { at: [2872.9, -2399, 2879.4, -2401.3, 2901.8, -2345.1, 2895.4, -2342.8], skin: ['glass', 'white'], rise: 1.3, ridge: 0.6, rows: 5, fill: 0.2 },
  { at: [2873.4, -2433.1, 2906.8, -2348.8, 2910, -2350, 2876.7, -2434.2], skin: 'glass', rise: 1 },
];

// The works of 1929 to 1932: ten rows of north-lights, and the duct that runs over them.
export const SAW_ROOF = [
  { at: [2900.9, -2436.2, 2945.7, -2454, 2973, -2384.4, 2928.7, -2366.4], skin: ['glass', 'sheet'], rise: 2.8, ridge: 0.25, rows: 10 },
  { at: [2922.9, -2451.7, 2924.5, -2452.3, 2955, -2373.1, 2953.3, -2372.5], skin: 'pale', walls: 2.9 },
  { at: [2924.1, -2453.4, 2932.4, -2456.6, 2933.5, -2454.2, 2925, -2451], skin: 'orange', walls: 2.4 },
  { at: [2953.6, -2375, 2964.9, -2377.7, 2966.1, -2373.9, 2954.8, -2371.2], skin: 'orange', walls: 3 },
];
