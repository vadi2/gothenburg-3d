// Toltorpskyrkan in Mölndal, 1933: a hall of pale upright boards under a hipped roof of slates, a copper lantern on the ridge, a low annex with the door towards the
// car park, a porch at the north-western end, and a bell tower of white posts on the lawn. Outline from the map. The side towards the car park, the lantern and the tower are read off
// a photo of the parish (looked at only); where the tower and the flagpole stand and how long the ridge is, off the city's aerial photos of 2017 and 2021. Heights are scaled
// from the doors, within half a metre or so. Guesses: the other three sides and the height of the flagpole. docs/reference/toltorp.md
import { paint } from '../../core/landmark-kit.js';
import { boarded, edges, posts, rect } from './facade.js';

const BOARDS = paint('#d3d4d1', 0), JOINT = paint('#bcbdba', 0), WHITE = paint('#e9e8e3', 0), SLATE = paint('#45474b', 'slate'), FELT = paint('#5d5e55', 'roofing');
const COPPER = paint('#6f9c88', 'copper'), DARK = paint('#33433d', 0), STONE = paint('#9a978f', 'step'), IRON = paint('#3c3734', 0), BELL = paint('#4b4a40', 0);

// x along the ridge to the north-west, z towards the car park in the north-east, y = 0 at the ground.
const HALL = [-9.9, 8.9, -6.2, 5.1], ANNEX = [-9.05, -2.55, 5.1, 6.95], PORCH = [8.9, 11.25, -4, 1.25];
const FLOOR = 0.35, EAVE = 5.4, RIDGE = 9.7, SILL = 1.75, MID = (HALL[2] + HALL[3]) / 2, HIP = 5.1;
const TOWER = [12.1, 20.1], POLE = [8.25, 10.35];
const SASH = { frame: WHITE, bar: WHITE, fw: 0.14, out: 0.06, depth: 0.12, bars: [2, 5], lit: 0.6 }, SMALL = { ...SASH, bars: [3, 1] };
const tall = (t) => [t, 1.1, SILL + 0.1, 3.3, SASH];

export default [
  { name: 'Toltorpskyrkan', at: [790.2, 3797.8], origin: [790, 3797], heading: 137.9, door: [-6, 7.5], fine: true, open: true,
    solids: [rect(...HALL), rect(...ANNEX), rect(...PORCH), rect(TOWER[0] - 1.7, TOWER[0] + 1.7, TOWER[1] - 1.5, TOWER[1] + 1.5)], build },
];

function build(p, f, drop) {
  const foot = -drop - 1;
  hall(p, f, foot); annex(p, f, foot); porch(p, f, foot); bellTower(p, f);
  const y = p.ground(...POLE);
  p.cyl(0.16, 0.2, 0.9, 10, STONE, POLE[0], y + 0.1, POLE[1]); p.limb([POLE[0], y, POLE[1]], [POLE[0], y + 14, POLE[1]], 0.1, 0.045, WHITE); p.ball(0.1, WHITE, POLE[0], y + 14.05, POLE[1]);
}

/** Boarded walls round `ring` on a stone foot, white boards at the corners and under the eaves. `holes`: windows and doors wall by wall, [back, right, front, left]. */
function box(f, ring, foot, eave, holes) {
  f.walls(ring, foot, FLOOR, STONE); f.walls(ring, FLOOR, eave, BOARDS); f.band(ring, FLOOR, FLOOR + 0.14, 0.05, WHITE); f.band(ring, eave - 0.28, eave, 0.07, WHITE);
  edges(ring).forEach((e, i) => {
    if (!holes[i]) return;
    boarded(f, e, FLOOR + 0.14, eave - 0.28, JOINT, holes[i]); posts(f, e, FLOOR, eave - 0.28, e.len - 0.24, 0.24, 0.05, WHITE);
  });
}

/** The edge of a roof: underside, white board and gutter. */
function lip(f, ring, y, over) { f.band(ring, y - 0.06, y + 0.1, over, IRON); }

