// What is painted on the yard of Toltorpsskolan, and what stands on the sand west of it (T62), after the city's aerial photo of 2021, to about half a metre. The games under the trees
// don't show. Of the things some are plain from their shadows, as the swings and the nest; tower and rocker are a guess. Of the bars and tables only posts, tops and shadows show. See docs/reference/toltorp.md.
import { onGround } from './skar-play.js';

const THICK = 0.12; // m, a painted line
const add = ([x, z], [dx, dz], m) => [x + dx * m, z + dz * m];

/** A painted line from a to b as an outline; it reaches half its width past both ends, so that corners close. */
function line(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), along = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], across = [-along[1], along[0]], h = THICK / 2;
  const [p, q] = [add(a, along, -h), add(b, along, h)];
  return [add(p, across, -h), add(q, across, -h), add(q, across, h), add(p, across, h)];
}
const lines = (...points) => points.slice(1).map((p, i) => line(points[i], p));

/** A square for king: its middle, half a side in m, and four fields. All of them stand at the same angle to the house. */
const EAST = [0.755, 0.656], SOUTH = [-0.656, 0.755];
function king(middle, half) {
  const at = (i, j) => add(add(middle, EAST, i * half), SOUTH, j * half);
  return [...lines(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1), at(-1, -1)), line(at(-1, 0), at(1, 0)), line(at(0, -1), at(0, 1))];
}

/** Hopscotch from a towards b, `n` rungs between two lines 1 m apart. */
function hopscotch(a, b, n) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), across = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], c = add(a, across, 1), d = add(b, across, 1);
  const between = (p, q, i) => [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n];
  return [line(a, b), line(c, d), ...Array.from({ length: n + 1 }, (_, i) => line(between(a, b, i), between(c, d, i)))];
}

/** For BESIDE in features/pitches.js: surface, outline in metres, east and south, and dm above the ground, as the asphalt there lies higher than a pitch. */
export const TOLTORP_WEST_GROUND = [
  ...king([961.3, 4118.8], 3), ...king([967.2, 4107.5], 3), ...king([973, 4128.9], 4.95),
  ...lines([949.1, 4115], [952.9, 4118.6], [948.1, 4123.4], [944.1, 4119.5], [949.1, 4115]), line([946.6, 4117.2], [950.5, 4121]),
  ...lines([954.3, 4120], [958.6, 4123.8], [952.9, 4130.4]), // half a court: the rest lies in the shade of the trees
  ...hopscotch([960.7, 4107.9], [956.4, 4112.1], 7),
].map((ring) => ['painted', ring, undefined, 0.7]);

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['tower', 912.2, 4109.7, 0.3, 0.5, 1], ['nest', 895.2, 4118.8, -0.64, 0.4, 3], ['swings', 898.9, 4123.6, -0.66, 0.3, 2], ['swings', 901.8, 4125.9, -0.66, 0.7, 2],
  ['rocker', 899.3, 4113.2, 0.8, 0.4, 1], ['bar', 900.9, 4117.1, -0.83, 0.2, 0], ['bar', 904, 4114.2, -0.82, 0.8, 0], ['bar', 906.8, 4119.8, 0.73, 0.2, 0],
  ['greenTable', 905.6, 4105, -0.93, 0.4, 0], ['greenTable', 907.8, 4104.4, -0.93, 0.7, 0],
];
const STEPS = [[909.6, 4100.5, 919, 4111.5], [903.8, 4106, 912.8, 4116.5], [895.8, 4114.3, 905.6, 4124.1]]; // timbers across the sand, which lies in three steps
/** Each in five pieces, so that they follow the ground. */
const pieces = ([x0, z0, x1, z1]) => [0, 0.2, 0.4, 0.6, 0.8].map((t) => [t, t + 0.2].flatMap((k) => [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k]));

/** The sand as a place for placePlay(). */
export const toltorpWestPlay = (ctx) => ({ x: 903.5, z: 4115.5, r: 21, edge: STEPS.flatMap(pieces), things: onGround(ctx, THINGS) });
