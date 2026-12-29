// Hagakyrkan, 1859, A W Edelsvärd: a basilica in yellow-brown brick with low aisles, a transept and a three-sided choir, and at the
// west end a tower with an eight-sided copper spire. Outlines and eaves after the city's base map (the map's outline lies a metre
// beside it, so the origin is moved to fit), colours of the roofs after the aerial photographs of 2021 and 2025, the south side after a photograph.
// docs/reference/hagakyrkan-st-johannes.md says what is measured and what is a guess. +x is east, y = 0 the ground at the west door.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, rect, wall } from './facade.js';
import { bisect, buttress, corbels, cross } from './masonry.js';
import { gablet, spire } from './steeple.js';
import { gable, wallOf } from './vasakyrkan.js';

const BRICK = paint('#ad9c7a', 'brick'), SAND = paint('#b7a581', 'step'), DOOR = paint('#54301f', 'wood'), LOUVRE = paint('#2b2a27', 'wood'), DARK = paint('#1b1a18', 0);
const SPIRE = paint('#abc7b3', 'copper'), LEAN = paint('#a9c3b1', 'copper'), CROSSING = paint('#7e9a90', 'copper'), NEWER = paint('#7f7571', 'copper'), IRON = paint('#3c4643', 0);

const X0 = -17.4, X1 = 20.9, NORTH = -3.85, SOUTH = 4.55, MID = 0.35, EAVE = 11.8, RIDGE = 16.3, AISLE = 7.4, LEDGE = 8.9;
const W0 = -16.5, T0 = -0.1, T1 = 8.5, E1 = 17.2, TN = -12.7, TS = 12.9, TX = 4.2, CROSS = 9, TOP = 22.4;
const TURRET = [[-22, 2.8], [-21.9, 3.5], [-20.9, 4.4], [-19.6, 4.4], [-18.8, 3.5], [-18.8, 2.8]];
const CHOIR = [[E1, NORTH], [X1, NORTH], [23.2, -1.4], [23.2, 2], [X1, SOUTH], [E1, SOUTH]], APEX = 18.5; // where its roof ends on the ridge
const UP = [0, 1, 0], POINT = { point: true, frame: SAND, fw: 0.18, bar: SAND, bars: [1, 3], lit: 1 };

export default [
  { name: 'Hagakyrkan', at: [-275, 908], origin: [-274.5, 908.8], heading: -4, door: [-24.6, -0.1], hall: true, build, fine: true,
    solids: [rect(0.3, 8.2, -16.4, -12.4), rect(0.3, 8.2, 12.9, 16.9), rect(T1, E1 + 0.95, -8.4, -7.2), TURRET, // and the buttresses: along the aisles, at the transept, round the tower and the choir
      rect(W0 - 0.95, T0, 8, 9.75), rect(T1, E1 + 0.95, 8, 9.75), rect(W0 - 0.95, T0, -9.35, -7.6), rect(T0 - 0.95, T1 + 0.95, TS - 0.85, TS + 0.95), rect(T0 - 0.95, T1 + 0.95, TN - 0.95, TN + 0.85),
      rect(-24.3, X0, -4.2, 3.9), [[E1, -5.2], [21.5, -5.2], [24.6, -2], [24.6, 2.6], [21.5, 5.9], [E1, 5.9]]] },
];

function build(p, f, drop) {
  nave(p, f, drop); transept(p, f, drop); choir(p, f, drop); tower(p, f, drop);
}

/** Roof that leans on a wall: from `over` metres outside the line z0 up to `top` on the line z1. The upper edge can `end` before the lower one, and the wall under it at `wall`. */
function leanTo(f, hex, x0, x1, z0, eave, over, z1, top, { end = x1, wall: x2 = x1 } = {}) {
  const lip = z0 + Math.sign(z0 - z1) * over, slope = [[x0, eave, lip], [x1, eave, lip], [end, top, z1], [x0, top, z1]], DOWN = [0, -1, 0];
  f.quad(hex, ...slope, UP); f.quad(hex, ...slope, DOWN); f.quad(hex, [x0, eave, lip], [x1, eave, lip], [x2, eave, z0], [x0, eave, z0], DOWN);
}

