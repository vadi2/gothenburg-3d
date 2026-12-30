// What stands on the two small playgrounds in Vasaparken (T46). That each has two groups of pale things some 2 to 3 m across is seen on the city's aerial photos of 2021 and 2025 (CC0); what they are is a guess.
// Their floor: yards/park-ground.js. Their low walls: the city's survey (pipeline/park_walls.py).
import { playPlaces } from './kalltorp-play.js';

const PLACES = [
  { things: [['logs', 236.4, 1038, 1.2, 0.3, 3], ['bar', 235.8, 1041.6, 0.3, 0.6, 3]], edge: [] },
  { things: [['logs', 237.6, 1052.2, 0.4, 0.7, 3], ['bar', 236, 1057.2, 0.2, 0.4, 3]], edge: [] },
];
export const vasaparkenPlay = (ctx) => playPlaces(ctx, PLACES);
