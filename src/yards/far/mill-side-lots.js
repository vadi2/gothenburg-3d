// Seven places in Mölndal that looked wrong from straight above (docs/reference/from-above/outer-south.md): two car parks of gravel in the wood by the railway, the steps of a house on the hill, the platform of the station,
// two playgrounds and the street through the building site at Forsåker (T55); and two walls and a stack of timber further north. The house is in pipeline/far/mill-side-houses.json.
// The first three are traced on the city's aerial photo of 2021 (CC0), the others are as OpenStreetMap has them. Heights are guesses, and so is what stands on the playgrounds.
import { way } from '../far-yards-plan.js';
import { bench, boards } from '../yard-things.js';

const GRAVEL = '#a29a93', SAND = '#bfa888', EARTH = '#8f887c', RAIL = '#5c4c3d', SLAB = '#97958f', EDGE = '#d8d6ce', TREAD = '#a5a39c', POST = '#6b5138', ROOF = '#4a4f52', CONCRETE = '#d5d3ca';

/** The platform's middle and half its width, from the north; the bridge goes over its southern end. */
const PLATFORM = [[3055.7, 5512.4, 2.8], [3061, 5542.9, 3.3], [3066.4, 5573.4, 3.6], [3071.7, 5604, 4], [3077.1, 5635.5, 4.4], [3082.5, 5667, 4.8], [3087.9, 5697.8, 5.2], [3092, 5722, 5.4], [3096.3, 5746.5, 5.5], [3100.4, 5770.5, 5.1]];
const ALONG = [0.17, 0.985]; // its direction, x and z
const beside = (off) => PLATFORM.map(([x, z, half]) => [x + ALONG[1] * off(half), z - ALONG[0] * off(half)]);
const MIDDLE = beside(() => 0);

const PLAYGROUND = [[3647.9, 5328.5], [3653.1, 5332.2], [3658.6, 5336.5], [3664.3, 5338.7], [3670.1, 5328.9], [3665.2, 5323.1], [3664.1, 5320.4], [3661.9, 5317.7], [3655.1, 5316.3]];
const TERRACES = [[3512, 6412.8], [3529.4, 6400.8], [3533.6, 6403.4], [3542.2, 6397], [3549.4, 6411.4], [3522, 6428.4]]; // without the corners where huts stand

export const COURTS = [
  [GRAVEL, [[3289.3, 4416.8], [3289.8, 4413.3], [3301.5, 4406.3], [3326, 4416.8], [3338.9, 4436.7], [3350.5, 4438.6], [3358.7, 4442.5], [3364.5, 4451.9], [3376.8, 4459.6], [3387.9, 4465.9], [3410, 4482.2], [3410, 4498.5],
    [3398.4, 4506.7], [3378.5, 4505.5], [3359.9, 4506.7], [3340, 4506.7], [3326.8, 4477.8], [3331, 4474.5], [3341.5, 4469], [3343.6, 4466], [3340, 4465.8], [3331.5, 4470.5], [3322, 4474.8], [3318, 4474], [3318, 4471.4], [3336, 4463],
    [3352, 4457.6], [3355.4, 4454], [3356, 4449.6], [3352.6, 4445.6], [3347.6, 4449.6], [3321, 4462], [3312, 4460], [3295.3, 4426.7]]],
  [SAND, PLAYGROUND],
  [SAND, TERRACES],
  [EARTH, way(4.6, [[3352.2, 5937.4], [3385, 5917.2], [3419.1, 5896.4], [3425, 5870], [3431.5, 5840.3], [3421, 5827.6], [3411.6, 5817]])], // laid out, not paved yet
];
export const LINES = [
  [EARTH, way(1.6, [[3675, 5319], [3672.1, 5325.2], [3660.8, 5325.4], [3652.4, 5326.7], [3648.4, 5321.5], [3637.4, 5311.8], [3625, 5308.2]])],
];
/** A line in pieces of at most `most` metres, each of which follows the ground. */
const cut = (most, line) => [line[0], ...line.slice(1).flatMap(([x, z], i) => {
  const [ox, oz] = line[i], n = Math.ceil(Math.hypot(x - ox, z - oz) / most);
  return Array.from({ length: n }, (_, k) => [ox + ((x - ox) * (k + 1)) / n, oz + ((z - oz) * (k + 1)) / n]);
})];
/** A beam on low posts between two rows of cars. */
const rail = (line) => { const posts = cut(3, line); return [...boards(RAIL, 0.16, 0.14, posts).map((b) => [...b, 0.38]), ...posts.map(([x, z]) => [x, z, 0.14, 0.14, 0.5, 0, RAIL])]; };