/** The high nave and the aisles that lean on it. */
function nave(p, f, drop) {
  const foot = p.grow(CHOIR, 0.3); // the choir's roof begins on the diagonal of its corners
  for (const [s, z, out] of [[-1, NORTH, -8.4], [1, SOUTH, 8.8]]) {
    const upper = wallOf(X0, z, X1, z, [0, s]);
    wall(f, upper, LEDGE - 0.6, EAVE, BRICK); corbels(f, upper, EAVE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.34, d: 0.16 }); f.block((X0 + X1) / 2, z, 0, s, X1 - X0, EAVE - 0.18, EAVE, 0.2, BRICK);
    leanTo(f, NEWER, X0, foot[s < 0 ? 1 : 4][0], z, EAVE - 0.1, 0.3, MID, RIDGE, { end: APEX, wall: X1 });
    wall(f, wallOf(X0, z, W0, z, [0, s]), -drop, LEDGE, BRICK);
    for (const [x0, x1, n] of [[W0, T0, 4], [T1, E1, 2]]) {
      const e = wallOf(x0, out, x1, out, [0, s]), bay = (x1 - x0) / n, vestry = s < 0 && x0 > 0;
      if (!vestry) { f.block((x0 + x1) / 2, out, 0, s, x1 - x0, -drop, 0.7, 0.16, C.granite); wall(f, e, 0.7, AISLE, BRICK); }
      else wall(f, e, 4, AISLE, BRICK);
      corbels(f, e, AISLE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.3, d: 0.14 }); f.block((x0 + x1) / 2, out, 0, s, x1 - x0, AISLE - 0.18, AISLE - 0.04, 0.2, BRICK);
      leanTo(f, LEAN, x0 - 0.1, x1 + 0.1, out, AISLE - 0.06, 0.28, z, LEDGE);
      for (let i = 0; i < n; i++) {
        const x = x0 + bay * (i + 0.5);
        if (!vestry) f.window(x, out, 0, s, 1.75, 1.45, 4, POINT);
        for (const o of [-0.5, 0.5]) f.window(x + o, z, 0, s, 9.35, 0.55, 1.55, { ...POINT, fw: 0.13, bars: [0, 1] });
      }
      const end = x0 === W0 ? W0 : E1, inward = x0 === W0 ? 1 : -1; // no buttress at the transept
      if (!vestry) for (let i = 0; i < n; i++) buttress(f, end + inward * (i ? bay * i : 0.4), out, 0, s, 0.75, -drop, [[3.2, 0.95], [5.1, 0.6]], BRICK, LEAN, 1.5);
    }
    // The ends of the aisle
    for (const [x, n] of [[W0, -1], [E1, 1]]) {
      const e = wallOf(x, z, x, out, [n, 0]), high = (_, c) => (c === out ? AISLE + 0.01 : LEDGE - 0.02); // just under the roof
      wall(f, e, -drop, high, BRICK); f.window(x, (z + out) / 2, n, 0, 2.2, 0.9, 3, { ...POINT, bars: [1, 2] });
      buttress(f, x, out - s * 0.4, n, 0, 0.75, -drop, [[3.2, 0.95], [5.1, 0.6]], BRICK, LEAN, 1.5);
    }
  }
  // Behind the tower
  wall(f, wallOf(X0, NORTH, X0, SOUTH, [-1, 0]), -drop, EAVE, BRICK); f.tri(BRICK, [X0, EAVE - 0.1, NORTH - 0.3], [X0, EAVE - 0.1, SOUTH + 0.3], [X0, RIDGE - 0.02, MID], [-1, 0, 0]);
  // The iron crest on the ridge
  p.box(APEX - X0, 0.05, 0.05, IRON, (APEX + X0) / 2, RIDGE + 0.22, MID); for (let x = X0 + 0.4; x < APEX - 0.1; x += 0.6) p.box(0.05, 0.42, 0.05, IRON, x, RIDGE + 0.2, MID);
}

/** The arms of the cross: a tall window in each steep gable, over a porch with a pointed door and a lower room on both sides of it. */
function transept(p, f, drop) {
  const half = (T1 - T0) / 2;
  f.hip(T0, T1, TN + 0.7, TS - 0.7, CROSS, RIDGE, CROSSING, { over: 0.2, end: 0, wall: BRICK }); // ends behind the gables
  for (const [s, z] of [[-1, TN], [1, TS]]) {
    const front = wallOf(T0, z, T1, z, [0, s]);
    f.block(TX, z, 0, s, T1 - T0, -drop, 0.7, 0.16, C.granite); wall(f, front, 0.7, CROSS, BRICK); gable(f, TX, z, [0, s], half, CROSS, RIDGE + 0.25, { stone: BRICK, cope: SAND, steps: false });
    for (const x of [T0, T1]) wall(f, wallOf(x, z, x, s < 0 ? NORTH : SOUTH, [x === T0 ? -1 : 1, 0]), -drop, CROSS, BRICK);
    f.window(TX, z, 0, s, 5.3, 2.2, 5.6, { ...POINT, fw: 0.24, bars: [2, 3] }); f.window(TX, z, 0, s, 12.6, 0.5, 1.3, { ...POINT, fw: 0.12, bars: [0, 0], glass: LOUVRE });
    for (const x of [T0 + 0.42, T1 - 0.42]) buttress(f, x, z, 0, s, 0.8, -drop, [[4, 0.95], [6.6, 0.6]], BRICK, LEAN, 1.5);
    for (const x of [T0, T1]) buttress(f, x, z - s * 0.42, x === T0 ? -1 : 1, 0, 0.8, -drop, [[4, 0.95], [6.6, 0.6]], BRICK, LEAN, 1.5);
    cross(p, TX, RIDGE + 0.4, z - s * 0.2, 'x', 1.15);
    porch(p, f, drop, z, s);
  }
}

