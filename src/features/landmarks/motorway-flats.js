// The long house of 1939 by the main road, Änggården: flats on two floors over a high cellar, faced with boards in 1989, under one low roof of dark grey sheet. On its garden side every home on the ground
// floor has a door, a stair and a small terrace, and the one above a balcony; in the west are four stairwells. The map draws it as twenty narrow houses.
// The outline, the eaves, the stairs and the four canopies are the city's survey (Baskarta); the roof, its vents and the balconies are read off its aerial photos of 2015 to 2025.
// Guesses: the colour of the boards, all windows and doors, what stands below the canopies, and how steep the roof is. docs/reference/anggarden.md
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';

const BOARDS = paint('#dcdad2', 0), JOINT = paint('#b9b7ae', 0), TRIM = paint('#eceae4', 0), FOOT = paint('#a3a19a', 'step'), SHEET = paint('#59646a', 'roofing'), CAP = paint('#7d878b', 0), LIP = paint('#4a5358', 0);
const PIPE = paint('#3c4347', 0), WHITE = paint('#e9e8e3', 0), SLAB = paint('#b4b0a6', 'paving'), STEP = paint('#aeaaa1', 'step'), IRON = paint('#34393b', 0), FENCE = paint('#8f8577', 'wood'), DOOR = paint('#4d5a55', 'wood');
const UP = [0, 1, 0], DOWN = [0, -1, 0];

// x along the house to the north-east, z across it to the garden in the south-east. y = 0 is 17.2 m above the sea, the ground round it.
const SEA = 17.2, ROOF = [-42.5, 42.5, -5.85, 5.85], WALLS = rect(-42.2, 42.2, -5.55, 5.55), EAVE = 7.7, RIDGE = [1.6, 8.75], THICK = 0.22; // where the ridge runs, z, and how high: the photos show it nearer to the garden
const HOMES = 20, WIDE = 84.4 / HOMES, STAIR = 1.35, LONG = 2.8, FLOOR = 1.15, UPPER = 4.05, SILL = 0.95, STEPS = 6;
const stairs = Array.from({ length: HOMES }, (_, i) => -38.5 + i * 4.216), terraces = stairs.map((x) => rect(Math.max(-42.2, x - WIDE + STAIR / 2 + 0.15), x - STAIR / 2 - 0.1, 5.55, 9)); // each to the left of its stair
const WELLS = [-31.7, -10.6, 10.6, 31.7], BAY = 0.45, BAY_WIDE = 4.3, CANOPY = [4.85, 0.85, 7];
const STACKS = [[33.6, 0], [27.8, -0.7], [10.1, -0.2], [2, -0.6], [-8.6, -0.6], [-27.1, -0.8]]; // vents larger than a pipe
const PIECES = [[-1130, 2887], [-1133, 2890], [-1135, 2894], [-1138, 2897], [-1140, 2901], [-1143, 2904], [-1145, 2908], [-1148, 2911], [-1150, 2915], [-1155, 2922], [-1158, 2925], [-1160, 2928],
  [-1163, 2932], [-1165, 2935], [-1168, 2939], [-1170, 2942], [-1173, 2946], [-1175, 2949], [-1178, 2953]];

export default [{
  name: 'Flats of 1939 by the main road, Änggården', at: [-1153, 2918], gone: PIECES, origin: [-1154.5, 2918.6], heading: 54.53, sea: SEA, open: true, tall: EAVE, // the outline of the one old house at `at` reaches over a terrace
  solids: [WALLS, ...stairs.map((x) => rect(x - STAIR / 2, x + STAIR / 2, 5.55, 5.55 + LONG)), ...WELLS.map((x) => rect(x - BAY_WIDE / 2, x + BAY_WIDE / 2, -5.55 - BAY, -5.55))],
  fences: terraces.flatMap(([[x0, z0], , [, z1]]) => [rect(x0 - 0.04, x0 + 0.04, z0, z1)]), build,
}];

const [west, east, garden, south] = edges(WALLS); // the ends look north-east and south-west
const slope = (z) => (z > RIDGE[0] ? EAVE + ((RIDGE[1] - EAVE) * (ROOF[3] - z)) / (ROOF[3] - RIDGE[0]) : EAVE + ((RIDGE[1] - EAVE) * (z - ROOF[2])) / (RIDGE[0] - ROOF[2]));

