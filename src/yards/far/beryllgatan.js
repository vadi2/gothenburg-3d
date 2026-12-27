// The yards of the six red blocks at Beryllgatan, x -4880 to -4600, z 5420 to 5720, off the city's aerial photo of 2025 (T70): paths, beds under the windows, sand to play on, places to sit. The hedges there are the city's survey's (far-hedges.json).
// The blocks are alike but for the play things, so all of it is drawn once and set down six times. In a block's own metres: u along its two wings, from the inner corner under the raised house, v across the yard to the other wing.
const BLOCKS_AT = [[-4668.3, 5436.5], [-4745.6, 5487.8], [-4822.9, 5538.9], [-4656.2, 5539.1], [-4733.6, 5590.3], [-4810.8, 5641.6]]; // those corners, x east and z south
const ALONG = [0.5502, 0.835]; // which way u runs; v is a quarter turn to the right of it, to the south-west
const TURN = (Math.atan2(-ALONG[1], ALONG[0]) * 180) / Math.PI; // the same in degrees, 0 east and 90 north
const SAND = '#bfa58a', SOIL = '#5d5243', SLABS = '#83756a', SHRUBS = ['#4f6236', '#66703c', '#6f6a48', '#5a5b3a'];

const at = (n, u, v) => [BLOCKS_AT[n][0] + u * ALONG[0] - v * ALONG[1], BLOCKS_AT[n][1] + u * ALONG[1] + v * ALONG[0]].map((m) => Math.round(m * 10) / 10);
const laid = (n, ring) => ring.map(([u, v]) => at(n, u, v));
const box = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const everywhere = (make) => BLOCKS_AT.flatMap((_, n) => make(n));

/** The path round the yard, up to the walls and the beds, with its two places for benches; behind the house: the path along its northern side and the ways from it to the doors. */
const PATHS = [
  [
    [0, 0], [8.5, 0], [8.5, 4], [21, 4], [21, 0], [24, 0], [24, 4], [37, 4], [37, 0], [40, 0], [40, 4], [52, 4], [52, 0], [55.5, 0], [55.5, 4], [62.5, 4], [62.5, 4.8], [71, 4.8], [71, 7.8], // under the northern wing, and out
    [15.3, 7.8], [15.3, 13.5], [5.7, 13.5], [5.7, 26.2], [15.3, 26.2], [15.3, 34.2], [53.6, 34.2], [53.6, 18.8], [55.4, 18.8], [55.4, 34.2], [65, 34.2], [65, 37.3],
    [54.5, 37.3], [54.5, 39.1], [52.7, 39.1], [52.7, 37.3], [38.5, 37.3], [38.5, 39.1], [36.7, 39.1], [36.7, 37.3], [22.6, 37.3], [22.6, 39.1], [20.8, 39.1], [20.8, 37.3], [6.9, 37.3], [6.9, 39.1], [5.1, 39.1], [5.1, 37.3], // to the doors of the southern wing
    [2.2, 37.3], [2.2, 30], [0, 30], [0, 26], [2.2, 26], [2.2, 14], [0, 14], [0, 10], [2.2, 10], [2.2, 4.5], [0, 4.5],
  ],
  [[-23.8, -21], [-20.8, -21], [-20.8, -13.9], [-16.3, -13.9], [-16.3, -12.1], [-20.8, -12.1], [-20.8, 1.1], [-14.3, 1.1], [-14.3, 2.9], [-20.8, 2.9], [-20.8, 51.7], [2, 51.7], [2, 53.4], [-23.8, 53.4]],
];
const BEDS = [[8.5, 21], [24, 37], [40, 52], [55.5, 62.5]].map(([u0, u1]) => box(u0, 0, u1, 4)).concat([[4.5, 10], [14, 26], [30, 37.3]].map(([v0, v1]) => box(0, v0, 2.2, v1)));