function hall(p, f, foot) {
  const [x0, x1, z0, z1] = HALL, ring = rect(...HALL), front = (x) => x1 - x, over = 0.4;
  const windows = [-3.4, 0.4, 4.2]; // of the hall itself; the small one is in a room over the annex
  box(f, ring, foot, EAVE, [windows.map((x) => tall(x - x0)), [[2.2, 1, 3.3, 1.1, SMALL]], [...windows.map((x) => tall(front(x))), [front(-6.9), 1, 4, 1.05, SMALL]], [[3.2, 1, 2, 1.2, SMALL], [8, 1, 2, 1.2, SMALL]]]);
  f.band(ring, SILL - 0.16, SILL - 0.02, 0.07, WHITE); // the board under the tall windows, all round
  const edge = rect(x0 - over, x1 + over, z0 - over, z1 + over), top = [[x0 + HIP, MID], [x1 - HIP, MID], [x1 - HIP, MID], [x0 + HIP, MID]];
  lip(f, ring, EAVE, over); f.slope(edge, top, EAVE + 0.1, RIDGE, SLATE);
  for (const [a, b] of [[[x0 + HIP, MID], [x1 - HIP, MID]]]) p.limb([a[0], RIDGE, a[1]], [b[0], RIDGE, b[1]], 0.09, 0.09, SLATE, 6);
  for (const [x, z] of [[-6.7, 3], [-5.6, 1.6]]) p.limb([x, EAVE + 1, z], [x, EAVE + (z > 2 ? 2.35 : 3.3), z], 0.09, 0.09, IRON, 6); // two pipes
  for (const e of [edges(ring)[2], edges(ring)[0]]) f.drains(e, 0.2, 0, EAVE, { hex: WHITE });
  lantern(p, -0.4, RIDGE);
}

/** On the ridge: a square foot of slates, a small copper lantern between two flat hoods, a ball and a cross. */
function lantern(p, x, y) {
  const z = MID, ring = (r) => rect(x - r, x + r, z - r, z + r), turned = (r, y0, y1, r1, hex) => p.cyl(r1, r, y1 - y0, 8, hex, x, (y0 + y1) / 2, z);
  p.prism(ring(0.72), y - 0.9, y + 0.75, SLATE, SLATE);
  turned(1.05, y + 0.75, y + 0.98, 0.6, COPPER); turned(0.45, y + 0.98, y + 1.9, 0.45, DARK);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + Math.PI / 8, u = x + Math.cos(a) * 0.45, v = z + Math.sin(a) * 0.45; p.limb([u, y + 0.95, v], [u, y + 1.9, v], 0.06, 0.06, COPPER, 5); }
  turned(0.62, y + 1.9, y + 2.12, 0.26, COPPER);
  const ball = [[0.26, 0], [0.42, 0.16], [0.5, 0.42], [0.44, 0.68], [0.24, 0.92], [0.05, 1.05]];
  p.lathe(ball, 14, COPPER, x, y + 2.1, z);
  p.limb([x, y + 3, z], [x, y + 4.05, z], 0.045, 0.035, COPPER, 6); p.limb([x - 0.28, y + 3.68, z], [x + 0.28, y + 3.68, z], 0.035, 0.035, COPPER, 6);
}

function annex(p, f, foot) {
  const [x0, x1, , z1] = ANNEX, ring = rect(...ANNEX), eave = 3.2, over = 0.3, at = (x) => x1 - x, door = -6.1;
  box(f, ring, foot, eave, [null, [], [[at(door), 1.05, FLOOR + 0.1, 2.35, { frame: WHITE, glass: WHITE, bar: JOINT, bars: [0, 0], door: true, fw: 0.14, depth: 0.1, lit: 0 }]], []]);
  // The round window beside the door.
  const x = -4.2, y = FLOOR + 1.7;
  p.disc(0.42, WHITE, x, y, z1, 0, 1, 0.045); p.disc(0.27, DARK, x, y, z1, 0, 1, 0.06);
  lip(f, ring, eave, over);
  f.slope(rect(x0 - over, x1 + over, ANNEX[2], z1 + over), rect(x0 + 0.9, x1 - 0.9, ANNEX[2], ANNEX[2]), eave + 0.1, eave + 0.5, FELT);
  p.steps(door, z1, 0, 1, 1.9, FLOOR + 0.05, 0.32);
  for (const s of [-1, 1]) { // white railings beside the steps
    const u = door + s * 0.9; for (const [z, h] of [[z1 + 0.15, FLOOR + 1], [z1 + 1.1, 0.9]]) p.limb([u, 0, z], [u, h, z], 0.025, 0.025, WHITE, 5);
    for (const d of [0, 0.42]) p.limb([u, FLOOR + 1 - d, z1 + 0.15], [u, 0.9 - d, z1 + 1.1], 0.025, 0.025, WHITE, 5);
  }
}

