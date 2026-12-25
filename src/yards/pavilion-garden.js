// The café garden of Botaniska Paviljongen (features/landmarks/botanical-pavilion.js has the house and the tables) and the working yard behind it, T61. World metres.
// The ground for BESIDE in features/pitches.js, on the map, as the photo of 2025 has it (in 2015 there were dark slabs along the front): red gravel round a lawn, and the grey gravel of the working yard, which reaches the wing.
const round = (x, z, r) => Array.from({ length: 16 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 8), z + r * Math.sin((k * Math.PI) / 8)]);
export const PAVILION_GROUND = [
  ['redgravel', [[-682.5, 2918.8], [-675.3, 2919.7], [-669, 2920.8], [-670.7, 2929.4], [-665.5, 2930.8], [-660, 2932.6], [-656, 2935.8], [-652.5, 2939.6], [-650.6, 2943], [-643.6, 2939.6], [-642.6, 2944.2], [-643.4, 2951.6], [-650.6, 2952], [-654.6, 2951.2],
    [-655.8, 2954], [-657.6, 2957.6], [-661.6, 2959.6], [-665.4, 2957.6], [-666.8, 2951.4], [-665.8, 2945.6], [-661.2, 2944.8], [-658.4, 2942.4], [-661.2, 2938.6], [-666.2, 2935.4], [-671, 2935.6], [-676, 2934], [-683.6, 2933.6], [-683.3, 2927]]],
  ['redgravel', round(-678.6, 2939.4, 4.7)],
  ['greygravel', [[-660.8, 2917.4], [-657.6, 2911.2], [-648, 2909], [-640, 2912], [-626, 2918], [-624, 2923], [-624.5, 2930.5], [-621, 2936.5], [-621, 2966], [-627.5, 2967.5], [-637.5, 2970], [-637.5, 2985], [-636, 3000], [-638, 3012], [-642, 3010],
    [-645, 3005], [-657, 3015.5], [-670, 3020], [-673.5, 3011], [-676, 3003.5], [-671, 2996.2], [-664.5, 2992], [-646.5, 2979.2], [-643, 2984], [-641.2, 2980], [-641, 2962.5], [-643.5, 2959.5], [-643, 2948], [-642.5, 2941], [-643.2, 2938.6],
    [-647.4, 2932.6], [-642.2, 2929.2], [-650.3, 2921.6], [-657.9, 2917.9]]],
];
/** Rows of shrubs, as GARDEN_ROWS in yards/plots.js: middle, direction, length; they stand round the lawn and the tables, as in the photo. */
export const PAVILION_ROWS = [[-674.6, 2943.6, 0.71, -0.71, 3], [-683.2, 2943.4, 0.71, 0.71, 3.4], [-668.6, 2948.6, 0.1, 1, 6], [-670.9, 2941.4, 0.3, 0.95, 2.4], [-646.2, 2953.2, 1, 0, 6]];
