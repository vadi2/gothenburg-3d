// Härlanda: the long rows by Munkebäcksgatan, home by home: two floors, white, a flat dark roof with a pale edge and one vent for every home. How wide the homes are, the vents and the
// walls across the roof are read off the city's aerial photo of 2025; doors and windows are a guess, no photo from the street was found: docs/reference/harlanda.md. Their gardens: src/yards/harlanda-rows.js.
import { LAMELLA } from '../styles.js';
import { nameLooks } from './settle.js';

const FRAME = '#ecebe5', DOOR = '#5d4a3c', GLAZED = '#d3d1c8', ROOF = '#46525d';
const LOW = [0.95, 2.2], HIGH = [3.65, 4.85];
// `path`: the wall to the west, with the front door; `garden`: the one to the east.
const HOMES = {
  // 3.75 m wide: a door and a window below, one window above
  narrow: { unit: 3.75, path: [{ door: DOOR, u: 0.45, w: 0.95, over: 1 }, { win: 1, u: 1.95, w: 1.1, y: LOW }, { win: 2, u: 1, w: 1.7, y: HIGH }],
    garden: [{ door: GLAZED, u: 0.4, w: 0.9, glass: 1 }, { win: 2, u: 1.5, w: 1.7, y: [0.6, 2.2] }, { win: 2, u: 1, w: 1.8, y: HIGH }] },
  wide: { unit: 6.1, path: [{ door: DOOR, u: 0.8, w: 0.95, over: 1 }, { win: 2, u: 3, w: 1.6, y: LOW }, { win: 1, u: 0.8, w: 0.9, y: HIGH }, { win: 2, u: 3, w: 1.6, y: HIGH }],
    garden: [{ door: GLAZED, u: 0.7, w: 0.9, glass: 1 }, { win: 3, u: 1.9, w: 2.5, y: [0.6, 2.2] }, { win: 2, u: 0.8, w: 1.5, y: HIGH }, { win: 2, u: 3.6, w: 1.5, y: HIGH }] },
  link: { unit: 4.6, path: [{ door: DOOR, u: 1, w: 0.95, over: 1 }, { win: 1, u: 2.9, w: 0.9, y: LOW }], garden: [{ win: 2, u: 1.8, w: 1.6, y: LOW }] },
};

/**
 * Borders between homes, the same for the walls and for the gardens (src/yards/harlanda-rows.js): `at`: x east and z south of the first, on the line through the middle of the row,
 * `way`: [east, north] along it, `unit`: metres from home to home. A row can begin inside a home: there the first one is cut short.
 */
export const GRIDS = {
  north: { at: [3435.7, -1112.4], way: [0.022, -1], unit: 3.7, homes: 17 },
  tram: { at: [3430.5, -952.3], way: [0.084, 0.996], unit: 6.1, homes: 14 },
  middle: { at: [3416.4, -878.2], way: [0.209, 0.978], unit: 6.1, homes: 10 },
  south: { at: [3390.6, -763.6], way: [0.219, 0.976], unit: 6.1, homes: 9 },
  end: { at: [3404.5, -825.3], way: [0.219, 0.976], unit: 6.1, homes: 8 },
};

/**
 * The middle of each piece as it is cut in pipeline/blocks/harlanda.py, and the grid of its homes, or `way` for a link; its length and width in metres; `vents`: [the first, the step, how many],
 * in metres from the middle along `way`, and how far to the left of that line; `walls`: where a white wall stands across the roof, metres along `way` too.
 */
const PIECES = [
  { at: [3436.4, -1081], grid: 'north', long: 63, wide: 10.7, vents: [-29.6, 3.7, 16, -3.1], walls: [30.9] },
  { at: [3437.2, -1046.6], way: [0.022, -1], wide: 10.7 },
  { at: [3437.3, -1041.3], way: [0.022, -1], wide: 10.5 },
  { at: [3437.2, -1035.4], grid: 'tram', long: 7, wide: 10.2, vents: [-1, 6, 1, 1.3], walls: [2.5] },
  { at: [3434, -993.2], grid: 'tram', long: 77.5, wide: 10, vents: [-32.4, 6.07, 12, 1.2], walls: [-38.1] },
  { at: [3423.1, -909.6], grid: 'middle', long: 58.8, wide: 10.1, vents: [-23.2, 6.1, 9, 0.5], walls: [-28.7] },
  { at: [3397.1, -792.3], grid: 'south', long: 55.6, wide: 9.3, vents: [-21.9, 6.08, 8, -0.3], walls: [-27.2, 27.2] },
  { at: [3403.8, -822.5], way: [0.219, 0.976], wide: 9.3 },
  { at: [3409.7, -848.4], grid: 'end', long: 47.2, wide: 9.3, vents: [-22, 6.05, 8, -0.4], walls: [-22.75] },
];

