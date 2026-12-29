// The yards of the six red blocks at Beryllgatan, x -4880 to -4600, z 5420 to 5720, off the city's aerial photo of 2025 (T70): paths, beds under the windows, sand to play on, places to sit. The hedges there are the city's survey's (far-hedges.json).
import { ALONG, BEDS, at, box, everywhere, laid } from '../beryllgatan-blocks.js';

const SAND = '#bfa58a', SOIL = '#5d5243', SLABS = '#83756a';
const WAY = 1.7; // m: how wide the winding path is
const ACROSS = Math.atan2(-ALONG[0], -ALONG[1]); // how a thing is turned that stands across the yard, radians

/** The path round the yard, up to the walls and on under the beds, whose edge would else be open below, with its two places for tables; behind the house: the path along its northern side and the ways from it to the doors, two of them on under the raised corner. */
const PATHS = [
  [
    [0, 0], [62.5, 0], [62.5, 4.4], [71, 4.4], [71, 8.2], [62.5, 8.2], [62.5, 7.8], // along the northern wing, and out
    [15.3, 7.8], [15.3, 13.5], [5.7, 13.5], [5.7, 26.2], [15.3, 26.2], [15.3, 34.2], [65, 34.2], [65, 37.3],
    [54.5, 37.3], [54.5, 39.1], [52.7, 39.1], [52.7, 37.3], [38.5, 37.3], [38.5, 39.1], [36.7, 39.1], [36.7, 37.3], [22.6, 37.3], [22.6, 39.1], [20.8, 39.1], [20.8, 37.3], [6.9, 37.3], [6.9, 39.1], [5.1, 39.1], [5.1, 37.3], // to the doors of the southern wing
    [0, 37.3],
  ],
  [[-23.8, -21], [-20.8, -21], [-20.8, -13.9], [-14.3, -13.9], [-14.3, -12.1], [-20.8, -12.1], [-20.8, 1.1], [-14.3, 1.1], [-14.3, 2.9], [-20.8, 2.9], [-20.8, 51.7], [2, 51.7], [2, 53.4], [-23.8, 53.4]],
  [[-14.7, -14], [-0.3, -14], [-0.3, -6.5], [-6.45, -6.5], [-6.45, 4.4], [-14.7, 4.4]], // under the raised corner
];

/** Each yard's own: the middle of the path that winds up from the southern one, its sand, the brown places between hedges, and what stands on the sand: sort, u, v. */
const OWN = [
  { way: [[54.5, 34.3], [54.6, 28], [55.8, 24], [57.2, 20.7]], sand: [box(9, 13.7, 15.8, 26), box(27, 17.7, 35.3, 26.7)], slabs: [box(48.8, 11, 54.5, 18)], play: [['tower', 11.8, 21.5], ['swings', 31, 22.2]] },
  { way: [[54.5, 34.3], [54.6, 28], [55.8, 24], [57.2, 20.7]], sand: [[[9, 13.7], [15.5, 13.7], [15.5, 13], [24, 13], [24, 25], [15.5, 25], [15.5, 26], [9, 26]]], slabs: [box(42.2, 17.9, 47.4, 23.1), box(48.8, 11, 54.5, 18)], play: [['tower', 11.8, 21.5], ['swings', 19, 18.5]] },
  { way: [[54.8, 34.3], [55.2, 27], [56.7, 23], [58, 20.7]], sand: [[[9, 13.7], [15.5, 13.7], [15.5, 15], [23.4, 15], [23.4, 24], [15.5, 24], [15.5, 26], [9, 26]]], slabs: [box(48.4, 12.6, 53, 18.2)], play: [['tower', 11.8, 21.5], ['swings', 19.5, 18.8]] },
  { way: [[54.2, 34.3], [54.2, 30], [55.2, 25], [57.4, 20.2]], sand: [[[9, 13.7], [15.5, 13.7], [15.5, 17], [24, 17], [24, 26], [9, 26]]], slabs: [box(33.4, 18, 38.8, 23), box(49, 13.4, 54.8, 18)], play: [['tower', 11.8, 22], ['swings', 19.5, 21.5]] },
  { way: [[54.6, 34.3], [55.8, 28], [57, 23.5], [58.2, 20]], sand: [[[9, 13.7], [15.5, 13.7], [15.5, 14.6], [24, 14.6], [24, 24], [15.5, 24], [15.5, 26], [9, 26]]], slabs: [box(49, 12.9, 55, 18.4), box(48.4, 20, 53.7, 25.5)], play: [['tower', 11.8, 21.5], ['swings', 19.5, 18.5]] },
  { way: [[54.6, 34.3], [54.6, 29], [56.4, 24], [58, 20.2]], sand: [box(14.5, 8.6, 21.5, 13.2), box(9, 23.5, 17.4, 29.4)], slabs: [box(46.6, 10.8, 55, 18), Array.from({ length: 12 }, (_, i) => [31 + 3.4 * Math.cos((i * Math.PI) / 6), 20 + 3.4 * Math.sin((i * Math.PI) / 6)])], play: [['tower', 18, 10.9], ['rocker', 12.5, 26.5]] },
];

/** Where that path goes: past the corner of the place between the hedges to the garden house, on under its walls, and to its northern side as well. The houses of the first three yards stand nearer. */
const garden = (n) => {
  const { way } = OWN[n], [u, v] = way.at(-1), near = n < 3, wall = near ? 60.6 : 64.7, door = near ? 63.5 : 67.5;
  return [
    [...way.map(([a, b]) => [a - WAY / 2, b]), ...way.map(([a, b]) => [a + WAY / 2, b]).reverse()],
    [[55, 16.8], [wall, near ? 18.2 : 18.8], [wall, near ? 22.4 : 20.4], [u - WAY / 2, v + 0.5]],
    box(door, 7.7, door + 1.4, 15.2),
  ];
};
/** The way from the north to the place between the hedges: how far, m. In the third yard a tree's crown hides it in the photo. */
const PLACE = [11.1, 11.1, 0, 13.5, 13, 11.1];
const others = (n) => [...(PLACE[n] ? [box(53, 7.7, 54.8, PLACE[n])] : []), ...(n > 2 ? [box(-30, -12.5, -23.7, 3.2)] : [])]; // and the asphalt before the next block, behind the last three

export const YARDS = everywhere((n) => [...PATHS, ...garden(n), ...others(n)].map((ring) => [laid(n, ring)]));
export const COURTS = everywhere((n) => [[BEDS, SOIL], [OWN[n].sand, SAND], [OWN[n].slabs, SLABS]].flatMap(([rings, colour]) => rings.map((ring) => [colour, laid(n, ring)])));

/** On the sand, and at each end of it two tables with benches. */
export const PLAY = everywhere((n) => [
  ...OWN[n].play, ...[10.6, 29].filter((v) => n < 5 || v < 20).flatMap((v) => [['greenTable', 11, v], ['greenTable', 13.6, v]]),
].map(([sort, u, v], i) => [sort, ...at(n, u, v), ACROSS, 0.35 + 0.1 * n, (n + i) % 3]));
