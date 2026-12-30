// The two other houses of the university's block by the moat, on a level yard below the horseshoe (pedagogen.js). The old Latin school: an E of
// yellow brick with red sheet roofs, two lower wings and a tall middle with round-arched hall windows. And the new house, a glass box behind thin
// horizontal bars, dense at the top and the bottom, with one storey left clear. Plan from the map and the city's aerial photo (CC0); eaves from the
// measured heights in the city's base map (CC0); windows, colours and the rhythm of the bars read off press photos (looked at only).
// Guesses: height of the ridges, the ends of the school's wings and its side towards the moat (like the north side), where the new house has its doors.
// Local frame of both: x to the east, z towards the moat, origin at the school's north-west corner, y = 0 on the yard.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, rect, ROOM, UNLIT } from './facade.js';

const BRICK = paint('#ada38c', 'brick'), BASE = paint('#9e937c', 'brick'), SOOT = paint('#8a7e67', 'brick'), FRAME = paint('#653830', 0), RED = paint('#7a4640', 'copper'), PIPE = paint('#6b3832', 0);
const GLASSY = paint('#6d9d96', 'pane'), CONCRETE = paint('#aaa59b', 'concrete'), DARK = paint('#2b2e32', 0), EAVES = paint('#373a3c', 0), FELT = paint('#868f94', 'roofing'), RIM = paint('#3b4046', 0);
const BARS = paint('#a18c72', 0), LEDGE = paint('#6e6a63', 0), CELLS = paint('#27394f', 0), CLEAR = paint('#566872', 'paneLit'), CLEARER = paint('#667a84', 'paneRoom'), LEAF = paint('#5b7347', 0), LEAF2 = paint('#74865a', 0), BLOOM = paint('#a5566b', 0), BLOOM2 = paint('#c8a14b', 0), TUB = paint('#4a4844', 0), SOIL = paint('#3d3327', 0), WHITE = paint('#cfd3d2', 0);

const P3 = ([x, z], y) => [x, y, z], up = [0, 1, 0];
const at = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];

