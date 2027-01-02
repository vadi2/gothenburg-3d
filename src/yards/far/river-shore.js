// The shore of the river north of Marieholm (T74): the basin with floating houses and ships by the long hall, (1550, -2940), the wooden quay before the open containers, (1930, -3240), and the field of dry grass by the hire yard, (1995, -4030).
// Places, sizes and colours off the city's aerial photo of 2025 (CC0), m, x east and z south; the floating things lie up to 6 m further out than there, as the game's quay does; heights, and what walls and decks look like from the side, are a guess. src/yards/far.js says what is read here. docs/reference/marieholm.md.
import { way } from '../far-yards-plan.js';
import { beam, between, heading, wall } from '../full-yards.js';

const WATER = -1.5; // m: how far the water lies below the ground there
const DECK = '#8d857b', HULL = '#2f3b38', WHITE = '#dfe2df', SLATE = '#5d666e', CREAM = '#d9d2b4', GREEN = '#7f9c8a', GLASS = '#33414a', WALLS = '#8a7460', GREY = '#9aa0a3';

/** Places along and across a thing that lies from x0, z0 to x1, z1: u from its middle towards the second end, v to the right of it. */
const aboard = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), c = (x1 - x0) / l, s = (z1 - z0) / l; return { l, turn: heading(x0, z0, x1, z1), at: (u, v) => [(x0 + x1) / 2 + u * c - v * s, (z0 + z1) / 2 + u * s + v * c] }; };
/** A hull from its stern to its bow, both round, the bow the more pointed: slices as wide as the ship is there, the deck on them, and the rail. */
const hull = (line, wide, high, colour, deck) => {
  const { l, turn, at } = aboard(...line), n = Math.max(7, Math.round(l / 1.6)), d = l / n;
  return Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * 2 - 1, w = wide * (1 - Math.abs(t) ** (t < 0 ? 5 : 3.2)) ** 0.6, [x, z] = at((t * l) / 2, 0), up = 0.35 * Math.abs(t) ** 3; // it rises towards both ends
    return [[x, z, d + 0.02, w, high + up + 0.3, turn, colour, WATER - 0.3], [x, z, d + 0.02, Math.max(0.2, w - 0.35), 0.04, turn, deck, WATER + high + up]];
  }).flat();
};
/** What stands on a deck: from u0 to u1 along it and v0 to v1 across, walls `high` m from `floor` over the water, glass all round between, a roof that juts out. */
const cabin = (line, [u0, u1, v0, v1], floor, high, walls, roof, out = 0.3) => {
  const { turn, at } = aboard(...line), [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2), long = u1 - u0, wide = v1 - v0, foot = WATER + floor;
  return [[x, z, long, wide, high, turn, walls, foot], [x, z, long * 0.86, wide + 0.06, 0.9, turn, GLASS, foot + high - 1.5], [x, z, long + 0.06, wide * 0.7, 0.9, turn, GLASS, foot + high - 1.5], [x, z, long + 2 * out, wide + 2 * out, 0.18, turn, roof, foot + high]];
};
/** A float with its deck. */
const float = (line, wide) => { const { l, turn, at } = aboard(...line), [x, z] = at(0, 0); return [[x, z, l, wide, 0.75, turn, '#55585a', WATER - 0.3], [x, z, l + 0.1, wide + 0.1, 0.1, turn, DECK, WATER + 0.45]]; };
/** A floating house: where its float lies and how wide it is, and its cabins. */
const house = (line, wide, ...cabins) => [...float(line, wide), ...cabins.flatMap(([box, high, walls, roof]) => cabin(line, box, 0.55, high, walls, roof))];
/** A small boat, its bow at the second end. */
const boat = (line, wide, colour = WHITE) => [...hull(line, wide, 0.7, colour, '#a9a397'), ...cabin(line, [-0.6, 1, -wide * 0.3, wide * 0.3], 0.7, 0.7, colour, colour, 0.02).filter((_, i) => i !== 1 && i !== 2)];

