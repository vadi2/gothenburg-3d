// The eastern half of the block Dahlins äng, 1907 and 1908: Nordhemsgatan 29 to 35 and Prinsgatan 3 to 7, with the round tower at their corner. Nos. 31 to 35 and Prinsgatan are O. Stenfelt's.
// Plans: the map. Eaves: the city's base map (metres over the sea, less 2); no. 31, and the edge of no. 33 beside it, are scaled in a drawing from the city's archive whose levels of the street agree with ours.
// Tower: a photo in the city museum's programme. Gables, stacks of balconies, small round dormers and the colours of the roofs: the city's aerial photo of 2025 (docs/reference/olivedal-fronts.md).
// Doors and ways into the yard: the map's paths.
// Guesses: no. 29's bricks and order of windows, no. 33 beyond that edge, the order of windows and balconies of no. 35 towards Nordhemsgatan, the ground floors but for no. 31's, the yard's windows.
import { ShapeUtils, Vector2 } from 'three';
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { front, spread } from './haga-corners.js';
import { slab, upright } from './haga-kanonen.js';
import { door } from './linne-east.js';
import { curve, dormer, edge, gable, ledge, off, rail } from './linne-row.js';
import { cross } from './linnegatan-64.js';
import { corbels } from './masonry.js';
import { round } from './school-jarntorget.js';
import { arch, field } from './two-bricks.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), stone = (h) => paint(h, 'step'), flat = (h) => paint(h, 0), V = ([x, z], y) => [x, y, z];
const YELLOW = brick('#d0c3a6'), SHADE = brick('#b8a687'), GREEN = sheet('#abc7bb'), GRANITE = paint('#8d8780', 'granite'), LIME = stone('#c9c1ae'), IRON = flat('#26282a'), PIPE = flat('#5f5a50'), CANVAS = flat('#3b3a39');
const O = [-1000, 1160], L = (x, z) => [x - O[0], z - O[1]];

/** A house from the map: its street walls, left to right seen from outside, between the two party walls that end them; then the rest of the outline, [x, z, height of the wall there]. */
const house = (streets, rest) => {
  const pts = streets.map((q) => L(...q)), back = rest.map(([x, z, y]) => [...L(x, z), y]), walls = pts.slice(1).map((b, i) => edge(pts[i], b));
  return { walls, back, chain: [edge(back.at(-1), pts[0]), ...walls, edge(pts.at(-1), back[0])] };
};
const CORNER = house([[-1045, 1191.6], [-1022.5, 1196.8], [-988.2, 1204.2], [-983.1, 1201.7], [-988.7, 1174.3]], [[-1000, 1176.6, 30.1], [-999.8, 1177.4, 30.1], [-1001.3, 1177.8, 30.1], [-1000.9, 1180, 30.1], [-1001.6, 1180.9, 30.1], [-1001.4, 1182.5, 30.1], [-999.3, 1183.6, 30.1], [-998.6, 1187.3, 30.1], [-1000.1, 1188.7, 30.1],
  [-1003.6, 1187.9, 31], [-1003.5, 1187.3, 31], [-1008.6, 1186.1, 32], [-1008.1, 1183.5, 32], [-1010.3, 1183, 32], [-1010.8, 1185.5, 32], [-1015.2, 1184.6, 31], [-1019.6, 1184.5, 30.1], [-1023.4, 1183.5, 30.1], [-1023.6, 1181.4, 30.1],
  [-1029.3, 1180.4, 32], [-1030.7, 1181.2, 32], [-1033.6, 1180.7, 30.1], [-1035, 1180.1, 30.1], [-1035.8, 1179.1, 30.1], [-1035.6, 1177.1, 30.1], [-1034.8, 1176.1, 30.1], [-1033.9, 1175.9, 30.1], [-1032.4, 1169.1, 30.1], [-1033.1, 1168.9, 30.1],
  [-1032.3, 1164.8, 28.6], [-1031.1, 1163.5, 27.6], [-1029.6, 1163.1, 27.3], [-1028.4, 1163.5, 27.3], [-1027.4, 1165.3, 27.3], [-1020.9, 1167, 27.3], [-1018.9, 1166.6, 27.3], [-1015.6, 1167.2, 27.3], [-1014.3, 1161.2, 29.6], [-1036.8, 1155.6, 29.6]]);
