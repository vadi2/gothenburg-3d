// The row houses in the hills north of Brunnsbo (T72), and the walls round their gardens: six lines of homes, all turned the same way, measured in a frame of their own.
// Outlines: the city's map; how far the gardens reach is read off its aerial photo of 2025. How high the walls are is a guess from their shadows.
const EAST = [0.9643, 0.2647]; // across the rows: x east, z south

/** The place of (x, z) in the frame of the rows, m: u across them to the east, v along them to the south. */
export const across = (x, z) => [x * EAST[0] + z * EAST[1], z * EAST[0] - x * EAST[1]];
const back = (u, v) => [u * EAST[0] - v * EAST[1], u * EAST[1] + v * EAST[0]];

const row = (house, garden, from, to, homes, closed = 1) => ({ house, garden, from, to, homes, closed });
/** u of a row's two fronts, how far its gardens reach (to the west below 0), its ends in v, how many homes, and 0 where garages close the gardens. */
export const WALLED = [
  row([-83.7, -70.4], -8.1, -3518.3, -3464, 7, 0), row([-83.7, -70.4], -9, -3460.1, -3414, 6),
  row([-59.5, -46.7], 8.1, -3518.1, -3464, 7, 0), row([-59.5, -46.7], 8.8, -3444.2, -3413.7, 4),
  row([-11.4, 1.6], -8, -3518.3, -3464.2, 7, 0), row([-11.4, 1.6], -8.8, -3444.2, -3413.2, 4),
  row([12.6, 25.3], 8.5, -3517.9, -3464.4, 7), row([12.6, 25.3], 8.5, -3459.8, -3413.4, 6),
  row([43.9, 56.9], -8.5, -3518.1, -3463.8, 7), row([43.9, 56.9], -8.5, -3459.7, -3413.4, 6),
  row([68, 81], 8.5, -3503.2, -3463.6, 5), row([68, 81], 8.5, -3444.5, -3413.4, 4),
];

const TALL = 1.8, THICK = 0.2, PIECE = 4.5, WHITE = '#d6d3ca'; // m: a wall goes down a slope in steps of one piece
const TURN = -Math.atan2(EAST[1], EAST[0]) * 180 / Math.PI;

/** One wall from (u0, v0) to (u1, v1) as BLOCKS of far-yards-plan.js. */
function wall(u0, v0, u1, v1) {
  const long = Math.hypot(u1 - u0, v1 - v0), n = Math.ceil(long / PIECE), along = u0 === u1;
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    return [...back(u0 + (u1 - u0) * k, v0 + (v1 - v0) * k), long / n + (along ? 0 : THICK), THICK, TALL, TURN + (along ? 90 : 0), WHITE];
  });
}

/** A wall between every two gardens and at both ends, and one along the path behind. */
export const ROW_WALLS = WALLED.flatMap(({ house, garden, from, to, homes, closed }) => {
  const near = garden < 0 ? house[0] - 0.1 : house[1] + 0.1, far = (garden < 0 ? house[0] : house[1]) + garden;
  const between = Array.from({ length: homes + 1 }, (_, i) => from + (to - from) * i / homes).flatMap((v) => wall(near, v, far - Math.sign(garden) * 0.15, v));
  return closed ? [...between, ...wall(far, from, far, to)] : between;
});

/** The path between the gardens of two rows that lie back to back, as COURTS of far-yards-plan.js. */
export const ROW_PATH = ['#77736d', [[33.95, -3520], [35.25, -3520], [35.25, -3411], [33.95, -3411]].map(([u, v]) => back(u, v))];
