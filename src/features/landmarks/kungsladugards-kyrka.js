// Kungsladugårds kyrka, 1960 (Anders Berglund): a steep nave of red brick under slates edged with copper, a low parish hall across its western side, a wing of blue glass
// between them, and a belfry of two slabs of brick with the bell between.
// Outlines, eaves, the floor and the belfry's height: the city's survey. Ridges, chimney and roof lights: the city's aerial photo of 2025, the height of the nave's ridge off its
// shadow and a photo of the gable, within half a metre or so. Fronts to the north and the nave's long side: three photos on Wikimedia Commons (looked at only).
// Nobody photographed the hall from the south and the west: its windows there are a guess.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';

const BRICK = paint('#b67a60', 'brick'), PLINTH = paint('#a8a49a', 'concrete'), SLATE = paint('#5a5d63', 'slate'), COPPER = paint('#7fa595', 'copper'), FELT = paint('#626a6b', 'roofing'), DARK = paint('#2f2b29', 0);
const SLAT = paint('#54392b', 'wood'), BLUE = paint('#1d3a63', 'pane'), ALU = paint('#c9ced0', 0), OAK = paint('#8a5a34', 'wood'), STONE = paint('#b9ae9c', 'step'), GOLD = paint('#d8ab45', 'gold'), BELL = paint('#4b4a40', 0), LEAD = paint('#6d6a63', 0);

export default [
  { name: 'Kungsladugårds kyrka', at: [-2347, 2912], origin: [-2345.1, 2898.6], heading: 28.56, sea: 23.4, door: [-8, 0], fine: true, open: true,
    solids: [rect(-10.4, -0.1, 0.1, 20.4), rect(-29.7, -10.4, 9.9, 19.2), rect(-28.3, -10.4, 6.1, 9.9), rect(-30.6, -28.05, -0.1, 2.5)], build },
];

// x along the hall to the east, z along the nave to the south, y = 0 at the church's floor.
const NAVE = [-10.5, 0, 0, 20.5], HALL = [-29.8, -10.5, 9.85, 19.25], WING = [-28.4, -21.03, 5.95], LINK = 6.05; // LINK: the front of blue glass
const EAVE = 2.8, RIDGE = 8.6, LOW = 4.7, SMALL = 4.55; // the ridges of nave, hall and wing
const AXIS = -5.25, HALF = 5.25, MID = 14.55, DEEP = 4.7, TOP = -24.7, IN = 0.12; // where the ridges run, half the depth under them, how far the walls stand in
const STEEP = (RIDGE - EAVE) / HALF, FLAT = (LOW - EAVE) / DEEP;

function build(p, f, drop) {
  const foot = -drop - 1;
  nave(p, f, foot); hall(p, f, foot); link(p, f, foot); belfry(p, f, foot);
}

/** A board of copper up the edge of a gable and down again; `n`: the way it looks. */
function verge(f, points, n, high = 0.3) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]], back = (q) => [q[0] - n[0] * 0.16, q[1], q[2] - n[2] * 0.16], down = (q) => [q[0], q[1] - high, q[2]];
    f.quad(COPPER, down(a), down(b), b, a, n); f.quad(COPPER, down(a), down(b), down(back(b)), down(back(a)), [0, -1, 0]);
  }
}

