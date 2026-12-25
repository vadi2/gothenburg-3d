// The gardens of the black terraced rows west of Grimmered (T70): paving along both sides of each row, a piece for each home, and boards between the homes.
// Which homes have paving and how far it reaches is read off the city's aerial photo of 2025, to about half a metre; that there are boards shows in their shadows, their height is a guess. docs/reference/grimmered.md

const ALONG = [-0.044, 0.999], OUT = [0.999, 0.044]; // every row runs so, from its northern end, and its eastern wall looks that way: metres east and south
const HALF = 6.25, HIGH = 1.8, CLEAR = 0.1, HOME = 6.6; // m, half a row's width, how high the boards are, from them to the paving, and about how wide a home is, as `unit` of blackRow in districts/grimmered.js

/** The middle of the northern end, x and z, the lengths of its pieces in metres; per side, west then east: how deep the paving is, and each home from the north, p paved or g grass. */
const ROWS = [
  [-4353.5, 4449.5, [45.8], [4.6, 'ppppppp'], [3.8, 'gppppgg']],
  [-4386.6, 4498.1, [45.8], [4.5, 'ppgpppp'], [3.4, 'gpppppp']],
  [-4416.1, 4558.6, [12.5, 14.1, 16.3], [4.8, 'gppgpg'], [1.5, 'pppppp']],
  [-4392.5, 4556.8, [17.8, 12.8, 15.2], [4.4, 'ppppppp'], [4, 'ppggggg']],
  [-4365.4, 4573.2, [26.8], [3.4, 'gppp'], [3.8, 'gppg']],
];
const PAVING = ['slab', 'court', 'slab', 'concrete'];

/** For BESIDE in features/pitches.js. */
export const BLACK_ROW_GROUND = [['slab', [[-4367.5, 4600.4], [-4360.6, 4600.7], [-4360.8, 4604.2], [-4367.7, 4603.9]]]]; // on the southern end of the last row
/** For FENCES in features/toltorp-fences.js: kind, height, line. */
export const BLACK_ROW_BOARDS = [];

for (const [x, z, pieces, ...sides] of ROWS) for (const [side, [deep, homes]] of sides.entries()) {
  const spot = (u, v) => { const o = (side ? 1 : -1) * (HALF + v); return [x + ALONG[0] * u + OUT[0] * o, z + ALONG[1] * u + OUT[1] * o]; };
  const ends = [0]; // of the homes: each piece has its own, all as wide, as terrace.js divides it
  for (const long of pieces) for (let n = Math.round(long / HOME), k = 0, at = ends.at(-1); k < n; k++) ends.push(at + long * (k + 1) / n);
  for (const [k, kind] of [...homes].entries()) {
    const u0 = ends[k] + CLEAR, u1 = ends[k + 1] - CLEAR;
    if (kind === 'p') BLACK_ROW_GROUND.push([PAVING[(k * 3 + side + homes.length) % PAVING.length], [spot(u0, 0), spot(u1, 0), spot(u1, deep), spot(u0, deep)]]);
    if (k) BLACK_ROW_BOARDS.push(['grey', HIGH, [...spot(ends[k], 0.15), ...spot(ends[k], deep)]]);
  }
}
