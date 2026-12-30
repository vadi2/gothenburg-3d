// The north side of Gustaf Adolfs torg between Börsen and Rådhuset: Stadshuset (the main guard of the 1750s, raised in
// the 1820s) and Wenngrenska huset. Outlines come from the map data; storeys, axes, heights and colours were measured in
// two photos of the fronts, the depth of the portico in a plan of the ground floor, the roofs' colours in an aerial photo.
// The backs, the arms and the height of the glass over Wenngrenska's court are guesses.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const plaster = (hex) => paint(hex, 'ochre'), metal = (hex) => paint(hex, 'copper');
const YELLOW = plaster('#e4c793'), WHITE = plaster('#dedcd5'), PALE = plaster('#d3d2cc'), JOINT = paint('#b9b6ac', 0);
const TILES = paint('#b5673f', 'tile'), SHEET = metal('#7d858d'), PALER = metal('#918f95'), SHADE = metal('#66727a'), PANE = paint('#6b8ca0', 'pane'), GREEN = metal('#7f9f90'), ZINC = metal('#54595b'), POT = paint('#a79b83', 'brick');
const SASH = paint('#6f7274', 0), RED = paint('#43261f', 0), GATE = paint('#74787b', 'wood'), DOOR = paint('#4c1f1b', 'wood');
const IRON = paint('#25282b', 0), LAMP = paint('#c8b083', 'paneLit'), BLUE = paint('#3c69a0', 0), POLE = paint('#e4e6e6', 0);

const UP = [0, 1, 0], DOWN = [0, -1, 0];
const Z = 6.1, DEEP = 2.2; // Stadshuset's front wall, and how far its portico stands out
const RING = [[-14.8, 20.8], [14.7, 20.8], [14.8, -7.6], [7.4, -7.4], [6.1, -6.1], [6.1, -4.5], [7.5, -3.2], [8.9, -3.2], [8.9, 11.2], [-7, 11.2], [-6.9, -14.5], [-9.2, -14.4], [-9.3, -20.8], [-14.8, -20.7]];
const STAIR = [2.6, 1.25]; // Wenngrenska huset's steps: half their length, and depth

