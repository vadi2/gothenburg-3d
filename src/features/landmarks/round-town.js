// Lorensbergsteatern and Örgryte gamla kyrka.
// Plans follow the map outlines. The shape and colour of the church's roofs and the height of its tower are read off the city's aerial photo of 2025, and that it is
// whitewashed is in the city museum's book (docs/reference/skar.md). Everything else is an interpretation: walls and heights of the theatre, windows, doors, all details.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const STAGE = plaster('#e8dcc0'), STAGE_TRIM = plaster('#f5efdf'), STAGE_LOW = stone('#cbbfa6'), GREEN_TIN = metal('#7da392'), LEAD = metal('#5a6164');
const CHALK = plaster('#edeae0'), CHALK_TRIM = plaster('#dcd6c6'), PANTILE = paint('#a85f45', 'tile'), COPPER = metal('#7fb09c'), DARK = paint('#3a3029', 'wood');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), LOUVRE = paint('#2c2a27', 'wood');

export default [
  { name: 'Lorensbergsteatern', at: [788.7, 1001.2], origin: [788.7, 1001.2], heading: -44.1, door: [35, 0], build: theatre },
  { name: 'Örgryte gamla kyrka', at: [1789.8, 963.6], origin: [1789.8, 963.6], heading: -1.3, door: [-16.5, -1.5], hall: true, build: orgryte },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

/** Lorensbergsteatern, 1916: a classical theatre with a rounded foyer behind columns, the hall, and the stage house at the back. */
function theatre(p, f, drop) {
  const w = { frame: STAGE_TRIM, fw: 0.2, bars: [1, 3], sill: 0.18, lit: 0.6 }, EAVE = 12.4, LOW = 10.2;
  const hall = rect(-17.2, 25.4, -14.2, 14.2), back = rect(-27.2, -17.2, -12.6, 12.5);
  const bow = [[24, -12.4], [25.4, -12.4], [29, -10], [32.5, -5.4], [33.7, -0.8], [33.3, 3.8], [31.5, 7.6], [27.5, 11.4], [25.4, 12.3], [24, 12.3]];
  const dress = (r, eave) => { f.band(r, -drop, 0.7, 0.2, C.granite); f.walls(r, 0.7, 4.2, STAGE_LOW); f.band(r, 4.2, 4.5, 0.2, STAGE_TRIM); f.walls(r, 4.5, eave, STAGE); f.band(r, eave - 1.2, eave - 1, 0.12, STAGE_TRIM); f.band(r, eave - 0.45, eave, 0.5, STAGE_TRIM); };
  dress(hall, EAVE); f.hip(-17.2, 25.4, -14.2, 14.2, EAVE, 17.2, LEAD, { over: 0.45, end: 11 });
  dress(back, LOW); f.hip(-27.2, -16, -12.6, 12.5, LOW, 13, LEAD, { over: 0.45, end: 5 });
  // Long sides: a door at each end, tall windows to the hall between flat pilasters.
  for (const e of [edges(hall)[0], edges(hall)[2]]) {
    f.row(e, 11, 1.3, 1.3, 2.1, { ...w, bars: [1, 1], skip: (i) => i === 1 || i === 9 }); f.row(e, 11, 5.6, 1.6, 4.4, { ...w, arch: true, bars: [1, 4], at: (i) => (i > 2 && i < 8 ? { lit: 0.2 } : {}) });
    f.row(e, 11, 0.4, 1.5, 2.9, { proud: 0.21, glass: OAK, frame: STAGE_TRIM, fw: 0.24, out: 0.2, bars: [1, 1], bar: OAK_BAR, hood: 0.5, skip: (i) => i !== 1 && i !== 9 });
    for (let i = 0; i <= 11; i++) f.pilaster(e, Math.min(Math.max((e.len * i) / 11, 0.45), e.len - 0.45), 4.5, EAVE - 1.2, 0.7, 0.18, STAGE_TRIM);
    f.drains(e, (e.len * 2) / 11 + 0.55, -drop, EAVE - 1.2, { out: 0.21 });
  }
  { const [n, , s, end] = edges(back); for (const [e, k] of [[span(n, 0.2, 9.8), 3], [span(s, 0.2, 9.8), 3], [end, 7]]) { f.row(e, k, 1.3, 1.2, 2, { ...w, bars: [1, 1], lit: 0.3, skip: (i) => k === 7 && i === 3 }); f.row(e, k, 5.6, 1.2, 2.6, { ...w, bars: [1, 2], lit: 0.4 }); } f.window(-27.2, -0.05, -1, 0, -1.7, 2.8, 4, { proud: 0.2, glass: OAK, frame: LEAD, fw: 0.2, out: 0.3, bars: [1, 3], bar: OAK_BAR }); }
  // Stage house over the roofs.
  const T = rect(-16.6, -3, -10, 10); f.walls(T, 12, 19, STAGE); f.band(T, 18.2, 18.4, 0.12, STAGE_TRIM); f.band(T, 18.6, 19, 0.4, STAGE_TRIM); f.hip(-16.6, -3, -10, 10, 19, 21.4, LEAD, { over: 0.4, end: 6 });
  for (const e of edges(T)) f.row(e, Math.round(e.len / 3.4), 17, 1.1, 0.8, { ...w, bars: [1, 0], lit: 0.1 });
  // Rounded foyer: doors below, high windows above, a column at every corner, a balustrade over the cornice.
  dress(bow, LOW); f.band(bow, 8.4, 9, 0.62, STAGE_TRIM);
  const E = edges(bow).slice(1, 8);
  E.forEach((e, i) => {
    if (e.len < 3) return;
    const k = 1, door = i >= 1 && i <= 5;
    if (door) { const [x, z] = at(e, e.len / 2); f.block(x, z, e.n[0], e.n[1], 2.7, -drop, 0.15, 0.6, C.granite); }
    if (door) f.row(e, k, 0.15, 2, 3.3, { proud: 0.21, glass: i === 2 || i === 3 || i === 4 ? OAK : undefined, frame: STAGE_TRIM, fw: 0.26, out: 0.24, bars: [1, 2], bar: OAK_BAR, arch: true, lit: 1 });
    else f.row(e, k, 1.3, 1.3, 2.1, { ...w, bars: [1, 1] });
    f.row(e, k, 5, 1.7, 3, { ...w, arch: true, bars: [1, 3], lit: 1 });
  });
  const line = p.grow(bow, 0.32), rail = p.grow(bow, 0.25);
  for (let i = 1; i <= 8; i++) { const [x, z] = line[i]; p.cyl(0.33, 0.39, 3.5, 12, STAGE_TRIM, x, 6.45, z); p.box(0.95, 0.22, 0.95, STAGE_TRIM, x, 8.3, z); p.box(0.95, 0.24, 0.95, STAGE_TRIM, x, 4.6, z); }
  for (let i = 1; i < 8; i++) f.balustrade(rail[i], rail[i + 1], LOW, STAGE_TRIM);
  for (let i = 0; i < 9; i++) f.tri(GREEN_TIN, [bow[i][0], LOW, bow[i][1]], [bow[i + 1][0], LOW, bow[i + 1][1]], [25.4, EAVE - 0.6, 0], [0, 1, 0]);
}

/** Örgryte gamla kyrka: a small whitewashed country church, thick walls and small windows, now inside the city. */
function orgryte(p, f, drop) {
  const nave = rect(-8.5, 7, -6.2, 4), cross = rect(-2, 7, -11.2, 11.1), tower = rect(-14.9, -8.3, -4.9, 1.9), E = 6.4, MID = -1.1;
  const w = { arch: true, frame: CHALK_TRIM, fw: 0.14, bars: [2, 3], lit: 1, sill: 0.14 };
  const dress = (r, eave) => { f.band(r, -drop, 0.5, 0.14, C.granite); f.walls(r, 0.5, eave, CHALK); f.band(r, eave - 0.3, eave, 0.22, CHALK_TRIM); };
  dress(nave, E); f.hip(-8.5, 8, -6.2, 4, E, 11.4, PANTILE, { over: 0.35, end: 0, wall: CHALK });
  // The arm to the south ends in a gable, the one to the north in a slope.
  dress(cross, E); f.hip(-2, 7, MID, 11.1, E, 11.2, PANTILE, { over: 0.35, end: 0, wall: CHALK }); f.hip(-2, 7, -11.2, 7, E, 11.2, PANTILE, { over: 0.35, end: 5 });
  const [n, , s] = edges(nave); f.row(span(n, 0.6, 6), 1, 2.2, 1.5, 2.9, w); f.row(span(s, s.len - 6, s.len - 0.6), 1, 2.2, 1.5, 2.9, w);
  for (const [e, sg] of [[edges(cross)[0], -1], [edges(cross)[2], 1]]) {
    const zc = sg < 0 ? -11.2 : 11.1;
    if (sg > 0) { f.window(2.5, zc, 0, 1, 0.45, 1.5, 2.6, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.22, out: 0.16, bars: [1, 1], bar: OAK_BAR }); p.steps(2.5, zc + 0.2, 0, 1, 2.4, 0.45, 0.6); f.row(e, 2, 2.4, 1.1, 2.5, { ...w, margin: 0.4 }); } else f.row(e, 2, 2.2, 1.5, 2.9, w);
    if (sg > 0) f.window(2.5, zc, 0, sg, 7.4, 0.9, 1.4, { ...w, bars: [1, 1] });
  }
  for (const i of [1, 3]) { const e = edges(cross)[i]; for (const [a, b] of i === 1 ? [[0.3, 4.9], [e.len - 6.8, e.len - 0.3]] : [[0.3, 6.8], [e.len - 4.9, e.len - 0.3]]) f.row(span(e, a, b), 1, 2.2, 1.4, 2.9, w); }
  // Choir with a slanted end.
  const choir = [[6.8, -6.1], [11.5, -6], [14.8, -2.6], [14.9, 1.2], [10.9, 4.2], [6.8, 4.1]], g = p.grow(choir, 0.35), top = [9.6, 11, MID], root = [6.6, 11, MID];
  dress(choir, E); edges(choir).slice(0, 5).forEach((e, i) => f.row(e, 1, 2.2, 1.3, 2.9, w));
  for (let i = 0; i < 5; i++) { const a = [g[i][0], E, g[i][1]], b = [g[i + 1][0], E, g[i + 1][1]]; if (i === 0 || i === 4) f.quad(PANTILE, a, b, i ? root : top, i ? top : root, [0, 1, 0]); else f.tri(PANTILE, a, b, top, [0, 1, 0]); }
  // Tower at the west end: thick and white all the way up, under a square rounded hood of green copper that ends in a point.
  const cx = -11.6, cz = -1.5, TOP = 14.4;
  dress(tower, TOP);
  for (const e of edges(tower)) f.row(e, 1, 11.2, 1.2, 2.1, { ...w, glass: LOUVRE, bars: [0, 5], lit: 0 });
  const RISE = [0, 0.35, 1.7, 2.9, 3.8, 4.4], IN = [-0.45, -0.4, 0.25, 1.15, 2.2, 3.3];
  const ring = (k) => p.grow(tower, -IN[k]).map(([x, z]) => [x, TOP + RISE[k], z]);
  for (let k = 0; k < 5; k++) { const low = ring(k), high = ring(k + 1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.quad(COPPER, low[i], low[j], high[j], high[i], k ? [0, 1, 0] : [low[i][0] + low[j][0] - 2 * cx, 0, low[i][2] + low[j][2] - 2 * cz]); } }
  f.quad(CHALK_TRIM, ...ring(0), [0, -1, 0]);
  p.ball(0.2, C.gold, cx, TOP + 4.6, cz); p.box(0.1, 1.4, 0.1, C.gold, cx, TOP + 5.4, cz); p.box(0.1, 0.1, 0.8, C.gold, cx, TOP + 5.6, cz);
  f.window(-14.9, cz, -1, 0, 0.4, 1.7, 2.9, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.3, out: 0.18, bars: [1, 1], bar: OAK_BAR }); p.steps(-15.1, cz, -1, 0, 2.8, 0.4, 0.8);
  f.window(-14.9, cz, -1, 0, 5.2, 0.9, 1.9, { ...w, bars: [1, 2] }); for (const [x, z, nx, nz] of [[-14.9, cz, -1, 0], [cx, 1.9, 0, 1], [cx, -4.9, 0, -1]]) { p.disc(1.08, DARK, x, 9.4, z, nx, nz, 0.06); f.clock(x, z, nx, nz, 9.4, 0.8); }
}
