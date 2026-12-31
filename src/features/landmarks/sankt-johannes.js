// Sankt Johannes kyrka, 1866, J A Westerberg: red brick with little ornament, a five-sided choir, a gabled porch before each arm of the
// transept and an eight-sided copper spire at the north-west corner. Outlines and eaves after the city's base map, the spire's height
// after its shadow in the aerial photograph of 2021, the choir after the heritage register's photograph.
// docs/reference/hagakyrkan-st-johannes.md says what is measured and what is a guess. +x is east, y = 0 the ground at the west end.
import { C, paint } from '../../core/landmark-kit.js';
import { LIT, at, edges, rect, wall } from './facade.js';
import { bisect, buttress, cross } from './masonry.js';
import { gablet, spire, wallDormer } from './steeple.js';
import { gable, wallOf } from './vasakyrkan.js';

const BRICK = paint('#b98c78', 'brick'), ARCH = paint('#a37664', 'brick'), STONE = paint('#b9b2a4', 'step'), CAP = paint('#6b7174', 'slate'), DOOR = paint('#4b2f20', 'wood'), LOUVRE = paint('#2a2d2b', 'wood');
const NEWER = paint('#66676b', 'copper'), GREEN = paint('#8dc4b0', 'copper'), HOLE = paint('#231d1a', 0);

const X0 = -20.8, X1 = 11.6, N = -7.1, S = 6.8, MID = -0.15, EAVE = 8.7, RIDGE = 16.6, K = (RIDGE - EAVE) / (S - MID);
const T0 = -5.9, T1 = 3.9, TX = -1, ARM = 11, ARM_RIDGE = 14.6, TOP = 12.4, UP = [0, 1, 0];
const TOWER = rect(-22.3, -16.5, -9.2, -3.7), CHOIR = [[X1, -4.4], [17.8, -4.4], [20.5, -1.6], [20.5, 2.4], [17.7, 5.1], [X1, 5.1]];
const POINT = { point: true, frame: ARCH, fw: 0.2, bar: STONE, bars: [1, 4], lit: 1, sill: 0.14 };

/** Granite plinth `w` wide with a strip of limestone on top, against a wall that looks along `n`. */
function plinth(f, x, z, n, w, drop) { f.block(x, z, ...n, w, -drop, 1, 0.2, C.granite); f.block(x, z, ...n, w, 1, 1.14, 0.12, STONE); }

/** A buttress on a foot of granite, a little wider and deeper than itself. */
function pier(f, x, z, nx, nz, w, drop, stages) { f.block(x, z, nx, nz, w + 0.16, -drop, 0.9, stages[0][1] + 0.08, C.granite); buttress(f, x, z, nx, nz, w, 0.9, stages, BRICK, CAP, 1.3); }

export default [
  { name: 'Sankt Johannes kyrka', at: [-1640.5, 936.6], origin: [-1640.5, 936.6], heading: 0, door: [-23.4, -1], hall: true, build, fine: true,
    solids: [rect(-23.3, -16.5, -10.2, -3.7), rect(-3.3, 0.6, ARM - 0.2, 13.5), rect(-2.9, 0.9, -13.6, 0.2 - ARM), // tower and porches, then the buttresses
      rect(X0 - 1.1, X1 + 1.1, 6, S + 1.1), rect(-16.5, X1 + 1.1, N - 1.1, -6.3), rect(T0 - 1.1, T1 + 1.1, ARM - 0.8, ARM + 1.1), rect(T0 - 1.1, T1 + 1.1, -ARM - 1.1, 0.8 - ARM),
      [[X1, -5.5], [18.3, -5.5], [21.6, -2.1], [21.6, 2.9], [18.2, 6.2], [X1, 6.2]]] },
];

function build(p, f, drop) {
  nave(p, f, drop); for (const s of [-1, 1]) arm(p, f, drop, s);
  choir(p, f, drop); tower(p, f, drop);
}

