// Kungsportsavenyn 4 to 14, the post-war east side between Storgatan and Vasagatan. No. 14 (1940, Nils Olsson) is cream plaster over a
// floor of red-brown stone, with balconies rounded at their ends and one that goes round the corner; nos 10 to 12 (1969) and 6 to 8 (1970, Johan Tuvert) are
// pale concrete slabs with upright joints and dark windows, a stack of bays each; no. 4 (1939, A. M. Stark) is white with balconies of
// ribbed green copper. After photographs of 2011 (docs/reference/kungsportsavenyn.md); no. 4 and nos 6 to 8 are at the edge of them, so the number
// of their windows is a guess. Outlines, eaves and roofs after the city's base map and its aerial photo of 2025; the yard sides are drawn
// plainly, unseen. Local frame: +x along the avenue towards the north (Storgatan), z = 0 its building line, +z into the block.
// Heights are metres above the sea; Y() takes them to the model's own.
import { paint } from '../../core/landmark-kit.js';
import { balcony, kerb, rail, tray, wallOf } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { edges, lid, rect } from './facade.js';
import { counter } from './haga-dragonen.js';

const CREAM = paint('#ddd8c9', 'ochre'), RUSSET = paint('#8d6d5c', 'granite'), SLAB = paint('#bebdb8', 'ochre'), JOINT = paint('#a3a29d', 0), WHITE = paint('#dad9d4', 'ochre'), STONE = paint('#8f867a', 'granite'), TRIM = paint('#d8d8d3', 0);
const COPPER = paint('#7fa895', 'roofing'), PALE = paint('#b9d2c5', 'roofing'), TEAL = paint('#7f9c95', 0), RIB = paint('#8eaba3', 0), FELT = paint('#5a5c61', 'roofing'), FLOOR = paint('#a39c92', 'roofing'), DARK = paint('#2b2928', 0), PIPE = paint('#6d6f6e', 0);
const WINE = paint('#6b2c3b', 0), GLASS = paint('#4d5c62', 'paneLit'), OAK = paint('#4f3b2e', 'wood'), IRON = paint('#4a4d4c', 0), ROSY = paint('#a8796c', 'roofing'), BUSH = paint('#40553a', 0), WOOD = paint('#6d5236', 0), FENCE = paint('#c9cac6', 0);

const SEA = 6.1, Y = (s) => s - SEA, E = 26.3, S4 = 27.3; // eaves: the avenue, the wing on Storgatan
const N14 = 23.4, N12 = 58, N8 = 84.3, N4 = 109.1, D = 14.8, V = 30.8, W4 = 30.5; // northern ends of nos 14, 10-12, 6-8 and 4; depth; the wings on Vasagatan and on Storgatan
const FRONT = wallOf([0, 0], [N4, 0], [0, -1]), VASA = wallOf([0, 0], [0, V], [-1, 0]), STOR = wallOf([N4, 0], [N4, W4], [1, 0]);
/** Shops: wall, from, to, panes, which of them is the door, ground there. */
const SHOPS = [
  [FRONT, 0.6, 9.2, 3, 1, 7.45], [FRONT, 10.4, 22.6, 5, 3, 7.3], [FRONT, 24.2, 35, 4, 1, 7.12], [FRONT, 35.8, 46, 4, 2, 6.95], [FRONT, 46.8, 57.2, 4, 1, 6.75], [FRONT, 59, 70.6, 4, 2, 6.55], [FRONT, 71.6, 83.4, 4, 1, 6.3], [FRONT, 85, 96, 4, 2, 6.08], [FRONT, 97, 108.4, 4, 1, 5.9],
  [VASA, 0.8, 9.6, 4, 2, 7.52], [VASA, 11, 20, 4, 1, 7.46], [VASA, 21, 30, 4, 2, 7.42], [STOR, 0.7, 12, 4, 1, 5.72], [STOR, 13, 29.6, 6, 3, 5.62],
];
const middles = ([, t0, t1, n]) => range(n).map((i) => t0 + ((t1 - t0) * (i + 0.5)) / n);

