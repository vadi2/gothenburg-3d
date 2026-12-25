// The gardens of the long rows by Munkebäcksgatan (T74): one for each home on both sides, 3.75 or 6.1 m wide, parted by boards by the wall and a low hedge further out.
// Their width, their depth and which part is paved are read off the city's aerial photo of 2025; how high the boards are, and where a table stands, is a guess. docs/reference/harlanda.md

/**
 * `at`: x east and z south of the border before the first home, on the line through the middle of the row. `way`: [east, north] along it. `unit`: m from home to home.
 * `sides`: the garden's near and far edge in metres from that line, to the left of `way` above 0, and what each home has there: p all paved, g lawn behind paving, l lawn up to the wall.
 */
const ROWS = [
  { at: [3435.7, -1113.1], way: [0.022, -1], unit: 3.75, sides: [[5.55, 9, 'gpppggppgppppppgg'], [-5.6, -9.6, 'ppgpppppgpplppppg']] },
  { at: [3431, -958.3], way: [0.084, 0.996], unit: 6.1, sides: [[5.3, 9.3, 'plgllgppglppp'], [-5.2, -10.6, 'ppgpppggpggpp']] },
  { at: [3417.7, -884.2], way: [0.209, 0.978], unit: 6.1, sides: [[5.3, 9, 'lpgpggppg'], [-5.3, -10, 'lpglggggl']] },
  { at: [3390.7, -763.7], way: [0.219, 0.976], unit: 6.1, sides: [[5, 8.6, 'lpgglgggg'], [-5, -10.5, 'pplggpggg']] },
  { at: [3404.5, -825.4], way: [0.219, 0.976], unit: 6.1, sides: [[5, 8.6, 'lggppgpg'], [-5, -10.5, 'ggggpglg']] },
];
const PAVING = ['slab', 'concrete', 'paved', 'slab', 'rubble'];
const BOARDS = 2.2, HIGH = 1.7, HEDGE = 0.6; // m from the wall that the boards reach, their height, and half the width of a hedge with the soil round it
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/** For BESIDE in features/pitches.js. */
export const ROW_GROUND = [];
/** For FENCES in features/toltorp-fences.js: kind, height, line. */
export const ROW_BOARDS = [];
/** For place.js, as GARDEN_ROWS: middle, direction, length; and height. */
export const ROW_HEDGES = [];
/** x, z, rot of a table with chairs. */
export const ROW_TABLES = [];

for (const [i, { at: [x, z], way: [e, n], unit, sides }] of ROWS.entries()) for (const [near, far, homes] of sides) {
  const out = Math.sign(near), deep = Math.abs(far - near), spot = (u, v) => [x + e * u - n * (near + out * v), z - n * u - e * (near + out * v)];
  const hedge = (u0, v0, u1, v1) => {
    const [ax, az] = spot(u0, v0), [bx, bz] = spot(u1, v1), len = Math.hypot(bx - ax, bz - az);
    ROW_HEDGES.push([(ax + bx) / 2, (az + bz) / 2, (bx - ax) / len, (bz - az) / len, len, 0.7 + 0.35 * hash(ax, az)]);
  };
  for (const [k, kind] of [...homes].entries()) {
    const u = k * unit, luck = hash(k + 20 * i, out), paved = { p: deep, g: Math.max(1.8, deep / 2), l: 0 }[kind];
    ROW_BOARDS.push([hash(k, i) < 0.7 ? 'grey' : 'pale', HIGH, [...spot(u, 0.1), ...spot(u, BOARDS)]]);
    if (deep > BOARDS + 1.6) hedge(u, BOARDS + 0.4, u, deep - 0.3);
    if (luck < 0.75) hedge(u + unit * 0.35, deep - 0.3, u + unit - 0.4, deep - 0.3); // the rest is the way in
    if (paved) ROW_GROUND.push([PAVING[Math.floor(luck * 4.99)], [spot(u + 0.1, 0), spot(u + unit - 0.1, 0), spot(u + unit - 0.1, paved), spot(u + 0.1, paved)]]);
    if (paved && luck * 7 % 1 < 0.45) ROW_TABLES.push([...spot(u + unit * 0.62, 1.5), Math.atan2(e, -n)]);
  }
  ROW_BOARDS.push(['grey', HIGH, [...spot(homes.length * unit, 0.1), ...spot(homes.length * unit, BOARDS)]]);
}
