// Between the orange towers on Fiolgatan and the tramway, x -3010 to -2868, z 5262 to 5600: sand to play on, the round seats by the lane and the cars at the foot of the towers, traced on the city's aerial photos of 2019 and 2025 (CC0).
// The asphalt, with the round aprons of the towers: fiolgatan-towers-ground.js. Which thing to play on stands where is a guess. Format: ../far.js
import { disc } from '../brunnsbo-towers.js';

const SEATS = [[-2964.7, 5336], [-2935, 5391.5], [-2981.3, 5508.5]];

export const COURTS = [
  ['#c4ab94', [[-2997.6, 5356.3], [-2983.9, 5364.2], [-2995, 5380.9], [-3008.8, 5371.6]]],
  ...SEATS.map(([x, z]) => ['#cfc9be', disc(x, z, 4.2)]),
];

/** Three benches round each seat, under a hedge that goes three quarters of the way. */
export const BLOCKS = SEATS.flatMap(([x, z]) => [30, 150, 270].map((turn) => { const a = (turn * Math.PI) / 180; return [+(x + 2.4 * Math.sin(a)).toFixed(2), +(z + 2.4 * Math.cos(a)).toFixed(2), 1.8, 0.5, 0.45, turn, '#8a6f55', 0]; }));

export const PLAY = [['swings', -2991.5, 5364.5, 0.6, 0.5, 1], ['tower', -2999, 5370.5, 0.4, 0.5, 2]];

export const ROWS = [[-2983.2, 5312.5, -2974.5, 5304.8, 5, -48, 90], [-2928.3, 5340.3, -2919.2, 5334.2, 4, -56, 75]];