const [WEST, SOUTH, CUT, EAST] = CORNER.walls;
const N33 = house([[-988.7, 1174.3], [-992.1, 1156.7]], [[-1014.3, 1161.2, 20.4], [-1015.6, 1167.2, 20.4], [-1013.4, 1167.3, 20.4], [-1011.2, 1168.3, 22], [-1009.7, 1168.4, 22], [-1008.6, 1167.6, 22], [-1008.2, 1165.5, 20], [-1003, 1164.9, 20], [-1000, 1176.6, 20.4]]);
const N31 = house([[-992.1, 1156.7], [-995.5, 1139]], [[-1008.5, 1141.7, 20.1], [-1007.4, 1147.9, 20.1], [-1006.6, 1148.5, 20.1], [-1005.2, 1151.7, 21.4], [-1005.5, 1153.6, 21.4], [-1006.2, 1153.1, 21.4], [-1007.4, 1154.3, 21.4], [-1012.7, 1155.3, 21.4], [-1013.5, 1153.7, 21.4], [-1015.1, 1153.3, 21.4], [-1016.3, 1153.7, 21],
  [-1016.9, 1154.8, 19.5], [-1020.4, 1153.7, 19.5], [-1021.4, 1152.3, 19.5], [-1019.6, 1145.5, 19.2], [-1019.9, 1144, 19.2], [-1025.7, 1145.2, 21], [-1028.6, 1157.6, 21], [-1014.3, 1161.2, 20.4]]);
const N29 = house([[-995.5, 1139], [-1000.8, 1111.8], [-1003.9, 1109.8], [-1031.3, 1114.9]], [[-1025.7, 1145.2, 19.4], [-1019.9, 1144, 18.8], [-1021, 1138.1, 18.8], [-1019.9, 1136.9, 20], [-1019.8, 1135.3, 20], [-1020.9, 1134, 20], [-1022, 1133.9, 18.8], [-1022.8, 1129.3, 19.4], [-1024.7, 1128, 23], [-1024.3, 1126.8, 23.6],
  [-1013.4, 1124.9, 25], [-1013.3, 1125.8, 25], [-1012, 1126.4, 25], [-1011.3, 1126.2, 24.6], [-1010.4, 1130.3, 25], [-1011.4, 1131.7, 25.2], [-1011.4, 1133, 25.2], [-1009.7, 1134.1, 25.2], [-1008, 1141.8, 23.7]]);
// The tower stands on the map's round corner.
const T = { c: L(-985.9, 1202.2), r: 2.9, n: [0.7, 0.714], foot: 30.75 };

export default [
  { name: 'Prinsgatan 3 to 7 and Nordhemsgatan 35, 1907', at: [-990, 1190], also: [[-1030, 1187]], origin: O, heading: 0, sea: 2, door: L(-998.3, 1203), fine: true, build: yellow },
  { name: 'Nordhemsgatan 31 and 33, 1907', at: [-1003, 1147], also: [[-1000, 1164]], origin: O, heading: 0, sea: 2, door: L(-993, 1149), fine: true, build: low },
  { name: 'Nordhemsgatan 29, 1907', at: [-1010, 1120], origin: O, heading: 0, sea: 2, door: L(-998.5, 1118.8), fine: true, build: red },
];

