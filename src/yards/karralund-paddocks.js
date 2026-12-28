import { distSqToSegment, pointInRing } from '../core/geo.js';

// The horses' yard by the bridleway, bare ground under some trees with five small roofs on it. What stands under the roofs is not to be seen from above: hay, a guess.
export const YARD_RING = [[3648, 526.2], [3652.3, 526.8], [3657.6, 530.3], [3670, 542.7], [3677.5, 550.8], [3683.7, 563.8], [3690.9, 579.3], [3687.8, 584.3], [3674.6, 579], [3674, 575.1], [3667, 573.1], [3666.7, 569.9], [3650.2, 568.9],
  [3649, 571.6], [3618.2, 572.5], [3617.4, 555.3], [3626.8, 552.2], [3630.5, 548], [3632.2, 542], [3641.5, 540.8], [3646.4, 536.5]];
// Its south-western part is a grove: there the trees of the wood stay.
const GROVE = [[3617, 555.3], [3630, 554], [3650, 556], [3654, 569], [3650.2, 570], [3617, 573]].flat();

// The fences round the riding school's ground, its pens and its two paddocks in Kärralund (T66), read off the city's aerial photo of 2025: [x, z] of their corners. For features/karralund-paddocks.js.
// Three rails: their shadows; how high they are: the length of those, about 1.3 m. docs/reference/karralund.md
export const FENCES = {
  // the ground of sand, open where one rides in; then the five pens west of it
  ground: [
    [[3521.6, 906.5], [3520.8, 906.5], [3523.1, 967.4], [3544.8, 967.4], [3542.5, 906.4], [3539.2, 906.4]],
    [[3533.2, 906.5], [3525, 906.5]],
    [[3508.1, 906], [3515.7, 906], [3516, 912], [3508.5, 912], [3508.1, 906]],
    [[3508.6, 914], [3516.2, 914], [3516.9, 924.8], [3509.3, 924.8], [3508.6, 914]],
    [[3509.5, 927], [3517, 927], [3517.7, 937.5], [3510.2, 937.5], [3509.5, 927]],
    [[3510.3, 939.8], [3517.9, 939.8], [3518.6, 951], [3511.1, 951], [3510.3, 939.8]],
    [[3511.2, 953.5], [3518.8, 953.5], [3519.5, 963.8], [3511.9, 963.8], [3511.2, 953.5]],
  ],
  // the northern paddock, open towards the rock; then the one along the northern hall, with its gaps
  paddocks: [
    [[3594.9, 323.2], [3590.9, 326], [3587.5, 337.2], [3586, 349.8], [3621.7, 344.2], [3618.7, 327.6]],
    [[3575.4, 391.8], [3575.2, 386.4], [3578.2, 361.5], [3579.7, 355.3], [3589.9, 355.2]],
    [[3592.7, 352.8], [3597.4, 351.4], [3627.1, 347.9], [3636.2, 351.3], [3640, 363.6]],
    [[3575.4, 391.8], [3583.1, 391.6]],
    [[3585.3, 391.6], [3587.1, 391.5]],
  ],
  yard: [[...YARD_RING, YARD_RING[0]]], // no gate is to be seen
};
export const SHELTERS = [[3643.7, 549.8, 2.4, 1.9], [3645.2, 562.9, 2.4, 1.9], [3660.7, 558, 2.4, 1.9], [3677, 567.5, 2.4, 1.9], [3656.4, 544.8, 1.6, 1.2]]; // x, z, how long, how deep
export const JUMPS = [[3525.4, 930], [3525.6, 937], [3525.9, 944.1]]; // poles across the way of the horses, 3.8 m long

const NEAR = 2.2, ROUND = [3500, 320, 3694, 970]; // m; the box they all lie in, [x0, z0, x1, z1]
const GATE = [[3533.2, 906.5], [3539.2, 906.4]]; // open: nothing of the survey's fence stays in it
const LINES = [GATE, ...FENCES.ground, ...FENCES.paddocks, ...FENCES.yard].flatMap((line) => line.slice(1).map((to, i) => [...line[i], ...to]));
/** Does one of these fences stand here? The city's survey has some of them too, a little beside: yards/surveyed-edges.js leaves those out. */
export const byRails = (x, z) => x > ROUND[0] && z > ROUND[1] && x < ROUND[2] && z < ROUND[3] && LINES.some((l) => distSqToSegment(x, z, ...l) < NEAR * NEAR);

// The ground inside; the southern paddock's fence is in four pieces, so its outline is made of them.
const [NORTH, WEST, EAST] = FENCES.paddocks;
const INSIDE = [...FENCES.ground.filter((line) => line.length > 2), NORTH, [...WEST, ...EAST, [3641, 371], [3587.1, 391.5]], YARD_RING].map((line) => line.flat());
/** Is this in one of them, or at its fence? Horses keep the ground bare: no tree of the wood round them grows there (features/trees.js). */
export const onPaddock = (x, z) => byRails(x, z) || (INSIDE.some((ring) => pointInRing(x, z, ring)) && !pointInRing(x, z, GROVE));
