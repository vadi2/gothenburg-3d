// Landala: the wooden chapel by Aschebergsgatan and the sports hall Fjäderborgen on the old waterworks' reservoir.
// Outlines from the map. Colours, heights and parts read off photos and the city's aerial picture of 2025, see docs/reference/landala.md.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), wood = (hex) => paint(hex, 'wood');
const FALU = paint('#74402f', 0), FALU_LOW = paint('#54261f', 0), FALU_DARK = paint('#5e2b24', 0), PANTILE = paint('#c4855a', 'tile'), SLATE = paint('#5b6066', 'slate'), LEAD = metal('#6d747a'), WHITE = stone('#e9e7df'), DOOR = wood('#5d2a22');
const BOULDER = paint('#8f8b82', 'rubble'), BOARDS = wood('#7b8376'), BLUE = metal('#6f8596'), SHEET = metal('#dfe2e1'), ROOF = metal('#c9cbc8');

export default [
  { name: 'Landala kapell', at: [390.8, 1702.3], origin: [390.8, 1702.3], heading: -147, door: [13.2, -4.6], hall: true, solids: [rect(-13, -9.3, 3.5, 7.4)], build: chapel,
    gone: [[273.9, 1863.3], [285.8, 1881.9], [307.2, 1894], [235.6, 1210.3]] }, // three outlines on the car park of the old hospital and one on the street before Aschebergsgatan 23: neither the aerial photo nor the city's map has houses there
  { name: 'Fjäderborgen', at: [57.9, 1433.3], origin: [57.9, 1433.3], heading: 0, door: [8, 25], hall: true, gates: false, build: hall },
];

/**
 * Landala kapell, 1885, moved here in 1919: red boards laid flat, white pointed windows, tiles, and a square tower whose upper half is
 * slated, with a thin spire on its ridge. -x is the choir towards the street, +x the tower, -z the side with the long row of windows.
 */
