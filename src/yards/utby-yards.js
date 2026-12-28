// Asphalt round the waste plant at Sävenäs and the works west of it, their bays, and the playing fields of Utby north of the river. Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south; what lies in the shadow of the plant is a guess.
// far-yards-plan.js takes yards and fields in, src/features/far-yards.js draws them (T56).
export const UTBY = [
  // Round the plant, from the works in the west to the car park at the edge of the city
  [[[4943, -2777], [4984, -2783], [5021, -2796], [5062, -2797], [5174, -2826], [5199, -2826], [5202, -2812], [5210.5, -2800], [5212, -2780], [5212, -2750], [5213, -2726], [5190, -2720], [5171, -2712], [5140, -2698], [5108, -2689], [5071, -2684], [5036, -2680], [5010, -2681], [4988, -2686],
    [4975, -2668], [4910, -2660], [4893, -2678], [4870, -2690], [4862, -2715], [4851, -2747], [4870, -2752], [4900, -2760], [4915, -2765]]],
  // Across the street: containers, scrap, the hall where ash is washed
  [[[4897, -2851], [4941, -2866], [4937, -2882], [5037, -2907], [5091, -2911], [5178, -2907], [5191, -2893], [5193.5, -2867], [5191, -2845], [5162, -2847], [5135, -2847], [5095, -2857], [5095, -2845], [5049, -2845], [5032, -2832], [4937, -2796], [4922, -2796], [4914, -2812]]],
  // Works north of the street, then their neighbours to the east
  [[[4500, -2762], [4554, -2766], [4577, -2782], [4579, -2795], [4637, -2801], [4706, -2814], [4721, -2799], [4733, -2778], [4737, -2741], [4687, -2712], [4665, -2703], [4602, -2682], [4591, -2682.5], [4557, -2670.5], [4540, -2662], [4500, -2649]]],
  [[[4738.5, -2783], [4756, -2801], [4771, -2806], [4807, -2814.5], [4833, -2820], [4840, -2799], [4829, -2762], [4806, -2757], [4790, -2750], [4771, -2756], [4756, -2757], [4741, -2752]]],
  // South of the street: round the pale hall, the car park and the yard at the end of the long one, and round the brick one
  [[[4500, -2625], [4555, -2645], [4607, -2662], [4618, -2653], [4625, -2628], [4640, -2590], [4650, -2560], [4600, -2565], [4500, -2585]]],
  [[[4700, -2682], [4750, -2699], [4796, -2705], [4800, -2666], [4808, -2653], [4758, -2632], [4708, -2645]]],
  [[[4812, -2725], [4836, -2742], [4846, -2735], [4858, -2700], [4845, -2680], [4828, -2690]]],
];

/** As ROWS in far-yards-plan.js. */
export const UTBY_ROWS = [
  [5182, -2793, 5184.7, -2766, 11, 6, 90], [5190.5, -2794, 5206, -2795.7, 7, 96, 80], [5192, -2782, 5207.5, -2783.7, 7, 96, 80], [5189, -2765, 5206, -2767, 8, 96, 90], // the plant's
  [5172.5, -2890, 5175.5, -2863, 12, 6, 90], [5187, -2889, 5190, -2868, 9, 6, 90],
  [4773, -2801, 4806, -2809.5, 13, 105, 80], [4741.8, -2776, 4746.5, -2757, 8, 15, 70],
  [4561.7, -2676, 4585, -2686, 10, 108, 80], [4557.5, -2689, 4574, -2694, 7, 108, 90],
  [4784.5, -2700, 4790.5, -2681, 8, 15, 90], [4763, -2695.5, 4772, -2698, 4, 105, 90], [4766, -2685, 4778.5, -2689, 5, 105, 90],
];

/** The lines of a pitch with these corners: the edge and the one across the middle, each `wide`. */
function lines([a, b, c, d], wide) {
  const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), long = Math.hypot(b[0] - a[0], b[1] - a[1]), deep = Math.hypot(d[0] - a[0], d[1] - a[1]);
  const at = (s, t) => mix(mix(a, b, s / long), mix(d, c, s / long), t / deep), field = (s0, t0, s1, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], IN = 4;
  const L = long - IN, D = deep - IN, mid = long / 2;
  return [field(IN, IN, L, IN + wide), field(IN, D - wide, L, D), field(IN, IN, IN + wide, D), field(L - wide, IN, L, D), field(mid, IN, mid + wide, D)];
}
const TURF = [[4919, -3129], [5027.5, -3146.7], [5038, -3079.6], [4929.6, -3061]];

/** As COURTS there: colour, outline. */
export const UTBY_FIELDS = [
  ['#3f7350', TURF], ...lines(TURF, 0.25).map((ring) => ['#d5d8d0', ring]),
  ['#5f7036', [[5029.6, -3156], [5131.7, -3181], [5145, -3099.6], [5039.4, -3080]]], ['#8a7f6d', [[5133.7, -3164], [5150.4, -3166], [5156.7, -3101.7], [5145, -3099.6]]],
  ['#8d4a37', [[5548, -3146.7], [5562.5, -3146.7], [5562.5, -3115], [5548, -3115]]],
  ['#8f8d80', [[4500, -2624], [4555, -2644.5], [4571, -2594], [4500, -2583]]], // the floor of concrete by the pale hall
];

const [RED, BLUE, GREEN, SLATE, RUST] = ['#a5584a', '#3f79a6', '#9fb3a2', '#5b6a78', '#6b4a38'];
/** Containers and skips in the yard across the street, as BLOCKS there. Their height is a guess. */
export const UTBY_BLOCKS = [
  ...[[4930.3, -2800.4, BLUE], [4939.6, -2804.3, RED], [4944.4, -2806.3, GREEN], [4948.9, -2807.1, RED], [4952.6, -2809.1, SLATE], [4958.7, -2810.3, BLUE], [4968.6, -2813.3, '#b9698c'], [4973.6, -2819.6, RED], [4978.9, -2821.1, BLUE], [4983.7, -2822.9, RED], [4989.3, -2824.3, RED], [4999.3, -2827.1, GREEN]]
    .map(([x, z, hex]) => [x, z, 12.2, 2.5, 2.6, -35, hex]),
  ...[[4910.3, -2824.3, RUST], [4914.3, -2825.7, RED], [4919, -2826.4, RUST], [4925, -2822.9, RED]].map(([x, z, hex]) => [x, z, 12, 2.5, 2.6, 103, hex]),
  ...Array.from({ length: 14 }, (_, i) => [4944 + i * 6.8, -2872 - i * 2.05, 6, 2.4, i % 3 ? 1.6 : 2.4, 60, [RUST, SLATE, '#4b4f50', RED][(i * 5) % 4]]),
  [4955.8, -2768.8, 8.2, 8, 3, 14, '#cfd2c8'], // a store of pale sheet by the street
  ...[[5060.7, -2889.3, RED], [5063.6, -2886.4, RED], [5066.4, -2877.1, RED], [5065, -2893.6, SLATE], [5070, -2879.3, '#8d9293']].map(([x, z, hex]) => [x, z, 6.1, 2.5, 2.6, 97, hex]),
];
