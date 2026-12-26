// Eklanda in Mölndal, x 0 to 560 and z 5740 to 6480: homes of about 1990 to 2010 below a wooded hill, with a school and a nursery (T63). Beyond the height grid of the city.
// The villas at Strågatan and in Fässbergs by, which pipeline/fassberg.py places, are of the same kinds.
// Outlines, eaves, roofs, the side with the front door and the way to the garages: pipeline/eklanda.py, which gives every house a look by its place. The colours of the walls, the doors and the windows are a guess: docs/reference/eklanda.md.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { boxMiddle } from './settle.js';

const pane = (win, u, w, y) => ({ win, u, w, y }), door = (colour, u) => ({ door: colour, u, w: 1, over: 1 });
const DOWN = [0.9, 2.2], UP = [3.6, 4.8], TALL = [0.3, 2.3]; // m over the floor of the house

/** The four sides of a house: to the street, to the garden, and two ends. Each home of a pair has its front door by the wall it shares; `u` and `w` in the metres of `unit`. */
const TWIN = (white, leaf) => ({ white, unit: 6.2,
  front: [door(leaf, 0.7), pane(1, 2.2, 0.6, [1.3, 2.2]), pane(2, 3.6, 1.8, DOWN), pane(1, 0.8, 0.9, UP), pane(2, 3.6, 1.8, UP)],
  garden: [pane(3, 0.8, 2.7, TALL), pane(1, 4.4, 0.9, DOWN), pane(2, 1.2, 1.7, UP), pane(1, 4.4, 0.9, UP)],
  end: [pane(1, 2, 0.9, DOWN), pane(1, 6.2, 0.9, DOWN), pane(1, 4.1, 0.9, UP)] });
/** The white terraces: a field of boards round the door, broad panes. */
const TERRACE = (white, leaf, board) => ({ white, unit: 6.4,
  front: [{ board, u: 0.4, w: 2.7, y: [0, 2.7] }, door(leaf, 0.7), pane(1, 2.1, 0.6, [0.5, 2.2]), pane(2, 3.9, 1.7, DOWN), pane(1, 0.9, 1, UP), pane(2, 3.9, 1.7, UP)],
  garden: [pane(3, 0.8, 3, TALL), pane(1, 4.6, 0.9, DOWN), pane(2, 0.9, 1.9, UP), pane(1, 4.6, 0.9, UP)],
  end: [pane(1, 2, 0.8, DOWN), pane(1, 6.6, 0.8, DOWN), pane(1, 2, 0.8, UP), pane(1, 6.6, 0.8, UP)] });
/** A house for one family, about 12 m long and 9 m deep. */
const VILLA = (white, leaf) => ({ white, unit: 12, alike: 1,
  front: [pane(2, 0.9, 1.9, DOWN), door(leaf, 5.2), pane(1, 6.6, 0.6, [1.2, 2.2]), pane(2, 8.8, 1.9, DOWN), pane(2, 0.9, 1.9, UP), pane(1, 5.5, 0.9, UP), pane(2, 8.8, 1.9, UP)],
  garden: [pane(3, 1.2, 3.2, TALL), pane(2, 6.6, 1.8, TALL), pane(1, 10, 0.9, DOWN), pane(2, 1.6, 1.9, UP), pane(1, 5.6, 0.9, UP), pane(2, 8.6, 1.9, UP)],
  end: [pane(1, 1.7, 0.9, DOWN), pane(2, 5.4, 1.7, DOWN), pane(1, 1.7, 0.9, UP), pane(1, 6, 0.9, UP)] });
/** The same with its door in a short side. */
const NARROW = (white, leaf) => ({ ...VILLA(white, leaf), unit: 8,
  front: [pane(2, 0.8, 1.8, DOWN), door(leaf, 3.6), pane(1, 6, 1, DOWN), pane(2, 0.8, 1.8, UP), pane(2, 5.2, 1.8, UP)],
  garden: [pane(3, 0.8, 2.9, TALL), pane(2, 5.2, 1.8, DOWN), pane(2, 0.8, 1.8, UP), pane(1, 5.7, 0.9, UP)] });

/** The houses of one storey on a cellar at Strågatan, north of Eklanda. */
const LOW = (white, leaf) => ({ white, unit: 14, alike: 1,
  front: [pane(2, 0.9, 1.9, DOWN), pane(1, 3.6, 0.8, [1.4, 2.2]), door(leaf, 5.1), pane(3, 7.3, 2.8, DOWN), pane(2, 11.2, 1.7, DOWN)],
  garden: [pane(2, 1, 1.8, DOWN), pane(3, 4, 3, TALL), pane(2, 8.2, 1.8, DOWN), pane(1, 11.6, 1, DOWN)],
  end: [pane(1, 1.8, 0.9, DOWN), pane(2, 5, 1.5, DOWN)] });
