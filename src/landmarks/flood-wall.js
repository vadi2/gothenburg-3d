// Packhuskajen as rebuilt in 2021: setts, a path of slabs and a low granite wall against floods, with benches in it and steps over it. Measured on the aerial
// photo of 2025, straightened along the edge; the lamps from the city's survey. docs/reference/river-front.md. No three.js: furniture.js asks here too.
export const ORIGIN = [-520.5, -6.4], ALONG = [0.5305, -0.8477]; // world x, z: the corner of the quay, and the way its edge runs from there
export const TURN = Math.atan2(-ALONG[1], ALONG[0]); // a model with this rotation.y has s along x and t along z
export const HIGH = 0.8, THICK = 0.5;
/** Stretches of wall: s, t of both ends in m. s: along the edge, t: away from the water. Between them one walks through. */
export const WALLS = [[12.2, 6, 60, 6], [67.5, 6, 147, 6], [157.5, 6, 252, 6], [12.2, 6.3, 12, 65], [147, 6.3, 147, 9], [157.5, 6.3, 157.5, 9]];
export const STAIRS = [83, 180];              // s of the steel steps over it
export const BENCHES = [21.3, 97, 121.6, 171, 205.1]; // s; the map has them at 84.7 and 179.3, where the photo shows steps
/** World x, z of the lamps with two bells each. */
export const LAMPS = [[-509.1, -10], [-504.7, -20.1], [-497.4, -31.9], [-490, -43.9], [-482.5, -55.6], [-475.2, -67.7], [-467.8, -79.5], [-460.4, -91.4], [-453, -103.3], [-444.7, -116.4],
  [-437.7, -127.5], [-431.9, -136.8], [-424.4, -149], [-416.9, -160.8], [-409.5, -172.7], [-402.2, -184.7], [-494.7, -1.5], [-479.7, 7.6], [-464.9, 16.4]];

export const world = (s, t) => [ORIGIN[0] + ALONG[0] * s - ALONG[1] * t, ORIGIN[1] + ALONG[1] * s + ALONG[0] * t];
export const local = (x, z) => [(x - ORIGIN[0]) * ALONG[0] + (z - ORIGIN[1]) * ALONG[1], -(x - ORIGIN[0]) * ALONG[1] + (z - ORIGIN[1]) * ALONG[0]];

/** Is the mapped bench at x,z one of those in the wall? Those further on are the timber ones of museum-quay.js. */
export function inFloodWall(x, z) {
  const [s, t] = local(x, z);
  return s > 12 && s < 210 && t > 4 && t < 7.5;
}
/** Does the lamp at x,z stand where one of LAMPS does? */
export const isQuayLamp = (x, z) => LAMPS.some(([lx, lz]) => Math.hypot(lx - x, lz - z) < 3);
