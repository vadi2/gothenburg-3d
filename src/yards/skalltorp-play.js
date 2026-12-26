// The playground beside the gravel pitch in the north of Skälltorp (T65), which the map does not have, after the city's aerial photo of 2025, to about half a metre: rubber in beige, blue and green, and what stands on it.
// Where each thing stands is seen; which sort it is, is a guess from above. The pitch itself: ADDED in pipeline/pitches.py.
import { placesOf } from './skar-play.js';

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SKALLTORP_GROUND = [
  ['court', [[-417.1, -3201.9], [-415.1, -3202.4], [-411.2, -3200.9], [-410.7, -3197.7], [-408.7, -3194.9], [-410.7, -3191.3], [-410.9, -3189.9], [-413.4, -3189.7], [-415.3, -3188.4], [-416.6, -3190.6], [-417, -3195.6]]],
  ['blue', [[-411.2, -3200.9], [-408.7, -3199.1], [-407.1, -3196.6], [-406.6, -3193.8], [-407.6, -3190.2], [-410.9, -3189.9], [-410.7, -3191.3], [-408.7, -3194.9], [-410.7, -3197.7]]],
  ['green', [[-415.3, -3188.4], [-413.4, -3189.7], [-410.9, -3189.9], [-407.6, -3190.2], [-408.4, -3188.1], [-410.3, -3185.2], [-413.4, -3183.1], [-414.7, -3184.5]]],
  // the corner for the small ones, by the path
  ['court', [[-397.9, -3182], [-395.1, -3180.6], [-396.4, -3177.4], [-400.5, -3179.4]]],
  ['green', [[-400.5, -3179.4], [-396.4, -3177.4], [-397.3, -3175.9], [-400.9, -3174.7], [-404.1, -3174.7]]],
];
const PLACES = [
  [-411.5, -3193, 14, [['tower', -413.6, -3199, 0.7, 0.6, 1], ['tower', -413.8, -3193.4, 1.6, 0.3, 0], ['swings', -411.4, -3187.7, -0.66, 0.5, 1], ['rocker', -409, -3192.9, 0.4, 0.6, 1]]],
  [-400, -3177, 6, [['rocker', -400.1, -3176.6, 1.2, 0.3, 1]]],
];
export const skalltorpPlay = (ctx) => placesOf(ctx, PLACES);
