// Kungsladugård north of Ståthållaregatan, 1917 to 1936: about thirty blocks of landshövdingehus round wide yards. A ground floor of brick,
// two floors of boards above it, no balconies, and red tiles on every roof. From the city museum's conservation programme (district 24:A),
// which also gives the outline of the area. It says how the houses are built, not which house is which colour: those are spread by chance over
// the colours in docs/reference/walls-and-windows.md, and brick is taken for every ground floor though some are plastered or boarded.
import { LANDSHOVDING, LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  kungsladugard: { style: LANDSHOVDING, walls: ['#e4d8b8', '#dac591', '#d6d5cc', '#c8ccbe', '#e0d6bf', '#cdb99c', '#d8c08a', '#8e9393', '#8c5a50', '#7a8468'], roof: 'gabled', tiles: 1 },
  // Broströmska stiftelsen, 1924, homes for seamen: one block of red brick, three floors under a slate roof.
  brostrom: { style: LAMELLA, walls: ['#7d4a3c'], brick: 1, roof: 'gabled', tiles: 1, plain: 1 },
};

const THREE_FLOORS = 103; // dm, as the map has it where somebody has counted the floors
const RED_TILES = ['#bd8a74', '#b07f6c', '#a87767', '#b8917f']; // as on a sunlit photo: the roofs are drawn darker
const SLATE = '#6b7a7f';
// Middle of each block on the map (x east, z south, metres).
const BLOCKS = [
  [-3098, 1840], [-3139, 1863], [-3035, 1858], [-3060, 1887], [-3122, 1887], [-3087, 1916], [-3031, 1920], [-2996, 1927], [-2978, 1946], [-2971, 1980],
  [-2950, 1999], [-2931, 2019], [-3192, 1944], [-3145, 1998], [-3041, 2030], [-3074, 2089], [-2867, 2061], [-2964, 2191], [-2803, 2155], [-2779, 2244],
  [-2851, 2292], [-3034, 2269], [-2912, 2362], [-2942, 2418], [-2991, 2451], [-3071, 2362], [-3044, 2385], [-3163, 2258], [-3122, 2212], [-3107, 2165],
  [-3163, 2113], [-3221, 2063], [-3024, 2515], [-3001, 2534], [-3083, 2582], [-3060, 2601], [-2950, 2575], [-2876, 2525], [-2779, 2536], [-2817, 2462],
  [-2658, 2318], [-2629, 2387], [-2749, 2374], [-2725, 2315], [-2528, 2439], [-2387, 2304], [-2561, 2301], [-2426, 2342], [-2470, 2393], [-2335, 2437],
  [-2396, 2484], [-2306, 2531], [-2360, 2576], [-2338, 2537],
];

export function settle(buildings, chance) {
  const found = settleHouses(buildings, [...BLOCKS.map(([x, z]) => [x, z, 'kungsladugard', THREE_FLOORS, 1]), [-2450, 2568, 'brostrom', THREE_FLOORS, 1]], LOOKS);
  // The map's roof colours come from aerial photos and are greyer than the tiles are.
  for (const b of buildings) if (b.look === 'kungsladugard') b.rc = RED_TILES[Math.floor(((chance(b) * 577) % 1) * RED_TILES.length)]; else if (b.look === 'brostrom') b.rc = SLATE;
  return found;
}
