// The four courts south of the new houses at Fyrklöversgatan, open towards the slab across the street, off the city's aerial photo of 2025, to about half a metre: paving, beds with shrubs,
// lawns, and a pergola over a sandpit. Heights and what grows there are guesses. The last has growing boxes instead, and grit where the pergola would be.
const E = [0.9957, 0.0927];
/** at: a point in the court, metres east and south, from which u runs along the houses and v away from them; drives: u of the drives that the map has across it; trees: u and v of
 * those the map has where a bed is; pergola: where along the court, a metre or two from the photo if a drive runs there. */
const COURTS = [
  { at: [-2187, -2268.2], drives: [-4.4], trees: [[-10.8, 2.8], [-15.6, 2.5], [-22.8, -0.9]], pergola: 1.8 },
  { at: [-2123.2, -2262.3], drives: [-31.6, -14.8, 3], trees: [], pergola: -3.2 },
  { at: [-2058.3, -2256], drives: [-26.5, -8.8], trees: [], pergola: 0 },
];
const LAST = { at: [-1988.8, -2250.8], drives: [-9, 11.2], trees: [] };
const DRIVE = 2.3, TRUNK = 0.9, LEAST = 1; // m that a drive takes on either side of its middle, a trunk in a row of shrubs, and the shortest piece

const put = ({ at: [x, z] }, points) => points.map(([u, v]) => [x + E[0] * u - E[1] * v, z + E[1] * u + E[0] * v]);
/** The parts from u0 to u1 that are free of these, each [u, m on either side]. */
const free = (u0, u1, taken) => [...taken, [u1, 0]].sort((a, b) => a[0] - b[0]).reduce(({ from, parts }, [u, r]) => {
  const to = Math.min(u1, u - r);
  return { from: Math.max(from, u + r), parts: to - from > LEAST ? [...parts, [from, to]] : parts };
}, { from: u0, parts: [] }).parts;
const across = ({ drives }) => drives.map((u) => [u, DRIVE]);

/** Ground: kind, u and v of one corner, u and v of the other. */
const GROUND = [['slab', -31, -7.2, 7.4, 4.2], ['grass', -3, -7, 7, -4.7], ['grass', -15.2, -4, -7, 0.8], ['mud', -26.4, -2.8, -21.6, 0.6], ['mud', -23, 1.8, -8, 4]];
const GROUND_LAST = [['slab', -26, -6.5, 15.5, 5.2], ['grass', -6, -5.6, 2, -1.2], ['grass', 5, -6.2, 14.6, -2], ['mud', -25.2, -1.8, -18.8, 0.8], ['mud', -25.5, 3.2, 15, 4.9], ['grit', 4, -1.8, 15, 2.8]];
const lay = (court, ground) => ground.flatMap(([kind, u0, v0, u1, v1]) => free(u0, u1, across(court)).map(([a, b]) => [kind, put(court, [[a, v0], [b, v0], [b, v1], [a, v1]])]));
/** For BESIDE in features/pitches.js; the later is seen. */
export const KVILLERED_GROUND = [...COURTS.flatMap((c) => lay(c, [...GROUND, ['sand', c.pergola - 3, -4.2, c.pergola + 3, 0]])), ...lay(LAST, GROUND_LAST)];

/** Rows of shrubs: u from, u to, v, how wide. */
const ROWS = [[-22.6, -8.4, 2.9, 1.5], [-25.6, -22.4, -1.2, 1.8]], ROWS_LAST = [[-25, 14.5, 4, 1.2], [-24.6, -19.4, -0.6, 1.6]];
const plant = (court, rows) => rows.flatMap(([u0, u1, v, wide]) => free(u0, u1, [...across(court), ...court.trees.filter((t) => Math.abs(t[1] - v) < wide / 2 + 0.5).map(([u]) => [u, TRUNK])])
  .map(([a, b]) => [...put(court, [[a, v], [b, v]]), wide]));
/** The same in world metres: from, to, how wide. */
export const KVILLERED_ROWS = [...COURTS.flatMap((c) => plant(c, ROWS)), ...plant(LAST, ROWS_LAST)];

/** Pergolas, four small ones that make a large one, and growing boxes: { x, z, rot }. */
const stand = (court, points) => put(court, points).map(([x, z]) => ({ x, z, rot: -Math.atan2(E[1], E[0]) }));
export const KVILLERED_PERGOLAS = COURTS.flatMap((c) => stand(c, [[-1.62, -1.4], [1.62, -1.4], [-1.62, 1.4], [1.62, 1.4]].map(([u, v]) => [u + c.pergola, v])));
export const KVILLERED_BOXES = stand(LAST, [0, 1, 2].flatMap((i) => [[-4.6 + 2 * i, -0.2], [-4.6 + 2 * i, 1.8]]));
