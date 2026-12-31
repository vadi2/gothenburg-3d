// Sannegården's slope between Säterigatan's bend and the quays: slabs of the 1940s in white, cream and yellow plaster under tiles, two of them in brick.
// Sources, and what is seen and what only assumed: docs/reference/sannegarden-slabs.md.
import { LAMELLA } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const WHITE = '#d9d8d1', CREAM = '#d8cfb6', YELLOW = '#d3bf8d', BLUE = '#c3ccd0', BRICK = '#6d4e45', STONE = '#8f8c85';
const ORANGE = '#b67d63', RED = '#8a5e50', BROWN = '#7b6052', FRESH = '#e09a6c';
const SHEET = { red: '#9c4a3e', grey: '#83827f', zinc: '#a3a8aa', beige: '#b8a48c' };
// Two floors on a low cellar, no balconies; box dormers a fifth in from each end where the attic is lived in.
const slab = (wall, felt, box, wide = 2, at = [0.2, 0.8]) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.58, felt, tiles: 2, plain: 1, trim: 1, hall: 2, foot: [0.9, STONE, 0], seed: 6,
  ...(wall === BRICK ? { brick: 1 } : {}), boxes: { col: SHEET[box ?? 'grey'], sill: 0.9, at: box ? at : [], wide } }); // no box: no roof windows either

const HOUSES = [
  // Along the northern street.
  [-3008, -659, slab(WHITE, RED)], [-2948, -651, slab(CREAM, RED, 'grey')], [-2905, -644, slab(WHITE, RED, 'grey')], [-2885, -675, slab(CREAM, BROWN, 'grey')],
  [-2863, -638, slab(CREAM, BROWN, 'grey')], [-2818, -653, slab(CREAM, BROWN, 'grey', 3)],
  [-2931, -679, slab(CREAM, RED, 'beige', 3, [0.27, 0.67])], [-2843, -690, slab(WHITE, ORANGE)],
  // The rows that climb the slope.
  [-2992, -616, slab(WHITE, ORANGE)], [-2953, -610, slab(CREAM, ORANGE, 'red')], [-2914, -604, slab(CREAM, ORANGE, 'red')], [-2876, -598, slab(CREAM, ORANGE, 'grey')],
  [-2838, -592, slab(CREAM, RED, 'red', 3)], [-2961, -552, slab(WHITE, RED, 'red', 3, [0.1, 0.3, 0.5, 0.7, 0.9])], [-2915, -529, slab(YELLOW, RED)],
  [-2937, -501, { ...slab(WHITE, FRESH), stack: 0 }, 0, 0, FRESH], [-2881, -533, slab(YELLOW, ORANGE, 'grey', 2, [0.12, 0.88])],
  [-2847, -537, { ...slab(WHITE, ORANGE), balcony: { cols: ['#d6d6d0'], every: 4, from: 0, to: [-1, 0] } }],
  // Lower down, along the slope.
  [-2892, -419, slab(YELLOW, BROWN, 'grey')], [-2833, -412, slab(CREAM, BROWN)], [-2792, -439, slab(YELLOW, BROWN, 'zinc')], [-2851, -448, slab(CREAM, BROWN)],
  [-2808, -475, slab(WHITE, BROWN)], [-2775, -404, slab(YELLOW, BROWN, 'grey')], [-2758, -368, slab(CREAM, BROWN, 'red')], [-2811, -367, slab(YELLOW, BROWN, 'red')],
  [-2875, -384, slab(BLUE, BROWN, 'zinc')], [-2848, -331, slab(YELLOW, BROWN)], [-2740, -333, slab(BRICK, BROWN)], [-2795, -331, slab(BRICK, BROWN)],
  // The care home round a garden: one white floor with bays.
  [-2804, -524, { style: LAMELLA, walls: [WHITE], roof: 'hipped', felt: ORANGE, tiles: 2, plain: 1, trim: 1, hall: 1, seed: 6 }],
];

const { LOOKS, named } = nameLooks('sannSlab', HOUSES);
export { LOOKS };

// The slab at Åbogårdsgatan was roofed anew by 2025: dormers under red sheet from near the ridge to the eaves, five to the street and three behind, roof windows between them.
// Read off the city's aerial photo of that year (CC0). docs/reference/kyrkbyn-from-above.md.
const TOPS = [[-2937, -501, [
  { kind: 'box', w: 2.7, d: 4.4, col: '#b5624c', at: [-2946.8, -516, -2943.3, -508.1, -2939.6, -499.8, -2935.9, -491.6, -2931.7, -483.9, -2939.8, -513.1, -2935.6, -505.2, -2931.9, -496.8] },
  { kind: 'pane', w: 0.9, d: 1.1, at: [-2941.2, -505.5, -2937.5, -497.3, -2933.4, -488.9, -2938.2, -509.8, -2934.4, -501.6, -2930.5, -493.4, -2928.1, -487.7] },
  { kind: 'stack', w: 0.8, d: 0.8, up: 0.9, col: '#a9503f', at: [-2939.1, -505.7, -2930.8, -489.9] },
]]];

export function settle(buildings) {
  const n = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.tops = houseAt(TOPS, b.r[0])?.[2];
  return n;
}
