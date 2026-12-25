// The gardens of the long rows by Munkebäcksgatan (T74): one for each home on both sides, 3.75 or 6.1 m wide, parted by boards by the wall and a low hedge further out.
// Their width, their depth and which part is paved are read off the city's aerial photo of 2025; how high the boards are, and where a table stands, is a guess. docs/reference/harlanda.md
import { GRIDS, homeAt } from '../buildings/districts/harlanda-rows.js';

/**
 * `grid`: where the homes are; `first`: the first of them with a garden here. `sides`: the garden's near edge in metres from the line through the middle of the row, to the left of its `way` above 0,
 * its far edge at the start, the middle and the end of the gardens (where the photo has it, or where the path of the game begins, up to 1.5 m nearer), and what each home has there:
 * p all paved, g lawn behind paving, l lawn up to the wall.
 */
const ROWS = [
  { grid: 'north', first: 0, sides: [[5.55, [9, 9, 9], 'gpppggppgppppppgg'], [-5.6, [-9.5, -9.7, -9.5], 'ppgpppppgpplppppg']] },
  { grid: 'tram', first: 1, sides: [[5.3, [8.5, 9, 9.6], 'plgllgppglppp'], [-5.2, [-9.6, -9.6, -8.1], 'ppgpppggpggpp']] },
  { grid: 'middle', first: 1, sides: [[5.3, [8, 9.2, 9.7], 'lpgpggppg'], [-5.3, [-9.9, -9.5, -8.3], 'lpglggggl']] },
  { grid: 'south', first: 0, sides: [[5, [6.5, 7.4, 7.5], 'lpgglgggg'], [-5, [-10.7, -10.3, -10.2], 'pplggpggg']] },
  { grid: 'end', first: 0, sides: [[5, [7.3, 7.1, 7.5], 'lggppgpg'], [-5, [-10.2, -10.5, -10.1], 'ggggpglg']] },
];
const PAVING = ['slab', 'court', 'concrete', 'slab', 'rubble'];
const BOARDS = 2.2, HIGH = 1.7, EDGE = 0.65, TABLE = 3.3; // m from the wall that the boards reach, their height, and from the garden's far edge to the middle of the hedge; a garden less deep has no room for a table
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** For BESIDE in features/pitches.js. */
export const ROW_GROUND = [];
/** For FENCES in features/toltorp-fences.js: kind, height, line. */
export const ROW_BOARDS = [];
/** For place.js, as GARDEN_ROWS: middle, direction, length; and height. */
export const ROW_HEDGES = [];
/** x, z, rot of a table with chairs. */
export const ROW_TABLES = [];

for (const [i, { grid, first, sides }] of ROWS.entries()) for (const [near, far, homes] of sides) {
  const { at: [x, z], way: [e, n], unit } = GRIDS[grid];
  const out = Math.sign(near), spot = (u, v) => [x + e * u - n * (near + out * v), z - n * u - e * (near + out * v)];
  const depth = (t) => Math.abs((t < 1 ? far[0] + (far[1] - far[0]) * t : far[1] + (far[2] - far[1]) * (t - 1)) - near); // t: 0 at the start of the row, 1 in the middle, 2 at its end
  const hedge = (u0, v0, u1, v1) => {
    const [ax, az] = spot(u0, v0), [bx, bz] = spot(u1, v1), len = Math.hypot(bx - ax, bz - az);
    ROW_HEDGES.push([(ax + bx) / 2, (az + bz) / 2, (bx - ax) / len, (bz - az) / len, len, 0.7 + 0.35 * hash(ax, az)]);
  };
  for (const [k, kind] of [...homes].entries()) {
    const { from: u, to, turned } = homeAt(grid, first + k, out), luck = hash(k + 20 * i, out), deep = depth((2 * (k + 0.5)) / homes.length), boards = Math.min(BOARDS, deep - 0.9);
    const wide = to - u, home = (s) => ((out > 0) !== turned ? to - s : u + s); // s: metres along the wall from the end with the door
    const paved = { p: deep, g: Math.max(1.8, deep / 2), l: 0 }[kind];
    if (boards >= 1) ROW_BOARDS.push([hash(k, i) < 0.7 ? 'grey' : 'pale', HIGH, [...spot(u, 0.1), ...spot(u, boards)]]);
    if (deep > boards + 1.4) hedge(u, boards + 0.3, u, deep - EDGE);
    if (luck < 0.75) hedge(home(unit * 0.35), deep - EDGE, home(wide - 0.4), deep - EDGE); // from a third of the width on: the gap by the door is the way in; one garden in four has no hedge here
    if (!paved) continue;
    const u0 = u + 0.1, u1 = to - 0.1;
    ROW_GROUND.push([PAVING[Math.floor(luck * 4.99)], [spot(u0, 0), spot(u1, 0), spot(u1, paved), spot(u0, paved)]]);
    if (deep > TABLE && luck * 7 % 1 < 0.45) ROW_TABLES.push([...spot(home(Math.min(unit * 0.64, wide - 1.3)), 1.5), Math.atan2(e, -n)]);
  }
  const last = homeAt(grid, first + homes.length - 1, out).to;
  ROW_BOARDS.push(['grey', HIGH, [...spot(last, 0.1), ...spot(last, 1.5)]]); // the far side of the last garden, shorter where the path bends in
}