const LOW_NARROW = (white, leaf) => ({ ...LOW(white, leaf), unit: 9,
  front: [pane(2, 0.8, 1.9, DOWN), door(leaf, 3.8), pane(2, 6, 1.9, DOWN)],
  garden: [pane(3, 0.8, 2.8, TALL), pane(2, 5.6, 1.8, DOWN)] });

const WHITE = '#e6e4dc', DARK = '#3f4346', TILES = { roof: 'gabled', pitch: 0.42, tiles: 1, eaves: 0.4 }, SHEET = { roof: 'gabled', pitch: 0.2, steep: 1, pasted: 1, eaves: 0.35 }, FLAT = { roof: 'flat', noPlant: 1 };
// The walls, in render or in `boards`, the four sides, those of a `single` home among pairs, those of one whose front is `short`, those of a `wide` pair, and the roof
const HOMES = {
  ekHigh: { walls: [WHITE], sides: TERRACE(DARK, DARK, '#7d6a58'), ...FLAT, cap: DARK },
  ekNew: { walls: ['#dfddd4', '#c9c8c1', '#e6e4dc', '#8d9193'], boards: 1, sides: VILLA(WHITE, DARK), short: NARROW(WHITE, DARK), ...SHEET },
  ekEast: { walls: ['#e6e4dc', '#d8d2c2', '#a9adab', '#c8b795'], boards: 1, sides: VILLA(WHITE, '#5b4a3e'), short: NARROW(WHITE, '#5b4a3e'), ...SHEET },
  ekTerrace: { walls: ['#e8e6df'], sides: TERRACE('#6e7274', '#5b4a3e', '#8a6f56'), ...FLAT, cap: '#d9d9d5' },
  ekFlat: { walls: ['#e3dbc6', '#e6e2d6'], sides: TWIN(WHITE, '#6b4a35'), wide: { ...TWIN(WHITE, '#6b4a35'), unit: 7.8 }, single: VILLA(WHITE, '#6b4a35'), short: NARROW(WHITE, '#6b4a35'), ...FLAT, cap: '#cfc9b8' },
  ekRow: { walls: ['#e2dac4', '#dfddd4'], boards: 1, sides: TWIN(WHITE, '#3f5a52'), single: VILLA(WHITE, '#3f5a52'), short: NARROW(WHITE, '#3f5a52'), ...TILES },
  ekTile: { walls: ['#e2dac4', '#dfddd4', '#d6c490'], boards: 1, sides: TWIN(WHITE, '#3f5a52'), single: VILLA(WHITE, '#3f5a52'), short: NARROW(WHITE, '#3f5a52'), ...TILES },
  ekVall: { walls: ['#e4e0d2', '#dccf9f', '#c6ced0', '#e6e4dc'], boards: 1, sides: TWIN(WHITE, '#4a5866'), single: VILLA(WHITE, '#4a5866'), short: NARROW(WHITE, '#4a5866'), ...TILES },
  ekBrown: { walls: ['#dfd6c0', '#e4e0d2', '#c9b48a'], boards: 1, sides: TWIN(WHITE, '#6b4a35'), single: VILLA(WHITE, '#6b4a35'), short: NARROW(WHITE, '#6b4a35'), ...TILES },
  ekLow: { walls: ['#a8674c', '#dedad0', '#c9a878', '#8f5a48', '#e2dccb'], sides: LOW(WHITE, '#6b4a35'), short: LOW_NARROW(WHITE, '#6b4a35'), ...TILES, brick: 1, stack: undefined, eaves: 0.55 },
};

/** Of the shader's 255 sorts of wall those that have aged least: paint that holds, and no streaks below the eaves (`age` in facade-shader.js). */
const KEPT = Array.from({ length: 255 }, (_, i) => i).filter((i) => [[43.7, 0.33], [47.3, 0.5], [71.3, 0.5]].every(([by, most]) => (i / 255 * by) % 1 < most));
const SHORT = 0.81; // of the length that the long front is drawn for: less has no room for it
export const WAYS = 12; // the sides that `front` counts, from east over north
export const turned = (n) => [Math.cos(n * Math.PI * 2 / WAYS), Math.sin(n * Math.PI * 2 / WAYS)];
const home = ({ walls: _, single: __, short: ___, wide: ____, boards, sides: { white, unit, alike, front, garden, end }, ...roof }, wall, way) => ({
  style: boards ? WOOD : LAMELLA, walls: [wall], gable: wall, blind: boards ? 'boards' : 1, plain: 1, fresh: 1, stack: 0, lights: 0, dug: 0.5, seeds: KEPT, ...roof,
  terrace: { unit, white, alike, fronts: [{ to: turned(way), parts: front }, { to: turned(way + 6), parts: garden }, { to: turned(way + 3), parts: end, unit: 8.2 }, { to: turned(way + 9), parts: end, unit: 8.2 }] } });

