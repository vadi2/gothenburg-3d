// The old teachers' seminary above Seminarieparken: built in 1876, raised and rebuilt in 1910 to 1912, now part of the university. Pale yellow roughcast,
// two towers with tiled hoods either side of a front of five windows, a round gable with a clock over it, lower wings with round roof windows.
// The outline, the doors and the outside stairs are the map's. The front is read off three photographs taken from the park's main path and one of
// 1935 (looked at only); heights are scaled in them by the widths on the map and by where the camera stood on the terrain.
// Guesses: the long sides and the whole back (drawn after the front's wings), the windows of the foot, and what the ten steps look like close up.
// Local frame: x along the front to the south, the park at +z, y = 0 a metre above the terrace (its `door` is where the ground lies that high), where the foot of the photographs' towers starts.
import { paint } from '../../core/landmark-kit.js';
import { onto } from './corner-turrets.js';
import { edges, rect } from './facade.js';
import { front } from './haga-corners.js';
import { curve, gable, plate } from './linne-row.js';
import { at } from './school-jarntorget.js';

const WALL = paint('#dacea8', 'ochre'), TRIM = paint('#e2d7b5', 'ochre'), FOOT = paint('#cbc09f', 'ochre'), GROOVE = paint('#a0957a', 0), SASH = paint('#e3e1da', 0), PIPE = paint('#d5d0c1', 0);
const TILE = paint('#8d5e49', 'tile'), SHEET = paint('#2f3338', 0), DIAL = paint('#25282d', 0), FIGURE = paint('#cdbf97', 0), STAIR = paint('#a39e95', 'step'), RAIL = paint('#2b2e30', 0), LEAF = paint('#5d4632', 'wood');

const EAVE = 18.3, LOW = 14.5, FOOT_TOP = 2.75, CUT = 0.95; // eaves of the middle and of the wings; top of the grooved foot; cut-off corners of the towers
const ROWS = [3.05, 7.1, 10.95, 14.85], HIGH = 2.4, IN_TOWER = [4.5, 8.55, 14.85]; // window sills; the towers hold the stairs, so theirs stand between the floors
const L0 = -14.5, L1 = -8, L2 = 5, R0 = 7.9, R1 = 15.2, R2 = 4.3, BACK = -16.2, TERRACE = -1; // the towers' sides and fronts
const RING = [[L0, BACK], [R1, BACK], [R1, R2 - CUT], [R1 - CUT, R2], [R0 + CUT, R2], [R0, R2 - CUT], [R0, 0], [L1, 0], [L1, L2 - CUT], [L1 - CUT, L2], [L0 + CUT, L2], [L0, L2 - CUT]];
const WINGS = [[-23.2, -10, -20.9, 0.9], [8.9, 22, -21.6, 0.3]];
const FLIGHT = [2.7, 6.3], DEEP = 1.6; // the two outside stairs run along the front between these distances from the middle

export default [{
  name: 'The seminary in Seminarieparken', at: [-672, 1794], origin: [-672.2, 1790.3], heading: 239.2, door: [17, 1.5], build: seminary, fine: true,
  solids: [rect(L1, -FLIGHT[0], 0, DEEP), rect(FLIGHT[0], R0, 0, DEEP)],
}];

/** Rectangle moved in by `d`, with its corners cut off by `c`. */
const octagon = ([x0, x1, z0, z1], d, c) => { const [a, b, e, g] = [x0 + d, x1 - d, z0 + d, z1 - d]; return [[a + c, e], [b - c, e], [b, e + c], [b, g - c], [b - c, g], [a + c, g], [a, g - c], [a, e + c]]; };
const box = ([x0, x1, z0, z1], d) => rect(x0 + d, x1 - d, z0 + d, z1 - d);
const moved = (e, d) => ({ ...e, a: [e.a[0] + e.n[0] * d, e.a[1] + e.n[1] * d], b: [e.b[0] + e.n[0] * d, e.b[1] + e.n[1] * d] });

