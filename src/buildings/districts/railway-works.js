// The works on both sides of the brook and along the railway, beyond the northern edge of the map (T65): outlines from pipeline/beyond_edge.py (railwayworks, brookworks), cut by
// pipeline/blocks/railway_works.py, with the halls the map lacks from pipeline/railway-works.json. Heights and which way the roofs fall: the city's building survey. Colours and what
// stands on the roofs: its aerial photo of 2025. No photo from the street was found, so walls, windows and gates are a guess, but for the red ones, which show from above.
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

export const PALE = '#c3c8c8', GREY = '#a7aeb0', DARK = '#8a969d', WHITE = '#d9dad6';
const RED = '#8f3b36', BROWN = '#8a6a55', RUST = '#94614a';
export const works = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', noPlant: 1, ...more });
/** Under one slope of about 4 degrees, falling the way (dx, dz) points, east and south. */
const shed = (wall, x, z, dx, dz) => works(wall, { roof: 'skillion', pitch: 0.066, falls: [x + dx * 999, -(z + dz * 999)] });
/** An office or a small house with windows, of brick or plaster. */
const office = (wall, brick, more = { roof: 'flat', noPlant: 1 }) => ({ style: MODERN, walls: [wall], brick, ...more });
/** A cabin, a container or a shelter: bare walls. */
export const hut = (wall) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'flat', noPlant: 1, stack: 0 });
/** The way into a hall with bare walls: two leaves of sheet, `w` by `h` metres, in the middle of its wall towards (x east, y north). */
export const gate = (to, w = 4, h = 3.4) => ({ art: [{ kind: 'doorway', to, hex: '#7d8689', stone: '#9ea5a6', w, h }] });
/** A hall of white cloth over a frame, its gate towards `to`. */
export const tent = (to, more) => ({ style: PLAIN, plain: 1, walls: ['#e6e7e4'], roof: 'gabled', pitch: 0.35, sheet: '#eef0ef', noPlant: 1, ...gate(to), ...more });
const NO_RIM = 0.7; // m: the PARAPET of roofs.js; where an outline has edges too short for a rim, extrude.js lays the roof this much higher than what stands on it
const domes = (up, ...at) => at.map(([x, z]) => ({ skin: 'light', walls: 0.35 + up, at: [x - 1.3, z - 0.5, x + 1.3, z - 1.2, x + 1.6, z, x - 1, z + 0.7] }));
const EAST = [0.86, 0.5], WEST = [-0.86, -0.5];

const { LOOKS, named: HOUSES } = nameLooks('railwayWorks', [
  // West of the brook: long stores in two rows, each pair with its low sides together
  [-928.1, -3069.3, shed(GREY, -928, -3069, ...WEST)], [-963, -3062.1, shed(PALE, -963, -3062, ...EAST)], [-957.6, -3016.7, shed(GREY, -958, -3017, ...WEST)],
  [-898.5, -3012.8, shed(PALE, -898, -3013, ...EAST)], [-924.5, -2965.1, shed(PALE, -924, -2965, ...EAST)], [-906.3, -2946.6, shed(PALE, -906, -2947, ...WEST)],
  [-890, -2880.8, shed(GREY, -890, -2881, -1, 0)], [-874.8, -2826.7, shed(GREY, -875, -2827, -1, 0)],
  [-993.1, -2909.7, works(PALE)], [-992.6, -2804.8, works(DARK)], [-993.3, -2826.6, works(GREY)], [-953.4, -2811.2, works(PALE)],
  [-923, -2821.5, office(WHITE, 0, { roof: 'gabled', pitch: 0.18, sheet: '#46525a', stack: 0 })],
  [-939.4, -2743.5, works(PALE)], [-953.6, -2734.6, works(PALE)], [-952.4, -2717.5, works(PALE)],
  [-983.7, -2651.9, tent([0, 1], gate([0, 1], 5, 4))], // a hall of white cloth, its gate in the gable towards the open yard in the north: a guess, but in the east containers stand before it
  // Between the brook and the railway, from the south
  [-776.5, -2786.1, works(DARK)], [-786, -2789.9, works(DARK)], [-770.2, -2792.9, works(DARK)],
  [-637.8, -2763.2, works(PALE, {
    works: domes(NO_RIM, [-645, -2770.5], [-638, -2772.3], [-640.5, -2759], [-635, -2760.5], [-644.5, -2754.5], [-638.5, -2756], [-621, -2787]),
    solar: { at: [[-627, -2773, -608, -2778.5, 8, NO_RIM], [-625, -2762, -606, -2767, 8, NO_RIM]] } })],
  [-677, -2757.9, office(WHITE, 0, { roof: 'pyramidal', pitch: 0.4, sheet: '#708088', stack: 0 })], // the eight-sided entrance
  [-595.1, -2725.8, works(PALE)], [-544.7, -2719.6, works(GREY)], [-569.1, -2764.3, works(DARK)], [-561.6, -2768.3, works(PALE)], [-985, -2844.5, works(RUST), 0, 0, '#a06a50'], // the last: an open yard under a roof of rusty sheets
  [-513.3, -2842.8, works(PALE)], [-786.9, -2855.3, works(DARK)], [-777, -2857.1, works(DARK)],
  [-577.8, -2832.2, works(GREY, { works: [{ skin: 'glass', walls: 0.4 + NO_RIM, rise: 0.7, at: [-577.6, -2826.4, -572.8, -2808.4, -570.6, -2809, -575.4, -2827] }] })],
  [-598.8, -2921.2, works(PALE)], [-581, -2909.2, works(PALE)],
  [-661.1, -2843.7, office(BROWN, 1), 0, 0, '#93765f'], [-662, -2878.6, office(BROWN, 1)],
  [-675.6, -2895.3, office(BROWN, 1), 0, 0, '#a08a7a'],
  [-710.2, -2984.1, works(RED)], [-709.5, -3028.1, works(RED, { works: domes(0, [-733, -3022.5], [-727, -3024], [-703, -3030.5], [-696, -3032.3]) })],
  [-742.7, -3078.1, works('#b9b0a2', { works: domes(0, [-757, -3079], [-745, -3082], [-739, -3083.5], [-743.5, -3076], [-737, -3077.5], [-720, -3072]) })],
  [-702, -3092.1, office(BROWN, 1, { roof: 'hipped', wings: 1, pitch: 0.3, eaves: 0.5, stack: 0 })],
  [-629.6, -3067.9, works(PALE)], [-627.5, -3040.5, office(WHITE, 0)], [-623.4, -3003.3, works(GREY)],
  // Cabins, shelters and stores of containers in the yards
  [-778.4, -2841.4, hut(WHITE)], [-521.1, -2799.6, hut(WHITE)], [-918, -2748.1, hut(WHITE)], [-787.4, -2943.5, hut(PALE)], [-651, -2925.8, hut(PALE)], [-757.5, -3030.8, hut(PALE)],
  [-849.6, -2856.9, hut(GREY)], [-626.8, -2971.8, hut(GREY)], [-540.1, -2747.4, hut(GREY)], [-535.8, -2739.3, hut(GREY)],
  [-645.3, -2790.6, hut(DARK)], [-611.5, -2800.7, hut(DARK)], [-526.3, -2718.8, hut(DARK)], [-594.1, -3059.8, hut(DARK)],
  [-644.1, -2803.8, office(BROWN, 1, { roof: 'gabled', pitch: 0.2, stack: 0 })],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
