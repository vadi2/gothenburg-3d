// Villas on the hill in Tuve, on the rock west of Tuvevägen and one on the wooded hill east of it, beyond the old edge of the map: the shape of their roofs, read off the city's aerial photo of 2025, where the map
// tells none and the game chose another. Two garages also stood too high, for want of a measured height. x east and z south, m; decimetres up to the eaves.
import { houseAt } from './settle.js';

export const LOOKS = {};
const ROOFS = {
  hipped: [[-1724.3, -3395.9], [-1720.8, -3353.4], [-1683.8, -3411.4], [-1677.2, -3439.6], [-1627.3, -3253.4], [-1583.5, -3038.1], [-1559.7, -3033.4], [-1795.9, -3310.8], [-1790.1, -3337.7], [-1275.6, -3085.8],
    // Tuve
    [-3053.2, -3470.6], [-3218.3, -3346.2], [-3069.1, -3309.6], [-3241.9, -3280.3], [-3077.0, -3267.9], [-3048.3, -3221.8], [-3132.1, -3469.8]
  ],
  gabled: [[-1705.2, -3381.7], [-1750.3, -3354.9], [-1621.7, -3376.9, 26], [-1647.0, -3290.7], [-1631.8, -3073.8], [-1817.0, -3174.1],
    // Tuve
    [-2997.3, -3596.8], [-3094.6, -3587.1], [-3045.3, -3585.9], [-3053.9, -3582.8], [-2958.5, -3569.2], [-2945.1, -3555.8], [-2017.2, -3538.2], [-3217.7, -3537.2],
    [-3158.2, -3513.9], [-2884.7, -3498.3], [-2028.9, -3544.2], [-2042.2, -3483.3], [-3180.1, -3468.8], [-3229.5, -3462.0], [-2009.3, -3450.2], [-3208.2, -3441.4], [-3049.7, -3436.3],
    [-3243.8, -3398.8], [-3084.3, -3394.8], [-3050.3, -3405.9], [-3136.5, -3391.1], [-3139.7, -3348.1], [-2923.7, -3333.1], [-3154.7, -3320.5], [-3090.5, -3312.4], [-3247.2, -3300.1],
    [-3092.4, -3264.2], [-3098.3, -3229.7], [-3119.8, -3228.6], [-3092.8, -3284.9], [-2939.3, -3306.2], [-3099.4, -3264.9], [-3111.7, -3541.2], [-3208.0, -3563.4],
    [-2004.3, -3412.4], [-3053.9, -3602.2]
  ],
  winged: [ // each wing with a ridge of its own
    [-3124.8, -3581.2], [-3165.8, -3548.4], [-3173.1, -3516.8], [-3220.9, -3511.3], [-3050.9, -3508.0], [-3074.1, -3501.2], [-3137.2, -3529.6],
    [-3153.7, -3466.3], [-3190.7, -3279.4], [-3179.2, -3266.8], [-3137.6, -3274.9], [-3132.2, -3292.7]
  ],
  across: [[-3120.2, -3538.5]], // the ridge across the long side
  corner: [[-3216.1, -3203.2]], // a second ridge across its south-western end
  flat: [[-1902.0, -3326.2], [-1610.8, -3020.4, 30],
    // Tuve
    [-3141.3, -3592.3], [-2079.4, -3520.3], [-2874.3, -3461.1], [-3087.1, -3371.6], [-3126.4, -3314.0], [-3026.9, -3255.8], [-3241.1, -3235.4], [-3194.5, -3234.2],
    [-3180.2, -3228.0], [-3074.2, -3226.7]
  ],
  garage: [[-3000.3, -3268.3, 27]], // flat; the map does not say that it is one, and has it 7.5 m high
};
const GABLES = { winged: 'W', across: 'V', corner: 'UD@-3.6:5' }; // in the words of gables.js
const HOUSES = Object.entries(ROOFS).flatMap(([shape, places]) => places.map(([x, z, high]) => [x, z, shape, high]));

export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (b.mh || b.look || x < -32600 || x > -12000 || y < 29900) continue; // from the hill in Tuve to east of Tuvevägen, dm
    const house = houseAt(HOUSES, b.r[0]);
    if (!house) continue;
    const gables = GABLES[house[2]];
    if (gables) { b.rs = 'gabled'; b.gables = gables; }
    else if (house[2] === 'garage') { b.rs = 'flat'; b.c = 'garage'; }
    else b.rs = house[2];
    b.h = house[3] ?? b.h;
    found++;
  }
  return found;
}
