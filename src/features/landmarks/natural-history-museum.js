// Naturhistoriska museet on its hill by Slottsskogen: Ernst Torulf's brick castle of 1923, round a closed court, with the plain cube of 1977 at its south end.
// Plan and eaves from the city's base map (open data), roofs from its aerial photo of 2025. Windows, gable, bay window, portal, tower and dome are read off the
// architect's drawing of the east front of 1916 in the city museum's book, which agrees with the map within 0.3 m; materials after the same book.
// Guesses: the windows towards the court, the north and the west, the bricks' and frames' exact colours, the glass of the new entrance. See docs/reference/anggarden.md.
import { C, paint } from '../../core/landmark-kit.js';
import { LIT, UNLIT, edges, rect, wall } from './facade.js';

const BRICK = paint('#92695a', 'brick'), CUBE = paint('#a37d68', 'brick'), ROUGH = paint('#8d887d', 'rubble'), GRANITE = paint('#aaa59a', 'step');
const TILE = paint('#8f6353', 'tile'), ORANGE = paint('#b57d52', 'tile'), GREEN = paint('#86b3a0', 'copper'), SHEET = paint('#c4c6c0', 'copper');
const TIMBER = paint('#4b372a', 'wood'), OAK = paint('#5b3d28', 'wood'), FRAME = paint('#ddd8c9', 0), GREY = paint('#8f9391', 0), PAVING = paint('#94796c', 'paving'), LAWN = paint('#66733c', 0), WATER = C.water;

// Heights in metres above the threshold of the new entrance, which lies 37.3 m above the sea.
const EAVE = 12.1, WING = 10.3, COURT = 3.2, CUBE_TOP = 8.5;
const HALL = rect(-21.9, 28.2, -22.7, 5.1), GABLE = [16.5, 29.6, 25.9], YARD = { x0: 29.6, x1: 47.3, z0: -15.1, z1: 12.1 };
const OCTAGON = [[45.7, -19.8], [45.7, -26.5], [41.1, -31.2], [34.5, -31.2], [29.8, -26.7], [29.8, -20], [34.5, -15.2], [41, -15.2]];
const FRONT = [[29.6, 24.2], [55.8, 23.1], [58.9, 20.2], [58.7, 6.5]]; // the wings towards the road and the north
const PORTAL = 42.7;

export default [
  { name: 'Naturhistoriska museet', at: [-1033.1, 1927.9], origin: [-1033.1, 1927.9], heading: 80.5, door: [-27, 7.5], gates: false, fine: true, build: museum,
    deck: { ring: rect(YARD.x0, YARD.x1, YARD.z0, YARD.z1), y: COURT } },
];