function seminary(p, f, drop) {
  const walls = edges(RING), [backWall, , , rightFront, , rightInner, middle, leftInner, , leftFront] = walls;
  const ground = (e, t, d = 0.4) => { const [x, z] = at(e, t); return p.ground(x + e.n[0] * d, z + e.n[1] * d); };
  const glass = { frame: SASH, bar: SASH, fw: 0.07, out: 0.015, thick: 0.016, bars: [3, 5], depth: 0.17, lit: 0.42 };
  /** One window with many panes and a heavier cross in the middle; it is shorter, or left out, where the hill rises past it. */
  const pane = (F, t, y, w = 1.42, h = HIGH, o = {}) => {
    const g = ground(F.e, t) + 0.55, sill = Math.max(y, g), H = y + h - sill;
    if (H < 1.1) return false;
    F.window(t, sill, w, H, { ...glass, ...o });
    if (w > 1) { const P = onto(...at(F.e, t), F.e.n), d = (o.proud ?? 0) - (o.depth ?? glass.depth) + 0.05, N = [F.e.n[0], 0, F.e.n[1]]; f.fine.quad(SASH, P(-0.055, sill, d), P(0.055, sill, d), P(0.055, sill + H, d), P(-0.055, sill + H, d), N); f.fine.quad(SASH, P(-w / 2, sill + H / 2 - 0.05, d), P(w / 2, sill + H / 2 - 0.05, d), P(w / 2, sill + H / 2 + 0.05, d), P(-w / 2, sill + H / 2 + 0.05, d), N); }
    F.block(t, w + 0.24, sill - 0.14, sill - 0.05, 0.1, TRIM);
    return true;
  };
  /** Joints of the foot, from the ground up, and a string course on top. */
  const foot = (F) => { const ys = []; for (let y = FOOT_TOP - 0.42; y > -drop && y > -4; y -= 0.42) ys.push(y); F.lines(ys, 0.035, GROOVE); };
  const door = (F, t, y, w = 1.5, h = 2.5) => { F.window(t, y, w, h, { glass: LEAF, bar: LEAF, door: true, panes: true, bars: [1, 2], arch: 0.4, frame: TRIM, fw: 0.2, out: 0.08 }); F.block(t, w + 0.7, y - 1.6, y, 1, STAIR); };
  const flatStrip = (F, t, y0, y1, w = 0.72) => F.block(t, w, y0, y1, 0.05, TRIM);
  /** Round gable standing on the eaves: `half` wide, straight up to `side`, then an arch to `top`; its cornice is broken in the middle. */
  const round = (e, t, eave, half, side, top, gap) => {
    const m = moved(e, 0.56);
    gable(f, m, t, eave, [[0, half], [side, half], ...curve(side, half - 0.04, top, 0.03, 1, 9)], WALL, TRIM, SHEET, 2.4);
    const w = half - gap; for (const s of [-1, 1]) { const q = at(m, t + s * (gap + w / 2)); f.block(...q, ...e.n, w, eave + side - 0.24, eave + side - 0.08, 0.24, TRIM); f.block(...q, ...e.n, w, eave + side - 0.08, eave + side + 0.03, 0.34, TRIM); }
    // Black sheet laid over the arch, as wide as the wall is thick.
    const P = onto(...at(m, t), e.n), K = 14, q = (i, r) => { const a = (i / K) * Math.PI; return [Math.cos(a) * (half - 0.04 + r), eave + side + Math.sin(a) * (top - side + r)]; };
    for (let i = 0; i < K; i++) { const [a, b, c, d] = [q(i, 0), q(i + 1, 0), q(i + 1, 0.09), q(i, 0.09)], u = c[0] + d[0]; f.quad(SHEET, P(...a, 0.24), P(...b, 0.24), P(...c, 0.24), P(...d, 0.24), [e.n[0], 0, e.n[1]]); f.quad(SHEET, P(...c, 0.24), P(...d, 0.24), P(...d, -0.6), P(...c, -0.6), [e.n[1] * u, 1, -e.n[0] * u]); }
    return m;
  };

  // Walls: the high middle with its towers, then the wings, which reach further back.
  f.walls(RING, -drop, FOOT_TOP, FOOT); f.walls(RING, FOOT_TOP, EAVE, WALL);
  for (const w of WINGS) { f.walls(box(w, 0), -drop, FOOT_TOP, FOOT); f.walls(box(w, 0), FOOT_TOP, LOW, WALL); }
  for (const r of [RING, ...WINGS.map((w) => box(w, 0))]) {
    f.band(r, FOOT_TOP - 0.06, FOOT_TOP + 0.14, 0.12, TRIM);
    f.band(r, LOW - 0.52, LOW - 0.42, 0.06, TRIM); f.band(r, LOW - 0.26, LOW - 0.12, 0.16, TRIM); f.band(r, LOW - 0.12, LOW + 0.02, 0.32, TRIM);
  }
  f.band(RING, EAVE - 0.86, EAVE - 0.78, 0.05, TRIM); f.band(RING, EAVE - 0.4, EAVE - 0.24, 0.16, TRIM); f.band(RING, EAVE - 0.24, EAVE - 0.08, 0.34, TRIM); f.band(RING, EAVE - 0.08, EAVE + 0.02, 0.5, SHEET);

  // Roofs in two slopes with a strip of black sheet at the break.
  const roof = (r, eave, inset, rise, end, top) => {
    f.slope(box(r, -0.52), box(r, 0.05), eave, eave + 0.5, TILE); f.slope(box(r, 0.05), box(r, inset), eave + 0.5, eave + rise, TILE);
    f.walls(box(r, inset - 0.05), eave + rise - 0.03, eave + rise + 0.32, SHEET); f.slope(box(r, inset - 0.28), box(r, end), eave + rise + 0.3, eave + top, TILE);
  };
  const main = [L0, R1, BACK, 0]; roof(main, EAVE, 1.35, 3.05, 8.09, 9);
  for (const [i, w] of WINGS.entries()) { f.band(box(w, 0), LOW - 0.03, LOW + 0.03, 0.5, SHEET); roof(w, LOW, 1.2, 2.65, 6.54, 5.9 - i * 0.05); }
  p.limb([L0 + 8.1, EAVE + 9, BACK / 2], [R1 - 8.1, EAVE + 9, BACK / 2], 0.13, 0.13, TILE, 6);
  for (const [x0, x1, z0, z1] of WINGS) p.limb([(x0 + x1) / 2, LOW + 5.87, z0 + 6.5], [(x0 + x1) / 2, LOW + 5.87, z1 - 6.5], 0.13, 0.13, TILE, 6);

  // The tower hoods: steep and slightly hollow, a black strip, a flatter cap. A plain gable stands on the front of each.
  for (const [x0, x1, z] of [[L0, L1, L2], [R0, R1, R2]]) {
    const q = [x0, x1, z - 7, z], c = (x0 + x1) / 2, d = 1.05;
    f.slope(octagon(q, -0.5, CUT), octagon(q, 0.12, 0.8), EAVE, EAVE + 0.55, TILE); f.slope(octagon(q, 0.12, 0.8), octagon(q, d, 0.4), EAVE + 0.55, EAVE + 2.95, TILE);
    f.walls(octagon(q, d - 0.05, 0.4), EAVE + 2.9, EAVE + 3.28, SHEET); f.band(octagon(q, d - 0.05, 0.4), EAVE + 3.2, EAVE + 3.28, 0.22, SHEET);
    f.slope(octagon(q, d - 0.3, 0.4), octagon(q, (x1 - x0) / 2 - 0.42, 0.1), EAVE + 3.28, EAVE + 5.7, TILE);
    p.box(0.95, 0.12, 1.05, SHEET, c, EAVE + 5.72, z - 3.5); p.lathe([[0.42, 0], [0.12, 0.28], [0.03, 0.55]], 8, SHEET, c, EAVE + 5.75, z - 3.5);
    f.pediment(c, z + 0.32, 0, 1, x1 - x0 - 2 * CUT - 0.5, EAVE + 0.08, 1.6, 1.6, WALL, TRIM, SHEET, 0.2);
  }

  // The front between the towers.
  const M = front(f, middle), m = middle.len / 2, axes = [-6, -3.57, 0, 3.57, 6];
  for (const y of ROWS) for (const a of axes) pane(M, m + a, y);
  for (const a of [-7.45, -2.3, 2.3, 7.45]) { flatStrip(M, m + a, LOW + 0.05, EAVE - 0.86); flatStrip(M, m + a, FOOT_TOP + 0.14, LOW - 0.52); }
  for (const a of [-4.8, 4.8]) for (const y of [ROWS[3], ROWS[2]]) flatStrip(M, m + a, y - 0.1, y + HIGH + 0.1, 0.5);
  M.window(m, TERRACE + 0.05, 1.5, 2.45, { glass: LEAF, bar: LEAF, door: true, panes: true, bars: [1, 2], arch: 0.75, frame: TRIM, fw: 0.2, out: 0.06 });
  for (const s of [-1, 1]) M.window(m + s * 1.75, 0.15, 0.7, 1.3, { ...glass, bars: [1, 2] });
  for (const s of [-1, 1]) M.window(m + s * 6, 1.05, 1.05, 1.35, { ...glass, arch: 0.4, bars: [1, 2] });
  foot(M);
  for (const t of [0.22, middle.len - 0.22]) M.drain(t, -1.5, EAVE - 0.4, PIPE, 0.1);

  // The gable with the clock, a little louvred box on its top.
  const top = round(middle, m, EAVE, 2.65, 1.3, 3.15, 0.95), C = onto(...at(top, m), middle.n), N = [middle.n[0], 0, middle.n[1]], cy = EAVE + 1.32;
  plate(f, C, N, 0, cy, 0.84, 0.84, 0.05, TRIM, 28); plate(f, C, N, 0, cy, 0.68, 0.68, 0.08, DIAL, 28); plate(f, C, N, 0, cy - 1.02, 0.62, 0.16, 0.06, TRIM, 12);
  const mark = (a, r0, r1, w, d) => { const s = Math.sin(a), c = Math.cos(a), q = (r, o) => C(-(s * r + c * o), cy + c * r - s * o, d); f.quad(FIGURE, q(r0, -w), q(r0, w), q(r1, w), q(r1, -w), N); };
  for (let i = 0; i < 12; i++) mark((i / 12) * Math.PI * 2, 0.47, 0.62, i % 3 ? 0.022 : 0.038, 0.1);
  mark(5.02, -0.1, 0.36, 0.032, 0.115); mark(4.6, -0.12, 0.55, 0.022, 0.13);
  { const [x, z] = at(middle, m); p.box(0.55, 0.62, 0.5, SHEET, x, EAVE + 3.42, z + 0.2); p.box(0.75, 0.08, 0.7, SHEET, x, EAVE + 3.76, z + 0.2); }

  // The towers: one window to each landing, two small ones in the foot, the main doors in the sides that face each other.
  for (const e of [leftFront, rightFront]) {
    const F = front(f, e), t = e.len / 2;
    for (const y of IN_TOWER) pane(F, t, y, 1.42, y > 14 ? HIGH : 2.42);
    { const P = onto(...at(e, t), e.n); plate(f, P, [e.n[0], 0, e.n[1]], 0, IN_TOWER[0] - 0.36, 0.5, 0.24, 0.05, TRIM, 10); }
    for (const s of [-1, 1]) { pane(F, t + s * 1.05, 0.75, 0.62, 1.25, { bars: [1, 2] }); flatStrip(F, t + s * (e.len / 2 - 0.3), LOW + 0.05, EAVE - 0.86, 0.5); flatStrip(F, t + s * (e.len / 2 - 0.3), FOOT_TOP + 0.14, LOW - 0.52, 0.5); }
    foot(F);
  }
  for (const e of walls) if (e.len < 2) foot(front(f, e));
  const step = (FLIGHT[1] - FLIGHT[0]) / 10, rise = 0.16, land = TERRACE + 10 * rise;
  for (const [e, s] of [[leftInner, -1], [rightInner, 1]]) {
    const F = front(f, e), t = e.a[1] < e.b[1] ? 0.85 : e.len - 0.85, X = s < 0 ? L1 : R0;
    door(F, t, land, 1.35, 2.35); foot(F); if (e.len > 3.5) pane(F, e.len - t + (t < 1 ? -0.2 : 0.2), IN_TOWER[2], 0.9, HIGH, { bars: [1, 5] });
    // Ten steps up along the front to a landing before the door, with an iron rail.
    for (let i = 0; i < 10; i++) { const x0 = s * (FLIGHT[0] + i * step), y = TERRACE + (i + 1) * rise; f.walls(rect(Math.min(x0, X), Math.max(x0, X), 0, DEEP), y - rise, y, STAIR); f.quad(STAIR, [x0, y, 0], [x0 + s * (i < 9 ? step : 0) + (i < 9 ? 0 : X - x0), y, 0], [x0 + (i < 9 ? s * step : X - x0), y, DEEP], [x0, y, DEEP], [0, 1, 0]); }
    f.walls(rect(Math.min(s * FLIGHT[0], X), Math.max(s * FLIGHT[0], X), 0, DEEP), -drop, TERRACE, STAIR);
    const z = DEEP - 0.1, hand = [[FLIGHT[0], TERRACE + rise], [FLIGHT[1], land], [Math.abs(X) - 0.05, land]];
    for (const h of [0.95, 0.5]) for (let i = 0; i < 2; i++) p.limb([s * hand[i][0], hand[i][1] + h, z], [s * hand[i + 1][0], hand[i + 1][1] + h, z], h > 0.6 ? 0.028 : 0.014, h > 0.6 ? 0.028 : 0.014, RAIL, 5);
    for (let i = 0; i <= 5; i++) { const x = FLIGHT[0] + ((Math.abs(X) - 0.05 - FLIGHT[0]) * i) / 5, y = Math.min(land, TERRACE + rise + ((x - FLIGHT[0]) / (FLIGHT[1] - FLIGHT[0])) * (land - TERRACE - rise)); p.limb([s * x, y - 0.1, z], [s * x, y + 0.95, z], 0.018, 0.018, RAIL, 4); }
    for (const x of [FLIGHT[0], Math.abs(X) - 0.3]) p.bare([s * x, -0.2], [s * (x + 0.5), -0.2], [s * (x + 0.5), DEEP + 0.3], [s * x, DEEP + 0.3]);
  }

  // The wings: three floors of windows and round roof windows.
  WINGS.forEach((w, k) => {
    const [north, east, south, west] = edges(box(w, 0)), outer = k ? east : west, side = k ? 1 : -1;
    const floors = (F, ts, from = 0) => { for (const y of ROWS.slice(from, 3)) for (const t of ts) pane(F, t, y); };
    const roofWindow = (e, t) => { const q = round(e, t, LOW, 1.4, 2.15, 3.3, 0.85), F = front(f, q); F.window(t, LOW + 0.65, 1.35, 1.65, { ...glass, depth: 0, proud: 0.05, out: 0.03, bars: [3, 3] }); };
    { const F = front(f, south), T = (x) => Math.abs(x - south.a[0]); floors(F, (k ? [16.4, 18.4, 20.4] : [-15.9, -18.4, -20.9]).map(T)); for (const x of k ? [16.4, 18.4, 20.4] : [-18.4, -20.9]) pane(F, T(x), 0.75, 0.9, 1.3, { bars: [1, 2] }); roofWindow(south, T(k ? 18.2 : -18.4)); foot(F); F.drain(T(side * (k ? 15.5 : 14.8)), ground(south, T(side * 15.5)), LOW - 0.3, PIPE, 0.1); }
    { const F = front(f, outer), n = 7, ts = Array.from({ length: n }, (_, i) => (outer.len * (i + 0.5)) / n); floors(F, ts); for (const t of ts) pane(F, t, 0.75, 0.9, 1.3, { bars: [1, 2] }); for (const i of [1, 3, 5]) roofWindow(outer, ts[i]); for (const i of [2, 5]) flatStrip(F, (outer.len * i) / n, FOOT_TOP + 0.14, LOW - 0.52, 0.6); foot(F); for (const t of [0.4, outer.len - 0.4]) F.drain(t, ground(outer, t), LOW - 0.3, PIPE, 0.1); }
    { const F = front(f, north), x = k ? 15.5 : -15.8, t = Math.abs(x - north.a[0]); door(F, t, ground(north, t, 0.8) + 0.12, 1.6, 2.5); F.keep(t - 1.2, t + 1.2, 0, 9); for (const s of [-4.4, -2.3, 2.3, 4.4]) for (const y of ROWS.slice(1, 3)) pane(F, t + s, y); pane(F, t, ROWS[2]); roofWindow(north, t); foot(F); }
    { const e = k ? west : east, F = front(f, e), t = Math.abs((k ? -19 : -18.5) - e.a[1]); for (const y of ROWS.slice(1, 3)) pane(F, t, y); foot(F); }
  });
  // The back between them.
  { const F = front(f, backWall), T = (x) => Math.abs(x - backWall.a[0]); for (const y of ROWS) for (const x of [-8.2, -5.2, -2.1, 1, 4.1, 7.1]) pane(F, T(x), y); for (const x of [-6.7, -0.55, 5.6]) flatStrip(F, T(x), FOOT_TOP + 0.14, LOW - 0.52, 0.6); foot(F); F.drain(T(-9.7), ground(backWall, T(-9.7)), EAVE - 0.4, PIPE, 0.1); F.drain(T(8.6), ground(backWall, T(8.6)), EAVE - 0.4, PIPE, 0.1); }

  // Chimneys clad in black sheet behind the towers.
  for (const [x, z] of [[-15.6, -4.5], [16.4, -4.5], [-4, -10.5]]) f.chimney(x, z, LOW + 4, x > -5 && x < 5 ? EAVE + 9.8 : EAVE + 4.4, 1.5, 0.9, SHEET);
}