function porch(p, f, drop, z, s) {
  const d = s < 0 ? 2.6 : 2.9, out = z + s * d, x0 = T0 + 0.35, x1 = T1 - 0.35, r = rect(x0, x1, Math.min(out, z), Math.max(out, z)), low = 3.15, front = out + s * 0.5, floor = Math.max(0.15, p.ground(TX, front + s * 0.5) + 0.15);
  f.band(r, -drop, 0.5, 0.12, C.granite); f.walls(r, 0.5, low, BRICK);
  for (const x of [x0, x1]) f.tri(BRICK, [x, low, out], [x, low, z], [x, 4.2, z], [x === x0 ? -1 : 1, 0, 0]);
  leanTo(f, LEAN, x0 - 0.2, x1 + 0.2, out, low - 0.05, 0.25, z, 4.2);
  gablet(f, TX, out, 0, s, 3.7, -drop, 3.1, 5.3, 0.5, d, BRICK, LEAN);
  f.window(TX, front, 0, s, floor, 1.7, 3.2, { point: true, glass: DOOR, frame: SAND, fw: 0.3, out: 0.12, bars: [1, 0], depth: 0.3 });
  for (const o of [-2.72, 2.72]) { f.window(TX + o, out, 0, s, floor + 0.2, 0.9, 1.95, { glass: DOOR, frame: SAND, fw: 0.14, bars: [0, 0], door: true }); p.steps(TX + o, out + s * 0.12, 0, s, 1.2, floor + 0.19, 0.4); }
  for (const o of [-1.6, 1.6]) buttress(f, TX + o, front, 0, s, 0.5, -drop, [[1.9, 0.55]], BRICK, LEAN, 1.5);
  for (const x of [x0 + 0.25, x1 - 0.25]) buttress(f, x, out, 0, s, 0.45, -drop, [[1.7, 0.5]], BRICK, LEAN, 1.5);
  p.steps(TX, front + s * 0.12, 0, s, 2.4, floor - 0.01, 0.6);
}

function choir(p, f, drop) {
  const walls = edges(CHOIR).slice(0, 5), y = EAVE - 0.1, foot = p.grow(CHOIR, 0.3);
  f.band(CHOIR, -drop, 0.7, 0.16, C.granite);
  walls.forEach((e, i) => {
    const end = i % 4 !== 0; // one of the three sides that close the choir
    wall(f, e, 0.7, EAVE, BRICK); corbels(f, e, EAVE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.34, d: 0.16 });
    f.window(...at(e, e.len / 2), ...e.n, end ? 3.2 : 7, 1.3, end ? 6.6 : 3.2, { ...POINT, bars: end ? [1, 5] : POINT.bars });
    if (end) {
      const [a, b] = [foot[i], foot[i + 1]];
      f.tri(NEWER, [a[0], y, a[1]], [b[0], y, b[1]], [APEX, RIDGE, MID], UP); f.quad(BRICK, [a[0], y, a[1]], [b[0], y, b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [0, -1, 0]);
    }
  });
  for (let i = 1; i <= 4; i++) { // a buttress on each corner, rooted 20 cm inside it so that its back does not show
    const [nx, nz] = bisect(walls[i - 1], walls[i]), [x, z] = CHOIR[i];
    buttress(f, x - nx * 0.2, z - nz * 0.2, nx, nz, 0.8, -drop, [[4.4, 1.55], [8.4, 1.05]], BRICK, LEAN, 1.4);
  }
  cross(p, APEX, RIDGE, MID, 'z', 0.9);
  // The vestry in the corner north of the choir
  const v = rect(T1 - 0.1, E1, -12.5, -8.1), [north, east] = edges(v);
  f.band(v, -drop, 0.6, 0.14, C.granite); f.walls(v, 0.6, 4.2, BRICK);
  for (const [x, n] of [[T1 - 0.1, -1], [E1, 1]]) f.tri(BRICK, [x, 4.2, -12.5], [x, 4.2, -8.4], [x, 5.7, -8.4], [n, 0, 0]);
  leanTo(f, LEAN, T1, E1 + 0.2, -12.5, 4.15, 0.25, -8.4, 5.75);
  f.row(north, 3, 1.5, 0.95, 1.9, { ...POINT, bars: [1, 1], lit: 0.5, margin: 0.9 });
  const [x, z] = at(east, 2.2); f.block(x, z, 1, 0, 1.6, -drop, 2.95, 0.17, BRICK); p.steps(x + 0.26, z, 1, 0, 1.5, 0.29, 0.5);
  f.window(x, z, 1, 0, 0.3, 1.05, 2.3, { point: true, glass: DOOR, frame: SAND, fw: 0.18, bars: [0, 0], proud: 0.17 });
}