const SHIP = [1629.7, -2917.9, 1595.7, -2927.7], BARGE = [1550.1, -2940.1, 1525.7, -2946.9];
/** The wooden quay: its edge by the river, from the north, and the one by the yard. */
const EDGE = [[1944.8, -3283], [1935.6, -3256], [1918.3, -3204], [1911.8, -3184.4]], INNER = [[1945.8, -3283], [1953.6, -3282.6], [1943.9, -3253.4], [1926.8, -3202], [1919.6, -3182]];
const QUAY = [...EDGE, ...[...INNER].reverse()];
/** The wet hollow in the field, with coarse, darker tufts: from the west. */
const HOLLOW = [[1982, -4019], [1984.6, -4026], [1992, -4029.6], [2002, -4033], [2012, -4038.6], [2021, -4044.6], [2032, -4047.4], [2044, -4045.4], [2054, -4043]];

export const BLOCKS = [
  // Floating houses from the west: a grey one, one with a pale roof over its middle, one with a raft for a terrace; then the long grey roof on a ship, the barge, the white house; two more round the corner of the quay
  ...house([1477.3, -2956.1, 1489.3, -2952.7], 13, [[-5.6, 5.6, -6, 5.4], 3, WALLS, GREY]),
  ...house([1493.6, -2953.4, 1508, -2950], 9.4, [[-5.2, 6, -4.2, 2.2], 2.8, WALLS, SLATE], [[-1.8, 3.2, -4.3, 4.3], 3.4, '#c9c3ac', CREAM]), ...float([1508.4, -2949.6, 1512, -2948.8], 5),
  ...house([1510.9, -2950.6, 1523.9, -2947.2], 8.6, [[-6, 6, -4, 3.4], 3, '#4f5558', SLATE]), ...float([1512.3, -2943.6, 1520.9, -2941.4], 4.6),
  ...hull(BARGE, 7, 1.5, WHITE, GREY), ...cabin(BARGE, [-8.4, 7.4, -3, 3], 1.5, 2.6, GREY, SLATE), ...float([1535.9, -2936.4, 1542.9, -2934.8], 5.4),
  ...house([1556.6, -2939.5, 1572.2, -2935.3], 4.6, [[-7.4, 2.4, -2, 2], 2.6, WALLS, '#c29a5c'], [[3.4, 7.2, -1.9, 1.9], 2.4, GREY, GREY]),
  ...house([1575.9, -2932.1, 1593.9, -2927.3], 8.8, [[-8.4, 2, -3.9, 3.9], 4.2, '#d4d5cf', WHITE], [[4.4, 8.8, -1, 3.4], 2.6, '#d4d5cf', WHITE]),
  ...house([1635.6, -2930.6, 1639.4, -2943.4], 5.6, [[-6.4, 6.4, -2.7, 2.7], 3, '#4f5558', '#4c5a6b']), ...house([1640.6, -2955, 1648, -2953], 8.4, [[-3.6, 3.6, -3, 4], 3, WALLS, GREY]),
  // The ship, its long house and the wheelhouse behind it; small boats
  ...hull(SHIP, 7.2, 2, HULL, GREEN), ...cabin(SHIP, [-3.6, 10.8, -2.7, 2.7], 2, 2.3, CREAM, CREAM), ...cabin(SHIP, [-6.8, -4, -2, 2], 2, 3.6, WHITE, GREY),
  ...boat([1490.4, -2950, 1492, -2955.4], 2), ...boat([1500, -2945.4, 1495.6, -2946.6], 2, '#7a6f62'), ...boat([1524.6, -2939.6, 1526, -2943.4], 1.7), ...boat([1563.2, -2933, 1555.4, -2935.4], 2),
  ...[[1483, -2960.2, 1482, -2964.6], [1514.6, -2953.6, 1514, -2956.4], [1538, -2947, 1537, -2950], [1565.6, -2939.4, 1565, -2942.4], [1585.8, -2934, 1585.2, -2936.6]].map(([x0, z0, x1, z1]) => beam(x0, z0, x1, z1, 1.2, 0.1, DECK, -0.1)), // the ways on board
  // The wooden quay: piles and a beam along its edge, the low wall behind it, a cabin boat, grey frames and blue boxes on the yard
  ...EDGE.slice(1).flatMap(([x1, z1], i) => { const [x0, z0] = EDGE[i]; return [beam(x0, z0, x1, z1, 0.35, 0.35, '#5f554a', 0.05), ...between(x0, z0, x1, z1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.6)).map(([x, z]) => [x - 0.3, z + 0.1, 0.32, 0.32, 3.4, 18, '#5b5046', -3])]; }),
  ...wall(INNER.slice(1), 0.5, 0.25, '#a9a294'), ...boat([1934.6, -3260.4, 1937, -3268.6], 2.7),
  ...[[1945.4, -3252], [1944.8, -3249], [1944.2, -3246.4], [1949, -3251], [1942.4, -3240.6], [1943, -3237], [1945, -3235.6], [1947, -3233.4], [1940.6, -3232], [1939.6, -3229]].map(([x, z], k) => [x, z, 2.6, 1.6, 0.8 + 0.3 * (k % 3), 18, k % 2 ? '#8b9398' : '#7a848b']),
  ...[[1932, -3205], [1935, -3205.4], [1938.6, -3206], [1939.4, -3209.6], [1934, -3209]].map(([x, z], k) => [x, z, 2.4, 1.6, 1 + 0.2 * (k % 2), 18, k % 2 ? '#3d83a8' : '#8b9398']),
];

