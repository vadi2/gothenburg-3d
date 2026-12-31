// The café at Trädgårdsföreningen's gate on Södra Vägen (T46): two rows of long tables on the gravel outside, white boxes of flowers behind them, and inside the fence white tents round a yard of bare
// earth. Read off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre. features/garden-cafe.js builds boxes and tents, features/shops/yard-cafes.js the tables.
// Guesses: that the white scalloped line behind the tables is boxes of flowers, how high the tents are, and where tables stand under them. The cottage itself and the roof beside it: features/landmarks/garden-gatehouse.js.
import { yardSpots } from './yard-spots.js';

const FRONT = [[328.6, 414.6], [338.2, 423.2], [344, 428.6], [348.6, 433], [350, 435.4], [350.4, 438], [347.8, 440], [337, 430], [324.9, 418.8]];
const YARD = [[330.1, 396.8], [336, 397.6], [341.3, 399.8], [345.8, 403.2], [347, 407], [343, 412.4], [335.8, 419.8], [329, 414.2], [329.7, 404]];
/** For BESIDE in features/pitches.js. */
export const CAFE_GROUND = [['museumgravel', FRONT], ['trodden', YARD]];
/** Nothing is planted or set out there by chance. */
export const CAFE_KEPT = [FRONT, YARD];

const AT = [328, 415.2], ALONG = 0.798; // the tables stand across the row: u into the row's depth, v along it towards the gate
/** n places from a to b, the first and last half a step in. */
const along = ([ax, az], [bx, bz], n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return [ax + (bx - ax) * t, az + (bz - az) * t]; });
export const GATE_CAFE = {
  at: AT, along: ALONG, size: [4, 30], planters: [], paint: '#46514a',
  long: [...along([327, 417], [335.5, 425.3], 6), ...along([338.7, 427.7], [347.4, 436.3], 6), [332.5, 400.4], [337.8, 401.6], [342.2, 403.3], [331.3, 406], [331, 410]].map(yardSpots(AT, ALONG)),
  small: [[336.2, 409.4], [339.2, 407.6], [334.4, 412.2], [338, 412]].map(yardSpots(AT, ALONG)),
};

/** The boxes, x and z, in the two lines of them; the way in lies between. */
export const FLOWER_BOXES = [...along([328.3, 415.2], [337.6, 423.7], 17), ...along([340.1, 426.1], [349.3, 434.4], 17)];

/** The tents, by the corners of their roofs. */
export const TENTS = [
  [[330.4, 397.2], [334.9, 398], [334.9, 403.4], [330.1, 403.2]], [[336.3, 398.7], [340.2, 400.2], [338.9, 404.2], [335.7, 403.5]], [[341.2, 400.9], [345, 403.4], [343.3, 405.9], [339.6, 403.1]],
  [[329.9, 404], [332.9, 404], [332.7, 407.9], [329.7, 407.9]], [[329.7, 408.2], [332.7, 408.2], [332.4, 411.8], [329.4, 411.8]], [[331.8, 412.3], [334.4, 414.9], [332.4, 417.1], [330.1, 414.7]],
];
