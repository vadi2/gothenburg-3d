// The asphalt of streets, the same on the ground (street-surfaces.js) and on bridges (bridges.js).
// Measured on 60 streets in the city's aerial photo of 2025: a neutral grey, 142 to 170 of 255 in the sun, from the motorway to the service road, in one even
// tone along the street. Under the game's warm noon sun that is a stone a little bluer than grey. Browner and with clouds in it, it looked like poured concrete.
/** Its colour, linear. */
export const ASPHALT_GREY = 'vec3(0.143, 0.146, 0.149)';
/** The same for what roads.js and bridges.js have painted #4b4e53. */
export const ASPHALT_TINT = 'vec3(2.03, 1.92, 1.72)';
/** What they paint a cycle path: 1.04 times as light as the street beside it and a little warmer, as in the middle of 30 pairs on the same photo. */
export const CYCLE_PAINT = '#4e5053';
/** GLSL: how much paler it is where it is old. far, close: noise of 600 m and of 120 m. */
export const asphaltAge = (far, close) => `(0.72 + 0.42 * ${far} + 0.14 * ${close})`;
