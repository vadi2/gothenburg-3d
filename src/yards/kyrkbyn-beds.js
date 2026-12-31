// The residents' raised beds round Kyrkbyn and the fence of the preschool on Äringsgatan (T28), after the city's aerial photo of 2025 (CC0), to about half a metre: what features/brunnsbo-yards.js and
// traced-fences.js build. All else there: near/kyrkbyn-yards.js. Metres, x east and z south.

/** Four corners of a frame: its middle, how long and wide, and the direction of its long side. */
const frame = (x, z, long, wide, turn = 0) => {
  const u = [Math.cos(turn) * long / 2, Math.sin(turn) * long / 2], v = [-Math.sin(turn) * wide / 2, Math.cos(turn) * wide / 2];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * u[0] + j * v[0], z + i * u[1] + j * v[1]]);
};
const TILT = Math.atan2(3, 5.1); // the four rows east of the path at (-3600, -348)
/** Raised beds: middle, length, width, turn. Three rows west of that path, four slanting ones east of it, and the small ones between the slabs. */
export const BEDS = [
  ...[-3608.1, -3606.1, -3604].flatMap((x) => [-351.6, -349.6, -347.6, -345.6].map((z) => [x, z, 1.25, 1.75])),
  ...[[-3591.8, -349.2, 2], [-3592.9, -347.3, 3], [-3593.2, -345.2, 3], [-3594.4, -343.4, 2]].flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => { const s = (i - (n - 1) / 2) * 1.95; return [x + s * Math.cos(TILT), z + s * Math.sin(TILT), 1.75, 1.2, TILT]; })),
  ...[[-3297.8, 125], [-3296.1, 125.3], [-3294.2, 125.7], [-3296.9, 127.2], [-3294.9, 127.5], [-3293.1, 127.9], [-3297.3, 128.8], [-3295.2, 129.2], [-3293.4, 129.5], [-3291.8, 130], [-3291.8, 131.4], [-3292.1, 132.8], [-3289.5, 129.2], [-3289.6, 130.6], [-3290, 133], [-3290.2, 134.4]]
    .map(([x, z]) => [x, z, 1.2, 0.85, 0.12]),
];
/** m, the earth in them above the ground. */
export const SOIL_UP = 0.29;
/** For features/brunnsbo-yards.js, which sets planks round them. */
export const KYRKBYN_FRAMES = BEDS.map((bed) => frame(...bed));

/** For traced-fences.js: the mesh fence round the preschool's yard, open where the path goes in. That it is mesh, and how high, is a guess. dm, x east and y north. */
export const PRESCHOOL_EDGES = {
  area: [-34860, 2950, -34560, 2950, -34560, 3680, -34860, 3680], look: { tall: 0.5, luck: 0.4 },
  steel: [[-34666, 3602, -34753, 3620, -34753, 3480, -34774, 3402], [-34780, 3365, -34794, 3180, -34804, 3034, -34645, 3006]],
};
