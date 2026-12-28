// The strip between Mölndalsån and Västkustbanan, and the one between the railway and Kungsbackaleden: dry grass and
// scrub, not lawn, with a gravel track that ends in bare crushed ground (aerial photo of 2021, read by eye).
// Where the city's ground ends (z 4141) far/river-scrub.js goes on.
// [z, the river's edge, the railway's west side, its east side, where the green ditch by the motorway begins]
const ACROSS = [
  [3835, 2660, 2660.5, 2670.5, 2676], [3860, 2671.5, 2667, 2677.5, 2682.5], [3880, 2672, 2672.5, 2683, 2688], [3905, 2672.5, 2679.5, 2690, 2694.5],
  [3930, 2675, 2686, 2696.5, 2701.5], [3960, 2678, 2694, 2704.5, 2710.5], [3980, 2681, 2698, 2710, 2717], [4000, 2683.5, 2701, 2715.5, 2722], [4025, 2687.5, 2706, 2721, 2727],
  [4050, 2690, 2711, 2726.5, 2732.5], [4080, 2690.5, 2717.5, 2733, 2739], [4110, 2691, 2723.5, 2739.5, 2744.5], [4140.5, 2691.5, 2729.5, 2746, 2751.5],
];
const between = (rows, a, b) => [...rows.map((r) => [r[a], r[0]]), ...rows.map((r) => [r[b], r[0]]).reverse()];
const SHORE = ACROSS.filter(([, river, rails]) => rails > river);

export const SCRUB_GROUND = [
  ['roughgrass', between(SHORE, 1, 2)],
  ['roughgrass', between(ACROSS, 3, 4)],
  ['greygravel', [[2696.3, 4003], [2699.6, 4003.5], [2702, 4013], [2702.3, 4020], [2699.5, 4023], [2698.6, 4030], [2702.2, 4042], [2704.8, 4055], [2708.2, 4075], [2710, 4090], [2712.5, 4101], [2717, 4104],
    [2720.5, 4120], [2719, 4131], [2719.5, 4140.5], [2698.5, 4140.5], [2697.5, 4126], [2699.5, 4112], [2702, 4103.5], [2707.4, 4100], [2706.6, 4088], [2705, 4075], [2701.8, 4056], [2699, 4043], [2695, 4031], [2694.8, 4021], [2697.2, 4015]]],
];