function nave(p, f, drop) {
  // Bays between buttresses: [from, to, gable over it]
  const south = [[X0, -17.2], [-17.2, -13.7], [-13.7, -9.7, true], [-9.7, T0], [T1, 5.1], [5.1, 9.1, true], [9.1, X1]], north = [[-16.5, -13.4], [-13.4, -9.5, true], [-9.5, T0], [T1, 5.4], [5.4, 9.2, true], [9.2, X1]];
  for (const [s, z, bays] of [[-1, N, north], [1, S, south]]) {
    for (const [x0, x1, high] of bays) {
      const x = (x0 + x1) / 2, w = x1 - x0;
      plinth(f, x, z, [0, s], w, drop); wall(f, wallOf(x0, z, x1, z, [0, s]), 1, EAVE, BRICK);
      if (high) { wallDormer(f, x, z, 0, s, w / 2 - 0.25, EAVE, 11.8, K, BRICK, NEWER); f.window(x, z, 0, s, 2.7, 1.5, 7, { ...POINT, bars: [1, 6] }); }
      else {
        f.block(x, z, 0, s, w, EAVE - 0.42, EAVE - 0.08, 0.2, ARCH); f.quad(NEWER, [x0, EAVE - 0.08, z + s * 0.3], [x1, EAVE - 0.08, z + s * 0.3], [x1, EAVE + 0.1, z], [x0, EAVE + 0.1, z], UP);
        if (w > 2) f.window(x, z, 0, s, 2.7, 1.05, 4.5, POINT);
      }
      if (x1 !== T0 && x1 !== X1) pier(f, x1, z, 0, s, 0.72, drop, [[3.6, 1.05], [6.6, 0.6]]);
    }
    f.quad(NEWER, [X0 + 0.3, EAVE, z], [X1 - 0.3, EAVE, z], [X1 - 0.3, RIDGE, MID], [X0 + 0.3, RIDGE, MID], UP);
  }
  p.box(X1 - X0 - 0.6, 0.14, 0.26, NEWER, (X0 + X1) / 2, RIDGE + 0.03, MID);
  // The end walls; on the west one a round window over three tall ones
  const half = (S - N) / 2;
  for (const [x, n] of [[X0, -1], [X1, 1]]) {
    plinth(f, x, MID, [n, 0], S - N, drop); wall(f, wallOf(x, N, x, S, [n, 0]), 1, EAVE, BRICK);
    gable(f, x, MID, [n, 0], half, EAVE, RIDGE + 0.25, { stone: BRICK, cope: ARCH, steps: false });
    f.window(x, MID, n, 0, 14.6, 0.35, 0.9, { point: true, glass: HOLE, frame: ARCH, fw: 0.1, bars: [0, 0] });
    for (const z of n < 0 ? [S - 0.4] : [N + 0.4, S - 0.4]) pier(f, x, z, n, 0, 0.72, drop, [[3.6, 1.05], [6.6, 0.6]]);
  }
  for (const o of [-1.7, 0, 1.7]) f.window(X0, 1.5 + o, -1, 0, 3, 0.95, o ? 4.4 : 5.4, POINT);
  p.disc(1.15, ARCH, X0, 10.6, 1.5, -1, 0, 0.1); p.disc(0.9, LIT, X0, 10.6, 1.5, -1, 0, 0.12); p.box(0.05, 1.8, 0.09, STONE, X0 - 0.13, 10.6, 1.5); p.box(0.05, 0.09, 1.8, STONE, X0 - 0.13, 10.6, 1.5);
}

/** An arm of the transept with its porch, `s` = -1 north, 1 south. */
function arm(p, f, drop, s) {
  const z = s * ARM, half = (T1 - T0) / 2, inner = s < 0 ? N : S, reach = MID + s * ((RIDGE - ARM_RIDGE) / K);
  plinth(f, TX, z, [0, s], T1 - T0, drop); wall(f, wallOf(T0, z, T1, z, [0, s]), 1, EAVE, BRICK); gable(f, TX, z, [0, s], half, EAVE, ARM_RIDGE + 0.25, { stone: BRICK, cope: ARCH, steps: false });
  for (const [x, n] of [[T0, -1], [T1, 1]]) {
    plinth(f, x, (z + inner) / 2, [n, 0], ARM - Math.abs(inner), drop); wall(f, wallOf(x, z, x, inner, [n, 0]), 1, EAVE, BRICK);
    f.quad(NEWER, [x + n * 0.28, EAVE - 0.1, z - s * 0.5], [x + n * 0.28, EAVE - 0.1, inner], [TX, ARM_RIDGE, reach], [TX, ARM_RIDGE, z - s * 0.5], [n, 1, 0]);
    f.quad(BRICK, [x + n * 0.28, EAVE - 0.1, z - s * 0.5], [x + n * 0.28, EAVE - 0.1, inner], [x, EAVE - 0.1, inner], [x, EAVE - 0.1, z - s * 0.5], [0, -1, 0]);
    f.window(x, (z + inner) / 2, n, 0, 2.7, 0.9, 4.2, { ...POINT, bars: [1, 3] });
    pier(f, x - n * 0.4, z, 0, s, 0.75, drop, [[4, 1.05], [7.2, 0.6]]); pier(f, x, z - s * 0.4, n, 0, 0.75, drop, [[4, 1.05], [7.2, 0.6]]);
  }
  for (const o of [-1.75, 0, 1.75]) f.window(TX + o, z, 0, s, 6.4, 1, o ? 3.4 : 4.6, { ...POINT, bars: [1, 3] });
  for (const o of [-3.3, 3.3]) f.window(TX + o, z, 0, s, 2.7, 0.8, 3, { ...POINT, bars: [1, 2] });
  // The porch
  const x0 = s < 0 ? -2.9 : -3.3, x1 = s < 0 ? 0.9 : 0.5, x = (x0 + x1) / 2, out = s * 13.2;
  const floor = p.ground(x, out + s * 0.8) + 0.3, eave = Math.max(3.3, floor + 2.3); // the hill rises to the south: 3 m from one porch to the other
  gablet(f, x, out, 0, s, x1 - x0, -drop, eave, Math.min(6, eave + 2.3), 0, 2.3, BRICK, GREEN); f.block(x, out, 0, s, x1 - x0, -drop, floor, 0.1, C.granite);
  f.window(x, out, 0, s, floor, 1.7, 3, { point: true, glass: DOOR, frame: ARCH, fw: 0.3, out: 0.24, bars: [1, 0] }); p.steps(x, out + s * 0.24, 0, s, 2.6, floor - 0.01, 0.8);
}

