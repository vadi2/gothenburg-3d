// The hedge labyrinth in Slottsskogen, 26 m across: seven round lanes with tall hedges between them (docs/reference/linneplatsen-and-slottsskogen.md).
// The lanes and the openings from one to the next are paths on the map; the hedges stand halfway. No three.js or ctx: workers use this too.
export const LABYRINTH = { x: -1115.1, z: 2069.6, r: 12 }; // r: beyond the outermost lane
const LANE = 0.7; // m wide
export const RINGS = [[1.75, 0.6], [3.3, 0.85], [4.75, 0.7], [6.2, 0.85], [7.7, 0.75], [9.15, 0.8], [10.65, 0.8], [12.45, 1.1]]; // of hedge: radius, width

const inside = (x, y) => (x / 10 - LABYRINTH.x) ** 2 + (y / 10 + LABYRINTH.z) ** 2 < LABYRINTH.r ** 2;
/** Width in m of street s if it is a lane of the labyrinth, else undefined. */
export function labyrinthPath({ c, p }) {
  if (c !== 'footway' || !inside(p[0], p[1])) return undefined;
  for (let i = 2; i < p.length; i += 2) if (!inside(p[i], p[i + 1])) return undefined;
  return LANE;
}
