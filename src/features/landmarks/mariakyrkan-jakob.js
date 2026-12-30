// Two small churches. Mariakyrkan (C. W. Carlberg, 1815) by the canal in Stampen: yellow brick, a white front to the west with a tower clad in copper over it. Sankt Jakobs kyrka
// (K. M. Bengtsson, 1927-28) by Heden: a tall hall of rough render with narrow windows, a lower wing to the street and the older house of 1906 beside it.
// Outlines and heights: the city's base map. Roofs: its aerial photo of 2025. Mariakyrkan's west and south fronts: photographs on the parish's pages; its north and east sides are guesses.
// Sankt Jakob: render and the kind of window after one photograph of a corner; number and place of its windows and doors are guesses (docs/reference/churches-stampen-heden.md).
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const plaster = (hex) => paint(hex, 'ochre'), copper = (hex) => paint(hex, 'copper');
const WHITE = plaster('#e4e1d8'), TRIM = plaster('#d9d5c8'), BRICK = paint('#a89478', 'brick'), PLINTH = paint('#b5afa2', 'granite'), GREEN = copper('#8cb8a6'), TOWER = copper('#5f8d7f'), PANEL = copper('#76917a');
const DOOR = paint('#4a2a26', 'wood'), RAIL = paint('#5d3833', 'wood'), DARK = paint('#33302e', 0), IRON = paint('#25292b', 0);
const RENDER = plaster('#bdb3a2'), RENDER_TRIM = plaster('#cbc3b3'), RED = copper('#b0625c'), TILES = paint('#b0745c', 'tile'), LINK = copper('#5f8f8e'), DORMER = copper('#b8716c');

export default [
  { name: 'Mariakyrkan', at: [1241, -63], origin: [1241, -63], heading: -1.6, door: [-17, 0.1], solids: [rect(-0.8, 5.05, -7.9, -6)], build: maria },
  { name: 'Sankt Jakobs kyrka', at: [477, 460], origin: [477, 460], heading: 39.24, door: [-2.4, 7.4], solids: [rect(-6.9, 17.8, -21.5, -8.35), rect(1.9, 6.3, -4, 0.85)], build: jakob },
];

/** A lean-to roof of one sheet: seen from above and, where it juts out, from below. */
const lean = (f, hex, ...q) => { const n = q.pop(); f.quad(hex, ...q, n); f.quad(hex, ...q, n.map((v) => -v)); };
const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];

