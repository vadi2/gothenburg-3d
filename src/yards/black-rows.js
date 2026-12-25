// The gardens of the black terraced rows west of Grimmered (T70): paving along both sides of each row, a piece for each home, and boards between the homes.
// Which homes have paving and how far it reaches is read off the city's aerial photo of 2025, to about half a metre; that there are boards shows in their shadows, their height is a guess. docs/reference/grimmered.md

const ALONG = [-0.044, 0.999], OUT = [0.999, 0.044]; // every row runs so, from its northern end, and its eastern wall looks that way: metres east and south
const HALF = 6.25, HIGH = 1.8, CLEAR = 0.1; // m, half a row's width, how high the boards are, and from them to the paving

/** The middle of the northern end, x and z, the length in metres; per side, west then east: how deep the paving is, and each home from the north, p paved or g grass. */
const ROWS = [
  [-4353.5, 4449.5, 45.8, [4.6, 'ppppppp'], [3.8, 'gppppgg']],
  [-4386.6, 4498.1, 45.8, [4.5, 'ppgpppp'], [3.4, 'gpppppp']],
  [-4416.1, 4558.6, 43, [4.8, 'gppgpg'], [1.5, 'pppppp']],
  [-4392.5, 4556.8, 45.8, [4.4, 'ppppppp'], [4, 'ppggggg']],
  [-4365.4, 4573.2, 26.8, [3.4, 'gppp'], [3.8, 'gppg']],
];
const PAVING = ['slab', 'court', 'slab', 'concrete'];

/** For BESIDE in features/pitches.js. */
export const BLACK_ROW_GROUND = [['slab', [[-4367.5, 4600.4], [-4360.6, 4600.7], [-4360.8, 4604.2], [-4367.7, 4603.9]]]]; // on the southern end of the last row
/** For FENCES in features/toltorp-fences.js: kind, height, line. */
export const BLACK_ROW_BOARDS = [];

for (const [x, z, long, ...sides] of ROWS) for (const [side, [deep, homes]] of sides.entries()) {
  const spot = (u, v) => { const o = (side ? 1 : -1) * (HALF + v); return [x + ALONG[0] * u + OUT[0] * o, z + ALONG[1] * u + OUT[1] * o]; };
  const wide = long / homes.length;
  for (const [k, kind] of [...homes].entries()) {
    const u0 = k * wide + CLEAR, u1 = (k + 1) * wide - CLEAR;
    if (kind === 'p') BLACK_ROW_GROUND.push([PAVING[(k * 3 + side + homes.length) % PAVING.length], [spot(u0, 0), spot(u1, 0), spot(u1, deep), spot(u0, deep)]]);
    if (k) BLACK_ROW_BOARDS.push(['grey', HIGH, [...spot(k * wide, 0.15), ...spot(k * wide, deep)]]);
  }
}
