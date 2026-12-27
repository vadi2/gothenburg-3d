// The yard for stone between the long stores and the path by the brook, x -990 to -892, z -3192 to -3078, and the asphalt north of it (T65); the works round it: ../railway-works.js. The boats there are in ../boat-yards.json.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre. Each row of stones is seen, not each stone in it; heights are guesses.
const TONES = ['#a5a6a3', '#8f908d', '#b7b5ae', '#9b8f84'];

export const YARDS = [
  [[[-944.5, -3192], [-937, -3192], [-933.5, -3180], [-930, -3175], [-926.5, -3163], [-924, -3154], [-926, -3146.5], [-939, -3119.5], [-953, -3119], [-953, -3108], [-989.5, -3108], [-989, -3117], [-956.6, -3171]]],
  [[[-908, -3105], [-895.8, -3095], [-892.5, -3081], [-901, -3078], [-906.5, -3088.2], [-912, -3092]]], // under the boats
];
export const COURTS = [['#8b8479', [[-953, -3119], [-939, -3119.5], [-926, -3146.5], [-922, -3149], [-914.5, -3131], [-911.5, -3120], [-908, -3105], [-912, -3092.5], [-921.5, -3097.8], [-930.5, -3100.2], [-945.5, -3109], [-953, -3113]]]];

/** `n` stacks in a row from one place to another. */
const row = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI;
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 1.5, 1.1, 0.7 + 0.25 * ((i * 7) % 4), turn + 3 * ((i % 3) - 1), TONES[(i * 5 + n) % 4]];
});
export const STONES = [
  ...row(-935.8, -3121.8, -927.2, -3137.6, 9), ...row(-933.4, -3119.6, -928.8, -3128.6, 5), ...row(-931.2, -3118.2, -925.4, -3125.4, 5), // along the asphalt
  ...row(-925.6, -3135, -924.8, -3137, 2), ...row(-920.6, -3130.2, -916.6, -3130.4, 3),
  ...row(-916.2, -3112.8, -913.4, -3120.4, 4), ...row(-914.2, -3112.4, -911.8, -3119.2, 4), // by the path
  ...row(-930.4, -3109.4, -926.2, -3110.2, 3), ...row(-927.8, -3106.6, -925.2, -3103.2, 2), // behind the store
];
export const HEAPS = [[-923.6, -3141.6, 2.4, 1.9, 1.1, 62, '#a19c93'], [-919.4, -3134.6, 2.6, 1.8, 1, 20, '#b0aba1'], [-914.6, -3125, 2, 2, 1.3, 0, '#a89a8d']];
export const GOODS = [
  ['skip', -951.2, -3116.9, -22, '#5f93b0', 3.2, 2], ['skip', -947.8, -3115.6, -22, '#5f93b0', 3.2, 2], ['skip', -942.6, -3116, -30, '#c98a3a', 5, 1.8], ['skip', -921.4, -3124.8, 70, '#b98648', 3.6, 1.9],
  ['pallets', -938.8, -3113.6, 20, '#c7b83e'], ['pallets', -937.4, -3112.8, 40, '#c7b83e'],
];
export const LORRIES = [[-967.2, -3135.6, -959.8, -3150.4, '#2f6a55', '#e2e3e1']];
/** One car each: where it stands, and a point ahead of it. */
export const KERBS = [
  [-946.6, -3181.4], [-946.6, -3177.2], [-951.4, -3173.6], [-958.4, -3161.8], [-953.4, -3158.4], [-932.8, -3175.4], [-932, -3169.8], [-929.8, -3164.2], [-982.4, -3121.2], [-977.2, -3120], [-984.8, -3118.2], [-981.6, -3113.8],
].map(([x, z]) => [x, z, x + 4, z + 2.4, 1, 100]);
export const FELLED = [[-920.5, -3103.5]]; // where the photo has a white store
