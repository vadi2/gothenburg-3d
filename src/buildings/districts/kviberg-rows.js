// The row houses of the estate at Kviberg, home by home (T68): two floors of boards under tiles, a door to the lane in the north and a garden with a paved terrace in the south.
// How many homes each row has, their roof windows and chimneys, terraces and garden sheds are read off the city's aerial photo of 2025. Doors and windows are a guess, the photo does not show them: docs/reference/kviberg.md.
import { WOOD } from '../styles.js';

/** `at`: middle of the box round the row, x and z; `from`, `to`: the ends of its southern wall, west then east; how many homes; the colour of their boards. All rows are about DEEP metres deep. */
export const DEEP = 10.9;
const RED = '#a8584a', CREAM = '#d9d2be', WHITE = '#dcdcd6', BLUE = '#8d9aa5';
export const ROWS = {
  // Kvibergs Trädgård: gardens that all lie the same way, each with a shed at its far end
  sheds: [
    { at: [4221.1, -3014.2], from: [4198.4, -3008.7], to: [4243.8, -3009], homes: 7, wall: WHITE },
    { at: [4221.2, -2980.8], from: [4198.6, -2975.2], to: [4244, -2975.5], homes: 7, wall: BLUE },
    { at: [4221.4, -2947.2], from: [4198.7, -2941.7], to: [4244, -2941.9], homes: 7, wall: WHITE },
    { at: [4275, -2938], from: [4265.1, -2932.5], to: [4285, -2932.6], homes: 3, wall: BLUE },
  ],
  // West of it: homes in pairs, whose garden doors stand side by side at a strip of red paving
  pairs: [
    { at: [3948.6, -2962.8], from: [3930.9, -2952.8], to: [3968.8, -2961.6], homes: 6, wall: RED },
    { at: [3955.9, -2930.2], from: [3938.2, -2920.5], to: [3976.1, -2929], homes: 6, wall: RED },
    { at: [4014.3, -2903.6], from: [4005.6, -2896], to: [4025.4, -2900.5], homes: 3, wall: RED },
    { at: [4029.2, -2974.7], from: [4023.7, -2967.8], to: [4037.1, -2970.8], homes: 2, wall: CREAM },
    { at: [4037.1, -2940.8], from: [4031.7, -2933.8], to: [4045, -2937], homes: 2, wall: CREAM },
    { at: [4045.1, -2905.7], from: [4039.7, -2898.7], to: [4053, -2901.8], homes: 2, wall: CREAM },
  ],
};

/** For a row: metres from home to home, and the place `u` metres along the southern wall from its western end and `v` metres before it, into the garden. */
export function layout({ from: [x0, z0], to: [x1, z1], homes }) {
  const long = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / long, ez = (z1 - z0) / long;
  return { long, unit: long / homes, ex, ez, spot: (u, v) => [x0 + ex * u - ez * v, z0 + ez * u + ex * v] };
}

const TILES = '#c4714f', FRAME = '#e9e8e2', GREY = '#8b8d8a', FELT = '#4b545a', LOW = [0.95, 2.15], HIGH = [3.5, 4.75];
const SHED = { u: 4.05, w: 2.4, off: 4.6, deep: 2.2 }, SCREEN = { box: '#a39b8d', w: 0.08, h: 1.8 }; // m; how high the screens between the terraces are is a guess
// A cupboard beside the door. Its roof runs on over the door only where the homes are mirrored: in the other rows terrace.js would turn it away from every second one.
const FRONT = (unit, sheds) => [{ box: GREY, roof: FELT, u: 0.05, w: 0.7, h: 2.7, deep: 1, canopy: sheds ? 0 : 1.35 }, { door: '#5d4a3c', u: 0.95, w: 0.95, over: 1 }, { win: 2, u: unit - 2.4, w: 1.5, y: LOW }, { win: 1, u: 1.1, w: 0.8, y: HIGH }, { win: 2, u: unit - 2.6, w: 1.6, y: HIGH }];
const GARDEN = [{ door: FRAME, glass: 1, u: 0.55, w: 0.95 }, { win: 3, u: 2, w: 2.7, y: [0.5, 2.15] }, { win: 2, u: 0.7, w: 1.5, y: HIGH }, { win: 2, u: 3.8, w: 1.5, y: HIGH }];

/** The look of a row. */
function lookOf(row, sheds) {
  const { unit, ex, ez } = layout(row), south = [-ez, -ex], yard = sheds
    ? [{ ...SCREEN, u: 0, deep: 2.2 }, { box: GREY, roof: FELT, h: 2.3, ...SHED }, { box: '#c9c8c2', u: 0, w: unit, h: 1.1, off: 6.95, deep: 0.07 }]
    : [{ ...SCREEN, u: unit - 0.12, deep: 2.2 }];
  return { style: WOOD, walls: [row.wall], gable: row.wall, blind: 1, roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.5, fresh: 1, stack: 0, terrace: { unit, white: FRAME, alike: sheds ? 1 : undefined, fronts: [
    { to: south, parts: [{ board: row.wall, raised: 1, u: 0, w: unit, y: [0.25, 5.35] }, ...GARDEN, ...yard] },
    { to: south.map((c) => -c), parts: [{ board: row.wall, raised: 1, u: 0, w: unit, y: [0.25, 5.35] }, ...FRONT(unit, sheds)] }] } };
}
export const ROW_HOUSES = [...ROWS.sheds.map((row) => [...row.at, lookOf(row, true)]), ...ROWS.pairs.map((row) => [...row.at, lookOf(row, false)])];

/** What stands on the roofs, for `b.tops`: a low stack by the wall between two homes, and at Trädgård a roof window to each side. */
export const ROW_TOPS = [...ROWS.sheds.map((row) => [row, 1]), ...ROWS.pairs.map((row) => [row, 2])].map(([row, each]) => {
  const { unit, spot } = layout(row), along = (n, u, v) => Array.from({ length: n }, (_, i) => spot(u(i), -v)).flat();
  const stacks = { kind: 'stack', at: along(row.homes * each, (i) => ((i + 1) * unit) / each - 0.45, 7.6), w: 0.36, d: 0.36, up: 0.45, col: '#7f4a39' };
  const panes = [4, 8.6].map((v) => ({ kind: 'pane', at: along(row.homes, (i) => (i + 0.5) * unit, v), w: 1.5, d: 1.2 }));
  return [...row.at, each === 1 ? [stacks, ...panes] : [stacks]];
});