export default [
  { name: 'Göteborgs stadshus', at: [-11.6, -29.2], origin: [-11.6, -29.2], heading: 16.6, door: [0, 8.9], solids: [rect(-6.4, 6.4, Z - 0.5, Z + DEEP + 0.3)], build: townHall },
  { name: 'Wenngrenska huset', at: [-38.1, -19.9], origin: [-42.6, -35.3], heading: 16.3, door: [0, 22.4], solids: [rect(-STAIR[0], STAIR[0], 20.4, 20.8 + STAIR[1])], build: merchant },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const dentils = (f, e, y0, y1, d, hex, step = 0.36) => { const n = Math.round(e.len / step); for (let i = 0; i < n; i++) f.block(...at(e, ((i + 0.5) * e.len) / n), ...e.n, step * 0.5, y0, y1, d, hex); };

/** A wall `thick` deep along x (or z, with `side`) pierced by arches: holes = [centre, half width, springing, rise]. */
function arcade(f, face, u0, u1, y0, y1, thick, holes, hex, side = 0) {
  const s = side || 1, P = side ? (u, y, d) => [face + d * s, y, u] : (u, y, d) => [u, y, face + d], N = side ? [s, 0, 0] : [0, 0, 1], B = N.map((v) => -v);
  const both = (a, b, c, e) => { f.quad(hex, P(...a, 0), P(...b, 0), P(...c, 0), P(...e, 0), N); f.quad(hex, P(...a, -thick), P(...b, -thick), P(...c, -thick), P(...e, -thick), B); };
  const inside = (a, b, dir) => f.quad(hex, P(...a, 0), P(...b, 0), P(...b, -thick), P(...a, -thick), dir);
  const U = side ? (k) => [0, 0, k] : (k) => [k, 0, 0];
  let from = u0;
  for (const [c, w, spring, rise] of holes) {
    both([from, y0], [c - w, y0], [c - w, y1], [from, y1]); from = c + w;
    inside([c - w, y0], [c - w, spring], U(1)); inside([c + w, y0], [c + w, spring], U(-1));
    const n = 12, A = (i) => [c - w * Math.cos((Math.PI * i) / n), spring + rise * Math.sin((Math.PI * i) / n)];
    for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1); both(a, b, [b[0], y1], [a[0], y1]); inside(a, b, [0, -1, 0]); }
  }
  both([from, y0], [u1, y0], [u1, y1], [from, y1]);
  inside([u0, y0], [u0, y1], U(-1)); inside([u1, y0], [u1, y1], U(1)); inside([u0, y1], [u1, y1], [0, 1, 0]);
}
/** A slab with a round top (segment of `h` over `w`), standing `d` out from the plane z. */
function round(f, x, z, w, y, h, d, hex, rim, n = 14) {
  const A = (i, k = 0) => [x - (w / 2 + k) * Math.cos((Math.PI * i) / n), y + (h + k) * Math.sin((Math.PI * i) / n)];
  for (let i = 0; i < n; i++) {
    const a = A(i), b = A(i + 1), c = A(i, 0.13), e = A(i + 1, 0.13), up = [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y + 0.01, 0];
    f.tri(hex, [x, y, z + d], [...a, z + d], [...b, z + d], [0, 0, 1]);
    f.quad(rim, [...a, z + d + 0.1], [...b, z + d + 0.1], [...e, z + d + 0.1], [...c, z + d + 0.1], [0, 0, 1]);
    f.quad(rim, [...c, z], [...e, z], [...e, z + d + 0.1], [...c, z + d + 0.1], up); f.quad(rim, [...a, z + d], [...b, z + d], [...b, z + d + 0.1], [...a, z + d + 0.1], up.map((v) => -v));
  }
}

