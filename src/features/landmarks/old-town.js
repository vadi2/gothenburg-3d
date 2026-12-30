// The old town inside the moat: Börsen and the town hall at Gustaf Adolfs torg, Tyska kyrkan and the East India House
// (city museum). Outlines come from the map data. Each function says what follows
// drawings or photos; the rest is an interpretation of the general appearance, not a survey. The roofs follow aerial photos.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, outside, rect } from './facade.js';

const plaster = (hex) => paint(hex, 'ochre'), brick = (hex) => paint(hex, 'brick'), metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step');
const YELLOW = plaster('#dac596'), CREAM = plaster('#e6dcc3'), WHITE = plaster('#f0eadb'), PALE = plaster('#e4d3a6');
const DUTCH = brick('#b8a27c'), DUTCH_DARK = brick('#a08a66');
const VERDIGRIS = metal('#86b3a0'), BLACK_TIN = metal('#4b4f52'), STONE = stone('#b8ae9c'), GREY = stone('#9a948a');
const DOOR = paint('#4a3324', 'wood');

export default [
  { name: 'Börsen', at: [5, -50], origin: [17.8, -31.45], heading: 16.3, door: [0, 1.5], solids: [rect(-9.45, 9.45, 0, 2.2), rect(-9.45, -8, 2, 3.7), rect(8, 9.45, 2, 3.7)], build: borsen },
  { name: 'Rådhuset', at: [-45, 40], origin: [-43.55, 35.75], heading: 106, door: [0, 1.5], solids: [rect(-6.4, 6.4, 0, 2.8)], build: radhuset },
  { name: 'Tyska kyrkan', at: [-120, 58], origin: [-121, 55.7], heading: 16.3, door: [-14, 12], hall: true, solids: [rect(3.1, 7.6, 11, 13.2)], build: tyska },
  { name: 'Ostindiska huset', at: [-200, 97], origin: [-200.2, 98.9], heading: 16.2, door: [0, 1.5], build: ostindiska },
];

/** Standing robed figure for a parapet. */
function statue(p, x, y, z, hex, k = 1.25) {
  p.box(0.9, 0.5, 0.9, hex, x, y + 0.25, z);
  const s = p.figure(k, x, y + 0.5, z, hex);
  s.loft([[0, 0.02, 0, 0.24, 0.2], [0, 0.6, 0.02, 0.19, 0.16], [0, 1.0, 0, 0.17, 0.13], [0, 1.35, 0, 0.21, 0.13], [0, 1.5, 0, 0.07, 0.07]], 'z', 8);
  s.ball(0.12, 0, 1.64, 0.01);
  s.limb([-0.2, 1.36, 0], [-0.32, 1.02, 0.12], 0.07, 0.05); s.limb([0.2, 1.36, 0], [0.3, 1.1, 0.2], 0.07, 0.05);
}


/** Börsen, 1849: white plaster, five oak doors behind iron columns, a balcony and arched state-room windows between a second
 * order of columns, statues before the attic. Proportions from the elevations in the owner's published building history. */
