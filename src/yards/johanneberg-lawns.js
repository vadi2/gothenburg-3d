// What people have set up on the lawns between the slabs of Övre Johanneberg (T51), after the city's aerial photo of 2025, to about half a metre: a round place to grill with a low wall
// round its northern half, the terrace of the garden pavilion, another terrace, tables, and the playground in the wood south of Meijerbergsgatan's car park.
// Where each thing stands is seen; which sort of swing or table it is, is guessed. See docs/reference/johanneberg.md.
export const disc = (x, z, r) => Array.from({ length: 20 }, (_, i) => [x + r * Math.cos(i * 0.31416), z + r * Math.sin(i * 0.31416)]);

/** A low wall round x, z in `n` pieces of 2 m, `step` radians apart, from the angle `a` on (0 is east, clockwise on the map), as things for play-models.js. */
export const lowWall = (x, z, r, a, step, n) => Array.from({ length: n }, (_, i) => ['kerb', x + r * Math.cos(a + i * step), z + r * Math.sin(a + i * step), -(a + i * step) - Math.PI / 2, i / n, 3]);

const GRILL = [1012.2, 2225.4];

/** Surface and outline, as BESIDE in features/pitches.js. */
export const LAWN_GROUND = [
  ['slab', disc(...GRILL, 3.6)], ['slab', [[1015.4, 2224.9], [1021, 2224.9], [1021, 2226.1], [1015.4, 2226.1]]],
  ['slab', [[1008, 2084.9], [1015.8, 2084.9], [1015.8, 2090], [1008, 2090]]],
  ['slab', [[1011, 2264.5], [1014.5, 2260.2], [1018.2, 2263], [1015, 2266.3]]],
  ['sand', [[1144, 2004], [1148, 2002.4], [1153, 1999.5], [1157, 2000], [1159.6, 2003], [1160, 2006.6], [1155, 2009.5], [1150.4, 2012], [1147, 2014.6], [1145, 2010.4]]],
];

/** Shrubs, as in landala-beds.js: along the pavilion's terrace, and a long bed between the rocks. */
export const LAWN_ROWS = [[[1008.6, 2084.2], [1015.4, 2084.2], 0.9], [[1004.6, 2099.6], [1010.4, 2105.8], 1.2]];

/** [x, z, rot], for doors.js. */
export const LAWN_GRILL = [...GRILL, 0];

/** Places of [middle x, z, reach, things], the things as [sort, x, z, rot, luck, paint]. */
export const LAWN_PLACES = [
  [...GRILL, 6, lowWall(...GRILL, 3.4, -2.95, 0.56, 5)],
  [1012, 2087, 6, [['greenTable', 1010.6, 2086.6, 0, 0.4, 3], ['greenTable', 1013.4, 2086.6, 0, 0.7, 3], ['greenTable', 1013.4, 2088.9, 0, 0.2, 3]]],
  [1015, 2263, 5, [['greenTable', 1015.2, 2263.2, 0.7, 0.4, 3]]],
  [1152, 2005, 11, [['tower', 1147.4, 2005.2, 0.5, 0.4, 0], ['swings', 1155.2, 2006.2, 0.45, 0.4, 0], ['logs', 1152.4, 2003.6, 0.4, 0.4, 3], ['rocker', 1154.4, 2001.6, 0.5, 0.6, 0]]],
  ...[[936.4, 2058.6, 0.3], [988, 2253.8, 1.1], [995.6, 2232.4, 0]].map(([x, z, rot]) => [x, z, 3, [['greenTable', x, z, rot, 0.5, 3]]]),
];
