// The playground on Kungshöjd (T46), off the city's aerial photo of 2025 (CC0), to about half a metre: built anew since that of 2021. A green field, sand along the rocks, a brown floor for the rest, and a walk along its lower side.
// The field, the sand and where things stand are seen; which sort each of them is was guessed from its shadow.
import { playPlaces } from './kalltorp-play.js';

const WHOLE = [[-569.6, 555.2], [-545.8, 576.9], [-546.2, 600.5], [-598.2, 564.9], [-596.5, 555.2]]; // as on the map
/** For BESIDE in features/pitches.js. The later lies on top. */
export const KUNGSHOJD_GROUND = [
  ['grass', WHOLE],
  ['yardgrey', [[-596.8, 559.6], [-592, 562.8], [-586.6, 568.4], [-579, 574.2], [-569.8, 581.4], [-563.4, 585.4], [-557, 588.6], [-550.4, 588.4], [-546.4, 589], [-546.4, 598.2], [-560, 590], [-576, 579.6], [-596.8, 565.6]]],
  ['rubble', [[-569.4, 555.4], [-565.4, 558.8], [-555.6, 567.6], [-546, 576.6], [-546, 588], [-549.8, 586], [-550.6, 577.6], [-557, 571.4], [-564.4, 561.6], [-568.4, 556.4]]],
  ['deepturf', [[-590.9, 555.4], [-574.2, 555.4], [-574.2, 561.7], [-581.6, 569.6], [-586.4, 569.4], [-587.1, 562.4], [-590.7, 561.5]]],
  ['playstone', [[-574.4, 562], [-560, 569], [-556.6, 571.4], [-550.8, 577.1], [-550.8, 586.2], [-553.9, 589.1], [-561.5, 586.4], [-564.8, 585], [-563.8, 582.6], [-568.6, 579.2], [-571.7, 580.5], [-573.1, 576.8], [-578.2, 572.7], [-581.4, 569.8]]],
  ['beachsand', [[-574, 555.6], [-569.6, 555.6], [-567.2, 558.3], [-565.9, 561.7], [-559.3, 567.5], [-560.7, 569.6], [-565.5, 569.2], [-568.9, 566.1], [-572, 563], [-574, 562.6]]],
];
/** Nothing is planted or set out there by chance. */
export const KUNGSHOJD_KEPT = [WHOLE];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
export const KUNGSHOJD_THINGS = [
  ['tower', -584.4, 565.6, 0.6, 0.6, 3], ['rocker', -579.6, 557.4, 0.3, 0.4, 0], ['rocker', -576, 557, 1.2, 0.6, 1], ['bar', -588.6, 558, 1.5, 0.7, 3], ['rocker', -570.6, 558.6, 0.6, 0.3, 1], ['rocker', -568.8, 560.8, 1.3, 0.7, 0], ['ropes', -566.4, 564.6, 0.9, 0.5, 3], ['logs', -562.4, 567.4, 0.7, 0.5, 3],
  ['logs', -569.8, 572.4, 0.85, 0.4, 3], ['tower', -564.2, 574.8, 0.85, 0.3, 3], ['pyramid', -560.6, 578.4, 0.4, 0.5, 0], ['nest', -555.6, 581.4, 0.9, 0.4, 1], ['nest', -558.4, 585, 0.2, 0.7, 1], ['rocker', -563, 585.8, 0.5, 0.4, 0],
  ['greenBench', -573, 568.2, 0.95, 0.5, 0], ['greenBench', -576.4, 570, 0.5, 0.5, 0], ['greenBench', -553.6, 587, -0.6, 0.5, 0],
];
export const kungshojdPlay = (ctx) => playPlaces(ctx, [{ things: KUNGSHOJD_THINGS, edge: [] }]);