function borsen(p, f, drop) {
  const D = 50.4, main = rect(-15.5, 15.5, -D, 0), [back, right, front, left] = edges(main), BASE = 0.9, LOW = 7.2, FLOOR = 8.55, TOP = 13.25, CORN = 14.95;
  const LIME = plaster('#efebe1'), FIELD = plaster('#dcd3c6'), JOINT = plaster('#a9a49a'), PLINTH = paint('#b5afa6', 'granite'), OAK = paint('#8c5936', 'wood'), SASH = paint('#24332c', 'wood'), TIN = metal('#919c94'), STREAK = metal('#78847d'), SUNK = metal('#69756f'), PANE = paint('#4a565c', 'pane');
  f.walls(main, -drop, BASE, PLINTH); f.walls(main, BASE, FLOOR, LIME); f.walls(main, FLOOR, CORN, FIELD);
  f.band(main, BASE - 0.1, BASE + 0.05, 0.1, PLINTH);
  f.band(main, LOW, 7.55, 0.14, LIME); f.band(main, 7.55, 7.75, 0.34, LIME); f.band(main, FLOOR - 0.12, FLOOR, 0.14, LIME);
  f.band(main, TOP, 13.65, 0.16, LIME); f.band(main, 13.65, 14.3, 0.1, LIME); f.band(main, 14.3, 14.5, 0.3, LIME); f.band(main, 14.6, CORN, 0.65, LIME);
  f.hip(-15.5, 15.5, -D, 0, CORN, 19.4, TIN, { over: 0, end: 14 });
  { // Old sheet with dark streaks down both long slopes, some thirty small roof windows, and a sunk part with upright lights at the north end.
    const y = (x, z) => Math.min(19.4 - (Math.abs(x) * 4.45) / 15.5, CORN + ((D + z) * 4.45) / 14, CORN - (z * 4.45) / 14), up = [0, 1, 0];
    const patch = (hex, x0, x1, z0, z1, d) => f.quad(hex, [x0, y(x0, z0) + d, z0], [x1, y(x1, z0) + d, z0], [x1, y(x1, z1) + d, z1], [x0, y(x0, z1) + d, z1], up);
    const some = (i, k) => hash01(`streak${i},${k}`);
    for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, z = -10.5 - some(i, 1) * 27, a = 1.9 + some(i, 2) * 6, b = Math.min(15.2, a + 2.5 + some(i, 3) * 8); patch(STREAK, s * a, s * b, z, z + 0.12 + some(i, 4) * 0.55, 0.03); }
    for (const [x, z] of [[-5, -37], [-7.6, -32.5], [-11.1, -37], [-9.4, -35], [6.1, -32], [5.9, -26.8], [6.2, -21.9], [-12.5, -20.1], [4.2, -18.6], [4, -14.6], [8.4, -13.6], [-6.4, -14], [-9.6, -11.4], [-6.6, -27], [11.4, -35], [11.8, -28.4], [12.2, -20], [-12.4, -27.5], [-12.6, -14.6], [9.2, -38.4], [9, -24.6], [-9.4, -22.8]]) { patch(SUNK, x - 0.62, x + 0.62, z - 0.5, z + 0.5, 0.08); patch(PANE, x - 0.45, x + 0.45, z - 0.35, z + 0.35, 0.12); }
    patch(SUNK, -8, 5, -49.4, -43.6, 0.03);
    for (let i = 0; i < 6; i++) { const x = -5.6 + i * 1.6; f.walls(rect(x - 0.6, x + 0.6, -48, -45.4), 15.5, 17.7, PANE); f.quad(TIN, [x - 0.68, 17.7, -48.1], [x + 0.68, 17.7, -48.1], [x + 0.68, 17.7, -45.3], [x - 0.68, 17.7, -45.3], up); } }
  for (const [t0, t1] of [[19.3, 23.5], [24.4, 27.1], [28, 32.2]]) { f.walls(rect(-1.6, 1.6, -t1, -t0), 18.7, 19.5, TIN); f.hip(-1.6, 1.6, -t1, -t0, 19.5, 20.1, paint('#93a3a8', 'glass'), { over: 0.1, end: 0, wall: TIN }); }
  /** A wall with its openings, `ts` metres along it; those in `doors` get no window on the ground floor. The ground is level round the house. */
  const face = (e, ts, doors = []) => {
    const holes = [];
    for (const t of ts) {
      const c = at(e, t);
      if (doors.includes(t)) holes.push([t, 2, 0, 7]);
      else {
        f.window(...c, ...e.n, 2.1, 1.5, 3, { arch: true, frame: LIME, fw: 0.2, out: 0.1, bar: SASH, bars: [1, 3], lit: 0.5 }); f.block(...c, ...e.n, 2.1, 1.74, 1.9, 0.24, LIME);
        strip(f, ...c, ...e.n, 1.9, 1.02, 1.72, 0.08, LIME); f.window(...c, ...e.n, 6.02, 1.2, 0.72, { frame: LIME, fw: 0.2, out: 0.08, bar: SASH, bars: [1, 0], lit: 0.3 });
        holes.push([t, 0.95, 1.9, 5.3], [t, 0.95, 0.9, 1.9], [t, 0.8, 5.8, 6.95]);
      }
      f.window(...c, ...e.n, FLOOR + 0.05, 1.5, 2.95, { frame: LIME, fw: 0.26, out: 0.12, bar: SASH, bars: [1, 3], hood: 0.42, lit: 0.6 });
      for (const s of [-1, 1]) f.block(...at(e, t + s * 0.95), ...e.n, 0.17, 11.35, 11.92, 0.26, LIME);
    }
    rustic(f, e, 1.95, LOW, 10, JOINT, holes);
  };
  const pier = (e, t) => { f.pilaster(e, t, FLOOR, TOP, 1, 0.16, LIME); f.pilaster(e, t, -drop, LOW, 1.05, 0.13, LIME, false); };
  // The street side: three bays, seven, three; low parapets over the ends only.
  const fromSquare = (t) => D - t; // the bays are measured from the square, the wall runs towards it
  face(right, [2.8, 6.5, 10.35, 14.9, 18.25, 21.6, 25.2, 28.85, 32.3, 35.6, 40.1, 43.9, 47.7].map(fromSquare), [fromSquare(25.2)]);
  for (const t of [0.55, 12.75, 37.85, D - 0.55]) pier(right, t);
  const parapet = (x, z, nx, nz, w, y1 = 15.65) => { f.block(x, z, nx, nz, w, CORN, y1, 0.3, LIME); f.back(x, z, nx, nz, w, CORN, y1, LIME); f.block(x, z, nx, nz, w + 0.1, y1 - 0.12, y1 + 0.03, 0.38, LIME); };
  for (const t of [6.65, D - 6.55]) parapet(15.24, -t, 1, 0, 13.3);
  parapet(0, -0.26, 0, 1, 31.08); parapet(0, -D + 0.26, 0, -1, 31.08);
  // Portal on the street side.
  f.window(15.5, -25.2, 1, 0, BASE, 2.1, 4.55, { glass: OAK, arch: true, bars: [1, 0], bar: SASH, frame: LIME, fw: 0.24, out: 0.14 });
  for (const s of [-1, 1]) f.block(15.5, -25.2 + s * 1.65, 1, 0, 0.6, -drop, 6.2, 0.26, LIME);
  p.steps(15.5, -25.2, 1, 0, 3.2, BASE - 0.01, 0.56);
  f.block(15.5, -25.2, 1, 0, 4, 6.2, 6.75, 0.3, LIME); f.block(15.5, -25.2, 1, 0, 4.5, 6.75, 7, 0.55, LIME);
  // Postgatan: nine bays, the gateway to the yard in the middle one with two small windows over it.
  face(back, [2.45, 5.55, 8.6, 11.7, 15.5, 19.3, 22.4, 25.45, 28.55], [15.5]);
  for (const t of [0.55, 31 - 0.55]) pier(back, t);
  f.window(0, -D, 0, -1, p.ground(0, -D - 0.5) + 0.04, 2.7, 3.8, { glass: OAK, bars: [1, 0], bar: SASH, frame: LIME, fw: 0.3, out: 0.12, planks: true });
  for (const x of [-0.85, 0.85]) f.window(x, -D, 0, -1, 5.2, 1.05, 1.15, { frame: LIME, fw: 0.12, out: 0.08, bar: SASH, bars: [1, 0], lit: 0.3 });
  f.block(0, -D, 0, -1, 4.2, 6.6, 6.85, 0.2, LIME);
  for (const e of [right, back]) f.drains(e, e === back ? 1.35 : 13.5, -drop, TOP, { out: 0.36, hex: LIME });

  // The square: one bay at each end, five in the middle behind two orders of columns.
  face(front, [15.5 - 11.77, 15.5 + 11.77]);
  for (const t of [0.55, 30.45]) pier(front, t);
  const cols = [-8.46, -5.08, -1.69, 1.69, 5.08, 8.46], bays = [-6.77, -3.385, 0, 3.385, 6.77], Z = 2.05;
  f.block(0, 0, 0, 1, 18.8, -drop, BASE, Z, PLINTH); p.steps(0, Z, 0, 1, 15.6, BASE, 0.32);
  for (const x of [-8.7, 8.7]) { p.box(1.4, BASE + drop, 1.6, PLINTH, x, (BASE - drop) / 2, Z + 0.8); p.lathe([[0.16, 0], [0.14, 0.1], [0.28, 0.22], [0.4, 0.4], [0.44, 0.44], [0.3, 0.44]], 12, SASH, x, BASE, Z + 0.85); }
  for (const x of bays) {
    f.window(x, 0, 0, 1, BASE + 0.05, 2.2, 4.45, { glass: OAK, arch: true, bars: [1, 0], bar: SASH, frame: LIME, fw: 0.24, out: 0.12, panes: true });
    f.window(x, 0, 0, 1, FLOOR + 0.03, 2.2, 4.1, { arch: true, frame: LIME, fw: 0.24, out: 0.14, bar: SASH, bars: [2, 3], lit: 1 });
  }
  for (const x of cols) {
    p.box(0.8, 0.16, 0.8, LIME, x, BASE + 0.08, 1.58); p.cyl(0.36, 0.39, 0.16, 16, LIME, x, BASE + 0.24, 1.58);
    p.cyl(0.27, 0.32, 4.75, 18, LIME, x, 3.55, 1.58); p.cyl(0.4, 0.28, 0.2, 16, LIME, x, 6.0, 1.58); p.box(0.84, 0.16, 0.84, LIME, x, 6.18, 1.58);
    f.pilaster(front, x + 15.5, BASE, 6.25, 0.6, 0.12, LIME);
    p.box(0.78, 0.16, 0.78, LIME, x, FLOOR + 0.1, 0.75); p.cyl(0.34, 0.38, 0.16, 16, LIME, x, FLOOR + 0.26, 0.75); p.cyl(0.26, 0.31, 4.1, 18, LIME, x, 10.94, 0.75);
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) p.ball(0.14, LIME, x + a * 0.29, 13.02, 0.75 + b * 0.22);
    p.box(0.74, 0.14, 0.7, LIME, x, 13.17, 0.75);
    f.block(x, 0, 0, 1, 0.78, TOP, 14.55, 1.12, LIME); f.block(x, 0, 0, 1, 1.3, 14.55, CORN, 1.55, LIME); // the entablature steps out over each column
    { // robed figure against the attic
      const g = p.figure(0.98, x, CORN, 0.8, LIME), a = Math.sign(x);
      g.loft([[0, 0, 0, 0.36, 0.28], [0, 0.5, 0.02, 0.3, 0.24], [0, 0.95, 0.02, 0.26, 0.2], [0, 1.2, 0, 0.29, 0.19], [0, 1.4, 0, 0.24, 0.15], [0, 1.5, 0, 0.08, 0.08]], 'z', 9); g.ball(0.14, 0, 1.63, 0.02);
      g.limb([a * 0.27, 1.34, 0], [a * 0.4, 1.0, 0.1], 0.09, 0.07); g.limb([a * 0.4, 1.0, 0.1], [a * 0.12, 0.92, 0.27], 0.07, 0.05); g.limb([-a * 0.27, 1.34, 0], [-a * 0.4, 0.75, 0.12], 0.09, 0.06);
      g.limb([a * 0.22, 1.35, 0.14], [-a * 0.2, 0.6, 0.24], 0.07, 0.09); // fold of the robe
    }
  }
  f.block(0, 0, 0, 1, 18, 6.26, 7.2, 1.95, LIME); f.block(0, 0, 0, 1, 18.9, 7.2, 7.75, 2.4, LIME);
  for (let i = 0; i < 20; i++) for (const q of [-0.13, 0, 0.13]) { const x = -8.55 + i * 0.9 + q; f.quad(JOINT, [x - 0.03, 6.55, 1.965], [x + 0.03, 6.55, 1.965], [x + 0.03, 7.02, 1.965], [x - 0.03, 7.02, 1.965], [0, 0, 1]); }
  // Balcony front: solid pedestals, between them cast-iron scrollwork.
  for (const x of [...cols.slice(1, 5), -8.75, 8.75]) p.box(0.95, 0.85, 0.42, LIME, x, 8.17, 1.95);
  for (const x of bays) {
    p.box(2.7, 0.12, 0.26, LIME, x, 8.53, 1.95); p.box(2.7, 0.08, 0.2, LIME, x, 7.8, 1.95);
    for (const c of [-0.78, 0, 0.78]) {
      const ring = (r, n, w, y = 8.15, dx = 0) => { for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n, b = ((i + 1) * Math.PI * 2) / n; p.limb([x + c + dx + Math.cos(a) * r, y + Math.sin(a) * r, 1.95], [x + c + dx + Math.cos(b) * r, y + Math.sin(b) * r, 1.95], w, w, LIME, 4); } };
      ring(0.29, 10, 0.03); ring(0.11, 6, 0.03); for (const s of [-1, 1]) p.limb([x + c + s * 0.39, 7.84, 1.95], [x + c + s * 0.39, 8.47, 1.95], 0.022, 0.022, LIME, 4);
      for (let i = 0; i < 4; i++) { const a = ((i + 0.5) * Math.PI) / 2; p.limb([x + c + Math.cos(a) * 0.11, 8.15 + Math.sin(a) * 0.11, 1.95], [x + c + Math.cos(a) * 0.42, 8.15 + Math.sin(a) * 0.36, 1.95], 0.035, 0.02, LIME, 4); }
    }
  }
  for (const x of [-9.05, 9.05]) f.balustrade([x, 0.2], [x, 1.75], 7.75, LIME, 0.84, 0.3);
  // Attic behind the statues, a panel in every bay; flagpole.
  f.block(0, -0.4, 0, 1, 17.9, CORN, 16.5, 0.7, LIME); f.back(0, -0.4, 0, 1, 17.9, CORN, 16.5, LIME); f.block(0, -0.4, 0, 1, 18.2, 16.38, 16.6, 0.85, LIME); f.back(0, -0.4, 0, 1, 18.2, 16.38, 16.6, LIME);
  for (const x of bays) strip(f, x, 0.3, 0, 1, 2.3, 15.3, 16.2, 0.05, FIELD);
  p.cyl(0.05, 0.09, 8, 8, C.white, 0, 20.4, -3); p.ball(0.13, C.gold, 0, 24.45, -3);
}

