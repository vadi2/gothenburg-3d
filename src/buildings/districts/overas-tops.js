// What stands on the roofs of the blocks of flats in Överås and is cut into them, read off the city's aerial photo of 2025 with the photo turned so that the roof lies along it.
// `mid`: the point the places are measured from (x east, z south, metres), by the middle of the house; `way`: the roof's long axis, degrees from east towards north; `lean`: how far
// the roof lies from its outline on the photo, which was taken from the side. `uv`: [metres along the roof, metres across it] on the photo, before `lean` comes off; `at`: on the map.
// Heights are a guess: a chimney's by its shadow, about three times as long as that of the low caps along the ridge.
import { houseAt } from './settle.js';

const BRICK_HOOD = '#a85642', CAP = '#a9adab';

const SMARAGD = { chimney: { kind: 'stack', w: 1.2, d: 0.75, up: 1.5 }, cap: { kind: 'stack', d: 1.1, up: 0.35, col: CAP }, hood: { kind: 'stack', w: 0.55, d: 0.55, up: 0.6, col: BRICK_HOOD }, pane: { kind: 'pane', w: 0.9, d: 1.1 } };

const chimneys = (v, ...us) => ({ ...SMARAGD.chimney, uv: us.map((u) => [u, v]) });
/** Chimneys at `us` along a ridge that runs from `from` to `to`, and the low caps of sheet between them. */
const ridge = (v, from, to, ...us) => {
  const ends = [from, ...us.flatMap((u) => [u - 0.75, u + 0.75]), to];
  return [chimneys(v, ...us), ...ends.flatMap((u, i) => (i % 2 || ends[i + 1] - u < 0.8 ? [] : { ...SMARAGD.cap, w: ends[i + 1] - u, uv: [[(u + ends[i + 1]) / 2, v]] }))];
};
const hoods = (...uv) => ({ ...SMARAGD.hood, uv });
const panes = (...uv) => ({ ...SMARAGD.pane, uv });
const terraces = (w, d, ...uv) => ({ kind: 'terrace', w, d, uv });
const along = (v, ...us) => us.map((u) => [u, v]);

// The long blocks by Brödragatan, on one line from west to east.
const PALE = '#c3c5c1', DULL = '#8d8078', LONG = { mid: [2696, 424], way: 8.8, lean: [0.8, 1.75] };
const boxes = (col, w, d, up, ...uv) => ({ kind: 'stack', w, d, up, col, uv });

