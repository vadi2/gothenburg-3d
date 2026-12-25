// "Gamla Matte", Eklandagatan 86, 1993, by White (T53): two squares of yellow brick, each round a small yard, joined by an entrance house and, in the east, by a link to the next house.
// The northern wing of a square leans to the street, the other three to its yard, so the walls are highest on the outside. A room for machines under a flat arch stands on each southern wing.
// Outlines, eaves and the roof between the squares: the city's survey (55.4 to 65.9 m above the sea). Rows of windows, machine rooms and hatches: its aerial photos of 2017, 2021 and 2025. Brick, frames
// and dark eaves: a photo on the owner's page. Guesses: the storeys' height, the exact number of windows, the yards' walls and the link's height. docs/reference/gamla-matte.md.
// Site's axes: x along the southern front to the east, z towards the lawn, from the north-western corner. y = 0 is 48.8 m above the sea, the lawn.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges, rect } from './facade.js';

const BRICK = paint('#c8b190', 'brick'), FELT = paint('#565d60', 'roofing'), EDGE = paint('#3d4346', 'enamel'), SHEET = paint('#8b969b', 'enamel'), VENT = paint('#7d868a', 'enamel');
const GREEN = '#3f6a5c', DARK = '#33403d', STONE = paint('#a9a59b', 'step'), DOOR = paint('#3f6a5c', 'wood');
const SEA = 48.8, STOREY = 3.7;
const WIDE = 32.9, LONG = 37.4, YARD = [11.4, 21.5, 10.9, 25.9], EAST = 44.6; // m; a square, the yard in it, and where the eastern square begins
const LOW = 14.1, HIGH = 17.1, NORTH = 13.9; // the eaves over the yards, on the outside and towards the street
const LINK = [WIDE, EAST, 25.9, LONG], HALL = [WIDE, EAST, 21.6, 25.9], PORCH = [36.2, 40.7, 15.5, 21.6], BRIDGE = [EAST + WIDE, 87.3, 25.6, 37];

export default [{
  name: 'Gamla Matte', at: [908, 2433], origin: [885.3, 2404.2], heading: 10.2, sea: SEA,
  // The map's outline leaves out the hall and the porch, where a footway runs to the door, and begins a metre behind the northern walls.
  solids: [rect(...HALL), rect(...PORCH), rect(0, WIDE, 0, 2), rect(EAST, EAST + WIDE, 0, 2)],
  build(p, f, drop, ground) {
    const foot = -drop - 0.5;
    square(p, f, 0, foot, ground); square(p, f, EAST, foot, ground);
    between(p, f, foot);
  },
}];

const up = ([x, z], y) => [x, y, z];

/** A wall of brick from `foot` to its eaves, `y` = [height at its beginning, at its end]. */
function brick(f, e, foot, y) { f.quad(BRICK, up(e.a, foot), up(e.b, foot), up(e.b, y[1]), up(e.a, y[0]), [e.n[0], 0, e.n[1]]); }

/** A roof over four corners [x, z, y] with a dark edge of sheet along `open`, the sides that end in the air, long enough to meet the next at a corner. */
function slope(f, ring, open, out = 0.35) {
  f.quad(FELT, ...ring.map(([x, z, y]) => [x, y + 0.12, z]), [0, 1, 0]);
  const walls = edges(ring);
  for (const i of open) {
    const { a, b, n, len } = walls[i], ya = a[2], yb = b[2], s = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const move = (c, y, d) => { const t = c === a ? -out : out; return [c[0] + n[0] * d + s[0] * t, y, c[1] + n[1] * d + s[1] * t]; };
    f.quad(EDGE, move(a, ya + 0.14, -0.3), move(b, yb + 0.14, -0.3), move(b, yb + 0.14, out), move(a, ya + 0.14, out), [0, 1, 0]);
    f.quad(EDGE, move(a, ya - 0.14, out), move(b, yb - 0.14, out), move(b, yb + 0.14, out), move(a, ya + 0.14, out), [n[0], 0, n[1]]);
    f.quad(EDGE, move(a, ya - 0.14, 0), move(b, yb - 0.14, 0), move(b, yb - 0.14, out), move(a, ya - 0.14, out), [0, -1, 0]);
  }
}

/** Rows of windows on storeys `from` to `to`; the ground floor on the lawn has tall ones in green frames. */
function windows(f, e, n, from, to, o = {}) {
  for (let k = from; k <= to; k++) {
    const low = k === 0;
    f.row(e, n, k * STOREY + (low ? 0.5 : 1), low ? 1.5 : 1.3, low ? 2.6 : 1.35, { frame: low ? GREEN : DARK, fw: 0.07, out: 0.03, bars: [1, low ? 1 : 0], depth: 0.16, margin: 0.8, ...o });
  }
}

