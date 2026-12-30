// The six red blocks at Beryllgatan and the beds in their yards, off the city's aerial photo of 2025 (T70): for far/beryllgatan.js and features/beryllgatan-beds.js.
// The blocks are alike but for the play things, so all of it is drawn once and set down six times. In a block's own metres: u along its two wings, from the inner corner under the raised house, v across the yard to the other wing.
const BLOCKS_AT = [[-4668.3, 5436.5], [-4745.6, 5487.8], [-4822.9, 5538.9], [-4656.2, 5539.1], [-4733.6, 5590.3], [-4810.8, 5641.6]]; // those corners, x east and z south
export const ALONG = [0.5502, 0.835]; // which way u runs; v is a quarter turn to the right of it, to the south-west

export const at = (n, u, v) => [BLOCKS_AT[n][0] + u * ALONG[0] - v * ALONG[1], BLOCKS_AT[n][1] + u * ALONG[1] + v * ALONG[0]].map((m) => Math.round(m * 10) / 10);
export const laid = (n, ring) => ring.map(([u, v]) => at(n, u, v));
export const box = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const everywhere = (make) => BLOCKS_AT.flatMap((_, n) => make(n));

/** Under the windows round the yard. */
export const BEDS = [[8.5, 21], [24, 37], [40, 52], [55.5, 62.5]].map(([u0, u1]) => box(u0, 0, u1, 4)).concat([[4.5, 10], [14, 26], [30, 37.3]].map(([v0, v1]) => box(0, v0, 2.2, v1)));
/** Rows of shrubs in them: two or three to a bed, from and to, x and z, how wide and how high, m. No higher than the sills. */
export const SHRUBS = everywhere((n) => BEDS.flatMap(([[u0, v0], , [u1, v1]], bed) => {
  const wide = u1 - u0 > v1 - v0, long = wide ? u1 - u0 : v1 - v0, count = Math.max(1, Math.round(long / 4.2)), piece = long / count;
  return Array.from({ length: count }, (_, i) => {
    const luck = Math.abs(Math.sin((n * 7 + bed) * 12.9 + i * 4.1)), s = piece * i + 0.4 + 0.6 * luck, e = piece * (i + 1) - 0.4;
    return wide ? [at(n, u0 + s, v0 + 2.2), at(n, u0 + e, v0 + 2.2), 1.5 + 0.9 * luck, 0.7 + 0.5 * luck] : [at(n, 1.3, v0 + s), at(n, 1.3, v0 + e), 1.2, 0.6 + 0.4 * luck];
  });
}));