function nave(p, f, foot) {
  const [x0, x1, z0, z1] = NAVE, ring = rect(x0 + IN, x1 - IN, z0 + IN, z1 - IN), y = EAVE + 0.06;
  f.walls(ring, foot, -1.45, PLINTH); f.walls(ring, -1.45, EAVE, BRICK);
  for (const [z, s] of [[z0 + IN, -1], [z1 - IN, 1]]) {
    f.tri(BRICK, [x0 + IN, EAVE, z], [x1 - IN, EAVE, z], [AXIS, RIDGE - 0.1, z], [0, 0, s]);
    verge(f, [[x0, y, z + s * 0.16], [AXIS, RIDGE + 0.06, z + s * 0.16], [x1, y, z + s * 0.16]], [0, 0, s]);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    f.quad(SLATE, [x, y, z0 - 0.04], [x, y, z1 + 0.04], [AXIS, RIDGE + 0.06, z1 + 0.04], [AXIS, RIDGE + 0.06, z0 - 0.04], [s, 1, 0]);
    f.block(x - s * IN, (z0 + z1) / 2, s, 0, z1 - z0, EAVE - 0.16, y, 0.2, COPPER); // gutter
  }
  p.limb([AXIS, RIDGE + 0.05, z0], [AXIS, RIDGE + 0.05, z1], 0.07, 0.07, COPPER, 5);
  for (let i = 0; i < 12; i++) f.window(x1 - IN, 4.35 + i * 1.25, 1, 0, -0.75, 0.72, 3.1, { frame: LEAD, glass: undefined, bar: LEAD, bars: [1, 6], fw: 0.05, out: 0.02, depth: 0.2, thick: 0.018, lit: 0.5 });
  for (const z of [3.2, 20.1]) p.limb([x1 + 0.02, -1.6, z], [x1 + 0.02, EAVE - 0.1, z], 0.05, 0.05, COPPER, 6);
  // The way in: a deep opening closed by upright slats, a gold cross over its left half
  const door = -8.05, wide = 3.6, high = 2.9, front = z0 + IN;
  f.window(door, front, 0, -1, 0.02, wide, high, { frame: BRICK, glass: SLAT, bar: DARK, bars: [22, 0], door: false, fw: 0, depth: 0.6, thick: 0.03, lit: 0 });
  const [a, b, low, top, back] = [door - wide / 2, door + wide / 2, 0.02, 0.02 + high, front + 0.62]; // the sides, floor and head of the opening
  for (const [x, s] of [[a, 1], [b, -1]]) f.quad(BRICK, [x, low, front], [x, low, back], [x, top, back], [x, top, front], [s, 0, 0]);
  for (const [y, s, hex] of [[low, 1, STONE], [top, -1, BRICK]]) f.quad(hex, [a, y, front], [b, y, front], [b, y, back], [a, y, back], [0, s, 0]);
  p.steps(door, front, 0, -1, wide + 0.3, 0, 0.6);
  p.block(-7.38, -7.24, 3.2, 4.95, front - 0.12, front - 0.04, GOLD); p.block(-7.78, -6.84, 4.35, 4.49, front - 0.12, front - 0.04, GOLD);
  p.block(-10.25, -9.98, 1.2, 2.3, front - 0.08, front, DARK);
}

