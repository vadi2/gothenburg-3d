// Hagakyrkan, 1859, A W Edelsvärd: a basilica in yellow-brown brick with low aisles, a transept and a three-sided choir, and at the
// west end a tower with an eight-sided copper spire. Outlines and eaves after the city's base map (the map's outline lies a metre
// beside it, so the origin is moved to fit), colours of the roofs after the aerial photographs of 2021 and 2025, the south side after a photograph.
// docs/reference/hagakyrkan-st-johannes.md says what is measured and what is a guess. +x is east, y = 0 the ground at the west door.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, rect, wall } from './facade.js';
import { buttress, corbels, cross } from './masonry.js';
import { gablet, spire } from './steeple.js';
import { gable } from './vasakyrkan.js';

const BRICK = paint('#ad9c7a', 'brick'), SAND = paint('#b7a581', 'step'), DOOR = paint('#54301f', 'wood'), LOUVRE = paint('#2b2a27', 'wood'), DARK = paint('#1b1a18', 0);
const SPIRE = paint('#abc7b3', 'copper'), LEAN = paint('#a9c3b1', 'copper'), CROSSING = paint('#7e9a90', 'copper'), NEWER = paint('#7f7571', 'copper'), IRON = paint('#3c4643', 0);

const X0 = -17.4, X1 = 20.9, NORTH = -3.85, SOUTH = 4.55, MID = 0.35, EAVE = 11.8, RIDGE = 16.3, AISLE = 7.4, LEDGE = 8.9;
const W0 = -16.5, T0 = -0.1, T1 = 8.5, E1 = 17.2, TN = -12.7, TS = 12.9, TX = 4.2, CROSS = 9, TOP = 22.4;
const TURRET = [[-22, 2.8], [-21.9, 3.5], [-20.9, 4.4], [-19.6, 4.4], [-18.8, 3.5], [-18.8, 2.8]];
const UP = [0, 1, 0], POINT = { point: true, frame: SAND, fw: 0.18, bar: SAND, bars: [1, 3], lit: 1 };
const side = (z, x0, x1, s) => ({ a: [x0, z], b: [x1, z], n: [0, s], len: x1 - x0 });

export default [
  { name: 'Hagakyrkan', at: [-275, 908], origin: [-274.5, 908.8], heading: -4, door: [-24.6, -0.1], hall: true, build, fine: true,
    solids: [rect(0.3, 8.2, -15.5, -12.4), TURRET] },
];

function build(p, f, drop) {
  nave(p, f, drop); transept(p, f, drop); choir(p, f, drop); tower(p, f, drop);
}

