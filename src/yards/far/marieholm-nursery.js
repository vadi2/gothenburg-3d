// The nursery and landscape gardener's yard north-east of the switchyard, with the gardens round the red-roofed villa and the long house beside it (T74): docs/reference/marieholm.md. See ../far.js.
// Read off the city's aerial photo of 2025 (CC0), metres, x east and z south. How high the plants and the frame for shade are is a guess.
export const YARDS = [
  // From the street past the long house, its drive and car park
  [[[2645, -4847], [2690, -4848], [2700, -4852], [2745, -4850], [2768, -4840], [2775, -4848], [2766, -4853], [2766, -4857], [2762, -4851], [2745, -4853.5], [2715, -4857.5], [2712, -4873], [2688, -4873], [2688, -4915], [2691, -4932], [2687, -4941], [2675, -4947], [2670, -4954], [2669, -4966], [2676, -4976], [2664, -4977], [2659, -4964], [2659, -4945], [2665, -4938], [2682, -4937], [2685, -4930], [2683, -4915], [2682, -4860], [2664, -4852], [2660, -4852], [2660, -4866], [2657, -4866], [2657, -4852], [2645, -4852]]],
  // The nursery's own roads and its yard for goods
  [[[2766, -4853], [2775, -4848], [2802, -4850], [2802, -4892], [2782, -4900], [2780, -4925], [2785, -4950], [2752, -4950], [2750, -4998], [2745, -5001], [2720, -5002], [2705, -4998], [2700, -5010], [2655, -5010], [2655, -4996], [2708, -4994], [2712, -4970], [2711, -4950], [2715, -4943], [2735, -4938], [2752, -4936], [2766, -4922]]],
];

const LAWN = '#647539', ROUGH = '#6c7a45', STRAW = '#94856c', BLACK = '#4a4b4a', GRIT = '#8b8680', WHITE = '#c9c9c2';
export const COURTS = [
  // Round the villa, then round the long house: drier grass by the street
  [LAWN, [[2660, -4993], [2693, -4993], [2694, -4945], [2690, -4943], [2677, -4948], [2671, -4955], [2670, -4965], [2677, -4977], [2663, -4978]]],
  [LAWN, [[2689, -4940], [2694, -4943], [2714, -4937], [2713, -4918], [2712, -4873], [2689, -4873]]], [ROUGH, [[2657, -4938], [2663, -4937], [2659, -4900], [2656, -4868], [2650, -4866], [2652, -4900]]],
  // The show garden with a sheet spread over a bed, tall dry grass west of it, and the long lawn with its hedge towards the haulier
  [LAWN, [[2731, -4917], [2736, -4919], [2745, -4915], [2762, -4916.5], [2761, -4870], [2759, -4857], [2728, -4857], [2728, -4867], [2744, -4867], [2744.5, -4893.5], [2731, -4892]]],
  [STRAW, [[2715, -4916], [2731, -4917], [2731, -4892], [2728.9, -4891], [2728.4, -4868.4], [2728, -4867], [2728, -4858], [2715, -4859]]], [WHITE, [[2729, -4891], [2742.5, -4891], [2743, -4868], [2728.5, -4868.5]]],
  [LAWN, [[2691, -4847], [2742, -4844], [2752, -4840], [2763, -4833], [2763, -4832], [2692, -4836]]],
  // Beds with bushes in pots on black cloth, the ones that stand under the frame, and the yard for stone
  [GRIT, [[2694, -4993], [2710, -4992], [2709, -4955], [2712, -4942], [2696, -4942]]], [BLACK, [[2715, -4995], [2732, -4997], [2733, -4970], [2714, -4970]]], [GRIT, [[2733, -4997], [2748, -4995], [2748, -4940], [2733, -4943]]], [BLACK, [[2715, -4959], [2733, -4958.5], [2732.5, -4942], [2717, -4942]]],
  [GRIT, [[2708, -5021], [2745, -5021], [2744, -5003], [2708, -5004]]], [BLACK, [[2809, -4939], [2818, -4939], [2818, -4917], [2809, -4917]]],
];

const TEAL = '#5c8f8c', POST = '#8d9496', POTS = ['#5d5a45', '#6d6a48', '#4c5a34', '#59653f'], BUSH = ['#47592f', '#3f5230', '#566638'], CLIPPED = '#3d5230';
/** The frame for shade over a bed of tall plants: posts, and beams along both ways. A corner, how far along and across it goes, and how many beams. */
const frame = (x, z, long, wide, n, turn, high = 4.5) => {
  const a = (turn * Math.PI) / 180, at = (u, v) => [+(x + Math.cos(a) * u + Math.sin(a) * v).toFixed(1), +(z - Math.sin(a) * u + Math.cos(a) * v).toFixed(1)];
  const steps = Array.from({ length: n }, (_, i) => (long * i) / (n - 1));
  return [...steps.flatMap((u) => [0, wide / 2, wide].map((v) => [...at(u, v), 0.15, 0.15, high, turn, POST])), ...steps.map((u) => [...at(u, wide / 2), 0.2, wide, 0.25, turn, TEAL, high - 0.25]), ...[0, wide / 2, wide].map((v) => [...at(long / 2, v), long, 0.15, 0.2, turn, POST, high - 0.45])];
};
/** Plants in rows round `x`, `long` m each: clumps of several heights and greens, some gone to a customer. `turn`: how the rows lie. */
const rows = (x, zs, long, wide, tall, greens, turn = 0) => zs.flatMap((z, j) => Array.from({ length: Math.floor(long / 1.7) }, (_, i) => {
  const luck = Math.abs(Math.sin(i * 12.9 + j * 78.2 + x) * 437.5) % 1, u = (i + 0.5) * 1.7 - long / 2, a = (turn * Math.PI) / 180;
  return luck < 0.15 ? [] : [+(x + Math.cos(a) * u).toFixed(1), +(z - Math.sin(a) * u).toFixed(1), 1.1 + luck * 0.5, wide * (0.6 + luck * 0.4), +(tall * (0.6 + luck * 0.6)).toFixed(2), turn + Math.round(luck * 24), greens[Math.floor(luck * 97) % greens.length]];
}).filter((b) => b.length));
const every = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => +(from + i * by).toFixed(1));
export const BLOCKS = [
  ...rows(2702.5, every(-4987.5, -4948, 5.8), 13, 1.6, 0.7, POTS), ...rows(2724, every(-4954, -4944, 5), 16, 1.5, 0.9, POTS), ...rows(2725.5, every(-4994, -4973, 2.6), 11, 1.3, 1.4, BUSH),
  [2717, -4841, 48, 1.4, 1.2, 1.5, CLIPPED], ...rows(2813, every(-4935, -4919, 3.2), 9, 1.7, 0.8, POTS),
  ...frame(2794, -4992, 40, 32, 9, -9), ...rows(2812, every(-4982, -4964, 4.5), 26, 1.8, 1.8, BUSH, -9),
];

export const ROWS = [
  [2700, -4830.5, 2741, -4829, 15, 90, 85], [2689, -4870, 2708, -4870, 7, 90, 45], [2752, -4947.8, 2769, -4947.8, 7, 90, 95],
];