function hall(p, f, foot) {
  const [x0, x1, z0, z1] = HALL, [w0, w1, wz] = WING, y = EAVE + 0.06;
  const ring = rect(x0 + IN, x1, z0 + IN, z1 - IN), wing = [[w0 + IN, wz + IN], [w1 - IN, wz + IN], [w1 - IN, z0 + IN], [w0 + IN, z0 + IN]];
  for (const r of [ring, wing]) { f.walls(r, foot, -0.5, PLINTH); f.walls(r, -0.5, EAVE, BRICK); }
  // Gables to the west and, on the wing, to the north
  f.tri(BRICK, [x0 + IN, EAVE, z0 + IN], [x0 + IN, EAVE, z1 - IN], [x0 + IN, LOW - 0.05, MID], [-1, 0, 0]);
  verge(f, [[x0 - 0.04, y, z0], [x0 - 0.04, LOW + 0.06, MID], [x0 - 0.04, y, z1]], [-1, 0, 0], 0.26);
  f.tri(BRICK, [w0 + IN, EAVE, wz + IN], [w1 - IN, EAVE, wz + IN], [TOP, SMALL - 0.05, wz + IN], [0, 0, -1]);
  verge(f, [[w0, y, wz - 0.04], [TOP, SMALL + 0.06, wz - 0.04], [w1, y, wz - 0.04]], [0, 0, -1], 0.26);
  // The roof runs into the slope of the nave; that of the wing into its own
  const meet = (h) => -10.5 + (h - EAVE) / STEEP, back = MID - DEEP + (SMALL - EAVE) / FLAT;
  f.quad(FELT, [x0 - 0.02, y, z1], [meet(EAVE), y, z1], [meet(LOW), LOW + 0.06, MID], [x0 - 0.02, LOW + 0.06, MID], [0, 1, 1]);
  f.quad(FELT, [x0 - 0.02, y, z0], [meet(EAVE), y, z0], [meet(LOW), LOW + 0.06, MID], [x0 - 0.02, LOW + 0.06, MID], [0, 1, -1]);
  for (const [x, s] of [[w0, -1], [w1, 1]]) {
    f.quad(FELT, [x, y, wz - 0.02], [x, y, z0], [TOP, SMALL + 0.06, back], [TOP, SMALL + 0.06, wz - 0.02], [s, 2, 0]);
    f.block(x - s * IN, (wz + z0) / 2, s, 0, z0 - wz, EAVE - 0.14, y, 0.18, COPPER);
  }
  f.block((x0 + x1) / 2, z1 - IN, 0, 1, x1 - x0, EAVE - 0.14, y, 0.18, COPPER); f.block((w1 + x1) / 2, z0 + IN, 0, -1, x1 - w1, EAVE - 0.3, y, 0.18, COPPER);
  // Three roof lights in white frames, a chimney and two pipes
  const slope = (z) => LOW + 0.06 - Math.abs(z - MID) * FLAT;
  for (const x of [-20.1, -17.6, -15.1]) {
    const at = (u, z, up) => [x + u, slope(z) + up, z], from = 11, to = 13;
    for (const u of [-1, 1]) { f.quad(ALU, at(u * 0.65, from, 0.22), at(u * 0.65, to, 0.22), at(u * 0.5, to, 0.22), at(u * 0.5, from, 0.22), [0, 1, 0]); f.quad(ALU, at(u * 0.65, from, 0), at(u * 0.65, to, 0), at(u * 0.65, to, 0.22), at(u * 0.65, from, 0.22), [u, 0, 0]); }
    f.quad(ALU, at(-0.65, from, 0), at(0.65, from, 0), at(0.65, from, 0.22), at(-0.65, from, 0.22), [0, 0, -1]); f.quad(BLUE, at(-0.5, from, 0.18), at(0.5, from, 0.18), at(0.5, to, 0.18), at(-0.5, to, 0.18), [0, 1, -0.4]);
  }
  p.block(-18.95, -18.05, slope(16.65) - 0.2, 5.5, 15.75, 16.65, BRICK); p.block(-19.05, -17.95, 5.5, 5.62, 15.65, 16.75, DARK);
  for (const [x, z] of [[-17, 16.3], [-25, 17.6]]) p.limb([x, slope(z) - 0.1, z], [x, slope(z) + 0.55, z], 0.12, 0.12, DARK, 8);
  // The door of the parish hall in a frame of pale stone, a lamp under the tip of the gable
  const door = -23.15, front = wz + IN, sill = f.threshold(door, front, 0, -1, 2.4), head = Math.max(sill + 2.25, 2.1);
  f.window(door, front, 0, -1, sill, 2.4, head - sill, { frame: STONE, glass: OAK, bar: OAK, bars: [3, 0], door: true, panes: true, fan: false, fw: 0.28, out: 0.06, depth: 0.3, lit: 0.5 });
  p.block(TOP - 0.1, TOP + 0.1, 3.35, 3.55, front - 0.2, front, ALU);
  const pane = { frame: OAK, bar: OAK, bars: [1, 0], fw: 0.09, depth: 0.14, lit: 0.4 };
  for (const x of [-27, -24, -21, -18, -15, -12.6]) f.window(x, z1 - IN, 0, 1, 0.75, 1.7, 1.4, pane);
  for (const z of [12.3, 16.8]) f.window(x0 + IN, z, -1, 0, 0.75, 1.5, 1.4, pane);
}