function school(p, f, drop, ground, quality) {
  const WING = 12.6, MID = 16.1, HALL = 16.6;
  const win = (e, t, y, w, h, o) => f.window(...at(e, t), ...e.n, y, w, h, { frame: FRAME, bar: FRAME, fw: 0.09, out: 0.03, bars: [2, 3], thick: 0.032, depth: 0.24, arch: 0.18, lit: 0.45, sill: 0.1, ...o });
  const cornice = (ring, y) => { f.band(ring, y - 0.75, y - 0.3, 0.2, BRICK); f.band(ring, y - 0.3, y, 0.42, BRICK); f.band(ring, y, y + 0.12, 0.6, FRAME); };
  const box = (ring, y0, y1) => { f.walls(ring, y0, y1, BRICK); cornice(ring, y1); };
  /** Flat brick piers with a row of small arches hanging between them, under the eaves. */
  const panels = (e, ts, top, y0 = 1.65) => {
    for (const t of ts) f.block(...at(e, t), ...e.n, 0.75, y0, top - 0.75, 0.13, BRICK);
    ts.slice(1).forEach((b, i) => {
      const a = ts[i] + 0.37, w = b - 0.37 - a; f.block(...at(e, a + w / 2), ...e.n, w, top - 1.25, top - 0.75, 0.13, BRICK);
      const n = Math.max(2, Math.round(w / 0.42)); for (let k = 0; k < n; k++) f.fine?.block(...at(e, a + (w * (k + 0.5)) / n), ...e.n, 0.2, top - 1.62, top - 1.25, 0.12, SOOT);
    });
  };
  const outline = [[0, 0], [35.5, 0], [35.5, 13.2], [16.9, 13.2], [16.9, 46.3], [35.4, 46.3], [35.4, 58.3], [0, 58.3]];
  f.walls(outline, -drop, 1.45, BASE); f.walls(outline, 1.45, WING, BRICK); f.band(outline, 1.45, 1.62, 0.09, SOOT);
  cornice(rect(0, 35.5, 0, 13.2), WING); cornice(rect(0, 35.4, 46.3, 58.3), WING); // not across the tall middle
  /** Two tall storeys over a cellar, in bays between the piers. `skip(t)` = no window there. */
  const wing = (e, n, piers, skip = () => false) => {
    const m = 0.9, step = (e.len - 2 * m) / n; panels(e, piers.map((i) => m / 2 + (e.len - m) * (i / n)), WING);
    for (let i = 0; i < n; i++) {
      const t = m + step * (i + 0.5); if (skip(t)) continue;
      win(e, t, 0.3, 1.1, 0.75, { bars: [2, 1], sill: 0, arch: false }); win(e, t, 2.3, 1.45, 3); win(e, t, 6.95, 1.45, 3);
    }
  };
  const all = edges(outline), [north, endN, yardN, , yardS, endS, south, west] = all;
  wing(north, 9, [0, 1, 3, 5, 7, 8, 9]); wing(south, 9, [0, 1, 3, 5, 7, 8, 9]);
  wing(endN, 3, [0, 1, 2, 3]); wing(endS, 3, [0, 1, 2, 3]); wing(yardN, 5, [0, 1, 3, 4, 5]); wing(yardS, 5, [0, 1, 3, 4, 5]);
  const front = (z0, z1, x = 0, s = -1) => edges(s < 0 ? rect(x, x + 9, z0, z1) : rect(x - 9, x, z0, z1))[s < 0 ? 3 : 1];
  wing(front(0, 13.9), 4, [0, 1, 2, 3, 4]); wing(front(45.1, 58.3), 4, [0, 1, 2, 3, 4]);

  // The tall middle: seven arched hall windows to the street, a bay with three of them to the yard.
  const mid = rect(0, 16.9, 13.9, 45.1), hall = rect(10, 21.6, 23.3, 36.4); // the walls below WING are there already, except for the bay's
  box(mid, WING, MID); f.walls(hall, -drop, 1.45, BASE); f.walls(hall, 1.45, HALL, BRICK); cornice(hall, HALL); f.band(hall, 1.45, 1.62, 0.09, SOOT);
  const street = front(13.9, 45.1), bays = 7, step = (street.len - 1.2) / bays;
  panels(street, Array.from({ length: 8 }, (_, i) => 0.6 + step * i), MID);
  for (let i = 0; i < bays; i++) {
    const t = 0.6 + step * (i + 0.5); win(street, t, 7.1, 1.6, 5, { arch: true, bars: [2, 5] });
    if (i === 3) { f.window(...at(street, t), ...street.n, 0.35, 1.9, 4.3, { frame: SOOT, fw: 0.3, out: 0.12, glass: paint('#6a4a35', 'wood'), arch: true, bars: [1, 2], depth: 0.4 }); f.block(...at(street, t), ...street.n, 2.8, -drop, 0.33, 0.9, CONCRETE); continue; }
    win(street, t, 2.3, 1.35, 2.7); win(street, t, 0.3, 1.1, 0.75, { bars: [2, 1], sill: 0, arch: false });
  }
  const bay = edges(hall)[1];
  f.band(rect(12, 21.6, 23.3, 36.4), 5.05, 5.22, 0.08, SOOT); f.band(rect(12, 21.6, 23.3, 36.4), 11, 11.18, 0.08, SOOT); panels(bay, [0.45, 4.3, 8.8, 12.65], HALL, 5.2);
  for (const [t, d] of [[2.4, 1], [6.55, 0], [10.7, 1]]) {
    win(bay, t, 5.5, 1.9, 4.7, { arch: true, bars: [2, 5] });
    for (const u of [-0.62, 0.62]) { win(bay, t + u, 11.9, 0.75, 1.9, { arch: true, bars: [1, 2] }); if (d) win(bay, t + u, 2.1, 0.7, 1.5, { arch: true, bars: [1, 1] }); }
  }
  for (const [z0, z1] of [[13.9, 23.3], [36.4, 45.1]]) {
    const e = front(z0, z1, 16.9, 1); panels(e, [0.4, e.len / 2, e.len - 0.4], MID);
    for (const k of [0.27, 0.73]) { win(e, e.len * k, 2.6, 1.35, 2.6); win(e, e.len * k, 6.8, 1.35, 2.5); win(e, e.len * k, 11.1, 1.35, 1.35, { bars: [2, 2] }); win(e, e.len * k, 0.3, 1.1, 0.7, { bars: [2, 1], sill: 0, arch: false }); }
    f.drain(e, z0 < 20 ? 0.9 : e.len - 0.9, -drop, MID - 0.6, { out: 0.3, hex: PIPE });
  }
  for (const s of [0, 2]) for (const t of [3, 7]) win(edges(rect(16.9, 21.6, 23.3, 36.4))[s], t * 0.47, 6.8, 1, 2.6);
  for (const [e, ts] of [[north, [3.9, 31.6]], [south, [3.9, 31.6]], [street, [0.3, street.len - 0.3]], [yardN, [9.3]], [yardS, [9.3]], [bay, [0.2, 12.9]]]) for (const t of ts) f.drain(e, t, -drop, (e === street ? MID : e === bay ? HALL : WING) - 0.6, { out: 0.36, hex: PIPE });
  // Porch towards the yard.
  const porch = rect(21.6, 24, 27.9, 31.8);
  f.band(porch, 3.15, 3.6, 0.12, FRAME); lid(f, porch, [22.8, 29.8], 3.58, FRAME); f.walls(rect(21.6, 23.7, 28.2, 31.5), -drop, 0.4, CONCRETE);
  for (const z of [28.25, 31.45]) f.walls(rect(23.3, 23.9, z - 0.28, z + 0.28), 0, 3.2, SOOT);
  f.window(23.4, 29.85, 1, 0, 0.1, 2.5, 3, { frame: FRAME, bar: FRAME, bars: [3, 1], lit: 1, fw: 0.08 });

  // Roofs of red sheet, with glazed strips, a raised lantern in the north-west and three chimneys.
  const o = { over: 0.6 };
  f.hip(0, 35.5, 0, 13.2, WING + 0.12, 16.4, RED, { ...o, end: 6.6 }); f.hip(0, 35.4, 46.3, 58.3, WING + 0.12, 16.1, RED, { ...o, end: 6 });
  f.hip(0, 16.9, 0, 58.3, WING + 0.12, 16.6, RED, { ...o, end: 8 }); f.hip(0, 16.9, 13.9, 45.1, MID + 0.12, 20.4, RED, { ...o, end: 8.4 });
  f.hip(6, 21.6, 23.3, 36.4, HALL + 0.12, 20, RED, { ...o, end: 6.4 });
  const cab = rect(7, 11.2, 0.9, 5.2); f.walls(cab, WING, 16.2, RED); f.band(cab, 16.2, 16.4, 0.25, RED); lid(f, cab, [9.1, 3], 16.39, RED); { const e = edges(cab)[0]; f.row(e, 4, 14.9, 0.85, 1, { frame: FRAME, bar: FRAME, fw: 0.05, bars: [0, 0], depth: 0, lit: 0.8 }); }
  for (const [x0, x1, z] of [[17, 25.5, 8.6], [17.5, 26, 54.2]]) { const y = (v) => WING + 0.12 + ((16.4 - WING) * (v + 0.6)) / 7.2 + 0.12, d = z < 20 ? 13.2 - z : 58.3 - z; f.quad(GLASSY, [x0, y(d + 1), z - 1], [x1, y(d + 1), z - 1], [x1, y(d - 1), z + 1], [x0, y(d - 1), z + 1], up); }
  for (const [x, z, y] of [[8.8, 20.5, 21], [12, 27, 21], [8.8, 33.5, 21.2]]) f.chimney(x, z, 17, y, 1, 1.5, DARK);

  // Shelter along the north wing, the concrete box at its end, planters across the yard.
  p.box(11.5, 0.16, 2.6, CONCRETE, 28, 2.8, 14.6); for (let x = 22.6; x < 34; x += 2.7) p.box(0.12, 2.8, 0.12, FRAME, x, 1.4, 15.7);
  const shed = rect(39.1, 45.9, 5, 16); f.walls(shed, -drop, 4.8, CONCRETE); lid(f, shed, [42.5, 10.5], 4.78, FELT); f.band(shed, 4.6, 4.8, 0.08, CONCRETE);
  { const [, e, s] = edges(shed); f.row(e, 4, 0.3, 2.3, 3, { frame: DARK, bar: DARK, fw: 0.05, bars: [1, 0], depth: 0.1, lit: 0.7 }); f.row(s, 2, 0.3, 2.6, 3, { frame: DARK, bar: DARK, fw: 0.05, bars: [1, 0], depth: 0.1, lit: 0.7 }); }
  PLANTERS.forEach(([x, z], i) => {
    const g = ground(x, z), tub = rect(x - 0.72, x + 0.72, z - 0.72, z + 0.72), earth = rect(x - 0.64, x + 0.64, z - 0.64, z + 0.64), q = f.fine;
    f.walls(tub, g - 0.05, g + 1.15, TUB); f.band(earth, g + 1.09, g + 1.15, 0.08, TUB); lid(f, earth, [x, z], g + 1.07, SOIL);
    // Leaves: narrow blades that lean outwards from the middle, some with a flower at the tip.
    const n = quality === 'cinematic' ? 150 : 70;
    for (let k = 0; q && k < n; k++) {
      const a = k * 2.4 + i, r = 0.6 * Math.sqrt((k + 0.5) / n), h = 0.5 - r * 0.45 + (k % 5) * 0.045, c = Math.cos(a), s = Math.sin(a), b = [x + c * r * 0.9, g + 1.05, z + s * r * 0.9], tip = [x + c * (r + 0.16), g + 1.05 + h, z + s * (r + 0.16)];
      for (const d of [1, -1]) q.tri(k % 3 ? LEAF : LEAF2, [b[0] - s * 0.05, b[1], b[2] + c * 0.05], [b[0] + s * 0.05, b[1], b[2] - c * 0.05], tip, [c * d, 0.2 * d, s * d]);
      if (k % 4 === 0) for (const w of [0, 1.57]) { const u = Math.cos(a + w) * 0.055, v = Math.sin(a + w) * 0.055; for (const d of [1, -1]) q.quad((k + i) % 3 ? BLOOM : BLOOM2, [tip[0] - u, tip[1] - 0.05, tip[2] - v], [tip[0] + u, tip[1] - 0.05, tip[2] + v], [tip[0] + u, tip[1] + 0.05, tip[2] + v], [tip[0] - u, tip[1] + 0.05, tip[2] - v], [-v * d, 0.01, u * d]); }
    }
  });
}
const PLANTERS = Array.from({ length: 6 }, (_, i) => [46, 22.7 + i * 3.9]);
const pot = ([x, z]) => rect(x - 0.73, x + 0.73, z - 0.73, z + 0.73);

