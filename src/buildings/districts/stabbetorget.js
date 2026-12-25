// Stabbetorget: the slab of seven storeys with its yellow and brown balconies, and the shops under a barrel roof beside it (T56).
// Which floor a balcony is on, and where along the wall, is read off the city's aerial photo of 2025; colours of the lower ones, windows and render after a photo in the city museum's programme
// (docs/reference/kalltorp.md, "Stabbetorget"). The northern side, and the balconies' colours higher up, are a guess.
import { LAMELLA, MODERN } from '../styles.js';
import { box } from './rosendal.js';

const YELLOW = '#cf9f2e', BROWN = '#4b382f', RENDER = '#b7ad99', DARKER = '#8d7a62';
const LONG = 39, WINDOW = 1.35, floor = (k) => 3.5 + 2.75 * (k - 1); // m: length of the slab; height of a window; floors 1 to 6 over the shops
/** Metres from the western corner to a balcony, the floors that have one there, and which of those are brown. */
const BALCONIES = [[2.6, [1, 2, 3, 4, 5, 6], [1]], [7.7, [2, 4, 6], []], [12.5, [1, 3, 5], [3]], [14.9, [2, 4, 6], [6]], [21.4, [2, 4, 6], [2]], [24, [1, 3, 5], [3, 5]], [28.5, [2, 4, 6], [4]], [33.6, [1, 2, 3, 4, 5, 6], []]];
const pane = (u, w, win, k, up = 0.85) => ({ u, w, win, y: [floor(k) + up, floor(k) + up + WINDOW] });
const south = [1, 2, 3, 4, 5, 6].flatMap((k) => [
  ...BALCONIES.flatMap(([u, on, brown]) => (on.includes(k) ? [{ ...pane(u - 0.3, 2.1, 2, k), y: [floor(k) + 0.1, floor(k) + 2.2] }, { balcony: brown.includes(k) ? BROWN : YELLOW, u, w: 1.8, y: floor(k), deep: 1.1 }] : [pane(u + 0.2, 1.35, 1, k)])),
  ...[5.2, 10.1, 17.6, 19.4, 26.6, 31.1, 36.4].map((u) => pane(u, 1.35, 1, k)),
]);
const north = [1, 2, 3, 4, 5, 6].flatMap((k) => Array.from({ length: 12 }, (_, i) => pane(1.6 + i * 3.15, i % 3 === 1 ? 1 : 1.7, i % 3 === 1 ? 1 : 2, k)));
const attic = [0, 1, 2, 3].map((i) => ({ u: 0.8 + i * 9.4, w: 9.2, win: 8, y: [20.3, 21.4] })); // the band of windows below the roof

const slab = {
  style: LAMELLA, walls: [RENDER], blind: 1, gable: RENDER, plain: 1, fresh: 1, roof: 'flat', felt: '#5fa585', cap: '#7fae98', noPlant: 1, works: [box(4788, -896.5, 6, 4, 2)],
  terrace: { unit: LONG, alike: 1, white: '#efeee9', fronts: [{ to: [-0.07, -1], parts: [...south, ...attic] }, { to: [0.07, 1], parts: north }] },
  shop: { to: [[-0.07, -1], [0.07, 1]], h: 2.8, canopy: '#3f6a5c', portal: null },
};

/** Strips of a barrel roof between two long sides, [x, z] of the ends of each: `rise` metres over the walls. */
const barrel = ([a, b], [d, c], rise, skin, n = 10) => Array.from({ length: n }, (_, i) => {
  const high = (k) => Math.sin(Math.acos(Math.abs(1 - (2 * k) / n)) || 0) * rise, at = (p, q, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n];
  const [low, top] = [high(i), high(i + 1)];
  return { at: [...at(a, d, i), ...at(b, c, i), ...at(b, c, i + 1), ...at(a, d, i + 1)], skin, walls: Math.max(0.02, Math.min(low, top)), rise: Math.abs(top - low), ridge: top > low ? 1 : 0 };
});
const shops = {
  style: MODERN, walls: ['#96523f'], brick: 1, blind: 1, gable: '#96523f', roof: 'flat', felt: '#4c5650', cap: '#5f8f7c', noPlant: 1,
  shop: { to: [[-1, -0.17]], h: 2.5, canopy: '#3f6a5c', portal: null },
  // The barrel along the square, and one slope up to the street behind it
  works: [...barrel([[4798.8, -884], [4804.3, -850.6]], [[4812.4, -882.8], [4818.4, -850.6]], 1.9, 'dark'), { at: [4805, -847, 4822.6, -847, 4823, -829.8, 4805.7, -829.8], skin: 'slate', walls: 0.2, rise: 1.3, ridge: 1 }],
};

export const HOUSES = [[4790.3, -890.7, slab], [4811.7, -856.9, shops]];
