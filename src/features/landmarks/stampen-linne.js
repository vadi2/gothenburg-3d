// Viktoriahuset at the end of Linnégatan, Mariakyrkan by the canal in Stampen, and Sankt Jakobs kyrka.
// Outlines come from the map data. Which part is nave, porch or hall, and all heights, window rows, roofs, turrets,
// materials and colours are interpretations; the roof of Viktoriahuset is read off the aerial photo.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const RED = brick('#9b7f71'), RED_DARK = brick('#75594e'), BUFF = stone('#bdb09a'), TILES_RED = paint('#96523f', 'tile'), ROUGH = paint('#8d857a', 'granite');
const WHITE = plaster('#dedbd0'), WHITE_TRIM = plaster('#ece9df'), TILES = paint('#7d5a4b', 'tile'), COPPER = paint('#83aa9b', 'copper');
const SAND = plaster('#cfc4a8'), SAND_TRIM = plaster('#e5dfcd'), TILES_DARK = paint('#6b4c42', 'tile');
const OAK = paint('#4c3727', 'wood'), OAK_BAR = paint('#694d38', 'wood'), GREEN = paint('#44544a', 'wood'), GREEN_BAR = paint('#5a6b60', 'wood'), LOUVRE = paint('#3d3a35', 'wood');
const IRON = paint('#25292b', 0), SKYLIGHT = paint('#39424b', 0), LAMP = paint('#d2bb88', 'paneLit'), FELT = paint('#66696a', 0);

export default [
  { name: 'Viktoriahuset', at: [-963, 1184], origin: [-963, 1184], heading: 100.9, door: [3.15, 10.4], build: viktoria },
  { name: 'Mariakyrkan', at: [1241, -63], origin: [1241, -63], heading: -1.6, door: [2.15, 10.2], hall: true, build: maria },
  { name: 'Sankt Jakobs kyrka', at: [477, 460], origin: [477, 460], heading: 39.7, door: [-2.7, 7.8], hall: true, build: jakob },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };
const cross = (p, x, y, z, k = 1) => { p.box(0.1 * k, 1.5 * k, 0.1 * k, C.gold, x, y + 0.75 * k, z); p.box(0.8 * k, 0.1 * k, 0.1 * k, C.gold, x, y + 1.05 * k, z); p.ball(0.17 * k, C.gold, x, y, z); };

