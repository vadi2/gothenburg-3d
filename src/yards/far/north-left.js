// What was still missing on the ground beyond the city's old northern edge (T65): the drives and the breaker's lorries at Tuvevägen, the asphalt between streets and yards near -896,-2776, the dry ditch and three drives in Tuve,
// the patios of the block in Backa Röd, the pergola of its neighbour, beams in a yard in Hökälla. Traced off the city's aerial photo of 2025 (CC0) to about a metre; the heights of fences, posts and beams are guesses.
const DRY = '#857b5e', BANK = '#5f5a3c', SLABS = '#96918a', BOARDS = '#8a4334', GREEN = '#3f7f66';

/** The drives before the red house and the corner of the yard south of its hedge; the asphalt between streets and yards; three drives by the villas. */
export const YARDS = [
  [[[-584, -3152], [-577.5, -3152], [-571, -3128.5], [-590.5, -3129.3], [-591, -3130.6], [-579, -3131.4], [-581.8, -3142.3], [-584, -3147]]],
  [[[-609, -3120.5], [-608, -3121], [-577, -3126.8], [-570.5, -3126.8], [-567, -3114], [-565, -3105], [-574.6, -3105], [-574.6, -3115.5], [-580, -3115.5], [-580, -3120.5]]],
  [[[-931, -2782], [-915, -2782], [-908, -2780.5], [-912, -2779], [-925, -2776.6], [-931, -2777]]],
  [[[-912, -2771.5], [-900, -2779.5], [-884.5, -2776.5], [-884.5, -2771]]],
  [[[-924, -2769.5], [-912, -2769], [-912, -2751], [-919, -2752.5], [-923.5, -2756]]],
  [[[-1911, -5108], [-1904.5, -5108], [-1904.5, -5094], [-1911, -5094]]],
  [[[-1901, -5096.5], [-1891.5, -5096.5], [-1891.5, -5091], [-1901, -5091]]],
  [[[-1899.5, -5087], [-1891, -5087], [-1891, -5077], [-1899.5, -5077]]],
];

export const KERBS = [[-580, -3143, -575, -3144, 1, 100], [-1907.6, -5100.5, -1907.6, -5105, 1, 100], [-1896.5, -5093.8, -1900, -5093.8, 1, 100]];
export const LORRIES = [[-580.3, -3125.6, -577.8, -3117, '#b5322c'], [-576.9, -3126.2, -573.8, -3117.8, '#b5322c']];

// The block's patios: in pairs along its eastern wall, m along it from its southern corner and out from it
const WALL = [242.7, -4023.1], ALONG = [0.457, -0.889], OUT = [0.889, 0.457], PAIRS = [18.2, 32.5, 47.5];
const from = (t, n) => [0, 1].map((i) => +(WALL[i] + t * ALONG[i] + n * OUT[i]).toFixed(2));

/** The two strips of dry grass along the ditch at Tuve and its bank; the patios; the paved bay under and beside the pergola. */
export const COURTS = [
  [DRY, [[-2025, -5041], [-2005, -5039], [-1988, -5036], [-1975, -5033.5], [-1960, -5032], [-1940, -5031.5], [-1925, -5035], [-1905, -5038], [-1905, -5033], [-1925, -5029], [-1940, -5026.5], [-1965, -5027], [-1985, -5029], [-2003, -5033.5], [-2025, -5036]]],
  [DRY, [[-2027, -5026], [-2000, -5024], [-1975, -5021], [-1950, -5019.5], [-1950, -5016.5], [-1975, -5017], [-2000, -5019.5], [-2027, -5021.5]]],
  [BANK, [[-2027, -5021.5], [-2000, -5019.5], [-1975, -5017], [-1950, -5016.5], [-1950, -5014.5], [-1975, -5015.5], [-2000, -5018], [-2027, -5020]]],
  [DRY, [[-2000, -5018], [-1975, -5015.5], [-1950, -5014.5], [-1930, -5014], [-1930, -5011], [-1955, -5010.5], [-1975, -5012], [-1998, -5014.5]]],
  ...PAIRS.map((t) => [SLABS, [from(t - 4.6, 0.1), from(t + 4.6, 0.1), from(t + 4.6, 3.6), from(t - 4.6, 3.6)]]),
  ['#a28f84', [[143.4, -4010.2], [144.8, -4013], [145.6, -4015.2], [148, -4016.2], [151, -4015], [153.3, -4012.6], [152.7, -4010.2], [150.2, -4010.6]]],
];

const fence = ([x, z], long, turn) => [x, z, long, 0.1, 1.2, turn, BOARDS];
const RAIL = '#e6e7e3', DARK = '#3d4643', CAGE = [[126.8, -4325.6, 141.7, -4325.6], [141.7, -4325.6, 141.7, -4316.2], [141.7, -4316.2, 124.5, -4316.2], [124.5, -4316.2, 124.5, -4325.6]];
export const BLOCKS = [
  ...PAIRS.flatMap((t) => [...[-4.6, 0, 4.6].map((k) => fence(from(t + k, 1.95), 3.3, -27.2)), ...[-3, 3].map((k) => fence(from(t + k, 3.6), 3.1, 62.8))]),
  // The pergola: bars over the bench, on four posts
  ...[0, 1, 2, 3, 4, 5].map((k) => [+(145.4 + k * 0.62).toFixed(2), +(-4013.6 - k * 0.22).toFixed(2), 0.12, 2.9, 0.14, -24, GREEN, 2.3]),
  ...[[145, -4012.4], [148.1, -4013.4], [145.9, -4015], [149, -4016]].map(([x, z]) => [x, z, 0.14, 0.14, 2.3, 0, GREEN]),
  // The pale green roof over the terrace of an L-shaped house in Backa
  [1008.4, -3603.6, 5.7, 3.1, 0.12, -12.8, '#a3c0b4', 2.4], [1010.9, -3602, 0.1, 0.1, 2.4, 0, '#e6e7e3'], [1005.5, -3603.2, 0.1, 0.1, 2.4, 0, '#e6e7e3'],
  // The white footbridge of the golf course: a rail and a bar at either side, on posts; its deck lies 0.7 m above the ground
  ...[-1, 1].flatMap((side) => { const at = (u) => [-1555 + 0.406 * u + side * 0.87, -4911.5 - 0.914 * u + side * 0.386].map((n) => +n.toFixed(2));
    return [...[1.7, 1.25].map((lift) => [...at(0), 9.2, 0.07, 0.07, 66, RAIL, lift]), ...[-4.55, -2.3, 0, 2.3, 4.55].map((u) => [...at(u), 0.07, 0.07, 1.75, 66, RAIL])]; }),
  // The cage of the school's ball court in Backa: boards below, two bars above them, a piece from post to post so that they follow the slope, open at its north-western corner
  ...CAGE.flatMap(([x0, z0, x1, z1]) => { const long = Math.hypot(x1 - x0, z1 - z0), turn = x0 === x1 ? 90 : 0, n = Math.round(long / 2.4), at = (k) => [x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n];
    return [...Array.from({ length: n }, (_, k) => at(k + 0.5)).flatMap((p) => [[...p, long / n, 0.06, 1, turn, DARK], ...[2, 2.95].map((lift) => [...p, long / n, 0.05, 0.05, turn, DARK, lift])]), ...Array.from({ length: n + 1 }, (_, k) => [...at(k), 0.08, 0.08, 3.1, turn, DARK])]; }),
];

/** Long beams on the ground beside the skips. */
export const TIMBER = [[-1525.5, -4110.6, 14, 0.7, 0.5, 2], [-1523.6, -4107.6, 11, 0.9, 0.5, -3]];
