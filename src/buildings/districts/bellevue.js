// Houses that pipeline/bellevue_parts.py cut into their parts: the works at Bellevue by Säveån, the home for the old at Kviberg and a workshop north of Kviberg (T54).
// Roofs off the city's aerial photo of 2025, heights off its survey; the walls are a guess. docs/reference/bellevue.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const SLATE = '#5e6970', STEEL = '#7d878d', TILE = '#b5694a';
/** A piece on a roof for `works`: its middle, the way it runs [east, south], how long and how wide. The side it names first, A-B, lies to the right of that way. */
const piece = (x, z, [e, s], long, wide, more) => {
  const n = Math.hypot(e, s), u = [e / n * long / 2, s / n * long / 2], v = [-s / n * wide / 2, e / n * wide / 2];
  return { at: [[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap(([a, b]) => [x + a * u[0] + b * v[0], z + a * u[1] + b * v[1]]), ...more };
};

// ---- the home for the old: wings under tiles with a field of panels on every eastern slope; the roofs across them are tiled to the south, with panels, and felt to the north
const care = { style: LAMELLA, walls: ['#e8e5db'], brick: 0, plain: 1, stack: 0, fresh: 1, lights: 0, eaves: 0.4 };
const wing = (from, to) => ({ ...care, roof: 'gabled', tiles: 1, felt: TILE, pitch: 0.31, solar: { parts: [[1, 0.17, from, to, 0.08, 0.93]] } });
const south = (from, to) => ({ ...care, roof: 'lean_to', tiles: 1, felt: TILE, pitch: 0.26, falls: [3480, -9000], solar: { parts: [[-0.17, -1, from, to, -0.9, 0.9]] } });
const north = { ...care, roof: 'lean_to', felt: '#5a5652', pitch: 0.42, falls: [3480, 9000] };
const low = (more) => ({ ...care, roof: 'flat', felt: '#5b6a78', noPlant: 1, ...more });
/** Between two wings: a roof of glass whose ridge runs into the slopes on both sides. */
const link = (x, z) => low({ works: [piece(x, z, [1, 0.17], 8.5, 4.5, { skin: 'glass', rise: 1.9 })] });

// ---- the works
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const ridged = (wall, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, span: 30, ...more });
const BRICK = '#8f5c4a', RED = '#9c5f4c', DOWN = [8.6, 16.2], ACROSS = [16.2, -8.6]; // the ways the long roof lights of the warehouse run, and those of the hall
const strips = (...at) => ({ brick: 1, works: at.map(([x, z]) => piece(x, z, DOWN, 18.5, 3.6, { skin: 'dark', rise: 0.8 })) });
/** A shelter of the boat club, two boats wide: sheet on posts, with a low ridge along it. */
const shelter = (sheet) => ridged(sheet, { style: PLAIN, sheet, pitch: 0.2, eaves: 0.1 });
const WHITE = { sheet: '#d3dcd6', roof: 'hipped', pitch: 0.2 };

// Middle of each part (x east, z south, metres) and its look; then height in decimetres, 1 to set it whatever was measured, colour of the roof, floors.
export const { LOOKS, named: HOUSES } = nameLooks('bellevue', [
  [3482.95, -3330.6, wing(0.03, 0.97), 60, 1], [3459.4, -3307.75, wing(0.24, 0.93), 61, 1], [3497.55, -3301.95, wing(0.3, 0.97), 61, 1],
  [3451.2, -3329, north, 61, 1], [3513.3, -3319.2, north, 61, 1], [3448.65, -3321.25, south(0.05, 0.72), 61, 1], [3513.7, -3310.4, south(0.3, 0.97), 61, 1],
  [3471.25, -3318.55, link(3471.6, -3318.5), 61, 1], [3490.8, -3315.5, link(3490.6, -3315.4), 61, 1],
  [3467.55, -3324.25, low(), 32, 1], [3495.7, -3319.9, low(), 32, 1], [3482.45, -3309.6, low({ felt: '#dcdedb' }), 34, 1, '#dcdedb'],

  // The workshop: a dark hall, a tiled one, and the white offices in front of them
  [3293.25, -4972.3, works('#a9aca8', '#5b666d'), 72, 1], [3274.1, -4972.75, ridged('#a9aca8', { felt: '#b87b52', pitch: 0.1 }), 58, 1],
  [3286.6, -4952.6, ridged('#dddcd4', WHITE), 32, 1], [3265.1, -4947.7, ridged('#dddcd4', WHITE), 32, 1], [3281.1, -4944.8, works('#dddcd4', '#dfe3d8'), 34, 1],

  // The warehouse: pale felt, two dark halls with two long roof lights each, a strip under orange sheet
  [3327.9, -2542, works(BRICK, '#74858c', { brick: 1 }), 74, 1], [3347.45, -2552.55, works(BRICK, SLATE, strips([3342.8, -2553], [3350, -2557.2])), 74, 1],
  [3362, -2560.4, works(BRICK, SLATE, strips([3357.3, -2560.8], [3364.8, -2564.8])), 74, 1], [3373.2, -2566.4, ridged(BRICK, { brick: 1, sheet: '#c9783c', pitch: 0.2 }), 74, 1],

  // The block of works round a low hall: two rows of north-lights, a large flat roof, the hipped house in the corner and the long one on the street
  [3365.65, -2659.1, works(RED, STEEL, { brick: 1 }), 45, 1],
  [3377.2, -2646.9, works(RED, STEEL, { brick: 1, cap: STEEL, works: [[3366.3, -2649, 3379.8, -2656.3, 3386.2, -2646.8, 3371.8, -2638.7], [3371.8, -2638.7, 3386.2, -2646.8, 3390.8, -2638.4, 3376.6, -2630.2]].map((at) => ({ at, skin: ['glass', 'steel'], rise: 2.8, ridge: 0.3 })) }), 50, 1],
  [3401.2, -2656.85, works(RED, '#6b6967', { brick: 1, works: [[3393, -2644.5], [3401.2, -2650], [3404.2, -2652], [3407.7, -2654.3]].map(([x, z]) => piece(x, z, ACROSS, 2, 1.5, { skin: 'white', walls: 0.5 })) }), 75, 1],
  [3419.65, -2648, ridged(RED, { brick: 1, roof: 'hipped', sheet: '#7d8a86', pitch: 0.4 }), 122, 1],
  [3403.35, -2624.1, ridged(RED, { brick: 1, sheet: '#8d9190', pitch: 0.4, dormers: { col: '#6c7568', every: 5.5 } }), 121, 1],
  [3396.4, -2635.75, works(RED, '#565e63', { brick: 1, cap: '#8d9190', works: [[3382.7, -2630], [3382, -2626.5], [3385, -2625.5], [3388.5, -2634], [3391.5, -2628.8], [3394.8, -2638.3], [3398, -2632.5], [3404.3, -2636], [3410.5, -2639.7]].map(([x, z]) => piece(x, z, ACROSS, 4, 1.5, { skin: 'white', walls: 0.3, rise: 0.3 })) }), 45, 1],

  // The shelters for boats on land, east of the works
  [3502.3, -2574.25, shelter('#d9dcda'), 30, 1, '#d9dcda'], [3493.7, -2571.35, shelter('#d4dbdd'), 30, 1, '#d4dbdd'], [3504, -2571, shelter('#e3d9b8'), 30, 1, '#e3d9b8'],
  [3506.2, -2567.9, shelter('#e2e4e0'), 30, 1, '#e2e4e0'], [3507.4, -2564, shelter('#e2d3ac'), 30, 1, '#e2d3ac'], [3509.3, -2559.8, shelter('#e2e4e0'), 30, 1, '#e2e4e0'],
  [3495.7, -2567.8, shelter('#c0705c'), 30, 1, '#c0705c'], [3497.7, -2564.4, shelter('#dfe2de'), 30, 1, '#dfe2de'], [3499.1, -2559.9, shelter('#cfd0b4'), 30, 1, '#cfd0b4'],
  [3500.15, -2555.8, shelter('#dde1e0'), 30, 1, '#dde1e0'], [3532.4, -2558.6, shelter('#d5dadb'), 30, 1, '#d5dadb'], [3550.9, -2564.7, shelter('#dcdfdd'), 30, 1, '#dcdfdd'],
  [3552.8, -2560.2, shelter('#9aa3a6'), 30, 1, '#9aa3a6'], [3559.1, -2556.3, shelter('#d9dcda'), 30, 1, '#d9dcda'],
  [3548.85, -2568.95, shelter('#a3a7a2'), 30, 1, '#a3a7a2'], [3508.1, -2554.4, works('#6b5a4a', '#454b52'), 27, 1],
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
