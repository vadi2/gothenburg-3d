// The four courts south of the new houses at Fyrklöversgatan, open towards the slab across the street, off the city's aerial photo of 2025, to about half a metre: paving, a bed with shrubs
// along the street, lawns, and a pergola over a sandpit. Heights and what grows there are guesses. The last has growing boxes instead, and grit where the pergola would be.
/** The middle of the pergola in three of them, metres east and south; u runs along the houses, v away from them. */
const COURTS = [[-2187, -2268.2], [-2123.2, -2262.3], [-2058.3, -2256]], LAST = [-1988.8, -2250.8];
const E = [0.9957, 0.0927];
const put = ([x, z], points) => points.map(([u, v]) => [x + E[0] * u - E[1] * v, z + E[1] * u + E[0] * v]);
const box = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const round = (u, v, a, b) => Array.from({ length: 14 }, (_, k) => [u + a * Math.cos((k * Math.PI) / 7), v + b * Math.sin((k * Math.PI) / 7)]);

const GROUND = [
  ['slab', box(-31, -7.2, 7.4, 4.2)], ['grass', [[-4.8, -7], [7, -7], [7, -4.6], [2, -4.4], [-1.5, -5]]], ['grass', round(-11, -1.6, 4.3, 2.7)], ['grass', box(3.8, -3.2, 7.2, 0.4)],
  ['mud', round(-24, -1.2, 2.6, 1.9)], ['mud', box(-23, 1.8, -8, 4)], ['sand', box(-3, -4.2, 3, 0)],
];
const GROUND_LAST = [
  ['slab', box(-26, -6.5, 15.5, 5.2)], ['grass', box(-6, -5.6, 2, -1.2)], ['grass', box(5, -6.2, 14.6, -2)], ['mud', round(-22, -0.6, 3.4, 1.4)], ['mud', box(-25.5, 3.2, 15, 4.9)], ['grit', box(4, -1.8, 15, 2.8)],
];
/** For BESIDE in features/pitches.js; the later is seen. */
export const KVILLERED_GROUND = [...COURTS.flatMap((c) => GROUND.map(([kind, ring]) => [kind, put(c, ring)])), ...GROUND_LAST.map(([kind, ring]) => [kind, put(LAST, ring)])];
const row = (c, u0, v0, u1, v1, wide) => [...put(c, [[u0, v0], [u1, v1]]), wide];
/** Rows of shrubs: from, to, how wide. */
export const KVILLERED_ROWS = [
  ...COURTS.flatMap((c) => [row(c, -22.6, 2.9, -16.4, 2.9, 1.5), row(c, -15.2, 2.9, -8.4, 2.9, 1.5), row(c, -25.6, -1.2, -22.4, -1.2, 1.8)]),
  row(LAST, -25, 4, -14, 4, 1.2), row(LAST, -12, 4, 0, 4, 1.2), row(LAST, 2, 4, 14.5, 4, 1.2), row(LAST, -24.6, -0.6, -19.4, -0.6, 1.6),
];
const turn = -Math.atan2(E[1], E[0]);
/** Pergolas, four small ones that make a large one, and growing boxes: { x, z, rot }. */
const stand = (c, points) => put(c, points).map(([x, z]) => ({ x, z, rot: turn }));
export const KVILLERED_PERGOLAS = COURTS.flatMap((c) => stand(c, [[-1.62, -1.4], [1.62, -1.4], [-1.62, 1.4], [1.62, 1.4]]));
export const KVILLERED_BOXES = stand(LAST, [0, 1, 2].flatMap((i) => [[-4.6 + 2 * i, -0.2], [-4.6 + 2 * i, 1.8]]));