function square(p, f, x, foot, ground) {
  const [x0, x1, x2, x3] = [x, x + YARD[0], x + YARD[1], x + WIDE], [z1, z2] = YARD.slice(2);
  const [north, east, south, west] = edges(rect(x0, x3, 0, LONG));
  // Outside: level towards the street and the lawn; the sides rise with the northern wing's roof and then run level.
  brick(f, north, foot, [NORTH, NORTH]); brick(f, south, foot, [HIGH, HIGH]);
  for (const e of [east, west]) {
    const piece = (from, to) => ({ ...e, a: [e.a[0], from], b: [e.a[0], to], len: to - from }), joined = e === (x ? west : east); // where the entrance house stands against it
    brick(f, piece(0, z1), foot, [NORTH, HIGH]); brick(f, piece(z1, LONG), foot, [HIGH, HIGH]);
    windows(f, piece(0, z1), 3, 1, 3); 
    const to = joined ? HALL[2] : x ? BRIDGE[2] : LONG; // the free part of the wall
    windows(f, piece(z1, to), Math.round((to - z1) / 3.4), 1, 3);
  }
  windows(f, north, 11, 1, 2); windows(f, south, 11, 1, 3);
  windows(f, south, 11, 0, 0, { skip: (i) => ground(...at(south, 0.8 + ((WIDE - 1.6) * (i + 0.5)) / 11, 0.5)) > 0.35 }); // the lawn rises at the outer ends
  // The yard, and the wall of the northern wing over the roofs of the two beside it
  const yard = rect(x1, x2, z1, z2), inner = edges(yard).map((e) => ({ ...e, n: [-e.n[0], -e.n[1]] }));
  inner.forEach((e, i) => { brick(f, e, foot, i === 0 ? [HIGH, HIGH] : [LOW, LOW]); windows(f, e, i % 2 ? 4 : 3, 1, 2); });
  const gable = (a, b, ya, yb) => { f.quad(BRICK, up([a, z1], ya), up([b, z1], yb), up([b, z1], HIGH), up([a, z1], HIGH), [0, 0, 1]); };
  gable(x0, x1, HIGH, LOW); gable(x2, x3, LOW, HIGH);
  // Roofs: north to the street, west, south and east to the yard, mitred in the southern corners
  slope(f, [[x0, 0, NORTH], [x3, 0, NORTH], [x3, z1, HIGH], [x0, z1, HIGH]], [0, 1, 2, 3]);
  slope(f, [[x0, z1, HIGH], [x1, z1, LOW], [x1, z2, LOW], [x0, LONG, HIGH]], [1, 3]);
  slope(f, [[x2, z1, LOW], [x3, z1, HIGH], [x3, LONG, HIGH], [x2, z2, LOW]], [1, 3]);
  slope(f, [[x1, z2, LOW], [x2, z2, LOW], [x3, LONG, HIGH], [x0, LONG, HIGH]], [0, 2]);
  machines(p, f, x, x === 0 ? 21.2 : 9.6);
  for (const [u, z] of [[2.5, 2.5], [16, 3.5], [30, 2.3], [5.5, 21], [27, 19]]) { const y = roof(u, z); p.prism(rect(x + u - 0.45, x + u + 0.45, z - 0.45, z + 0.45), y - 0.3, y + 0.75, VENT, VENT); }
}

/** Height of a square's roof, `u` from its western side. */
const roof = (u, z) => {
  if (z < YARD[2]) return NORTH + ((HIGH - NORTH) * z) / YARD[2];
  const out = Math.max((YARD[0] - u) / YARD[0], (u - YARD[1]) / (WIDE - YARD[1]), (z - YARD[3]) / (LONG - YARD[3]));
  return LOW + (HIGH - LOW) * out;
};

/** The room for machines on the southern wing, grey sheet under a flat arch, and the hatch to the roof beside it, `u` from the western side. */
function machines(p, f, x, u) {
  const [x0, x1, z0, z1] = [x + 7.6, x + 24, 30.6, 36.6], y = 18.4;
  f.walls(rect(x0, x1, z0, z1), LOW, y, SHEET);
  f.barrel(x0, x1, z0, z1, y, 0.9, SHEET, 'z', { ribs: VENT, pitch: 40, over: 0 });
  for (let t = 1.1; t < x1 - x0; t += 1.5) f.block(x0 + t, z1, 0, 1, 0.05, HIGH, y, 0.03, VENT);
  p.prism(rect(x + u - 1.2, x + u + 1.2, 27, z0), LOW - 0.4, 17.3, SHEET, SHEET);
}

/** What joins the squares: the entrance house on the lawn, the low hall and the porch behind it towards the street, and the link in the east. */
function between(p, f, foot) {
  const [back, , front] = edges(rect(...LINK));
  brick(f, front, foot, [16.8, 16.8]); brick(f, back, foot, [15.8, 15.8]);
  slope(f, [[LINK[0], LINK[2], 15.8], [LINK[1], LINK[2], 15.8], [LINK[1], LONG, 16.8], [LINK[0], LONG, 16.8]], [0, 2], 0.2);
  windows(f, front, 4, 1, 3); windows(f, back, 3, 3, 3);
  // The doors to the lawn under a red canopy, and those to the street in the porch
  const [x, z] = at(front, front.len / 2);
  f.window(x, z, 0, 1, 0.05, 3, 2.7, { glass: UNLIT, frame: GREEN, fw: 0.1, bars: [3, 0], depth: 0.1 });
  p.prism(rect(x - 2.4, x + 2.4, z, z + 1.8), 3.1, 3.3, paint('#8d3f38', 'enamel'));
  p.prism(rect(x - 2.4, x + 2.4, z, z + 1.8), foot, 0.05, STONE);
  p.prism(rect(...HALL), foot, 8.9, BRICK, FELT); p.prism(rect(...PORCH), foot, 6.5, BRICK, FELT);
  const street = edges(rect(...PORCH))[0], [u, v] = at(street, street.len / 2);
  f.window(u, v, 0, -1, 1.75, 2, 2.4, { glass: DOOR, frame: GREEN, fw: 0.1, bars: [1, 1], door: true });
  p.prism(rect(...BRIDGE), foot, 13.4, BRICK, FELT);
  for (const e of edges(rect(...BRIDGE)).filter((_, i) => i % 2 === 0)) windows(f, e, 3, 1, 2);
}
