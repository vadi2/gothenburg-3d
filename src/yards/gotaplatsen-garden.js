// The garden on the terrace beside the stairs of the art museum on Götaplatsen (T46), after the city's aerial photo of 2025 (CC0), to about half a metre: gravel with a glass house, thick shrubs round it
// and rows of small round bushes. What grows there and how high it is, is a guess. Metres, x east and z south.
const GARDEN = [[813, 1123.6], [817.6, 1129.4], [823.8, 1138.6], [812.4, 1147.2], [803.4, 1133]];

/** The gravel, which features/landmarks-city/gotaplatsen.js lays on its paving: the ground of the city has a hole there. */
export const TERRACE_GARDEN = GARDEN;
/** Nothing is planted there by chance. */
export const TERRACE_GARDEN_KEPT = [GARDEN];
/** For gardens.js: list, x, z, turn, luck. */
export const TERRACE_GARDEN_THINGS = [['greenhouse', 812.1, 1132.3, 0.585, 0.5]];

// x, z, how wide, how high
const THICK = [
  [805.2, 1131.6, 2.2, 1.3], [806.8, 1130.2, 2.4, 1.6], [808.6, 1128.8, 2.4, 1.4], [810.2, 1127.6, 2.2, 1.7], [812, 1126, 2.4, 1.5], [813.4, 1125.2, 1.8, 1.3], // towards the square
  [816.8, 1126.8, 1.9, 1.2], [817, 1129.6, 2.2, 1.5], [818.8, 1131.2, 1.7, 1.1], [815, 1130, 2, 1.3], [815.8, 1131.4, 1.5, 0.9], // behind the glass house
  [805.6, 1135, 1.7, 0.9], [807, 1137, 2, 1.1], [808.2, 1138.8, 1.8, 1], // towards the stairs
  [810.6, 1142.4, 2, 1.2], [812, 1143.8, 2.3, 1.4], [813.8, 1143, 2.2, 1.3], [812.6, 1145.6, 2, 1.3], [815.4, 1142, 1.8, 1.1], // in the southern corner
];
const ROUND = [[816.4, 1132.8], [819.6, 1133], [820.4, 1134.5], [818.4, 1135.4], [817.4, 1134], [821.2, 1136.2], [819.8, 1137.6], [821.2, 1138.8], [817.8, 1138.2], [819.2, 1140.2], [815.4, 1135.4], [815.2, 1137], [816.6, 1136.8],
  [809.6, 1136.4], [811.2, 1138.4], [812.8, 1139], [810, 1140.4], [814.4, 1140.6], [815.8, 1139.4]].map(([x, z], i) => [x, z, 0.8 + 0.25 * ((i * 0.618) % 1), 0.7]);
/** What seen-courts.js plants. */
export const TERRACE_GARDEN_SHRUBS = [...THICK, ...ROUND].map(([x, z, wide, h], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h, luck: (i * 0.382) % 1 }));