function porch(p, f, foot) {
  const [x0, x1, z0, z1] = PORCH, ring = rect(...PORCH), eave = 3.1, over = 0.25, mid = (z0 + z1) / 2, window = [1.15, 0.85, 1.55, 1, { ...SMALL, bars: [1, 1] }];
  box(f, ring, foot, eave, [[window], [[ (z1 - z0) / 2, 1.5, FLOOR, 2.2, { frame: WHITE, glass: WHITE, bar: JOINT, bars: [1, 0], door: true, fw: 0.16, depth: 0.1, lit: 0 }]], [window], null]);
  f.pediment((x0 + x1) / 2, z1, 0, 1, 1.25, 2.72, 0.24, 0.05, WHITE, WHITE, WHITE, 0.1);
  lip(f, ring, eave, over);
  f.slope(rect(x0, x1 + over, z0 - over, z1 + over), [[x0, z0 + 1.2], [x0, z0 + 1.2], [x0, z1 - 1.2], [x0, z1 - 1.2]], eave + 0.1, eave + 1.7, SLATE);
  p.steps(x1, mid, 1, 0, 2, FLOOR, 0.32);
}

/** Four pairs of white posts that lean inwards, each on a block of concrete, a steep roof of slates over them and the bell between. */
function bellTower(p, f) {
  const [cx, cz] = TOWER, eave = 5.2, ridge = 7.7, half = 1.35, wide = 1.25, over = 0.25;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [a, b] of [[1.6, 0.75], [0.75, 1.35]]) {
    const x = cx + sx * a, z = cz + sz * b, y = p.ground(x, z);
    p.box(0.5, 0.5, 0.5, STONE, x, y + 0.05, z);
    p.limb([x, y + 0.2, z], [cx + sx * (a > 1 ? 0.95 : 0.55), eave + 0.2, cz + sz * 0.55], 0.12, 0.11, WHITE, 4);
  }
  for (const s of [-1, 1]) {
    p.block(cx - half, cx + half, eave - 0.05, eave + 0.15, cz + s * 0.65 - 0.09, cz + s * 0.65 + 0.09, WHITE); p.block(cx + s * 0.95 - 0.09, cx + s * 0.95 + 0.09, eave - 0.05, eave + 0.15, cz - wide, cz + wide, WHITE);
    const x = cx + s * half, low = [x, eave - 0.1, cz - wide], high = [x, eave - 0.1, cz + wide], tip = [x, ridge - 0.08, cz];
    f.tri(BOARDS, low, high, tip, [s, 0, 0]); f.tri(BOARDS, low, high, tip, [-s, 0, 0]);
    const z = cz + s * (wide + 0.12), A = [cx - half - over, eave - 0.3, z], B = [cx + half + over, eave - 0.3, z], C = [cx + half + over - 0.25, ridge, cz], D = [cx - half - over + 0.25, ridge, cz];
    f.quad(SLATE, A, B, C, D, [0, 1, s * 2]); f.quad(BOARDS, A, B, C, D, [0, -1, -s * 2]); p.limb(A, B, 0.05, 0.05, IRON, 5);
    for (const [e, g] of [[A, D], [B, C]]) p.limb(e, g, 0.06, 0.06, WHITE, 4);
  }
  p.limb([cx - half, eave + 0.05, cz], [cx + half, eave + 0.05, cz], 0.09, 0.09, WHITE, 6);
  p.lathe([[0.48, 0], [0.4, 0.12], [0.31, 0.45], [0.26, 0.68], [0.1, 0.8]], 14, BELL, cx, eave - 0.85, cz);
}
