// Round Ugglums skola and Sävedalens kyrka, off the city's aerial photo of 2021, to about a metre: the green ball court with its lines, the ground one plays on, and the red paving before the parish hall (T67).
// The asphalt is in savedalen-north.js, from "yards" in pipeline/far/savedalen-north.json. Which sort a thing to play on is was guessed from its shadow.
import { lines } from '../kviberg-grounds.js';

const COURT = [[6063.5, -2372.2], [6096.2, -2381.7], [6102.5, -2360.4], [6070.6, -2349.2]];

export const COURTS = [
  ['#4d8757', COURT],
  ['#a99c88', [[6098.1, -2403.8], [6105, -2410.1], [6116.2, -2411.9], [6121.9, -2403.8], [6121.2, -2391.9], [6115, -2388.8], [6105, -2390.7]]],
];
export const LINES = lines([, , [[6064.6, -2371.1], [6095.6, -2380.4], [6071, -2350.4]]]);
export const PAVED = [['#8d6455', [[6243.2, -2350.4], [6249.5, -2355.4], [6252, -2345.4], [6249.5, -2343], [6243.9, -2343]]]];
export const PLAY = [
  ['swings', 6108.8, -2405.4, 0.5, 0.5, 1], ['tower', 6114.4, -2396.4, 0.2, 0.5, 0], ['rocker', 6114, -2401.3, 0.8, 0.5, 2], ['logs', 6107, -2399.5, 0.4, 0.5, 3], ['nest', 6103.4, -2401.3, 1.2, 0.5, 1],
];