/** Walls and roof: along the streets the roof climbs by `prof` = [metres behind the wall, metres above the eave] from the first to the last pair, which is the ridge; from there it falls to the other walls, each point at its own height. */
function shell(f, H, drop, eave, prof, wall, roofHex) {
  const { chain, walls, back } = H, end = chain.length - 1, line = (d) => walls.concat(0).map((_, i) => cross(chain[i], i ? d : 0, chain[i + 1], i + 1 < end ? d : 0));
  const rows = prof.map(([d, h]) => line(d).map((q) => V(q, eave + h)));
  for (let k = 0; k + 1 < rows.length; k++) walls.forEach((_, i) => slab(f, roofHex, rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]));
  // The gutter board under the roof's lower edge.
  const lip = line(prof[0][0]), y = eave + prof[0][1];
  walls.forEach((e, i) => { f.quad(roofHex, V(lip[i], y - 0.2), V(lip[i + 1], y - 0.2), V(lip[i + 1], y), V(lip[i], y), [e.n[0], 0, e.n[1]]); f.quad(roofHex, V(lip[i], y - 0.2), V(lip[i + 1], y - 0.2), V(e.b, y - 0.2), V(e.a, y - 0.2), [0, -1, 0]); });
  const ridge = rows.at(-1), rest = back.map(([x, z, h]) => [x, h, z]), all = [...ridge, ...rest], P2 = all.map(([x, , z]) => new Vector2(x, z));
  for (const [a, b, c] of ShapeUtils.triangulateShape(P2, [])) f.tri(roofHex, all[a], all[b], all[c], [0, 1, 0]);
  for (const e of walls) f.quad(wall, V(e.a, -drop), V(e.b, -drop), V(e.b, eave), V(e.a, eave), [e.n[0], 0, e.n[1]]);
  // The other walls, from one end of the street round to the other: up along the edge of the roof.
  const [[d0, h0], [d1, h1]] = prof, foot = eave + h0 - (d0 * (h1 - h0)) / (d1 - d0); // the roof's height over the street wall
  const side = (j) => [V(j ? walls.at(-1).b : walls[0].a, foot), ...rows.slice(1).map((r) => r.at(j ? -1 : 0))], way = [...side(1), ...rest, ...side(0).reverse()];
  for (let i = 0; i + 1 < way.length; i++) { const [a, b] = [way[i], way[i + 1]], e = edge([a[0], a[2]], [b[0], b[2]]); if (e.len > 0.01) { const N = [e.n[0], 0, e.n[1]]; f.quad(wall, [a[0], -drop, a[2]], [b[0], -drop, b[2]], b, a, N); } }
  return rest.slice(1).map((b, i) => ({ ...edge([rest[i][0], rest[i][2]], [b[0], b[2]]), top: Math.min(rest[i][1], b[1]) }));
}
/** Plain windows to the yard in every wall that has room for them, but for the `blind` ones towards the neighbours (counted along the outline); `floor` is the height of one storey. */
function yard(p, f, back, blind, floor, o) {
  for (const [i, e] of back.entries()) { if (e.len < 2.4 || blind.includes(i)) continue; const g = p.ground(...at(e, e.len / 2, 1)); for (let y = e.top - floor + 0.5; y > g + 1; y -= floor) f.row(e, Math.max(1, Math.round(e.len / 2.6)), y, 1, 1.65, { ...o, fw: 0.06, out: 0.02, depth: 0, arch: false }); }
}
/** Half-round roof window with a hood of sheet, `r` its radius, standing on a slope that climbs `pitch` metres a metre; its sill is `up` above the eave. */
function halfRound(f, e, t, eave, up, r, pitch, hex, sash) {
  const d = (up - 0.22) / pitch, [x, z] = at(e, t, -d), y = eave + up, K = 10, R = r + 0.16, P = (u, v, q) => V(at(e, t + u, -d + q), y + v), A = Array.from({ length: K + 1 }, (_, i) => { const a = (i / K) * Math.PI; return [Math.cos(a) * R, Math.sin(a) * R]; }), N = [e.n[0], 0, e.n[1]];
  for (let i = 0; i < K; i++) { const [a, b] = [A[i], A[i + 1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; f.quad(hex, P(a[0], a[1], 0.12), P(b[0], b[1], 0.12), P(b[0], b[1], -b[1] / pitch - 0.1), P(a[0], a[1], -a[1] / pitch - 0.1), [e.n[1] * m[0], m[1], -e.n[0] * m[0]]); f.tri(hex, P(...a, 0), P(...b, 0), P(0, 0, 0), N); }
  f.window(x, z, ...e.n, y + 0.04, 2 * r - 0.16, r - 0.06, { frame: hex, bar: sash, bars: r > 1 ? [6, 2] : [1, 0], arch: true, fw: 0.1, out: 0.1, depth: 0.02, lit: 0.35 });
}

/** One window under a flat arch of upright bricks, over a sill of brick; `k` = [wall colour of the arch, frame options]. */
function opening(f, F, t, y, w, h, [hex, o]) {
  F.window(t, y, w, h, { ...o, arch: 0.14 }); arch(f.fine ?? f, F.e, t, y + h - 0.12, w + 0.12, 0.16, 0.26, hex, 0.05); F.block(t, w + 0.24, y - 0.16, y - 0.02, 0.1, hex);
}
/** Door and window on a balcony `half` metres to each side of t. */
function stack(f, F, t, floors, half, k, doorLeft = true) {
  for (const y of floors) { const [a, b] = doorLeft ? [t - 0.85, t + 0.85] : [t + 0.85, t - 0.85]; F.window(a, y + 0.06, 1, 2.6, { ...k[1], arch: 0.14, bars: [1, 2] }); arch(f.fine ?? f, F.e, a, y + 2.54, 1.12, 0.16, 0.26, k[0], 0.05); opening(f, F, b, y + 0.86, 1.05, 1.8, k); rail(f, F.e, t, y, half, 1.15); }
}
/** Frame round the way into the yard, which the map's path cuts 2.4 m wide and 3 m high: posts of brick under a flat arch, low enough to stay under sills and balconies. */
function portal(p, f, F, t, hex) {
  const g = p.ground(...at(F.e, t, 0.3)); for (const s of [-1.4, 1.4]) F.block(t + s, 0.36, g - 0.6, g + 3.03, 0.17, hex);
  arch(f, F.e, t, g + 3.03, 2.76, 0.06, 0.2, hex, 0.17);
}
/** Street level on a slope: a window from above the footway to `top`, tall where there is room. */
const street = (p, F, t, w, top, o) => { const y = p.ground(...at(F.e, t, 0.5)) + (top - p.ground(...at(F.e, t, 0.5)) > 3 ? 0.75 : 0.4); if (top - y > 0.5) F.window(t, y, w, top - y, o); };

/* ---------- nos. 35 and 3 to 7: light yellow brick under pale green copper ---------- */
function yellow(p, f, drop) {
  const EAVE = 30.1, FLOOR = 3.45, level = (k) => 25.8 - (5 - k) * FLOOR, SASH = flat('#5d625c'), PROF = [[-0.45, -0.05], [2.9, 3.2], [5.9, 4.3]], o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.05, out: 0.015, depth: 0.2, lit: 0.42 }, k = [SHADE, o], ON = [2, 3, 4, 5];
  const back = shell(f, CORNER, drop, EAVE, PROF, YELLOW, GREEN);
  yard(p, f, back, [36, 37], FLOOR, o);
  const E = EAST, W = WEST, S = SOUTH, FE = front(f, E), FW = front(f, W), FS = front(f, S), base = level(1) - 0.35;
  // Windows by floors. Sheet pipes stand where two houses meet.
  const plain = (F, ts, from = 1) => { for (const t of ts) for (let i = from; i <= 5; i++) opening(f, F, t, level(i) + 0.85, 1.05, i === 5 ? 1.7 : 1.9, k); };
  plain(FW, [1.3, 3.2, 10.2, 12.6, 18.9, 21]); plain(FS, [1.8, 3.6, 10.4, 12.7, 15.7, 18.1, 21.1, 22.9, 29.8]);
  for (const [F, ts] of [[FW, [6.6, 15.6]], [FS, [7, 26.4]]]) for (const t of ts) { stack(f, F, t, ON.map(level), 1.95, k); for (const s of [-0.85, 0.85]) opening(f, F, t + s, level(1) + 0.85, 1.05, 1.9, k); }
  plain(FE, [4.9, 11.8, 13.6, 15.4, 22.6, 24.4, 26.4]); for (const t of [8.3, 19]) { stack(f, FE, t, ON.map(level), 1.95, k, false); for (const s of [-0.85, 0.85]) opening(f, FE, t + s, level(1) + 0.85, 1.05, 1.9, k); }
  // Two gables with curved sides, a pair of windows in each.
  for (const [e, t] of [[W, 11.4], [S, 16.9]]) {
    gable(f, e, t, EAVE - 0.1, [[0, 2.75], [0.5, 2.75], ...curve(0.5, 2.75, 2.1, 1.7, -1), ...curve(2.1, 1.7, 3.5, 0.5, 1, 6), [3.55, 0]], YELLOW, LIME, GREEN, 2.6);
    const F = front(f, e); for (const s of [-0.62, 0.62]) F.window(t + s, EAVE + 0.55, 0.8, 1.35, { ...o, depth: 0.05 }); F.block(t, 2.4, EAVE + 0.36, EAVE + 0.5, 0.12, LIME);
  }
  const SMALL = (e, ts) => { const g = { ...edge(off(e.a, e.n, -0.5), off(e.b, e.n, -0.5)), n: e.n }; for (const t of ts) dormer(p, f, g, t, EAVE + 0.6, GREEN, SASH, 0.95, 1.25); };
  SMALL(W, [2.2, 6.6, 15.6, 19.9]); SMALL(S, [2.7, 7, 9.6, 12.2, 21.6, 24.2, 26.8, 29.4]); SMALL(E, [5.2, 9.8, 14.4, 19, 23.6]);
  // Courses, cornice and the foot, which steps with the street.
  for (const e of [W, S, E]) {
    const F = front(f, e); ledge(f, e, base, base + 0.22, 0.12, LIME); ledge(f, e, EAVE - 0.72, EAVE - 0.6, 0.08, SHADE); ledge(f, e, EAVE - 0.38, EAVE - 0.24, 0.3, SHADE); corbels(f.fine ?? f, e, EAVE - 0.38, SHADE, { pitch: 0.46, w: 0.2, h: 0.24, d: 0.2 });
    ledge(f, e, level(5) - 0.2, level(5) - 0.05, 0.05, SHADE); ledge(f, e, level(3) - 0.2, level(3) - 0.05, 0.05, SHADE);
    const n = Math.ceil(e.len / 3); for (let i = 0; i < n; i++) { const a = (e.len * i) / n, b = (e.len * (i + 1)) / n; F.block((a + b) / 2, b - a, -drop, Math.max(p.ground(...at(e, a, 0.3)), p.ground(...at(e, b, 0.3))) + 0.35, 0.07, GRANITE); }
  }
  const pipe = (e, t) => f.drain(e, t, p.ground(...at(e, t, 0.2)), EAVE - 0.4, { out: 0.12, hex: PIPE }); pipe(W, 0.3); pipe(W, W.len - 0.25); pipe(E, E.len - 0.35); pipe(E, 6.18); pipe(S, 22);
  // Ground floor: shops near the corner, flats further up. The door of no. 3 stands in a frame of limestone.
  const shop = { ...o, frame: CANVAS, bar: CANVAS, bars: [1, 1], fw: 0.09, lit: 0.85 }, top = base - 0.45;
  for (const t of [28]) street(p, FS, t, 2.3, top, shop); for (const t of [4.9, 8.3]) street(p, FE, t, 2.2, top, shop);
  for (const t of [1.8, 3.6, 5.9, 12.7, 15.7, 18.1, 21.1]) street(p, FS, t, 1.05, top, { ...o, arch: 0.14 }); for (const t of [11.8, 13.6, 15.4, 18.2, 19.9, 22.6, 24.4]) street(p, FE, t, 1.05, top, { ...o, arch: 0.14 }); for (const t of [1.3, 3.2, 5.8, 7.5, 14.7, 16.4, 18.9, 21]) street(p, FW, t, 1, top, { ...o, bars: [1, 0] });
  door(p, FE, 26.3, 1.6, top, { arch: 0.16, frame: SHADE, fw: 0.2, out: 0.06 });
  { const g = p.ground(...at(W, 11.4, 0.6)); FW.window(11.4, g + 0.1, 1.5, 2, { frame: LIME, fw: 0.16, out: 0.08, glass: flat('#4b3326'), bar: flat('#4b3326'), door: true, panes: true, bars: [1, 2] }); }
  { const t = 24.5, g = p.ground(...at(S, t, 0.6)); door(p, FS, t, 1.7, top - 0.35, { frame: LIME, fw: 0.42, out: 0.14 }); for (const s of [-1.12, 1.12]) FS.block(t + s, 0.34, g - 0.3, top - 0.1, 0.24, LIME); FS.block(t, 2.9, top - 0.1, top + 0.3, 0.34, LIME); }
  portal(p, f, FS, 9.32, SHADE);
  tower(p, f, drop, { EAVE, level, o, k, ON, base, shop, top });
  for (const [x, z, y] of [[-1041, 1184, 35.6], [-1036, 1187.5, 35.8], [-1026.5, 1189.5, 35.8], [-1019, 1188.5, 36], [-1010.5, 1192, 36], [-1002, 1193.8, 36], [-997.5, 1184.5, 35.4], [-991.5, 1181, 35.8], [-992.5, 1191, 36], [-1031, 1158.5, 32], [-1022, 1163, 32]]) f.chimney(...L(x, z), y - 5.2, y, 1.5, 0.75, SHADE);
}
/** The round corner: balconies round four floors, a frieze of small arches, a steep cap with pointed dormers and an open lantern. */
function tower(p, f, drop, { level, o, k, ON, base, shop, top }) {
  const { c, r, n, foot } = T, SIDES = 16, ring = round(...c, n, r, SIDES), all = edges(ring), [S, E] = [SOUTH, EAST], reach = (e, q) => (e.a[0] - q[0]) * e.n[0] + (e.a[1] - q[1]) * e.n[1];
  // The sides that stand clear of the walls, from one street round to the other; the shop's door is in the one in the middle.
  const out = all.filter((e) => { const m = at(e, e.len / 2, 0.1); return [S, CUT, E].some((w) => reach(w, m) < -0.1); }), mid = Math.round((out.length - 1) / 2), order = out.sort((a, b) => Math.atan2(...b.n.toReversed()) - Math.atan2(...a.n.toReversed()));
  f.walls(ring, -drop, foot, YELLOW); f.band(ring, base, base + 0.22, 0.12, LIME); f.band(ring, -drop, p.ground(...off(c, n, r + 0.4)) + 0.45, 0.07, GRANITE);
  order.forEach((e, i) => {
    const F = front(f, e), t = e.len / 2, near = Math.abs(i - mid);
    if (i % 2 === mid % 2) for (let j = 1; j <= 5; j++) { const on = ON.includes(j), y = level(j) + (on ? 0.08 : 0.85); F.window(t, y, 0.82, (j === 5 ? 2.55 : 2.75) - (on ? 0.08 : 0.85), { ...o, arch: 0.12, bars: [1, on ? 2 : 1] }); arch(f.fine ?? f, e, t, y + (j === 5 ? 2.55 : 2.75) - (on ? 0.08 : 0.85) - 0.1, 0.9, 0.13, 0.22, k[0], 0.04); }
    if (!near) door(p, F, t, 0.95, top, { frame: CANVAS, glass: CANVAS, bar: CANVAS }); else if (near < 3) street(p, F, t, 0.86, top, { ...shop, bars: [0, 1] });
    // Frieze: two small arches on each side, the brick in them darker.
    for (const s of [0.27, 0.73]) { arch(f.fine ?? f, e, e.len * s, foot - 0.72, 0.36, 0.18, 0.14, SHADE, 0.12); f.block(...at(e, e.len * (s - 0.23)), ...e.n, 0.13, foot - 0.98, foot - 0.7, 0.12, SHADE); }
    // Awnings over the shops.
    if (near && near < 3) { const P = (u, y, d) => V(at(e, u, d), y); slab(f, CANVAS, P(0, top - 0.7, 1.1), P(e.len, top - 0.7, 1.1), P(e.len, top + 0.1, 0.06), P(0, top + 0.1, 0.06)); f.quad(CANVAS, P(0, top - 0.9, 1.1), P(e.len, top - 0.9, 1.1), P(e.len, top - 0.7, 1.1), P(0, top - 0.7, 1.1), [e.n[0], 0, e.n[1]]); f.quad(CANVAS, P(0, top - 0.7, 1.1), P(e.len, top - 0.7, 1.1), P(e.len, top + 0.08, 0.06), P(0, top + 0.08, 0.06), [0, -1, 0]); }
  });
  f.band(ring, foot - 0.4, foot - 0.2, 0.2, SHADE); f.band(ring, foot - 0.2, foot, 0.36, GREEN);
  // Balconies: from one front round to the other, where their outer edge meets the walls.
  const R = r + 0.95, away = (e) => Math.acos(Math.min(1, reach(e, c) / R)), dir = (e) => Math.atan2(e.n[1], e.n[0]), a0 = dir(E) - away(E), a1 = dir(S) + away(S), N = 18, pt = (i, q = R) => { const a = a0 + ((a1 - a0) * i) / N; return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]; };
  const rim = Array.from({ length: N + 1 }, (_, i) => pt(i)), plate = [...rim, off(c, S.n, 0.5), off(c, E.n, 0.5)];
  for (const j of ON) {
    const y = level(j); p.prism(plate, y - 0.2, y, LIME, LIME); p.prism(p.grow(plate, -0.12), y - 0.34, y - 0.2, SHADE, SHADE);
    for (let i = 0; i < N; i++) {
      const g = edge(pt(i + 1, R - 0.07), pt(i, R - 0.07)), P = (u, v) => V(at(g, u), y + v), bar = (u0, u1, v0, v1) => { for (const s of [1, -1]) (f.fine ?? f).quad(IRON, P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), [g.n[0] * s, 0, g.n[1] * s]); };
      for (const v of [0.1, 0.95]) for (const s of [1, -1]) f.quad(IRON, P(0, v), P(g.len, v), P(g.len, v + 0.06), P(0, v + 0.06), [g.n[0] * s, 0, g.n[1] * s]);
      for (const u of spread(0, g.len, 6)) bar(u - 0.02, u + 0.02, 0, 0.98);
    }
  }
  // Cap, lantern and tip.
  const [x, z] = c; p.lathe([[r + 0.42, 0], [r + 0.05, 0.45], [2.35, 1.6], [1.65, 3.2], [1.05, 4.7]], SIDES, GREEN, x, foot, z);
  p.lathe([[1.05, 0], [1.3, 0.05], [1.3, 0.2], [0.85, 0.24], [0, 0.24]], 12, GREEN, x, foot + 4.7, z);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.cyl(0.08, 0.08, 1.15, 6, GREEN, x + Math.cos(a) * 0.72, foot + 5.5, z + Math.sin(a) * 0.72); }
  p.lathe([[0, 0], [1.12, 0], [1.12, 0.12], [0.6, 0.55], [0.25, 1.3], [0.09, 2.2], [0.02, 3.2]], 12, GREEN, x, foot + 6.05, z);
  for (const a of [-1.5, -0.5, 0.5, 1.5]) spike(f, c, Math.atan2(n[1], n[0]) + (a * Math.PI) / 4, foot + 0.83, o);
}
/** Dormer in the tower's cap, narrow and with a pointed gable. */
function spike(f, c, a, y, o) {
  const n = [Math.cos(a), Math.sin(a)], q = off(c, n, 2.72), e = edge(off(q, [n[1], -n[0]], -0.48), off(q, [n[1], -n[0]], 0.48)), P = (u, v, d) => V(at(e, 0.48 + u, d), y + v);
  upright(f, GREEN, e.n, P(-0.48, 0, 0), P(0.48, 0, 0), P(0.48, 1.25, 0), P(0, 2.7, 0), P(-0.48, 1.25, 0));
  for (const s of [-1, 1]) { f.quad(GREEN, P(s * 0.48, 0, 0), P(s * 0.48, 1.25, 0), P(s * 0.48, 1.25, -1.2), P(s * 0.48, 0, -0.6), [e.n[1] * s, 0, -e.n[0] * s]); f.quad(GREEN, P(s * 0.56, 1.1, 0.1), P(0, 2.78, 0.1), P(0, 2.78, -1.7), P(s * 0.56, 1.1, -1.2), [e.n[1] * s, 0.5, -e.n[0] * s]); }
  f.window(...at(e, 0.48), ...e.n, y + 0.12, 0.6, 1.2, { ...o, bars: [0, 1], depth: 0.02, fw: 0.05 });
}

