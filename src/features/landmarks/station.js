// Centralstationen: the 1850s station house towards Drottningtorget. The two corner towers, the middle part and the wings
// follow the map outline; storeys, arches, clock and colours are interpreted. The office block behind it is ordinary data.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, rect, threshold } from './facade.js';
import { LETTERS } from './station-entrances.js';

const WALL = paint('#dfcfa9', 'ochre'), BASE = paint('#9d9484', 'step'), ROOF = paint('#565b5d', 'copper'), WASHED = paint('#575c60', 36), DOOR = paint('#4d3828', 'wood');
const NEON = paint('#eef3f6', 138), BOARD = paint('#2b4f8f', 170), LINE = paint('#f4efe2', 42); // the name in white on a glowing blue board; a line of light under the eaves

export default [
  { name: 'Centralstationen', at: [390, -160], origin: [387, -142], heading: 18.2, door: [1.7, 2], hall: true, build: station },
];

function station(p, f, drop) {
  const arch = { arch: true, frame: C.trim, fw: 0.2, bars: [1, 2], lit: 0.75 };
  /** Doors in bays `is` of a row of `n`, under the same heads as the windows beside them. */
  const doors = (e, n, is, y, w, h, o) => { const m = o.margin ?? 0; for (const i of is) { const [x, z] = at(e, m + ((e.len - 2 * m) * (i + 0.5)) / n), low = threshold(p, x, z, ...e.n, w); f.window(x, z, ...e.n, low, w, y + h - low, { glass: DOOR, panes: true, ...o }); } };
  const body = (ring, eave) => {
    f.band(ring, -drop, 0.7, 0.12, BASE);
    f.walls(ring, 0.7, eave, WALL);
    f.band(ring, eave - 0.45, eave, 0.35, C.trim);
  };
  // Concourse behind, with a long roof light; low wing to the east.
  const hall = rect(-43.3, 47.6, -45.9, -16.3), wing = rect(31.4, 66.6, -16.4, -6.95), link = rect(-31.3, -21, -17, -7.65);
  body(hall, 8.6); f.hip(-43.3, 47.6, -45.9, -16.3, 8.6, 14, ROOF, { over: 0.4 });
  f.walls(rect(-24, 28, -33.6, -28.6), 12.6, 14.6, C.trim); f.hip(-24, 28, -33.6, -28.6, 14.6, 15.8, C.cabGlass, { over: 0.2, end: 1 });
  const hw = edges(hall);
  f.row(hw[3], 6, 1.6, 1.8, 4.4, { ...arch, margin: 1 }); f.row(hw[1], 6, 1.6, 1.8, 4.4, { ...arch, margin: 1 });
  f.row({ ...hw[2], a: [-31.3, -16.3], b: [-43.3, -16.3], len: 12 }, 3, 1.6, 1.8, 4.4, arch);
  body(wing, 6.4); f.hip(31.4, 66.6, -16.4, -6.95, 6.4, 9.2, ROOF, { over: 0.4 });
  const ww = edges(wing);
  f.row(ww[2], 10, 1.4, 1.7, 3.6, { ...arch, margin: 0.6, skip: (i) => i % 3 === 1 }); doors(ww[2], 10, [1, 4, 7], 1.4, 1.7, 3.6, { ...arch, margin: 0.6 });
  f.row(ww[1], 2, 1.4, 1.7, 3.6, { ...arch, margin: 0.8 });
  body(link, 6.4); f.hip(-31.3, -21, -17, -7.65, 6.4, 8.4, ROOF, { over: 0.4 });
  f.row(edges(link)[3], 2, 1.4, 1.6, 3.4, { ...arch, margin: 0.6 });

  // Two-storey front between the towers.
  const front = rect(-21.1, 25.05, -18, -0.4), EAVE = 9.4;
  body(front, EAVE); f.hip(-21.1, 25.05, -18, -0.4, EAVE, 13.2, WASHED, { over: 0.45, end: 0.5 });
  f.band(front, 5.3, 5.6, 0.14, C.trim);
  for (const s of [-1, 1]) { // four bays on either side of the middle
    const x0 = s < 0 ? -21.1 : 11.2, x1 = s < 0 ? -7.7 : 25.05, e = { a: [x0, -0.4], b: [x1, -0.4], len: x1 - x0, n: [0, 1] };
    f.row(e, 4, 0.75, 1.9, 3.8, { ...arch, skip: (i) => i === 1 || i === 2 }); doors(e, 4, [1, 2], 0.75, 1.9, 3.8, { ...arch, bars: [1, 1] });
    f.drain(e, s < 0 ? 0.25 : e.len - 0.25, -drop, EAVE - 0.45, { out: 0.15 });
    f.row(e, 4, 6.1, 1.35, 2.4, { ...arch, sill: 0.2, bars: [1, 1], lit: 0.4 });
  }
  // Middle: a gabled block with three great arches and the clock.
  const mid = rect(-7.7, 11.2, -19, 0), top = 11.6;
  body(mid, top);
  f.hip(-7.7, 11.2, -19, 0, top, 16, WASHED, { over: 0, end: 0, wall: WALL });
  const cx = 1.75, e = edges(mid)[2];
  f.pediment(cx, 0, 0, 1, 18.9, top, 4.2, 18.6, WALL, C.trim, ROOF, 0.5);
  f.row(e, 3, 0.6, 3.6, 7.6, { arch: true, frame: C.trim, fw: 0.3, bars: [3, 3], lit: 1, margin: 0.9 });
  for (const t of [0.45, 6.75, 12.15, 18.45]) f.pilaster(e, t, 0.7, top - 0.45, 0.8, 0.25, C.trim);
  doors(e, 3, [0, 1, 2], 0.55, 2.7, 2.6, { frame: C.trim, fw: 0.12, bars: [3, 0], margin: 0.9, proud: 0.08 });
  f.block(cx, 0, 0, 1, 17.4, 3.75, 3.95, 2.4, ROOF); // canopy over the doors
  for (const x of [-6.6, 10.1]) p.limb([x, 3.9, 2.2], [x, 6.6, 0.1], 0.04, 0.04, C.dark, 5);
  name(f, cx, 4.05, 2.3);
  f.band(mid, top - 0.53, top - 0.46, 0.28, LINE);
  f.clock(cx, 0.06, 0, 1, top + 1.75, 1.25);
  p.cyl(0.05, 0.07, 6, 6, C.white, cx, 19, -0.6);
  // Corner towers.
  for (const [x0, x1, z] of [[-27.4, -21.1, -1.2], [25.05, 31.4, -1.05]]) {
    const t = rect(x0, x1, z - 6.6, z + 0.9), h = 13.4, m = (x0 + x1) / 2;
    body(t, h); f.band(t, h - 0.53, h - 0.46, 0.28, LINE); f.band(t, 5.3, 5.6, 0.14, C.trim); f.band(t, 9.6, 9.9, 0.14, C.trim);
    p.roof(p.grow(t, 0.55), h, h + 4.6, WASHED, 0.12); p.ball(0.28, C.gold, m, h + 4.8, z - 2.85); p.cyl(0.04, 0.06, 1.6, 6, C.gold, m, h + 5.6, z - 2.85);
    for (const side of edges(t)) {
      f.row(side, 2, 6.2, 1.2, 2.5, { ...arch, bars: [1, 1], margin: 0.9, sill: 0.2, lit: 0.4 });
      f.row(side, 2, 10.4, 1.2, 2, { ...arch, bars: [1, 1], margin: 0.9, lit: 0.4 });
      for (const q of [0.4, side.len - 0.4]) f.pilaster(side, q, 0.7, h - 0.45, 0.6, 0.12, C.trim, false);
    }
    f.row(edges(t)[2], 1, 0.75, 2, 3.8, arch);
  }
  for (const [x, z] of [[-15, -12], [19, -12], [-30, -24], [34, -24]]) f.chimney(x, z, 9, 14.6, 1, 1.6, paint('#74503f', 'brick'));
}

/** The station's name on a board along the edge of the canopy: middle at x, bottom of the letters at y. */
function name(f, x, y, z) {
  const word = 'CENTRALSTATION', pitch = 0.66, w = 0.22, h = 0.21, r = 0.055, from = x - (word.length * pitch - 0.22) / 2, N = [0, 0, 1];
  [...word].forEach((c, i) => { for (const [x0, y0, x1, y1] of LETTERS[c]) {
    const l = Math.hypot((x1 - x0) * w, (y1 - y0) * h), ax = ((x1 - x0) * w) / l, ay = ((y1 - y0) * h) / l;
    const at = (a, b, s, q) => [from + i * pitch + a * w + (ax * q - ay * s) * r, y + b * h + (ay * q + ax * s) * r, z];
    f.quad(NEON, at(x0, y0, -1, -1), at(x1, y1, -1, 1), at(x1, y1, 1, 1), at(x0, y0, 1, -1), N);
  } });
  f.block(x, z - 0.12, 0, 1, word.length * pitch + 0.5, y - 0.16, y + 4 * h + 0.16, 0.08, BOARD);
}
