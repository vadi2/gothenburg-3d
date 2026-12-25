import { distSqToSegment, pointInRing } from '../core/geo.js';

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
};
export const JUMPS = [[3525.4, 930], [3525.6, 937], [3525.9, 944.1]]; // poles across the way of the horses, 3.8 m long

const NEAR = 2.2, ROUND = [3500, 320, 3645, 970]; // m; the box they all lie in, [x0, z0, x1, z1]
const GATE = [[3533.2, 906.5], [3539.2, 906.4]]; // open: nothing of the survey's fence stays in it
const LINES = [GATE, ...FENCES.ground, ...FENCES.paddocks].flatMap((line) => line.slice(1).map((to, i) => [...line[i], ...to]));
/** Does one of these fences stand here? The city's survey has some of them too, a little beside: yards/surveyed-edges.js leaves those out. */
export const byRails = (x, z) => x > ROUND[0] && z > ROUND[1] && x < ROUND[2] && z < ROUND[3] && LINES.some((l) => distSqToSegment(x, z, ...l) < NEAR * NEAR);

// The ground inside; the southern paddock's fence is in four pieces, so its outline is made of them.
const [NORTH, WEST, EAST] = FENCES.paddocks;
const INSIDE = [...FENCES.ground.filter((line) => line.length > 2), NORTH, [...WEST, ...EAST, [3641, 371], [3587.1, 391.5]]].map((line) => line.flat());
/** Is this in one of them, or at its fence? Horses keep the ground bare: no tree of the wood round them grows there (features/trees.js). */
export const onPaddock = (x, z) => byRails(x, z) || INSIDE.some((ring) => pointInRing(x, z, ring));