/** The high nave and the aisles that lean on it. */
function nave(p, f, drop) {
  for (const [s, z, out] of [[-1, NORTH, -8.4], [1, SOUTH, 8.8]]) {
    const upper = side(z, X0, X1, s);
    wall(f, upper, LEDGE - 0.6, EAVE, BRICK); corbels(f, upper, EAVE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.34, d: 0.16 }); f.block((X0 + X1) / 2, z, 0, s, X1 - X0, EAVE - 0.18, EAVE, 0.2, BRICK);
    f.quad(NEWER, [X0, EAVE - 0.1, z + s * 0.3], [X1, EAVE - 0.1, z + s * 0.3], [18.5, RIDGE, MID], [X0, RIDGE, MID], UP);
    f.quad(NEWER, [X0, EAVE - 0.1, z + s * 0.3], [X1, EAVE - 0.1, z + s * 0.3], [X1, EAVE - 0.1, z], [X0, EAVE - 0.1, z], [0, -1, 0]);
    for (const [x0, x1, n] of [[W0, T0, 4], [T1, E1, 2]]) {
      const e = side(out, x0, x1, s), bay = (x1 - x0) / n, vestry = s < 0 && x0 > 0;
      if (!vestry) { f.block((x0 + x1) / 2, out, 0, s, x1 - x0, -drop, 0.7, 0.16, C.granite); wall(f, e, 0.7, AISLE, BRICK); }
      else wall(f, e, 4, AISLE, BRICK);
      corbels(f, e, AISLE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.3, d: 0.14 }); f.block((x0 + x1) / 2, out, 0, s, x1 - x0, AISLE - 0.18, AISLE - 0.04, 0.2, BRICK);
      f.quad(LEAN, [x0 - 0.1, AISLE - 0.06, out + s * 0.28], [x1 + 0.1, AISLE - 0.06, out + s * 0.28], [x1 + 0.1, LEDGE, z], [x0 - 0.1, LEDGE, z], UP);
      f.quad(LEAN, [x0 - 0.1, AISLE - 0.06, out + s * 0.28], [x1 + 0.1, AISLE - 0.06, out + s * 0.28], [x1 + 0.1, AISLE - 0.06, out], [x0 - 0.1, AISLE - 0.06, out], [0, -1, 0]);
      for (let i = 0; i < n; i++) {
        const x = x0 + bay * (i + 0.5);
        if (!vestry) f.window(x, out, 0, s, 1.75, 1.45, 4, POINT);
        for (const o of [-0.5, 0.5]) f.window(x + o, z, 0, s, 9.35, 0.55, 1.55, { ...POINT, fw: 0.13, bars: [0, 1] });
      }
      for (let i = x0 === W0 ? 0 : 1; i <= (x0 === W0 ? n - 1 : n) && !vestry; i++) buttress(f, x0 + bay * i + (i === 0 ? 0.4 : i === n ? -0.4 : 0), out, 0, s, 0.75, -drop, [[3.2, 0.95], [5.1, 0.6]], BRICK, LEAN, 1.5);
    }
    // The ends of the aisle
    for (const [x, n] of [[W0, -1], [E1, 1]]) {
      const e = { a: [x, z], b: [x, out], n: [n, 0], len: Math.abs(out - z) }, high = (_, c) => AISLE - 0.1 + ((LEDGE - AISLE + 0.1) * (c - out)) / (z - out);
      wall(f, e, -drop, high, BRICK); f.window(x, (z + out) / 2, n, 0, 2.2, 0.9, 3, { ...POINT, bars: [1, 2] });
      buttress(f, x, out - s * 0.4, n, 0, 0.75, -drop, [[3.2, 0.95], [5.1, 0.6]], BRICK, LEAN, 1.5);
    }
  }
  wall(f, { a: [X0, NORTH], b: [X0, SOUTH], n: [-1, 0], len: SOUTH - NORTH }, -drop, (_, z) => EAVE + (RIDGE - EAVE - 0.1) * (1 - Math.abs(z - MID) / (SOUTH - MID)), BRICK); // behind the tower
  for (const s of [-1, 1]) wall(f, { a: [X0, s < 0 ? NORTH : SOUTH], b: [W0, s < 0 ? NORTH : SOUTH], n: [0, s], len: W0 - X0 }, -drop, LEDGE, BRICK);
  // The iron crest on the ridge
  p.box(18.5 - X0, 0.05, 0.05, IRON, (18.5 + X0) / 2, RIDGE + 0.22, MID); for (let x = X0 + 0.4; x < 18.4; x += 0.6) p.box(0.05, 0.42, 0.05, IRON, x, RIDGE + 0.2, MID);
}

/** The arms of the cross: a tall window in each steep gable, over a porch with a pointed door and a lower room on both sides of it. */
function transept(p, f, drop) {
  const half = (T1 - T0) / 2;
  f.hip(T0, T1, TN + 0.5, TS - 0.5, CROSS, RIDGE, CROSSING, { over: 0.2, end: 0, wall: BRICK });
  for (const [s, z] of [[-1, TN], [1, TS]]) {
    const front = side(z, T0, T1, s);
    f.block(TX, z, 0, s, T1 - T0, -drop, 0.7, 0.16, C.granite); wall(f, front, 0.7, CROSS, BRICK); gable(f, TX, z, [0, s], half, CROSS, RIDGE + 0.25, { stone: BRICK, cope: SAND, steps: false });
    for (const x of [T0, T1]) wall(f, { a: [x, z], b: [x, s < 0 ? NORTH : SOUTH], n: [x === T0 ? -1 : 1, 0], len: Math.abs(z) - 4 }, -drop, CROSS, BRICK);
    f.window(TX, z, 0, s, 5.3, 2.2, 5.6, { ...POINT, fw: 0.24, bars: [2, 3] }); f.window(TX, z, 0, s, 12.6, 0.5, 1.3, { ...POINT, fw: 0.12, bars: [0, 0], glass: LOUVRE });
    for (const x of [T0 + 0.42, T1 - 0.42]) buttress(f, x, z, 0, s, 0.8, -drop, [[4, 0.95], [6.6, 0.6]], BRICK, LEAN, 1.5);
    for (const x of [T0, T1]) buttress(f, x, z - s * 0.42, x === T0 ? -1 : 1, 0, 0.8, -drop, [[4, 0.95], [6.6, 0.6]], BRICK, LEAN, 1.5);
    cross(p, TX, RIDGE + 0.4, z - s * 0.2, 'x', 1.15);
    porch(p, f, drop, z, s);
  }
}

