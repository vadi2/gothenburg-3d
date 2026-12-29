// The dance floor by Kvillebäcken: bows of colour on the paving, without walls or a roof. The map had it as a house.
// Read off the city's aerial photo of 2025 to about 0.3 m; the order from west to east is purple, blue, green, yellow, orange, red.
const Z0 = -1882.5, Z1 = -1869.7, MID = -1876.3, BOW = 1.9; // its two ends, and how far the bows swing west of them in the middle
/** The line `x` metres east at the ends of the floor, from north to south. */
const bow = (x) => Array.from({ length: 13 }, (_, i) => { const z = Z0 + ((Z1 - Z0) * i) / 12, t = (z - MID) / 6.4; return [x - BOW * Math.max(0, 1 - t * t), z]; });
const stripe = (kind, from, to) => [kind, [...bow(from), ...bow(to).reverse()]];

export const DANCE_FLOOR = [
  ['stone', [[-981, -1883], [-967, -1883], [-967, -1868], [-981, -1868]]],
  stripe('dancepurple', -977.1, -976.4), stripe('blue', -976.4, -974.6), stripe('green', -974.6, -972.6),
  stripe('yellow', -972.6, -970.9), stripe('orange', -970.9, -969.6),
  ['playred', [...bow(-969.6).filter(([, z]) => z > -1880.6 && z < -1871.4), [-969.7, -1871.4], [-969.7, -1880.6]]], // cut off straight in the east
];
