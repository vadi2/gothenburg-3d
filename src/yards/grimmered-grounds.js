// The yard of Nasirmoskén, -3160,3435, and that of the preschool on Järnbrottsgatan, -3398,3400 (T69), after the city's aerial photos of 2025 and 2021, to about half a metre.
// The cars in front of the mosque: features/grimmered-yard-cars.js. See docs/reference/grimmered.md.
import { playPlaces } from './kalltorp-play.js';

export const OVER_WAYS = 1.6; // dm above the ground: covers the map's drives and footpaths too, which lie 9 to 13 cm up
const over = (surface, ...ring) => [surface, ring, null, OVER_WAYS];
// The round plot in the preschool's yard, inside eight timbers. In the photo a tree stands in it, at (-3397.5, 3396.5), which the city's trees do not have.
const EIGHT = Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [-3396.9 + 4.7 * Math.cos(a), 3396.6 + 4.7 * Math.sin(a)]; });
const PIT = [[-3406.6, 3394.4], [-3401.5, 3394.4], [-3401.5, 3401.2], [-3406.6, 3401.2]];

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south, and the height. They lie on one another, and the later is seen. */
export const GRIMMERED_GROUND = [
  // The mosque: one floor from the cars in the west to the porch and along the slanting wing, with the way in from the street.
  over('redgravel', [-3185.8, 3421.6], [-3181, 3421], [-3158, 3420.4], [-3141, 3418.5], [-3121.5, 3416.5], [-3112.6, 3426.2], [-3117, 3426], [-3123, 3425.4], [-3136, 3433.8], [-3141.6, 3436.8], [-3141, 3440.4], [-3148.4, 3441.6], [-3149.6, 3439.2],
    [-3155.5, 3441.6], [-3163.5, 3446], [-3174, 3452.3], [-3179.4, 3457.2], [-3183, 3450.6], [-3185.8, 3443.6]),
  over('mud', [-3160.2, 3420], [-3159, 3422.8], [-3157.2, 3424.8], [-3153.8, 3426], [-3142, 3425.4], [-3141.4, 3424], [-3141.4, 3420]), // beds, not planted yet
  over('mud', [-3138.4, 3422.4], [-3136, 3422.6], [-3134.6, 3424.6], [-3134.8, 3426.6], [-3136.6, 3427.4], [-3138.6, 3426.2]),
  over('asphalt', [-3155.6, 3410.4], [-3154.6, 3406], [-3146.4, 3398], [-3146.4, 3392.8], [-3141.2, 3392.8], [-3141.2, 3410.4]), // behind the low wing
  over('greygravel', [-3112.6, 3426.4], [-3103.6, 3418.4], [-3106.8, 3413.6], [-3102.4, 3410.6], [-3096, 3411.4], [-3094.4, 3416.4], [-3102.6, 3421.6], [-3109.4, 3427]), // to the minaret
  // The preschool: the court between the houses, then the lawn inside its ring of asphalt, and the green mat south of the western house.
  over('redgravel', [-3408.4, 3384.2], [-3384.4, 3386.2], [-3387, 3391], [-3387.6, 3403.6], [-3409.4, 3403.6], [-3409.2, 3401.4], [-3408.6, 3401.8]),
  over('asphalt', [-3410.6, 3403.4], [-3389.2, 3403.4], [-3389.8, 3412.9], [-3391.6, 3417], [-3395.2, 3419.7], [-3399.6, 3420.8], [-3404, 3420], [-3408.3, 3417], [-3410.4, 3412]),
  over('grass', [-3406.6, 3403.6], [-3391.8, 3403.6], [-3392.4, 3412], [-3394, 3415.3], [-3396.4, 3417.1], [-3399.6, 3417.9], [-3403, 3417.1], [-3405.4, 3414.6], [-3406.6, 3411]),
  over('concrete', [-3408.2, 3384.4], [-3397, 3385.4], [-3397, 3386.9], [-3408.2, 3386]), // the ramp to the northern house
  over('gravel', ...PIT), over('gravel', ...EIGHT),
  over('turf', [-3419, 3401.8], [-3411, 3401.8], [-3410.8, 3413.4], [-3418.8, 3413.4]),
];

const round = (ring) => ring.map(([x, z], i) => [x, z, ...ring[(i + 1) % ring.length]]);
const PLACES = [{ // which sort each thing is was mostly guessed: from above one sees that something stands there
  things: [['tower', -3399.4, 3411.6, 0.2, 0.4, 1], ['tower', -3398.6, 3397, 1.5, 0.6, 3], ['rocker', -3404.6, 3396.1, 0.4, 0.4, 0], ['rocker', -3403.6, 3399.3, 1.2, 0.7, 2], ['logs', -3415, 3403.6, 0, 0.5, 3], ['logs', -3415, 3408.6, 0.1, 0.3, 3]],
  edge: [...round(PIT), ...round(EIGHT)],
}];
export const grimmeredPlay = (ctx) => playPlaces(ctx, PLACES).map((place) => ({ ...place, laid: OVER_WAYS / 10, up: 0.1 })); // on the ground above, the timbers 10 cm high
