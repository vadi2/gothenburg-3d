// The yard where waste is sorted between the river and the main road, and the garden shop by the railway (T74): docs/reference/marieholm.md. See ../far.js.
// Read off the city's aerial photo of 2025 (CC0), metres, x east and z south: what lies where on that day. Heights are guesses from the shadows.
const CONCRETE = '#a29d92', RUST = '#8a4a3a', GREY = '#8b8c88', GREEN = '#4f6b5c', WOOD = ['#8f7e5c', '#867554', '#998866', '#7c6c4e'], WASTE = ['#7d796f', '#6d6a62', '#8b877c', '#6a6f73', '#7f6d60', '#98948a'], SOIL = '#75603f', DARK = '#4b4137', PALE = ['#918468', '#887b60', '#9b8f73'];

/** A wall from point to point, `high` m. */
const wall = (points, high, wide = 0.8, colour = CONCRETE) => points.slice(1).map(([x, z], i) => { const [u, v] = points[i]; return [(x + u) / 2, (z + v) / 2, Math.hypot(x - u, z - v) + wide, wide, high, +((Math.atan2(v - z, x - u) * 180) / Math.PI).toFixed(1), colour]; });
/** An open container, `turn` 0 for one that lies from west to east: dark inside. */
const skip = (x, z, turn = 0, colour = RUST, long = 6) => [[x, z, long, 2.45, 2, turn, colour], [x, z, long - 0.3, 2.15, 0.03, turn, '#3a3532', 2]];

export const HEAPS = [
  // Wood in the east, and chips of it along the northern wall
  [2292.5, -4774, 12.5, 9, 5, 8, WOOD], [2293, -4760, 13, 10, 6.5, -4, WOOD], [2293, -4746, 14, 10, 5, 12, WOOD], [2281, -4801, 14, 4.5, 3, 8, PALE], [2298, -4800, 5.5, 7.5, 3.5, 0, PALE],
  // Mixed waste in the middle, north-west and by the northern wall
  [2241, -4769, 10, 7, 4, -35, WASTE], [2249, -4756, 9, 8, 4, 0, WASTE], [2247, -4736, 8, 7, 3, 20, WASTE], [2257, -4721, 8, 4.5, 2.6, -47, WASTE], [2267, -4708, 6.5, 4, 2.2, -50, WASTE], [2218, -4792.5, 7.5, 6, 3.4, 5, WASTE], [2247, -4797, 7.5, 4.5, 2.4, 5, PALE],
  // In the bays along the eastern wall, from the north
  [2304, -4722, 10, 4, 3, 0, SOIL], [2288, -4723, 4, 3, 2.4, 0, SOIL], [2314, -4696, 5, 4, 2.4, 0, WASTE], [2293, -4690, 6, 2.4, 2, 5, GREY], [2316, -4682, 5, 5, 3, 0, DARK], [2311, -4670, 3.4, 3, 2, 0, WASTE], [2308, -4659.5, 6, 3.6, 2.5, 0, PALE], [2309.5, -4652, 5, 2.4, 2.2, 0, WASTE], [2279, -4649.5, 5, 4.4, 3, 0, PALE],
];

const PLANTS = ['#4c5a34', '#59653f', '#6d6a48', '#47592f'], POT = '#4a4b4a';
/** Plants for sale in a row between two points, `wide` m: the dark tray they stand on, for BLOCKS, and the bushes, for HEAPS. */
const BEDS = [
  [2399.6, -3895, 2402.6, -3907, 1.6, 0.8], [2396.6, -3889, 2400.2, -3887.8, 3.4, 0.7], [2395.8, -3884.6, 2401.6, -3883, 2.4, 0.7], [2394, -3873.6, 2396.4, -3882, 2, 0.8], [2396.8, -3873.4, 2399, -3880.4, 1.6, 1.2], [2400, -3872.6, 2402.4, -3878, 1.8, 0.9], [2403.4, -3873, 2405.4, -3880.6, 1.6, 1.5],
  [2401.6, -3869.8, 2406.4, -3871, 1.8, 2], [2404.6, -3888.6, 2408.6, -3885.2, 2.4, 0.9], [2411, -3874, 2417.8, -3899, 1.3, 1], [2419, -3902, 2421.4, -3908, 1.4, 1.8], [2421.4, -3911.6, 2422.4, -3919, 1.4, 1.6], [2410, -3923.4, 2421, -3922.4, 1.3, 1.1],
].map(([x0, z0, x1, z1, wide, high]) => ({ x0, z0, x1, z1, wide, high, long: Math.hypot(x1 - x0, z1 - z0), turn: +((Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI).toFixed(1) }));
HEAPS.push(...BEDS.flatMap(({ x0, z0, x1, z1, wide, high, long, turn }) => {
  const n = Math.max(1, Math.round(long / 1.2));
  return Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, luck = Math.abs(Math.sin(i * 12.9 + x0) * 437.5) % 1; return [+(x0 + (x1 - x0) * t).toFixed(1), +(z0 + (z1 - z0) * t).toFixed(1), 0.5 + luck * 0.2, wide * (0.36 + luck * 0.14), +(high * (0.7 + luck * 0.6)).toFixed(2), turn, PLANTS[Math.floor(luck * 97) % 4], 0.2]; });
}));