function build(p, f, drop) {
  const foot = Math.min(-drop, -1.2), [AV, VA, ST] = [FRONT, VASA, STOR].map(along);
  const win = (P, t, s, w, h, o = {}) => { const [x, , z] = P(t, 0, 0); f.window(x, z, P.n[0], P.n[2], Y(s), w, h, { frame: TRIM, bar: TRIM, fw: 0.08, out: 0.03, bars: [1, 0], thick: 0.035, ...o }); };
  const course = (P, hex, t0, t1, s0, s1, d, d0 = 0) => ledge(f, P, hex, t0, t1, Y(s0), Y(s1), d, d0);
  const skin = (P, hex, t0, t1, s0, s1, d = 0) => field(f, P, hex, t0, t1, s0 === null ? foot : Y(s0), Y(s1), d);
  const awning = (P, a, b, s, hex) => { f.quad(hex, P(a, Y(s), 0.03), P(b, Y(s), 0.03), P(b, Y(s - 0.55), 0.8), P(a, Y(s - 0.55), 0.8), [P.n[0], 1, P.n[2]]); field(f, P, hex, a, b, Y(s - 0.8), Y(s - 0.55), 0.8); };
  const TOP = 10.65; // of the shop floor
  SHOPS.forEach((shop) => {
    const [e, t0, t1, n, door, g] = shop, P = along(e), w = (t1 - t0) / n;
    middles(shop).forEach((t, i) => (i === door ? win(P, t, g + 0.02, 1.4, 2.45, { glass: OAK, door: true, panes: true, fw: 0.1, frame: PIPE }) : win(P, t, g + 0.35, w - 0.3, 2.12, { glass: GLASS, frame: PIPE, fw: 0.06, bars: [0, 0] })));
    course(P, DARK, t0 - 0.2, t1 + 0.2, g + 2.62, Math.min(TOP - 0.15, g + 3.3), 0.14);
  });

  // No. 14: the shops and the floor above in red-brown stone, four cream floors, an edge of green copper and a terrace.
  {
    const floors = [15, 17.9, 20.8, 23.65], doors = { bars: [0, 0] };
    for (const [P, l] of [[AV, N14], [VA, V]]) { skin(P, RUSSET, 0, l, null, 14.1); skin(P, CREAM, 0, l, 14.1, E); course(P, COPPER, -0.1, l, E - 0.02, E + 0.22, 0.16); kerb(f, P, COPPER, 0, l, Y(E), Y(E + 0.22)); course(P, RUSSET, 0, l, TOP, TOP + 0.14, 0.06); }
    for (const [P, ts] of [[AV, [1.75, 4.9, 8.1, 12.6, 16, 19.4]], [VA, [2, 6.3, 10.6, 14.6, 18.3, 22, 25.4, 28.8]]]) for (const t of ts) { win(P, t, 11.6, 2.7, 1.7, { bars: [3, 0] }); course(P, TRIM, t - 1.4, t + 1.4, 11.15, 11.5, 0.06); }
    for (const s of floors) {
      win(AV, 1.3, s, 2.2, 1.6, { bars: [2, 0] }); win(VA, 1.2, s, 2, 1.6); win(VA, 3.4, s - 0.55, 1.1, 2.15, doors);
      tray(f, [[2.1, 0], [2, -0.75], [1.35, -1.25], [0.2, -1.3], [-0.75, -1.15], [-1.2, -0.6], [-1.3, 0.3], [-1.3, 5.7], [0, 5.7]], [-0.02, -0.02], Y(s - 0.7), CREAM, 1);
      for (const t of [5.1, 7.9]) win(AV, t, s, 1.15, 1.5); win(AV, 11, s - 0.55, 1, 2.1, doors); win(AV, 12.4, s, 1, 1.5); balcony(f, AV, 11.7, Y(s - 0.7), 3.3, 1.2, CREAM); win(AV, 15.6, s, 2.2, 1.6); win(AV, 19.3, s - 0.55, 1, 2.1, doors); win(AV, 21.6, s, 1.7, 1.5); balcony(f, AV, 19.8, Y(s - 0.7), 3, 1.2, CREAM);
      win(VA, 8.2, s, 2.7, 1.6); win(VA, 12, s, 2, 1.6); win(VA, 15, s, 1.1, 1.5); win(VA, 18, s - 0.55, 1, 2.1, doors); win(VA, 19.4, s, 1.1, 1.5); balcony(f, VA, 18.7, Y(s - 0.7), 3.4, 1.2, CREAM); win(VA, 22.6, s, 2, 1.6); win(VA, 25.2, s - 0.55, 1, 2.1, doors); balcony(f, VA, 25.6, Y(s - 0.7), 3, 1.2, CREAM); win(VA, 28.6, s, 2, 1.6);
    }
    for (const [P, ts] of [[AV, [9.4]], [VA, [13.4]]]) for (const t of ts) { const [x, , z] = P(t, 0, 0.05); f.block(x, z, P.n[0], P.n[2], 0.1, foot, Y(E - 0.1), 0.1, TRIM); }
    for (const [a, b, n] of [[[N14, D], [11.7, D], [0, 1]], [[11.7, D], [11.7, 22], [1, 0]], [[11.7, 22], [14.4, 22], [0, -1]], [[14.4, 22], [14.4, V], [1, 0]], [[0, V], [14.4, V], [0, 1]]]) { const e = wallOf(a, b, n); skin(along(e), CREAM, 0, e.len, null, E); } // the next houses stand against them
    // Terrace all round, penthouses under pale copper, conifers in tubs, a chimney.
    const y = Y(E); f.quad(FLOOR, [0, y, 0], [N14, y, 0], [N14, y, D], [0, y, D], UP); f.quad(FLOOR, [0, y, D], [11.7, y, D], [11.7, y, V], [0, y, V], UP); f.quad(FLOOR, [11.7, y, 22], [14.4, y, 22], [14.4, y, V], [11.7, y, V], UP); rail(p, AV, 0.1, N14, y + 0.2, -0.1, IRON); rail(p, VA, 0.1, V, y + 0.2, -0.1, IRON);
    for (const [P, a, b] of [[AV, 14, 20], [VA, 4.2, 8.4], [VA, 14, 21], [VA, 24, 29]]) ledge(f, P, FENCE, a, b, y + 0.15, y + 1.1, -0.05, -0.1), f.quad(FENCE, P(a, y + 0.15, -0.1), P(b, y + 0.15, -0.1), P(b, y + 1.1, -0.1), P(a, y + 1.1, -0.1), P.n.map((v) => -v));
    for (const [r, h] of [[rect(4, N14, 4.2, 12.6), 2.3], [rect(3.4, 10.4, 12.6, 29.5), 2.3], [rect(5.4, 9.2, 5.6, 9.2), 3.6], [rect(5, 8.2, 20, 24), 3.7]]) { for (const e of edges(r)) { const P = along(e), l = e.len; field(f, P, h > 3 ? COPPER : CREAM, 0, l, y, y + h); if (h < 3 && (e.n[1] < -0.9 || e.n[0] < -0.9)) range(Math.floor(l / 3.4)).forEach((i) => win(P, 1.9 + 3.4 * i, E + 0.2, 2, 1.8)); ledge(f, P, PALE, -0.2, l + 0.2, y + h, y + h + 0.15, 0.22); } lid(f, r, [(r[0][0] + r[1][0]) / 2, (r[1][1] + r[2][1]) / 2], y + h + 0.15, PALE); }
    p.box(0.5, 2.6, 0.5, COPPER, 5.8, y + 4.8, 6.2);
    for (const [x, z, h] of [[0.9, 4.8, 1.9], [0.9, 7.2, 1.4], [0.9, 12, 1.5], [5.5, 0.9, 1.6], [9.5, 0.9, 2], [13, 0.9, 1.3], [0.9, 22.6, 1.4]]) { p.box(0.6, 0.5, 0.6, WOOD, x, y + 0.25, z); p.cyl(0.05, 0.55, h, 7, BUSH, x, y + 0.55 + h / 2, z); }
  }

  // Nos 10 to 12 and 6 to 8: slabs with upright joints, five rows of dark windows, one stack of bays each.
  for (const [a, b, m, wide, n, bar] of [[N14, N12, 40.8, 0.95, 18, true], [N12, N8, 81, 0.62, 15, false]]) {
    const floors = [11.55, 14.45, 17.35, 20.25, 23.15], w = (b - a) / n;
    skin(AV, SLAB, a, b, null, E); course(AV, SLAB, a, b, E - 0.3, E + 0.35, 0.12, -0.3); kerb(f, AV, SLAB, a, b, Y(E), Y(E + 0.35), -0.3); course(AV, JOINT, a, b, TOP + 0.05, TOP + 0.2, 0.1);
    range(n + 1).forEach((i) => { const t = Math.min(b - 0.05, Math.max(a + 0.05, a + w * i)); if (Math.abs(t - m) > 2) course(AV, bar ? SLAB : JOINT, t - (bar ? 0.09 : 0.03), t + (bar ? 0.09 : 0.03), TOP + 0.2, E - 0.3, bar ? 0.16 : 0.02); });
    range(n).forEach((i) => { const t = a + w * (i + 0.5); if (Math.abs(t - m) < 2 + wide / 2) return; floors.forEach((s, k) => { win(AV, t, s, wide, 1.75, { frame: DARK, bar: DARK, bars: [0, 1], fw: 0.06 }); if (bar && k < 2 && t < m) awning(AV, t - w / 2 + 0.1, t + w / 2 - 0.1, s + 2, WINE); }); });
    const q = [[m - 1.9, 0], [m - 1.9, -0.9], [m + 1.9, -0.9], [m + 1.9, 0]]; // the bays: dark glass between bands
    edges(q).slice(0, 3).forEach((e) => { const P = along(e); skin(P, bar ? SLAB : DARK, 0, e.len, 13.9, E + 0.3); for (const s of floors.slice(1)) { win(P, e.len / 2, s, e.len - 0.3, 1.75, { frame: DARK, bar: DARK, bars: [e.len > 2 ? 2 : 0, 0], glass: GLASS, fw: 0.08 }); } course(P, bar ? PALE : DARK, -0.05, e.len + 0.05, E + 0.3, E + 0.5, 0.08); });
    f.quad(JOINT, ...q.map(([x, z]) => [x, Y(13.9), z]), [0, -1, 0]); f.quad(FELT, ...q.map(([x, z]) => [x, Y(E + 0.5), z]), UP);
    const back = along(wallOf([a, D], [b, D], [0, 1])); skin(back, SLAB, 0, b - a, null, E); range(Math.floor((b - a) / 3.4)).forEach((i) => { const t = 1.9 + 3.4 * i; if (a + t > 37) for (const s of floors.slice(a + t < 51 ? 1 : 0)) win(back, t, s, 1.9, 1.5, { frame: DARK, bar: DARK }); }); // no windows where the houses of the yard stand against it
    const y = Y(E); f.quad(FELT, [a, y, 0], [b, y, 0], [b, y, D], [a, y, D], UP); const r = rect(a + 2, b - 2, 5.2, 12); for (const e of edges(r)) { const P = along(e); field(f, P, SLAB, 0, e.len, y, y + 2.4); if (e.n[1] < -0.9) range(Math.floor(e.len / 3)).forEach((i) => win(P, 1.7 + 3 * i, E + 0.3, 2.2, 1.7, { frame: DARK, bar: DARK })); ledge(f, P, FELT, -0.2, e.len + 0.2, y + 2.4, y + 2.55, 0.25); } lid(f, r, [(a + b) / 2, 8.6], y + 2.55, FELT); rail(p, AV, a + 0.2, b - 0.2, y + 0.35, -0.2, IRON);
    p.box(4, 1.2, 2.4, JOINT, b - 6, y + 3.1, 8.8); p.box(2, 1.5, 2, JOINT, a + 7, y + 3.2, 8.4);
  }
  for (const x of [64, 68, 72, 76]) p.cyl(0.04, 0.06, 5, 6, TRIM, x, Y(E) + 2.8, 0.9); // flagpoles without flags

  // No. 4 and its wing on Storgatan.
  {
    const floors = [14.95, 17.8, 20.65, 23.5];
    skin(AV, STONE, N8, N4, null, 14); skin(AV, WHITE, N8, N4, 14, E); skin(ST, STONE, 0, W4, null, 14); skin(ST, WHITE, 0, D, 14, E); skin(ST, WHITE, D, W4, 14, S4);
    course(AV, STONE, N8, N4, 13.9, 14.05, 0.08); course(ST, STONE, 0, W4, 13.9, 14.05, 0.08); course(AV, COPPER, N8, N4 + 0.1, E, E + 0.2, 0.18); course(ST, COPPER, -0.1, D, E, E + 0.2, 0.18); course(ST, COPPER, D, W4, S4, S4 + 0.2, 0.18); kerb(f, AV, COPPER, N8, N4, Y(E), Y(E + 0.2)); kerb(f, ST, COPPER, 0, D, Y(E), Y(E + 0.2)); kerb(f, ST, COPPER, D, W4, Y(S4 + 0.1), Y(S4 + 0.2));
    for (const t of range(8)) win(AV, N8 + 1.6 + 3.08 * t, 11.5, 1.7, 1.6, { frame: PIPE, bar: PIPE }); for (const t of range(10)) win(ST, 1.6 + 3.02 * t, 11.5, 1.7, 1.6, { frame: PIPE, bar: PIPE });
    const loggia = (P, t, s, w) => { win(P, t - 0.7, s - 0.55, 1, 2.1, { bars: [0, 0] }); win(P, t + 0.75, s, 1.4, 1.5); balcony(f, P, t, Y(s - 0.7), w, 1.2, TEAL, RIB, 0.25); };
    for (const s of floors) { for (const t of [1.7, 9.6, 13, 16.4, 23]) win(AV, N8 + t, s, t === 13 ? 1.4 : 2.1, 1.55); for (const t of [5.6, 19.7]) loggia(AV, N8 + t, s, 3.7); for (const t of [1.8, 9, 16.8, 24.2, 28.7]) win(ST, t, s, 2.1, 1.55); for (const t of [5.4, 13, 20.6]) loggia(ST, t, s, 3.5); }
    const YS = along(wallOf([95.7, D], [95.7, W4], [-1, 0])), YA = along(wallOf([N8, D], [95.7, D], [0, 1])); for (const [P, l, s1] of [[YS, W4 - D, S4], [YA, 95.7 - N8, E]]) { skin(P, WHITE, 0, l, null, s1); range(Math.floor(l / 3.4)).forEach((i) => { for (const s of [11.5, ...floors]) win(P, 1.9 + 3.4 * i, s, 1.6, 1.5); }); }
    skin(along(wallOf([95.7, W4], [N4, W4], [0, 1])), WHITE, 0, N4 - 95.7, null, S4); skin(along(wallOf([95.7, D], [N4, D], [0, -1])), WHITE, 0, N4 - 95.7, E, S4);
    const y = Y(E), r = rect(N8 + 1, N4 - 3.4, 3.4, 13); f.quad(FLOOR, [N8, y, 0], [N4, y, 0], [N4, y, D], [N8, y, D], UP); for (const e of edges(r)) { const P = along(e); field(f, P, WHITE, 0, e.len, y, y + 2.4); if (e.n[1] < -0.9 || e.n[0] > 0.9) range(Math.floor(e.len / 3.2)).forEach((i) => win(P, 1.8 + 3.2 * i, E + 0.25, 2.1, 1.75)); ledge(f, P, COPPER, -0.2, e.len + 0.2, y + 2.4, y + 2.55, 0.25); } lid(f, r, [97, 8], y + 2.55, ROSY);
    f.quad(COPPER, [95.7, Y(S4 + 0.1), D], [N4, Y(S4 + 0.1), D], [N4, Y(S4 + 0.1), W4], [95.7, Y(S4 + 0.1), W4], UP); p.box(3, 1.8, 2.2, COPPER, 103, y + 3.3, 9); p.box(4.4, 1.4, 5, FELT, 101.6, Y(S4) + 0.8, 22); rail(p, AV, N8 + 0.2, N4 - 0.1, y + 0.2, -0.1, IRON); rail(p, ST, 0.1, D, y + 0.2, -0.1, IRON);
    skin(along(wallOf([N8, 0], [N8, D], [-1, 0])), WHITE, 0, D, 26, E);
  }
}

export default [{ name: 'Kungsportsavenyn 4-14', at: [466, 688], also: [[448, 661], [429, 637], [413, 616], [422, 603]], origin: [466.4, 697.7], heading: 127.4, sea: SEA - 0.15, build,
  shops: SHOPS.map((s) => { const m = middles(s); return counter(s[0], m.filter((_, i) => i !== s[4]), m[s[4]], Y(s[5] + 2.5), Y(Math.max(10.95, s[5] + 3.85)), false, { y: Y(s[5] + 2.96), out: 0.17 }); }) }];
