// The four courts between the wings of the homes at 2085 to 2158, 3335 to 3480 in Mölndal (T54), off the city's aerial photo of 2021: beige paving with a pale band
// across it in curves, five small beds and a hedge at the lawn to the west, a path along the wing to the south. See docs/reference/molndal-works.md.
/** South-west and south-east corner of the wing north of each court. */
const WINGS = [[2069.2, 3368.6, 2106, 3355.7], [2079.4, 3395.9, 2115.7, 3383.3], [2088.6, 3422.2, 2125.3, 3409.4], [2098.8, 3449.6, 2135.4, 3436.8]];
/** Metres along the wing from the west, and south from it. */
const PAVED = [[6.5, 1], [36, 1], [36, 17], [18, 16.4], [6.5, 14.6]], PATH = [[-5, 16.6], [6.5, 16.4], [36, 17], [36, 18.2], [-5, 18.2]];
const PALE = [[16.5, 1], [26, 1], [24.5, 4], [21.5, 7], [22, 10], [24, 13], [23, 16.5], [18, 16.4], [18.5, 13], [17, 10], [14, 7], [15.5, 4]], WEST_END = [[6.5, 6], [11, 6.5], [12, 10], [10, 14.8], [6.5, 14.6]];
const BEDS = [[14.1, 12.2], [13.2, 13.8], [27.4, 10.9], [30.2, 9.9], [29.3, 13.3]], HEDGE = [[5.3, 3], [6.5, 3], [6.5, 14.6], [5.3, 14.6]];

const put = (points) => WINGS.map(([wx, wz, ex, ez]) => { const l = Math.hypot(ex - wx, ez - wz), e = (ex - wx) / l, s = (ez - wz) / l; return points.map(([u, v]) => [wx + e * u - s * v, wz + s * u + e * v]); });
const round = ([u, v]) => Array.from({ length: 8 }, (_, k) => [u + 1.1 * Math.cos((k * Math.PI) / 4), v + 0.8 * Math.sin((k * Math.PI) / 4)]);
export const WORKS_BEDS = [HEDGE, ...BEDS.map(round)].flatMap(put);
/** The square at 2487, 4012, which the map has as a public square and the game paves in pale stone: beige grit on the photo. */
const SQUARE = [[2476.1, 3996.1], [2500.3, 3992.7], [2504.2, 4019.9], [2495.8, 4021.1], [2496.7, 4027.5], [2480.9, 4029.8]];
/** For BESIDE in features/pitches.js; the later is seen. */
export const WORKS_COURTS = [['court', PAVED], ['concrete', PALE], ['concrete', WEST_END], ['slab', PATH]].flatMap(([kind, ring]) => put(ring).map((r) => [kind, r])).concat(WORKS_BEDS.map((r) => ['mud', r]), [['court', SQUARE]]);