const edge = (a, b, [nx, nz]) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len], s = n[0] * nx + n[1] * nz < 0 ? -1 : 1; return { a, b, len, n: [n[0] * s, n[1] * s] }; };
const span = (n, r, x, z, turn = Math.PI / n) => Array.from({ length: n }, (_, i) => { const a = turn + (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

function museum(p, f, drop) {
  const g = f.fine, panes = { frame: FRAME, fw: 0.09, bars: [3, 2], thick: 0.022, lit: 0.45 }, arched = { ...panes, arch: 0.7, bars: [2, 2] };
  /** Window in the wall `e`, its middle where the wall passes x (or z on a wall that runs that way). */
  const at = (e, v, y, w, h, o) => { const k = Math.abs(e.b[0] - e.a[0]) > Math.abs(e.b[1] - e.a[1]) ? 0 : 1, t = (v - e.a[k]) / (e.b[k] - e.a[k]); f.window(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, ...e.n, y, w, h, o); };
  const solid = (e, top, foot = 2.6) => { wall(f, e, foot, top, BRICK); f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len + 0.24, -drop, foot, 0.12, ROUGH); };

  // The exhibition hall: two rows of low, wide windows, a wide roof, and above it a raised middle with a wooden front full of glass.
  const [west, , east, south] = edges(HALL);
  for (const e of [west, east, south]) solid(e, EAVE);
  wall(f, edges(HALL)[1], 0, EAVE, BRICK);
  for (const e of [east, west]) for (let i = 0; i < 9; i++) {
    const x = i ? -12.7 + (i - 1) * 4.5 : -18.1;
    if (e === east && x > 16) continue;
    at(e, x, 10, i ? 2.2 : 1.8, 1.45, panes);
    if (i || e === west) at(e, x, 6.2, i ? 2.1 : 1.8, 1.45, panes); else at(e, x, 6.2, 0.8, 1.6, arched);
  }
  const lip = rect(-22.4, 28.8, -23.3, 5.8), foot = rect(-13.75, 20.1, -14.75, -1.75), Y0 = 15.4, Y1 = 17.3;
  f.slope(lip, foot, EAVE, Y0, TILE); f.quad(TIMBER, ...lip.map(([x, z]) => [x, EAVE - 0.02, z]), [0, -1, 0]); f.band(HALL, EAVE - 0.35, EAVE - 0.02, 0.25, TIMBER);
  f.walls(foot, Y0 - 0.3, Y1, TIMBER);
  for (const e of edges(foot)) f.row(e, Math.round(e.len / 2.26), Y0 + 0.35, 1.75, 1.2, { ...panes, bars: [3, 1], bar: TIMBER, frame: TIMBER, lit: 0.8 });
  f.hip(foot[0][0], foot[1][0], foot[0][1], foot[2][1], Y1, 20.5, ORANGE, { over: 0.45 });
  for (const x of [-3.7, 7.6]) for (const s of [-1, 1]) f.chimney(x, -8.25 + s * 2.9, 18.5, 19.8, 0.8, 0.8, GREY);

  // The steep gable towards the road, with its bay window on a stepped corbel between two arched niches.
  const [gx0, gx1, gz] = GABLE, gm = (gx0 + gx1) / 2, body = rect(gx0, gx1, 5, gz), [, gn, ge, gs] = edges(body);
  solid(gs, 10.5); solid(ge, 10.5, 3.6); solid(edge([gx1, YARD.z1], [gx1, gz], [1, 0]), 10.5, 3.6); wall(f, gn, 8, 10.5, BRICK);
  f.hip(gx0, gx1, 10.4, gz, 10.5, 18.4, TILE, { over: 0.45, end: 0, wall: BRICK });
  f.hip(gx0, gx1, -3, 10.6, 10.5, 14.2, TILE, { over: 0.45, end: 0, wall: BRICK });
  at(ge, gm, 14.6, 0.35, 1, { frame: BRICK, fw: 0.05, bars: [0, 0], glass: UNLIT });
  for (const s of [-1, 1]) {
    at(ge, gm + s * 2.85, 4.9, 1.9, 1.65, { ...panes, bars: [3, 2] });
    const n = 8, P = (i, r) => { const a = (i / n) * Math.PI; return [gm + s * 2.85 + Math.cos(a) * r, 6.62 + Math.sin(a) * r * 0.62, gz + 0.06]; };
    for (let i = 0; i < n; i++) g.quad(GRANITE, P(i, 1.12), P(i + 1, 1.12), P(i + 1, 1.36), P(i, 1.36), [0, 0, 1]);
  }
  for (const z of [9.5, 14.5, 20.5]) at(gs, z, 6.4, 1.5, 1.5, panes);
  const bay = (r, d) => [[gm - r, gz - 0.02], [gm - r, gz + d * 0.45], [gm - r * 0.45, gz + d], [gm + r * 0.45, gz + d], [gm + r, gz + d * 0.45], [gm + r, gz - 0.02]];
  for (let i = 0; i < 6; i++) { const k = 0.18 + i * 0.16; p.prism(bay(1.7 * k, 1.55 * k), 6.3 + i * 0.36, 6.3 + (i + 1) * 0.36 + 0.01, i % 2 ? BRICK : GRANITE, i % 2 ? BRICK : GRANITE); }
  const glazed = bay(1.65, 1.5);
  f.walls(glazed, 8.4, 11.8, TIMBER); f.band(glazed, 8.4, 8.75, 0.1, GRANITE); f.band(glazed, 11.55, 11.9, 0.16, GREEN);
  edges(glazed).slice(0, 5).forEach((e) => f.row(e, 1, 9, e.len - 0.22, 2.4, { ...panes, bar: TIMBER, frame: TIMBER, fw: 0.05, bars: [e.len > 1 ? 2 : 1, 4], lit: 1 }));
  const cap = (k) => bay(1.8 * k, 1.65 * k);
  for (const [a, b, y0, y1] of [[1, 0.8, 11.9, 12.6], [0.8, 0.4, 12.6, 13.1], [0.4, 0.05, 13.1, 13.3]]) f.slope(cap(a), cap(b), y0, y1, GREEN);

  // The wing along the road: nine arched windows in a row, small square ones below, and the old main entrance.
  const [road, corner, north] = [0, 1, 2].map((i) => edge(FRONT[i], FRONT[i + 1], [1, 1]));
  for (const e of [road, corner, north]) solid(e, WING, 3.2);
  for (let i = 0; i < 9; i++) at(road, 32.7 + i * 2.49, 7.9, 1.6, 1.7, arched);
  for (const x of [31.6, 35.1, 38.5, 46.8, 50.4, 54]) at(road, x, 4.8, 1.45, 1.55, panes);
  for (const x of [46.8, 50.4, 54]) at(road, x, 1.75, 1.1, 1, { ...panes, bars: [2, 1], proud: 0.12 });
  for (const z of [9, 12.5, 16]) { at(north, z, 7.6, 1.6, 1.7, arched); at(north, z, 4.5, 1.45, 1.55, panes); at(north, z, 1.2, 1.1, 1, { ...panes, bars: [2, 1], proud: 0.12 }); }
  at(corner, 57.35, 7.9, 1.3, 1.6, arched); at(corner, 57.35, 4.8, 1.2, 1.5, panes);
  at(road, PORTAL, 3.42, 1.9, 3.1, { arch: true, glass: OAK, frame: GRANITE, fw: 0.55, out: 0.22, bars: [1, 2], fan: true, bar: OAK });
  const door = road.a[1] + ((road.b[1] - road.a[1]) * (PORTAL - road.a[0])) / (road.b[0] - road.a[0]);
  f.block(PORTAL, door, 0, 1, 0.5, 6.95, 7.75, 0.4, GRANITE); p.steps(PORTAL, door + 0.1, 0, 1, 3.4, 3.42, 1.3);

  // The court: closed on all sides, paved, four lawns round a basin.
  const { x0, x1, z0, z1 } = YARD, inner = [[[x0, z0], [x0, z1], [1, 0], 8.9], [[x0, z1], [x1, z1], [0, -1], 8.9], [[x1, z1], [x1, z0], [-1, 0], 10.5], [[x1, z0], [x0, z0], [0, 1], 10.5]].map(([a, b, n, top]) => ({ ...edge(a, b, n), top }));
  p.prism(rect(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1), -drop, COURT, PAVING, PAVING); p.bare([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  inner.forEach((e, i) => {
    wall(f, e, COURT, e.top, BRICK);
    const n = [8, 6, 9, 0][i], step = e.len / (n || 1), tower = (k) => i === 0 && Math.abs(z0 + step * (k + 0.5) + 8.3) < 4.4;
    if (!n) return;
    f.row(e, n, 7, 1.4, 1.4, { ...arched, skip: tower });
    f.row(e, n, COURT + 0.9, 1.4, 1.6, { ...panes, skip: (k) => tower(k) || k === n >> 1 });
    at(e, e.a[i % 2 ? 0 : 1] + ((e.b[i % 2 ? 0 : 1] - e.a[i % 2 ? 0 : 1]) * ((n >> 1) + 0.5)) / n, COURT + 0.02, 1.4, 2.6, { arch: true, glass: OAK, frame: GRANITE, fw: 0.25, bars: [1, 2] });
  });
  const cx = 39, cz = 0; // from the round path on the map
  for (const [a, b, c, d] of [[34.4, cx - 1.8, z0 + 3, cz - 2], [cx + 1.8, x1 - 2, z0 + 3, cz - 2], [32, cx - 1.8, cz + 2, z1 - 2.2], [cx + 1.8, x1 - 2, cz + 2, z1 - 2.2]]) { const r = rect(a, b, c, d); f.band(p.grow(r, -0.14), COURT, COURT + 0.12, 0.14, GRANITE); f.quad(LAWN, ...p.grow(r, -0.14).map(([x, z]) => [x, COURT + 0.1, z]), [0, 1, 0]); }
  p.cyl(1.9, 1.9, 0.5, 24, GRANITE, cx, COURT + 0.25, cz); p.cyl(1.6, 1.6, 0.04, 24, WATER, cx, COURT + 0.5, cz); p.cyl(0.25, 0.4, 1.1, 10, GRANITE, cx, COURT + 0.8, cz); p.cyl(0.6, 0.2, 0.2, 12, GRANITE, cx, COURT + 1.4, cz);

  // Its roofs: a low corridor against the hall, one roof round the corner by the road, a higher hipped block in the north-west.
  f.quad(TILE, [28.1, 10.4, z0], [28.1, 10.4, z1], [x0 + 0.5, 8.75, z1], [x0 + 0.5, 8.75, z0], [1, 1, 0]);
  const ridge = 14.15, R = [[26, ridge, 18.1], [52.9, ridge, 17.4], [52.9, ridge, 17.4], [52.9, ridge, -1]], O = [[26, WING, 25], [56.1, WING, 23.75], [59.55, WING, 20.5], [59.3, WING, -1]], I = [[26, 8.75, z1 - 0.5], [x1 - 0.5, 8.75, z1 - 0.5], [x1 - 0.5, 8.75, z1 - 0.5], [x1 - 0.5, 8.75, -1]];
  for (const k of [0, 1, 2]) { f.quad(TILE, O[k], O[k + 1], R[k + 1], R[k], [0, 1, 0]); if (k !== 1) f.quad(TILE, I[k], I[k + 1], R[k + 1], R[k], [0, 1, 0]); f.quad(TIMBER, O[k], O[k + 1], [Math.min(O[k + 1][0], x1 + 9), WING, O[k + 1][2] - 1.5], [Math.min(O[k][0], x1 + 9), WING, O[k][2] - 1.5], [0, -1, 0]); }
  const block = rect(x1, 61.3, -20.5, 6.5), [bw, bn, be] = edges(block);
  for (const e of [bw, bn, be]) solid(e, 10.5, 2.4);
  f.hip(x1, 61.3, -20.5, 6.5, 10.5, 16.4, TILE, { over: 0.6 });
  for (const e of [bw, bn]) { const n = e === bw ? 4 : 8; f.row(e, n, 7.6, 1.6, 1.7, arched); f.row(e, n, 4.4, 1.45, 1.55, panes); f.row(e, n, 0.6, 1.1, 1, { ...panes, bars: [2, 1], proud: 0.12 }); }
  f.chimney(52.6, 17.4, 13.4, 16.3, 1.3, 1.1, BRICK); f.chimney(49.4, 9.5, 11, 15.4, 1.1, 0.9, BRICK); f.chimney(52.4, -13.4, 14, 17.2, 1.1, 1.1, BRICK);
  for (const x of [34.4, 44.7]) f.chimney(x, 18, 13.8, 15.1, 0.8, 0.8, GREY);

  // The octagonal hall under a low copper roof and a dome with an openwork ball.
  const infill = rect(28, x1, -22.6, z0), centre = [37.7, -23.2];
  for (const e of edges(infill).slice(0, 2)) solid(e, 10.5); f.hip(28, x1, -22.6, z0, 10.5, 12, TILE, { over: 0.4 });
  for (const [i, e] of edges(OCTAGON).entries()) { solid(e, 12, i > 5 ? COURT : 2.4); if (i < 5) { f.row(e, 2, 8.2, 1.5, 2.6, { ...arched, bars: [2, 4] }); f.row(e, 2, 4.4, 1.4, 1.5, panes); } else if (i > 5) f.row(e, 2, 8.2, 1.4, 2.4, { ...arched, bars: [2, 4] }); }
  f.band(OCTAGON, 11.6, 12, 0.3, TIMBER); p.grow(OCTAGON, 0.55).forEach(([x, z], i, r) => { const q = r[(i + 1) % 8]; f.tri(TIMBER, [x, 11.98, z], [q[0], 11.98, q[1]], [centre[0], 11.98, centre[1]], [0, -1, 0]); });
  const round = (r) => OCTAGON.map(([x, z]) => { const l = Math.hypot(x - centre[0], z - centre[1]); return [centre[0] + ((x - centre[0]) * r) / l, centre[1] + ((z - centre[1]) * r) / l]; });
  f.slope(p.grow(OCTAGON, 0.55), round(4.9), 12, 14.1, GREEN); f.walls(round(4.9), 14, 14.5, GREEN);
  p.lathe([[5.1, 0], [5.05, 0.15], [4.45, 0.2], [4.35, 0.9], [3.95, 1.9], [3.1, 2.9], [1.9, 3.55], [0.75, 3.85], [0.7, 4.5], [0.95, 4.6], [0.95, 4.75], [0.35, 4.8]], 24, GREEN, centre[0], 14.4, centre[1]);
  p.lathe([[0.1, -1.02], [0.7, -0.75], [1.02, 0], [0.7, 0.75], [0.02, 1.02]], 12, GREEN, centre[0], 20, centre[1]);

  // The tower: a brick shaft, a wide cornice, an onion, a dark lantern, a ball and a long thin spire.
  const [tx, tz] = [30, -8.3], shaft = span(8, 3.3, tx, tz);
  f.walls(shaft, 0, 21.4, BRICK);
  edges(shaft).forEach((e, i) => { if (i % 2) f.row(e, 1, 18.8, 0.75, 1.6, { ...arched, bars: [1, 3], frame: GRANITE, fw: 0.1, glass: UNLIT }); });
  f.slope(shaft, span(8, 3.95, tx, tz), 21, 21.45, TIMBER);
  p.lathe([[3.95, 0], [3.95, 0.2], [3.3, 0.45], [2.65, 0.95], [2.5, 1.35], [2.65, 1.45], [3, 1.95], [3.1, 2.7], [2.95, 3.4], [2.5, 4], [1.9, 4.4], [1.65, 4.5]], 16, GREEN, tx, 21.45, tz);
  p.cyl(1.5, 1.5, 1.6, 12, TIMBER, tx, 26.75, tz);
  for (const [x, z] of span(8, 1.52, tx, tz)) p.limb([x, 25.9, z], [x, 27.6, z], 0.09, 0.09, GREEN, 5);
  p.lathe([[1.75, 0], [1.75, 0.15], [1.2, 0.35], [0.5, 0.65], [0.45, 0.9], [0.8, 1.1], [1.1, 1.75], [1.05, 2.2], [0.7, 2.8], [0.5, 2.95], [1.05, 3], [1, 3.15], [0.35, 3.4], [0.28, 5.3], [0.22, 8.5], [0.02, 15.7]], 12, GREEN, tx, 27.5, tz);
  p.cyl(0.03, 0.09, 1.1, 8, C.gold, tx, 42.9, tz); p.lathe([[0.05, -0.26], [0.26, 0], [0.05, 0.26]], 10, C.gold, tx, 41.9, tz);

  // The cube of 1977 in a similar brick, blind, with a flat roof of pale sheet; the museum's entrance since then.
  const cube = [[-21.9, 5], [-61.9, 5], [-61.6, -11.2], [-64.3, -12.9], [-61.5, -13.3], [-61.4, -22.6], [-21.9, -22.6]];
  f.walls(cube, -drop, CUBE_TOP, CUBE); f.band(cube, CUBE_TOP - 0.25, CUBE_TOP + 0.12, 0.08, GREY); p.prism(cube, CUBE_TOP - 0.3, CUBE_TOP, SHEET, SHEET);
  for (const [a, b, c, d, h, hex] of [[-34, -26, -14.6, -12.2, 1.6, GREY], [-46, -35.5, -13.8, -11.4, 1.9, SHEET], [-54, -47.5, -12.4, -10.8, 1.2, GREY], [-47, -37, -20.9, -18.9, 1.1, GREEN]]) p.block(a, b, CUBE_TOP - 0.1, CUBE_TOP + h, c, d, hex);
  for (const [x, z] of [[-32, -9.6], [-41, -9], [-50, -15]]) p.cyl(0.5, 0.5, 0.9, 10, GREY, x, CUBE_TOP + 0.45, z);
  const porch = rect(-31.3, -23.2, 4.9, 7.5);
  f.walls(porch, -drop, 4.2, CUBE); f.band(porch, 3.95, 4.3, 0.06, GREY); p.prism(porch, 3.9, 4.2, SHEET, SHEET);
  f.window(-27.25, 7.5, 0, 1, 0.1, 6.6, 2.9, { frame: GREY, fw: 0.12, bars: [5, 0], glass: LIT, depth: 0.3 });
  p.block(-31.3, -23.2, 3.2, 3.5, 7.5, 10.1, GREY); for (const x of [-30.9, -23.6]) p.cyl(0.09, 0.09, 3.2 + drop, 8, GREY, x, (3.2 - drop) / 2, 9.8);
}
