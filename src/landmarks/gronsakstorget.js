// Grönsakstorget as a café square: what stands where, for the model (features/landmarks/gronsakstorget.js), the tables (features/shops/yard-cafes.js) and tests/gronsakstorget.mjs. No three.js here.
// Places, sizes and colours are read off the city's aerial photo of 2025 (CC0), x east and z south in metres; heights, and how things look from the side, are guesses: no photo from the street was found.
export const ORIGIN = [-93, 516.2], HEADING = -48.6; // the pavilion's own frame: x along it to the south-east, z towards the tram stop
const ROT = (HEADING * Math.PI) / 180, C = Math.cos(ROT), S = Math.sin(ROT);
export const world = ([x, z]) => [ORIGIN[0] + x * C + z * S, ORIGIN[1] - x * S + z * C];
export const local = ([x, z]) => [(x - ORIGIN[0]) * C - (z - ORIGIN[1]) * S, (x - ORIGIN[0]) * S + (z - ORIGIN[1]) * C];

export const ALONG = 0.42; // the way the rows of parasols run, as `along` in yard-cafes.js
/** [x, z], each over a table. */
export const ORANGE = [[-64, 513.9], [-61, 512.6], [-58, 511.2], [-54.7, 514.8], [-57.5, 516], [-60, 517.8], [-62.8, 518.6], [-66.6, 521.2], [-56.2, 523.2], [-64.6, 528.6], [-66, 533], [-70.5, 537]];
export const WHITE = [[-57.7, 526], [-52.9, 527.3], [-58.2, 531.7], [-66.9, 530.7], [-68.3, 534.9], [-73, 509]];
/** Tables without a parasol, and two under the sails. */
const OPEN = [[-62, 530.5], [-62.8, 536.3], [-55.3, 529.6], [-68, 515.6], [-80.6, 541.7], [-80, 544], [-75.9, 538.4], [-75, 542.3]];
/** Round tubs with an evergreen. The northern row stands up to a metre further south than on the photo, clear of the footway there. */
export const TUBS = [[-60.1, 509.2], [-62.3, 510.3], [-64.6, 511.6], [-69, 514.2], [-71.2, 515.3], [-73.4, 516.4], [-75.7, 517.3], [-79, 519], [-69.5, 516.9], [-56.2, 517.8], [-58.2, 518.9], [-60.4, 520.1], [-64.9, 522.6], [-67.1, 523.4], [-69.4, 524.2], [-71.6, 525.2], [-75.2, 526.2], [-47, 517.8]];
export const TUB = 0.42; // m, radius
/** Raised beds, as rings of [x, z]. The one by the bicycle racks is moved a metre from them. */
export const BEDS = [
  [[-81, 505.8], [-77.6, 505.6], [-77.2, 510], [-80.8, 510.4]],
  [[-63, 497], [-60.6, 496.2], [-58.9, 498], [-59.4, 500.4], [-62.8, 500.2]],
  [[-68.8, 501.6], [-66.7, 501.4], [-66.5, 504.4], [-68.6, 504.6]],
  [[-74.2, 503.4], [-71.8, 503.2], [-71.8, 506], [-74.2, 506.2]],
  [[-52.8, 521.4], [-50.6, 521.3], [-48.3, 523.6], [-49.6, 526.2], [-51, 526]],
  [[-66.6, 539.2], [-64.6, 539], [-63, 540.6], [-63.8, 542.6], [-66.4, 544]],
  [[-77.4, 545.8], [-73, 545.8], [-72.4, 548], [-76.4, 549.2]],
  Array.from({ length: 12 }, (_, k) => [-83.2 + 2.1 * Math.cos((k * Math.PI) / 6), 531 + 2.1 * Math.sin((k * Math.PI) / 6)]),
];
export const HEDGE = [[-61.6, 540.4], [-53.2, 529.4]]; // along the lane by the moat
export const DECK = [[-76.6, 520.6], [-75.2, 519.8], [-72.4, 519.9], [-71.6, 521.4], [-72.4, 523.7], [-75.4, 524.1], [-76.8, 523]];
/** The orange cloth: its rim, points and hollows in turn, and the two masts, each under a round cream one. */
export const SAIL = [[-75.1, 534], [-74.2, 536.2], [-72.2, 536.7], [-73.1, 539.2], [-71.2, 541.6], [-73.2, 542.2], [-74.2, 543.9], [-76, 542], [-79, 541], [-76.6, 539.3], [-77.4, 536.6], [-76, 536.1]];
export const MASTS = [[-75.3, 537.5], [-74.5, 541.4]];

const cos = Math.cos(ALONG), sin = Math.sin(ALONG);
const uv = ([x, z]) => [-x * cos + z * sin, x * sin + z * cos];
const [small, four] = [[...ORANGE, ...OPEN], WHITE].map((list) => list.map(uv));
const least = [0, 1].map((k) => Math.min(...[...small, ...four].map((p) => p[k])) - 1), size = [0, 1].map((k) => Math.max(...[...small, ...four].map((p) => p[k])) + 1 - least[k]);
const fromCorner = (list) => list.map(([u, v]) => [u - least[0], v - least[1]]);
/** The tables, as one of the YARDS of yard-cafes.js. */
export const CAFE_SQUARE = { at: [-least[0] * cos + least[1] * sin, least[0] * sin + least[1] * cos], along: ALONG, size, long: [], small: fromCorner(small), four: fromCorner(four), planters: [], tones: ['white'] };
