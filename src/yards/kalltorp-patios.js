// The patios behind the five long slabs on Björcksgatan in Kålltorp (T68): paving along the back wall and a timber screen between every two homes.
// Read off the city's aerial photo of 2025: how deep they are, to half a metre, and where the row has a gap. The screens stand at even steps here, in the photo nearly so;
// how high they are and their colour is a guess.

/** One row: from and to, the back wall in metres, the yard on the left of it; deep: m of paving; homes; arch: screens with a round top; gap: m along the wall without patios. */
export const PATIOS = [
  { from: [3339.6, -1655.8], to: [3316.9, -1701.3], deep: 4.6, homes: 12, arch: 1 },
  { from: [3360.7, -1600.5], to: [3342.2, -1647.4], deep: 2.9, homes: 10 },
  { from: [3312.2, -1708], to: [3280.3, -1747.8], deep: 3.3, homes: 12 },
  { from: [3274.1, -1753.7], to: [3233.4, -1786.2], deep: 4.7, homes: 11, gap: [13.6, 19.1] },
  { from: [3401.7, -1498.4], to: [3367.4, -1583.4], deep: 4, homes: 20 },
];

/** (metres along the wall, metres out from it) => [x, z], and how long the wall is. */
export function frame({ from: [ax, az], to: [bx, bz] }) {
  const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long;
  return { long, ux, uz, at: (s, d) => [ax + ux * s + uz * d, az + uz * s - ux * d] };
}

/** For BESIDE in features/pitches.js: the paving. */
export const PATIO_GROUND = PATIOS.flatMap((row) => {
  const { long, at } = frame(row), [g0, g1] = row.gap ?? [long, long];
  return [[0, g0], [g1, long]].filter(([a, b]) => b > a).map(([a, b]) => ['slab', [at(a, 0), at(b, 0), at(b, row.deep), at(a, row.deep)]]);
});
