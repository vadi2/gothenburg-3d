// Three play yards in Guldheden after the city's aerial photo of 2025, to about half a metre (T52): the court of the six-sided house at 510, 3255, the
// kindergarten by the tram at 490, 2655 and Mossebergsskolan's yard at 325, 2809. Where each thing stands is seen; from above it is often a guess which sort it is. Their ground: pipeline/guldheden_yards.py.
import { onGround, thingsIn } from './skar-play.js';

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const COURT = [['swings', 499.3, 3254.2, 0.1, 0.4, 3], ['nest', 504.9, 3257.3, 1.35, 0.3, 3], ['rocker', 501.2, 3260.3, 0.3, 0.4, 0], ['tower', 503.2, 3249.8, 0.8, 0.6, 0], ['logs', 511.4, 3240.8, 1.1, 0.5, 3], ['rocker', 515.8, 3243.2, 0.6, 0.7, 1]];
const NURSERY = [['tower', 493.0, 2653.2, 0.5, 0.4, 3], ['nest', 496.2, 2666.3, 1.5, 0.5, 3], ['rocker', 492.7, 2660.3, 0.3, 0.4, 0], ['rocker', 488.6, 2660.6, 1.2, 0.7, 1], ['rocker', 497.9, 2658.7, 0.8, 0.2, 2]];
// A climbing net on its square of gravel; logs and a tower round the bed of shrubs.
const SCHOOL = [['pyramid', 318.7, 2809.7, 0.6, 0.5, 3], ['logs', 325.1, 2801.4, 2.2, 0.4, 0], ['tower', 329.6, 2802.6, 1.1, 0.6, 1]];

export const guldhedenPlay = (ctx) => [{ x: 501.5, z: 3254, r: 16, edge: [], things: onGround(ctx, COURT) }, { x: 323, z: 2806, r: 12, edge: [], things: onGround(ctx, SCHOOL) }];

/** What stands in the yard of the kindergarten, or null in another yard. inside(x, z): is that in the yard? */
export const guldhedenYard = (ctx, inside) => thingsIn(ctx, inside, NURSERY);