/** Each yard's own: its sand, the brown places between hedges, and what stands on the sand: sort, u, v. */
const OWN = [
  { sand: [box(9, 13.7, 15.8, 26), box(27, 17.7, 35.3, 26.7)], slabs: [box(48.8, 11, 54.5, 18)], play: [['tower', 11.8, 21.5], ['swings', 31, 22.2]] },
  { sand: [[[9, 13.7], [15.5, 13.7], [15.5, 13], [24, 13], [24, 25], [15.5, 25], [15.5, 26], [9, 26]]], slabs: [box(42.2, 17.9, 47.4, 23.1), box(48.8, 11, 54.5, 18)], play: [['tower', 11.8, 21.5], ['swings', 19, 18.5]] },
  { sand: [[[9, 13.7], [15.5, 13.7], [15.5, 15], [23.4, 15], [23.4, 24], [15.5, 24], [15.5, 26], [9, 26]]], slabs: [box(48.4, 12.6, 53, 18.2)], play: [['tower', 11.8, 21.5], ['swings', 19.5, 18.8]] },
  { sand: [[[9, 13.7], [15.5, 13.7], [15.5, 17], [24, 17], [24, 26], [9, 26]]], slabs: [box(33.4, 18, 38.8, 23), box(49, 13.4, 54.8, 18)], play: [['tower', 11.8, 22], ['swings', 19.5, 21.5]] },
  { sand: [[[9, 13.7], [15.5, 13.7], [15.5, 14.6], [24, 14.6], [24, 24], [15.5, 24], [15.5, 26], [9, 26]]], slabs: [box(49, 12.9, 55, 18.4), box(48.4, 20, 53.7, 25.5)], play: [['tower', 11.8, 21.5], ['swings', 19.5, 18.5]] },
  { sand: [box(14.5, 8.6, 21.5, 13.2), box(9, 23.5, 17.4, 29.4)], slabs: [box(46.6, 10.8, 55, 18), Array.from({ length: 12 }, (_, i) => [31 + 3.4 * Math.cos((i * Math.PI) / 6), 20 + 3.4 * Math.sin((i * Math.PI) / 6)])], play: [['tower', 18, 10.9], ['rocker', 12.5, 26.5]] },
];

export const YARDS = everywhere((n) => PATHS.map((ring) => [laid(n, ring)]));
export const COURTS = everywhere((n) => [[BEDS, SOIL], [OWN[n].sand, SAND], [OWN[n].slabs, SLABS]].flatMap(([rings, colour]) => rings.map((ring) => [colour, laid(n, ring)])));
/** Shrubs in the beds, no two alike. */
export const HEAPS = everywhere((n) => BEDS.flatMap(([[u0, v0], , [u1, v1]], bed) => {
  const wide = u1 - u0 > v1 - v0, long = wide ? u1 - u0 : v1 - v0, count = Math.floor(long / 2);
  return Array.from({ length: count }, (_, i) => {
    const luck = Math.abs(Math.sin((n * 7 + bed) * 12.9 + i * 4.1)), s = ((i + 0.5) / count) * long, [u, v] = wide ? [u0 + s, v0 + 2.2 + luck] : [u0 + 1.3, v0 + s];
    return [...at(n, u, v), (wide ? 0.7 : 0.55) + 0.25 * luck, 0.55 + 0.2 * luck, 0.7 + 0.6 * luck, Math.round(luck * 180), SHRUBS];
  });
}));
/** Two benches at each end of the play yard. */
export const BLOCKS = everywhere((n) => [[11, 10.6], [13.6, 10.6], [11, 29], [13.6, 29]].filter(([, v]) => n < 5 || v < 20).map(([u, v]) => [...at(n, u, v), 0.45, 1.8, 0.45, TURN, '#7a5c43']));
export const PLAY = everywhere((n) => OWN[n].play.map(([sort, u, v], i) => [sort, ...at(n, u, v), ((TURN + 90) * Math.PI) / 180, 0.35 + 0.1 * n, (n + i) % 3]));