/** Joints of a rusticated wall, left out round the openings: holes = [[t, half width, y0, y1], ...]. Drawn strips: blocks only
 * 4 cm proud let light through at their edges on the shaded side. */
export function rustic(f, e, y0, y1, n, hex, holes) {
  const h = (y1 - y0) / n, P = (t, y) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * 0.015, y, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * 0.015], N = [e.n[0], 0, e.n[1]];
  for (let i = 0; i <= n; i++) {
    const y = Math.min(y0 + i * h, y1 - 0.03), cut = holes.filter((o) => o[2] < y && o[3] > y).sort((a, b) => a[0] - b[0]);
    let t = 0;
    for (const o of [...cut, [e.len + 1, 1]]) { const t1 = Math.min(e.len, o[0] - o[1]); if (t1 - t > 0.05) f.quad(hex, P(t, y - 0.025), P(t1, y - 0.025), P(t1, y + 0.025), P(t, y + 0.025), N); t = o[0] + o[1]; }
  }
}
/** Flat strip `d` metres proud of a wall point with wide bevels, for shallow frames. */
export function strip(f, x, z, nx, nz, w, y0, y1, d, hex) {
  const P = (u, y, q) => [x + nz * u + nx * q, y, z - nx * u + nz * q], h = w / 2, b = d * 1.6, N = [nx, 0, nz];
  const A = [P(-h, y0, 0), P(h, y0, 0), P(h, y1, 0), P(-h, y1, 0)], B = [P(-h + b, y0 + b, d), P(h - b, y0 + b, d), P(h - b, y1 - b, d), P(-h + b, y1 - b, d)];
  f.quad(hex, ...B, N);
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; f.quad(hex, A[i], A[k], B[k], B[i], N); }
}

/** Rådhuset: the old town hall with its stone portico, and Gunnar Asplund's 1930s extension with its raised frame.
 * Heights are read off a photo of the front, scaled by the 33 m the map gives it. The courtyards' walls and the back are guesses. */
