// Kaverös kyrka on the slope by the tram line, consecrated in 1969 (Torsten Hansson, Per Persson, Sven Jönsson): all of wood, coarse upright dark boards, low rooms round a hall whose one slope falls to the west, a grid of small windows
// high on its tall side, a door of plain wood, and a slim bell tower on three legs by the road. The outline is the map's; where the hall and the tower stand and how high they are is read off the city's aerial photos of 2021 and 2025 and their
// shadows, the boards and the windows off photos (looked at only). Guesses: the windows of the low rooms and the exact place of the door. docs/reference/kaveros-flatas.md
import { paint } from '../../core/landmark-kit.js';
import { beam, boarded, edges, joints, lid, rect, wall } from './facade.js';

const BOARDS = paint('#30332d', 0), JOINT = paint('#1f211d', 0), SHEET = paint('#69747a', 'copper'), FOOT = paint('#8d8a82', 0), WOOD = paint('#a87a4c', 0), IRON = paint('#24262a', 0), BELL = paint('#5b5746', 0);
// x to the tall side in the east, z to the south, y = 0 at the ground by the door.
const LOW = rect(-12, 11.1, -8.85, 9.35), HALL = [-6.2, 6.1, -4.4, 12.95], HALL_RING = rect(...HALL);
const EAVE = 4.2, WEST = 5.2, EAST = 10, TOWER = [-16.2, -25.6];
const slant = (x) => WEST + ((x - HALL[0]) / (HALL[1] - HALL[0])) * (EAST - WEST);
const PANE = { frame: IRON, bar: IRON, fw: 0.07, bars: [0, 0], lit: 0.7 }, low = (t) => [t, 1.4, 1.3, 1.1, { ...PANE, bars: [1, 0] }];
const DOOR = [3.9, 1.9, 0.12, 2.3, { frame: WOOD, glass: WOOD, bar: BOARDS, bars: [1, 0], door: true, fw: 0.14, depth: 0.1, lit: 0 }];

export default [{ name: 'Kaverös kyrka', at: [-2567, 5016], origin: [-2567, 5015], heading: 26.8, door: [-13, -5], fine: true, open: true,
  solids: [LOW, HALL_RING, rect(TOWER[0] - 0.4, TOWER[0] + 0.4, TOWER[1] - 1.8, TOWER[1] + 1.8)], build }];

function build(p, f, drop) {
  const foot = -drop - 1, holes = [[3, 7, 16, 20].map(low), [4, 8, 12].map(low), [2.8, 20.2].map(low), [DOOR, low(8.5), low(12.5)]];
  f.walls(LOW, foot, 0.12, FOOT); f.walls(LOW, 0.12, EAVE, BOARDS);
  // The low roof rises a little towards the hall
  edges(LOW).forEach((e, i) => boarded(f, e, 0.12, EAVE - 0.05, JOINT, holes[i]));
  f.band(LOW, EAVE - 0.05, EAVE + 0.2, 0.3, IRON);
  lid(f, rect(-12.3, 11.4, -9.15, 9.65), [0, 0], EAVE + 0.2, SHEET);

  f.walls(HALL_RING, foot, 0.12, FOOT);
  const grid = []; // five rows of eight small windows, over the low roof
  for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) grid.push([4 + i * 1.35, 0.55, EAVE + 1.2 + k * 1.05, 0.6, PANE]);
  edges(HALL_RING).forEach((e, i) => {
    wall(f, e, 0.12, (x) => slant(x), BOARDS); joints(f, e, 0.12, (x) => slant(x), JOINT, i === 1 ? grid : []);
    if (i === 1) for (const [m, w, y, h, o] of grid) f.window(e.a[0], e.a[1] + m, 1, 0, y, w, h, { out: 0.05, depth: 0.09, ...o });
  });
  const o = 0.35, [x0, x1, z0, z1] = HALL, P = (x, z, up) => [x, slant(x) + up, z], at = [[x0 - o, z0 - o], [x1 + o, z0 - o], [x1 + o, z1 + o], [x0 - o, z1 + o]];
  f.quad(SHEET, ...at.map(([x, z]) => P(x, z, 0.28)), [-0.4, 1, 0]); f.quad(IRON, ...at.map(([x, z]) => P(x, z, 0)), [0.4, -1, 0]);
  at.forEach((a, i) => { const b = at[(i + 1) % 4], n = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]][i]; f.quad(IRON, P(...a, 0), P(...b, 0), P(...b, 0.28), P(...a, 0.28), n); });
  p.steps(-12, -5, -1, 0, 2.6, 0.12);
  bellTower(p, f);
}

/** Three legs that lean together, boards between them from `from` up, and a point; the bell hangs in the open foot. */
function bellTower(p, f) {
  const [cx, cz] = TOWER, top = 13, from = 3.7, y0 = p.ground(cx, cz), turns = [0.4, 0.4 + 2.094, 0.4 + 4.189];
  const at = (a, y) => { const r = 2.9 * (1 - y / top) + 0.1; return [cx + Math.cos(a) * r, y0 + y, cz + Math.sin(a) * r]; };
  for (const a of turns) { const [x, , z] = at(a, 0); p.box(0.6, 0.7, 0.6, FOOT, x, p.ground(x, z) + 0.05, z); beam(p, [x, p.ground(x, z) + 0.2, z], at(a, top), 0.26, BOARDS); }
  turns.forEach((a, i) => {
    const b = turns[(i + 1) % 3], m = a + 1.047, n = [Math.cos(m), 0.2, Math.sin(m)];
    f.quad(BOARDS, at(a, from), at(b, from), at(b, top), at(a, top), n); f.quad(BOARDS, at(a, from), at(b, from), at(b, top), at(a, top), n.map((v) => -v));
    for (let k = 1; k < 9; k++) { const mix = (y) => at(a, y).map((v, j) => v + ((at(b, y)[j] - v) * k) / 9 + [n[0], 0, n[2]][j] * 0.02); p.limb(mix(from), mix(top - 0.4), 0.02, 0.008, JOINT, 4); }
    beam(p, at(a, from), at(b, from), 0.2, BOARDS);
  });
  p.lathe([[0.42, 0], [0.35, 0.12], [0.27, 0.42], [0.2, 0.62], [0.05, 0.7]], 12, BELL, cx, y0 + from - 0.9, cz);
}
