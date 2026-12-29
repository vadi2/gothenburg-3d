// The shops and offices round Vårväderstorget in Biskopsgården (T66): two rows that step down the hill and the larger house in the south-east, see
// docs/reference/biskopsgarden.md. Their fronts are in varvaderstorget-art.js, their outlines in pipeline/blocks/varvaderstorget.py.
import { LAMELLA } from '../styles.js';

const EAST = [0.955, -0.297], WEST = [-0.955, 0.297], SOUTH = [-0.297, -0.955], NORTH = [0.297, 0.955]; // the ways their walls face, [east, north]
const EDGE = 0.7; // metres from the edge of a flat roof down to it, PARAPET in roofs.js
const WALL = '#b3beab';

/** A piece on the roof with the corners `q` (north-west, south-west, south-east, north-east): `l` metres long from `a` metres south of its northern edge, `w` wide from `b` east of its western one. */
const on = (q, a, l, b, w, piece) => {
  const long = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), wide = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
  const P = (s, t) => [0, 1].map((i) => Math.round(100 * ((q[0][i] * (1 - s) + q[1][i] * s) * (1 - t) + (q[3][i] * (1 - s) + q[2][i] * s) * t)) / 100);
  return { at: [[a, b], [a + l, b], [a + l, b + w], [a, b + w]].flatMap(([s, t]) => P(s / long, t / wide)), ...piece };
};
const vent = (q, a, b, l = 1.6) => on(q, a, l, b, 1.4, { skin: 'link', walls: EDGE + 1.7 });
/** Two flat slopes of dark sheet with a pale strip along the ridge. */
const roof = (q, l, w) => [on(q, 0.1, l - 0.2, 0.1, w - 0.2, { skin: 'slate', walls: EDGE, rise: 1.1 }), on(q, 0.15, l - 0.3, w / 2 - 0.45, 0.9, { skin: 'copperPale', walls: EDGE + 1.14 })];

const house = (art, works) => ({ style: LAMELLA, walls: [WALL], gable: WALL, blind: 1, plain: 1, noPlant: 1, roof: 'flat', felt: '#5d666e', cap: '#a0a4a1', art, works });
const END = [{ kind: 'varEnd', to: NORTH }, { kind: 'varEnd', to: SOUTH }];
const western = (works, last) => house([
  { kind: 'varShops', to: EAST, ...(last && { turns: [1, 0] }) }, { kind: 'varBack', to: WEST }, ...(last ? [END[0], { kind: 'varShops', to: SOUTH, turns: [0, 1] }] : END),
], works);
const eastern = (works) => house([{ kind: 'varShops', to: WEST }, { kind: 'varBack', to: EAST }, ...END], works);

// The corners of the roofs, metres east and south.
const W1 = [[-4447.2, -653], [-4459.7, -610.2], [-4442.6, -604.8], [-4429.7, -648.3]], W2 = [[-4462.8, -611.2], [-4475.1, -569.3], [-4457.9, -563.5], [-4445.4, -605.7]];
const W3 = [[-4478, -570.3], [-4490.5, -530], [-4473.2, -524.6], [-4460.8, -564.5]];
const E1 = [[-4416.9, -641.2], [-4429.7, -601.6], [-4412.9, -596.9], [-4400.4, -635.8]], E2 = [[-4425.3, -600.3], [-4438.3, -559.9], [-4423.4, -555], [-4410.1, -596.1]];
const HALL = [[-4431.5, -540.5], [-4437, -519], [-4419.5, -513.6], [-4413.5, -535]]; // the higher middle of the large house

const LINKED = house([
  { kind: 'varArcade', to: WEST, min: 40, long: 11.5, out: 5 }, { kind: 'varShops', to: WEST, min: 40, from: 11.5, turns: [0, 1], up: 1.4 },
  { kind: 'varShops', to: SOUTH, min: 30, upto: 14, turns: [1, 0], up: 1.4 }, { kind: 'varBack', to: EAST }, { kind: 'varBack', to: NORTH, min: 10 }, { kind: 'varEnd', to: NORTH, max: 10 },
], [on(HALL, 0, 22.2, 0, 18.3, { skin: 'sheet', walls: EDGE + 2.6 }), on(HALL, 0.3, 21.6, 0.3, 17.7, { skin: 'dark', walls: EDGE + 2.64 }), ...[[3, 4], [4, 11], [8, 14], [15, 13]].map(([a, b]) => on(HALL, a, 1.6, b, 1.3, { skin: 'link', walls: EDGE + 3.7 }))]);

/** [middle of the house east and south, its look]. */
export const VARVADERSTORGET = [
  [-4444.7, -628.9, western([...roof(W1, 44.6, 18), vent(W1, 9, 5.5, 2.4), vent(W1, 37, 5, 4)])],
  [-4460.2, -587.4, western([...roof(W2, 43.7, 18.2), on(W2, 0.3, 27, 6, 5.4, { skin: 'copperPale', walls: EDGE + 1.3 }), vent(W2, 33, 3), vent(W2, 36, 11)])],
  [-4475.7, -546.6, western([...roof(W3, 42.2, 18.2), on(W3, 1.5, 6, 2.5, 2, { skin: 'link', walls: EDGE + 1.8 })], true)],
  [-4415.1, -619.1, eastern([...roof(E1, 41.6, 17.4), vent(E1, 26, 12.5, 4)])],
  [-4424.2, -577.7, eastern([...roof(E2, 42.5, 15.7), vent(E2, 9, 4), vent(E2, 6, 10.5), on(E2, 31, 3.4, 5.6, 3.4, { skin: 'copperPale', walls: EDGE + 2 })])],
  [-4427.1, -531.8, LINKED],
];
/** How high their ground floors lie, metres: by the ground before the shops. */
export const VARVADER_FLOORS = [[-4444.7, -628.9, 30.75], [-4460.2, -587.4, 29.6], [-4475.7, -546.6, 28.35], [-4415.1, -619.1, 30.8], [-4424.2, -577.7, 29.85], [-4427.1, -531.8, 28.7]];