/** Viktoriahuset: a long brick house with a wing at each end, three storeys on a base that grows as the ground falls. */
function viktoria(p, f, drop) {
  const LOW = 4.4, EAVE = 13.2, main = rect(-14.3, 14.7, -8.3, 7.7), wings = [rect(-22.7, -14.3, -10.8, 10.8), rect(14.8, 23.2, -11.3, 10.7)], body = [main, ...wings];
  const w = { frame: BUFF, fw: 0.17, bars: [1, 3], bar: OAK_BAR, sill: 0.16, lit: 0.5 };
  for (const r of body) {
    f.band(r, -drop, 0.9, 0.18, ROUGH); f.walls(r, 0.9, EAVE, RED); f.band(r, LOW, LOW + 0.3, 0.16, BUFF); f.band(r, 8.75, 8.9, 0.07, BUFF);
    f.band(r, EAVE - 1.05, EAVE - 0.9, 0.07, BUFF); f.band(r, EAVE - 0.4, EAVE, 0.45, RED_DARK);
    for (let y = 1.6; y < LOW - 0.3; y += 0.7) f.band(r, y, y + 0.14, 0.04, RED_DARK);
  }
  const rows = (e, n, m = 0.7) => {
    f.row(e, n, -1.75, 1.1, 0.95, { frame: ROUGH, fw: 0.12, bars: [1, 0], margin: m, proud: 0.18, lit: 0.3 });
    f.row(e, n, 1.45, 1.35, 2.35, { ...w, margin: m }); f.row(e, n, 5.3, 1.35, 2.75, { ...w, arch: true, margin: m }); f.row(e, n, 9.4, 1.25, 2.2, { ...w, margin: m, bars: [1, 2] });
    // Small corbels under the eaves.
    const k = Math.round(e.len / 0.75); for (let i = 0; i < k; i++) { const t = (i + 0.5) / k; f.block(e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t, ...e.n, 0.26, EAVE - 0.72, EAVE - 0.4, 0.26, BUFF); }
  };
  const [back, , front] = edges(main); rows(back, 11);
  // Long front: the middle bays belong to the entrance.
  const side = (a, b) => ({ a: [a, 7.7], b: [b, 7.7], len: Math.abs(b - a), n: [0, 1] }); rows(side(14.7, 7.2), 3, 0.3); rows(side(-1, -14.3), 5, 0.3);
  wings.forEach((r, i) => {
    const [n, east, s, west] = edges(r), outer = i ? east : west, zs = i ? 1 : 1;
    rows(n, 2, 1); rows(s, 2, 1); rows(outer, 6, 0.9); for (const e of [n, s]) for (const t of [0.4, e.len - 0.4]) f.pilaster(e, t, LOW + 0.3, EAVE - 1.05, 0.65, 0.14, RED_DARK, false);
    const x0 = r[0][0], x1 = r[1][0], c = (x0 + x1) / 2; f.hip(x0, x1, r[0][1], r[2][1], EAVE, 18.6, TILES_RED, { over: 0.5, end: 3.2 });
    // Gabled roof window in the middle of the wing's front.
    f.block(c, r[2][1] - 0.9, 0, zs, 2.9, EAVE, 16, 0.95, RED); f.pediment(c, r[2][1] + 0.05, 0, 1, 2.9, 16, 1.25, 3, RED, BUFF, TILES_RED, 0.2); f.window(c, r[2][1] + 0.05, 0, 1, EAVE + 0.6, 1.2, 1.9, { ...w, arch: true, bars: [1, 1] });
    for (const e of [n, s]) f.drain(e, i ? 0.15 : e.len - 0.15, -drop, EAVE - 0.4, { out: 0.2 });
  });
  f.hip(-17.35, 17.85, -8.3, 7.7, EAVE, 17.8, TILES_RED, { over: 0.45, end: 0 }); // into the roofs of the wings
  // A pale line of sheet along the ridges, four small gabled dormers, three skylights by the ridge.
  const cap = (x, z, nx, nz, len, y0, y1) => { f.block(x, z, nx, nz, len, y0, y1, 0.3, BUFF); f.back(x, z, nx, nz, len, y0, y1, BUFF); };
  cap(0.2, -0.45, 0, 1, 35.8, 17.68, 17.94); for (const [c, z] of [[-18.5, 0], [19, -0.3]]) cap(c - 0.15, z, 1, 0, 15, 18.4, 18.74);
  for (const [x, s] of [[13.1, -1], [4.1, -1], [-4.7, -1], [11.2, 1]]) {
    const z = s > 0 ? 7 : -7.6; // the front of the dormer
    f.block(x, z - s * 3.2, 0, s, 1.5, 13.4, 15.5, 3.2, TILES_RED); f.pediment(x, z, 0, s, 1.5, 15.5, 0.65, 4.95, RED, BUFF, TILES_RED, 0.15);
    f.window(x, z, 0, s, 14.05, 0.85, 0.88, { frame: BUFF, fw: 0.1, bars: [1, 0], bar: OAK_BAR, lit: 0.3 });
  }
  { const S = 4.6 / 8.45, P = (x, z, up) => [x, 17.8 - (z + 0.3) * S + up, z]; // on the front slope
    for (const x of [-3, -5.2, -7.4]) for (const [w, h, up, hex] of [[0.5, 0.65, 0.07, OAK_BAR], [0.4, 0.55, 0.09, SKYLIGHT]]) f.quad(hex, P(x - w, 1.9 + h, up), P(x + w, 1.9 + h, up), P(x + w, 1.9 - h, up), P(x - w, 1.9 - h, up), [0, 1, 0]); }
  // Entrance bay under a gable.
  { const X = 3.15, H = 4.1, z = 8.5, G = rect(X - H, X + H, 3, z), T = 14.4;
    f.band(G, -drop, 0.9, 0.18, ROUGH); f.walls(G, 0.9, T, RED); f.band(G, LOW, LOW + 0.3, 0.16, BUFF); for (let y = 1.6; y < LOW - 0.3; y += 0.7) f.band(G, y, y + 0.14, 0.04, RED_DARK);
    f.pediment(X, z, 0, 1, H * 2, T, 3, 8.6, RED, BUFF, TILES_RED, 0.4); p.disc(0.85, BUFF, X, T + 1.25, z, 0, 1, 0.12); p.disc(0.6, RED_DARK, X, T + 1.25, z, 0, 1, 0.16);
    for (const k of [-1, 0, 1]) { f.window(X + k * 2.35, z, 0, 1, 5.3, 1.5, 3.1, { ...w, arch: true, lit: 0.9 }); f.window(X + k * 2.35, z, 0, 1, 9.7, 1.3, 2.5, { ...w, arch: true, bars: [1, 2] }); }
    for (const s of [-1, 1]) { f.block(X + s * 3.75, z, 0, 1, 0.6, LOW + 0.3, T - 0.45, 0.16, RED_DARK); f.window(X + s * 2.75, z, 0, 1, 1.6, 0.8, 2.2, { ...w, bars: [0, 2], lit: 1 }); lantern(p, X + s * 1.95, 2.7, z); }
    f.window(X, z, 0, 1, 0.5, 2, 3.4, { arch: true, glass: OAK, panes: true, frame: BUFF, fw: 0.3, out: 0.2, bars: [1, 1], bar: OAK_BAR, depth: 0.3, proud: 0.18 }); f.block(X, z, 0, 1, 0.4, 3.95, 4.75, 0.34, BUFF); p.steps(X, z + 0.18, 0, 1, 3, 0.5, 1.1); }
  for (const [x, z] of [[-9, 0], [10, -2]]) f.chimney(x, z, 15.5, 20.2, 1.6, 0.95, RED_DARK);
  for (const [x, z] of [[-18.5, -3], [19, -3]]) f.chimney(x, z, 16.5, 20.8, 1.5, 0.9, RED_DARK);
}

