// Masthuggskyrkan (Sigfrid Ericson, 1914) without its tower's hood: a tall nave under one steep tiled roof, the southern wing with rough stone in its foot,
// a choir under flat facets of tiles, the tower standing in the nave's northern side, behind it a wall with teeth between low roofs, the parish house with
// a white cross on its gable and a small brick bell turret, and the gatehouse of rough stone in the wall of the yard.
// The outline is the map's. Heights, roofs and the tower's place were fitted to two photographs (from the south-west and from the river) and checked in a
// third from the east and in the city's aerial photos; what they show is written down in docs/reference/landmarks-from-above.md.
// Guesses: the doors, the windows of the parish house but for its western gable, the wing north of the choir and its walls.
import { C, paint } from '../../core/landmark-kit.js';
import { buildMasthuggTower } from './masthugg-tower.js';

const TILE = paint('#8d5843', 'tile'), DARK_TILE = paint('#7a4a3b', 'tile'), CHOIR = paint('#9c5f42', 'tile'), COPPER = paint('#6b8076', 'copper'), WHITE = '#e4e2da', DOOR = paint('#3d3029', 'wood'), STONE = '#a39d8f';
export const GATE = { x: -28, z: -26.5, w: 6, d: 2.8, pass: 2.7 }; // the gatehouse, in the church's own metres: one rides through

