// The telegraph house at Kaserntorget (Hans Hedlund, 1909-12, listed): rough granite below, dark brick above, a square stone tower with a clock,
// red glazed tiles and copper. Behind it round the yard the wings of the 1940s: grey towards the yard, red brick on pillars towards Hvitfeldtsgatan.
// Read off fourteen photographs of 2007 (docs/reference/otterhallan.md); outline and eaves from the city's base map.
// Local frame: (0, 0) = the corner of Kungsgatan and Kaserntorget, +x along Kungsgatan towards the east, +z along the square. Heights are written
// as metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { along, board, field, ledge, range, UP, DOWN } from './boards.js';
import { edges, lid, rect, threshold } from './facade.js';

const GRANITE = paint('#a29a8f', 'granite'), ROUGH = paint('#8f877d', 'rubble'), CUT = paint('#b4aa9c', 'ochre'), BRICK = paint('#6a5651', 'brick'), BAND = paint('#75605a', 'brick');
const RED = paint('#94695a', 'brick'), GREY = paint('#97938c', 'ochre'), FRAME = paint('#b1aba0', 0), TILE = paint('#86402f', 'tile'), COPPER = paint('#86ac9a', 'copper'), DARKCOPPER = paint('#5d7f70', 0);
const LOGGIA = paint('#2b2826', 0), PILLAR = paint('#77736d', 'granite'), SHADE = paint('#5a534d', 'ochre'), WHITE = paint('#d9d6cf', 0), OAK = paint('#4d3527', 'wood'), MAST = paint('#cdd0d1', 0), GRAVEL = paint('#77756f', 'roofing');

const SEA = 8, Y = (s) => s - SEA;
const W = -61.9, DEEP = 18.7; // the western end of the house along Kungsgatan, and its depth
const SIDE = [[0, 0], [-0.4, 70]]; // towards the square
const ROUND = range(7).map((i) => { const a = (Math.PI * i) / 12; return [-4.6 + 4.2 * Math.cos(a), 70 + 4.3 * Math.sin(a)]; }); // the round corner in the south
const TAIL = [...ROUND, [-11.4, 74.5], [-17.9, 69.8]];
const YARD = [[-35.6, DEEP], [-18.8, DEEP], [-18.8, 55.2], [-35, 43.2]];
const WING = [[W, 39.3], [-19.7, 72], [-18.1, 69.6], [-18.8, 55.2], [-35, 43.2]]; // the red wing
const TOWER = rect(-14.6, -5, 0, 9.2), SHAFT = rect(-13.6, -4.6, 9.2, DEEP);

const NORTH = board([0, 0], [-1, 0], [0, -1]), EAST = along({ a: SIDE[0], b: SIDE[1], len: Math.hypot(0.4, 70), n: [0.99998, 0.0057] });

