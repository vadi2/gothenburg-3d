// Kungsladugårdsgatan in Kungsladugård (T39): its row houses of 1922 to 1925 home by home, cut in pipeline/blocks/kungsladugardsgatan.py, and what stands at the street's southern end.
// From the city museum's report of 2020 (docs/reference/kungsladugard-south.md) and the city's aerial photo of 2025 (CC0), which has the colour of every home's tiles. The walls have the colours of the report's
// photos: light blue, grey-beige, blue, white, yellow, turquoise, pinkish white and black, most in lying slabs, some in upright boards. Which home has which is not known.
import { LAMELLA, WOOD } from '../styles.js';
import { chimneys, keepDecks, settleHouses } from './settle.js';

const home = (style, wall) => ({ style, plain: 1, walls: [wall], roof: 'gabled', pitch: 0.72, stack: 0, lights: 0, chimneys: chimneys(0.12, 0.5).map((c) => ({ ...c, col: '#9c4a3c' })) });
const WALLS = [[LAMELLA, '#8db0cb'], [LAMELLA, '#b9aa98'], [WOOD, '#dcd8ce'], [LAMELLA, '#5f86ac'], [LAMELLA, '#d9bd6c'], [WOOD, '#a9b9c1'], [LAMELLA, '#6fa7a2'], [LAMELLA, '#d8c4bc'], [WOOD, '#3d3e40'], [LAMELLA, '#d6d4cb']];
const YELLOW = '#c99c3f', PALE = '#cfcfc9', SLATE = '#474c55';
const hsb = (wall, more) => ({ style: LAMELLA, plain: 1, walls: [wall], roof: 'gabled', pitch: 0.4, balcony: { cols: ['#6a4c3a'], every: 3, min: 20 }, ...more });

export const LOOKS = {
  ...Object.fromEntries(WALLS.map(([style, wall], i) => [`jahnkeHome${i}`, home(style, wall)])),
  // Skytteskogen, HSB 1942: sheet in deep yellow or grey-white. Only of the western house on its hill is it known which
  skytteYellow: hsb(YELLOW), skyttePale: hsb(PALE),
  skytteWest: hsb(YELLOW, { solar: { to: [-0.85, -0.5] } }), skytteSun: hsb(PALE, { solar: { to: [0.6, -0.8] } }),
  // after a plan of 2008: four floors of pale yellow plaster on a foot of grey stone, solar cells on a roof that is nearly flat
  streetEnd: { style: LAMELLA, plain: 1, fresh: 1, sober: 1, stack: 0, walls: ['#dccf9f'], foot: [1.1, '#8b8b86'], roof: 'flat', cap: '#c9cdce', deck: ['#aab3ba'], balcony: { cols: ['#e4e4df'], every: 2, to: [0.47, -0.88] },
    works: [[-2151.8, 3115.8, -2144.6, 3119.6], [-2141.5, 3112, -2128.2, 3104.8], [-2125.8, 3103.4, -2112.6, 3096.2]].map(([x0, z0, x1, z1]) => ({ at: [x0 + 2, z0 - 3.8, x1 + 2, z1 - 3.8, x1, z1, x0, z0], skin: 'panel', walls: 0.3 })) },
  shopHouse: { style: WOOD, seed: 6, stack: 0, walls: ['#d3b263'], foot: [3.2, '#cfcabb'], roof: 'flat', cap: '#4d535c', deck: ['#5b636d'], balcony: { cols: ['#e2e0d8'], every: 3, to: [-0.59, -0.81], both: 1 },
    works: [[-2105.5, 3049.4, -2090.5, 3060.4], [-2097.5, 3046.2, -2084, 3056], [-2086, 3063.5, -2071.5, 3074.2]].map(([x0, z0, x1, z1]) => ({ at: [x0, z0, x1, z1, x1 - 1.4, z1 + 1.9, x0 - 1.4, z0 + 1.9], skin: 'panel', walls: 0.25 })) },
};