function porch(p, f, drop, z, s) {
  const d = s < 0 ? 2.6 : 2.9, out = z + s * d, r = s < 0 ? rect(T0 + 0.35, T1 - 0.35, out, z) : rect(T0 + 0.35, T1 - 0.35, z, out), x0 = r[0][0], x1 = r[1][0], low = 3.15, front = out + s * 0.5, floor = Math.max(0.15, p.ground(TX, front + s * 0.5) + 0.15);
  f.band(r, -drop, 0.5, 0.12, C.granite); f.walls(r, 0.5, low, BRICK);
  for (const x of [x0, x1]) f.tri(BRICK, [x, low, out], [x, low, z], [x, 4.2, z], [x === x0 ? -1 : 1, 0, 0]);
  f.quad(LEAN, [x0 - 0.2, low - 0.05, out + s * 0.25], [x1 + 0.2, low - 0.05, out + s * 0.25], [x1 + 0.2, 4.2, z], [x0 - 0.2, 4.2, z], UP);
  f.quad(LEAN, [x0 - 0.2, low - 0.05, out + s * 0.25], [x1 + 0.2, low - 0.05, out + s * 0.25], [x1 + 0.2, low - 0.05, out], [x0 - 0.2, low - 0.05, out], [0, -1, 0]);
  gablet(f, TX, out, 0, s, 3.2, -drop, 3.1, 5.3, 0.5, d, BRICK, LEAN);
  f.window(TX, front, 0, s, floor, 1.7, 3.2, { point: true, glass: DOOR, frame: SAND, fw: 0.3, out: 0.12, bars: [1, 0], depth: 0.3 });
  for (const o of [-2.72, 2.72]) f.window(TX + o, out, 0, s, floor + 0.2, 0.9, 1.95, { glass: DOOR, frame: SAND, fw: 0.14, bars: [0, 0], door: true });
  for (const o of [-1.6, 1.6]) buttress(f, TX + o, front, 0, s, 0.5, -drop, [[1.9, 0.55]], BRICK, LEAN, 1.5);
  for (const x of [x0 + 0.25, x1 - 0.25]) buttress(f, x, out, 0, s, 0.45, -drop, [[1.7, 0.5]], BRICK, LEAN, 1.5);
  p.steps(TX, front + s * 0.05, 0, s, 2.4, floor, 0.6);
}

