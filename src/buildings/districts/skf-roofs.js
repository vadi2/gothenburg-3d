// What stands on the roofs of SKF's old factory on Artillerigatan, for `works` in ../roof-works.js, docs/reference/gamlestaden.md.
// Traced in the city's aerial photo of 2025 (CC0). Metres east and south. Heights are judged by the shadows: a guess to within a metre.

// The works at the corner of Hornsgatan: red huts for lifts and fans.
export const CORNER_ROOF = [
  { at: [2726.4, -2405.6, 2737, -2409.6, 2738.8, -2404.3, 2728.5, -2400.5], skin: 'orange', walls: 3.2 },
  { at: [2751.3, -2407.7, 2757.1, -2410.1, 2758.1, -2407, 2752.6, -2404.3], skin: 'orange', walls: 2.4 },
  { at: [2717.9, -2394.6, 2723.3, -2396.7, 2724.3, -2393.3, 2719, -2391], skin: 'orange', walls: 2.4 },
  { at: [2713.7, -2368.3, 2720.5, -2370.9, 2724, -2360.3, 2717.2, -2357.9], skin: 'orange', walls: 3.2 },
];

// The eastern part.
export const EAST_ROOF = [
  { at: [2846.9, -2451.7, 2849.9, -2453, 2851.5, -2449.2, 2848.5, -2447.8], skin: 'orange', walls: 2.4 },
  { at: [2850.5, -2457.2, 2852.2, -2457.8, 2855.4, -2449.6, 2853.8, -2446.6], skin: 'orange', walls: 2.8 },
  { at: [2861.3, -2453.8, 2867, -2456.3, 2868.1, -2453.6, 2862.3, -2451.5], skin: 'orange', walls: 2.2 },
  { at: [2816.9, -2440.7, 2821.5, -2442.4, 2822.7, -2439.7, 2818.1, -2438], skin: 'pale', walls: 2.4 },
];

// The tall works of 1937 to 1943.
export const TALL_ROOF = [
  { at: [2898.1, -2462, 2904.7, -2464.2, 2905.9, -2459.7, 2899.5, -2457.3], skin: 'orange', walls: 3 },
  { at: [2938.7, -2480.6, 2945.1, -2482.5, 2948.6, -2476.7, 2940.9, -2474], skin: 'sheet', walls: 3 },
];

// The machine hall of 1913: two halls under orange tiles with a glass ridge, then grey ones with north-lights.
export const HALL_ROOF = [
  { at: [2822.3, -2421, 2856.9, -2334, 2874.6, -2341.6, 2840.4, -2427], skin: 'orange', walls: 0.6, rise: 3.6, ridge: 0.6 },
  { at: [2833.8, -2417.3, 2864.1, -2341.8, 2867.7, -2343.1, 2837.7, -2418.7], skin: 'panel', walls: 3.8 },
  { at: [2834.4, -2417.5, 2864.7, -2342, 2867.1, -2342.9, 2837.1, -2418.5], skin: 'white', walls: 3.85, rise: 0.4 },
  { at: [2840.6, -2427, 2874.8, -2341.6, 2878.3, -2342.7, 2845.5, -2428.8], skin: 'orange', walls: 0.6, rise: 1.7, ridge: 1 },
  { at: [2862.2, -2428.6, 2868.1, -2430.7, 2875.3, -2411.7, 2869.4, -2409.5], skin: ['glass', 'white'], rise: 1.3, ridge: 0.6, rows: 4, fill: 0.4 },
  { at: [2872.9, -2399, 2879.4, -2401.3, 2901.8, -2345.1, 2895.4, -2342.8], skin: ['glass', 'white'], rise: 1.3, ridge: 0.6, rows: 5, fill: 0.2 },
  { at: [2873.4, -2433.1, 2906.8, -2348.8, 2910, -2350, 2876.7, -2434.2], skin: 'glass', rise: 1 },
];

// The works of 1929 to 1932: ten rows of north-lights, and the duct that runs over them.
export const SAW_ROOF = [
  { at: [2900.9, -2436.2, 2946, -2454.3, 2973.9, -2384.2, 2928.8, -2366.1], skin: ['glass', 'sheet'], rise: 2.8, ridge: 0.25, rows: 10 },
  { at: [2922.9, -2450.4, 2924.5, -2451, 2955, -2371.8, 2953.3, -2371.2], skin: 'pale', walls: 2.9 },
  { at: [2924.1, -2452.1, 2932.4, -2455.3, 2933.5, -2452.9, 2925, -2449.7], skin: 'orange', walls: 2.4 },
  { at: [2953.6, -2373.7, 2964.9, -2376.4, 2966.1, -2372.6, 2954.8, -2369.9], skin: 'orange', walls: 3 },
];
