// The school in Norra Biskopsgården whose roof goes up in three steps, under sedum on each, with a field of solar cells on the top (T73). Its outline is the city's survey; the steps, the cells and the hoods were read
// off the city's aerial photo of 2025, how high each step is off its shadow there: 3.4, 6.9 and 10.3 m. The windows in the steps are a guess. docs/reference/biskopsgarden.md. x east, z south, m.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const FOOT = 0.7;    // m: the lowest roof lies this much above where `works` begin, see NO_RIM in biskopsgarden.js
const STEP = 3.45;   // m
const EDGE = 0.5;    // m of white sheet round the sedum
// Outlines of the upper floors, and which corners make pieces with four sides: roof-works.js draws no others. A number twice: a triangle. The first three corners must not lie almost in a line, or half of the piece shows its back
const SECOND = [[-3964.5, -2804.8], [-3956.2, -2804.2], [-3956.5, -2795.5], [-3923.2, -2755.7], [-3952.5, -2730.8], [-3932.5, -2704.8], [-3944.2, -2695], [-3966, -2721], [-3974.5, -2721.5], [-3974.5, -2731.5], [-4006, -2770.5]];
const THIRD = [[-3966, -2796.8], [-3957.5, -2796], [-3957.8, -2788], [-3931, -2755.5], [-3962, -2731.5], [-3972.5, -2733.5], [-3973, -2740], [-3999.5, -2771]];
const SECOND_PIECES = [[0, 1, 2, 2], [2, 3, 4, 0], [0, 4, 9, 10], [9, 8, 7, 4], [4, 7, 6, 5]], THIRD_PIECES = [[0, 1, 2, 2], [2, 3, 4, 0], [0, 4, 6, 7], [4, 5, 6, 6]];

/** The outline moved out by `d` metres; in, if below 0. They run clockwise as seen from above. */
function moved(ring, d) {
  return ring.map((p, i) => {
    const before = ring[(i + ring.length - 1) % ring.length], after = ring[(i + 1) % ring.length];
    const out = ([ax, az], [bx, bz]) => { const l = Math.hypot(bx - ax, bz - az); return [(bz - az) / l, (ax - bx) / l]; };
    const m = out(before, p), n = out(p, after), k = d / (1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
  });
}
const solid = (ring, pieces, top, skin) => pieces.map((corners) => ({ at: corners.flatMap((c) => ring[c]), skin, walls: top }));
/** One floor on the roof at `low`: walls to the sills, a band of glass, walls again, and the sedum, each a little further in or out than the last, so that it hides what is behind. */
const floor = (ring, pieces, low) => [
  ...solid(moved(ring, 0.1), pieces, low + 1, 'cream'), ...solid(moved(ring, 0.05), pieces, low + 2.3, 'glass'),
  ...solid(ring, pieces, low + STEP, 'cream'), ...solid(moved(ring, -EDGE), pieces, low + STEP + 0.08, 'moss'),
];
const TOP = FOOT + 2 * STEP;
const HOODS = [[-3966, -2781.5], [-3961, -2778.5], [-3970.3, -2782], [-3985.7, -2766], [-3983.2, -2766.9], [-3981.5, -2760.5], [-3974, -2755.5]];
export const LOOKS = {
  steppedSchool: { style: LAMELLA, walls: ['#e4e2da', '#dedbd1'], roof: 'flat', felt: '#75682f', plain: 1, planted: 1, works: [
    ...floor(SECOND, SECOND_PIECES, FOOT), ...floor(THIRD, THIRD_PIECES, FOOT + STEP),
    { at: [-3991.1, -2762.6, -3972.6, -2740.1, -3965.5, -2746.2, -3981.5, -2766.3], skin: 'panel', walls: TOP + 0.3, rows: 4, fill: 0.93 },
    { at: [-3983, -2769, -3962.5, -2744.5, -3947, -2756.8, -3968, -2781.5], skin: 'steel', walls: TOP + 0.9 }, // cells in glass over the hall in the middle
    { at: [-3983, -2769, -3962.5, -2744.5, -3947, -2756.8, -3968, -2781.5], skin: 'panel', walls: TOP + 0.98, rows: 9, fill: 0.9 },
    ...HOODS.map(([x, z]) => ({ at: [x - 1, z - 0.3, x + 0.2, z - 1.1, x + 1, z + 0.3, x - 0.2, z + 1.1], skin: 'white', walls: TOP + 1.7 })),
  ] },
};
export const settle = (buildings) => settleHouses(buildings, [[-3964.6, -2748.8, 'steppedSchool']], LOOKS);