function newHouse(p, f, drop) {
  const X0 = 60.7, X1 = 103.9, Z0 = 2.9, Z1 = 58.4, TOP = 18.3, OUT = 0.62, body = rect(X0, X1, Z0, Z1), lower = rect(X0 + 0.5, X1 - 0.5, Z0 + 0.5, Z1 - 0.5);
  const sides = edges(body), FLOORS = [3.7, 7.3, 10.9, 14.5, 17.6];
  // Ground floor of tall clear panes, a little set back; above it four storeys of glass.
  f.walls(body, -drop, 0.12, CONCRETE); f.quad(LEDGE, ...body.map((v) => P3(v, 3.4)), [0, -1, 0]); lid(f, body, [82, 30], 0.12, CONCRETE);
  const glaze = (e, rows, pitch, seed) => {
    const n = Math.round(e.len / pitch), N = [e.n[0], 0, e.n[1]];
    for (let i = 0; i < n; i++) {
      const q = at(e, (e.len * i) / n), r = at(e, (e.len * (i + 1)) / n);
      rows.forEach(([y0, y1], j) => f.quad((i * 5 + j * 7 + seed) % 4 ? ((i + j) % 2 ? CLEARER : CLEAR) : UNLIT, P3(q, y0), P3(r, y0), P3(r, y1), P3(q, y1), N));
      f.block(...q, ...e.n, 0.07, rows[0][0], rows.at(-1)[1], 0.07, DARK);
    }
  };
  edges(lower).forEach((e, k) => { glaze(e, [[0.12, 3.4]], 2.4, k); f.block(...at(e, e.len / 2), ...e.n, e.len, 3.05, 3.15, 0.06, DARK); });
  sides.forEach((e, k) => {
    glaze(e, FLOORS.slice(1).map((y, j) => [FLOORS[j], y - 0.45]), 1.8, k * 3);
    const m = at(e, e.len / 2), beam = (y0, y1, d, hex, long = 2 * OUT) => f.block(m[0] + e.n[0] * (OUT - d), m[1] + e.n[1] * (OUT - d), ...e.n, e.len + long, y0, y1, d, hex);
    for (const y of FLOORS) { f.block(...m, ...e.n, e.len, y - 0.47, y + 0.02, 0.04, RIM); if (y < 17) f.block(...m, ...e.n, e.len + 2 * OUT, y - 0.3, y - 0.2, OUT, LEDGE); }
    // The bars: dense on the first floor and the two upper ones, left out on the second.
    for (let y = 3.62; y < TOP - 0.1; y += 0.42) if (y < 7.5 || y > 10.5) beam(y, y + 0.13, 0.1, BARS);
    for (const y of [8.6, 9.7]) beam(y, y + 0.08, 0.06, BARS);
    const n = Math.round(e.len / 3.6); for (let i = 0; i <= n; i++) f.block(...at(e, (e.len * i) / n, OUT - 0.16), ...e.n, 0.07, 3.5, TOP, 0.06, LEDGE);
    // Crown: the frame reaches out over the edge of the roof, open between its ribs.
    beam(TOP - 0.12, TOP + 0.06, 0.12, BARS); for (let i = 0; i <= n * 3; i++) { const [x, z] = at(e, (e.len * i) / (n * 3), -0.3); f.block(x, z, ...e.n, 0.06, TOP - 0.1, TOP, OUT + 0.2, BARS); }
  });
  f.walls(body, 17.4, 17.95, RIM); lid(f, body, [82, 30], 17.7, FELT);
  // On the roof: a raised block with a double strip of roof lights, solar panels to the west and the south, small vents.
  const block = rect(71, 94.8, 12.6, 53.4); f.walls(block, 17.6, 20, RIM); f.band(block, 19.9, 20.1, 0.1, WHITE); lid(f, block, [83, 33], 20, FELT);
  for (const s of [-1, 1]) f.quad(GLASSY, [83.6, 20.75, 13.5], [83.6, 20.75, 48], [83.6 + s * 2.3, 20.12, 48], [83.6 + s * 2.3, 20.12, 13.5], up);
  for (const z of [13.5, 48]) f.tri(RIM, [81.3, 20, z], [85.9, 20, z], [83.6, 20.75, z], [0, 0, z < 30 ? -1 : 1]);
  const panel = (x0, x1, z0, z1) => { f.quad(CELLS, [x0, 17.95, z0], [x1, 17.95, z0], [x1, 18.15, z1], [x0, 18.15, z1], up); f.quad(EAVES, [x0, 17.7, z1], [x1, 17.7, z1], [x1, 18.15, z1], [x0, 18.15, z1], [0, 0, 1]); };
  for (let i = 0; i < 21; i++) panel(63.4, 68.6, 7 + i * 2.3, 8.7 + i * 2.3);
  for (let i = 0; i < 12; i++) panel(71 + i * 2.7, 73.4 + i * 2.7, 54.4, 57.4);
  for (const [x, z] of [[75.5, 16.5], [76, 21], [91, 19], [77.5, 43], [92, 43.5], [92.5, 48]]) { const b = rect(x - 0.7, x + 0.7, z - 0.7, z + 0.7); f.walls(b, 20, 20.5, WHITE); lid(f, b, [x, z], 20.5, UNLIT); }
  // Doors towards the yard: a dark lobby box.
  const lobby = rect(X0 - 0.35, X0 + 2, 27.5, 32.5); f.walls(lobby, 0, 3.1, DARK); lid(f, lobby, [61.5, 30], 3.1, DARK);
  f.window(X0 - 0.35, 30, -1, 0, 0.1, 4.2, 2.7, { frame: EAVES, bar: EAVES, fw: 0.08, bars: [3, 0], lit: 1, glass: ROOM, depth: 0.1 });
}

export default [
  { name: 'Pedagogen, the old Latin school', at: [-308.5, 640.1], also: [[-274.8, 632.5]], gone: [[-312.2, 681]], origin: [-318.5, 634.8], heading: 16.95, door: [50, 30], fine: true, build: school, solids: PLANTERS.map(pot) },
  { name: 'Pedagogen, the new house', at: [-231.3, 639.6], origin: [-318.5, 634.8], heading: 16.95, door: [50, 30], build: newHouse },
];
