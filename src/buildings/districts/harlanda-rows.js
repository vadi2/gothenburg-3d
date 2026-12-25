// Härlanda: the long rows by Munkebäcksgatan, home by home: two floors, white, a flat dark roof with a pale edge and one vent for every home. How wide the homes are, the vents and the
// walls across the roof are read off the city's aerial photo of 2025; doors and windows are a guess, no photo from the street was found: docs/reference/harlanda.md. Their gardens: src/yards/harlanda-rows.js.
import { LAMELLA } from '../styles.js';

const FRAME = '#ecebe5', DOOR = '#5d4a3c', GLAZED = '#d3d1c8', ROOF = '#46525d';
const LOW = [0.95, 2.2], HIGH = [3.65, 4.85];
const HOMES = {
  // 3.75 m wide: a door and a window below, one window above
  narrow: { unit: 3.75, path: [{ door: DOOR, u: 0.45, w: 0.95, over: 1 }, { win: 1, u: 1.95, w: 1.1, y: LOW }, { win: 2, u: 1, w: 1.7, y: HIGH }],
    garden: [{ door: GLAZED, u: 0.4, w: 0.9, glass: 1 }, { win: 2, u: 1.5, w: 1.7, y: [0.6, 2.2] }, { win: 2, u: 1, w: 1.8, y: HIGH }] },
  wide: { unit: 6.1, path: [{ door: DOOR, u: 0.8, w: 0.95, over: 1 }, { win: 2, u: 3, w: 1.6, y: LOW }, { win: 1, u: 0.8, w: 0.9, y: HIGH }, { win: 2, u: 3, w: 1.6, y: HIGH }],
    garden: [{ door: GLAZED, u: 0.7, w: 0.9, glass: 1 }, { win: 3, u: 1.9, w: 2.5, y: [0.6, 2.2] }, { win: 2, u: 0.8, w: 1.5, y: HIGH }, { win: 2, u: 3.6, w: 1.5, y: HIGH }] },
  link: { unit: 5.4, path: [{ door: DOOR, u: 1, w: 0.95, over: 1 }, { win: 1, u: 2.9, w: 0.9, y: LOW }], garden: [{ win: 2, u: 1.8, w: 1.6, y: LOW }] },
};

/**
 * The middle of each piece as it is cut in pipeline/blocks/harlanda.py; `way`: [east, north] along it; its length and width in metres; `vents`: [the first, the step, how many], in metres
 * from the middle along `way`, and how far to the left of that line; `walls`: where a white wall stands across the roof.
 */
const PIECES = [
  { at: [3436.4, -1081], way: [0.022, -1], long: 63, wide: 10.7, home: 'narrow', vents: [-30.1, 3.77, 16, -3.1], walls: [31] },
  { at: [3437.2, -1046.6], way: [0.022, -1], long: 6, wide: 10.7, home: 'link' },
  { at: [3437.3, -1041.3], way: [0.022, -1], long: 4.4, wide: 10.5, home: 'link' },
  { at: [3437.2, -1035.4], way: [0.032, 1], long: 7, wide: 10.2, home: 'wide', vents: [-1, 6, 1, 1.3], walls: [3] },
  { at: [3434, -993.2], way: [0.084, 0.996], long: 77.5, wide: 10, home: 'wide', vents: [-32.4, 6.07, 12, 1.2], walls: [-38.1] },
  { at: [3423.1, -909.6], way: [0.209, 0.978], long: 58.8, wide: 10.1, home: 'wide', vents: [-23.2, 6.1, 9, 0.5], walls: [-28.7] },
  { at: [3397.1, -792.3], way: [0.219, 0.976], long: 55.6, wide: 9.3, home: 'wide', vents: [-21.9, 6.08, 8, -0.3], walls: [-27.2, 27.4] },
  { at: [3403.8, -822.5], way: [0.219, 0.976], long: 6.2, wide: 9.3, home: 'link' },
  { at: [3409.7, -848.4], way: [0.219, 0.976], long: 47.2, wide: 9.3, home: 'wide', vents: [-22.6, 6.05, 8, -0.4], walls: [-23.5] },
];

const round = (v) => Math.round(v * 100) / 100;
function lookOf({ at: [x, z], way: [e, n], wide, home, vents, walls = [] }) {
  const { unit, path, garden } = HOMES[home], west = n > 0 ? [-n, e] : [n, -e];
  const field = (u, v, a, b, rest) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const p = u + i * a, q = v + j * b; return [round(x + e * p - n * q), round(z - n * p - e * q)]; }), ...rest });
  const works = walls.map((u) => field(u, 0, 0.4, wide / 2 - 0.1, { skin: 'white', walls: 0.7 }));
  if (vents) { const [from, step, many, v] = vents; for (let i = 0; i < many; i++) works.push(field(from + i * step, v, 0.33, 0.33, { skin: 'sheet', walls: 0.75 })); }
  return { style: LAMELLA, seed: 6, blind: 1, plain: 1, walls: ['#e9e7e0'], gable: '#e9e7e0', roof: 'flat', cap: '#e2e0d9', felt: ROOF, noPlant: 1, ...(works.length && { works }),
    terrace: { unit, white: FRAME, alike: 1, fronts: [{ to: west, parts: path }, { to: west.map((c) => -c), parts: garden }] } };
}

export const ROW_LOOKS = Object.fromEntries(PIECES.map((p, i) => [`hrlRow${i}`, lookOf(p)]));
/** For settleHouses. */
export const LONG_ROWS = PIECES.map(({ at: [x, z] }, i) => [x, z, `hrlRow${i}`]);