/** A wall of upright boards with holes on two floors, [m along the wall, width, sill, height, options]: a joint is one flat strip, a house this long has hundreds. */
function boarded(f, e, y0, y1, holes) {
  const n = [e.n[0], 0, e.n[1]], mid = UPPER - 0.35;
  for (const [a, b] of [[y0, mid], [mid, y1]]) {
    const here = holes.filter(([, , y, h]) => y < b && y + h > a);
    for (let t = 0.35; t < e.len; t += 0.35) {
      const hole = here.find(([m, w]) => Math.abs(t - m) < w / 2 + 0.12), [p0, p1] = [at(e, t - 0.018, 0.012), at(e, t + 0.018, 0.012)];
      for (const [c, d] of hole ? [[a, hole[2] - 0.1], [hole[2] + hole[3] + 0.1, b]] : [[a, b]]) if (d > c) f.quad(JOINT, [p0[0], c, p0[1]], [p1[0], c, p1[1]], [p1[0], d, p1[1]], [p0[0], d, p0[1]], n);
    }
  }
  for (const [m, w, y, h, o] of holes) f.window(...at(e, m), ...e.n, y, w, h, { fw: 0.08, out: 0.05, depth: 0.09, bars: [0, 0], lit: 0.5, ...o });
}

function build(p, f) {
  roof(p, f);
  p.prism(WALLS, -1.6, FLOOR - 0.25, FOOT, FOOT);
  f.walls(WALLS, FLOOR - 0.25, EAVE - THICK, BOARDS);
  for (const e of [east, south]) gableEnd(f, e);
  gardenSide(p, f); streetSide(p, f);
}

function roof(p, f) {
  const [x0, x1, z0, z1] = ROOF, [zr, yr] = RIDGE;
  for (const [za, ya, zb, yb] of [[z0, EAVE, zr, yr], [zr, yr, z1, EAVE]]) {
    f.quad(SHEET, [x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], UP);
    f.quad(LIP, [x0, ya - THICK, za], [x1, ya - THICK, za], [x1, yb - THICK, zb], [x0, yb - THICK, zb], DOWN);
    for (const [x, n] of [[x0, -1], [x1, 1]]) f.quad(LIP, [x, ya - THICK, za], [x, yb - THICK, zb], [x, yb, zb], [x, ya, za], [n, 0, 0]);
  }
  for (const [z, n] of [[z0, -1], [z1, 1]]) f.quad(LIP, [x0, EAVE - THICK, z], [x1, EAVE - THICK, z], [x1, EAVE, z], [x0, EAVE, z], [0, 0, n]);
  p.block(x0 + 0.1, x1 - 0.1, slope(zr - 0.9) - 0.1, yr + 0.14, zr - 0.9, zr, CAP); // the pale strip along the ridge
  for (let i = 0; i < HOMES; i++) { const x = -39 + i * 4.1, y = slope(3.3); p.limb([x, y - 0.1, 3.3], [x, y + 0.45, 3.3], 0.09, 0.09, PIPE, 8); }
  for (const [x, z] of STACKS) p.block(x - 0.45, x + 0.45, slope(z) - 0.3, slope(z) + 0.75, z - 0.35, z + 0.35, PIPE);
}

function gableEnd(f, e) {
  const top = (z) => slope(z) - THICK, x = e.a[0];
  for (const [z0, z1] of [[-5.55, RIDGE[0]], [RIDGE[0], 5.55]]) f.quad(BOARDS, [x, EAVE - THICK, z0], [x, EAVE - THICK, z1], [x, top(z1), z1], [x, top(z0), z0], [e.n[0], 0, 0]);
  const hole = (t, y) => [t, 1.1, y + SILL, 1.3, { frame: TRIM }];
  boarded(f, e, FLOOR - 0.2, EAVE - THICK, [FLOOR, UPPER].flatMap((y) => [hole(3.2, y), hole(7.9, y)]));
}

