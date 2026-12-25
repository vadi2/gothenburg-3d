// The yards of the old prison of Härlanda (T74), after the city's aerial photo of 2025: fine reddish gravel between the houses and in the round
// exercise yard, with two oval lawns to the east. Metres from the middle of the cell building, as in src/features/landmarks/harlanda-prison.js.
const TURN = (-68.36 * Math.PI) / 180, C = Math.cos(TURN), S = Math.sin(TURN);
const world = ([x, z]) => [2942.7 + x * C + z * S, -1068 - x * S + z * C];
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const oval = (x, z, a, b) => Array.from({ length: 20 }, (_, i) => [x + a * Math.cos((i * Math.PI) / 10), z + b * Math.sin((i * Math.PI) / 10)]);

/** For BESIDE in features/pitches.js; the later lies on the earlier. */
export const PRISON_GROUND = [
  ['redgravel', box(-53.3, 34.3, 6, 27.4)], ['redgravel', box(34.3, 55, -26, 17.5)], ['redgravel', box(-53.3, 34.3, -26, -6)], ['redgravel', box(-39.2, 33.3, -40.6, -26)],
  ['redgravel', box(-53.3, -47, -6, 6)],
  ['redgravel', [[55, 17], [59.6, 16.8], [62.8, 15.5], [67.3, 12.1], [69.3, 9.6], [71.1, 6.2], [71.8, 3.3], [72.1, -0.4], [71.1, -5.3], [69.7, -8.7], [67.1, -12.1], [63.4, -14.8], [59.2, -16.6], [55, -17]]],
  ['grass', oval(-29.6, -15.6, 9.2, 4.9)], ['grass', oval(16.5, -17.4, 8.6, 5.9)],
].map(([surface, ring]) => [surface, ring.map(world)]);
