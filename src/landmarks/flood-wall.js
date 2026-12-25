// Packhuskajen as rebuilt in 2021: setts, a path of slabs and a low granite wall against floods, with benches in it and steps over it. Measured on the aerial
// photo of 2025, straightened along the edge; the wall and the lamps from the city's survey. docs/reference/river-front.md. No three.js: furniture.js asks here too.
export const ORIGIN = [-520.5, -6.4], ALONG = [0.5305, -0.8477]; // world x, z: the corner of the quay, and the way its edge runs from there
export const TURN = Math.atan2(-ALONG[1], ALONG[0]); // a model with this rotation.y has s along x and t along z
export const HIGH = 0.8, THICK = 0.7;
/** Stretches of wall: s, t of both ends of its middle line in m. s: along the edge, t: away from the water. The gap at s 65.8 leads between two more walls
 *  and back, as the footpath on the map does; in reality one goes up and down a ramp there. */
export const WALLS = [[11.4, 6.1, 64.7, 6.05], [66.8, 6.05, 146.9, 5.85], [157.1, 5.85, 252.9, 5.55], // along the water
  [11.75, 6.45, 11.75, 66.1], [146.55, 6.2, 146.55, 17], [146.2, 16.7, 141.1, 16.7], [157.45, 6.2, 157.45, 21.7], [64.4, 6.4, 64.4, 9.2], [64.75, 8.85, 86.4, 8.85], [75.4, 11.6, 90.3, 11.6]];
export const STAIRS = [14.4, 240.8];                   // s of the steel steps over it
export const BENCHES = [23.9, 83.5, 121.6, 178.3, 205.1]; // s of the middle; the map has them up to 2.6 m off
/** World x, z of the lamps with two bells each. */
export const LAMPS = [[-509.1, -10], [-504.7, -20.1], [-497.4, -31.9], [-490, -43.9], [-482.5, -55.6], [-475.2, -67.7], [-467.8, -79.5], [-460.4, -91.4], [-453, -103.3], [-444.7, -116.4],
  [-437.7, -127.5], [-431.9, -136.8], [-424.4, -149], [-416.9, -160.8], [-409.5, -172.7], [-402.2, -184.7], [-394.9, -196.6], [-387.3, -208.5], [-494.7, -1.5], [-479.7, 7.6], [-464.9, 16.4]];

export const world = (s, t) => [ORIGIN[0] + ALONG[0] * s - ALONG[1] * t, ORIGIN[1] + ALONG[1] * s + ALONG[0] * t];
export const local = (x, z) => [(x - ORIGIN[0]) * ALONG[0] + (z - ORIGIN[1]) * ALONG[1], -(x - ORIGIN[0]) * ALONG[1] + (z - ORIGIN[1]) * ALONG[0]];

/** Is the mapped bench at x,z one of those in the wall? Those further on are the timber ones of museum-quay.js. */
export function inFloodWall(x, z) {
  const [s, t] = local(x, z);
  return s > 12 && s < 210 && t > 4 && t < 7.5;
}
/** Is x,z on the quay's edge in front of the wall? It lies flush with the setts there: bridges.js. */
export function onNewEdge(x, z) {
  const [s, t] = local(x, z);
  return s > 0 && s < WALLS[2][2] && Math.abs(t) < 0.5; // the map cuts moored ships out of the water 0.9 m further out
}
/** Middle line of the wall by the water at s. */
export const wallAt = (s) => { const [s0, t0, s1, t1] = WALLS.slice(0, 3).find((w) => s <= w[2]) ?? WALLS[2]; return t0 + ((t1 - t0) * (s - s0)) / (s1 - s0); };
/** Is the lamp at x,z of the map one of LAMPS? It has one of them 4.4 m off. */
export const isQuayLamp = (x, z) => LAMPS.some(([lx, lz]) => Math.hypot(lx - x, lz - z) < 5);
/** World x, z in front of the wall for a bin the map has in it, or against it: that is where they stand on the photos. */
export function beforeWall(x, z) {
  const [s, t] = local(x, z);
  return s > WALLS[0][0] && s < WALLS[2][2] && Math.abs(t - wallAt(s)) < 0.75 ? world(s, wallAt(s) - 0.7) : [x, z];
}
/** Is x,z in the passage behind the gap, or at its mouth? People keep to the middle there. */
export function inPassage(x, z) {
  const [s, t] = local(x, z);
  return s > 65 && s < 90 && t > 5 && t < 11.5;
}
/** Width in m of street s of the roads layer if it is the way through the passage: its edges are under the walls. Otherwise undefined. */
export const passagePath = ({ c, p }) => (c === 'pedestrian' && inPassage(p[2] / 10, -p[3] / 10) ? 3 : undefined);
/** For a bench the map has at x,z against the back of the passage's middle wall: its place there with its back to the stone; otherwise null. */
export function passageBench(x, z) {
  const [s, t] = local(x, z);
  if (s < 64 || s > 70 || t < 8.5 || t > 10) return null;
  const [wx, wz] = world(s, 9.65);
  return { x: wx, z: wz, rot: Math.atan2(-ALONG[1], ALONG[0]) };
}