const old = (style, walls, more) => ({ style, villa: 1, plain: 1, walls, roof: 'gabled', pitch: 0.45, eaves: 0.5, dug: 0.5, ...more });
const school = (wall, more) => ({ style: LAMELLA, seeds: KEPT, walls: [wall], plain: 1, fresh: 1, stack: 0, ...FLAT, cap: '#54585a', grounded: 1, ...more });

export const LOOKS = {
  ...Object.fromEntries(Object.entries(HOMES).flatMap(([name, look]) => [['', look.sides], ['Single', look.single], ['Short', look.short], ['Wide', look.wide]].filter(([, sides]) => sides).flatMap(([size, sides]) =>
    look.walls.flatMap((wall, i) => Array.from({ length: WAYS }, (_, way) => [`${name}${size}${i}-${way}`, home({ ...look, sides }, wall, way)]))))),
  // The older villas in the west, and the dark new ones east of them
  ekOldRender: old(LAMELLA, ['#e2dccb', '#d9cba6', '#dcd8cc'], { tiles: 1 }),
  ekOldBoards: old(WOOD, ['#e4e2da', '#d8c48f', '#a9563f'], { tiles: 1 }),
  ekDark: old(LAMELLA, ['#e4e2da', '#c9c8c1', '#4d5154'], { fresh: 1, stack: 0, seeds: KEPT }),
  // Eklandaskolan: three halls under pyramids of sheet, the wing round the yard, what joins them; the hall for sports and the school east of the walk
  ekHall: school('#b7b3a8', { roof: 'hipped', pitch: 0.3, noPlant: undefined, eaves: 0.6 }), ekWing: school('#b7b3a8'), ekLink: school('#8f9290'),
  ekSports: school('#c3bca9'), ekSchool: school('#c9c3b3'), ekOffice: school('#d9d3c2', { roof: 'gabled', pitch: 0.35, tiles: 1, noPlant: undefined }),
  ekNursery: { style: WOOD, dug: 0.5, walls: ['#c9a35f'], plain: 1, fresh: 1, stack: 0, roof: 'gabled', wings: 1, pitch: 0.35, tiles: 1, eaves: 0.5 },
  ekGarage: { style: PLAIN, seeds: KEPT, walls: ['#dedbd0', '#c9c8c1', '#cfc6b0'], roof: 'flat', noPlant: 1 },
  ekGarageGrey: { style: PLAIN, seeds: KEPT, walls: ['#54585a'], roof: 'flat', noPlant: 1 }, // beside the new villas in the north-west
  ekShed: { style: PLAIN, walls: ['#cfccc2', '#b9b5a9', '#8a7a68'], roof: 'flat', noPlant: 1 },
};

/** The longest wall that looks the way `front`: how long it is, and its middle, x and z, for the door; all in metres. Null for a crooked house without one. */
function frontWall(r, front) {
  const [east, north] = turned(front);
  let best = null, long = 20, area = 0; // dm
  for (let i = 0; i < r.length; i += 2) area += r[i] * r[(i + 3) % r.length] - r[(i + 2) % r.length] * r[i + 1];
  const out = Math.sign(area); // the outlines run either way round
  for (let i = 0; i < r.length; i += 2) {
    const dx = r[(i + 2) % r.length] - r[i], dy = r[(i + 3) % r.length] - r[i + 1], l = Math.hypot(dx, dy);
    if (l > long && out * (dy * east - dx * north) / l > 0.8) { long = l; best = { long: l / 10, door: [(r[i] + dx / 2) / 10, -(r[i + 1] + dy / 2) / 10] }; }
  }
  return best;
}

/** pipeline/eklanda.py names the kind of each house; which wall it gets and which way its front door looks makes that a look. Returns how many it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (!b.look?.startsWith('ek') || b.settled) continue;
    const [x, z] = boxMiddle(b.r[0]), luck = hash01(x * 1.7 + z * 3.1), kind = HOMES[b.look], front = b.front === undefined ? null : frontWall(b.r[0], b.front);
    b.settled = true; found++;
    if (b.words !== undefined) b.gables = b.words;
    if (kind) {
      const alone = !kind.single || b.c === 'detached'; // one home, not two or more side by side
      const long = Math.min(...[front, b.front === undefined ? null : frontWall(b.r[0], (b.front + WAYS / 2) % WAYS)].map((side) => side?.long ?? Infinity)); // the shorter of front and back
      b.look += `${alone && kind.short && long < SHORT * (kind.single ?? kind.sides).unit ? 'Short' : alone && kind.single ? 'Single' : kind.wide && b.c === 'semidetached_house' && long > 15.4 ? 'Wide' : ''}${Math.floor(luck * kind.walls.length)}-${b.front ?? 0}`;
    } else if (b.words !== undefined) {
      if (b.look === 'ekOld') b.look = luck < 0.6 ? 'ekOldRender' : 'ekOldBoards';
      if (front) b.doors = front.door;
    } else if (b.look === 'ekGarage' && z < 5915) b.look = 'ekGarageGrey';
  }
  return found;
}