function maria(p, f, drop, ground) {
  const EAVE = 6.6, w = { frame: DARK, fw: 0.07, bars: [2, 4], bar: DARK, arch: true, sill: 0.1, lit: 0.5 };
  const block = (r, eave, wall) => { f.band(r, -drop, 0.5, 0.1, PLINTH); f.walls(r, 0.5, eave, wall); f.band(r, eave - 0.42, eave - 0.26, 0.12, TRIM); f.band(r, eave - 0.26, eave, 0.34, TRIM); return edges(r); };
  // The nave under a hipped roof of green sheet.
  block(rect(-12.9, 17.4, -6.3, 6.85), EAVE, BRICK); f.hip(-12.9, 17.4, -6.3, 6.85, EAVE, 9.7, GREEN, { over: 0.4, end: 6.4 });
  for (const s of [1, -1]) { const z = s > 0 ? 6.85 : -6.3; for (const x of [-9.6, -4.6, 9, 14]) if (s > 0 || x !== 9) f.window(x, z, 0, s, 1.9, 1.15, 3.3, w); }
  for (const z of [-3, 3.5]) f.window(17.4, z, 1, 0, 1.9, 1.15, 3.3, w);
  // The white west front: a door and two windows with round heads, blank fields and a small window over them, a gable with a round window.
  { const X = -15.8, Z = 0.12, front = rect(X, -12.6, -4.85, 5.1); block(front, EAVE, WHITE); for (const s of [1, -1]) f.window(-14.3, s > 0 ? 5.1 : -4.85, 0, s, 1.9, 0.75, 3.1, { ...w, bars: [1, 4] });
    f.pediment(X, Z, -1, 0, 9.95, EAVE + 0.3, 2.75, 6.5, WHITE, TRIM, GREEN, 0.36); f.window(X - 0.05, Z, -1, 0, 7.35, 0.95, 0.95, { frame: TRIM, fw: 0.12, arch: 0.5, bars: [1, 1], bar: DARK });
    f.window(X, Z, -1, 0, 0.12, 1.75, 3.9, { arch: true, glass: DOOR, panes: true, frame: RAIL, fw: 0.12, bars: [1, 1], bar: RAIL, depth: 0.2, proud: 0.05 }); f.window(X, Z, -1, 0, 4.75, 1.5, 0.95, { ...w, arch: false, bars: [3, 1] });
    for (const s of [-1, 1]) { f.window(X, Z + s * 3.05, -1, 0, 1.75, 1.05, 2.7, w); f.window(X, Z + s * 3.05, -1, 0, 4.75, 1.35, 1.2, { glass: WHITE, frame: TRIM, fw: 0.08, bars: [0, 0], depth: 0.06 }); }
    f.band(front, 1.62, 1.72, 0.05, TRIM); p.steps(X - 0.02, Z, -1, 0, 2.4, 0.12, 0.4); }
  // The tower over it, all in copper: a skirt, a shaft with a blind window on every side, a cornice, a low dome and a cross.
  { const X = -12.7, Z = 0.12, sq = (h) => rect(X - h, X + h, Z - h, Z + h), a = sq(2.3), b = sq(1.9), T = 14.6;
    f.walls(a, 6.8, 9.9, TOWER); a.forEach((q, i) => { const r = a[(i + 1) % 4], s = b[(i + 1) % 4], t = b[i]; f.quad(TOWER, [q[0], 9.9, q[1]], [r[0], 9.9, r[1]], [s[0], 10.35, s[1]], [t[0], 10.35, t[1]], [0, 1, 0]); }); f.band(a, 9.7, 9.9, 0.1, TOWER);
    f.walls(b, 10.35, T, TOWER); f.band(b, 10.35, 10.6, 0.08, TOWER); f.band(b, T - 0.5, T - 0.28, 0.16, TRIM); f.band(b, T - 0.28, T, 0.4, TRIM);
    for (const e of edges(b)) f.window(...mid(e), ...e.n, 10.95, 1.5, 2.95, { arch: true, glass: PANEL, frame: TOWER, fw: 0.16, bars: [1, 1], bar: TOWER, depth: 0.12, proud: 0.05 });
    const rings = [[2.3, 0], [2.05, 0.42], [1.6, 0.85], [0.9, 1.25], [0.02, 1.45]].map(([h, y]) => [sq(h), T + y]);
    for (let k = 0; k + 1 < rings.length; k++) { const [q, y0] = rings[k], [r, y1] = rings[k + 1]; q.forEach((v, i) => { const j = (i + 1) % 4; f.quad(GREEN, [v[0], y0, v[1]], [q[j][0], y0, q[j][1]], [r[j][0], y1, r[j][1]], [r[i][0], y1, r[i][1]], [0, 1, 0]); }); }
    p.box(0.16, 2.1, 0.16, IRON, X, T + 2.4, Z); p.box(0.16, 0.16, 1.15, IRON, X, T + 2.75, Z); }
  // White porches in the middle of both long sides, each with a door and a gable of its own. The street to the south lies over a metre lower, and there is no room for a stair: that door stands at its level.
  for (const [r, z, s, y] of [[rect(-0.8, 5.05, 6.4, 8.95), 8.95, 1, 4.4], [rect(-0.8, 5.05, -7.9, -6), -7.9, -1, 4.6]]) {
    block(r, y, WHITE); f.pediment(2.12, z, 0, s, 5.85, y + 0.15, 1.5, 2.2, WHITE, TRIM, GREEN, 0.34); const sill = ground(2.12, z + 0.5 * s) + 0.16; f.window(2.12, z, 0, s, sill, 1.4, sill < -0.5 ? 3.4 : 3, { arch: true, glass: DOOR, panes: true, frame: RAIL, fw: 0.1, bars: [1, 1], bar: RAIL, depth: 0.18, out: 0.1, proud: 0.12 }); p.steps(2.12, z + 0.02 * s, 0, s, 2, sill, 0.35);
  }
  // Sacristy at the back.
  block(rect(8.15, 12.9, -10.45, -6), 2.7, BRICK); lean(f, GREEN, [7.8, 2.72, -10.8], [13.25, 2.72, -10.8], [13.25, 4.1, -6.2], [7.8, 4.1, -6.2], [0, 1, -0.2]); for (const [x, s] of [[8.15, -1], [12.9, 1]]) f.tri(BRICK, [x, 2.7, -10.45], [x, 2.7, -6.2], [x, 4.02, -6.2], [s, 0, 0]);
  f.window(10.5, -10.45, 0, -1, 1.1, 0.9, 1, { ...w, arch: false, bars: [1, 1] });
  f.chimney(1, -4.3, 7.4, 10.6, 0.8, 0.8, TOWER);
  const south = edges(rect(-12.9, 17.4, -6.3, 6.85)).find((e) => e.n[1] > 0.9); f.drain(south, 0.4, -drop, EAVE - 0.3, { out: 0.18 }); f.drain(south, south.len - 0.4, -drop, EAVE - 0.3, { out: 0.18 });
}