function gardenSide(p, f) {
  const holes = [], s = Math.sign(garden.b[0] - garden.a[0]), t = (x) => (x - garden.a[0]) * s; // m along the wall
  for (const x of stairs) {
    holes.push([t(x), 0.95, FLOOR, 2.1, { frame: TRIM, bars: [0, 1] }], [t(x - 2), 1.5, FLOOR + SILL, 1.3, { frame: TRIM, bars: [1, 0] }], [t(x - 0.6), 0.9, UPPER, 2.15, { frame: TRIM, bars: [0, 1] }], [t(x - 2.3), 1.2, UPPER + SILL, 1.2, { frame: TRIM }]);
  }
  boarded(f, garden, FLOOR - 0.2, EAVE - THICK, holes.filter(([m, w]) => m > w && m < garden.len - w * 0.6));
  stairs.forEach((x, i) => {
    const [[tx0], [tx1], [, tz]] = terraces[i], luck = hash01(i * 7 + 3), z0 = 5.55;
    for (let k = 0; k < STEPS; k++) p.block(x - STAIR / 2, x + STAIR / 2, -0.4, (FLOOR * (STEPS - k)) / STEPS - 0.02, z0 + (k ? 0.95 + (k - 1) * 0.36 : 0), z0 + 0.95 + k * 0.36, STEP);
    for (const d of [-STAIR / 2 + 0.05, STAIR / 2 - 0.05]) {
      const foot = [x + d, 0.95, z0 + LONG - 0.1], head = [x + d, FLOOR + 0.9, z0 + 0.95];
      p.limb(foot, head, 0.022, 0.022, IRON, 6); p.limb(head, [x + d, FLOOR + 0.9, z0 + 0.05], 0.022, 0.022, IRON, 6);
      p.limb([foot[0], 0, foot[2]], foot, 0.018, 0.018, IRON, 6); p.limb([head[0], FLOOR - 0.1, head[2]], head, 0.018, 0.018, IRON, 6);
    }
    if (tx1 - tx0 > 1) { // the terrace, and the boards between it and the neighbour's stair
      const y = Math.max(p.ground(tx0, z0 + 0.2), p.ground(tx1, z0 + 0.2), p.ground(tx0, tz), p.ground(tx1, tz)) + 0.05;
      p.block(tx0, tx1, y - 0.5, y, z0, tz, SLAB);
      p.block(tx0 - 0.04, tx0 + 0.04, y, y + 1.15 + 0.5 * Math.round(luck), z0, tz - 0.4, FENCE);
    }
    const b0 = Math.max(-42.2, x - 3), b1 = x + 0.05; // the balcony above
    p.block(b0, b1, UPPER - 0.2, UPPER - 0.02, z0, z0 + 1.2, WHITE);
    p.block(b0, b1, UPPER - 0.1, UPPER + 0.95, z0 + 1.15, z0 + 1.21, WHITE);
    for (const q of [b0, b1 - 0.06]) p.block(q, q + 0.06, UPPER - 0.1, UPPER + 0.95, z0, z0 + 1.15, WHITE);
  });
}

function streetSide(p, f) {
  const s = Math.sign(west.b[0] - west.a[0]), t = (x) => (x - west.a[0]) * s, holes = [];
  const rows = Array.from({ length: 40 }, (_, i) => -42.2 + (i + 0.5) * (84.4 / 40)).filter((x) => WELLS.every((w) => Math.abs(x - w) > BAY_WIDE / 2 + 0.7));
  rows.forEach((x, i) => { for (const y of [FLOOR, UPPER]) holes.push([t(x), i % 3 ? 1.1 : 0.7, y + SILL, 1.3, { frame: TRIM }]); });
  boarded(f, west, FLOOR - 0.2, EAVE - THICK, holes);
  for (const x of WELLS) {
    const bay = rect(x - BAY_WIDE / 2, x + BAY_WIDE / 2, -5.55 - BAY, -5.5), face = edges(bay)[0], mid = face.len / 2;
    p.prism(bay, -1.6, CANOPY[2] - 0.05, BOARDS, BOARDS);
    f.window(x, -5.55 - BAY, 0, -1, 0.05, 1.15, 2.15, { frame: TRIM, glass: DOOR, door: true });
    boarded(f, face, 2.5, CANOPY[2] - 0.05, [-1.25, 0, 1.25].map((d) => [mid + d, 1, 3.3, 2.6, { frame: TRIM, bars: [0, 1] }]));
    p.block(x - CANOPY[0] / 2, x + CANOPY[0] / 2, CANOPY[2] - 0.05, CANOPY[2] + 0.1, -5.55 - CANOPY[1] - 0.3, -5.5, CAP);
    p.block(x - 0.9, x + 0.9, -0.5, 0.04, -5.55 - BAY - 1.1, -5.5 - BAY, STEP);
  }
}