const TOPS = [ // the middle of each house as in overas.js
  [2686, 740, { mid: [2686.1, 740], way: 47.8, lean: [0.5, -2.25], works: [
    terraces(2.2, 2.2, ...along(-5.9, -18, -10.8, -6.7, 3.4, 20.2)),
    ...ridge(-2.25, -23.3, 23.9, -22.6, -15.7, -8.6, -3.75, 5.45, 15.1, 21),
    hoods([-20.4, 2.4], [-12.9, 2.4], [-8.2, 2.3], [2.5, 2.4], [18.2, 2.3], [21.1, 2.1]),
    panes(...along(-6.1, -22.6, -20.2, -15.3, -12.9, -4.7, -2.3, 0.1, 16.8, 22.4), [-22.5, 1.3], [-19.3, 0], [-10.4, 1.4], [-7.2, 1.5], [1, 0.8], [3.8, 1], [20.2, 1]),
  ] }],
  [2644, 789, { mid: [2644.2, 788.7], way: 21.3, lean: [0.8, -1.5], works: [
    terraces(2, 2.1, ...along(-5.4, -18.3, -10.9, -6.6, 4.1, 9.3, 19.2)),
    ...ridge(-1.5, -23.3, 24.2, -22.7, -15.9, -8.55, -3.75, 5.4, 10.35, 15, 20.95),
    hoods([-17.3, 2.6], [-12.6, 1], [-7.6, 2.6], [1.5, 2.7], [10.2, 2.8], [17.9, 2.8]),
    panes(...along(-5, -20.6, -15.9, -13.6, -9, -4.3, -0.7, 1.6, 6.7, 12.9, 15, 21.8), ...along(1.5, -21.8, -18.9, -11.5, -8.9, -5.6, 0.6, 6.7, 8.7, 11.7, 19.4, 21.9)),
  ] }],
  [2640, 735, { mid: [2640, 735], way: 52, lean: [-0.6, -2.05], works: [
    terraces(3.1, 2.1, [-17, 1], [-13.4, 1], [-5.8, 2.1], [11.8, 2.1], [15.1, 2.1]),
    ...ridge(-1.9, -23.7, -8.2, -14.4), ...ridge(-1, -7.4, 22, 0, 5.55, 13.4),
    hoods([-2.9, 0.7], [0.4, 0.7], [17.2, 0.2]),
    panes(...[-22.5, -18.2, -13.7, -9.7].flatMap((u) => [[u, -4.6], [u, -5.9]]), ...[-5.8, -2.3, 2, 7.4, 11, 16.1, 21].flatMap((u) => [[u, -3.6], [u, -4.9]]),
      [-21.9, 1.4], [-21.9, -0.1], [-9.6, 1.6], [-9.6, 0.2], ...[-1, 2.5, 7.3, 19.8].flatMap((u) => [[u, 2.5], [u, 1.2]])),
  ] }],
  [2646, 654, { mid: [2645.8, 653.6], way: 57.1, lean: [0.9, -1.4], works: ridge(-1.4, -17, 18.6, -16.4, -10.2, 2.5, 8.9, 18.1) }],
  [2567, 658, { mid: [2566.6, 658], way: 56.5, lean: [0.2, -0.6], works: [
    ...ridge(-1.1, -26, -5.5, -25.5, -13), ...ridge(-0.05, -5, 26.2, -4.2, 5.1, 13.5, 22.8),
    panes([-21.5, 2.2], [-17.9, 2.4], ...along(-4.3, -21.5, -19.3, -16.6)),
  ] }],
  [2605, 659, { mid: [2605, 659.1], way: 56.3, lean: [0.5, 0], works: [...ridge(0, -18.6, 19.9, -18, -7, 2.3, 8.8, 19.3), panes([-13, 3], [-10.6, 3.1], [-13.1, -3.4], [-10.5, -3.5])] }],
  [2563, 719, { mid: [2562.9, 718.6], way: 56.8, lean: [0, -0.6], works: [...ridge(-1.25, -21.2, -8.7), ...ridge(0.15, -7, 20.7), chimneys(-1.9, -14.7), chimneys(-0.7, 0, 13.9)] }], // here and at the next they stand beside the ridge
  [2598, 731, { mid: [2598.1, 730.9], way: 57, lean: [-0.8, -1.7], works: [...ridge(-2.2, -24.2, -9), ...ridge(-1.15, -7.9, 22.3), chimneys(-3, -15), chimneys(-2.1, -0.4, 13.9)] }],
  [2775, 610, { mid: [2775.1, 609.9], way: -5.3, lean: [0, -0.1], works: [ // no caps here and at 2845, 637
    terraces(2.7, 3, ...along(-3.1, -28.2, -2.9, 0.2)), terraces(2.9, 3, ...along(-3.1, -17.1, -14.1)), terraces(4.5, 3, ...along(-3.1, 10.6, 26.3)),
    chimneys(-0.1, -25.4, -20, -11.2, -5.7, 5.8, 12.9, 25.6), hoods(...along(3.2, -26, -19.7, -11.4, -5.3, 2.6, 13.3, 23.9)),
    panes(...along(-2.9, -24.2, -21.1, -10, -6.7, 4.3, 15.4, 21.8), ...along(2.4, -24, -21.4, -9.7, -7.2, 4.3, 7, 15.7, 18.4)),
  ] }],
  [2689, 647, { mid: [2688.6, 647.4], way: 53.4, lean: [-0.3, -1.65], works: ridge(-1.65, -22.7, 22, -22.2, -9.7, -0.1, 9.6, 21.6) }],
  [2729, 649, { mid: [2728.8, 648.9], way: 49.9, lean: [0.3, -1.9], works: [...ridge(-0.9, -23.8, -3.3, -22.9, -11.7, -3.9), ...ridge(-2.95, -2, 25, 4.8, 18.9)] }],
  [2767, 658, { mid: [2766.8, 657.9], way: 45.1, lean: [0.1, 0.75], works: [...ridge(1.55, -24.6, -4.2, -24.1, -14.1, -4.9), ...ridge(0, -3.3, 25, 3.1, 17.9)] }],
  [2845, 637, { mid: [2844.7, 637.3], way: -28.7, lean: [0.2, 0], works: [chimneys(0, -20.7, -10, 0.7, 11.2), { ...chimneys(0, -16.2, -5.4, 5.2, 15.8), w: 0.7, up: 0.9 }] }],
  [2801, 672, { mid: [2801, 671.5], way: 42.9, lean: [0, -0.4], works: [...ridge(0.35, -25.7, -3.9, -25, -14.4, -4.6), ...ridge(-1.2, -3.3, 26.3, 3.5, 18.8)] }],
  [2836, 690, { mid: [2836.2, 689.9], way: 37, lean: [0, 0], works: [...ridge(0.55, -27.8, -7.6, -27.2, -19.4, -16.6, -8.4), ...ridge(-0.5, -7.2, 28, -0.2, 7, 15.4, 18.5, 27.2)] }],
  [2577, 788, { mid: [2577.2, 787.9], way: 16.2, lean: [0.4, -2], works: [chimneys(-2, -19.2, -15, -8, 0.3, 8.4, 15.9, 19.8), panes([-12.2, -3.8], [12.4, -3.8])] }],
  [2605, 437, { mid: [2605.5, 436.4], way: 8.65, lean: [0.6, 1.8], works: [
    terraces(2.7, 2.2, [-30.9, -2.6]), terraces(3.9, 2.2, ...along(-2.7, -19.2, -15, -1.7, 2.8, 16.2, 20.6)), terraces(2.4, 2.2, [32, -2.9]),
    boxes(PALE, 1.2, 1.1, 0.7, [-17.1, 3], [-8.3, 3], [0.6, 2.8], [18.5, 2.4]), boxes(BRICK_HOOD, 1, 2.2, 0.7, [-26, 3]), boxes(PALE, 0.7, 0.7, 0.8, [9.4, 0.8], [27.3, 1.3]),
  ] }],
  [2682, 426, { ...LONG, works: [boxes(DULL, 1, 1.4, 0.8, [-21.1, 2.6], [-5.4, 2.5]), boxes(DULL, 0.7, 0.8, 0.7, [-17.7, 3.5], [-8.2, 3.7], [-1.9, 3.5])] }],
  [2715, 421, { ...LONG, works: [
    terraces(3.35, 2.3, ...along(-1.75, 4.5, 7.95, 11.3, 14.8, 20.6, 24.1, 27.6, 31.1)), boxes(DULL, 1, 1.6, 0.8, [10.2, 2.4], [26.1, 1.9], [31.8, 1.8]),
  ] }],
  // Ekmanska: small dormers in pale sheet over the eaves of the northern wing, and the one chimney to be seen there.
  [2499, 716, { works: [{ kind: 'stack', w: 0.9, d: 0.7, up: 1.3, at: [2498.4, 725] }, { kind: 'box', w: 1.4, d: 1.7, col: '#d9d8d1', at: [2493.7, 727, 2503.8, 724.4] }] }],
  [2499, 735, { works: [{ kind: 'box', w: 1.4, d: 1.7, col: '#d9d8d1', at: [2495.2, 731, 2495.2, 735.3, 2501.5, 735.5] }] }],
];

/** The same as `b.tops`, see ../slope-works.js, for the house with the ring `ring`; undefined for one that has nothing here. */
export function topsOf(ring) {
  const house = houseAt(TOPS, ring)?.[2];
  if (!house) return undefined;
  const { mid: [x, z] = [0, 0], way = 0, lean: [du, dv] = [0, 0] } = house, e = Math.cos(way * Math.PI / 180), n = Math.sin(way * Math.PI / 180);
  return house.works.map(({ uv, ...work }) => (uv ? { ...work, at: uv.flatMap(([u, v]) => [x + (u - du) * e - (v - dv) * n, z - (u - du) * n - (v - dv) * e]) } : work));
}
