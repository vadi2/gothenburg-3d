// The middle of Långa längan at Nya Varvet with its clock tower, and the wing that goes on under orange tiles, x -4500 to -4327 and z 2492 to 2604 (pipeline/nya-varvet-east.json, T70). The western wing is in nya-varvet.js.
// Outlines and eaves are the city's survey, the roofs its aerial photo of 2025. Storeys, tower and the two portals: the city museum's book on its old houses. The front to the south, its colours and windows: a photo on
// Wikimedia Commons, looked at only. The front to the north has the same rows of windows, which is a guess but for its porch, and so are the walls of the orange wing. docs/reference/nya-varvet.md
import { LAMELLA } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const YELLOW = '#dfc17a', CREAM = '#e7e0cd', RED = '#7c3029', BLACK = '#2f3133', SHEET = '#3a3f44', STONE = '#9a978f';
const SOUTH = [0.35, -0.94], NORTH = [-0.35, 0.94];
/** `n` places from `from` metres on, `step` apart. */
const every = (n, from, step) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(2));

/** Three storeys behind plaster: the ground floor cream with white windows, two floors in yellow with red ones. `at`: the axes, `arched`: those with a round top at the ground, `up`: heights of the middles of the two upper rows. */
const front = (to, { at, arched, up, ledge, tall, more = [] }) => ({ kind: 'rows', to, min: 20, wall: YELLOW, foot: ledge, frame: RED, ledges: [[ledge - 0.12, 0.24, 0.12, CREAM], ...more], rows: [
  { y: up[0], w: 1.15, h: 1.75, at, sill: CREAM }, { y: up[1], w: 1.15, h: tall, at, sill: CREAM, cross: 3 },
] });
const ground = (to, { at, arched, ledge }) => ({ kind: 'rows', to, min: 20, wall: CREAM, foot: -1.2, top: ledge, frame: '#d9d7d0', ledges: [[-1.2, 1.55, 0.05, STONE]], rows: [
  { y: 1.75, w: 1.15, h: 1.7, at: at.filter((u) => !arched.includes(u)), frame: '#a7a49b' }, { y: 1.85, w: 1.25, h: 1.7, arch: 1, at: arched, trim: [CREAM, 0.12] },
] });
const cornice = (to, h, out) => ({ kind: 'cornice', to, hex: CREAM, h, out });
const plaster = { style: LAMELLA, walls: [YELLOW], plain: 1, lights: 0, hall: 3, roof: 'gabled', pitch: 0.36, sheet: SHEET, eaves: 0.35, stack: 0 };
const stacks = (at) => [{ at, size: [1.3, 0.8], up: 1.3, col: BLACK }];

/** The wings beside the middle, 29 m long; the windows next to it are the arched ones: at the end of the wall (`last`) or at its start. */
const wing = (last) => {
  const at = every(10, 1.85, 2.84), one = (to, end) => { const o = { at, arched: end ? at.slice(-4, -1) : at.slice(1, 4), up: [5.6, 9.35], ledge: 4.4, tall: 2 }; return [ground(to, o), front(to, o), cornice(to, 0.55, 0.28)]; };
  return { ...plaster, ...(last ? {} : { chimneys: stacks([0.52, 0.72]) }), art: [...one(SOUTH, last), ...one(NORTH, !last)] };
};

// The middle: 36.5 m with nine axes, the widest in the centre over the way through; its corners and the wall above the top windows are cream.
const AXES = [3.4, 6.8, 10.2, 13.6, 22.9, 26.3, 29.7, 33.1], MID = 18.25;
const middle = (to) => {
  const o = { at: AXES, arched: AXES, up: [6.2, 9.45], ledge: 5, tall: 2.3 };
  return [ground(to, o), front(to, { ...o, more: [[11.35, 2.55, 0.06, CREAM], [11.35, 0.22, 0.2, CREAM]] }), cornice(to, 0.5, 0.45),
    { kind: 'rows', to, min: 20, wall: CREAM, foot: 0, top: 0.01, frame: RED, rows: [{ y: 9.45, w: 2.3, h: 2.3, bars: 4, cross: 3, at: [MID], trim: [CREAM, 0.75], sill: CREAM }, { y: 6.2, w: 1.6, h: 1.4, at: [MID], trim: [CREAM, 0.6] }, { y: 1.35, w: 2.5, h: 2.7, bars: 4, cross: 3, arch: 1, at: [MID], frame: '#4a4038', trim: [CREAM, 0.35] }] }];
};
const upright = (u, wide, high, hex = CREAM) => [u, -1, wide, high + 1, hex];
/** In front of it: the corners, and the portal, on the north with a porch on columns. */
const dress = (to, porch) => ({ to, min: 20, parts: [{ from: 0, upto: 1, plates: [upright(0.022, 1.5, 11.4), upright(0.978, 1.5, 11.4),
  ...(porch ? [] : [upright(0.5 - 0.05, 0.6, 4.9), upright(0.5 + 0.05, 0.6, 4.9)])] }] });

/** The eastern wing: two low rows of windows, the lower one under the floor that `base` in extrude.js means, for the ground lies 2 m deeper. */
const low = (to) => ({ kind: 'rows', to, min: 20, wall: YELLOW, foot: -3.2, frame: RED, ledges: [[-3.2, 1.6, 0.05, STONE]], rows: [{ y: 0.1, w: 1.1, h: 1.2 }, { y: 3.2, w: 1.1, h: 1.35 }].map((r) => ({ ...r, sill: CREAM, at: every(27, 3.2, 3.42) })) });

// The tower on the ridge, black: eight sides, a crown and an open lantern, in metres above the ground; its posts and its pole are in src/yards/far-yards-nya-varvet.js.
const TOWER = [-4445.7, 2579.6];
const ring = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * 2 * Math.PI + 0.36; return [+(TOWER[0] + Math.cos(a) * r).toFixed(2), +(-TOWER[1] + Math.sin(a) * r).toFixed(2)]; }).flat();
const step = (r, from, h) => ({ ring: ring(r), from, h, blind: 1, gable: BLACK, wall: BLACK, cap: BLACK });
const tower = [step(2.45, 13, 22.2), step(2.9, 21.2, 22.6), step(1.65, 25.1, 25.9)];

/** Middle of each, x east and z south in metres, and its look. */
const { LOOKS, named } = nameLooks('nvEast', [
  [-4478.2, 2592.4, wing(1)], [-4416.5, 2569, wing(0)],
  [-4447.3, 2580.7, { ...plaster, art: [...middle(SOUTH), ...middle(NORTH)], dress: { fronts: [dress(SOUTH), dress(NORTH, 1)] }, tower, chimneys: stacks([0.1, 0.26, 0.35]) }],
  [-4365.9, 2529.6, { style: LAMELLA, walls: [YELLOW], plain: 1, lights: 0, roof: 'gabled', pitch: 0.55, tiles: 1, felt: '#c07a56', art: [low([-0.71, 0.71]), low([0.71, -0.71])] }],
  [-4497, 2527, { style: LAMELLA, walls: ['#c9ccca'], plain: 1, roof: 'flat', noPlant: 1, deck: ['#454d54'] }],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