function build(p, f, drop) {
  const foot = -drop;
  const wall = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, s0 === 0 ? foot : Y(s0), Y(s1), d);
  const course = (P, hex, t0, t1, s0, s1, d) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d);
  /** Lights between stone posts: `cols` side by side, `rows` above each other. */
  const lights = (P, t, s0, s1, w, cols, rows = 1, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s0), w, s1 - s0, { frame: CUT, fw: 0.2, out: 0.06, bars: [cols - 1, rows - 1], thick: 0.11, ...o }); };
  const arch = (P, t, w, o = {}) => lights(P, t, 12.3, 15.6, w, 4, 3, { arch: w * 0.4, thick: 0.06, fw: 0.28, ...o });
  const dots = (P, t, s) => { for (const [a, b] of [[-1.1, 0], [-0.6, 0.35], [0, 0.45], [0.6, 0.35], [1.1, 0]]) field(f, P, CUT, t + a - 0.09, t + a + 0.09, Y(s + b), Y(s + b + 0.18), 0.02); };

  // Both streets up to the second band of stone: a rough foot, granite, then brick.
  for (const [P, end] of [[NORTH, -W], [EAST, DEEP]]) {
    wall(P, ROUGH, 0, end, 0, 11.2); wall(P, GRANITE, 0, end, 11.2, 24.1);
    course(P, CUT, 0, end, 11.1, 11.35, 0.12); course(P, CUT, 0, end, 23.95, 24.25, 0.14);
    // The corner of the entrance: an open porch under a green canopy, a carved stone block over it, pale stone at the top.
    if (P === NORTH) lights(P, 3.2, 11.3, 15.6, 3.6, 1, 1, { arch: 1.5, glass: LOGGIA, depth: 1.6, fw: 0.3 }); else lights(P, 3.4, 9.05, 15.6, 3.6, 1, 1, { arch: 1.5, glass: LOGGIA, depth: 1.6, fw: 0.3 });
    lights(P, 3.2, 17.7, 20.3, 2.7, 3, 2); lights(P, 3.2, 21.7, 22.5, 1.9, 3);
    for (const t of [0.5, 4.8]) wall(P, CUT, t, t + 1.15, 17.9, 20.2, 0.05);
    ledge(f, P, DARKCOPPER, -1.5, 6.6, Y(17.05), Y(17.3), 1.5);
    for (const t of [0.35, 6.1]) ledge(f, P, DARKCOPPER, t - 0.09, t + 0.09, Y(15.9), Y(17.05), 0.9);
    wall(P, BRICK, 0, 4.9, 24.1, 27.5); wall(P, CUT, 0, 4.9, 27.5, 32.6);
    lights(P, 2.5, 28, 31.3, 3, 3, 2, { thick: 0.17 });
  }

  // Kungsgatan: the tower's bay, six bays between piers, a pavilion at the western end.
  wall(NORTH, BRICK, 4.9, 15, 24.1, 33);
  arch(NORTH, 9.9, 3.2); lights(NORTH, 9.9, 17.2, 19.3, 2.8, 3); lights(NORTH, 9.9, 20.4, 22.5, 2.8, 3); lights(NORTH, 9.9, 24.6, 26.2, 2.7, 3); dots(NORTH, 9.9, 27);
  lights(NORTH, 9.9, 29.7, 31.3, 4.7, 5, 1, { thick: 0.17 }); lights(NORTH, 9.9, 28.2, 29.5, 2.8, 3, 1, { thick: 0.17 });
  for (const [a, b] of [[12.4, 14.9], [17.6, 20.6], [24.6, 26.2]]) lights(NORTH, 14.5, a, b, 0.85, 1);
  wall(NORTH, BRICK, 15, 53, 24.1, 29.5); wall(NORTH, CUT, 15, 53, 29.5, 33.3);
  course(NORTH, CUT, 15, 53, 29.35, 29.6, 0.16);
  range(6).forEach((i) => {
    const t = 19.2 + 6.15 * i;
    arch(NORTH, t, 3.1); lights(NORTH, t, 17.2, 19.3, 2.7, 3); lights(NORTH, t, 20.4, 22.5, 2.7, 3); lights(NORTH, t, 24.6, 26.2, 2.7, 3); dots(NORTH, t, 27);
    lights(NORTH, t, 29.95, 31.5, 2.8, 3, 1, { thick: 0.17 });
    if (i) ledge(f, NORTH, CUT, t - 3.35, t - 2.8, Y(29.2), Y(33.9), 0.28);
  });
  wall(NORTH, BRICK, 53, -W, 24.1, 30.4); wall(NORTH, CUT, 53, -W, 30.4, 34.4); course(NORTH, CUT, 53, -W, 30.25, 30.5, 0.16);
  const [dx, , dz] = NORTH(55.2, 0, 0); lights(NORTH, 55.2, SEA + threshold(p, dx, dz, 0, -1, 1.5), 14.3, 1.5, 1, 1, { glass: OAK, door: true, planks: true, fw: 0.3 });
  for (const [a, b] of [[17.6, 20.6], [24.9, 26.3], [28.4, 29.6]]) for (const t of [55.6, 59]) lights(NORTH, t, a, b, 0.85, 1);
  for (const t of [15.6, 27.8, 40.1, 52.4]) { const [x, , z] = NORTH(t, 0, 0); f.block(x, z, 0, -1, 0.13, Y(11.4), Y(29.4), 0.14, DARKCOPPER); }

  // The square, the high part: porch, two bays, the southern one in pale stone at the top with a balcony below.
  wall(EAST, BRICK, 4.9, DEEP, 24.1, 28); wall(EAST, BRICK, 4.9, 13.4, 28, 32.6); wall(EAST, CUT, 13.4, DEEP, 28, 32.6);
  arch(EAST, 9, 2.9); lights(EAST, 9, 17.2, 19.3, 2.6, 3); lights(EAST, 9, 20.4, 22.5, 2.6, 3); lights(EAST, 9, 24.6, 26.4, 2.6, 4); lights(EAST, 9.1, 28.3, 31.1, 5.6, 6, 2, { thick: 0.17 });
  lights(EAST, 3, 25.6, 26.4, 1.5, 3);
  for (const [a, b] of [[12.4, 14.9], [19.4, 22.4], [24.6, 26.2]]) lights(EAST, 12.6, a, b, 0.8, 1);
  arch(EAST, 16, 2.6); lights(EAST, 16, 17.2, 22.6, 2.7, 3, 3); lights(EAST, 16, 24.6, 26.3, 2.6, 3); lights(EAST, 16, 28.4, 31.2, 2.8, 3, 2, { thick: 0.17 });
  course(EAST, CUT, 14.2, 17.8, 23.6, 24.4, 0.9);

  // The square, the long low part: nine bays between brick strips. The same bands run round the southern end.
  const low = (P, t0, t1) => {
    wall(P, ROUGH, t0, t1, 0, 11.6); wall(P, GRANITE, t0, t1, 11.6, 17.5); wall(P, BRICK, t0, t1, 17.5, 30);
    course(P, CUT, t0, t1, 11.5, 11.7, 0.1); course(P, CUT, t0, t1, 17.4, 17.6, 0.08); course(P, CUT, t0, t1, 27.35, 27.65, 0.22);
  };
  low(EAST, DEEP, 70);
  range(9).forEach((i) => {
    const t = 21.7 + 5.45 * i;
    lights(EAST, t, 12.7, 15.9, 2, 3, 2, { point: true, thick: 0.06, fw: 0.28 }); lights(EAST, t, 17.9, 19.2, 2.4, 3); lights(EAST, t, 20.5, 22, 2.4, 3);
    lights(EAST, t, 23.6, 26.8, 2.4, 3, 3); lights(EAST, t, 28.05, 29.4, 2.7, 3);
    lights(EAST, t, 9.4, 10.6, 1.3, 2);
    if (i) ledge(f, EAST, BAND, t - 3, t - 2.45, Y(17.6), Y(27.35), 0.13);
  });
  for (const e of edges(TAIL).slice(0, -1)) low(along(e), 0, e.len);
  const [, , , , , , SOUTH, CANT] = edges(TAIL).map(along); // the flat southern wall, 6.8 m, and the slanting one with the bay
  lights(SOUTH, 3.4, 23.6, 26.8, 3.3, 3, 3); lights(SOUTH, 3.4, 20.5, 22, 3.2, 3); lights(SOUTH, 3.4, 28.05, 29.4, 3.6, 4); lights(SOUTH, 3.4, 17.9, 19.2, 2.4, 3); lights(SOUTH, 3.4, 12.7, 15.9, 2, 3, 2, { point: true, thick: 0.06, fw: 0.28 });
  lights(CANT, 1.5, 23.6, 26.8, 2, 2, 3); lights(CANT, 6, 23.6, 26.8, 1.6, 2, 3); lights(CANT, 1.7, 28.05, 29.4, 2.2, 2); lights(CANT, 6, 28.05, 29.4, 1.5, 2); lights(CANT, 1.7, 12.7, 15.9, 1.9, 3, 2, { point: true, thick: 0.06, fw: 0.28 });
  for (const s of [18, 20.6]) lights(CANT, 6.6, s, s + 1.4, 0.8, 1);
  { // the round bay under its green hood
    const ring = range(7).map((i) => { const a = (Math.PI * i) / 6; return CANT(3.9 - 1.35 * Math.cos(a), 0, 1.1 * Math.sin(a)); }).map(([x, , z]) => [x, z]), mid = CANT(3.9, 0, 0.4);
    const turn = edges([...ring, [mid[0] - CANT.n[0], mid[2] - CANT.n[2]]]).slice(0, 6), inside = (e) => (e.n[0] * CANT.n[0] + e.n[1] * CANT.n[2] < -0.9);
    for (const e of turn) if (!inside(e)) { const P = along(e); wall(P, CUT, 0, e.len, 17.2, 22.6); for (const [a, b] of [[18.3, 19.7], [20.8, 22.1]]) if (e.len > 0.5) lights(P, e.len / 2, a, b, e.len - 0.22, 1, 1, { fw: 0.06, out: 0.03 }); wall(P, BRICK, 0, e.len, 19.9, 20.5, 0.03); }
    lid(f, ring, [mid[0], mid[2]], Y(17.2), CUT);
    const hood = p.grow(ring, 0.3); hood.forEach((a, i) => { const b = hood[i + 1]; if (!b) return; f.tri(COPPER, [a[0], Y(22.6), a[1]], [b[0], Y(22.6), b[1]], [mid[0], Y(23.5), mid[2]], UP); f.quad(DARKCOPPER, [a[0], Y(22.35), a[1]], [b[0], Y(22.35), b[1]], [b[0], Y(22.6), b[1]], [a[0], Y(22.6), a[1]], [CANT.n[0], 0, CANT.n[2]]); });
  }

  // Roofs: one steep and hipped over the high house, one along the square with a round end, copper over the wings.
  const tri = (hex, a, b, c, dir = UP) => f.tri(hex, a, b, c, dir), v = ([x, z], s) => [x, Y(s), z];
  f.hip(W + 0.2, -0.1, 0.35, DEEP, Y(32.65), Y(39.6), TILE, { over: 0, end: 9.5 });
  for (const [a, b] of [[EAST, DEEP], [NORTH, 4.9]]) ledge(f, a, DARKCOPPER, -0.3, b, Y(32.5), Y(32.75), 0.45);
  f.block(W / 2, 9.5, 0, 1, -W - 19, Y(39.45), Y(39.75), 0.5, COPPER); f.back(W / 2, 9.5, 0, 1, -W - 19, Y(39.45), Y(39.75), COPPER);
  wall(board([-18.8, DEEP], [1, 0], [0, 1]), BRICK, 0, 18.8, 29, 32.65); wall(board([W, DEEP], [1, 0], [0, 1]), BRICK, 0, 26.4, 31, 32.7); wall(board([-53, 0.35], [1, 0], [0, 1]), CUT, 0, 38, 32.5, 33.3);
  const eave = [[0.4, 18.5], [0.05, 70], ...p.grow(TAIL, 0.4).slice(1), [-19.2, 66]], tip = [-9.4, 64.5], top = [-9.4, 13];
  f.quad(TILE, v(eave[0], 30.1), v(eave[1], 30.1), v(tip, 36.3), v(top, 36.3), UP);
  for (let i = 1; i + 1 < eave.length; i++) { tri(TILE, v(eave[i], 30.1), v(eave[i + 1], 30.1), v(tip, 36.3)); }
  f.quad(TILE, v([-19.2, 66], 30.1), v([-19.2, DEEP], 30.1), v(top, 36.3), v(tip, 36.3), UP);
  ledge(f, EAST, DARKCOPPER, 18.5, 70, Y(29.85), Y(30.12), 0.42); for (const e of edges(TAIL).slice(0, -1)) ledge(f, along(e), DARKCOPPER, 0, e.len, Y(29.85), Y(30.12), 0.42);
  for (const z of [30, 52]) p.box(1.3, 1.9, 1.3, COPPER, -9.4, Y(36.6), z);
  p.box(1.5, 2, 1.5, COPPER, -9.4, Y(36.8), 63.5);
  // Copper dormers over the square, broad ones with slanting glass over Kungsgatan and the yard.
  for (let i = 0; i < 5; i++) f.dormer(-0.9, 6.6 + i * 2.45, 1, 0, Y(33), 1.25, 1.5, 1.6, DARKCOPPER, COPPER, { rise: 0.45, trim: 0.45, bars: [1, 1], frame: DARKCOPPER });
  const pane = paint('#5b6d74', 'pane');
  const loft = (x, z, nz) => { // a five-sided window that lies in the slope, glass between green frames
    const Q = (u, h, d) => [x + u, Y(33.2) + h, z + nz * d], N = [0, 0.5, nz], shape = [[-1.7, 0], [1.7, 0], [1.7, 1.3], [0, 2.5], [-1.7, 1.3]];
    for (const [s, hex, o] of [[1.14, COPPER, 0], [1, pane, 0.05]]) for (let i = 1; i < 4; i++) tri(hex, ...[shape[0], shape[i], shape[i + 1]].map(([u, h]) => Q(u * s, (h - 1.1) * s + 1.1, o - h * 0.35)), N);
    for (const u of [-0.85, 0, 0.85]) f.quad(WHITE, Q(u - 0.05, 0, 0.09), Q(u + 0.05, 0, 0.09), Q(u + 0.05, 2.5 - Math.abs(u) * 0.7, 0.09 - 0.35 * (2.5 - Math.abs(u) * 0.7)), Q(u - 0.05, 2.5 - Math.abs(u) * 0.7, 0.09 - 0.35 * (2.5 - Math.abs(u) * 0.7)), N);
    for (const s of [-1, 1]) { f.quad(COPPER, Q(s * 1.94, 0, 0), Q(s * 1.94, 1.33, -0.45), Q(s * 1.94, 1.33, -2.2), Q(s * 1.94, 0, -0.5), [s, 0, 0]); f.quad(COPPER, Q(s * 1.94, 1.33, -0.45), Q(0, 2.7, -0.9), Q(0, 2.7, -4), Q(s * 1.94, 1.33, -2.2), UP); }
  };
  range(6).forEach((i) => loft(-(19.2 + 6.15 * i), 1.1, -1)); for (const x of [-21.6, -27.2, -32.8]) loft(x, DEEP - 0.7, 1);

  // The tower over Kungsgatan, stone with slits and a clock, and the brick shaft with the mast behind it.
  f.walls(TOWER, Y(32.6), Y(43), CUT); f.band(TOWER, Y(32.9), Y(36.2), 0.22, CUT);
  for (const [x, z, nx, nz] of [[-9.8, 0, 0, -1], [-5, 4.6, 1, 0], [-14.6, 4.6, -1, 0]]) for (const u of [-0.55, 0, 0.55]) f.window(x + nz * u, z - nx * u, nx, nz, Y(38), 0.3, 3.4, { fw: 0.04, bars: [0, 0], glass: LOGGIA, depth: 0.25, door: false });
  f.clock(-9.8, -0.24, 0, -1, Y(35.3), 0.95); f.block(-9.8, 0, 0, -1, 2.6, Y(37.2), Y(37.6), 0.5, CUT);
  f.band(TOWER, Y(42.9), Y(43.5), 0.3, COPPER);
  { const r = p.grow(TOWER, 0.42), c = [-9.8, 4.6]; r.forEach((a, i) => tri(TILE, v(a, 43.5), v(r[(i + 1) % 4], 43.5), v(c, 47.9))); p.box(1.5, 1.5, 1.5, COPPER, c[0], Y(47.6), c[1]); p.box(1.8, 0.2, 1.8, DARKCOPPER, c[0], Y(48.4), c[1]); }
  f.walls(SHAFT, Y(29), Y(41), BRICK); f.band(SHAFT, Y(40.8), Y(41.1), 0.08, DARKCOPPER); lid(f, SHAFT, [-9.1, 14], Y(41), GRAVEL);
  p.box(4, 1.4, 0.9, FRAME, -8.6, Y(41.7), 17.4); p.box(3, 1.4, 0.9, FRAME, -6.8, Y(41.7), 10.4);
  { const c = [-10.6, 14], legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = ([a, b], s) => [c[0] + a * (0.75 - (s - 41) * 0.017), Y(s), c[1] + b * (0.75 - (s - 41) * 0.017)];
    legs.forEach((l, i) => { const m = legs[(i + 1) % 4]; p.limb(q(l, 41), q(l, 62), 0.05, 0.05, MAST, 4); for (let s = 41; s < 61; s += 2.5) { p.limb(q(l, s), q(m, s + 2.5), 0.025, 0.025, MAST, 3); p.limb(q(l, s + 2.5), q(m, s + 2.5), 0.025, 0.025, MAST, 3); } }); }
  // The pavilion's green collar and pointed roof.
  { const r = rect(W, -53, 0, 8.9), c = [(W - 53) / 2, 4.45]; f.walls(r, Y(32.6), Y(34.4), CUT); f.walls(p.grow(r, -0.5), Y(34.4), Y(35.6), COPPER); const g = p.grow(r, -0.1); g.forEach((a, i) => { const j = (i + 1) % 4, b = p.grow(r, -0.5); f.quad(COPPER, v(a, 34.4), v(g[j], 34.4), v(b[j], 34.7), v(b[i], 34.7), UP); tri(TILE, v(b[i], 35.6), v(b[j], 35.6), v(c, 39.6)); }); p.box(0.6, 0.9, 0.6, COPPER, c[0], Y(39.7), c[1]); }

  // The yard: brick with stone posts along the old houses, a round chimney, grey plaster in the west, red brick in the south.
  const [yn, ye, ys, yw] = edges(YARD).map((e) => along({ ...e, n: e.n.map((k) => -k) })), yard = edges(YARD).map((e) => e.len);
  const court = (P, len, hex, s) => { wall(P, ROUGH, 0, len, 0, 11.4); wall(P, hex, 0, len, 11.4, s); };
  court(yn, yard[0], BRICK, 29.6); wall(yn, CUT, 0, yard[0], 29.6, 32.7);
  for (const t of [3, 8.6, 14.2]) { lights(yn, t, 11.9, 14.6, 3.2, 4, 2, { arch: 1, thick: 0.06 }); lights(yn, t, 17.4, 19, 2.4, 3); lights(yn, t, 20.6, 22.2, 2.4, 3); lights(yn, t, 24.4, 26, 2.4, 3); lights(yn, t, 30, 31.3, 2.8, 3, 1, { thick: 0.17 }); }
  court(ye, yard[1], BRICK, 30);
  range(7).forEach((i) => { const t = 3.4 + 5 * i; for (const [a, b, r] of [[12.4, 14.4, 2], [17.4, 19, 1], [20.4, 22, 1], [23.6, 26.6, 3], [27.9, 29.2, 1]]) lights(ye, t, a, b, 2.5, 3, r); });
  const chimney = range(10).map((i) => { const a = (Math.PI * i) / 5; return [-24.4 + 0.85 * Math.cos(a), DEEP + 0.7 + 0.85 * Math.sin(a)]; });
  f.walls(chimney, foot, Y(37.4), BRICK); f.walls(p.grow(chimney, 0.06), Y(37.4), Y(43.6), CUT); f.band(chimney, Y(43.3), Y(43.7), 0.14, CUT); lid(f, p.grow(chimney, 0.06), [-24.4, DEEP + 0.7], Y(43.6), LOGGIA);
  court(yw, yard[3], GREY, 31.6);
  range(6).forEach((i) => range(5).forEach((k) => lights(yw, 2.8 + 3.7 * i, 12.9 + 3.6 * k, 14.6 + 3.6 * k, 1.35, 2, 1, { frame: FRAME, fw: 0.3, out: 0.05, thick: 0.05 })));
  court(ys, yard[2], RED, 29.8);
  range(5).forEach((i) => range(5).forEach((k) => lights(ys, 2 + 4 * i, 15.2 + 3.05 * k, 16.75 + 3.05 * k, 1.2, 2, 1, { fw: 0.07, thick: 0.05 })));

  // The western wall and the red wing on its pillars.
  const west = board([W, 0], [0, 1], [-1, 0]);
  wall(west, ROUGH, 0, DEEP, 0, 11.2); wall(west, GRANITE, 0, DEEP, 11.2, 24.1); wall(west, BRICK, 0, DEEP, 24.1, 32.6); course(west, CUT, 0, DEEP, 23.95, 24.25, 0.14);
  for (const t of [4, 9.5, 15]) { lights(west, t, 17.2, 19.3, 2.4, 3); lights(west, t, 20.4, 22.5, 2.4, 3); lights(west, t, 24.6, 26.2, 2.4, 3); if (t > 9) lights(west, t, 28.4, 30, 2.4, 3); }
  wall(west, ROUGH, DEEP, 39.3, 0, 12.2); wall(west, RED, DEEP, 39.3, 12.2, 31.6);
  range(6).forEach((i) => range(5).forEach((k) => lights(west, DEEP + 1.8 + 3.4 * i, 15.4 + 3.2 * k, 16.95 + 3.2 * k, 1.2, 2, 1, { fw: 0.07, thick: 0.05 })));
  const [front, end] = edges(WING), P = along(front), under = 14.3, pitch = front.len / 16;
  wall(P, RED, 0, front.len, under, 30); wall(along(end), RED, 0, end.len, 0, 30);
  range(16).forEach((i) => range(5).forEach((k) => lights(P, pitch * (i + 0.5), 15.1 + 3.02 * k, 16.65 + 3.02 * k, 1.2, 2, 1, { fw: 0.07, thick: 0.05 })));
  wall(P, SHADE, 0, front.len, 0, under, -4); field(f, P, PILLAR, 0, front.len, Y(under - 0.35), Y(under), 0.02);
  f.quad(FRAME, P(0, Y(under), 0), P(front.len, Y(under), 0), P(front.len, Y(under), -4), P(0, Y(under), -4), DOWN);
  range(12).forEach((i) => { const [x, , z] = P(0.35 + (i * (front.len - 0.7)) / 11, 0, -0.62); f.block(x, z, P.n[0], P.n[2], 0.6, foot, Y(under), 0.6, PILLAR); f.back(x, z, P.n[0], P.n[2], 0.6, foot, Y(under), PILLAR); });
  for (const t of [pitch * 5, pitch * 11]) { const [x, , z] = P(t, 0, 0); f.block(x, z, P.n[0], P.n[2], 0.12, Y(under), Y(30), 0.12, DARKCOPPER); }
  const lip = 31.7, crown = 34, a0 = [W - 0.3, DEEP], a1 = [W - 0.3, 39.2], r0 = [-48.6, DEEP], r1 = [-48.6, 41.4], c0 = [-35.3, DEEP], c1 = [-34.8, 43.4];
  f.quad(COPPER, v(a0, lip), v(a1, lip), v(r1, crown), v(r0, crown), UP); f.quad(COPPER, v(c0, lip), v(c1, lip), v(r1, crown), v(r0, crown), UP);
  f.quad(RED, v([W, 39.3], 29.9), v([-35, 43.2], 29.9), v([-35, 43.2], lip), v([W, 39.3], lip), [0.14, 0, 1]); tri(RED, v([W, 39.3], lip), v([-35, 43.2], lip), v(r1, crown), [0.14, 0, 1]);
  { const g = p.grow([WING[0], WING[1], WING[3], WING[4]], 0.35), m0 = [(g[0][0] + g[3][0]) / 2, (g[0][1] + g[3][1]) / 2], m1 = [(g[1][0] + g[2][0]) / 2, (g[1][1] + g[2][1]) / 2];
    f.quad(COPPER, v(g[0], 30), v(g[1], 30), v(m1, 32), v(m0, 32), UP); f.quad(COPPER, v(g[3], 30), v(g[2], 30), v(m1, 32), v(m0, 32), UP); tri(RED, v(g[1], 30), v(g[2], 30), v(m1, 32), [1, 0, 0.5]); }
  for (const [x, z] of [[-44, 24], [-44, 31], [-53, 24], [-53, 31]]) p.box(4.2, 1.1, 5, COPPER, x, Y(33.6), z);

  // On Kungsgatan the porch opens on to a terrace with a parapet; on the square a broad flight of low steps leads into it (the city's base map).
  { const r = rect(-7, 0, -3, 0); f.walls(r, foot, Y(11.05), ROUGH); lid(f, r, [-3.5, -1.5], Y(11.05), GRANITE); }
  p.box(6.9, 0.95, 0.3, GRANITE, -3.4, Y(11.5), -2.85); p.box(0.3, 0.95, 2.7, GRANITE, -0.15, Y(11.5), -1.4);
  p.box(1.1, 4.2 + drop, 1.1, GRANITE, -6.9, (4.2 - drop) / 2, -2.6);
  range(6).forEach((i) => { const y = Y(9.05) - 0.17 * i; p.box(1.4 + 0.36 * i, y - foot, 6.5, GRANITE, 0.7 + 0.18 * i, (y + foot) / 2, 4.05); });
  for (const z of [0.55, 7.55]) p.box(3.3, Y(9.5) - foot, 0.45, GRANITE, 1.65, (Y(9.5) + foot) / 2, z);
}

export default [{ name: 'Telegraph house', at: [-339.9, 471.3], also: [[-368.6, 447.3], [-380.7, 470.4]], origin: [-340.3, 432.5], heading: 15.86, sea: SEA - 0.15,
  solids: [rect(-7.5, 0, -3.2, 0), rect(0, 3.3, 0.3, 7.8)], build }];
