// The works along the railway beyond the northern edge and the villas of Skälltorp on the hill east of them (T65): see docs/reference/railway-works.md. Which lists there are: src/yards/far.js.
/** The strips of pipeline/beyond_edge.py there. */
export const BUILT = [[-1000, -3562, -505, -2695], [-1000, -2695, -860, -2538], [-505, -3562, 0, -2712]];
export const GARDENS = [[-505, -3120, -230, -2690], [-645, -3295, -230, -3120], [-645, -3562, -80, -3295]];
export const SURVEYED = ['Skälltorp', 'Skälltorp north', 'Skälltorp top'];
/** The railway street and what is paved beside it, from the halls and yards on one side to those on the other: no grass grows there on the photo of 2025. The street itself is drawn on top. */
export const YARDS = [
  [[[-765, -3445], [-763, -3428], [-756, -3395], [-752, -3375], [-745, -3345], [-741, -3325], [-737, -3310], [-728, -3270], [-717, -3240], [-709, -3222], [-700, -3190], [-696, -3172], [-692, -3150], [-691, -3132], [-683, -3100],
    [-664, -3095], [-670, -3115], [-676, -3140], [-684, -3175], [-682.5, -3177], [-682.5, -3182], [-689, -3190], [-700, -3235], [-708, -3264], [-713, -3285], [-722, -3322], [-730, -3350], [-736, -3368], [-740, -3385], [-744, -3405], [-752, -3440]]],
  [[[-613, -2880], [-610, -2865], [-605, -2835], [-597, -2800], [-594, -2785], [-583, -2750], [-580, -2735], [-571, -2700], [-560, -2700], [-563, -2712], [-570, -2750], [-576, -2775], [-582, -2795], [-593, -2835], [-602, -2875]]],
  [[[-897, -2862], [-888, -2862], [-888, -2782.5], [-882, -2781], [-882, -2776], [-897, -2776]]], // before the long hall in the bend of the street
];
/** Cars at the kerbs of the railway street: which places are taken is seen on the photo of 2025, how far from the middle is that of the street as it is drawn, up to 2 m beside the real one. */
export const KERBS = [
  [-732.8, -3309.9, -731.3, -3304.4, 2, 100], [-708.7, -3221.4, -703.3, -3201.8, 4, 100], [-686.5, -3171, -681.4, -3152.1, 4, 100], [-673.5, -3123.2, -672, -3117.7, 2, 100],
  [-611.6, -2859.7, -607.3, -2843.5, 3, 67], [-579.5, -2770, -575.6, -2755.3, 3, 67],
  [-675.5, -3135, -676.8, -3139.8, 1, 100], [-686, -3179, -681, -3179.7, 1, 100], [-890.5, -2784.5, -888.8, -2789.2, 1, 100], // by themselves, on the asphalt of YARDS
];
/** A trailer that waits at the kerb, on the asphalt of YARDS: 11 m further on than on the photo, where the drawn hall has a gate (parked.js lets nothing stand before one). */
export const TRAILERS = [[-724.9, -3280, -728.3, -3293.2, '#e2e3e1']];
export const FELLED = [[-685.5, -3126.5]]; // it would stand in the asphalt: none is on the photo of 2025
/** The asphalt under the rows of KERBS. */
export const STRIPS = [
  [[[-732.4, -3313.3], [-729.2, -3301.6], [-731.7, -3301], [-734.9, -3312.6]]], [[[-708.2, -3224.8], [-701.2, -3199], [-703.7, -3198.3], [-710.7, -3224.1]]], [[[-688.6, -3173.7], [-681.8, -3148.7], [-679.3, -3149.4], [-686.1, -3174.4]]],
  [[[-675.5, -3125.9], [-672.4, -3114.2], [-669.9, -3114.9], [-673, -3126.6]]], [[[-611.2, -2863.1], [-605.2, -2840.7], [-607.7, -2840.1], [-613.7, -2862.4]]], [[[-581.6, -2772.7], [-576, -2751.9], [-573.5, -2752.6], [-579, -2773.4]]],
];