export const BLOCKS = [
  // Round the yard: concrete in the north and east, a fence of boards towards the river
  ...wall([[2206.5, -4800.5], [2305, -4814]], 4), ...wall([[2305, -4814], [2312.5, -4752.5], [2317.5, -4721], [2321.5, -4695], [2325.5, -4662.5]], 4, 1), ...wall([[2206.5, -4800.5], [2209.5, -4774], [2213.2, -4740], [2215.5, -4721], [2217.8, -4703], [2226.2, -4665]], 2, 0.15, '#7c7f7a'),
  // Its bays
  ...wall([[2303, -4701.5], [2320, -4703.4]], 3), ...wall([[2299.5, -4686.5], [2321, -4689]], 3), ...wall([[2290.6, -4673], [2323, -4675.5]], 3), ...wall([[2295.6, -4664.4], [2315.6, -4666]], 3), ...wall([[2273, -4643], [2317.5, -4648], [2315.6, -4675]], 3), ...wall([[2298, -4716.5], [2317, -4717.5]], 2),
  // Containers along the river, one behind the other, then side by side
  ...[[2211.4, -4781], [2212.4, -4774], [2213.1, -4766.8], [2213.8, -4759.4], [2214.8, -4751], [2215.7, -4744]].flatMap(([x, z]) => skip(x, z, -82)),
  ...[-4715, -4711.5, -4708, -4704.6].flatMap((z) => skip(2221.6, z, 5)), ...[-4681, -4677.4, -4673.9, -4670.4, -4667].flatMap((z) => skip(2230, z, 5)), ...skip(2237.4, -4673.5, 8), [2218.4, -4720.3, 6, 2.4, 2.5, -80, '#d6d5cf'],
  // The machines that sort, their belts, and the containers they fill
  [2258, -4771, 11, 2.6, 3.4, -80, GREY], ...skip(2265, -4769, 6, RUST, 7), [2260, -4751, 10, 9.5, 3, 4, CONCRETE], ...skip(2269.6, -4750, -85), ...skip(2263, -4741.5, 6), ...skip(2268, -4736.5, 6, GREEN), ...skip(2270, -4731, 6), ...skip(2270.6, -4726.5, 6),
  [2263.8, -4729, 11, 1.4, 2.6, -62, GREEN], ...skip(2230.6, -4750.5, 6, GREY), ...skip(2230.6, -4747.6, 6, GREY), ...skip(2229, -4739, 6, GREY), ...skip(2230.4, -4735, 6), [2237, -4742.5, 6.5, 2.4, 2.8, 5, GREEN], ...skip(2236, -4732.4, 5, RUST, 4), [2290.5, -4715, 9, 2.2, 2.8, -75, GREY],
  // Two diggers
  [2219, -4766, 4.2, 2.6, 1.1, 70, '#3b3d40'], [2219, -4766, 3.4, 2.4, 1.7, 70, '#c79a2e', 1.1], [2265, -4798.5, 4.2, 2.6, 1.1, 80, '#3b3d40'], [2265, -4798.5, 3.4, 2.4, 1.7, 80, '#c79a2e', 1.1],
  // The garden shop: its fence towards the street, beds of plants behind it, a row of them out on the car park
  ...wall([[2404.6, -3924], [2398.8, -3896], [2392.6, -3872], [2405.6, -3868.4]], 1.8, 0.1, '#6f7672'), [2406, -3921, 2.4, 5, 2.5, 5, '#dcdedd'],
  ...BEDS.map(({ x0, z0, x1, z1, wide, long, turn }) => [(x0 + x1) / 2, (z0 + z1) / 2, long, wide, 0.25, turn, POT, 0]),
];