/** The middle of each home and the colour of its tiles in the sun. */
const HOMES = [
  [-2388.8, 2658.1, '#a48d75'], [-2385.3, 2664.6, '#8d847d'], [-2381.9, 2671.1, '#a78c73'], [-2378.4, 2677.6, '#aa8e76'], [-2373.9, 2692.9, '#a98b73'], [-2370.4, 2699.4, '#a88c6f'],
  [-2366.9, 2705.9, '#8d877c'], [-2363.4, 2712.3, '#a28a71'], [-2360.0, 2718.8, '#b6896d'], [-2356.6, 2725.3, '#ba8f76'], [-2335.7, 2757.7, '#af8d6e'], [-2339.3, 2751.1, '#b08e6d'],
  [-2342.8, 2744.5, '#c59475'], [-2346.4, 2737.9, '#b78a6e'], [-2325.4, 2777.2, '#c99b7b'], [-2321.9, 2783.7, '#d19a72'], [-2318.5, 2790.2, '#9b887f'], [-2315.0, 2796.7, '#aa8f7a'],
  [-2311.5, 2803.2, '#9b7a6f'], [-2308.1, 2809.7, '#9e7e72'], [-2304.6, 2816.2, '#bf8f6d'], [-2276.4, 2868.9, '#c09475'], [-2279.9, 2862.4, '#c0926d'], [-2283.4, 2855.9, '#ac8b70'],
  [-2286.9, 2849.5, '#977f6e'], [-2290.4, 2843.1, '#c5936f'], [-2293.9, 2836.6, '#bd675c'], [-2297.4, 2830.1, '#a68c75'], [-2255.1, 2908.3, '#c98f6d'], [-2258.6, 2901.6, '#c4906f'],
  [-2262.1, 2894.9, '#ce9571'], [-2265.7, 2888.2, '#b38d70'], [-2269.2, 2881.4, '#c09175'], [-2238.4, 2946.5, '#a2826b'], [-2241.4, 2939.6, '#a78366'], [-2244.3, 2932.7, '#ac896a'],
  [-2247.3, 2925.8, '#ad8868'], [-2257.9, 2793.9, '#dea379'], [-2261.5, 2787.1, '#b7896a'], [-2265.1, 2780.3, '#b58d6b'], [-2268.8, 2773.6, '#d99c5d'], [-2272.4, 2766.8, '#d9a384'],
  [-2276.0, 2760.0, '#c99770'], [-2279.6, 2753.2, '#d09669'], [-2230.9, 2844.8, '#ca9366'], [-2234.5, 2838.2, '#cb9268'], [-2238.1, 2831.4, '#c7966d'], [-2241.8, 2824.7, '#d99c69'],
  [-2245.3, 2817.9, '#dba682'], [-2249.0, 2811.2, '#ce9973'], [-2208.9, 2886.1, '#c19370'], [-2212.4, 2879.4, '#9e8677'], [-2216.0, 2872.6, '#c1936c'], [-2219.5, 2865.9, '#c3946b'],
  [-2223.1, 2859.1, '#c19374'],
];
const SKYTTESKOGEN = [
  [-2095, 2924, 'skyttePale'], [-2076, 2960, 'skytteYellow'], [-2115, 2958, 'skytteWest'], [-2037, 2968, 'skyttePale'], [-1999, 2958, 'skytteYellow'], [-1962, 2939, 'skytteSun'],
  [-1932, 2912, 'skytteYellow'], [-1941, 2884, 'skyttePale'], [-1963, 2857, 'skyttePale'], [-2082, 2890, 'skyttePale'], [-2054, 2868, 'skytteYellow'], [-2027, 2847, 'skyttePale'],
];

export function settle(buildings) {
  const own = (k) => `jahnkeHome${(k * 7 + (k >> 3)) % WALLS.length}`; // no two neighbours alike
  settleHouses(buildings, [
    ...HOMES.map(([x, z, tiles], k) => [x, z, own(k), undefined, undefined, tiles]), ...SKYTTESKOGEN.map((h) => [...h, 72, 1, SLATE]),
    [-2124.6, 3107.3, 'streetEnd', 120, 1, undefined, 4], [-2086.4, 3060.2, 'shopHouse', 72, 1, undefined, 2],
  ], LOOKS);
  keepDecks(buildings, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('jahnkeHome')) b.rx = 1; // the ridge runs along the street, though the homes are deeper than they are wide
}