/** The low wing between hall and nave: panels of dark blue glass between pale bars, a flat roof. */
function link(p, f, foot) {
  const x0 = WING[1] - IN, x1 = NAVE[0] + IN, n = 7, step = (x1 - x0) / n, mid = (x0 + x1) / 2, bar = (y) => f.block(mid, LINK, 0, -1, x1 - x0, y - 0.025, y + 0.025, 0.05, ALU);
  f.quad(PLINTH, [x0, foot, LINK], [x1, foot, LINK], [x1, -0.35, LINK], [x0, -0.35, LINK], [0, 0, -1]);
  f.quad(BLUE, [x0, -0.35, LINK], [x1, -0.35, LINK], [x1, 2.3, LINK], [x0, 2.3, LINK], [0, 0, -1]);
  for (const y of [-0.33, 0.45, 1.85]) bar(y);
  for (let i = 0; i <= n; i++) f.block(x0 + i * step, LINK, 0, -1, 0.05, -0.35, 2.3, 0.05, ALU);
  for (const i of [2, 5]) f.window(x0 + (i + 0.5) * step, LINK, 0, -1, 0.6, step - 0.3, 1.1, { frame: ALU, bar: ALU, bars: [0, 0], fw: 0.1, out: 0.07, depth: 0.02, lit: 0.6 });
  f.quad(FELT, [x0, 2.5, LINK - 0.1], [x1, 2.5, LINK - 0.1], [x1, 2.35, HALL[2] + IN], [x0, 2.35, HALL[2] + IN], [0, 1, 0]);
  f.block(mid, LINK, 0, -1, x1 - x0, 2.3, 2.5, 0.1, DARK);
}

/** Two slabs of brick under a small copper-edged roof; between them the bell behind upright bars. */
function belfry(p, f, foot) {
  const x0 = -30.6, x1 = -28.05, z0 = -0.12, z1 = 2.52, mid = (x0 + x1) / 2, mz = (z0 + z1) / 2, eave = 7.8, tip = 9.2, slab = 0.78, a = x0 + 0.12 + slab, b = x1 - 0.12 - slab;
  p.block(x0 + 0.12, a, foot, eave + 0.1, z0 + 0.12, z1 - 0.12, BRICK); p.block(b, x1 - 0.12, foot, eave + 0.1, z0 + 0.12, z1 - 0.12, BRICK);
  for (const [z, s] of [[z0, -1], [z1, 1]]) {
    const at = z - s * 0.14; // dark boards in the gable, down to the bars
    f.quad(DARK, [a, 7.2, at], [b, 7.2, at], [b, eave + 0.5, at], [a, eave + 0.5, at], [0, 0, s]);
    f.tri(DARK, [x0 + 0.1, eave, at], [x1 - 0.1, eave, at], [mid, tip - 0.05, at], [0, 0, s]);
    verge(f, [[x0, eave - 0.1, z], [mid, tip, z], [x1, eave - 0.1, z]], [0, 0, s], 0.24);
    for (let i = 1; i < 6; i++) { const x = a + ((b - a) * i) / 6; p.limb([x, 4.3, z - s * 0.45], [x, 7.3, z - s * 0.45], 0.025, 0.025, DARK, 4); }
    for (const [y, h] of [[4.1, 0.24], [6.05, 0.12]]) p.block(a - 0.05, b + 0.05, y, y + h, Math.min(z - s * 0.4, z - s * 0.55), Math.max(z - s * 0.4, z - s * 0.55), DARK);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.quad(SLATE, [x, eave - 0.1, z0], [x, eave - 0.1, z1], [mid, tip, z1], [mid, tip, z0], [s, 1, 0]);
  p.lathe([[0.36, 0], [0.33, 0.12], [0.24, 0.4], [0.2, 0.62], [0.08, 0.74]], 14, BELL, mid, 5.25, mz); p.block(a - 0.05, b + 0.05, 6, 6.14, mz - 0.07, mz + 0.07, DARK);
  p.limb([mid, tip - 0.05, z0 + 0.3], [mid, tip + 0.85, z0 + 0.3], 0.03, 0.03, DARK, 5); p.limb([mid - 0.27, tip + 0.55, z0 + 0.3], [mid + 0.27, tip + 0.55, z0 + 0.3], 0.03, 0.03, DARK, 5);
}