/** Everything of the church below the hood. `b` = how deep the walls go, `face` and `bracket` are landmarks-city's. */
export function buildMasthuggChurch(THREE, p, b, { face, bracket, PANE }) {
  /** Arched window with thin white bars; `n` panes across. */
  const light = (x, z, nx, nz, y, w, h, n = 2, arched = true) => {
    p.window(x, z, nx, nz, y, w, h, arched, PANE, 0.06, C.brickDark);
    const f = face(p, x, z, nx, nz), r = arched ? w / 2 : 0, top = (u) => y + h - r + Math.sqrt(Math.max(0, r * r - u * u));
    for (let i = 0; i <= n; i++) { const u = ((i / n) * 2 - 1) * (w / 2 - 0.04), t = top(u); f.box(u, (y + t) / 2, 0.1, 0.07, t - y, 0.08, WHITE); }
    for (let v = y + 0.03; v < y + h - 0.1; v += 0.62) { const q = v < y + h - r ? w / 2 : Math.sqrt(Math.max(0, r * r - (v - y - h + r) ** 2)); f.box(0, v, 0.1, 2 * q, 0.06, 0.08, WHITE); }
  };
  /** A roof or wall face with three or four corners, seen from both sides. */
  const sheet = (hex, ...q) => { const t = []; for (let i = 1; i + 1 < q.length; i++) t.push(...q[0], ...q[i], ...q[i + 1], ...q[0], ...q[i + 1], ...q[i]); p.tris(t, hex); };
  const hall = (x0, x1, z0, z1, eave, ridge, along, foot, roof = TILE) => {
    p.block(x0, x1, b, foot, z0 - 0.12, z1 + 0.12, C.rubbleDark); p.gable(x0, x1, z0, z1, foot, eave, ridge, along, C.brick, roof);
    const X = along === 'x', [v0, v1] = X ? [z0, z1] : [x0, x1], m = (v0 + v1) / 2; // the roof lies a little above the gable: bricks close the gap
    for (const u of X ? [x0 - 0.02, x1 + 0.02] : [z0 - 0.02, z1 + 0.02]) for (const v of [v0, v1]) { const q = (y, w) => (X ? [u, y, w] : [w, y, u]); sheet(C.brickDark, q(eave - 0.2, v), q(ridge - 0.2, m), q(ridge + 0.1, m), q(eave + 0.1, v)); }
  };
  /** Ridge tiles from a to b. */
  const crest = (a, c, hex = DARK_TILE) => p.limb(a, c, 0.14, 0.14, hex, 5);

  // The nave.
  hall(-32.9, 7.3, -8.2, 10.9, 5.92, 18.9, 'x', 0.3); crest([-33.3, 19.05, 1.35], [7.7, 19.05, 1.35]);
  const west = face(p, -32.9, 1.35, -1, 0);
  light(-32.9, 1.35, -1, 0, 5.5, 1.85, 6.1, 4);
  for (let u = -8.4; u <= 8.4; u += 0.6) if (Math.abs(u) > 1.6) west.box(u, 4.7, 0.04, 0.26, 0.26, 0.08, STONE); // a row of pale stones
  for (const u of [-6.1, 6.1]) light(-32.9, 1.35 + u, -1, 0, 2.1, 0.75, 0.95, 1, false);
  { // the western door under a hood of tiles with a white lattice in its cheek
    const x = -32.9, z = 1.35, w = 1.9, d = 1.7;
    p.window(x, z, -1, 0, p.ground(x - 0.4, z) - 0.05, 1.9, 2.75, true, DOOR, 0.05, C.brickDark);
    sheet(DARK_TILE, [x, 4.5, z - 0.5], [x, 4.5, z + 0.5], [x - d, 2.45, z + w], [x - d, 2.45, z - w]);
    for (const s of [-1, 1]) {
      sheet(DARK_TILE, [x, 4.5, z + s * 0.5], [x - d, 2.45, z + s * w], [x, 2.45, z + s * (w + 0.35)]);
      p.limb([x, 2.3, z + s * w], [x - d + 0.1, 2.3, z + s * w], 0.07, 0.07, WHITE, 4);
      p.limb([x - 0.05, 1.2, z + s * w], [x - d + 0.25, 2.3, z + s * w], 0.07, 0.07, DOOR, 4);
    }
    p.limb([x - d + 0.05, 2.36, z - w], [x - d + 0.05, 2.36, z + w], 0.08, 0.08, DOOR, 4);
  }
  for (const x of [-21.5, -16.3, -11.2]) for (const s of [-1, 1]) { const z = s < 0 ? -8.2 : 10.9; light(x, z, 0, s, 1.4, 1.15, 2.9); face(p, x, z, 0, s).box(0, 1.28, 0.14, 1.7, 0.16, 0.4, C.granite); }
  for (const [x0, x1, s] of [[-32.9, -7, 1], [-32.9, -6.3, -1]]) { const w = x1 - x0, f = face(p, (x0 + x1) / 2, s < 0 ? -8.2 : 10.9, 0, s); f.gutter(w + 0.6, 5.45, 0.5); for (const q of [-1, 0.2]) f.pipe((w / 2 - 0.4) * q * s, 5.4, b, 0.3); }

  // Two porches: the southern one with a lamp on either side of its door, a small one to the yard.
  for (const [x, half, z0, z1, s, top] of [[-26.1, 2.3, 10.9, 12.5, 1, 5.35], [-28.7, 2, -9.9, -8.2, -1, 4.9]]) {
    hall(x - half, x + half, z0, z1, 2.05, top, 'z', 0.1); const z = s > 0 ? z1 : z0, g = p.ground(x, z + s * 0.5);
    p.window(x, z, 0, s, g - 0.05, 1.7, 2.75, true, STONE, 0.03, C.brickDark); p.window(x, z, 0, s, g - 0.05, 1.7, 2.05, false, DOOR, 0.06);
    if (s > 0) for (const u of [-1.5, 1.5]) bracket(p, 'Masthuggskyrkan', x, z, 0, s, u, 1.75);
  }

  // The southern wing: rough stone in its foot, which ends in a ragged line, and one tall window.
  hall(-7, 6.6, 3.9, 19.2, 6.25, 14.8, 'z', 1.6, DARK_TILE); crest([-0.2, 14.95, 4], [-0.2, 14.95, 19.6]);
  const south = face(p, -0.2, 19.2, 0, 1); light(-0.2, 19.2, 0, 1, 5, 1.65, 4.3, 4);
  for (let i = 0; i < 46; i++) { const h = ((i * 37) % 23) / 23, u = -6.4 + ((i * 29) % 46) * 0.284, y = 1.7 + (i % 7) * 0.44 + h * 0.2, w = 0.5 + 0.5 * h; if (y > 3.6 && h < 0.35) continue; south.box(u, y, 0.01, w, 0.38, 0.1, i % 3 ? C.rubbleDark : C.rubble); }

  // The choir: a short ridge out of the gable and flat facets round its end; north of it a low wing, south of it a small round turret.
  const E = [[7.3, -4.6], [13.3, -3.2], [15.5, -1], [16, 1], [15.5, 3.4], [12.3, 6.7], [7.3, 7.2]], top = 12.2, eave = 5, tip = [10.4, top, 1.2];
  p.prism([...E].reverse(), b, 1.9, C.rubbleDark, C.rubbleDark); p.prism([...E].reverse(), 1.9, eave + 0.1, C.brick, C.brick);
  const O = E.map(([x, z], i) => [x + (i && i < 6 ? 0.35 : 0), eave - 0.1, z + (i < 3 ? -0.35 : i > 3 ? 0.35 : 0)]), back = [7.3, top, 1.2];
  sheet(CHOIR, back, tip, O[1], O[0]); sheet(CHOIR, back, tip, O[5], O[6]); for (let i = 1; i < 5; i++) { sheet(CHOIR, tip, O[i], O[i + 1]); crest(tip, O[i], CHOIR); } crest(tip, O[5], CHOIR); crest(back, tip, CHOIR);
  for (const [i, k] of [[2, 1], [3, 1], [4, 0.9]]) { const [u, v] = [E[i], E[i + 1]], l = Math.hypot(v[0] - u[0], v[1] - u[1]), m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; light(...m, (v[1] - u[1]) / l, -(v[0] - u[0]) / l, 2.35, 0.8, 2 * k, 1); }
  hall(5, 13.3, -11, -4.6, 4.7, 8, 'x', 1.9); light(13.3, -7.8, 1, 0, 2.6, 0.8, 1.7, 1);
  p.block(6.6, 11, b, 3.4, 6.8, 11, C.brick); sheet(TILE, [6.6, 4.6, 6.7], [11.2, 4.6, 6.7], [11.2, 3.35, 11.1], [6.6, 3.35, 11.1]); sheet(C.brick, [11, 3.35, 6.75], [11, 4.55, 6.75], [11, 3.35, 11]);
  p.cyl(2.2, 2.2, 1.4 - b, 14, C.rubbleDark, 9, (1.4 + b) / 2, 11.6); p.cyl(2.1, 2.1, 1.8, 14, C.brick, 9, 2.3, 11.6); p.cyl(0.05, 2.45, 2.3, 10, CHOIR, 9, 4.35, 11.6);
  for (const a of [-0.5, 0.35, 1.2]) light(9 + Math.sin(a + 0.6) * 2.08, 11.6 + Math.cos(a + 0.6) * 2.08, Math.sin(a + 0.6), Math.cos(a + 0.6), 1.7, 0.5, 1.2, 1);

  // The tower stands half in the nave: a small copper roof sheds the water between them.
  const tz = -10.8, tx = -0.25; buildMasthuggTower(THREE, p, b, tx, tz);
  { const z = -4.9, on = (y) => 1.35 - (18.9 - y) / 1.36, r = 17.2, h = 5.9; for (const s of [-1, 1]) { const y = 18.9 - (1.35 - z) * 1.36 + 0.16; sheet(COPPER, [tx, r, z - 0.3], [tx, r + 0.05, on(r)], [tx + s * h, y, z - 0.3]); } }
  { // a round window low in the western face
    const x = tx - 6.03, z = -11.5; p.disc(1, WHITE, x, 6.3, z, -1, 0, 0.05); p.disc(0.88, PANE, x, 6.3, z, -1, 0, 0.07);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI, c = Math.cos(a) * 0.9, s = Math.sin(a) * 0.9; p.limb([x - 0.1, 6.3 - s, z - c], [x - 0.1, 6.3 + s, z + c], 0.035, 0.035, WHITE, 4); }
    for (let i = 0; i < 12; i++) { const a = (i / 6) * Math.PI, e = ((i + 1) / 6) * Math.PI, q = (v) => [x - 0.1, 6.3 + Math.sin(v) * 0.5, z + Math.cos(v) * 0.5]; p.limb(q(a), q(e), 0.03, 0.03, WHITE, 4); }
  }

  // Between tower and parish house: a wall with teeth, three small windows in it, and a low roof on either side.
  const z0 = -23.3, z1 = tz - 5.7;
  p.block(-6.3, 6.1, b, 1.9, z0, z1, C.rubbleDark); p.block(-6.25, 6.05, 1.9, 3.3, z0, z1, C.brick); p.block(-1.5, -0.7, 3, 10.1, -28.6, z1, C.brick);
  for (let z = -28.1; z < z1 - 0.4; z += 1.62) p.block(-1.5, -0.7, 10.1, 10.65, z, Math.min(z + 1.05, z1), C.brickDark);
  sheet(DARK_TILE, [-1.5, 7.7, -28.6], [-1.5, 7.7, z1], [-6.65, 2.95, z1], [-6.65, 2.95, -23]); sheet(DARK_TILE, [-0.7, 7.7, -28.6], [-0.7, 7.7, z1], [6.45, 2.95, z1], [6.45, 2.95, -23]);
  for (const z of [-24.9, -21.6, -18.7]) light(-1.5, z, -1, 0, 8, 0.62, 0.8, 1, false);
  for (const z of [-21, -18.7]) { light(-6.25, z, -1, 0, 1.4, 0.9, 1.3, 1, false); light(6.05, z, 1, 0, 2, 0.8, 0.8, 1, false); }

  // The parish house. Its western gable: a white cross, small lights and round-headed windows over a foot of rough stone, a door.
  hall(-8.1, 13.6, -35.4, -23, 3.62, 10.6, 'x', 1.2); crest([-8.5, 10.75, -29.2], [14, 10.75, -29.2]);
  const g = face(p, -8.1, -29.4, -1, 0), white = (u, y, w, h) => g.box(u, y, 0.06, w, h, 0.07, WHITE);
  for (const u of [-3.8, -1.9, 0, 1.9]) { light(-8.1, -29.4 + u, -1, 0, 1.4, 1.35, 1.35, 4); white(u, 3.4, 0.24, 0.3); }
  white(0, 7.7, 0.09, 4.4); white(0, 8.5, 2, 0.09); for (const u of [-0.36, 0.36]) p.disc(0.22, WHITE, -8.1, 9.05, -29.4 + u, -1, 0, 0.08);
  { const t = [], q = (u, y) => [-8.2, y, -29.4 + u]; for (let i = -4; i <= 4; i++) { const u = i * 0.3; if (i) t.push(...q(u - 0.14, 7.82), ...q(u + 0.14, 7.82), ...q(u, 8.08)); } p.tris(t, WHITE); }
  { const z = -25.6, y = p.ground(-8.6, z); p.window(-8.1, z, -1, 0, y, 1.25, 2.9, true, DOOR, 0.14, C.brickDark); }
  light(13.6, -29.2, 1, 0, 6, 0.9, 1.1); for (const u of [-3.4, 3.4]) light(13.6, -29.2 + u, 1, 0, 2.35, 1, 1.1, 2, false);
  { const z = -29.2, y = p.ground(14.1, z); p.window(13.6, z, 1, 0, y, 1.5, 2.3, false, DOOR, 0.05, C.brickDark); }
  for (const x of [-5.5, -2.5, 6.5, 9, 11.5]) light(x, -35.4, 0, -1, 2.05, 1, 1, 2, false); for (const x of [8.4, 11]) light(x, -23, 0, 1, 2.2, 1, 1, 2, false);
  { // a short wing to the north under a hipped roof, no longer than the street beside it leaves room for
    const [x0, x1, m, zn] = [-0.2, 4.4, 2.1, -36.3], y = 3.2, r = 7.3; p.block(x0, x1, b, 1.4, zn, -35, C.rubbleDark); p.block(x0 + 0.05, x1 - 0.05, 1.4, y + 0.15, zn + 0.05, -35, C.brick);
    const a = [m, r, -33.7], c = [m, r, -30.9], [w, e] = [[x0 - 0.35, y, zn - 0.35], [x1 + 0.35, y, zn - 0.35]]; sheet(DARK_TILE, a, w, e); sheet(DARK_TILE, a, c, [x0 - 0.35, y, -33.7], w); sheet(DARK_TILE, a, c, [x1 + 0.35, y, -33.7], e); light(m, zn + 0.05, 0, -1, 1.75, 1.1, 1.1, 2, false);
  }
  { // the bell turret on the ridge
    const x = -0.9, z = -29.2; p.box(1.6, 3.4, 1.6, C.brick, x, 10.7, z); p.box(1.8, 0.16, 1.8, C.brickDark, x, 12.42, z); for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.box(0.34, 0.95, 0.34, C.brick, x + i * 0.55, 12.95, z + k * 0.55);
    p.box(1.5, 0.16, 1.5, C.brickDark, x, 13.48, z); p.cyl(0.06, 1.02, 0.75, 4, COPPER, x, 13.9, z); p.ball(0.28, C.bronzeDark, x, 12.95, z);
  }

  // The gatehouse: rough stone, a steep roof of tiles, an open passage.
  { const { x, z, w, d, pass } = GATE, h = w / 2, k = pass / 2, y = p.ground(x, z), ridge = y + 6.9, side = y + 3.1, R = 1.25; // R: the arch's centre above the ground
    for (const s of [-1, 1]) {
      p.block(Math.min(x + s * k, x + s * h), Math.max(x + s * k, x + s * h), y - 0.8, side, z - d / 2, z + d / 2, C.rubble);
      const f = (u, v) => [x + u, v, z + (s * d) / 2], up = (u) => side + ((ridge - side) * (h - Math.abs(u))) / h; // the gable over the arch
      sheet(C.rubble, f(-h, side), f(-k, side), f(-k, up(k))); sheet(C.rubble, f(h, side), f(k, side), f(k, up(k)));
      for (let i = 0; i < 10; i++) { const [a, c] = [i, i + 1].map((q) => (q / 10) * Math.PI).map((q) => [-Math.cos(q) * k, y + R + Math.sin(q) * k]); sheet(C.rubble, f(...a), f(...c), f(c[0], up(c[0])), f(a[0], up(a[0]))); sheet(C.granite, [x + a[0], a[1], z - d / 2], [x + c[0], c[1], z - d / 2], [x + c[0], c[1], z + d / 2], [x + a[0], a[1], z + d / 2]); }
      const o = (u, v, e) => [x + u, v, z + e * (d / 2 + 0.35)], q = 0.4, low = side - (q * (ridge - side)) / h + 0.12; sheet(s < 0 ? TILE : DARK_TILE, o(0, ridge + 0.12, -1), o(0, ridge + 0.12, 1), o(s * (h + q), low, 1), o(s * (h + q), low, -1));
    }
    crest([x, ridge + 0.15, z - d / 2 - 0.35], [x, ridge + 0.15, z + d / 2 + 0.35]);
  }
}
