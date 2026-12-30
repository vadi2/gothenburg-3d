// The restaurant garden on the northern side of Heden: two yards of long tables, for features/shops/yard-cafes.js. Where the tables with parasols stand, and the parasols' colours, is read off the city's
// aerial photo of 2025 (CC0), x east and z south, to about half a metre. That every table is a long one, and which way it stands, is a guess: on the photo they are dark specks (docs/reference/heden.md).
const AT = [682.4, 359], ALONG = 0.665, PINK = '#d77fa6', SEA = '#4fb3ad', WHITE = '#e8e4da';
const uv = ([x, z, parasol]) => { const dx = x - AT[0], dz = z - AT[1]; return [dz * Math.sin(ALONG) - dx * Math.cos(ALONG), dx * Math.sin(ALONG) + dz * Math.cos(ALONG), parasol]; }; // along the white house's wall, and away from it
export const HEDEN_GARDEN = {
  at: AT, along: ALONG, size: [32, 15], small: [], planters: [],
  long: [
    // The western yard: under the pale awning's edge, then row by row down to the gravel of the field
    [660.5, 376.9, SEA], [664.5, 373.9, SEA], [668.4, 371, SEA], [671.2, 373.2, PINK], [665.7, 376.8, WHITE], [668.6, 376], [671.6, 376.4],
    [661.6, 380.2, PINK], [665.4, 380.9, WHITE], [668.4, 380.1, PINK], [671.4, 379.4, WHITE], [674.4, 377.6, WHITE], [675.6, 380.6, WHITE],
    [663.7, 383.6], [666.6, 384, WHITE], [669.8, 384.5, PINK], [672.5, 382.8, WHITE], [666.4, 387.1, PINK],
    // The eastern yard
    [680, 364.8, SEA], [677.6, 367, PINK], [682.6, 366.2], [680.2, 369.4], [683.2, 369.4, WHITE], [686.6, 371.4, PINK], [683.2, 372.6], [680.3, 373], [682.6, 375.3, WHITE],
  ].map(uv),
};