function chapel(p, f, drop) {
  const nave = rect(-9.3, 10.7, -7, 7), tower = rect(9.4, 14, -3.5, 3.5), choir = [[-9.1, -3.7], [-11.7, -3.7], [-14, -1.6], [-14, 1.5], [-11.7, 3.6], [-9.1, 3.6]], vestry = rect(-13, -9.3, 3.5, 7.4);
  const EAVE = 4.3, RIDGE = 8.4, w = { point: true, frame: WHITE, fw: 0.14, bars: [1, 3], sill: 0.12, lit: 1, proud: 0.04 };
  const dress = (r, top) => {
    f.band(r, -drop, 0.35, 0.08, C.granite); 
    // Boards laid flat, each leaning out over the next: windows sit on them, not in them.
    for (const { a, b, n } of edges(r)) for (let i = 0, N = Math.round((top - 0.35) / 0.2), h = (top - 0.35) / N; i < N; i++) {
      const y = 0.35 + i * h, at = (v, d, up) => [v[0] + n[0] * d, up, v[1] + n[1] * d];
      f.quad(FALU, at(a, 0.035, y), at(b, 0.035, y), at(b, 0, y + h), at(a, 0, y + h), [n[0], 0.1, n[1]]); f.quad(FALU_LOW, at(a, 0, y - 0.03), at(b, 0, y - 0.03), at(b, 0.035, y), at(a, 0.035, y), [n[0] * 0.4, -1, n[1] * 0.4]);
    }
    for (const e of edges(r)) for (const t of [0.07, e.len - 0.07]) f.block(e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n, 0.14, 0.35, top, 0.04, FALU_DARK);
  };
  dress(nave, EAVE); f.hip(-9.3, 10.7, -7, 7, EAVE, RIDGE, PANTILE, { over: 0.35, end: 0, wall: FALU });
  const [south, , north] = edges(nave);
  f.row(south, 5, 1.1, 0.85, 2.3, { ...w, margin: 1.2 }); f.row(north, 5, 1.1, 0.85, 2.3, { ...w, margin: 1.2 });
  for (const s of [-1, 1]) for (const x of [-9.68, 11.08]) { // dark barge boards along the gables
    const a = [x, EAVE - 0.05, s * 7.4], b = [x, RIDGE + 0.05, 0], low = ([u, y, z]) => [u, y - 0.32, z];
    f.quad(FALU_DARK, low(a), low(b), b, a, [x, 0, 0]);
  }
  // The choir, as high as the nave's eaves, under a roof of its own with five slopes.
  dress(choir, EAVE);
  const g = p.grow(choir, 0.35), top = [-10.9, 6.6, 0], root = [-9.1, 6.6, 0], P = (i) => [g[i][0], EAVE, g[i][1]];
  f.quad(PANTILE, P(0), P(1), top, root, [0, 1, 0]); f.quad(PANTILE, P(4), P(5), root, top, [0, 1, 0]);
  for (let i = 1; i < 4; i++) f.tri(PANTILE, P(i), P(i + 1), top, [0, 1, 0]);
  f.band(choir, EAVE - 0.18, EAVE, 0.3, FALU_DARK);
  for (const i of [1, 2, 3]) f.row(edges(choir)[i], 1, 1.1, 0.85, 2.3, w);
  // The vestry on its north side.
  dress(vestry, 2.7);
  { const [a, b, c, d] = p.grow(vestry, 0.3); f.quad(PANTILE, [a[0], 3.7, 3.5], [b[0], 3.7, 3.5], [c[0], 2.65, c[1]], [d[0], 2.65, d[1]], [0, 1, 0.3]); for (const [u, s] of [[-13, -1], [-9.3, 1]]) f.tri(FALU, [u, 2.65, 3.5], [u, 2.65, 7.4], [u, 3.6, 3.5], [s, 0, 0]); }
  f.window(-13, 4.6, -1, 0, 0.35, 0.95, 1.95, { glass: DOOR, proud: 0.04, frame: FALU_DARK, fw: 0.08, bars: [1, 1], bar: DOOR, fan: false }); f.window(-13, 6.4, -1, 0, 1.35, 0.55, 0.85, { ...w, bars: [1, 1] });
  // The tower: boards to the ridge of the nave, then steep slated slopes towards both ends, gabled at the sides.
  const T0 = 9.6, T1 = 13;
  dress(tower, T0);
  for (const s of [-1, 1]) {
    f.quad(SLATE, [11.7 - 2.5, T0 - 0.1, s * 3.75], [11.7 - 0.8, T1, s * 3.75], [11.7 - 0.8, T1, 0], [11.7 - 2.5, T0 - 0.1, 0], [-1, 0.4, 0]);
    f.quad(SLATE, [11.7 + 2.5, T0 - 0.1, s * 3.75], [11.7 + 0.8, T1, s * 3.75], [11.7 + 0.8, T1, 0], [11.7 + 2.5, T0 - 0.1, 0], [1, 0.4, 0]);
    f.quad(FALU, [9.4, T0, s * 3.5], [14, T0, s * 3.5], [12.5, T1, s * 3.5], [10.9, T1, s * 3.5], [0, 0, s]);
    for (const q of [-1, 1]) f.quad(FALU_DARK, [11.7 + q * 2.55, T0 - 0.15, s * 3.8], [11.7 + q * 2.15, T0 - 0.15, s * 3.8], [11.7 + q * 0.5, T1, s * 3.8], [11.7 + q * 0.85, T1, s * 3.8], [0, 0, s]);
    f.window(11.7, s * 3.5, 0, s, 7.2, 0.8, 1.5, { ...w, bars: [1, 2], lit: 0 });
  }
  f.quad(LEAD, [10.85, T1, -3.8], [12.55, T1, -3.8], [12.55, T1, 3.8], [10.85, T1, 3.8], [0, 1, 0]);
  f.window(9.4, 0, -1, 0, 7.6, 0.9, 1.4, { ...w, bars: [1, 1], lit: 0 }); f.window(14, 0, 1, 0, 1.1, 0.85, 2.3, w); f.window(14, 0, 1, 0, 6.6, 0.8, 1.5, { ...w, lit: 0 });
  // Entrance in the tower's foot, on the side of the car park, below a lean-to roof.
  f.window(12, -3.5, 0, -1, 0.4, 1.4, 2.2, { glass: DOOR, proud: 0.04, frame: WHITE, fw: 0.14, bars: [1, 1], bar: DOOR, fan: false }); p.steps(12, -3.7, 0, -1, 2.4, 0.4, 0.4);
  f.quad(LEAD, [10.8, 3.3, -3.5], [13.2, 3.3, -3.5], [13.2, 2.95, -4.7], [10.8, 2.95, -4.7], [0, 1, -0.3]);
  // Turret, spire and star.
  const S = rect(11.05, 12.35, -0.65, 0.65);
  f.walls(S, T1 - 0.2, 15, SLATE); f.band(S, 14.9, 15.05, 0.12, LEAD);
  p.cyl(0.03, 1.02, 5.4, 4, SLATE, 11.7, 17.7, 0); p.ball(0.12, C.gold, 11.7, 20.45, 0); p.box(0.05, 0.9, 0.05, C.gold, 11.7, 20.9, 0);
  p.box(0.05, 0.05, 0.6, C.gold, 11.7, 21, 0); p.box(0.6, 0.05, 0.05, C.gold, 11.7, 21, 0);
  f.chimney(-7.4, -5, 5, 7, 0.7, 0.7, paint('#a4573f', 'brick'));
}

