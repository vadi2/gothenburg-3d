// Viktoriahuset at the end of Linnégatan. (Mariakyrkan and Sankt Jakobs kyrka, once in here too: mariakyrkan-jakob.js.)
// Outlines come from the map data. Which part is nave, porch or hall, and all heights, window rows, roofs, turrets,
// materials and colours are interpretations; the roof of Viktoriahuset is read off the aerial photo.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const RED = brick('#9b7f71'), RED_DARK = brick('#75594e'), BUFF = stone('#bdb09a'), TILES_RED = paint('#96523f', 'tile'), ROUGH = paint('#8d857a', 'granite');
const OAK = paint('#4c3727', 'wood'), OAK_BAR = paint('#694d38', 'wood');
const IRON = paint('#25292b', 0), SKYLIGHT = paint('#39424b', 0), LAMP = paint('#d2bb88', 'paneLit');

export default [
  { name: 'Viktoriahuset', at: [-963, 1184], origin: [-963, 1184], heading: 100.9, door: [3.15, 10.4], build: viktoria },
];

const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };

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