/** Mariakyrkan: a small, plain church in white plaster by the canal, with a low tiled roof and a wooden bell turret. */
function maria(p, f, drop) {
  const EAVE = 6.6, w = { frame: WHITE_TRIM, fw: 0.2, bars: [2, 5], bar: C.trim, arch: true, sill: 0.18, lit: 0.9 };
  const block = (r, eave) => { f.band(r, -drop, 0.55, 0.12, ROUGH); f.walls(r, 0.55, eave, WHITE); f.band(r, eave - 0.55, eave - 0.42, 0.08, WHITE_TRIM); f.band(r, eave - 0.32, eave, 0.36, WHITE_TRIM); };
  const nave = rect(-12.9, 17.4, -6.3, 6.85), [north, east, south, west] = edges(nave); block(nave, EAVE); f.hip(-12.9, 17.4, -6.3, 6.85, EAVE, 11.6, TILES, { over: 0.45, end: 4.5 });
  for (const e of [north, east, south, west]) for (const t of [0.42, e.len - 0.42]) f.pilaster(e, t, 0.55, EAVE - 0.55, 0.7, 0.12, WHITE_TRIM, false);
  for (const x of [-10.2, -6.8, -3.4, 8.2, 11.6, 15]) f.window(x, 6.85, 0, 1, 1.75, 1.5, 3.7, w);
  for (const x of [-10, -6, -2, 2, 5.8, 15.2]) f.window(x, -6.3, 0, -1, 1.75, 1.5, 3.7, w);
  for (const z of [-3, 3.5]) f.window(17.4, z, 1, 0, 1.75, 1.5, 3.7, w);
  // Porch towards the street, sacristy at the back, low room at the west end.
  const porch = rect(-0.8, 5.05, 4, 8.95); block(porch, 6.9); f.pediment(2.12, 8.95, 0, 1, 5.85, 6.9, 1.9, 5.2, WHITE, WHITE_TRIM, TILES, 0.36);
  f.window(2.12, 8.95, 0, 1, 0.35, 1.8, 3.2, { arch: true, glass: GREEN, frame: BUFF, fw: 0.26, out: 0.18, bars: [1, 1], bar: GREEN_BAR, depth: 0.28, proud: 0.12 });
  f.window(2.12, 8.95, 0, 1, 4.35, 1.1, 1.1, { frame: WHITE_TRIM, fw: 0.14, bars: [1, 1], bar: C.trim, arch: 0.5, lit: 1 }); for (const s of [-1, 1]) { f.block(2.12 + s * 2.55, 8.95, 0, 1, 0.6, 0.55, 6.35, 0.12, WHITE_TRIM); lantern(p, 2.12 + s * 1.6, 2.4, 8.95); } p.steps(2.12, 9.05, 0, 1, 2.6, 0.35, 0.35);
  const sac = rect(8.15, 12.9, -10.45, -5); block(sac, 4.6); f.hip(8.15, 12.9, -10.45, -5, 4.6, 6.6, TILES, { over: 0.3 }); f.window(10.5, -10.45, 0, -1, 1.5, 1.2, 1.9, { ...w, bars: [1, 2] });
  const room = rect(-15.8, -12, -4.85, 5.1); block(room, 4.6); f.quad(TILES, [-16.15, 4.55, -5.2], [-16.15, 4.55, 5.45], [-12.8, 6.1, 5.45], [-12.8, 6.1, -5.2], [-0.4, 1, 0]); for (const [z, s] of [[-4.85, -1], [5.1, 1]]) f.tri(WHITE, [-15.8, 4.6, z], [-12.8, 4.6, z], [-12.8, 6, z], [0, 0, s]);
  for (const z of [-2.2, 2.4]) f.window(-15.8, z, -1, 0, 1.4, 1.2, 1.9, { ...w, bars: [1, 2] });
  // Bell turret on the ridge.
  { const X = -5.5, z = 0.28, sq = (h) => rect(X - h, X + h, z - h, z + h), a = sq(1.45), b = sq(1.15);
    f.walls(a, 9.6, 12.6, WHITE); f.band(a, 12.4, 12.6, 0.18, WHITE_TRIM); lid(f, p.grow(a, 0.18), [X, z], 12.6, COPPER); f.walls(b, 12.6, 15.3, WHITE_TRIM); f.band(b, 15.05, 15.3, 0.22, WHITE_TRIM);
    for (const e of edges(b)) f.window(...mid(e), ...e.n, 12.95, 0.95, 1.8, { arch: true, glass: LOUVRE, frame: WHITE_TRIM, fw: 0.1, bars: [0, 8], bar: OAK_BAR, depth: 0.1 });
    p.lathe([[1.75, 0], [1.5, 0.5], [0.95, 0.95], [0.45, 1.3], [0.38, 2.1], [0.05, 3.4]], 12, COPPER, X, 15.3, z); cross(p, X, 18.7, z); }
  f.drain(south, 0.95, -drop, EAVE - 0.32, { out: 0.2 }); f.drain(south, south.len - 0.95, -drop, EAVE - 0.32, { out: 0.2 });
}