function radhuset(p, f, drop) {
  const BASE = 2.4, FIRST = 6.6, ARCH = 13.8, EAVE = 15.9;
  const LIGHT = plaster('#cccdc7'), JOINT = plaster('#8f908b'), PANEL = plaster('#e5cf9b'), SAND = stone('#c0b8a6'), DARK = paint('#6d6a66', 'granite'), SASH = paint('#2f4238', 'wood'), IRON = paint('#22262a', 'copper');
  const old = rect(-16.5, 16.5, -43.2, 0), yard = rect(-7, 8.9, -30.1, -12.6), [back, , front, left] = edges(old);
  f.walls(old, -drop, BASE, DARK); f.walls(old, BASE, FIRST, LIGHT); f.walls(old, FIRST, EAVE, PANEL); f.walls(yard, -drop, EAVE, PANEL, true);
  f.band(old, BASE - 0.12, BASE + 0.08, 0.13, STONE);
  f.band(old, 6.2, 6.45, 0.2, LIGHT); f.band(old, 6.45, 7, 0.09, LIGHT); f.band(old, 7, 7.12, 0.16, LIGHT);
  f.band(old, ARCH, 14.25, 0.2, LIGHT); f.band(old, 14.25, 15.1, 0.14, LIGHT); f.band(old, 15.1, 15.35, 0.32, LIGHT); f.band(old, 15.5, EAVE, 0.85, LIGHT);
  // Round the yard a different roof on every slope: grey sheet, copper by the church, pale sheet by the canal, tiles inside.
  const SHEET = metal('#7c8085'), PALE_SHEET = metal('#c3c1bb'), BROWNRED = paint('#7f5044', 'tile'), ORANGE = paint('#b8703f', 'tile');
  f.courtRoof(old, yard, EAVE, 18.3, (i, inward) => (inward ? [SHEET, SHEET, ORANGE, BROWNRED] : [VERDIGRIS, SHEET, BLACK_TIN, PALE_SHEET])[i], 0.85);
  for (const z of [-17.5, -26.5]) { f.walls(rect(-10.9, -7.5, z - 0.9, z + 0.9), 16.2, 17.7, VERDIGRIS); f.hip(-10.9, -7.5, z - 0.9, z + 0.9, 17.7, 18.3, VERDIGRIS, { over: 0.1, end: 0, wall: VERDIGRIS }); f.window(-7.5, z, 1, 0, 16.5, 0.9, 1, { frame: LIGHT, fw: 0.08, out: 0.03, bar: SASH, bars: [1, 1] }); }
  const sash = { bar: SASH, bars: [1, 2], lit: 0.35 }, upper = { ...sash, frame: LIGHT, fw: 0.2 };
  /** One side: `n` bays, of which `mid` in the middle carry the small pediments; `low(i)` = no ground-floor window here. */
  const side = (e, n, mid, piers, low, extra = []) => {
    const s = e.len / n, X = (t) => at(e, t), ground = outside(p, e), holes = [...extra];
    const middle = (i) => Math.abs(i - (n - 1) / 2) < mid / 2;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * s, high = Math.max(ground(t - s / 2), ground(t + s / 2)), y = Math.max(2.95, high + 0.55);
      if (high > BASE - 0.5) f.block(...X(t), ...e.n, s + 0.02, -drop, high + 0.4, 0.16, DARK); // the street behind climbs past the stone foot
      if (low(i)) continue;
      f.window(...X(t), ...e.n, y, 1.25, 5.05 - y, { ...sash, frame: SASH, fw: 0.08, out: 0.02 }); holes.push([t, 0.7, y, 5.1]);
      f.block(...X(t), ...e.n, 0.42, 5.1, 5.75, 0.13, LIGHT);
      if (high < 0.8) f.window(...X(t), ...e.n, 0.95, 0.75, 0.8, { frame: STONE, fw: 0.08, out: 0.03, bars: [1, 1], bar: IRON, lit: 0.1 });
    }
    rustic(f, e, BASE + 0.08, 6.2, 8, JOINT, holes);
    f.row(e, n, 7.35, 1.25, 2.2, { ...upper, sill: 0.2, hood: 0.34, at: (i) => (middle(i) ? { pediment: 0.5 } : {}) });
    f.row(e, n, 11.3, 1.25, 1.95, { ...upper, sill: 0.16 });
    for (const i of piers) f.pilaster(e, Math.min(Math.max(i * s, 0.5), e.len - 0.5), 7.12, ARCH, 0.8, 0.17, LIGHT);
    for (let k = Math.round(e.len / 0.92), i = 0; i < k; i++) for (const q of [-0.11, 0.11]) f.quad(JOINT, ...[[-0.05, 14.4], [0.05, 14.4], [0.05, 14.98], [-0.05, 14.98]].map(([u, y]) => { const [x, z] = X(((i + 0.5) * e.len) / k + q + u); return [x + e.n[0] * 0.155, y, z + e.n[1] * 0.155]; }), [e.n[0], 0, e.n[1]]);
  };
  const step = 33 / 9, mid = [3, 4, 5, 6].map((i) => (i - 4.5) * step), gate = [-1, 0, 1].map((i) => i * step);
  side(front, 9, 3, [0, 1, 2, 3, 6, 7, 8, 9], (i) => i > 2 && i < 6, gate.map((x) => [x + 16.5, 1.15, 0, 5.1]));
  side(left, 11, 3, [0, 4, 7, 11], (i) => i === 5, [[21.6, 1.9, 0, 5.6]]);
  side(back, 9, 0, [0, 9], () => false);
  for (const { a, b, n, len } of edges(yard)) for (const y of [3, 7.35, 11.3]) f.row({ a, b, n: [-n[0], -n[1]], len }, 5, y, 1.2, 2, upper);
  for (const e of [front, left]) f.drains(e, 0.5, -drop, ARCH, { out: 0.3, hex: LIGHT });

  // Middle of the front: half columns under a pediment with a carved relief round the clock.
  for (const x of mid) { p.cyl(0.4, 0.46, 5.8, 14, SAND, x, 10.4, 0.2); p.box(1.15, 0.38, 0.75, SAND, x, 7.3, 0.25); p.cyl(0.6, 0.42, 0.35, 14, SAND, x, 13.42, 0.2); p.box(1.2, 0.2, 0.75, SAND, x, 13.7, 0.25); }
  f.pediment(0, 0.25, 0, 1, 12.1, EAVE, 2.2, 7, PANEL, LIGHT, VERDIGRIS, 0.7);
  p.disc(0.72, C.gold, 0, EAVE + 1.02, 0.32, 0, 1, 0.06); f.clock(0, 0.36, 0, 1, EAVE + 1.02, 0.52);
  for (const s of [-1, 1]) { // reclining figures and foliage, only as raised shapes
    p.limb([s * 1.0, EAVE + 0.95, 0.34], [s * 1.9, EAVE + 0.4, 0.4], 0.24, 0.2, WHITE, 7); p.limb([s * 1.9, EAVE + 0.4, 0.4], [s * 3.1, EAVE + 0.3, 0.34], 0.19, 0.1, WHITE, 7);
    p.ball(0.17, WHITE, s * 1.02, EAVE + 1.28, 0.4); p.limb([s * 1.2, EAVE + 0.8, 0.42], [s * 1.95, EAVE + 0.95, 0.4], 0.09, 0.07, WHITE, 6);
    for (let i = 0; i < 4; i++) p.ball(0.2 - i * 0.03, WHITE, s * (3.3 + i * 0.38), EAVE + 0.24 - i * 0.02, 0.3);
  }
  p.cyl(0.05, 0.09, 6.8, 8, C.white, 0, EAVE + 5.4, -0.6); p.ball(0.13, C.gold, 0, EAVE + 8.85, -0.6);
  // The portico: four pairs of Tuscan columns on pedestals, three gates behind, a balcony on top and steps in full width.
  const W = 12.6, Z = 2.7, FLOOR = 0.9;
  f.block(0, 0, 0, 1, W, -drop, FLOOR, Z, C.granite); p.steps(0, Z, 0, 1, W, FLOOR, 0.34);
  for (const x of gate) {
    f.window(x, 0, 0, 1, FLOOR, 1.95, 3.95, { arch: true, fw: 0.2, out: 0.1, frame: SAND, bar: IRON, bars: [7, 4], lit: 0.8, depth: 0.45 });
    f.block(x, 0, 0, 1, 0.4, 4.75, 5.4, 0.2, SAND);
  }
  for (const x of [-5.75, -1.95, 1.95, 5.75]) {
    const z = Z - 0.55, c = x;
    p.box(1.75, 0.8, 0.95, SAND, c, FLOOR + 0.4, z); p.box(1.85, 0.12, 1.05, SAND, c, FLOOR + 0.78, z);
    for (const s of [-0.44, 0.44]) { p.cyl(0.25, 0.31, 3.3, 14, SAND, c + s, 3.5, z); p.cyl(0.38, 0.38, 0.16, 14, SAND, c + s, 1.84, z); p.cyl(0.36, 0.27, 0.16, 14, SAND, c + s, 5.2, z); p.box(0.76, 0.16, 0.76, SAND, c + s, 5.36, z); }
    f.pilaster(front, c + 16.5, FLOOR, 5.44, 1.5, 0.22, SAND, false);
  }
  f.block(0, 0, 0, 1, W + 0.1, 5.44, 5.95, Z - 0.05, SAND); f.block(0, 0, 0, 1, W + 0.6, 5.95, 6.25, Z + 0.25, SAND);
  for (const x of [-5.75, -1.95, 1.95, 5.75]) p.box(1.5, 0.95, 0.42, SAND, x, 6.72, Z - 0.25);
  for (const x of [-3.85, 0, 3.85]) f.balustrade([x - 1.15, Z - 0.25], [x + 1.15, Z - 0.25], 6.25, SAND, 0.92, 0.32);
  for (const x of [-6.35, 6.35]) f.balustrade([x, 0.15], [x, Z - 0.3], 6.25, SAND, 0.92, 0.32);

  // Portal towards the canal: a green double door between two columns, an inscription slab above it.
  const sill = p.ground(-17, -21.6) + 0.06;
  f.window(-16.5, -21.6, -1, 0, sill, 2.1, 4.2 - sill, { glass: SASH, arch: true, bars: [1, 0], frame: SAND, fw: 0.25, out: 0.12 });
  for (const s of [-1, 1]) { p.cyl(0.21, 0.25, 3.7, 12, SAND, -17.0, 2.75, -21.6 + s * 1.65); p.box(0.7, 0.9 + drop, 0.7, SAND, -16.9, (0.9 - drop) / 2, -21.6 + s * 1.65); }
  f.block(-16.5, -21.6, -1, 0, 4.2, 4.6, 5.1, 0.85, SAND); f.block(-16.5, -21.6, -1, 0, 4.5, 5.1, 5.3, 1, SAND);
  f.block(-16.5, -21.6, -1, 0, 2.6, 5.42, 6.1, 0.14, paint('#7c5148', 'step'));
  p.steps(-16.5, -21.6, -1, 0, 2.4, sill - 0.01, 0.34);
  for (const [x, z] of [[-11, -8], [11.5, -8], [-11, -34], [11.5, -35], [0, -7]]) f.chimney(x, z, 16.6, 20, 1, 1.8, DUTCH);

  // The extension: smooth pale walls, a frame that stands out a hand's breadth, brown windows pushed towards the old house.
  const ext = [[16.5, -42.5], [39.6, -44.4], [40, -2.1], [16.5, -1.2]], court = rect(23.9, 31, -36.8, -7.8);
  const PALE_PINK = plaster('#f0e4d4'), FRAME = plaster('#ecdfce'), BROWN = paint('#6a4a33', 'wood'), TOP = 15.4;
  f.walls(ext, -drop, TOP, PALE_PINK); f.walls(court, -drop, TOP, PALE_PINK, true);
  f.band(ext, TOP - 0.18, TOP, 0.34, FRAME); f.courtRoof(ext, court, TOP, 16.7, SHEET, 0.34);
  { const [x0, x1, z0, z1] = [23.9, 27.2, -36.8, -9.5], y = 11.2, up = [0, 1, 0]; // a white roof over the southern half of the yard
    f.quad(PALE_PINK, [x1, -drop, z0], [x1, -drop, z1], [x1, y, z1], [x1, y, z0], [1, 0, 0]); f.quad(PALE_PINK, [x0, -drop, z1], [x1, -drop, z1], [x1, y, z1], [x0, y, z1], [0, 0, 1]); f.quad(metal('#d9d9d3'), [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], up);
    // Five saw-tooth lights along the west edge: glass to the north, sheet to the south.
    for (let i = 0; i < 5; i++) { const x = 20.2 + i * 3.6, a = -42.6, b = -39.6, low = TOP + 0.15, top = 17.5; f.quad(SHEET, [x - 1.5, low, a], [x - 1.5, low, b], [x + 1.1, top, b], [x + 1.1, top, a], up); f.quad(paint('#7f959c', 'pane'), [x + 1.1, low, a], [x + 1.1, low, b], [x + 1.1, top, b], [x + 1.1, top, a], [1, 0, 0]); for (const [z, n] of [[a, -1], [b, 1]]) f.tri(SHEET, [x - 1.5, low, z], [x + 1.1, low, z], [x + 1.1, top, z], [0, 0, n]); } }
  const e = edges(ext), sq = e[2], timber = { frame: BROWN, fw: 0.09, out: 0.04, lit: 0.4, depth: 0.12 };
  for (const [wall, n] of [[sq, 6], [e[1], 11], [e[0], 6]]) {
    const s = wall.len / n, flip = wall === sq ? 1 : -1, N = wall.n; // towards the old house
    const P = (t) => at(wall, t);
    // The street climbs behind the house: base and lowest windows follow it.
    const ground = outside(p, wall), foot = (t) => Math.max(1.95, ground(t) + 0.45);
    for (let i = 0; i < n; i++) f.block(...P((i + 0.5) * s), ...N, s, -drop, Math.max(foot(i * s), foot((i + 1) * s)), 0.1, DARK);
    for (let i = 0; i <= n; i++) strip(f, ...P(Math.min(Math.max(i * s, 0.25), wall.len - 0.25)), ...N, 0.5, 1.95, TOP - 0.18, 0.07, FRAME);
    for (const y of [5.6, 9.9, 13.75]) strip(f, ...P(wall.len / 2), ...N, wall.len, y, y + 0.46, 0.06, FRAME);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * s + flip * (s * 0.5 - 0.2 - 1.05), u = t - flip * 1.35, bay = wall === sq ? (flip > 0 ? n - 1 - i : i) : 9;
      const low = Math.max(2.55, foot(t) + 0.45);
      if (low < 3.95) f.window(...P(t), ...N, low, 1.7, 4.9 - low, { ...timber, bars: [1, 0] });
      f.window(...P(t), ...N, 6.45, 1.7, 2.5, { ...timber, bars: [1, 0] });
      if (bay < 4) f.window(...P(u), ...N, 6.45, 0.62, 2.5, { ...timber, bars: [0, 0], depth: 0.12 });
      f.window(...P(t), ...N, 10.75, 1.7, 2.3, { ...timber, bars: [1, 0] });
      f.window(...P(t), ...N, 14.4, 1.7, 0.5, { ...timber, bars: [1, 0] });
      if (bay < 4) { // the four stone reliefs: a low panel with two standing shapes
        const [x, z] = P(t - flip * 0.35), T = [N[1], -N[0]], onPanel = (q, y) => [x + T[0] * q + N[0] * 0.05, y, z + T[1] * q + N[1] * 0.05];
        strip(f, x, z, ...N, 1.5, 9.02, 9.88, 0.05, STONE);
        for (const q of [-0.32, 0.3]) { p.limb(onPanel(q, 9.1), onPanel(q * 0.8, 9.55), 0.13, 0.1, STONE, 6); p.ball(0.085, STONE, ...onPanel(q * 0.75, 9.7)); p.limb(onPanel(q * 0.8, 9.5), onPanel(q * 2, 9.4), 0.05, 0.04, STONE, 5); }
      }
    }
  }
}

