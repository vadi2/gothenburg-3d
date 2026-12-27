// The end walls of Kålltorp's flats. Nearly half have no windows at all, the others one or two columns of them, some behind balconies.
// Read off the walls that lean into view in the city's aerial photos of 2017, 2021 and 2025, all of them at the southern end. That the northern end has the same windows is a guess; balconies hang only on the southern one.
import { BAY, LAMELLA, baysOf } from '../styles.js';

/** [x, z of the middle of the house, which way its end looks in degrees east of south, its width in metres, columns of windows as parts of it from left to right, 1 for balconies in front of them,
 *  the side of the only door, east and north: without it the game may put one in the end, where a balcony hangs]. */
const ENDS = [
  [3885, -1828, -15, 12.66, [0.35, 0.57]], [3841, -1758, -16, 12.5], [3748, -1752, -16, 12.03], [3709, -1747, -11, 12.32, [0.37, 0.62]], [3668, -1730, -3, 12.71, [0.33, 0.66]],
  [3809, -1708, -15, 12.13], [3333, -1681, 26, 11.05], [3710, -1678, -16, 11.96, [0.15, 0.47]], [3357, -1626, 22, 11.4], [3587, -1589, 17, 12.49, [0.72], 1],
  [3390, -1543, 22, 11.35], [3431, -1530, 10, 12.71], [4042, -1067, -33, 10.26], [3815, -1048, -33, 12.07, [0.35], 1],
  [3992, -1046, -33, 10.79], [3942, -1024, -33, 12.07, [0.35], 1, [0.84, -0.55]], [4002, -1007, -33, 10.18, [0.2], 1], [4034, -1002, -33, 10.54, [0.2], 1], [3888, -998, -33, 10.93],
  [3811, -988, -33, 11.94, [0.15], 1], [3846, -987, -33, 12.1], [3950, -934, -33, 11.84], [3884, -909, -32, 11.82], [3424, -544, -5, 11.24],
  [3420, -515, -6, 11.65, [0.48]], [3417, -485, -4, 11.63], [3512, -396, 15, 10.84, [0.35, 0.75]], [3471, -393, 14, 10.74], [3417, -371, 6, 10.15, [0.42, 0.72]],
  [3549, -367, 14, 10.65, [0.5], 1], [3463, -337, 14, 10.82, [0.2, 0.72]], [3531, -329, 14, 10.84, [0.45], 1], [3425, -297, 6, 10.05, [0.28, 0.65]], [3512, -289, 15, 10.84, [0.25]],
  [3430, -224, 6, 11.05, [0.35]], [3471, -161, 46, 9.12, [0.4]], [3483, -22, -32, 11.1], [3527, -12, 9, 10.82, [0.3]], [3682, 38, 5, 10.97],
  [3520, 45, 5, 10.45, [0.3, 0.8]], [3567, 49, 5, 11.05, [0.45], 1], [3457, 55, 8, 10.3, [0.8], 1],
]; // At (4034, -1002) the photo has the column at 0.4: no window of the row stands behind a balcony there, see `withEnds`.

const PALE = '#dddbd4'; // balconies on a house that has no others

/** The middle of the bay nearest to each of `columns`, no two in the same, on a wall with `bays` of them. */
function middles(columns, bays) {
  const free = Array.from({ length: bays }, (_, b) => (b + 0.5) / bays);
  return columns.map((c) => free.splice(free.indexOf(free.reduce((p, q) => (Math.abs(q - c) < Math.abs(p - c) ? q : p))), 1)[0]);
}

/** The look `base` in the colour `wall`, with the ends that a line of `ENDS` says. */
function withEnds(base, wall, [, , turn, width, columns = [], balconies, shut]) {
  const a = (turn * Math.PI) / 180, to = [Math.sin(a), -Math.cos(a)], bays = baysOf(width, BAY[base.style]);
  const at = middles(columns, balconies ? baysOf(width, BAY[LAMELLA]) : bays); // extrude.js hangs balconies in bays of this width on every house
  const own = [base.balcony ?? { cols: [PALE], min: Infinity, both: 1 }].flat(); // none on the long sides: the first entry is about those
  return {
    ...base, walls: [wall], gable: wall, across: { to }, balcony: balconies ? [...own, { cols: own[0].cols, to, at, every: 1, from: 0, min: 6 }] : own,
    ...(shut && { shut }),
    ...(at.length && { strip: { at: at.map((m) => Math.floor(m * bays)).map((b) => [b / bays, (b + 1) / bays]), col: wall } }),
  };
}

/** Gives each of these houses in `houses`, lines [x, z, look, ...], a look of its own in `looks`. */
export function addEnds(houses, looks) {
  for (const [i, end] of ENDS.entries()) {
    const house = houses.find(([x, z]) => Math.hypot(x - end[0], z - end[1]) < 2), base = looks[house[2]];
    looks[house[2] = `kallEnds${i}`] = withEnds(base, base.walls[i % base.walls.length], end);
  }
}