/* ---------- nos. 31 and 33: four floors over a half-cellar ---------- */
function low(p, f, drop) {
  half(p, f, drop, N31, { eave: 18.4, wall: brick('#cbbc9b'), trim: SHADE, roof: sheet('#8f827a'), sash: flat('#4a3b33'), rows: [6.8, 10.05, 13.25, 16.1], round: true });
  half(p, f, drop, N33, { eave: 19.3, wall: brick('#cdc0a4'), trim: brick('#b3a183'), roof: sheet('#59636b'), sash: flat('#5a4a3c'), rows: [7.85, 11, 14.1, 17], round: false });
}
/** Both have the same order of openings, that of the drawing of no. 31: pairs at the ends, two stacks of balconies, the door under the second. Distances run from the south. */
function half(p, f, drop, H, { eave, wall, trim, roof, sash, rows, round: arched }) {
  const back = shell(f, H, drop, eave, [[-0.4, -0.05], [5.9, 4.2]], wall, roof), [e] = H.walls, F = front(f, e), pitch = 4.25 / 6.3, o = { frame: sash, bar: sash, bars: [1, 1], fw: 0.05, out: 0.015, depth: 0.2, lit: 0.42 }, k = [trim, o], g = (t) => p.ground(...at(e, t, 0.4));
  yard(p, f, back, arched ? [15, 16, 17] : [0], 3.2, o);
  const [ENDS, BAL, DOOR] = arched ? [[1.42, 3.06, 14.98, 16.6], [6.78, 11.33], 11] : [[1.4, 3, 9.2, 10.8, 16.6], [6.1, 14.1], 14.1];
  rows.forEach((y, i) => {
    const h = i === 3 ? 1.55 : 1.95; for (const t of ENDS) opening(f, F, t, y, 1.1, h, k);
    for (const [j, t] of BAL.entries()) {
      if (i === 0) { if (!j) for (const s of [-0.82, 0.82]) opening(f, F, t + s, y, 1.1, h, k); continue; }
      const s = j ? 1 : -1, floor = y - (i === 3 ? 0.45 : 0.75); F.window(t + s * 0.8, floor + 0.06, 1.05, y + h - floor - 0.06, { ...o, arch: 0.14, bars: [1, 2] }); arch(f.fine ?? f, e, t + s * 0.8, y + h - 0.12, 1.17, 0.16, 0.26, trim, 0.05); opening(f, F, t - s * 0.8, y, 1.05, h, k); rail(f, e, t, floor, 1.85, 1.15);
    }
    if (i === 1 || i === 2) for (const t of ENDS) for (const s of [-0.3, 0.3]) F.block(t + s, 0.46, y - 0.68, y - 0.3, 0.05, trim); // panels under the sills
  });
  // A wide arch over the pairs of the third floor.
  if (arched) for (const t of [2.24, 15.79]) { arch(f, e, t, rows[2] + 2.3, 3, 0.16, 0.2, trim, 0.09); F.block(t, 0.28, rows[2] + 2.42, rows[2] + 2.68, 0.14, LIME); }
  ledge(f, e, rows[2] + 1.35, rows[2] + 1.5, 0.03, trim);
  const line = rows[0] - 0.35, wide = arched ? 1.6 : 1.25; for (const [a, b] of [[0, DOOR - wide], [DOOR + wide, e.len]]) { F.block((a + b) / 2, b - a, line, line + 0.3, 0.14, GRANITE); field(f, e, GRANITE, a, b, -drop, line - 0.95, 0.05); }
  for (const t of [...ENDS.filter((v) => v < 11), BAL[0] - 0.82, BAL[0] + 0.82]) { const y = Math.max(line - 1.05, g(t) + 0.12); F.window(t, y, 0.78, line - 0.25 - y, { ...o, bars: [1, 0] }); }
  if (arched) portal(p, f, F, DOOR, trim); else F.window(DOOR, g(DOOR) + 0.1, 2.1, rows[0] + 1.65 - g(DOOR), { arch: 0.24, frame: trim, fw: 0.16, out: 0.08, glass: flat('#54402f'), bar: flat('#54402f'), door: true, panes: true, bars: [1, 2] });
  // The shop in the half-cellar, where the street is lowest.
  { const y = g(14.6) + 0.55; if (arched) F.window(14.6, y, 1.9, line - 0.25 - y, { ...o, bars: [1, 0], lit: 0.9 }); const d = g(16.75) + 0.05; F.window(16.75, d, 0.95, line - 0.2 - d, { ...o, glass: flat('#54402f'), door: true, panes: true }); }
  ledge(f, e, eave - 0.33, eave - 0.24, 0.22, trim); corbels(f.fine ?? f, e, eave - 0.33, trim, { pitch: 0.4, w: 0.18, h: 0.1, d: 0.14 });
  for (const t of arched ? [4.45, 13.45] : [0.25, 11.85]) f.drain(e, t, g(t), eave - 0.4, { out: 0.12, hex: PIPE });
  if (arched) for (const t of [2.14, 9.05, 15.74]) halfRound(f, e, t, eave, 1.1, 1.3, pitch, roof, sash);
  else for (const t of [2.2, 6.1, 10, 14.1]) { const [x, z] = at(e, t, -1); f.dormer(x, z, ...e.n, eave + 0.8, 1.35, 1.35, 1.8, roof, roof, { ...o, rise: 0.25, sill: 0.2, trim: 0.4 }); }
  if (arched) for (const t of [3.9, 7.3, 10.8, 14.2]) for (const [m, hex, l] of [[0.42, flat('#cfd2d0'), 0.03], [0.33, paint('#35444e', 'pane'), 0.06]]) { const P = (u, d) => V(at(e, t + u, -d), eave + d * pitch + 0.27 + l); slab(f, hex, P(-m, 4.4 - m * 1.3), P(m, 4.4 - m * 1.3), P(m, 4.4 + m * 1.3), P(-m, 4.4 + m * 1.3)); }
  for (const t of arched ? [0.75, 7.15, 11.6] : [6, 11.8]) { const [x, z] = at(e, t, -6.3); f.chimney(x, z, eave + 3.2, eave + 6.1, 0.8, 1.7, trim); }
}