/** Tyska kyrkan (Christinae): a yellow plastered hall between pale buttresses under a two-stage roof, a brick west tower with
 * a dark clock stage, grey hood and small green lantern, and the domed burial chapel at the east end. After a photo from the
 * canal; heights are scaled from the tower's width on the map, so the top (about 43 m) is an estimate. */
function tyska(p, f, drop) {
  const EAVE = 8.2, m = 1.25, nave = rect(-17.9, 20.4, -8.6, 11.1), [north, , south, west] = edges(nave);
  const OCHRE = plaster('#e3c181'), LIME = stone('#c9c1b0'), BRICK = brick('#bdae92'), LEAD = metal('#6f7075'), GREEN = metal('#8fb5a2'), TAR = metal('#3d3432'), IRON = paint('#2a2725', 'copper');
  const glass = { point: true, frame: IRON, bar: IRON, fw: 0.07, out: 0.02, bars: [3, 6], lit: 1, depth: 0.35 };
  const choir = [[20.4, -7.2], [25.2, -7.2], [27.4, -4.4], [27.4, 7], [26.3, 9.1], [20.4, 9.9]];
  for (const r of [nave, choir]) { f.band(r, -drop, 0.8, 0.14, GREY); f.walls(r, 0.8, EAVE, OCHRE); f.band(r, EAVE - 0.55, EAVE - 0.3, 0.12, LIME); f.band(r, EAVE - 0.3, EAVE, 0.32, LIME); }
  // Buttresses with copper caps and iron wall ties between the windows; the south porch fills the fourth bay.
  const piers = [-17.2, -9, -3.2, 2.5, 8.2, 13.9, 19.6];
  const tie = (x, y, z, n) => { f.block(x, z, 0, n, 0.07, y - 0.32, y + 0.32, 0.04, IRON); f.block(x, z, 0, n, 0.4, y - 0.035, y + 0.035, 0.04, IRON); };
  for (const [z, n] of [[11.1, 1], [-8.6, -1]]) {
    piers.forEach((x, i) => {
      if (n < 0 && i === 6) return; // the vestry stands here
      f.block(x, z, 0, n, 1.05, -drop, 6.9, 0.75, LIME); f.block(x, z, 0, n, 1.15, -drop, 0.8, 0.9, GREY);
      const P = (u, y, d) => [x + u, y, z + n * d];
      f.quad(GREEN, P(-0.6, 6.85, 0.85), P(0.6, 6.85, 0.85), P(0.6, 7.4, 0), P(-0.6, 7.4, 0), [0, 1, n * 0.5]);
      for (const s of [-1, 1]) f.tri(GREEN, P(s * 0.6, 6.85, 0.85), P(s * 0.6, 7.4, 0), P(s * 0.6, 6.85, 0), [s, 0, 0]);
      f.quad(GREEN, P(-0.6, 6.85, 0.85), P(0.6, 6.85, 0.85), P(0.6, 6.85, 0), P(-0.6, 6.85, 0), [0, -1, 0]);
      for (const y of [2.7, 5.6]) tie(x, y, z + n * 0.75, n);
    });
    for (let i = 0; i < 6; i++) {
      if ((n > 0 && i === 3) || (n < 0 && i === 5)) continue;
      const x = (piers[i] + piers[i + 1]) / 2;
      f.window(x, z, 0, n, 2.4, 1.75, 4.1, glass); f.block(x, z, 0, n, 2.3, 2.12, 2.32, 0.2, LIME);
    }
  }
  for (const e of edges(choir)) if (e.len > 4.5 && e.n[0] < 0.9 && e.n[0] > -0.5 && e.n[1] > 0) f.row(e, 1, 2.4, 1.6, 4.1, { ...glass, sill: 0 });
  for (const s of [-1, 1]) f.row({ ...west, a: [-17.9, m + s * 7.2 - 1], b: [-17.9, m + s * 7.2 + 1], len: 2 }, 1, 2.6, 1.4, 3.9, glass);
  f.drains(south, 8.05, -drop, EAVE - 0.55, { out: 0.02 }); f.drains(north, 8.05, -drop, EAVE - 0.55, { out: 0.02 });
  const vestry = rect(19.7, 24.4, -12.4, -7); // small annexe on the north side
  f.walls(vestry, -drop, 4.4, OCHRE); f.hip(19.7, 24.4, -12.4, -7, 4.4, 6.6, BLACK_TIN, { over: 0.3 });
  // Porch: crenel-like cornice, a pointed arch, a cross on top.
  const X = 5.35, porch = rect(X - 2.2, X + 2.2, 11.1, 13.1);
  f.walls(porch, -drop, 5.1, OCHRE); f.band(porch, -drop, 0.6, 0.08, GREY); f.band(porch, 4.75, 5.1, 0.12, LIME); f.band(porch, 5.1, 5.45, 0.28, LIME); f.quad(LIME, ...porch.map(([x, z]) => [x, 5.45, z]), [0, 1, 0]);
  for (let i = 0; i < 9; i++) f.block(X - 2 + i * 0.5, 13.1, 0, 1, 0.2, 4.55, 4.76, 0.13, LIME);
  f.block(X, 13.1, 0, 1, 2.2, 5.45, 5.85, 0.1, LIME); f.back(X, 12.9, 0, 1, 2.2, 5.45, 5.85, LIME); f.quad(LIME, [X - 1.1, 5.85, 13.2], [X + 1.1, 5.85, 13.2], [X + 1.1, 5.85, 12.9], [X - 1.1, 5.85, 12.9], [0, 1, 0]);
  p.box(0.11, 0.95, 0.11, IRON, X, 6.3, 13); p.box(0.6, 0.11, 0.11, IRON, X, 6.42, 13);
  f.window(X, 13.1, 0, 1, 0.45, 1.8, 3.5, { glass: DOOR, point: true, bars: [1, 0], frame: LIME, fw: 0.28 });
  p.steps(X, 13.15, 0, 1, 2.6, 0.45, 0.34);

  // Two-stage roof: a low slope from the eaves, a dark upright strip, a steeper top. Green copper by the tower and above.
  const z0 = m - 5.2, z1 = m + 5.2, y1 = 12.3, y2 = 13, top = 17.3, o = 0.45, up = [0, 1, 0], E = 18.6;
  const eave = [[-17.9, -8.6 - o], [20.4, -8.6 - o], [25.5, -7.2 - o], [27.4 + o, -4.6], [27.4 + o, 7.2], [26.6, 9.1 + o], [20.6, 11.1 + o], [-17.9, 11.1 + o]];
  const ridge = [[-17.9, z0], [E, z0], [E, z0], [E, z0], [E, z1], [E, z1], [E, z1], [-17.9, z1]], at = (q, y) => [q[0], y, q[1]];
  for (let i = 0; i < 7; i++) {
    const [a, b, c, d] = [eave[i], eave[i + 1], ridge[i + 1], ridge[i]], mix = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    if (i === 0 || i === 6) { // the bay beside the tower in green, the rest grey
      const [w0, w1, r0, r1] = i ? [b, a, c, d] : [a, b, d, c], e = mix(w0, w1, 8.4 / 38.4), r = mix(r0, r1, 8.4 / 36.5);
      f.quad(GREEN, at(w0, EAVE), at(e, EAVE), at(r, y1), at(r0, y1), up); f.quad(LEAD, at(e, EAVE), at(w1, EAVE), at(r1, y1), at(r, y1), up);
    } else f.quad(LEAD, at(a, EAVE), at(b, EAVE), at(c, y1), at(d, y1), up);
    f.quad(LIME, at(a, EAVE), at(b, EAVE), at(mix(b, [5, m], 0.09), EAVE), at(mix(a, [5, m], 0.09), EAVE), [0, -1, 0]);
  }
  for (const [z, q] of [[11.1 + o, z1], [-8.6 - o, z0]]) { f.tri(OCHRE, [-17.9, EAVE, z], [-17.9, EAVE, q], [-17.9, y1, q], [-1, 0, 0]); }
  f.quad(OCHRE, [-17.9, EAVE, z0], [-17.9, EAVE, z1], [-17.9, y1, z1], [-17.9, y1, z0], [-1, 0, 0]);
  f.walls(rect(-17.9, E, z0, z1), y1, y2, TAR);
  f.hip(-13, E, z0, z1, y2, top, GREEN, { over: 0.3, end: 4.6 });
  p.lathe([[0.32, 0], [0.12, 0.3], [0.12, 0.7], [0.42, 1.05], [0.3, 1.5], [0.06, 1.75], [0.03, 2.5]], 10, GREEN, E - 4.6, top - 0.1, m);

  // Burial chapel: pale corner pilasters, a copper dome with round dormers, an open lantern.
  const chapel = [[27.4, -4.3], [31.3, -4.2], [34, -1.1], [33.9, 3.9], [31.7, 6.9], [27.4, 7]], cc = [29.7, 1.35], H = 7.2;
  f.band(chapel, -drop, 0.8, 0.12, GREY); f.walls(chapel, 0.8, H, OCHRE); f.band(chapel, H - 0.7, H - 0.35, 0.14, LIME); f.band(chapel, H - 0.35, H, 0.38, LIME);
  for (const e of edges(chapel)) if (e.len < 8) {
    for (const t of [0.35, e.len - 0.35]) f.pilaster(e, t, 0.8, H - 0.7, 0.6, 0.12, LIME);
    f.row(e, 1, 2.5, 1.05, 2.9, { frame: LIME, bar: IRON, bars: [1, 4], lit: 0.8 });
  }
  const lid8 = p.grow(chapel, 0.38); f.quad(LEAD, ...lid8.slice(0, 4).map((q) => at(q, H)), up); f.quad(LEAD, ...[lid8[0], lid8[3], lid8[4], lid8[5]].map((q) => at(q, H)), up);
  p.lathe([[4.7, 0], [4.65, 0.5], [4.4, 1.5], [3.9, 2.5], [3.1, 3.4], [2.1, 4.05], [1.45, 4.3], [1.45, 4.5], [0, 4.5]], 24, GREEN, cc[0], H, cc[1]);
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, q = (r, y) => [cc[0] + Math.cos(a) * r, H + y, cc[1] + Math.sin(a) * r]; p.limb(q(4.64, 0.5), q(3.9, 2.5), 0.035, 0.035, GREEN, 4); p.limb(q(3.9, 2.5), q(2.1, 4.05), 0.035, 0.035, GREEN, 4); }
  for (const a of [0, 1.05, -1.05]) { const n = [Math.cos(a), Math.sin(a)]; p.disc(0.62, GREEN, cc[0] + n[0] * 4.55, H + 1.35, cc[1] + n[1] * 4.55, ...n, 0.12); p.disc(0.42, C.dark, cc[0] + n[0] * 4.55, H + 1.35, cc[1] + n[1] * 4.55, ...n, 0.16); }
  const lantern = (x, z, y, r, h, n, hex, dome) => {
    p.cyl(r + 0.18, r + 0.25, 0.25, n, hex, x, y + 0.12, z); p.cyl(r * 0.62, r * 0.62, h, n, C.dark, x, y + h / 2, z);
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) * Math.PI * 2) / n; p.box(0.24, h, 0.24, hex, x + Math.cos(a) * r, y + h / 2, z + Math.sin(a) * r); }
    p.cyl(r + 0.12, r + 0.12, 0.4, n, hex, x, y + h - 0.1, z); p.cyl(r + 0.4, r + 0.3, 0.2, n, hex, x, y + h + 0.2, z);
    p.lathe(dome, 16, hex, x, y + h + 0.3, z);
  };
  lantern(...cc, H + 4.5, 1.2, 2.2, 8, GREEN, [[1.55, 0], [1.5, 0.5], [1.2, 1.1], [0.7, 1.55], [0.2, 1.8], [0.12, 2.3], [0.4, 2.65], [0.36, 3], [0.05, 3.3], [0.04, 4.6]]);
  p.box(0.6, 0.08, 0.08, GREEN, cc[0], H + 11.1, cc[1]);

  // Tower: grey-yellow brick with broad corner strips, two louvred openings on each side.
  const T = 4.1, cx = -14.2, k = (h) => rect(cx - h, cx + h, m - h, m + h), tw = k(T), B = 25;
  f.walls(tw, -drop, B, BRICK); f.band(tw, -drop, 0.9, 0.15, GREY);
  for (const e of edges(tw)) {
    const at2 = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
    for (const t of [0.85, e.len - 0.85]) f.pilaster(e, t, 0.9, B, 1.7, 0.14, BRICK, false);
    for (const t of [3, e.len - 3]) { f.window(...at2(t), ...e.n, 19.2, 0.95, 2.1, { arch: 0.25, glass: paint('#2b2d2c', 'wood'), frame: BRICK, fw: 0.12, out: 0.03, bars: [0, 7] }); f.block(...at2(t), ...e.n, 1.3, 19.0, 19.12, 0.15, LIME); }
    for (const t of [2.4, 4.1, 5.8]) for (const y of [14.2, 17.6]) f.block(...at2(t), ...e.n, 0.06, y, y + 0.8, 0.04, IRON);
  }
  f.window(cx - T, m, -1, 0, 0.9, 2, 3.8, { glass: DOOR, arch: true, bars: [1, 0], frame: LIME, fw: 0.3 });
  p.steps(cx - T - 0.05, m, -1, 0, 3, 0.9, 0.34);
  f.window(cx - T, m, -1, 0, 7.4, 1.6, 3.6, glass);
  // Tarred and leaded upper part: a skirt with round vents under curved pediments, then the clock stage and its hood.
  f.band(tw, B - 0.35, B, 0.35, TAR); f.band(tw, B, B + 0.3, 0.75, TAR);
  p.walls(p.grow(tw, 0.75), B + 0.3, B + 1, LEAD, k(3.75)); f.walls(k(3.7), B + 0.9, B + 3.1, TAR); f.band(k(3.7), B + 2.8, B + 3.1, 0.35, TAR);
  f.quad(LEAD, ...k(4.05).map((q) => at(q, B + 3.1)), up);
  for (const e of edges(k(3.7))) {
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2, [nx, nz] = e.n;
    p.disc(0.62, LIME, x, B + 2, z, nx, nz, 0.08); p.disc(0.48, C.dark, x, B + 2, z, nx, nz, 0.11);
    for (const q of [-0.16, 0.16]) { f.block(x + nz * q, z - nx * q, nx, nz, 0.06, B + 1.53, B + 2.47, 0.14, LIME); f.block(x, z, nx, nz, 0.94, B + 2 + q - 0.03, B + 2 + q + 0.03, 0.14, LIME); }
    for (let i = 0; i < 8; i++) { // curved pediment over the vent
      const a = (i / 8 - 0.5) * 1.8, b = ((i + 1) / 8 - 0.5) * 1.8, P = (g, r, d) => [x + nz * Math.sin(g) * r + nx * d, B + 1.3 + Math.cos(g) * r, z - nx * Math.sin(g) * r + nz * d];
      f.quad(TAR, P(a, 2.5, 0.42), P(b, 2.5, 0.42), P(b, 2.8, 0.42), P(a, 2.8, 0.42), [nx, 0, nz]); f.quad(LEAD, P(a, 2.8, 0.42), P(b, 2.8, 0.42), P(b, 2.8, -0.9), P(a, 2.8, -0.9), up);
      f.tri(TAR, P(a, 2.5, 0.3), P(b, 2.5, 0.3), [x + nx * 0.3, B + 2.85, z + nz * 0.3], [nx, 0, nz]);
    }
  }
  for (const [x, z] of k(3.75)) p.lathe([[0.3, 0], [0.12, 0.3], [0.34, 0.75], [0.3, 1.05], [0.08, 1.25], [0.05, 1.6]], 8, GREEN, x, B + 3.1, z);
  const C0 = B + 3.1, C1 = B + 9;
  f.walls(k(2.95), C0, C1, TAR); f.band(k(2.95), C1 - 0.75, C1 - 0.35, 0.25, TAR); f.band(k(2.95), C1 - 0.35, C1, 0.7, TAR);
  for (const e of edges(k(2.95))) {
    const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2, [nx, nz] = e.n;
    for (const t of [0.35, 1.15, e.len - 1.15, e.len - 0.35]) f.pilaster(e, t, C0, C1 - 0.75, 0.5, 0.14, TAR);
    p.disc(1.22, TAR, x, B + 6.6, z, nx, nz, 0.16); p.disc(1.02, '#26282b', x, B + 6.6, z, nx, nz, 0.2); // dark dial, gilt numerals and hands
    const mark = (a, r0, r1, w) => { const P = (r, u) => [x + nz * (Math.sin(a) * r + Math.cos(a) * u) + nx * 0.23, B + 6.6 + Math.cos(a) * r - Math.sin(a) * u, z - nx * (Math.sin(a) * r + Math.cos(a) * u) + nz * 0.23]; f.quad(C.gold, P(r0, -w), P(r0, w), P(r1, w), P(r1, -w), [nx, 0, nz]); };
    for (let i = 0; i < 12; i++) mark((i * Math.PI) / 6, 0.74, 0.96, 0.045);
    mark(5.25, -0.12, 0.5, 0.05); mark(1.05, -0.15, 0.8, 0.035);
  }
  // Hood: square at the eaves, drawn in with a bell curve; small round dormers.
  let last = k(3.65), y = C1;
  for (const [h, dy] of [[3.35, 0.35], [3.1, 1.1], [2.7, 1.85], [2.1, 2.5], [1.5, 2.85]]) { const next = k(h); p.walls(last, y, C1 + dy, LEAD, next); last = next; y = C1 + dy; }
  f.quad(LEAD, ...last.map((q) => at(q, y)), up);
  for (const e of edges(k(3.05))) { const x = (e.a[0] + e.b[0]) / 2, z = (e.a[1] + e.b[1]) / 2; p.disc(0.52, GREEN, x, C1 + 1.15, z, ...e.n, 0.18); p.disc(0.34, C.dark, x, C1 + 1.15, z, ...e.n, 0.22); }
  for (const [x, z] of k(3.45)) p.lathe([[0.12, 0], [0.1, 0.25], [0.24, 0.45], [0.2, 0.7], [0.03, 0.95]], 8, GREEN, x, C1 + 0.1, z);
  lantern(cx, m, C1 + 2.85, 1.15, 2.1, 8, GREEN, [[1.5, 0], [1.35, 0.4], [0.85, 0.85], [0.5, 1.3], [0.36, 1.8], [0.08, 2.2], [0.05, 3.9]]);
  p.ball(0.18, C.gold, cx, 41.9, m); p.box(0.9, 0.4, 0.05, GREEN, cx + 0.35, 42.9, m); p.box(0.06, 1, 0.06, GREEN, cx, 42.8, m);
}

