// The playground on Lindholmstorget (T46), after the city's aerial photo of 2025 (CC0), to about half a metre; what stands there after docs/reference/lindholmen-wooden-streets.md.
// The photo shows where each thing is, but of some only a shadow: that the low ones on the sand are logs and stumps is said by that report.
import { placesOf } from './skar-play.js';

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. What comes later lies on top. */
export const LINDHOLMSTORGET_GROUND = [
  ['asphalt', [[-2133.4, 165.4], [-2130, 166.4], [-2104.2, 184.4], [-2110.4, 197.6], [-2123.6, 193.6], [-2130.4, 192.6], [-2131.6, 175]]], // the open place in the corner of the two streets
  // An oval of sand in reddish gravel: that is all the sand there is.
  ['redgravel', [[-2125.2, 200.2], [-2111.9, 201.6], [-2111.9, 206], [-2110.4, 207], [-2107, 206.2], [-2105, 205.4], [-2104.8, 207.8], [-2112, 208.8], [-2114.6, 212.4], [-2115.2, 224], [-2115.4, 236.6], [-2125, 237], [-2126, 222], [-2128, 212], [-2127.6, 203.2]]],
  ['sand', Array.from({ length: 20 }, (_, i) => [-2122 + 2.9 * Math.cos((i * Math.PI) / 10), 219.4 + 3.6 * Math.sin((i * Math.PI) / 10)])],
  ['green', Array.from({ length: 24 }, (_, i) => [-2120.9 + 5 * Math.cos((i * Math.PI) / 12), 208.5 + 5 * Math.sin((i * Math.PI) / 12)])], // rubber
  ['darkbark', [[-2111.8, 203], [-2110.8, 200.6], [-2109.3, 199.5], [-2105.5, 200.8], [-2106.2, 204.4], [-2107.8, 206.4], [-2110.4, 206.6]]],
];

/** [x, z, how far they reach, [[sort, x, z, rot, luck, paint]]], see play-models.js. */
const PLACES = [[-2115, 219, 40, [
  ['tower', -2121.6, 207.6, 0.8, 0.5, 3], ['logs', -2122.3, 218.6, 0.3, 0.3, 3], ['logs', -2121.2, 226.4, 1.4, 0.6, 3], ['poles', -2121.2, 231.6, 1.35, 0.4, 3],
  ['greenTable', -2108.2, 215.2, 0.5, 0.4, 3], ['greenTable', -2104.9, 226.8, -0.4, 0.7, 3], ['greenBench', -2101.6, 206.6, -1.4, 0.4, 3],
  ['logs', -2099.8, 218.2, -0.95, 0.8, 3], ['logs', -2097.4, 221.8, -0.95, 0.2, 3], ['logs', -2119.4, 249.2, 0.97, 0.5, 3],
]]];
export const lindholmstorgetPlay = (ctx) => placesOf(ctx, PLACES);

/** Bushes: from, to, how wide and how high, m. The first are the belt along the street, open at the two footways and the small building. */
export const LINDHOLMSTORGET_BUSHES = [
  [[-2134.6, 182], [-2134, 191.4], 5.4, 1.9], [[-2131.8, 206], [-2130.6, 213], 5, 1.7], [[-2130.8, 214.5], [-2130.2, 221], 4.6, 1.8], [[-2129.6, 230], [-2129, 236], 4.6, 1.8],
  [[-2123.4, 198], [-2116, 199], 3, 0.8], [[-2113, 210], [-2113, 211.4], 1.6, 1.2], [[-2112.4, 214.6], [-2112.4, 215.8], 1.4, 1.1], [[-2110.1, 221], [-2110, 223], 1.4, 1.2],
  [[-2104, 233], [-2096, 230], 4, 1.6], [[-2110, 240], [-2101, 243], 5, 1.7], [[-2093.6, 226], [-2096.4, 233], 3, 1.6],
];
