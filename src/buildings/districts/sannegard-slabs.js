// Sannegården's slope between Säterigatan's bend and the quays: slabs of the 1940s in white, cream and yellow plaster under tiles, two of them in brick.
// Sources, and what is seen and what only assumed: docs/reference/sannegarden-slabs.md.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const WHITE = '#d9d8d1', CREAM = '#d8cfb6', YELLOW = '#d3bf8d', BLUE = '#c3ccd0', BRICK = '#6d4e45', STONE = '#8f8c85';
const ORANGE = '#b67d63', RED = '#8a5e50', BROWN = '#7b6052';
const SHEET = { red: '#9c4a3e', grey: '#83827f', zinc: '#a3a8aa', beige: '#b8a48c' };
// Two floors on a low cellar, no balconies; box dormers a fifth in from each end where the attic is lived in.
const slab = (wall, felt, box, wide = 2, at = [0.2, 0.8]) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.58, felt, tiles: 1, plain: 1, trim: 1, hall: 2, foot: [0.9, STONE, 0], seed: 6,
  ...(wall === BRICK ? { brick: 1 } : {}), boxes: { col: SHEET[box ?? 'grey'], sill: 0.9, at: box ? at : [], wide } }); // no box: no roof windows either

const HOUSES = [
  // Along the northern street.
  [-3008, -659, slab(WHITE, RED)], [-2948, -651, slab(CREAM, RED, 'grey')], [-2905, -644, slab(WHITE, RED, 'grey')], [-2885, -675, slab(CREAM, BROWN, 'grey')],
  [-2863, -638, slab(CREAM, BROWN, 'grey')], [-2818, -653, slab(CREAM, BROWN, 'grey', 3)],
  [-2931, -679, slab(CREAM, RED, 'beige', 3, [0.27, 0.67])], [-2843, -690, slab(WHITE, ORANGE)],
  // The rows that climb the slope.
  [-2992, -616, slab(WHITE, ORANGE)], [-2953, -610, slab(CREAM, ORANGE, 'red')], [-2914, -604, slab(CREAM, ORANGE, 'red')], [-2876, -598, slab(CREAM, ORANGE, 'grey')],
  [-2838, -592, slab(CREAM, RED, 'red', 3)], [-2961, -552, slab(WHITE, RED, 'red', 3, [0.1, 0.3, 0.5, 0.7, 0.9])], [-2915, -529, slab(YELLOW, RED)],
  [-2937, -501, slab(WHITE, ORANGE, 'zinc')], [-2881, -533, slab(YELLOW, ORANGE, 'grey', 2, [0.12, 0.88])],
  [-2847, -537, { ...slab(WHITE, ORANGE), plain: 0, balcony: { cols: ['#d6d6d0'], every: 4, from: 0, to: [-1, 0] } }],
  // Lower down, along the slope.
  [-2892, -419, slab(YELLOW, BROWN, 'grey')], [-2833, -412, slab(CREAM, BROWN)], [-2792, -439, slab(YELLOW, BROWN, 'zinc')], [-2851, -448, slab(CREAM, BROWN)],
  [-2808, -475, slab(WHITE, BROWN)], [-2775, -404, slab(YELLOW, BROWN, 'grey')], [-2758, -368, slab(CREAM, BROWN, 'red')], [-2811, -367, slab(YELLOW, BROWN, 'red')],
  [-2875, -384, slab(BLUE, BROWN, 'zinc')], [-2848, -331, slab(YELLOW, BROWN)], [-2740, -333, slab(BRICK, BROWN)], [-2795, -331, slab(BRICK, BROWN)],
  // The care home round a garden: one white floor with bays.
  [-2804, -524, { style: LAMELLA, walls: [WHITE], roof: 'hipped', felt: ORANGE, tiles: 1, plain: 1, trim: 1, hall: 1, seed: 6 }],
];

// Houses that look the same share a look: `sannSlab0`, `sannSlab1` ...
const kinds = [...new Set(HOUSES.map((h) => JSON.stringify(h[2])))];
const nameOf = (look) => `sannSlab${kinds.indexOf(JSON.stringify(look))}`;
export const LOOKS = Object.fromEntries(kinds.map((k, i) => [`sannSlab${i}`, JSON.parse(k)]));

export const settle = (buildings) => settleHouses(buildings, HOUSES.map(([x, z, look]) => [x, z, nameOf(look)]), LOOKS);