/** Carved relief on a wall facing +z (`s` = -1: -z): an outline on the wall whose middle stands `d` proud, so that its facets catch the light. */
export function relief(f, cx, cy, z, outline, d, hex, s = 1) {
  outline.forEach(([ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length], u = [ax, ay, -d * s], v = [bx, by, -d * s], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = (n[2] * s < 0 ? -1 : 1) / Math.hypot(...n);
    f.tri(hex, [cx + ax, cy + ay, z], [cx + bx, cy + by, z], [cx, cy, z + d * s], n.map((q) => q * k));
  });
}
export const oval = (rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * rx, Math.sin((i / n) * Math.PI * 2) * ry]);
/** Leaf `l` long and `w` wide, pointing at `angle`. */
export const leaf = (l, w, angle) => [[-l / 2, 0], [-l * 0.3, w * 0.42], [l * 0.05, w / 2], [l / 2, 0], [l * 0.05, -w / 2], [-l * 0.3, -w * 0.42]].map(([x, y]) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]);

/** Ostindiska huset (city museum): brown-yellow brick on a lighter arcaded ground floor, limestone frieze, one triangular and
 * two segmental pediments towards the canal, copper mansard roof round a courtyard. The front follows a photo; storey
 * heights are estimated from it. The court and the roofs follow aerial photos and the map, its walls and the other sides are guesses. The inscription on the frieze is left out. */