/** The choir: five sides with two slim windows each, a buttress on every corner. */
function choir(p, f, drop) {
  const walls = edges(CHOIR).slice(0, 5), foot = p.grow(CHOIR, 0.35), y = EAVE - 0.1, tip = [16.4, 14.5, 0.35], back = [X1, 14.5, 0.35];
  f.band(CHOIR, -drop, 1.2, 0.25, C.granite); f.band(CHOIR, 1.2, 1.36, 0.16, STONE); f.band(CHOIR, EAVE - 0.4, y, 0.2, ARCH);
  walls.forEach((e, i) => {
    wall(f, e, 1.2, EAVE, BRICK);
    for (const o of [-0.62, 0.62]) {
      const v = at(e, e.len / 2 + o); f.window(...v, ...e.n, 3, 0.62, 4.1, { ...POINT, fw: 0.14, bars: [0, 5] });
      f.fine.block(...at(e, e.len / 2 + o * 0.6), ...e.n, 0.3, 7.65, 7.95, 0.03, HOLE);
    }
    const a = [foot[i][0], y, foot[i][1]], b = [foot[i + 1][0], y, foot[i + 1][1]];
    if (i === 0) f.quad(GREEN, a, b, tip, back, UP); else if (i === 4) f.quad(GREEN, a, b, back, tip, UP); else f.tri(GREEN, a, b, tip, UP);
    f.quad(ARCH, a, b, [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [0, -1, 0]);
  });
  for (let i = 1; i <= 4; i++) {
    const [nx, nz] = bisect(walls[i - 1], walls[i]), [x, z] = CHOIR[i]; // rooted 20 cm inside the corner, so that its back does not show
    pier(f, x - nx * 0.2, z - nz * 0.2, nx, nz, 0.75, drop, [[3.4, 1.3], [6.6, 0.8]]);
  }
}

function tower(p, f, drop) {
  const x = -19.4, z = -6.45, h = 2.75;
  f.band(TOWER, -drop, 1, 0.2, C.granite); f.band(TOWER, 1, 1.14, 0.12, STONE); f.walls(TOWER, 1, TOP, BRICK);
  for (const y of [5.6, 8.3]) f.band(TOWER, y, y + 0.24, 0.12, ARCH);
  f.band(TOWER, TOP - 0.35, TOP, 0.22, ARCH);
  const halfAt = spire(f, x, z, h + 0.35, 2.3, 0.14, TOP, 1.6, 33.2, GREEN);
  for (const e of edges(TOWER)) {
    const [nx, nz] = e.n, free = nx < 0 || nz < 0; // the other two sides stand in the nave
    for (const o of [-1, 1]) f.window(...at(e, e.len / 2 + o * 0.8), nx, nz, 8.95, 0.8, 2.7, { point: true, glass: LOUVRE, frame: ARCH, fw: 0.18, bars: [0, 6], depth: 0.25 });
    if (free) for (const t of [0.42, e.len - 0.42]) pier(f, ...at(e, t), nx, nz, 0.8, drop, [[4.4, 0.95], [8, 0.6], [10.9, 0.35]]);
    if (nz < 0) f.window(...at(e, e.len / 2), nx, nz, 2.7, 0.9, 2.3, { ...POINT, bars: [1, 2] });
    const m = at(e, e.len / 2); gablet(f, ...m, nx, nz, 1.8, TOP - 0.1, 13.2, 14.8, 0.05, 1.6, BRICK, GREEN);
    const r = halfAt(19), q = [x + nx * r, z + nz * r]; gablet(f, ...q, nx, nz, 0.7, 18.7, 19.8, 20.7, 0.2, 0.5, GREEN, GREEN); f.window(q[0] + nx * 0.2, q[1] + nz * 0.2, nx, nz, 18.9, 0.36, 1.1, { point: true, glass: HOLE, frame: GREEN, fw: 0.05, bars: [0, 0], depth: 0.15 });
  }
  for (const [a, c] of TOWER) f.pinnacle(a - Math.sign(a - x) * 0.2, c - Math.sign(c - z) * 0.2, TOP - 0.2, 13.9, 2, 0.7, BRICK, GREEN);
  p.ball(0.24, C.gold, x, 33.4, z); cross(p, x, 33.5, z, 'z', 1);
  f.block(-22.3, z, -1, 0, 2.6, -drop, 4.6, 0.3, BRICK); f.window(-22.3, z, -1, 0, 0.45, 1.5, 3.2, { point: true, glass: DOOR, frame: ARCH, fw: 0.3, out: 0.12, bars: [1, 0], proud: 0.3 }); p.steps(-22.72, z, -1, 0, 2.6, 0.44, 0.8);
}