/** Sankt Jakobs kyrka: a nave with a porch, a parish hall beside it and a wing that joins them round a small forecourt. */
function jakob(p, f, drop) {
  const w = { frame: SAND_TRIM, fw: 0.16, bars: [1, 5], bar: C.trim, arch: true, sill: 0.16, lit: 0.8 }, small = { ...w, arch: false, bars: [1, 2] };
  const block = (r, eave) => { f.band(r, -drop, 0.6, 0.14, ROUGH); f.walls(r, 0.6, eave, SAND); f.band(r, eave - 0.3, eave, 0.3, SAND_TRIM); return edges(r); };
  // Nave, steep roof, gable to the street.
  const nave = block(rect(-7.35, 1.3, -12, 4.95), 8.2); f.hip(-7.35, 1.3, -12, 4.95, 8.2, 14.6, TILES_DARK, { over: 0.4, end: 0, wall: SAND });
  for (const z of [-5.4, -2.2, 1, 3.6]) f.window(-7.35, z, -1, 0, 2, 0.95, 4.6, w); for (const z of [-0.6, 2.4]) f.window(1.3, z, 1, 0, 2, 0.95, 4.6, w);
  for (const [k, h] of [[-1, 1.9], [0, 2.7], [1, 1.9]]) f.window(-3.02 + k * 1.05, 4.95, 0, 1, 8.3, 0.6, h, { ...w, bars: [0, 3], lit: 1 }); f.window(-3.02, 4.95, 0, 1, 12, 0.5, 0.9, { arch: true, glass: LOUVRE, frame: SAND_TRIM, fw: 0.1, bars: [0, 4], bar: OAK_BAR });
  for (const s of [-1, 1]) f.block(-3.02 + s * 4.02, 4.95, 0, 1, 0.6, 0.6, 7.9, 0.18, SAND_TRIM);
  // Porch.
  const X = -2.7, porch = rect(-5.8, 0.4, 4, 6.6); block(porch, 5.3); f.pediment(X, 6.6, 0, 1, 6.2, 5.3, 2.3, 1.7, SAND, SAND_TRIM, TILES_DARK, 0.34);
  f.window(X, 6.6, 0, 1, 0.45, 2, 3.4, { arch: true, glass: OAK, frame: BUFF, fw: 0.32, out: 0.2, bars: [1, 1], bar: OAK_BAR, depth: 0.34, proud: 0.14 }); for (const s of [-1, 1]) { f.window(X + s * 2.3, 6.6, 0, 1, 1.8, 0.55, 1.8, { ...w, bars: [0, 2], lit: 1 }); lantern(p, X + s * 1.6, 2.6, 6.6); } p.steps(X, 6.74, 0, 1, 2.9, 0.45, 0.9);
  // Parish hall, two storeys, gable to the street.
  const [, hEast, hFront, hWest] = block(rect(5.5, 17, -13, 13.5), 7.4); f.hip(5.5, 17, -13, 13.5, 7.4, 12.6, TILES_DARK, { over: 0.4, end: 0, wall: SAND });
  f.band(rect(5.5, 17, -13, 13.5), 3.95, 4.1, 0.07, SAND_TRIM); f.row(hFront, 4, 1.4, 1.15, 1.9, { ...small, margin: 0.7 }); f.row(hFront, 4, 4.6, 1.15, 2, { ...small, margin: 0.7 }); for (const k of [-1, 1]) f.window(11.25 + k * 1.1, 13.5, 0, 1, 8.2, 1, 1.7, { ...w, bars: [1, 2] }); f.window(11.25, 13.5, 0, 1, 10.6, 0.7, 0.7, { frame: SAND_TRIM, fw: 0.1, arch: 0.35, bars: [1, 1], bar: C.trim });
  f.row(hEast, 8, 1.4, 1.15, 1.9, { ...small, margin: 0.8 }); f.row(hEast, 8, 4.6, 1.15, 2, { ...small, margin: 0.8 }); for (const z of [0.6, 4.2, 7.8, 11.4]) f.window(5.5, z, -1, 0, 1.4, 1.15, 1.9, small); for (const z of [-0.4, 2.6, 5.6, 8.6, 11.6]) f.window(5.5, z, -1, 0, 4.6, 1.15, 2, small);
  // Wing at the back.
  const [bNorth, , , bWest] = block(rect(-10.7, 17, -19.2, -7.8), 7.4); f.hip(-10.7, 17, -19.2, -7.8, 7.4, 12.6, TILES_DARK, { over: 0.4, end: 4 });
  f.row(bNorth, 8, 1.4, 1.15, 1.9, { ...small, margin: 0.8 }); f.row(bNorth, 8, 4.6, 1.15, 2, { ...small, margin: 0.8 }); f.row(bWest, 3, 1.4, 1.15, 1.9, { ...small, margin: 0.8 }); f.row(bWest, 3, 4.6, 1.15, 2, { ...small, margin: 0.8 });
  // The link that closes the forecourt, with a glazed door.
  const link = rect(1, 5.7, -8, -2.4); block(link, 4.2); lid(f, p.grow(link, 0.3), [3.3, -5], 4.22, FELT); f.window(3.4, -2.4, 0, 1, 0.3, 1.6, 2.7, { glass: OAK, panes: true, frame: SAND_TRIM, fw: 0.16, out: 0.12, bars: [1, 1], bar: OAK_BAR, proud: 0.14 }); p.steps(3.4, -2.26, 0, 1, 2.2, 0.3, 0.6);
  // Bell turret astride the nave roof.
  { const c = -3.02, z = 1.6, b = rect(c - 0.95, c + 0.95, z - 0.95, z + 0.95); f.walls(b, 12.6, 17.2, COPPER); f.band(b, 15, 15.12, 0.1, COPPER); f.band(b, 17, 17.2, 0.2, COPPER); for (const e of edges(b)) f.window(...mid(e), ...e.n, 15.3, 0.85, 1.5, { arch: true, glass: LOUVRE, frame: COPPER, fw: 0.08, bars: [0, 7], bar: OAK_BAR, depth: 0.08 }); f.pinnacle(c, z, 17.2, 17.25, 4.4, 2.3, COPPER, COPPER); cross(p, c, 21.5, z); }
  f.drain(nave[3], 0.4, -drop, 7.9, { out: 0.2 }); f.drain(hWest, 0.4, -drop, 7.1, { out: 0.2 }); f.drain(hEast, 0.4, -drop, 7.1, { out: 0.2 }); f.chimney(8.5, -13.5, 10, 14.6, 1.3, 0.8, TILES_DARK);
}