function ostindiska(p, f, drop) {
  const EAVE = 16.2, W = 34.1, D = -55.3, BAND = 4.75;
  const outer = rect(-W, W, D, 0), yard = [[-21.8, -37.9], [-4.8, -37.9], [-4.8, -33.2], [6.6, -33.2], [6.6, -37.9], [22.8, -37.9], [22.8, -12.2], [-21.8, -12.2]], [back, right, front, left] = edges(outer);
  const UP = brick('#8c7a67'), GROUND = brick('#c0a585'), LIME = stone('#c9bbae'), SASH = paint('#26382f', 'wood'), REDGRANITE = paint('#a08a80', 'granite'), JOINT = brick('#5c4f42');
  f.walls(outer, -drop, 0.9, REDGRANITE); f.walls(outer, 0.9, BAND, GROUND); f.walls(outer, BAND, EAVE, UP);
  f.band(outer, BAND, 5.1, 0.16, LIME); f.band(outer, EAVE - 1.3, EAVE - 0.25, 0.1, LIME); f.band(outer, EAVE - 1.42, EAVE - 1.3, 0.2, LIME); f.band(outer, EAVE - 0.25, EAVE, 0.55, LIME);
  f.walls(yard, -drop, EAVE, UP, true);
  // Mansard: a steep lower slope all round, a shallow hipped top on each wing.
  const SKIRT = 3.4, IN = 2.6, over = 0.6, zf = -12.2, zb = -37.9, SHEET = metal('#a7b3b5'), PANE = paint('#7f959c', 'pane');
  const wing = (x0, x1, z0, z1, hex = VERDIGRIS) => { // steep skirt and flat-pitched top over one wing
    p.walls(rect(x0 - over, x1 + over, z0 - over, z1 + over), EAVE, EAVE + SKIRT, hex, rect(x0 + IN, x1 - IN, z0 + IN, z1 - IN));
    f.hip(x0 + IN, x1 - IN, z0 + IN, z1 - IN, EAVE + SKIRT, EAVE + SKIRT + 1.6, hex, { over: 0 });
  };
  wing(-W, W, zf, 0); wing(-W, -21.8, D, 0); wing(22.8, W, D, 0); wing(-22.4, 23.4, D, zb, SHEET);
  { // In the yard the north wing steps forward under a small pyramid with glass on its south side; behind that a field of roof glass.
    const [x0, x1, z0, z1] = [-5.2, 7, -40, -32.8], c = [0.9, EAVE + 3.2, -35.6], P = (x, z) => [x, EAVE, z], up = [0, 1, 0], m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (const z of [z0, z1]) f.tri(SHEET, P(x0, z), P(x1, z), c, up); f.tri(SHEET, P(x0, z0), P(x0, z1), c, up); f.tri(SHEET, P(x1, z0), P(x1, z1), c, up); f.quad(LIME, P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1), [0, -1, 0]);
    const lift = (v) => [v[0], v[1] + 0.05, v[2] + 0.03]; f.tri(PANE, lift(m(P(x0, z1), c, 0.16)), lift(m(P(x1, z1), c, 0.16)), lift(m(P(0.9, z1), c, 0.95)), up);
    const roof = (z) => EAVE + SKIRT + 1.6 * (1 - Math.abs(z + 46.6) / 6.1), field = (hex, a, b, d) => f.quad(hex, [a, roof(-45.6) + d, -45.6], [b, roof(-45.6) + d, -45.6], [b, roof(-41) + d, -41], [a, roof(-41) + d, -41], up);
    field(SASH, -1.72, 3.52, 0.1); field(PANE, -1.6, 3.4, 0.14);
    for (const x of [-0.35, 0.9, 2.15]) field(SASH, x - 0.04, x + 0.04, 0.17); }
  for (const x of [-2.1, 0, 2.1]) { const y = EAVE + SKIRT + 1.3, m = zf / 2; f.walls(rect(x - 0.95, x + 0.95, m - 1.1, m + 1.1), y - 0.4, y + 0.7, VERDIGRIS); f.hip(x - 0.95, x + 0.95, m - 1.1, m + 1.1, y + 0.7, y + 1.3, PANE, { over: 0.05 }); } // the light in three parts on the south wing's ridge
  { // On the yard's south side a low building with a flat roof, and in its north-east corner a round basin among shrubs.
    const low = rect(-4, 5.1, -21.6, -12.2), y = 6.8, g = p.ground(14.2, -30.1);
    f.walls(low, -drop, y, UP); f.band(low, y - 0.3, y + 0.15, 0.15, LIME); f.quad(paint('#7f8583', 'roofing'), [-4, y, -21.6], [5.1, y, -21.6], [5.1, y, -12.2], [-4, y, -12.2], [0, 1, 0]);
    for (const e of edges(low)) if (e.n[1] <= 0) f.row(e, 4, p.ground(...at(e, e.len / 2, 0.5)) + 0.9, 1.3, 2, { frame: SASH, fw: 0.07, out: 0.03, bar: SASH, bars: [1, 2], lit: 0.4 });
    p.lathe([[1.6, -0.4], [1.6, 0.42], [1.3, 0.42], [1.3, 0.2]], 24, REDGRANITE, 14.2, g, -30.1); p.cyl(1.32, 1.32, 0.04, 24, paint('#5d7276', 'pane'), 14.2, g + 0.24, -30.1); }
  const sash = { frame: SASH, fw: 0.07, out: 0.03, bar: SASH, bars: [1, 3], lit: 0.3, depth: 0.28 };
  const opening = (e, t, y, w, h, g, o) => { // follows rising ground; left out where the storey is buried
    const [X, Z] = at(e, t), sill = Math.max(y, g + 0.6), left = y + h - sill;
    if (left < 1.05) return;
    f.window(X, Z, ...e.n, sill, w, left, o); f.block(X, Z, ...e.n, w + 0.3, sill - 0.17, sill - 0.04, 0.14, LIME);
  };
  const side = (e, n) => {
    const s = (e.len - 1.6) / n, ground = outside(p, e);
    for (let i = 0; i < n; i++) {
      const t = 0.8 + s * (i + 0.5), g = ground(t);
      opening(e, t, 1.3, 1.45, 2.9, g, { ...sash, arch: 0.35 }); opening(e, t, 5.6, 1.3, 2.5, g, sash); opening(e, t, 9.9, 1.3, 2.2, g, sash); opening(e, t, 13.1, 1.25, 1.2, g, { ...sash, bars: [1, 1] });
      if (g > 0.35) f.block(...at(e, t), ...e.n, s + 0.02, -drop, Math.max(ground(t - s / 2), ground(t + s / 2)) + 0.45, 0.18, REDGRANITE);
    }
    f.drains(e, 0.8 + s * 3, -drop, EAVE - 1.42, { out: 0.2 });
  };
  side(right, 15); side(left, 15); side(back, 19);
  for (const { a, b, n, len } of edges(yard)) { if (len < 5) continue; const e = { a, b, len, n: [-n[0], -n[1]] }, k = Math.round(len / 3.6), ground = outside(p, e), behind = (i) => len > 40 && (i === 5 || i === 6); /* where the low building stands */ for (let i = 0; i < k; i++) { const t = (len * (i + 0.5)) / k; if (!behind(i)) opening(e, t, 1.9, 1.3, 2.3, ground(t), sash); } f.row(e, k, 5.6, 1.3, 2.5, { ...sash, skip: behind }); f.row(e, k, 9.9, 1.3, 2.2, sash); f.row(e, k, 13.1, 1.25, 1.2, { ...sash, bars: [1, 1] }); }

  // Canal front, from the left: three bays, one that steps forward, three, five in the middle, and the same mirrored.
  const quoin = (cx, zz) => { // brick pier with sunk courses
    f.block(cx, 0, 0, 1, 1.15, 5.1, EAVE - 1.42, zz + 0.16, UP); f.block(cx, 0, 0, 1, 1.2, 0.9, BAND, zz + 0.16, GROUND);
    for (const [y0, y1, n, hex] of [[5.1, EAVE - 1.42, 21, JOINT], [0.9, BAND, 8, brick('#8d7658')]]) rustic(f, { a: [cx - 0.575, zz + 0.16], b: [cx + 0.575, zz + 0.16], n: [0, 1], len: 1.15 }, y0, y1, n, hex, []);
  };
  const portal = (cx, zz, w, door) => {
    const h = door === 2 ? 3.4 : 2.95, y = door ? Math.max(0.25, ...[-w / 2, w / 2].map((u) => p.ground(cx + u, zz + 0.5) + 0.03)) : 1.05;
    f.window(cx, zz, 0, 1, y, w, h - y + 0.9, { arch: true, frame: GROUND, fw: 0.34, out: 0.1, bar: SASH, bars: [1, door ? 0 : 3], lit: 0.6, depth: 0.4, ...(door ? { glass: SASH, panes: true } : {}) });
    f.block(cx, zz, 0, 1, 0.42, h + 0.85, BAND, 0.2, LIME);
  };
  const column = (cx, zz, fancy) => { // the three upper windows of one bay
    const o = fancy ? { ...sash, frame: LIME, fw: 0.24, out: 0.12 } : sash;
    for (const [y, h, bars] of [[5.6, 2.5, [1, 3]], [9.9, 2.2, [1, 3]], [13.05, 1.2, [1, 1]]]) { f.window(cx, zz, 0, 1, y, 1.32, h, { ...o, bars }); f.block(cx, zz, 0, 1, 1.75, y - (fancy ? 0.4 : 0.2), y - (fancy ? 0.24 : 0.05), 0.2, LIME); }
    if (!fancy) return;
    // Cartouche: a domed oval shield in a frame of leaves, a fruit garland sagging to either side.
    relief(f, cx, 8.76, zz + 0.02, oval(0.42, 0.46, 14), 0.05, LIME); relief(f, cx, 8.76, zz + 0.06, oval(0.26, 0.34, 12), 0.16, LIME); relief(f, cx, 9.2, zz + 0.02, leaf(0.55, 0.3, 0), 0.14, LIME);
    for (const s of [-1, 1]) for (const [a, b, r, t] of [[0.44, 8.96, 0.24, 1.9], [0.52, 8.78, 0.26, 1.1], [0.66, 8.68, 0.3, 0], [0.8, 8.8, 0.26, -1.1], [0.86, 8.98, 0.22, -1.7], [0.88, 8.6, 0.26, 1.57]]) relief(f, cx + s * a, b, zz + 0.02, leaf(r, 0.17, s * -t), 0.09, LIME);
  };
  const bay = (x0, x1, zz) => { // a part that stands `zz` in front of the wall
    const c = (x0 + x1) / 2, w = x1 - x0;
    f.block(c, 0, 0, 1, w, -drop, 0.9, zz, REDGRANITE); f.block(c, 0, 0, 1, w, 0.9, BAND, zz, GROUND); f.block(c, 0, 0, 1, w, 5.1, EAVE - 1.4, zz, UP);
    f.block(c, 0, 0, 1, w + 0.3, BAND, 5.1, zz + 0.16, LIME); f.block(c, 0, 0, 1, w + 0.1, EAVE - 1.42, EAVE - 0.25, zz + 0.18, LIME); f.block(c, 0, 0, 1, w + 0.9, EAVE - 0.25, EAVE, zz + 0.6, LIME);
  };
  const three = (x0, x1, a = 0, b = 0) => { for (let i = 0; i < 3; i++) { const c = x0 + a + ((x1 - x0 - a - b) * (i + 0.5)) / 3; portal(c, 0, 1.55, i === 1 ? 1 : 0); column(c, 0, false); } };
  three(-W, -23.3, 1.1); three(23.3, W, 0, 1.1); three(-19.1, -8.9); three(8.9, 19.1);
  for (const s of [-1, 1]) {
    const c = s * 21.2, zz = 0.3;
    bay(c - 2.35, c + 2.35, zz); for (const q of [-1.78, 1.78]) quoin(c + q, zz);
    portal(c, zz, 1.9, 2); column(c, zz, true); quoin(s * (W - 0.58), 0);
    // Segmental pediment with a shell, its little copper vault running back into the roof.
    const R = 3.3, y0 = EAVE - 1.55, arc = (a, r, d) => [c + Math.sin(a) * r, y0 + Math.cos(a) * r, zz + d], m = 0.92;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10 - 0.5) * 2 * m, b = ((i + 1) / 10 - 0.5) * 2 * m;
      f.tri(LIME, arc(a, R - 0.3, 0.12), arc(b, R - 0.3, 0.12), [c, EAVE, zz + 0.12], [0, 0, 1]);
      f.quad(LIME, arc(a, R - 0.35, 0.6), arc(b, R - 0.35, 0.6), arc(b, R, 0.6), arc(a, R, 0.6), [0, 0, 1]); f.quad(LIME, arc(a, R - 0.35, 0.6), arc(b, R - 0.35, 0.6), arc(b, R - 0.35, 0.1), arc(a, R - 0.35, 0.1), [0, -1, 0]);
      f.quad(VERDIGRIS, arc(a, R, 0.62), arc(b, R, 0.62), arc(b, R, -3.4), arc(a, R, -3.4), [Math.sin(a), Math.cos(a), 0]);
    }
    p.ball(0.3, LIME, c, EAVE + 0.65, zz + 0.12); for (let i = -2; i <= 2; i++) p.limb([c, EAVE + 0.45, zz + 0.16], [c + i * 0.62, EAVE + 1.0 - Math.abs(i) * 0.3, zz + 0.14], 0.14, 0.08, LIME, 6);
    f.drain(front, W + c + s * 2.6, -drop, EAVE - 1.42, { out: 0.2, hex: SASH }); f.drain(front, W + c - s * 2.6, -drop, EAVE - 1.42, { out: 0.2, hex: SASH });
  }
  const M = 8.9, mz = 0.45;
  bay(-M, M, mz); for (const q of [-M + 0.58, M - 0.58]) quoin(q, mz);
  for (let i = -2; i <= 2; i++) { portal(i * 3.1, mz, i ? 1.6 : 1.8, i % 2 === 0 ? 2 : 0); column(i * 3.1, mz, true); }
  f.block(0, mz, 0, 1, 3.4, 4.35, BAND, 0.7, LIME); for (const s of [-1, 1]) f.block(s * 1.45, mz, 0, 1, 0.35, 3.6, 4.35, 0.5, LIME);
  f.pediment(0, mz + 0.05, 0, 1, M * 2 + 0.2, EAVE, 4.2, 10, LIME, LIME, VERDIGRIS, 0.65);
  p.disc(0.95, LIME, 0, EAVE + 1.75, mz + 0.12, 0, 1, 0.14); p.disc(0.68, C.dark, 0, EAVE + 1.75, mz + 0.12, 0, 1, 0.18); // round window among scrolls
  relief(f, 0, EAVE + 0.5, mz + 0.1, leaf(2.2, 0.6, 0), 0.16, LIME);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { // acanthus scrolls shrinking into the corners
    const k = 1 - i / 11, x = s * (1.35 + i * 0.62), y = EAVE + 0.38 + 1.0 * k;
    relief(f, x, y, mz + 0.1, leaf(1.05 * k + 0.2, 0.5 * k, s * -0.3), 0.15 * k + 0.03, LIME);
    relief(f, x + s * 0.15, y + 0.42 * k, mz + 0.1, leaf(0.75 * k, 0.32 * k, s * 0.7), 0.12 * k + 0.02, LIME); relief(f, x + s * 0.1, y - 0.45 * k, mz + 0.1, leaf(0.75 * k, 0.34 * k, s * -1.1), 0.12 * k + 0.02, LIME);
  }
  for (const [x, z] of [[-28, -46], [28, -46], [8.5, -46.6]]) f.chimney(x, z, 18, 22.6, 1.1, 2, UP);
}