/* ---------- no. 29: red-brown brick over a stone ground floor, its corner cut off ---------- */
function red(p, f, drop) {
  const EAVE = 23.3, WALL = brick('#8b6156'), TRIM = brick('#744d44'), ROOF = sheet('#8d7f81'), SASH = flat('#cfc8b8'), BASE = stone('#a49c91'), level = (k) => 7.05 + (k - 1) * 3.2, o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.015, depth: 0.2, lit: 0.42 }, k = [TRIM, o], ON = [2, 3, 4, 5].map(level);
  const back = shell(f, N29, drop, EAVE, [[-0.45, -0.05], [5.8, 4.2]], WALL, ROOF); yard(p, f, back, [0], 3.2, { ...o, bars: [1, 1] });
  const [E, C, N] = N29.walls, g = (e, t) => p.ground(...at(e, t, 0.4)), top = level(1) - 0.75;
  for (const [e, cols, stacks, way, shops] of [[E, [1.5, 3.3, 10.2, 12.3, 15.4, 17.5, 24.4, 26.2], [6.75, 20.9], 20.5, [16.45, 25.2]], [C, [C.len / 2], [], null, []], [N, [1.5, 3.4, 10.3, 12.4, 15.5, 17.6, 24.5, 26.4], [6.85, 21], 7.94, [2.6]]]) {
    const F = front(f, e); field(f, e, BASE, -0.03, e.len + 0.03, -drop, level(1) - 0.3, 0.05);
    for (const t of cols) for (let i = 1; i <= 5; i++) opening(f, F, t, level(i) + 0.85, 1.05, i === 5 ? 1.6 : 1.8, k);
    for (const t of stacks) { stack(f, F, t, ON.map((y) => y - 0.1), 1.9, k); for (const s of [-0.85, 0.85]) opening(f, F, t + s, level(1) + 0.85, 1.05, 1.8, k); }
    for (const t of shops) street(p, F, t, 2.2, top, { ...o, frame: CANVAS, bar: CANVAS, bars: [1, 1], fw: 0.09, lit: 0.85 });
    for (const t of [...cols, ...stacks.flatMap((s) => [s - 0.85, s + 0.85])]) if (e !== C && !shops.some((s) => Math.abs(s - t) < 1.9) && !(Math.abs(way - t) < 1.6)) street(p, F, t, 1.05, top, { ...o, bars: [1, 1] });
    if (way) door(p, F, way, 1.6, top, { arch: 0.2, frame: BASE, fw: 0.2, out: 0.1 }); if (e === C) door(p, F, e.len / 2, 1.3, top, { frame: CANVAS, fw: 0.1 });
    ledge(f, e, level(1) - 0.3, level(1) - 0.06, 0.16, BASE); ledge(f, e, level(5) - 0.32, level(5) - 0.18, 0.06, TRIM); ledge(f, e, level(2) - 0.32, level(2) - 0.18, 0.06, TRIM); ledge(f, e, EAVE - 0.4, EAVE - 0.25, 0.28, TRIM); corbels(f.fine ?? f, e, EAVE - 0.4, TRIM, { pitch: 0.44, w: 0.2, h: 0.24, d: 0.18 });
    const n = Math.ceil(e.len / 3.5); for (let i = 0; i < n; i++) { const a = (e.len * i) / n, b = (e.len * (i + 1)) / n; F.block((a + b) / 2, b - a, -drop, Math.max(g(e, a), g(e, b)) + 0.35, 0.09, GRANITE); }
    if (e !== C) for (const t of [0.35, e.len - 0.35]) f.drain(e, t, g(e, t), EAVE - 0.4, { out: 0.12, hex: PIPE });
  }
  for (const t of [2.6, 7.2, 11.8, 16.4, 21, 25.2]) { const [x, z] = at(E, t, -0.9); f.dormer(x, z, ...E.n, EAVE + 0.75, 1.3, 1.35, 1.8, ROOF, ROOF, { ...o, rise: 0.3, sill: 0.2, trim: 0.4 }); }
  for (const [x, z] of [[-1027.5, 1121.5], [-1018, 1119.5], [-1009, 1118.5], [-1005.5, 1124], [-1004, 1132]]) f.chimney(...L(x, z), EAVE + 2, EAVE + 6, 1.4, 0.8, TRIM);
}