/** The street through the building site. */
export const YARDS = [[way(6, [[3395.6, 5810.3], [3410.3, 5815.6], [3420.7, 5808.9], [3485, 5757], [3549.9, 5704.5]])]];
export const PATHLESS = [COURTS[0][1]];

const step = (i) => [3138, 4545 + i * 0.85, 3.2, 0.85, 2 - i * 0.24, 0, TREAD];
export const BLOCKS = [
  // The two walls that hold back the slope beside the concrete hall at 3682, 2850 (districts/golf-club.js), as in the photo of 2025
  ...boards(CONCRETE, 2.4, 0.5, [[3684.6, 2838.1], [3691, 2836.7], [3697.5, 2835.2], [3704, 2833.7], [3710.4, 2832.2]]), ...boards(CONCRETE, 2.4, 0.5, [[3688, 2860.8], [3695, 2860.7], [3702, 2860.6]]),
  // Between the rows of cars
  ...[[[3290.5, 4418], [3295.3, 4426.7], [3312, 4460], [3317, 4457.8]], [[3304, 4408.8], [3322.7, 4444.3]], [[3325.5, 4416], [3338.3, 4440.3]], [[3319.2, 4457.8], [3321, 4462.2], [3348, 4449.8]],
    [[3326.8, 4478], [3338.6, 4502.6]], [[3344, 4477], [3359.5, 4506.5]], [[3355.5, 4463], [3376, 4505]], [[3374.3, 4461.5], [3398, 4507]]].flatMap(rail),
  ...Array.from({ length: 8 }, (_, i) => step(i)),
  // The platform, its pale edges, and the benches and a shelter on it
  ...PLATFORM.slice(1).flatMap(([, , half], i) => boards(SLAB, 0.62, half + PLATFORM[i][2], MIDDLE.slice(i, i + 2))),
  ...[-1, 1].flatMap((s) => boards(EDGE, 0.64, 0.35, beside((half) => s * (half - 0.75)))),
  ...[[3063.8, 5560], [3074.5, 5620], [3084.4, 5679]].flatMap(([x, z]) => bench(x, z, -80, POST).map((b) => [...b.slice(0, 7), (b[7] ?? 0) + 0.62])),
  ...[[3079.6, 5650], [3080.6, 5656]].flatMap(([x, z]) => [-0.9, 0.9].map((v) => [x + v, z, 0.12, 0.12, 2.4, 0, ROOF, 0.62])), [3080.1, 5653, 7.4, 2.6, 0.14, -80, ROOF, 3.02],
];
/** Timber by the riding yard at 3711, 2456 (delsjo-grounds.js), as in the photo of 2025. */
export const TIMBER = [0, 1, 2, 3, 4].map((i) => [3737.4 + i * 1.8, 2440.2 + i * 1.8, 11, 1.2, 0.9, 45]);
export const PLAY = [
  ['swings', 3658.4, 5331, 0.6, 0.5, 1], ['tower', 3663, 5332.4, 0.2, 0.6, 2], ['rocker', 3656.6, 5320.6, 0.8, 0.5, 0],
  ['swings', 3522.4, 6413.6, 0.6, 0.5, 2], ['tower', 3533.6, 6408.6, 1, 0.6, 1], ['rocker', 3541.6, 6405.6, 0.4, 0.5, 0], ['rocker', 3526.6, 6420, 1.4, 0.5, 2],
];

/** One car each, most of them as they stood that day: where, which way it looks, and how far it is moved that way, m: off the beam and out of the lane. */
const NORTH_EAST = [0.88, -0.47], NORTH_WEST = [-0.42, -0.91];
export const KERBS = [
  // Five of these stood in the lane that the map has through the gravel: they stand elsewhere at the beams
  ...[[3312.8, 4430.6, -0.8], [3316.4, 4437.4, -0.8], [3317.7, 4439.8, -0.8], [3320.2, 4444.6, -0.8], [3339.2, 4495.4, 0], [3347.6, 4477.6, 0.3], [3350, 4482, 0.3], [3352, 4486.4, 0.6], [3360.4, 4466, 0.3]].map(([x, z, off]) => [[x, z], NORTH_EAST, off]),
  ...[[3354.6, 4467.8], [3355.9, 4470.4], [3359.6, 4476.6], [3361.2, 4480.6], [3365.4, 4487.6], [3372.8, 4465.6], [3378.6, 4477]].map((p) => [p, NORTH_EAST, -0.8]),
  ...[[3325.8, 4457.6], [3330.4, 4455.2], [3333.2, 4454], [3339, 4450.8]].map((p) => [p, NORTH_WEST, 0.8]),
].map(([[ox, oz], [dx, dz], off]) => { const x = ox + dx * off, z = oz + dz * off; return [x, z, x + dx, z + dz, 1, 100]; });