/** Stadshuset: a white ground floor, three storeys in yellow fields between broad white strips, and an arched portico. */
function townHall(p, f, drop) {
  const R = rect(-13.3, 13.3, -Z, Z), EAVE = 12.6, RIDGE = 16.3, [back, , front] = edges(R), w = { frame: SASH, fw: 0.07, out: 0.05, lit: 0.45, bar: SASH };
  f.band(R, -drop, 0.22, 0.05, C.granite); f.walls(R, 0.22, 3.2, WHITE); f.walls(R, 3.2, EAVE, YELLOW);
  f.band(R, 3.05, 3.2, 0.12, WHITE); f.band(R, 3.2, 3.32, 0.2, WHITE);
  f.band(R, 9.02, 9.45, 0.09, WHITE); f.band(R, 9.45, 9.62, 0.16, WHITE); f.band(R, 9.62, 9.85, 0.32, WHITE);
  f.band(R, 12.02, 12.2, 0.1, WHITE); f.band(R, 12.2, 12.36, 0.16, WHITE); f.band(R, 12.36, EAVE, 0.42, WHITE); dentils(f, front, 12.2, 12.36, 0.32, WHITE);
  for (const s of [-1, 1]) {
    for (const [a, b] of [[4.8, 6.05], [8.4, 9.65], [11.95, 13.3]]) { const x = (s * (a + b)) / 2, d = a < 5 ? 0.13 : 0.08; f.block(x, Z, 0, 1, b - a, 3.32, 9.02, d, WHITE); f.block(x, Z, 0, 1, b - a, 10.2, 12.02, d, WHITE); }
    f.block(s * 9.05, Z, 0, 1, 8.5, 9.85, 10.2, 0.08, WHITE); f.block(s * 9.05, Z, 0, 1, 8.5, 10.2, 10.27, 0.14, WHITE);
    // The two outer axes: a window and a glazed door in flat arches below, three windows above.
    for (const x of [7.2, 10.8]) { f.window(s * x, Z, 0, 1, 3.55, 1.05, 1.62, { ...w, bars: [1, 2] }); f.window(s * x, Z, 0, 1, 6.85, 1.05, 1.75, { ...w, bars: [1, 2], sill: 0.12 }); f.window(s * x, Z, 0, 1, 10.88, 1.05, 0.72, { ...w, bars: [1, 0], lit: 0.2 }); }
    f.window(s * 7.2, Z, 0, 1, 0.8, 1.55, 1.68, { ...w, arch: 0.3, bars: [3, 2], sill: 0.1 });
    f.window(s * 10.8, Z, 0, 1, 0.1, 2.1, 2.55, { ...w, arch: 0.32, glass: WHITE, frame: WHITE, bars: [0, 0], fw: 0.05, out: 0.01, depth: 0.25 });
    f.window(s * 10.8, Z - 0.22, 0, 1, 0.12, 1.1, 2.2, { ...w, glass: GATE, bars: [1, 1], panes: true, out: 0.1, depth: 0.02 });
    // Behind the open bays of the portico, and the storeys over them.
    f.window(s * 3.8, Z, 0, 1, 0.75, 1.6, 1.75, { ...w, arch: 0.3, bars: [3, 2] }); f.window(s * 3.6, Z, 0, 1, 3.95, 1.05, 1.22, { ...w, bars: [1, 2] });
    f.block(s * 4.3, Z, 0, 1, 0.08, 11.05, 11.9, 0.04, YELLOW); f.drain(front, s > 0 ? 0.2 : front.len - 0.2, 0, 12.3, { out: 0.3, hex: s < 0 ? POLE : ZINC });
  }
  for (const x of [-3.6, 0, 3.6]) f.window(x, Z, 0, 1, 6.85, 1.05, 1.75, { ...w, bars: [1, 2], sill: 0.16 });
  for (const y of [11.05, 11.82]) f.block(0, Z, 0, 1, 8.6, y, y + 0.08, 0.04, YELLOW); // blank panel under the eaves
  // Grey sheet towards the square, orange tiles towards the court, with copper along the ridge and the eaves.
  for (const s of [-1, 1]) {
    f.quad(s > 0 ? SHEET : TILES, [-13.3, EAVE, s * (Z + 0.45)], [13.3, EAVE, s * (Z + 0.45)], [13.3, RIDGE, 0], [-13.3, RIDGE, 0], [0, 1, s]);
    f.tri(WHITE, [s * 13.3, EAVE, -Z], [s * 13.3, EAVE, Z], [s * 13.3, RIDGE, 0], [s, 0, 0]);
    p.limb([-13.3, EAVE + 0.02, s * (Z + 0.46)], [13.3, EAVE + 0.02, s * (Z + 0.46)], 0.09, 0.09, GREEN, 6);
    p.limb([s * 13.2, EAVE + 0.12, Z + 0.35], [s * 13.2, RIDGE + 0.05, 0], 0.13, 0.13, s < 0 ? WHITE : GREEN, 4);
  }
  p.limb([-13.3, RIDGE + 0.02, 0], [13.3, RIDGE + 0.02, 0], 0.13, 0.13, GREEN, 6);
  // Low parapet over the middle, and on it a round gable with a round window and the flagpole.
  f.block(0, Z - 0.3, 0, 1, 12.1, EAVE, 13.15, 0.42, WHITE); f.block(0, Z - 0.3, 0, 1, 12.2, 13.15, 13.22, 0.5, GREEN); f.back(0, Z - 0.3, 0, 1, 12.1, EAVE, 13.2, WHITE);
  { const z = Z + 0.05, y = 13.4;
    f.block(0, z, 0, 1, 3.6, EAVE, y, 0.14, WHITE); round(f, 0, z, 3.6, y, 1.8, 0.14, WHITE, SASH); for (const s of [-1, 1]) f.block(s * 1.9, z, 0, 1, 0.42, y - 0.14, y, 0.3, SASH);
    f.barrel(-1.85, 1.85, 1, z, y, 1.85, GREEN, 'z', { n: 14 }); for (const s of [-1, 1]) f.quad(ZINC, [s * 1.85, EAVE, z], [s * 1.85, y, z], [s * 1.85, y, 3], [s * 1.85, EAVE, 3], [s, 0, 0]);
    p.disc(0.68, SASH, 0, 13.85, z, 0, 1, 0.19); p.disc(0.56, C.glass, 0, 13.85, z, 0, 1, 0.21); for (const k of [-0.2, 0.2]) f.block(0, z, 0, 1, 1.04, 13.83 + k, 13.87 + k, 0.225, SASH);
    p.box(0.4, 0.35, 0.4, WHITE, 0, 15.4, z - 0.2); p.cyl(0.035, 0.07, 6.5, 8, POLE, 0, 18.6, z - 0.2); p.ball(0.11, C.gold, 0, 21.9, z - 0.2); }
  // The portico: open bays under a flat roof on both sides, and a taller arched doorway between them.
  { const F = Z + DEEP, low = 3.85, foot = -drop, front2 = F + 0.22;
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-6.35, -2.25] : [2.25, 6.35];
      arcade(f, F, a, b, foot, low, 0.6, [[s * 4.1, 1.25, 2.15, 0.5]], WHITE); arcade(f, s * 6.35, Z, F - 0.6, foot, low, 0.6, [[(Z + F - 0.6) / 2, 0.62, 2.15, 0.5]], WHITE, s);
      for (const [y0, y1, o] of [[3.05, 3.18, 0.08], [3.18, 3.32, 0.17]]) { f.block(s * 4.3, F, 0, 1, 4.1 + o * 2, y0, y1, o, WHITE); f.block(s * 6.35, Z + DEEP / 2, s, 0, DEEP, y0, y1, o, WHITE); }
      f.quad(WHITE, [a, 2.95, Z], [b, 2.95, Z], [b, 2.95, F], [a, 2.95, F], [0, -1, 0]); f.quad(GREEN, [a, low + 0.03, Z], [b, low + 0.03, Z], [b, low + 0.03, F + 0.08], [a, low + 0.03, F + 0.08], [0, 1, 0]); f.block(s * 4.3, F, 0, 1, 4.1, low - 0.06, low + 0.03, 0.08, GREEN);
      for (const [x, W] of [[2.55, 0.62], [5.85, 1.04]]) f.block(s * x, F, 0, 1, W, foot, 0.2, 0.05, C.granite);
      // Doorway: imposts, a round boss in each corner.
      f.block(s * 1.8, front2, 0, 1, 1.04, 3.02, 3.16, 0.07, WHITE); f.block(s * 1.8, front2, 0, 1, 1.1, 3.16, 3.28, 0.13, WHITE); p.disc(0.22, WHITE, s * 1.78, 4.45, front2, 0, 1, 0.07); p.disc(0.12, PALE, s * 1.78, 4.45, front2, 0, 1, 0.11);
      f.block(s * 1.8, front2, 0, 1, 1.02, foot, 0.2, 0.05, C.granite);
    }
    arcade(f, front2, -2.3, 2.3, foot, 5.1, DEEP + 0.22, [[0, 1.27, 3.12, 1.27]], WHITE);
    f.block(0, front2, 0, 1, 0.3, 4.3, 4.85, 0.12, WHITE);
    const top = (W, y0, y1, o, hex = WHITE) => { f.block(0, Z, 0, 1, W, y0, y1, front2 - Z + o, hex); };
    top(4.7, 4.95, 5.07, 0.08); top(4.72, 5.07, 5.2, 0.1); for (let i = 0; i < 13; i++) f.block(-2.1 + i * 0.35, front2, 0, 1, 0.18, 5.07, 5.2, 0.24, WHITE); top(5.2, 5.2, 5.42, 0.32); top(5.24, 5.42, 5.45, 0.34, GREEN);
    top(4.2, 5.45, 5.75, -0.1); top(2.9, 5.75, 6.05, -0.15); top(3, 6.05, 6.09, -0.1, GREEN);
    // A crowned shield on top; the real one shows the city's arms.
    { const z = front2 - 0.45, q = (hex, d, ...c) => f.quad(hex, ...c.map(([a, b]) => [a, 6.09 + b, z + d]), [0, 0, 1]);
      p.box(0.5, 0.12, 0.3, WHITE, 0, 6.14, z); p.box(0.78, 0.86, 0.14, BLUE, 0, 6.63, z); for (const k of [-0.24, 0.06, 0.36]) q(POLE, 0.08, [-0.37, k + 0.28], [0.37, k + 0.52], [0.37, k + 0.62], [-0.37, k + 0.38]); q(C.gold, 0.09, [-0.14, 0.24], [0.14, 0.24], [0.2, 0.7], [-0.2, 0.7]);
      p.box(0.74, 0.12, 0.18, C.gold, 0, 7.14, z); for (const k of [-0.3, -0.1, 0.1, 0.3]) p.box(0.11, 0.16, 0.16, C.gold, k, 7.27, z); }
    f.block(0, Z, 0, 1, 2.7, 3.32, 4.6, 0.04, WHITE); f.window(0, Z, 0, 1, 0.1, 2.5, 2.75, { ...w, arch: 0.3, glass: GATE, bars: [3, 1], panes: true, fan: true }); p.disc(0.55, SASH, 0, 3.75, Z, 0, 1, 0.09); p.disc(0.46, C.glass, 0, 3.75, Z, 0, 1, 0.11);
    p.limb([0, 4.4, F - 0.9], [0, 3.95, F - 0.9], 0.015, 0.015, IRON, 4); p.box(0.26, 0.42, 0.26, LAMP, 0, 3.74, F - 0.9); p.box(0.33, 0.06, 0.33, IRON, 0, 3.97, F - 0.9); }
  for (const [y, h] of [[0.9, 1.6], [3.75, 1.4], [6.85, 1.75]]) f.row(back, 7, y, 1.05, h, { ...w, bars: [1, 2] });
}

