// The fenced playground between two streets in Änggården (T61), off the city's aerial photo of 2025: a tower whose slide points south-west, a frame to climb, swings and two things on springs. Its ground is the map's: worn earth, as in the photo. Which sort the last four are is a guess.
import { thingsIn } from './skar-play.js';

const THINGS = [['tower', -1050.2, 2903.8, -0.64, 0.4, 1], ['pyramid', -1056.2, 2912, 0.2, 0.5, 0], ['swings', -1054, 2920.2, 1.5, 0.4, 3], ['rocker', -1055.7, 2916, 0.3, 0.3, 0], ['rocker', -1051.8, 2916.1, 1.2, 0.6, 1]];

export const anggardenPlay = (ctx, inside) => thingsIn(ctx, inside, THINGS);
