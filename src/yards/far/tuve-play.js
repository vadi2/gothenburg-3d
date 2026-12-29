// The playground below the wood in Tuve, x -3640 to -3604, z -3247 to -3200 (T60), traced on the city's aerial photo of 2025 (CC0); the court for ball games beside it is drawn already.
// What stands on it is read from above: the swings and the net on red rubber are plain, the rest is a guess. Format: ../far.js
const SLABS = '#aea296';

const PIT = [[-3624.8, -3234.4], [-3621.2, -3236.9], [-3616.9, -3231.9], [-3620.6, -3229.1]], GREY = [[-3628.5, -3230.0], [-3625.2, -3233.1], [-3622.2, -3230.0], [-3625.6, -3226.5]], RED = [[-3616.5, -3228.1], [-3613.1, -3231.5], [-3609.8, -3228.1], [-3612.8, -3223.9]];

export const COURTS = [
  [SLABS, [[-3631.0, -3231.2], [-3628.8, -3235.0], [-3620.6, -3240.6], [-3611.2, -3233.8], [-3608.8, -3228.8], [-3608.6, -3227.6], [-3612.9, -3222.6], [-3615.0, -3222.5], [-3620.6, -3215.0], [-3627.5, -3216.9], [-3630.0, -3223.8]], PIT, GREY, RED],
  ['#c9ae90', [[-3635.0, -3246.2], [-3630.2, -3241.5], [-3628.9, -3235.2], [-3631.1, -3231.4], [-3640.0, -3241.2]]],
  ['#c9ae90', PIT], ['#6d6a66', GREY], ['#a5543c', RED],
];

/** The walk from there past the hut to the street. */
export const YARDS = [[[[-3616.0, -3213.1], [-3613.5, -3215.0], [-3603.8, -3201.9], [-3606.0, -3199.8]]]];

export const PLAY = [['swings', -3618, -3222.4, 0.75, 0.5, 2], ['pyramid', -3613, -3227.6, 0.2, 0.5, 0], ['rocker', -3625.5, -3229.9, 0.5, 0.4, 1], ['sandpit', -3620.8, -3233, 0.8, 0.5, 3], ['tower', -3633.6, -3240.6, 0.8, 0.4, 0]];