/** Wenngrenska huset: three white storeys of eleven axes over a granite foot, a low roof of sheet and tiles, wings round a yard under glass. */
function merchant(p, f, drop) {
  const EAVE = 12.6, RIDGE = 16.1, all = edges(RING), front = all[0], west = all[13], w = { frame: PALE, fw: 0.13, out: 0.07, bar: RED, bars: [1, 2], lit: 0.45, thick: 0.045 };
  f.band(RING, -drop, 0.8, 0.1, C.granite); f.walls(RING, 0.8, EAVE, WHITE); f.band(RING, 0.8, 0.95, 0.07, WHITE);
  for (let y = 1.5; y < 4.3; y += 0.55) f.band(RING, y, y + 0.035, 0.012, JOINT);
  f.band(RING, 4.5, 4.66, 0.1, WHITE); f.band(RING, 4.66, 4.85, 0.24, WHITE); f.band(RING, 5.3, 5.38, 0.06, WHITE); f.band(RING, 9.1, 9.18, 0.06, WHITE);
  f.band(RING, 11.75, 11.88, 0.08, WHITE); f.band(RING, 12.2, 12.35, 0.2, WHITE); f.band(RING, 12.35, EAVE, 0.45, WHITE);
  // Every third window of the middle floor has a small gable, the others a straight hood.
  const storeys = (e, n, m, door = -1) => {
    f.row(e, n, 1.95, 1.1, 2, { ...w, margin: m, sill: 0.1, skip: (i) => i === door });
    f.row(e, n, 5.6, 1.1, 2.05, { ...w, margin: m, sill: 0.14, at: (i) => ({ hood: 0.26, pediment: i % 3 === 2 ? 0.42 : 0 }) });
    f.row(e, n, 9.45, 1.1, 1.9, { ...w, margin: m, sill: 0.14 });
  };
  storeys(front, 11, 0.7, 5); storeys(west, 14, 0.9);
  for (const i of [2, 7, 9]) if (all[i].len > 6) for (const y of [1.95, 5.6, 9.4]) f.row(all[i], Math.round(all[i].len / 3.4), y, 1.1, 1.8, { ...w, lit: 0.3 });
  // Roofs: hipped at the corner by the street, up against Stadshuset at the other end.
  { const o = 0.47, L = -14.8 - o, r = 14.75, zf = 20.8 + o, zb = 11.2 - o, m = 16;
    f.quad(PALER, [L, EAVE, zf], [r, EAVE, zf], [r, RIDGE, m], [L + 5.3, RIDGE, m], [0, 1, 1]); f.quad(TILES, [L, EAVE, zb], [r, EAVE, zb], [r, RIDGE, m], [L + 5.3, RIDGE, m], [0, 1, -1]);
    f.tri(SHADE, [L, EAVE, zf], [L, EAVE, zb], [L + 5.3, RIDGE, m], [-1, 1, 0]); f.tri(WHITE, [r, EAVE, 20.8], [r, EAVE, 11.2], [r, RIDGE, m], [1, 0, 0]);
    p.limb([L + 5.3, RIDGE, m], [r, RIDGE, m], 0.12, 0.12, GREEN, 6); p.limb([L, EAVE, zf], [r, EAVE, zf], 0.08, 0.08, GREEN, 6); p.limb([L, EAVE, zf], [L, EAVE, -21], 0.08, 0.08, GREEN, 6);
    // The west wing: grey sheet for 15 m from the corner, then tiles, and copper at the far end. The east wing is all tiles.
    { const x0 = -14.8 - o, x1 = -7 + o, x = -10.9, top = 15.7, z0 = -20.75 - o, z1 = -16.85, on = (hex, u, a, b) => f.quad(hex, [u, EAVE, a], [u, EAVE, b], [x, top, b], [x, top, a], UP);
      on(SHADE, x0, 5.8, 16.5); on(TILES, x0, z1, 5.8); on(TILES, x1, z1, 16.5);
      f.tri(GREEN, [x0, EAVE, z0], [x1, EAVE, z0], [x, top, z1], UP); for (const u of [x0, x1]) f.tri(GREEN, [u, EAVE, z0], [u, EAVE, z1], [x, top, z1], UP); f.quad(WHITE, [x0, EAVE, z0], [x1, EAVE, z0], [x1, EAVE, 16.5], [x0, EAVE, 16.5], DOWN); }
    f.hip(8.9, 14.75, -7.5, 16.5, EAVE, 15, TILES, { over: o, end: 2.9 }); }
  // The yard's roof: glass in long panes, by the front wing a strip of sheet, and a glazed wall at its open north end.
  { const y = EAVE + 0.06, [x0, x1] = [-6.95, 8.9], n = 13;
    f.quad(SHEET, [x0, y, 5], [x1, y, 5], [x1, y, 11.2], [x0, y, 11.2], UP);
    f.quad(PANE, [x0, y, -7.5], [x1, y, -7.5], [x1, y, 5], [x0, y, 5], UP); f.quad(PANE, [x0, y, -14.45], [7.4, y, -14.45], [7.4, y, -7.5], [x0, y, -7.5], UP);
    f.quad(PANE, [x0, 8, -14.45], [7.4, 8, -14.45], [7.4, y, -14.45], [x0, y, -14.45], [0, 0, -1]); f.quad(PANE, [7.4, 8, -14.45], [7.4, 8, -7.4], [7.4, y, -7.4], [7.4, y, -14.45], [1, 0, 0]);
    f.quad(PANE, [x0, y, -7.5], [x1, y, -7.5], [x1, y, 11.2], [x0, y, 11.2], DOWN); f.quad(PANE, [x0, y, -14.45], [7.4, y, -14.45], [7.4, y, -7.5], [x0, y, -7.5], DOWN);
    for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; f.quad(ZINC, [x - 0.05, y + 0.02, x > 7.4 ? -7.5 : -14.45], [x + 0.05, y + 0.02, x > 7.4 ? -7.5 : -14.45], [x + 0.05, y + 0.02, 5], [x - 0.05, y + 0.02, 5], UP); }
    for (const z of [-10, -5, 0]) f.quad(ZINC, [x0, y + 0.02, z - 0.05], [z < -7.5 ? 7.4 : x1, y + 0.02, z - 0.05], [z < -7.5 ? 7.4 : x1, y + 0.02, z + 0.05], [x0, y + 0.02, z + 0.05], UP); }
  for (const x of [2.6, 7]) f.chimney(x, 15.6, 15, 17.5, 1.05, 1.05, POT);
  for (const z of [-3, -13]) f.chimney(-10.9, z, 14.5, 17, 1.05, 1.05, POT);
  p.box(0.9, 0.12, 0.8, ZINC, 7.9, 14.05, 18.95); p.cyl(0.035, 0.07, 8, 8, POLE, -0.2, 17.2, 19.4); p.ball(0.11, C.gold, -0.2, 21.25, 19.4); p.box(0.4, 0.5, 0.4, ZINC, -0.2, 14, 19.4);
  for (const t of [front.len - 0.45, front.len - 6.75]) f.drain(front, t, 0, EAVE - 0.35, { out: 0.26, hex: POLE });
  for (const t of [0.5, west.len / 2, west.len - 0.5]) f.drain(west, t, 0, EAVE - 0.35, { out: 0.26, hex: POLE });
  // The red door: a curved hood on brackets, and granite steps down to both sides.
  { const x = -0.05, z = 20.8, y = 0.96, [L, D] = STAIR;
    f.window(x, z, 0, 1, y, 1.35, 2.95, { ...w, glass: DOOR, bars: [1, 1], bar: DOOR, fw: 0.2, out: 0.12 });
    for (const s of [-1, 1]) { f.block(x + s * 1.08, z, 0, 1, 0.3, y, 4.2, 0.16, WHITE); f.block(x + s * 1.08, z, 0, 1, 0.26, 4.05, 4.62, 0.5, WHITE); f.block(x + s * 1.08, z, 0, 1, 0.22, 3.8, 4.05, 0.28, WHITE); }
    f.block(x, z, 0, 1, 2.9, 4.62, 4.84, 0.7, WHITE); round(f, x, z, 2.75, 4.84, 0.62, 0.5, WHITE, WHITE, 12); for (let i = 1; i < 12; i++) { const q = (Math.PI * i) / 12; f.block(x - Math.cos(q) * 1.24, z, 0, 1, 0.12, 4.76 + Math.sin(q) * 0.56, 4.88 + Math.sin(q) * 0.56, 0.58, WHITE); }
    p.block(x - 1.15, x + 1.15, -drop, y, z, z + D, C.granite);
    for (const s of [-1, 1]) {
      const n = 5, run = (L - 1.15) / n; for (let i = 0; i < n; i++) { const a = x + s * (1.15 + i * run), b = a + s * run; p.block(Math.min(a, b), Math.max(a, b), -drop, y - ((i + 1) * y) / (n + 1), z, z + D, C.granite); }
      const e = z + D - 0.08, A = [x + s * 1.1, y + 0.92, e], B = [x + s * L, 1.05, e]; p.limb([x + s * 1.1, y, e], A, 0.022, 0.022, IRON, 6); p.limb(A, B, 0.024, 0.024, IRON, 6); p.limb([x + s * L, 0, e], B, 0.022, 0.022, IRON, 6);
    } }
}
