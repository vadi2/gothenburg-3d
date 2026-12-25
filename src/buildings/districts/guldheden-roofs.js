// What stands on the tiles of the bent house by the roundabout at Doktor Allards gata and is cut into them, for `tops` in ../slope-works.js.
// Traced on the city's aerial photo of 2025 (CC0), metres east and south; how high things are is a guess.
// Moved 1.5 m west and 2 m south, by which the photo leans there against the outline of the map;
// the terraces and the dormers over the stairs were then set to that outline.
import { inside } from '../shapes.js';

const SHEET = '#7f94a3';

export const ROUNDABOUT = [
  // Over the stairs: five on the outside. Towards the yard one on each side of the three wings.
  { kind: 'box', at: [280.9, 3217.8, 262.7, 3230.7, 251.6, 3247.8, 249.9, 3272, 259.7, 3295.4], w: 5, d: 4.4, col: SHEET },
  { kind: 'box', at: [289, 3221.6, 282.5, 3225.1, 271.4, 3232.5, 265.4, 3237, 256.8, 3266.2, 260.5, 3273.3], w: 4.6, d: 3.6, col: SHEET },
  // Terraces at the ends of the wings, under white pergolas.
  { kind: 'terrace', at: [289.4, 3229.7, 274, 3241, 265.3, 3272, 269.2, 3301.6], w: 7, d: 3.4 },
  { kind: 'pane', at: [275.8, 3220.2, 267.5, 3225.5, 283.6, 3219, 258, 3233.7, 265.6, 3230.6, 251.7, 3241.5, 252.7, 3249.5, 256.8, 3248.4, 249.9, 3266.1, 254, 3278.6, 257.1, 3289.3, 265.5, 3292.7, 266.5, 3288.7, 255.2, 3271.2], w: 1.1, d: 1.2 },
  { kind: 'stack', at: [252.4, 3276.3], w: 0.9, d: 1.8 },
];

/** Those of `tops` that stand on one part of a house: `ring` as in the city's data, decimetres and y north. */
export function topsOn(tops, ring) {
  return tops.map((t) => ({ ...t, at: t.at.filter((_, i) => { const k = i - (i % 2); return inside(ring, t.at[k] * 10, -t.at[k + 1] * 10); }) })).filter((t) => t.at.length);
}