function jakob(p, f, drop) {
  const tall = { frame: IRON, fw: 0.07, bars: [1, 5], bar: IRON, sill: 0.07, lit: 0.5 }, small = { ...tall, frame: RENDER_TRIM, bar: C.trim, bars: [1, 2] };
  const block = (r, eave) => { f.band(r, -drop, 0.5, 0.06, PLINTH); f.walls(r, 0.5, eave, RENDER); f.band(r, eave - 0.3, eave, 0.24, RENDER_TRIM); return edges(r); };
  // The hall across the back, the tallest part, and the lower strip at its end.
  const [north, east, south, west] = block(rect(-6.9, 17.8, -21.5, -8.35), 10.2); f.hip(-6.9, 17.8, -21.5, -8.35, 10.2, 14, RED, { over: 0.4, end: 6.5 });
  f.row(north, 6, 3.4, 1.15, 5.2, { ...tall, margin: 1.4 }); f.row(east, 3, 3.4, 1.15, 5.2, { ...tall, margin: 1 });
  const strip = block(rect(-10.2, -6.7, -20.9, -8.9), 8.4); lean(f, RED, [-10.6, 8.4, -21.3], [-10.6, 8.4, -8.5], [-6.9, 10, -8.5], [-6.9, 10, -21.3], [-0.4, 1, 0]); for (const [z, s] of [[-20.9, -1], [-8.9, 1]]) f.tri(RENDER, [-10.2, 8.38, z], [-6.9, 8.38, z], [-6.9, 9.9, z], [0, 0, s]);
  f.row(strip[3], 2, 4.6, 1, 2.6, { ...tall, bars: [1, 3], margin: 2.4 }); f.window(-8.5, -8.9, 0, 1, 4.2, 0.9, 2.4, { ...tall, bars: [1, 3] });
  // The wing to the street with the entrance.
  const wing = block(rect(-6.8, 2.1, -8.6, 4), 6.1); f.hip(-6.8, 2.1, -13, 4, 6.1, 8.9, RED, { over: 0.35, end: 4.3 }); f.row(wing[3], 3, 2.1, 1, 2.9, { ...tall, bars: [1, 3], margin: 0.8 }); f.window(2.1, -6, 1, 0, 2.1, 1, 2.9, { ...tall, bars: [1, 3] });
  { const r = rect(-5.65, 1, 3.8, 6), y = 5.5, [, , front] = block(r, y); lean(f, RED, [-6, y, 6.35], [1.35, y, 6.35], [1.35, 6.35, 3.9], [-6, 6.35, 3.9], [0, 1, 0.3]); for (const [x, s] of [[-5.65, -1], [1, 1]]) f.tri(RENDER, [x, y - 0.02, 6], [x, y - 0.02, 4], [x, 6.2, 4], [s, 0, 0]);
    const [x, z] = mid(front); f.window(x, z, 0, 1, 0.12, 1.9, 3, { glass: DOOR, panes: true, frame: RENDER_TRIM, fw: 0.2, out: 0.1, bars: [1, 2], bar: RAIL, proud: 0.1, depth: 0.2 }); for (const s of [-1, 1]) f.window(x + s * 2.3, z, 0, 1, 1.4, 0.7, 2.3, { ...tall, bars: [0, 3] }); p.steps(x, z + 0.02, 0, 1, 2.8, 0.12, 0.4); }
  // The house of 1906: one floor and a roof of tiles with a row of dormers on either side; a low part joins it to the hall.
  const old = block(rect(6.15, 17.75, -4.6, 12.9), 5.3), RIDGE = 9.6, E = { frame: RENDER_TRIM, fw: 0.09, bars: [1, 1], bar: C.trim }; f.hip(6.15, 17.75, -4.6, 12.9, 5.3, RIDGE, TILES, { over: 0.35, end: 3.4 });
  f.row(old[2], 4, 1.4, 1.15, 2.1, { ...small, margin: 0.7 }); f.row(old[1], 6, 1.4, 1.15, 2.1, { ...small, margin: 0.8 }); for (const z of [3, 5.6, 8.2, 10.8]) f.window(6.15, z, -1, 0, 1.4, 1.15, 2.1, small);
  for (const z of [-0.4, 2.3, 5, 7.7]) for (const s of [-1, 1]) f.dormer(s < 0 ? 7.9 : 16, z, s, 0, 6.3, 1.35, 1.35, 1.9, RENDER, DORMER, { ...E, rise: 0.35 });
  const low = block(rect(5.4, 17.75, -8.5, -4.4), 4.4); lean(f, TILES, [5.1, 4.42, -8.35], [18.05, 4.42, -8.35], [18.05, 5.3, -4.3], [5.1, 5.3, -4.3], [0, 1, -0.2]); for (const [x, s] of [[5.4, -1], [17.75, 1]]) f.tri(RENDER, [x, 4.38, -8.35], [x, 4.38, -4.5], [x, 5.25, -4.5], [s, 0, 0]); f.window(...mid(low[1]), 1, 0, 1.5, 1, 1.7, small);
  // The link that closes the forecourt.
  block(rect(1.9, 6.3, -4, 0.85), 4.1); lean(f, LINK, [2.1, 5.3, -4.2], [6.15, 5.3, -4.2], [6.15, 4.1, 1.2], [2.1, 4.1, 1.2], [0, 1, 0.2]); f.quad(RENDER, [2.1, 4, -4], [6.15, 4, -4], [6.15, 5.25, -4], [2.1, 5.25, -4], [0, 0, -1]); f.window(4.1, 0.85, 0, 1, 0.12, 1.5, 2.6, { glass: DOOR, panes: true, frame: RENDER_TRIM, fw: 0.14, bars: [1, 1], bar: RAIL, proud: 0.08 });
  f.drain(north, 0.5, -drop, 9.9, { out: 0.16 }); f.drain(south, south.len - 0.4, 6.4, 9.9, { out: 0.16 }); f.drain(old[2], 0.4, -drop, 5, { out: 0.16 }); f.drain(west, 0.3, 8.6, 9.9, { out: 0.16 });
}
