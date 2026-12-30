// The playground at the southern end of Heden and the yard of the preschool beside it, after the city's aerial photos of 2021 and 2025, to about half a
// metre. Where each thing stands is seen; which sort it is was partly guessed from its shadow. Left out: the low mounds, the ground is level here.
import { onGround, thingsIn } from './skar-play.js';

const disc = (x, z, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.sin((i / n) * 2 * Math.PI), z + r * Math.cos((i / n) * 2 * Math.PI)]);
const SAND = [[783.8, 716.8, 3.6], [808.1, 665.9, 5]]; // round pits with a rim of timber: x, z, radius

const lane = (a, b) => [604 + 0.787 * a + 0.617 * b, 618.3 - 0.617 * a + 0.787 * b]; // m along the track from its western end, and across it to the south

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. The gravel round it all is in the landuse layer. */
export const HEDEN_GROUND = [
  ['turf', [[765, 683.8], [766.3, 682.2], [782.6, 706.3], [776.3, 711.3], [773.1, 708.1], [768.8, 702.5], [762, 697.5], [758.5, 692]]], // under the low bars
  ['turf', [[780, 721], [789, 718.5], [793, 720], [800, 728], [804, 732], [806, 737], [788.5, 751.6], [783.5, 750.8], [780.5, 746], [781, 741.5], [785, 739], [786, 733]]], // round the swings
  ['turf', [[804.5, 730], [816.5, 720], [822.5, 726], [808.5, 736.3]]], // the preschool's
  ['court', [[795, 698], [812, 682], [817, 673], [822, 671], [826, 681], [823, 691], [832, 699], [818, 709.5], [805, 693.5]]], // its paved yard, and the ball court of asphalt
  ['asphalt', [[792.5, 700.6], [805, 693.4], [818, 709.5], [816.9, 719.4], [813.5, 720.6], [804, 708.5], [798, 702.5]]],
  ['turf', disc(773.8, 726.3, 5.2)], ['turf', disc(780.6, 679.6, 4)], ['turf', disc(796.8, 679.3, 5.7)],
  ['pink', [[773.8, 719.4], [778.4, 717.2], [790, 733.8], [796.9, 741.9], [792.5, 744.2], [785.6, 733.8]]], // the path
  ['pink', disc(769, 711.5, 4.5)], ['pink', disc(794.4, 730, 5.2)], ['pink', disc(786.9, 745, 5.4)],
  ['ballcourt', disc(799.1, 739.1, 3.4)], ['ballcourt', [[783.9, 721.7], [786.4, 721.7], [786.4, 724.3], [783.9, 724.3]]],
  ...SAND.map(([x, z, r]) => ['sand', disc(x, z, r)]),
  // Between the path across Heden and the pitches south of it: a running track of four lanes, the northern one wider, and beyond the gap a strip of the same red without lines. The fence stands right south of it.
  ['tartan', [lane(0, -0.7), lane(100, -0.7), lane(100, 5.1), lane(0, 5.1)]], ...[-0.65, 1.25, 2.55, 3.8].map((b) => ['painted', [lane(0, b - 0.05), lane(100, b - 0.05), lane(100, b + 0.05), lane(0, b + 0.05)]]),
  ['tartan', [[692, 548.5], [720.5, 528], [722.6, 531.4], [694, 554], [691.4, 551.4]]],
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['nest', 768, 710.4, 0.9, 0.3, 1], ['rocker', 770.6, 713.6, 0.4, 0.6, 1], ['swings', 794.4, 730, 0.94, 0.3, 1], ['swings', 786.9, 745, -0.64, 0.4, 1], ['pyramid', 799.1, 739.1, 0.3, 0.5, 1],
  ['rocker', 785.2, 723, 0.9, 0.8, 1], ['logs', 768.4, 691.8, 0.95, 0.5, 3], ['logs', 773.6, 699.2, 0.95, 0.2, 3], ['logs', 778.6, 706, 0.95, 0.8, 3],
];
const YARD = [['tower', 796.8, 679.3, 0.1, 0.5, 1], ['logs', 787, 688, 1.1, 0.3, 3], ['stones', 773.8, 684.4, 0.6, 0.4, 0], ['rocker', 808.1, 665.9, 0.5, 0.4, 1]]; // the preschool's

export const isHeden = (inside) => inside(THINGS[0][1], THINGS[0][2]);
/** The playground as a place for placePlay(), with the timber round both pits, the preschool's too. */
export function hedenPlay(ctx) {
  const edge = SAND.flatMap(([x, z, r]) => disc(x, z, r, 14).map((p, i, ring) => [...p, ...ring[(i + 1) % ring.length]]));
  return { x: 787, z: 706, r: 48, things: onGround(ctx, THINGS), edge };
}
/** What stands in the preschool's yard, or null in another yard. */
export const hedenYard = (ctx, inside) => thingsIn(ctx, inside, YARD);
