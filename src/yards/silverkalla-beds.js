// The neighbours' vegetable garden at Silverkällegatan in Majorna (T46), after the city's aerial photo of 2025 (CC0): thirty-seven beds in frames of planks, in two groups on trodden earth. Where each lies
// is seen, to a third of a metre; what grows in it is a guess. features/silverkalla-beds.js makes the frames. Metres, x east and z south.

export const LONG = 3.1, WIDE = 1.4; // m, a frame
const ALONG = 0.835, ACROSS = -0.735; // the way a bed lies: with the house, or away from it
const EARTH = [
  [[-2987.2, 2369.3], [-2983.7, 2363.5], [-2980.6, 2363.9], [-2975.3, 2366.6], [-2969.6, 2373.6], [-2970.1, 2375.3], [-2979.7, 2382.6], [-2984.3, 2378.7], [-2988.6, 2375.6], [-2992.5, 2372.8]],
  [[-2994.4, 2374.4], [-2990.8, 2376.8], [-2986.8, 2380.2], [-2983.7, 2383.3], [-2982.5, 2384.9], [-2980.0, 2386.1], [-2985.5, 2392.3], [-2988.0, 2395.4], [-2990.8, 2394.5], [-2993.6, 2389.2], [-2996.4, 2385.8], [-2997.9, 2381.2], [-2997.0, 2376.5]],
];

/** For BESIDE in features/pitches.js. */
export const SILVERKALLA_GROUND = EARTH.map((ring) => ['playsand', ring]);
/** Nothing is planted there by chance. */
export const SILVERKALLA_KEPT = EARTH;
/** [crop, x, z, turn, luck], as in the lists of gardens.js. */
export const SILVERKALLA_BEDS = [
  ['potatoes', -2985.1, 2369, 0], ['greens', -2979.9, 2370.1, 0], ['greens', -2981.2, 2371.6, 0], ['blooms', -2983, 2373.2, 0], ['beans', -2984.5, 2374.7, 0], ['greens', -2986.2, 2376.5, 0],
  ['potatoes', -2989.5, 2371.3, 1], ['potatoes', -2988.3, 2373.2, 1], ['greens', -2976, 2372.4, 0], ['greens', -2977.1, 2373.9, 0], ['blooms', -2978.3, 2375.4, 0], ['beans', -2979.5, 2376.8, 0],
  ['greens', -2980.8, 2378.1, 0], ['potatoes', -2982.1, 2379.6, 0], ['potatoes', -2973, 2375.1, 1], ['greens', -2971.6, 2376.3, 1], ['greens', -2975.3, 2377.9, 1], ['blooms', -2978.7, 2380.9, 1],
  ['beans', -2982.5, 2365.5, 0], ['greens', -2977.2, 2367.9, 1], ['potatoes', -2995.1, 2376.2, 1], ['potatoes', -2993.6, 2377.7, 1], ['greens', -2990.3, 2378.7, 0], ['greens', -2989.8, 2381.2, 0],
  ['blooms', -2996.2, 2380.5, 1], ['beans', -2995.1, 2381.5, 1], ['greens', -2991.6, 2382.2, 0], ['potatoes', -2985.5, 2382.9, 0], ['potatoes', -2986.9, 2384.3, 0], ['greens', -2992.7, 2384.9, 0],
  ['greens', -2994.6, 2385.7, 0], ['blooms', -2988.6, 2386, 0], ['beans', -2989.7, 2387.4, 0], ['greens', -2991.7, 2389.2, 0], ['potatoes', -2986.6, 2389.2, 1], ['potatoes', -2984.9, 2390.6, 1],
  ['greens', -2988.6, 2393.4, 1],
].map(([crop, x, z, along], i) => [crop, x, z, along ? ALONG : ACROSS, (i * 0.382) % 1]);
/** The same, with what stands beside them. */
export const SILVERKALLA_THINGS = [...SILVERKALLA_BEDS, ['shed', -2999.4, 2374, ACROSS, 0.4], ['compost', -2985.9, 2379.8, ACROSS, 0.3]];