const round = (v) => Math.round(v * 100) / 100;
const WALLS = { style: LAMELLA, seed: 6, blind: 1, plain: 1, walls: ['#e9e7e0'], gable: '#e9e7e0', roof: 'flat', cap: '#e2e0d9', felt: ROOF, noPlant: 1 };
const facing = ([e, n]) => (n > 0 ? [-n, e] : [n, -e]); // west, across `way`

/** Where a piece begins and ends, in metres along its grid. */
function endsOf({ at: [x, z], grid, long }) {
  const { at: [gx, gz], way: [e, n] } = GRIDS[grid], middle = (x - gx) * e - (z - gz) * n;
  return [middle - long / 2, middle + long / 2];
}

/**
 * Home k of a piece on one side, 1 to the left of `way` and -1 to the right: `parts`, and whether they are `turned`. In a home cut short they are mirrored if more of them, or its door, have room so.
 * Seen from outside the left side runs against `way`, the right side along it.
 */
function homeOn(piece, k, side) {
  const { way: [, n], unit } = GRIDS[piece.grid], [from, to] = endsOf(piece), { path, garden } = HOMES[piece.grid === 'north' ? 'narrow' : 'wide'];
  const [cut, end] = side > 0 ? [(k + 1) * unit - to, (k + 1) * unit - from] : [from - k * unit, to - k * unit];
  const parts = (side > 0) === (n > 0) ? path : garden, mirrored = parts.map((p) => ({ ...p, u: round(unit - p.u - p.w) }));
  const room = (list) => list.reduce((sum, p) => sum + (p.u > cut && p.u + p.w < end ? (p.door ? 9 : 1) : 0), 0), turned = room(mirrored) > room(parts);
  return { parts: turned ? mirrored : parts, turned };
}

const has = (piece, k) => { const { unit } = GRIDS[piece.grid], [from, to] = endsOf(piece); return (k + 1) * unit >= from + 1 && k * unit <= to - 1; };

/** For the gardens: where home k of a grid begins and ends in metres along it, cut at the gables, and whether its door is at the other end than usual on that side. */
export function homeAt(grid, k, side) {
  const piece = PIECES.find((p) => p.grid === grid && has(p, k)), { unit } = GRIDS[grid], [from, to] = endsOf(piece);
  return { from: Math.max(from, k * unit), to: Math.min(to, (k + 1) * unit), turned: homeOn(piece, k, side).turned };
}

/** The two walls of every home of a piece, for `homes` in terrace.js. */
function homesOf(piece) {
  const { at: [gx, gz], way: [e, n], unit, homes } = GRIDS[piece.grid], out = [];
  for (let k = 0; k < homes; k++) {
    if (!has(piece, k)) continue;
    for (const side of [1, -1]) {
      const [a, b] = side > 0 ? [k + 1, k] : [k, k + 1], spot = (u) => [gx + e * u - n * side * piece.wide / 2, -gz + n * u + e * side * piece.wide / 2].map(round);
      out.push({ line: [...spot(a * unit), ...spot(b * unit)], parts: homeOn(piece, k, side).parts });
    }
  }
  return out;
}

function lookOf(piece) {
  const { at: [x, z], grid, wide, vents, walls = [] } = piece, way = piece.way ?? GRIDS[grid].way, [e, n] = way;
  const field = (u, v, a, b, rest) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const p = u + i * a, q = v + j * b; return [round(x + e * p - n * q), round(z - n * p - e * q)]; }), ...rest });
  if (!grid) {
    const { unit, path, garden } = HOMES.link, west = facing(way);
    return { ...WALLS, terrace: { unit, white: FRAME, alike: 1, fronts: [{ to: west, parts: path }, { to: west.map((c) => -c), parts: garden }] } };
  }
  const works = walls.map((u) => field(u, 0, 0.4, wide / 2 - 0.4, { skin: 'white', walls: 0.7 })), [from, step, many, v] = vents;
  for (let i = 0; i < many; i++) works.push(field(from + i * step, v, 0.33, 0.33, { skin: 'sheet', walls: 0.75 }));
  return { ...WALLS, works, terrace: { unit: GRIDS[grid].unit, white: FRAME, homes: homesOf(piece) } };
}

/** The looks, and the list for settleHouses. */
export const { LOOKS: ROW_LOOKS, named: LONG_ROWS } = nameLooks('hrlRow', PIECES.map((p) => [...p.at, lookOf(p)]));