function tower(p, f, drop) {
  const x = -20.3, z = -0.13, h = 2.95, ring = rect(x - h, x + h, z - h, z + h);
  f.band(ring, -drop, 0.9, 0.18, C.granite); f.walls(ring, 0.9, TOP, BRICK);
  for (const y of [7.6, 14.7, 21.1]) f.band(ring, y, y + 0.22, 0.14, SAND);
  f.band(ring, TOP - 0.25, TOP, 0.3, SPIRE);
  const halfAt = spire(f, x, z, h + 0.3, 2.3, 0.2, TOP, 1.7, 45.6, SPIRE);
  for (const e of edges(ring)) {
    const m = at(e, e.len / 2), [nx, nz] = e.n, south = nz > 0.5;
    corbels(f, e, 14.7, BRICK, { pitch: 0.55, w: 0.24, h: 0.4, d: 0.14 }); corbels(f, e, 21.1, BRICK, { pitch: 0.55, w: 0.24, h: 0.4, d: 0.14 });
    for (const t of [0.48, e.len - 0.48]) buttress(f, ...at(e, t), nx, nz, 0.95, -drop, [[6.6, 1.05], [12, 0.8], [16.4, 0.5]], BRICK, SAND, 1.4);
    for (const o of [-1, 1]) f.window(...at(e, e.len / 2 + o * 0.95), nx, nz, 15.3, 0.95, 5.3, { point: true, glass: LOUVRE, frame: SAND, fw: 0.2, bars: [1, 5], bar: SAND, depth: 0.3 });
    if (!south && nx < 0.5) f.window(...m, nx, nz, 9, 0.8, 3, { ...POINT, bars: [0, 2] });
    gablet(f, ...m, nx, nz, 2.2, 21.5, 23.7, 25.1, 0.12, 1.6, BRICK, SPIRE); f.clock(m[0] + nx * 0.14, m[1] + nz * 0.14, nx, nz, 22.7, 0.82);
    // Half way up the spire: an opening under a gable of its own
    const r = halfAt(31), q = [x + nx * r, z + nz * r]; gablet(f, ...q, nx, nz, 1, 30.8, 33, 34.6, 0.22, 0.7, BRICK, IRON);
    f.window(q[0] + nx * 0.22, q[1] + nz * 0.22, nx, nz, 31.1, 0.5, 2.3, { point: true, glass: DARK, frame: BRICK, fw: 0.08, bars: [0, 0], depth: 0.15 });
  }
  for (const [a, c] of ring) { const u = a - Math.sign(a - x) * 0.25, v = c - Math.sign(c - z) * 0.25; f.pinnacle(u, v, TOP - 0.2, 25.2, 2.5, 0.8, SPIRE, SPIRE); f.band(rect(u - 0.4, u + 0.4, v - 0.4, v + 0.4), 25.05, 25.25, 0.12, SPIRE); }
  p.cyl(0.42, 0.3, 0.55, 8, SPIRE, x, 45.7, z); p.ball(0.36, SPIRE, x, 46.5, z); cross(p, x, 46.8, z, 'z', 1.2);
  // The stairs climb in a small turret on the south side
  const stair = edges(TURRET).slice(0, 5), roof = p.grow(TURRET, 0.18);
  f.band(TURRET, -drop, 0.9, 0.16, C.granite); for (const e of stair) wall(f, e, 0.9, 11.6, BRICK); f.band(TURRET, 11.3, 11.6, 0.12, SAND);
  stair.forEach((_, i) => f.tri(SPIRE, [roof[i][0], 11.55, roof[i][1]], [roof[i + 1][0], 11.55, roof[i + 1][1]], [-20.4, 14, 2.9], UP));
  for (const y of [3.2, 7.4]) f.window(...at(stair[2], stair[2].len / 2), ...stair[2].n, y, 0.3, 1.5, { ...POINT, fw: 0.1, bars: [0, 0], lit: 0 });
  // The west door
  f.block(x - h, z, -1, 0, 3, -drop, 4.7, 0.3, BRICK); f.window(x - h, z, -1, 0, 0.45, 1.9, 3.6, { point: true, glass: DOOR, frame: SAND, fw: 0.36, out: 0.16, bars: [1, 0], proud: 0.3 });
  p.steps(x - h - 0.46, z, -1, 0, 3, 0.44, 0.7);
}
