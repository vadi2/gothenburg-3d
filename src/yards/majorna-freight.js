// The freight quay east of the ferry terminal in Majorna (T39): trailers in painted bays along the water and in two rows behind, the containers beside them, and the red asphalt between.
// Traced on the city's aerial photo of 2025 (CC0): places and colours are its own, on that day.
// What terrain-yards.js, standing-lorries.js and pitches.js take from here lies in the city's own lists, not in far/: the bike knows how high this ground is.
const O = [-3063.5, 1240.5], ALONG = [0.818, -0.5753], IN = [0.5753, 0.818], ACROSS = 0.613;
/** m along the quay from its south-western end, m from the water → x, z. */
const at = (u, v) => [O[0] + ALONG[0] * u + IN[0] * v, O[1] + ALONG[1] * u + IN[1] * v].map((n) => +n.toFixed(2));
const box = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];

const WHITE = '#e2e3e1', PALE = '#c9c6bb', GREY = '#a5a49c', SAND = '#cfae62', YELLOW = '#dfba1e', PEACH = '#c9a078', BLUE = '#2b6fae', SKY = '#45a3c9', RUST = '#7d5247', SALMON = '#bd8370';
const LONG = 13.6; // m: a trailer

/** Rows of bays: from and to, m along the quay; the end by the water and the one inland. */
const BAYS = [[42.5, 139, 3.2, 15.8], [161, 307, 0.4, 12.6], [13, 115.5, 33, 47.4], [120, 181, 31, 45.4], [203, 293, 30, 43.4], [10.5, 181, 48.6, 62.6]], BAY = 3.5;
/** For BESIDE in features/pitches.js: the asphalt, short of the quay's edge, the red lanes on it, and the lines of the bays; dm above the ground: over the service road that the map leads across the yard, as nobody sees one there. */
const OVER_ROAD = 1.6;
export const FREIGHT_GROUND = [
  ['asphalt', [[8, 3.6], [112, 2.4], [139, 2], [157, 0.4], [270, -1], [310, -1.6], [308, 40], [290, 60], [262, 66], [180, 70], [8, 70]].map(([u, v]) => at(u, v))],
  ['johannebergSetts', box(12, 16.6, 157, 32.2)], ['johannebergSetts', box(157, 13.4, 306, 29.4)],
  ...BAYS.flatMap(([u0, u1, v0, v1]) => [...Array.from({ length: Math.floor((u1 - u0) / BAY) + 1 }, (_, i) => ['painted', box(u0 + i * BAY - 0.09, v0, u0 + i * BAY + 0.09, v1)]), ['painted', box(u0, v1, u1, v1 + 0.2)]]),
].map(([surface, ring]) => [surface, ring, undefined, OVER_ROAD, O]); // O: the quay lies across the edge of a tile

/** m along the quay, m from the water to the end nearest to it, colour. The rear is towards the lane they are fetched from. */
const STANDING = [
  [59.2, 2.2, WHITE], [62.7, 2, YELLOW], [66.2, 2, PALE], [87.7, 1.7, SAND], [113, 1.7, YELLOW], [127.6, 1.6, WHITE], [218.7, -1.2, WHITE], [236.3, -1.2, WHITE], [239.7, -1.4, YELLOW], [246.6, -1.4, WHITE], [250.1, -1.6, SAND], [260.7, -1.8, YELLOW],
  [22.4, 34, SAND], [29.7, 33.3, WHITE], [33.1, 33.6, WHITE], [36.5, 32.9, SAND], [43.5, 33.1, WHITE], [46.9, 33.1, SAND], [54, 32.7, WHITE], [71.7, 32.6, GREY], [78.7, 32.1, SAND], [82.2, 32.2, YELLOW], [106.7, 31.9, GREY], [110, 31.8, YELLOW], [113.5, 31.8, WHITE],
  [134.7, 31.8, WHITE], [138.2, 31.8, SAND], [141.7, 31.3, SAND], [159.2, 31, WHITE], [162.7, 31.1, PALE], [166.1, 31.2, SAND], [169.6, 31.1, YELLOW],
  [192.6, 29.7, PEACH], [223.7, 29.4, RUST], [237.7, 27.9, WHITE], [244.4, 27.4, GREY], [272.4, 29.2, BLUE], [276, 29.5, SALMON], [279.5, 28.8, PALE], [19.2, 48.8, SAND], [33.2, 48.6, WHITE],
];
export const FREIGHT_TRAILERS = STANDING.map(([u, v, colour]) => [...at(u, v), ...at(u, v + LONG), colour]);
export const FREIGHT_LORRIES = [[...at(185.6, 31.6), ...at(185.6, 48.1), SKY, SKY]];

/** Containers and lorry bodies without wheels: m along the quay, m from the water, both of the middle; length; paint (PAINTS in brunnsbo-works.js); whether they lie along the quay. */
const BODIES = [
  [143.7, 10.3, 6.3, 'white'], [146.5, 10.3, 6.3, 'pale'], [149.3, 10.3, 6.3, 'blue'], [152.1, 10.3, 6.3, 'blue'], [155.1, 10.3, 6.3, 'sky'], [195.9, 35, 9.2, 'white'], [199.1, 35, 9.2, 'pale'], [202.8, 35.5, 7.2, 'fresh'], [233.9, 34.8, 6.3, 'orange'],
  [124, 50.2, 7.4, 'pale'], [127.5, 50.2, 7.4, 'pale'], [171.5, 54.6, 6.3, 'pale'], [185.2, 54.6, 9.2, 'pale'],
  ...[195.3, 204.2, 212, 227.4, 236.6, 244.5, 252.3, 260.8, 269.3].map((u, i) => [u, 45, 7.4, i === 1 ? 'fresh' : 'white', true]),
];
export const GOODS = BODIES.map(([u, v, long, paint, along]) => ['container', along ? ACROSS + Math.PI / 2 : ACROSS, [paint], 1, [1, 1, long / 6.06], at(u, v)]);

/** Where terrain-yards.js makes nothing up, x, z: this quay, and the gravel under the southern end of Älvsborgsbron, which is empty. */
export const WORKS = [[-3065, 1236, -2935, 1146, -2790, 1040, -2770, 1070, -2800, 1125, -2850, 1200, -2925, 1262, -3000, 1285, -3040, 1320, -3055, 1290, -3075, 1262], [-3965, 1500, -3835, 1500, -3835, 1530, -3930, 1600, -3965, 1600]];