/** Fjäderborgen: walls of boulders from the reservoir of 1871, and on them the hall of 1972 in grey-green boards with blue fields, under a tall edge of white sheet. */
function hall(p, f, drop) {
  const R = [[27.1, 0], [10.1, 15.6], [-3, 27.5], [-9.8, 19.8], [-8.3, 18.5], [-27.2, -2.4], [1.1, -28.6]], porch = [[10.1, 15.6], [12.7, 18.3], [1.6, 28.6], [-1, 25.7]];
  const BASE = 0.35, EAVE = 4.4, TOP = 6.5;
  f.walls(p.grow(R, 0.35), -drop, BASE, BOULDER); p.prism(p.grow(R, 0.45), BASE - 0.05, BASE + 0.12, C.graniteDark, C.graniteDark);
  f.walls(R, BASE, EAVE, BOARDS); f.band(R, EAVE - 0.35, EAVE, 0.75, BLUE);
  f.slope(p.grow(R, 0.75), p.grow(R, -0.1), EAVE, TOP, SHEET);
  p.prism(p.grow(R, -0.1), EAVE, TOP - 0.02, SHEET, ROOF);
  for (const e of edges(R)) {
    if (e.len < 9) continue;
    const at = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len], n = Math.round(e.len / 13);
    for (let i = 0; i < n; i++) f.block(...at(((i + 0.5) * e.len) / n), ...e.n, 4.2, BASE + 0.1, EAVE - 0.35, 0.04, BLUE);
    for (let t = 1.2; t < e.len; t += 2.4) { const [x, z] = at(t); f.quad(SHEET, ...[[-0.05, 0.8, EAVE], [0.05, 0.8, EAVE], [0.05, 0, TOP], [-0.05, 0, TOP]].map(([u, d, y]) => [x + e.n[1] * u + e.n[0] * d, y, z - e.n[0] * u + e.n[1] * d]), [e.n[0], 0.4, e.n[1]]); } // standing seams
  }
  f.walls(p.grow(porch, 0.1), -drop, 0, BOULDER); f.walls(porch, 0, 2.9, BOARDS); p.prism(p.grow(porch, 0.3), 2.9, 3.2, SHEET, ROOF);
  const front = edges(porch)[1];
  f.row(front, 1, 0.02, 1.9, 2.15, { glass: paint('#4c6f8f', 'wood'), frame: WHITE, fw: 0.08, bars: [1, 1], fan: false, margin: 2 });
}