export const COURTS = [
  [DECK, QUAY],
  ['#6d6a4c', way(6.5, HOLLOW)], ['#6d6a4c', way(4, [[1979, -4013], [1981, -4002], [1986, -3993], [1981, -3979]])],
];
/** The joints between the planks' bays. */
export const LINES = between(0, 0, 1, 0, 24).slice(1, -1).map(([t]) => {
  const on = (edge) => { const k = Math.min(edge.length - 2, Math.floor(t * 3)), f = t * 3 - k, [a, b] = [edge[k], edge[k + 1]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  return ['#7a7168', way(0.14, [on(EDGE), on(INNER.slice(1))])];
});

/** Part of the quay lies over the water of the map. */
export const QUAYS = [QUAY];

/** Dry grass, greener than the straw of the photo, for the game has summer, from the yards to the river. */
export const BALLAST = [['#8b8058', [[1866, -4046], [1886, -4102], [1940, -4111], [2062, -4088], [2092, -4084], [2110, -4082], [2078, -4054], [2045, -3964], [2034.9, -3948], [2024.4, -3941.2], [2023.4, -3937.7], [2008, -3932], [1914, -3947], [1924, -4039], [1900, -4044]]]];
/** Willows in it. */
export const BUSHES = [
  [1896, -4062, 5], [1900, -4070, 4.5], [1910, -4076, 5], [1920, -4072, 4.5], [1914, -4054, 5.5], [1921, -4050, 5], [1906, -4050, 4], [1941, -4046, 5], [1946, -4044, 5], [1938, -4050, 4], [1984, -4070, 5.5], [1988, -4062, 6], [1984, -4056, 5.5], [1991, -4054, 5],
  [1964, -4076, 3], [1958, -4068, 3], [2032, -4060, 3], [2026, -4088, 4], [1984, -4098, 4], [2058, -4054, 4], [2060, -4066, 4.5], [2066, -4062, 4], [2052, -4026, 3.5], [2050, -4012, 3], [2034, -3980, 5], [2038, -3970, 4.5], [2026, -3966, 5], [2022, -3958, 4], [1990, -3986, 3.5], [1968, -4008, 2.5],
].map((bush) => [...bush, 'wild']);
