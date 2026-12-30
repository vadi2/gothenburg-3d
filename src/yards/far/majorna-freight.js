// The freight quay east of the ferry terminal in Majorna (T39): trailers in painted bays along the water and in two rows behind, the containers beside them, and the red asphalt between.
// Traced on the city's aerial photo of 2025 (CC0): places and colours are its own, on that day.
const O = [-3063.5, 1240.5], ALONG = [0.818, -0.5753], IN = [0.5753, 0.818], TURN = 35.1;
/** m along the quay from its south-western end, m from the water → x, z. */
const at = (u, v) => [O[0] + ALONG[0] * u + IN[0] * v, O[1] + ALONG[1] * u + IN[1] * v].map((n) => +n.toFixed(2));
const box = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];

const WHITE = '#e2e3e1', PALE = '#c9c6bb', GREY = '#a5a49c', SAND = '#cfae62', YELLOW = '#dfba1e', PEACH = '#c9a078', BLUE = '#2b6fae', SKY = '#45a3c9', RUST = '#7d5247', SALMON = '#bd8370', PINK = '#b59c94', ORANGE = '#c98a35';
const LINE = '#c9c8c0', RED = '#857a78', LONG = 13.6;

/** Rows of bays: from and to, m along the quay; the end by the water and the one inland. */
const BAYS = [[42.5, 139, 1.6, 15.8], [157.5, 307, -1.4, 12.6], [13, 115.5, 33, 47.4], [120, 181, 31, 45.4], [203, 293, 30, 43.4], [10.5, 181, 48.6, 62.6]], BAY = 3.5;
export const LINES = BAYS.flatMap(([u0, u1, v0, v1]) => [
  ...Array.from({ length: Math.floor((u1 - u0) / BAY) + 1 }, (_, i) => [LINE, box(u0 + i * BAY - 0.09, v0, u0 + i * BAY + 0.09, v1)]), [LINE, box(u0, v1, u1, v1 + 0.2)],
]);
export const YARDS = [[[[8, 1.8], [139, 1], [140, 7], [156, 7], [157, -1.8], [310, -2.8], [308, 40], [290, 60], [262, 66], [180, 70], [8, 70]].map(([u, v]) => at(u, v))]];
export const COURTS = [[RED, box(12, 16.6, 157, 32.2)], [RED, box(157, 13.4, 306, 29.4)]];

/** m along the quay, m from the water to the end nearest to it, colour. The rear is towards the lane they are fetched from. */
const STANDING = [
  [59.2, 2.2, WHITE], [62.7, 2, YELLOW], [66.2, 2, PALE], [87.7, 1.7, SAND], [113, 1.3, YELLOW], [127.6, 1.2, WHITE], [218.7, -1.2, WHITE], [236.3, -1.2, WHITE], [239.7, -1.4, YELLOW], [246.6, -1.4, WHITE], [250.1, -1.6, SAND], [260.7, -1.8, YELLOW],
  [22.4, 34, SAND], [29.7, 33.3, WHITE], [33.1, 33.6, WHITE], [36.5, 32.9, SAND], [43.5, 33.1, WHITE], [46.9, 33.1, SAND], [54, 32.7, WHITE], [71.7, 32.6, GREY], [78.7, 32.1, SAND], [82.2, 32.2, YELLOW], [106.7, 31.9, GREY], [110, 31.8, YELLOW], [113.5, 31.8, WHITE],
  [134.7, 31.8, WHITE], [138.2, 31.8, SAND], [141.7, 31.3, SAND], [159.2, 31, WHITE], [162.7, 31.1, PALE], [166.1, 31.2, SAND], [169.6, 31.1, YELLOW],
  [192.6, 30.3, PEACH], [223.7, 29.4, RUST], [237.7, 27.9, WHITE], [244.4, 27.4, GREY], [272.4, 29.2, BLUE], [276, 29.5, SALMON], [279.5, 28.8, PALE], [19.2, 48.8, SAND], [33.2, 48.6, WHITE],
];
export const TRAILERS = STANDING.map(([u, v, colour]) => [...at(u, v), ...at(u, v + LONG), colour]);
export const LORRIES = [[...at(185.6, 31.6), ...at(185.6, 48.1), SKY, SKY]];

/** Containers and lorry bodies without wheels: m along the quay, m from the water, both of the middle; length; colour; whether they lie along the quay. */
const BODIES = [
  [143.7, 10.3, 6.3, WHITE], [146.5, 10.3, 6.3, PALE], [149.3, 10.3, 6.3, BLUE], [152.1, 10.3, 6.3, BLUE], [155.1, 10.3, 6.3, SKY], [195.9, 35, 9.2, WHITE], [199.1, 35, 9.2, PALE], [202.8, 35.5, 7.2, PINK], [233.9, 34.8, 6.3, ORANGE],
  [124, 50.2, 7.4, PALE], [127.5, 50.2, 7.4, PALE], [171.5, 54.6, 6.3, PALE], [185.2, 54.6, 9.2, GREY],
  ...[195.3, 204.2, 212, 227.4, 236.6, 244.5, 252.3, 260.8, 269.3].map((u, i) => [u, 45 - (u > 220 ? 0.4 : 0), 7.4, i === 1 ? PINK : WHITE, true]),
];
export const GOODS = BODIES.map(([u, v, long, colour, along]) => ['container', ...at(u, v), along ? TURN : TURN - 90, colour, long, 2.5]);
