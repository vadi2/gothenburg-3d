// Lorensbergsteatern, Sjöfartsmuseet and Örgryte gamla kyrka.
// Plans follow the map outlines. The map data has no colours or roof shapes for them: walls, roofs, heights, windows, doors
// and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const STAGE = plaster('#e8dcc0'), STAGE_TRIM = plaster('#f5efdf'), STAGE_LOW = stone('#cbbfa6'), GREEN_TIN = metal('#7da392'), LEAD = metal('#5a6164');
const HULL = brick('#8a6a5a'), HULL_DARK = brick('#6f5549'), LIMESTONE = stone('#c9c1ae'), COPPER = metal('#86b09e');
const CHALK = plaster('#edeae0'), CHALK_TRIM = plaster('#dcd6c6'), SHINGLE = paint('#46423d', 'slate'), TAR = paint('#3a3029', 'wood');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), LOUVRE = paint('#2c2a27', 'wood');

export default [
  { name: 'Lorensbergsteatern', at: [788.7, 1001.2], origin: [788.7, 1001.2], heading: -44.1, door: [35, 0], build: theatre },
  { name: 'Sjöfartsmuseet', at: [-2068.2, 893.5], origin: [-2068.2, 893.5], heading: 29.6, door: [4, 18.5], build: maritime },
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

/** Sjöfartsmuseet, 1933: a severe brick block on the edge of the hill, its front to the park and a high back to the river. */
function maritime(p, f, drop) {
  const main = rect(-26, 34.4, -13.7, 16.5), link = rect(-32, -25.8, -1.1, 5.3), west = rect(-39.8, -31.6, -6.9, 10.7), EAVE = 11.6, X = 4.2;
  const w = { frame: LIMESTONE, fw: 0.14, bars: [1, 2], sill: 0.16, lit: 0.45 };
  const dress = (r, eave) => { f.band(r, -drop, -3.6, 0.18, C.granite); f.walls(r, -3.6, eave, HULL); f.band(r, 0.4, 0.8, 0.14, LIMESTONE); f.band(r, eave - 0.9, eave - 0.72, 0.08, HULL_DARK); f.band(r, eave - 0.35, eave, 0.4, LIMESTONE); };
  const [north, east, south, side] = edges(main);
  dress(main, EAVE); f.hip(-26, 34.4, -13.7, 16.5, EAVE, 15.2, COPPER, { over: 0.6, end: 13 });
  // Drainpipes at the corners and between the windows.
  for (const [e, ts] of [[north, [0.5, north.len / 3, (north.len * 2) / 3, north.len - 0.5]], [south, [0.4, south.len - 0.4]], [east, [0.5, east.len - 0.5]]]) for (const t of ts) { const [x, z] = at(e, t); p.cyl(0.07, 0.07, e === south ? 11.6 : 15.2, 6, LEAD, x + e.n[0] * 0.2, e === south ? 5.4 : 3.6, z + e.n[1] * 0.2); }
  // Front: seven windows on either side of a stone doorway two storeys high.
  for (const e of [span(south, 0.6, 25.4), span(south, south.len - 25.4 - 0.6, south.len - 0.6)]) { f.row(e, 7, 1.7, 1.3, 2.2, w); f.row(e, 7, 5.7, 1.5, 3.8, { ...w, bars: [1, 4] }); }
  const D = rect(X - 4.2, X + 4.2, 12, 17.1), z = 17.1;
  f.walls(D, -drop, EAVE + 0.8, LIMESTONE); f.band(D, EAVE + 0.4, EAVE + 0.9, 0.25, LIMESTONE); f.quad(COPPER, ...D.map(([a, b]) => [a, EAVE + 0.85, b]), [0, 1, 0]);
  f.window(X, z, 0, 1, 0.75, 2.6, 3.7, { glass: OAK, frame: LIMESTONE, fw: 0.34, out: 0.2, bars: [3, 3], bar: OAK_BAR, hood: 0.7 }); p.steps(X, z + 0.2, 0, 1, 5, 0.75, 1);
  for (const o of [-2.4, 0, 2.4]) f.window(X + o, z, 0, 1, 6, 1.4, 4.4, { ...w, bars: [1, 5], lit: 1 });
  // Back and ends: the hill drops, so two more storeys come out of the ground.
  for (const [e, n] of [[north, 15], [east, 7]]) {
    f.row(e, n, 1.7, 1.3, 2.2, w); f.row(e, n, 5.7, 1.5, 3.8, { ...w, bars: [1, 4] });
    const low = (i) => e === east && i > 2; // the park side of the end wall stays in the hill
    f.row(e, n, -2.6, 1.3, 1.9, { ...w, bars: [1, 1], skip: low }); f.row(e, n, -5.6, 1.1, 1.3, { ...w, bars: [1, 0], proud: 0.18, lit: 0.2, skip: (i) => e === east || i % 5 === 2 });
  }
  f.row(side, 7, 5.7, 1.5, 3.8, { ...w, bars: [1, 4] });
  // Link and west pavilion.
  dress(link, 7.4); f.quad(COPPER, ...p.grow(link, 0.4).map(([a, b]) => [a, 7.4, b]), [0, 1, 0]); for (const i of [0, 2]) f.row(edges(link)[i], 2, 1.7, 1.2, 3.6, { ...w, bars: [1, 3], margin: 0.3 });
  dress(west, 9); f.hip(-39.8, -31.6, -6.9, 10.7, 9, 11.4, COPPER, { over: 0.5, end: 3.6 });
  { const [n, , s, o] = edges(west); f.row(o, 5, 5, 1.3, 2.6, w); f.row(o, 5, 1.7, 1.3, 1.9, { ...w, bars: [1, 1] }); f.row(o, 5, -2.2, 1.2, 1.5, { ...w, bars: [1, 1] }); for (const e of [n, s]) { f.row(e, 2, 5, 1.3, 2.6, w); f.row(e, 2, 1.7, 1.3, 1.9, { ...w, bars: [1, 1] }); } }
  for (const [x, zc] of [[-14, 6], [22, -6]]) f.chimney(x, zc, 12, 17.2, 1.8, 1.1, HULL_DARK);
}

/** Örgryte gamla kyrka: a small whitewashed country church, thick walls and small windows, now inside the city. */
function orgryte(p, f, drop) {
  const nave = rect(-8.5, 7, -6.2, 4), cross = rect(-2, 7, -11.2, 11.1), tower = rect(-14.9, -8.3, -4.9, 1.9), E = 6.4, MID = -1.1;
  const w = { arch: true, frame: CHALK_TRIM, fw: 0.14, bars: [2, 3], lit: 1, sill: 0.14 };
  const dress = (r, eave) => { f.band(r, -drop, 0.5, 0.14, C.granite); f.walls(r, 0.5, eave, CHALK); f.band(r, eave - 0.3, eave, 0.22, CHALK_TRIM); };
  dress(nave, E); f.hip(-8.5, 8, -6.2, 4, E, 11.4, SHINGLE, { over: 0.35, end: 0, wall: CHALK });
  dress(cross, E); f.hip(-2, 7, -11.2, 11.1, E, 11.2, SHINGLE, { over: 0.35, end: 0, wall: CHALK });
  const [n, , s] = edges(nave); f.row(span(n, 0.6, 6), 1, 2.2, 1.5, 2.9, w); f.row(span(s, s.len - 6, s.len - 0.6), 1, 2.2, 1.5, 2.9, w);
  for (const [e, sg] of [[edges(cross)[0], -1], [edges(cross)[2], 1]]) {
    const zc = sg < 0 ? -11.2 : 11.1;
    if (sg > 0) { f.window(2.5, zc, 0, 1, 0.45, 1.5, 2.6, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.22, out: 0.16, bars: [1, 1], bar: OAK_BAR }); p.steps(2.5, zc + 0.2, 0, 1, 2.4, 0.45, 0.6); f.row(e, 2, 2.4, 1.1, 2.5, { ...w, margin: 0.4 }); } else f.row(e, 2, 2.2, 1.5, 2.9, w);
    f.window(2.5, zc, 0, sg, 7.4, 0.9, 1.4, { ...w, bars: [1, 1] });
  }
  for (const i of [1, 3]) { const e = edges(cross)[i]; for (const [a, b] of i === 1 ? [[0.3, 4.9], [e.len - 6.8, e.len - 0.3]] : [[0.3, 6.8], [e.len - 4.9, e.len - 0.3]]) f.row(span(e, a, b), 1, 2.2, 1.4, 2.9, w); }
  // Choir with a slanted end.
  const choir = [[6.8, -6.1], [11.5, -6], [14.8, -2.6], [14.9, 1.2], [10.9, 4.2], [6.8, 4.1]], g = p.grow(choir, 0.35), top = [9.6, 11, MID], root = [6.6, 11, MID];
  dress(choir, E); edges(choir).slice(0, 5).forEach((e, i) => f.row(e, 1, 2.2, 1.3, 2.9, w));
  for (let i = 0; i < 5; i++) { const a = [g[i][0], E, g[i][1]], b = [g[i + 1][0], E, g[i + 1][1]]; if (i === 0 || i === 4) f.quad(SHINGLE, a, b, i ? root : top, i ? top : root, [0, 1, 0]); else f.tri(SHINGLE, a, b, top, [0, 1, 0]); }
  // Tower at the west end: white below, a tarred wooden belfry, a curved hood, lantern and spire.
  const cx = -11.6, cz = -1.5, B = rect(cx - 2.9, cx + 2.9, cz - 2.9, cz + 2.9), up = (y, h) => p.grow(B, h).map(([a, b]) => [a, y, b]);
  dress(tower, 11.4); f.quad(SHINGLE, ...p.grow(tower, 0.3).map(([a, b]) => [a, 11.4, b]), [0, 1, 0]);
  f.walls(B, 11.4, 15.4, TAR); f.band(B, 15.1, 15.4, 0.3, TAR);
  for (const e of edges(B)) { f.row(e, 2, 12.1, 1.1, 2.3, { arch: true, glass: LOUVRE, frame: TAR, fw: 0.12, bars: [0, 5], margin: 0.8 }); }
  const rings = [up(15.4, 0.35), up(16.6, -0.35), up(17.6, -1.3), up(18.3, -1.75)];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.quad(SHINGLE, rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i], [0, 1, 0]); }
  p.cyl(0.95, 1, 2, 8, TAR, cx, 19.3, cz); p.cyl(1.25, 1.25, 0.16, 8, SHINGLE, cx, 20.35, cz); p.cyl(0.05, 1.2, 5, 8, SHINGLE, cx, 22.9, cz);
  p.ball(0.2, C.gold, cx, 25.5, cz); p.box(0.1, 1.4, 0.1, C.gold, cx, 26.3, cz); p.box(0.1, 0.1, 0.8, C.gold, cx, 26.5, cz);
  f.window(-14.9, cz, -1, 0, 0.4, 1.7, 2.9, { arch: true, glass: OAK, frame: CHALK_TRIM, fw: 0.3, out: 0.18, bars: [1, 1], bar: OAK_BAR }); p.steps(-15.1, cz, -1, 0, 2.8, 0.4, 0.8);
  f.window(-14.9, cz, -1, 0, 5.2, 0.9, 1.9, { ...w, bars: [1, 2] }); for (const [x, z, nx, nz] of [[-14.9, cz, -1, 0], [cx, 1.9, 0, 1], [cx, -4.9, 0, -1]]) { p.disc(1.08, TAR, x, 9.4, z, nx, nz, 0.06); f.clock(x, z, nx, nz, 9.4, 0.8); }
}
