// The roofs of the house at Landala torg (T51): two broad hips of brown sheet, shifted against each other, and between them lower roofs and plant.
// Traced in the city's aerial photo of 2025 (CC0), on the outlines of the map. How steep the slopes are and how high the pieces in the middle stand is a guess. docs/reference/landala.md
import { alongEdge } from './roof-frame.js';

const EDGE = 0.72; // m from the flat roof behind the parapet, where `works` begins, to just above the edge of the walls
const BROWN = { skin: 'landalaBrown', walls: EDGE }, RISE = 3.6;

const north = alongEdge(194.9, 1558.6, 228.8, 1535.9), south = alongEdge(208.1, 1578.6, 272.2, 1535.7);
const machine = (on, u, v, w, d, walls) => on(u - w / 2, v - d / 2, u + w / 2, v + d / 2, { skin: 'pale', walls });

/** The northern block: one hip, and machines low on its slope towards the other. */
export const CENTRE_NORTH = [
  north(0.1, 0.1, 40.7, 23.8, { ...BROWN, rise: RISE, ridge: 0.47, hip: [0.19, 0.2] }),
  machine(north, 11.5, 21.6, 6.6, 2.2, 3.4), machine(north, 5.4, 19.8, 2.2, 1.5, 3.2),
  ...[22.9, 24.2, 25.5, 26.8, 28.1].map((u) => machine(north, u, 21.7, 1, 1.5, 2.9)),
];
/** The southern one. Its ridge is broken off between the two ends: there a flat roof with two fans lies lower, and towards the square a lower strip still. */
export const CENTRE_SOUTH = [
  south(0.1, 1, 29.5, 23.2, { ...BROWN, rise: RISE, ridge: 0.45, hip: [0.27, 0] }),
  south(50.3, 0.1, 77, 23.2, { ...BROWN, rise: RISE, ridge: 0.47, hip: [0, 0.26] }),
  south(29.5, 17, 50.3, 23.2, { ...BROWN, rise: 1.86, ridge: 0 }), // the slope to the street runs through
  south(29.5, 6.5, 50.3, 17, { skin: 'brown', walls: EDGE + 1.86 }),
  south(29.5, 1.5, 34, 6.5, { skin: 'landalaBrown', walls: 1.8 }), south(34, 2.9, 49.2, 5, { skin: 'landalaBrown', walls: 1.1 }),
  machine(south, 45.4, 11.6, 1.5, 1.5, 4), machine(south, 37.9, 14, 1.5, 1.5, 4),
];
