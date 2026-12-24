// Three estates west and south of Kungsladugård, from the city museum's conservation programme (Kulturhistoriskt värdefull bebyggelse i
// Göteborg), whose maps also show which houses belong to them:
//   Sandarna (25:A), 1938 to 1949: about forty free-standing blocks of four floors, smooth pale render without ornament, red tiles.
//   Svaleboplatsen (24:D), 1948 to 1949: blocks of three floors in yellow render or yellow brick, red tiles, balconies in the colour of the wall.
//   Two foundations by Kungsladugårdsgatan (24:C), three floors of yellow brick under hipped roofs: Wilhelm Lundgrens minne of 1931 round
//   a half-open yard, and Julius Lindströms of 1940.
// Which of Svaleboplatsen's houses are brick is not said there: a third, by chance. The bay windows are not made yet.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  sandarna: { style: LAMELLA, walls: ['#e6e1d4', '#e9e6dd', '#e3dac2', '#dfdacb', '#e8dfc6'], roof: 'gabled', pitch: 0.5, tiles: 1 },
  svaleboRender: { style: LAMELLA, walls: ['#d9c48c', '#d5bf8a', '#dcc998'], roof: 'gabled', pitch: 0.5, tiles: 1, rail: '#cdb57c' },
  svaleboBrick: { style: LAMELLA, walls: ['#b89f70', '#b39a6c'], brick: 1, roof: 'gabled', pitch: 0.5, tiles: 1, rail: '#c2aa78' },
  // The map has its roof in the green of old copper.
  lundgren: { style: LAMELLA, walls: ['#b59c70'], brick: 1, roof: 'hipped', sheet: '#8ea699', plain: 1 },
  lindstrom: { style: LAMELLA, walls: ['#b8a077'], brick: 1, roof: 'hipped', tiles: 1, plain: 1 },
};

const THREE = 103, FOUR = 134; // dm, as the map has it where somebody has counted the floors
const RED_TILES = ['#bd8a74', '#b07f6c', '#a87767', '#b8917f']; // as on a sunlit photo: the roofs are drawn darker
// Middle of each house on the map (x east, z south, metres).
const SANDARNA = [
  [-3590, 2453], [-3553, 2425], [-3603, 2497], [-3535, 2479], [-3498, 2510], [-3570, 2533], [-3615, 2549], [-3522, 2566], [-3449, 2578], [-3385, 2563], [-3354, 2552], [-3323, 2546],
  [-3423, 2538], [-3293, 2541], [-3263, 2535], [-3200, 2529], [-3230, 2534], [-3120, 2620], [-3160, 2603], [-3308, 2601], [-3272, 2597], [-3232, 2608], [-3197, 2605], [-3354, 2643],
  [-3391, 2660], [-3459, 2616], [-3347, 2596], [-3524, 2606], [-3593, 2622], [-3559, 2639], [-3493, 2640], [-3525, 2665], [-3473, 2697], [-3493, 2702], [-3533, 2705], [-3617, 2743],
  [-3576, 2723], [-3435, 2676],
];
const SVALEBO = [
  [-2500, 3157], [-2465, 3162], [-2371, 3169], [-2416, 3148], [-2431, 3184], [-2495, 3237], [-2458, 3243], [-2357, 3238], [-2393, 3234], [-2335, 3329], [-2373, 3325], [-2407, 3321],
  [-2493, 3330], [-2469, 3435], [-2437, 3419], [-2363, 3408], [-2400, 3414], [-2325, 3402], [-2288, 3396], [-2232, 3392], [-2173, 3406], [-2118, 3379], [-2192, 3348], [-2150, 3355],
  [-2233, 3342],
];
const LUNDGREN = [[-2248, 2987], [-2217, 3048], [-2218, 3011]], LINDSTROM = [[-2181, 3100]];

export function settle(buildings, chance) {
  const all = (list, look, h) => list.map(([x, z]) => [x, z, look, h, 1]);
  const found = settleHouses(buildings, [
    ...all(SANDARNA, 'sandarna', FOUR), ...all(SVALEBO, 'svaleboRender', THREE), ...all(LUNDGREN, 'lundgren', THREE), ...all(LINDSTROM, 'lindstrom', THREE),
  ], LOOKS);
  for (const b of buildings) {
    if (b.look === 'svaleboRender' && (chance(b) * 389) % 1 < 0.33) b.look = 'svaleboBrick';
    if (b.look === 'sandarna' || b.look === 'lindstrom' || b.look?.startsWith('svalebo')) b.rc = RED_TILES[Math.floor(((chance(b) * 577) % 1) * RED_TILES.length)];
  }
  return found;
}
