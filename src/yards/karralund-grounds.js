// What the ground between the houses of Kärralund is made of where the map says nothing (T66): the riding school, the ice halls in the wood, Stora Torp.
// Traced off the city's aerial photo of 2025, docs/reference/karralund.md. Yards of asphalt are in pipeline/asphalt_yards.py.

const PENS = [[906.1, 914], [915.2, 927.2], [928.2, 940], [941.2, 953], [954.2, 962.6]].map(([from, to]) => { // the row leans a little to the east
  const x = (z) => 3508 + (z - 906) * 0.066;
  return [[x(from), from], [x(from) + 7.8, from], [x(to) + 7.6, to], [x(to), to]];
});

/** For BESIDE in features/pitches.js. */
export const KARRALUND_GROUND = [
  ['sand', [[3520.8, 906.7], [3542.3, 906.3], [3544.1, 966.4], [3522.8, 966.4]]], // the riding ground
  ['gravel', [[3507.5, 868.1], [3511.4, 873.8], [3514.7, 877.9], [3514.3, 883.6], [3512.2, 889.7], [3504.1, 894.5], [3494.8, 894.5], [3494.4, 892.5]]], // the pen beside the riding hall
  ...PENS.map((ring) => ['gravel', ring]),
  // Round the two halls in the wood
  ['gravel', [[3579.9, 391.6], [3587.2, 391.6], [3589.3, 402.5], [3619.8, 402.1], [3644.8, 399.7], [3650.6, 398.5], [3651.4, 410.2], [3656.3, 431.4], [3660.4, 440.3], [3660.4, 450.9], [3655.5, 459], [3654.7, 470.4],
    [3654.3, 485], [3649.2, 485], [3648.2, 463.1], [3646.6, 454.9], [3642.5, 412.3], [3574.2, 418.8], [3574.7, 403.8], [3579.9, 402.1]]],
  // Stora Torp: the car park and the forecourt with its two drives round a lawn
  ['gravel', [[3154.4, 910.2], [3157, 914], [3160, 920], [3170.5, 943.2], [3173.9, 946.2], [3168.2, 953], [3159.2, 953], [3153.2, 949.2], [3146.5, 937.2], [3148.8, 932], [3148, 929], [3142.8, 929.8], [3143.1, 923.8], [3142, 918.5]]],
  ['gravel', [[3089.9, 860], [3092.5, 860], [3093.2, 871.2], [3093.6, 878.8], [3100, 878], [3109, 877.6], [3109.4, 860], [3110.9, 860], [3110.9, 874.2], [3115.8, 878], [3119.1, 884.8], [3115.8, 892.2], [3106.8, 894.9], [3103, 896.8],
    [3095.9, 896], [3095.1, 889.2], [3092.1, 885.5], [3089.9, 875]]],
  ['concrete', [[3140.9, 891.5], [3151.4, 893], [3151.8, 900.5], [3153.2, 905], [3153.6, 909.1], [3143.9, 916.6], [3145.4, 905], [3143.9, 899], [3141.2, 899.4]]], // the terrace east of its new wing
];