function choir(p, f, drop) {
  const ring = [[E1, NORTH], [X1, NORTH], [23.2, -1.4], [23.2, 2], [X1, SOUTH], [E1, SOUTH]], walls = edges(ring).slice(0, 5), apex = [18.5, RIDGE, MID], foot = p.grow(ring, 0.3);
  f.band(ring, -drop, 0.7, 0.16, C.granite);
  walls.forEach((e, i) => {
    wall(f, e, 0.7, EAVE, BRICK); corbels(f, e, EAVE - 0.18, BRICK, { pitch: 0.62, w: 0.26, h: 0.34, d: 0.16 });
    f.window(...at(e, e.len / 2), ...e.n, i % 4 ? 3.2 : 7, 1.3, i % 4 ? 6.6 : 3.2, { ...POINT, bars: i % 4 ? [1, 5] : POINT.bars });
    if (i % 4) {
      const [a, b] = [foot[i], foot[i + 1]], y = EAVE - 0.1;
      f.tri(NEWER, [a[0], y, a[1]], [b[0], y, b[1]], apex, UP); f.quad(BRICK, [a[0], y, a[1]], [b[0], y, b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [0, -1, 0]);
    }
  });
  for (let i = 1; i <= 4; i++) { // a buttress on each corner, looking half way between its walls
    const [a, b] = [walls[i - 1].n, walls[i].n], l = Math.hypot(a[0] + b[0], a[1] + b[1]);
    buttress(f, ...ring[i], (a[0] + b[0]) / l, (a[1] + b[1]) / l, 0.8, -drop, [[4.4, 1.35], [8.4, 0.85]], BRICK, LEAN, 1.4);
  }
  cross(p, 18.5, RIDGE, MID, 'z', 0.9);
  // The vestry in the corner north of the choir
  const v = rect(T1 - 0.1, E1, -12.5, -8.1), [north, east] = edges(v);
  f.band(v, -drop, 0.6, 0.14, C.granite); f.walls(v, 0.6, 4.2, BRICK);
  for (const [x, n] of [[T1 - 0.1, -1], [E1, 1]]) f.tri(BRICK, [x, 4.2, -12.5], [x, 4.2, -8.4], [x, 5.7, -8.4], [n, 0, 0]);
  f.quad(LEAN, [T1, 4.15, -12.75], [E1 + 0.2, 4.15, -12.75], [E1 + 0.2, 5.75, -8.4], [T1, 5.75, -8.4], UP); f.quad(LEAN, [T1, 4.15, -12.75], [E1 + 0.2, 4.15, -12.75], [E1 + 0.2, 4.15, -12.5], [T1, 4.15, -12.5], [0, -1, 0]);
  f.row(north, 3, 1.5, 0.95, 1.9, { ...POINT, bars: [1, 1], lit: 0.5, margin: 0.9 }); f.window(...at(east, 2.2), ...east.n, 0.3, 1.05, 2.3, { point: true, glass: DOOR, frame: SAND, fw: 0.18, bars: [0, 0], proud: 0.14 });
}

function tower(p, f, drop) {
  const x = -20.3, z = -0.13, h = 2.95, ring = rect(x - h, x + h, z - h, z + h);
  f.band(ring, -drop, 0.9, 0.18, C.granite); f.walls(ring, 0.9, TOP, BRICK);
  for (const y of [7.6, 14.7, 21.1]) f.band(ring, y, y + 0.22, 0.14, SAND);
  f.band(ring, TOP - 0.25, TOP, 0.3, SPIRE);
  const wide = spire(f, x, z, h + 0.3, 2.3, 0.2, TOP, 1.7, 45.6, SPIRE);
  for (const e of edges(ring)) {
    const m = at(e, e.len / 2), [nx, nz] = e.n, south = nz > 0.5;
    corbels(f, e, 14.7, BRICK, { pitch: 0.55, w: 0.24, h: 0.4, d: 0.14 }); corbels(f, e, 21.1, BRICK, { pitch: 0.55, w: 0.24, h: 0.4, d: 0.14 });
    for (const t of [0.48, e.len - 0.48]) buttress(f, ...at(e, t), nx, nz, 0.95, -drop, [[6.6, 1.05], [12, 0.8], [16.4, 0.5]], BRICK, SAND, 1.4);
    for (const o of [-1, 1]) f.window(...at(e, e.len / 2 + o * 0.95), nx, nz, 15.3, 0.95, 5.3, { point: true, glass: LOUVRE, frame: SAND, fw: 0.2, bars: [1, 5], bar: SAND, depth: 0.3 });
    if (!south && nx < 0.5) f.window(...m, nx, nz, 9, 0.8, 3, { ...POINT, bars: [0, 2] });
    gablet(f, ...m, nx, nz, 2.2, 21.5, 23.7, 25.1, 0.12, 1.6, BRICK, SPIRE); f.clock(m[0] + nx * 0.14, m[1] + nz * 0.14, nx, nz, 22.7, 0.82);
    // Half way up the spire: an opening under a gable of its own
    const r = wide(31), q = [x + nx * r, z + nz * r]; gablet(f, ...q, nx, nz, 1, 30.8, 33, 34.6, 0.22, 0.7, BRICK, IRON);
    f.window(q[0] + nx * 0.22, q[1] + nz * 0.22, nx, nz, 31.1, 0.5, 2.3, { point: true, glass: DARK, frame: BRICK, fw: 0.08, bars: [0, 0], door: false });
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
  p.steps(x - h - 0.35, z, -1, 0, 3, 0.45, 0.7);
}
