// The yard of the new block under orange tiles by Bruksgatan (T39), see buildings/districts/linnefabriken.js, after the city's aerial photo of 2025 (CC0), to about half a metre. More than half of it lay in shadow: whether a dark place there
// is lawn or a bed of plants, is a guess. The ground goes to features/pitches.js by way of sandarna-yards.js, the plants to features/seen-courts.js, the glass house to features/sandarna-yards.js. Metres, x east and z south.
import { bedRows } from './bed-rows.js';

const BEDS = [
  [[-3307.4, 2299.2], [-3302.9, 2293.2], [-3308, 2292.9]],
  [[-3310.3, 2296.4], [-3311.4, 2296.5], [-3312.5, 2296.3], [-3313.5, 2295.7], [-3314.3, 2295], [-3314.9, 2294.1], [-3315.2, 2293], [-3315.3, 2291.9], [-3317.2, 2291.7], [-3317.2, 2293.3], [-3316.7, 2294.9], [-3315.8, 2296.3], [-3314.6, 2297.4], [-3313.2, 2298.1], [-3311.6, 2298.5], [-3310, 2298.4]],
];
/** Small clumps by the walk, x, z, how wide. */
const CLUMPS = [[-3316, 2276.8, 1.3], [-3310.7, 2273.8, 1.5], [-3319.1, 2280, 1.2]];
/** What the ground is made of: kind, outline, nothing, decimetres above the ground. */
export const LINNE_GROUND = [
  ['palestone', [[-3331.9, 2291.8], [-3310.5, 2311], [-3291.3, 2289.5], [-3312.6, 2270.3]], undefined, 1.6],
  ['grass', [[-3317.4, 2282.4], [-3315.3, 2284.4], [-3311.7, 2280.6], [-3313.8, 2278.6]], undefined, 1.9],
  ['playsand', [[-3315.3, 2285.3], [-3318.5, 2283.3], [-3320.1, 2285.3], [-3317.7, 2288.5]], undefined, 1.9],
  ['grass', [[-3309.1, 2286.8], [-3303.6, 2286.8], [-3303, 2285.4], [-3309.1, 2280.4]], undefined, 1.9],
  ['grass', [[-3318.6, 2300.4], [-3317.1, 2299.8], [-3317.7, 2296.2], [-3317.9, 2291.7], [-3320, 2290.1], [-3326.5, 2293.8]], undefined, 1.9],
  ...BEDS.map((ring) => ['mud', ring, undefined, 1.9]),
];
/** What seen-courts.js plants. */
export const LINNE_SHRUBS = [...bedRows(BEDS).map(([x, z, dx, dz, len], i) => ({ x, z, rot: Math.atan2(dx, dz), len, wide: 1, h: 0.45 + 0.35 * ((i * 0.618) % 1), kind: 'shrubs', luck: (i * 0.382) % 1 })), ...CLUMPS.map(([x, z, wide], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h: wide * 0.8, luck: (i * 0.382) % 1 }))];
/** The glass house: its middle, its width and its length to the south. */
export const GLASS_HOUSE = [-3307.1, 2289.5, 3.6, 5.2];
