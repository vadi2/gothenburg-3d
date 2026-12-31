// Rondo, the show hall by the river at Liseberg's northern entrance: a round hall of matte pink panels with a stage tower in green sheet, an entrance part in
// black boards under a canopy with lamps, a low pink wing along the road, and the kitchen of 2019 on a bridge over the river.
// Lines and the height of every edge from the city's base map; roofs from its aerial photos of 2015 to 2025; colours, windows, tower and entrance off two photos
// in a heritage report (docs/reference/liseberg-inside.md, which also has the paper on the kitchen). In 2021 the hall lost its southern end.
// Guesses: the straight wall made then, the wall towards the park (the report has a glass front with thin wooden bars there; no photo of it, nor whether it is still there), everything about the kitchen's walls (known: factory-made modules on a
// bridge, for ten years), the round shaft beside it, and how high the tower is (scaled from the photo).
// Local frame: +x = east, +z = south, y = 0 on the paving outside the entrance. The real house has its name and posters over the door: here stars and plain colours.
import { paint } from '../../core/landmark-kit.js';
import { strip } from './botanical-yard.js';
import { at, edges, joints, lid, wall } from './facade.js';

const flat = (hex) => paint(hex, 0);
const PINK = flat('#87726f'), GROOVE = flat('#7a6663'), PALE = flat('#c9c6bf'), GREEN = flat('#51695f'), SEAM = flat('#40554c'), SHEET = flat('#98b5a7'), FOLD = flat('#819d90'), ROUND = flat('#8b8f7c'), ROUND_FOLD = flat('#777a69'), ZINC = flat('#a9adb2');
const BLACK = flat('#26282a'), GAP = flat('#17181a'), BOX = flat('#3a3e42'), FELT = paint('#5f6366', 'roofing'), STONE = paint('#8f8c86', 'granite'), STEP = paint('#a09c94', 'step'), TIMBER = flat('#8a6238'), LAMP = paint('#f8e2ae', 42);
const STAR = flat('#b9bcbd'), POSTER = ['#c98a4a', '#2f7f9c', '#b0574f'].map(flat), MODULE = flat('#4b5055'), RIB = flat('#3d4146'), ROOF = flat('#5d6770'), STEEL = flat('#54585a'), UNIT = flat('#8d9296');

const ORIGIN = [1540, 1130], local = (ring) => ring.map(([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]]), up = (m) => m - 3; // from the base map's metres over the sea: 2.2 to the game's height, 0.8 more to the paving at the door
const HALL = local([[1530, 1153.6], [1560.9, 1149.3], [1563.1, 1146.7], [1564.6, 1143.3], [1565.3, 1139.8], [1565, 1135], [1563.7, 1130.3], [1562, 1127.6], [1559.6, 1125.2], [1555.7, 1122.8], [1551.6, 1121.6], [1547.8, 1121.5], [1542.9, 1122.1], [1540.3, 1122.4],
  [1533, 1122.9], [1529.5, 1124.5], [1527, 1127.5], [1525.7, 1131.7], [1525, 1134.8], [1524.9, 1139.1], [1525.7, 1144], [1527.5, 1149.5]]);
const SIDE = local([[1563.7, 1130.3], [1566.2, 1129.7], [1567.5, 1133.5], [1568, 1137], [1568, 1139], [1565.3, 1139.8], [1564, 1135]]); // the higher part behind the stage
const STAGE = local([[1537.3, 1132.8], [1554.5, 1128.9], [1556.9, 1139.3], [1539.9, 1142.5]]);
const FRONT = local([[1520.4, 1115.3], [1538.4, 1112.7], [1540.3, 1122.4], [1533, 1122.9], [1529.5, 1124.5], [1527.6, 1126.8], [1522.2, 1126.8]]); // the entrance part
const WING = local([[1500.5, 1118.3], [1520.4, 1115.3], [1522.2, 1126.8], [1527.6, 1126.8], [1525.7, 1131.7], [1514.6, 1133.3], [1513.2, 1126.8], [1506.8, 1127.7], [1501.3, 1124]]);
const ANNEXE = local([[1514.4, 1134.6], [1522.9, 1133.2], [1524.6, 1143.5], [1516, 1144.9]]);
const KITCHEN = local([[1541.6, 1112.4], [1574.2, 1106.9], [1575.9, 1116.6], [1548.2, 1121.4], [1543.2, 1122]]), LINK = local([[1538.5, 1112.9], [1541.6, 1112.4], [1543.2, 1122], [1540.2, 1122.4]]), STAIR = local([[1574.5, 1108.3], [1576.6, 1108], [1577, 1110.2], [1574.8, 1110.6]]);
const TOWER = (() => { // flat towards the west, the other side nearly half a circle
  const [a, b] = local([[1555.5, 1130.5], [1557.5, 1141.5]]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  return Array.from({ length: 13 }, (_, i) => { const t = (i * Math.PI) / 12; return [m[0] - u[0] * Math.cos(t) + u[1] * 0.96 * Math.sin(t), m[1] - u[1] * Math.cos(t) - u[0] * 0.96 * Math.sin(t)]; });
})();
const HIGH = up(11.75), WING_TOP = up(8.05), EAVE = (x) => Math.min(HIGH, up(11) + ((x + 15) / 23) * 0.75), FLOOR = up(3.8), LAND = 0.32; // the hall's eaves fall a little towards the west; the kitchen's floor; the step at the doors
const DOORS = edges(FRONT)[0], MID = 8.55, DEEP = 1.9, PORCH = [[-5.35, 0], [5.35, 0], [5.35, DEEP], [-5.35, DEEP]].map(([t, d]) => at(DOORS, MID + t, d)); // the low step before the doors, round their middle
const SHAFT = [0.1, -18.6, 1.4], FAR = edges(KITCHEN)[1], EXIT = FAR.len * 0.72; // the kitchen's far wall and its door
const STEPS = [[-0.7, 0], [0.7, 0], [0.7, 3.2], [-0.7, 3.2]].map(([t, d]) => at(FAR, EXIT + t, d)); // as long as the stairs drawn in kitchen()

const bushes = (x, z, x1, z1, h, wide) => ({ x: (x + x1) / 2 - ORIGIN[0], z: (z + z1) / 2 - ORIGIN[1], rot: Math.atan2(x1 - x, z1 - z), len: Math.hypot(x1 - x, z1 - z), kind: 'shrubs', luck: 0.5, h, wide });
// `gone`: the map's second house is the kitchen, drawn 16 m too long; as `also` its outline would stop the bike on the open bank.
export default [{
  name: 'Rondo', at: [1534, 1133], gone: [[1565, 1114]], origin: ORIGIN, heading: 0, door: at(DOORS, MID, 2), fine: true, open: true, unplanted: true, tall: 11, build,
  solids: [HALL, SIDE, FRONT, WING, ANNEXE, KITCHEN, LINK, STAIR, STEPS, PORCH, Array.from({ length: 8 }, (_, i) => [SHAFT[0] + Math.cos((i * Math.PI) / 4) * SHAFT[2], SHAFT[1] + Math.sin((i * Math.PI) / 4) * SHAFT[2]])],
  hedges: [bushes(1512, 1114.6, 1520, 1113.4, 1, 1.3), bushes(1565, 1126.5, 1569.8, 1131.5, 1.7, 1.8)],
}];

function build(p, f, drop, ground) {
  const foot = (ring) => Math.min(...ring.map((v) => ground(...v))) - 0.4;
  /** Flat roof just inside its walls. */
  const cap = (ring, y, hex) => p.prism(p.grow(ring, -0.04), y - 0.12, y, hex, hex);
  round(p, f, foot(HALL));
  const high = up(13.1); grille(f, edges(SIDE)[0], ground); block(f, SIDE, foot(SIDE), high, PINK, GROOVE, 0.6); cap(SIDE, high + 0.03, SHEET); f.band(SIDE, high - 0.2, high + 0.05, 0.14, PALE);
  tower(p, f);
  entrance(p, f, foot(FRONT), cap);
  wing(p, f, foot(WING), cap);
  annexe(f, foot(ANNEXE));
  kitchen(p, f, ground, foot, cap);
}

/** Upright walls with a shade line every `step` metres, broken at the windows drawn before. */
function block(f, ring, y0, y1, hex, shade, step) { f.walls(ring, y0, y1, hex); for (const e of edges(ring)) joints(f.fine, e, y0, y1, shade, f.holes(e), step); }

const small = (o) => ({ frame: PALE, fw: 0.07, out: 0.03, depth: 0.14, bars: [1, 0], lit: 0.5, ...o });
const door = (o) => ({ frame: GROOVE, fw: 0.08, out: 0.03, depth: 0.1, glass: BLACK, door: true, ...o });

/** The tall slatted opening beside the curved wall, and under it the way out at the height of the ground. */
function grille(f, e, ground) {
  const g = ground(...at(e, e.len / 2, 0.5)); f.window(...at(e, e.len / 2), ...e.n, g + 0.1, 1.2, 2.1, door()); f.window(...at(e, e.len / 2), ...e.n, 3.2, 1.3, 3.6, small({ bars: [0, 0] }));
  for (let k = 0; k < 9; k++) f.fine.block(...at(e, e.len / 2 - 0.6 + k * 0.15), ...e.n, 0.05, 3.2, 6.8, 0.1, GROOVE);
}

/** The round hall: grooved panels, a pale line under the eaves, white rain pipes, a flat cone of sheet in fans. */
function round(p, f, y0) {
  const es = edges(HALL), out = edges(p.grow(HALL, 0.3)), M = [7, 8], top = HIGH + 1, hidden = (e) => e === es[13] || e === es[14]; // the entrance part stands against them
  const [south, S, bulge, park] = [0, 7, 8, 20].map((i) => es[i]); // the straight wall, the one with the two small windows, its neighbour, the free one towards the park
  for (const e of es) if (!hidden(e)) wall(f, e, y0, EAVE, PINK);
  for (const t of [S.len / 2 - 0.65, S.len / 2 + 0.65]) f.window(...at(S, t), ...S.n, 1.9, 0.85, 1.35, small());
  for (const [e, t] of [[park, park.len / 2], [south, 6], [south, 22]]) f.window(...at(e, t), ...e.n, e === park ? 0.6 : 0.3, 1.8, 2.2, door());
  es.forEach((e, i) => {
    if (hidden(e)) return;
    joints(f.fine, e, y0, EAVE, GROOVE, f.holes(e), 0.45);
    const o = out[i], N = [e.n[0], 0, e.n[1]], P = (v, d) => [v[0], EAVE(v[0]) + d, v[1]];
    f.quad(PALE, P(o.a, -0.12), P(o.b, -0.12), P(o.b, 0.12), P(o.a, 0.12), N); f.quad(PALE, P(e.a, -0.12), P(e.b, -0.12), P(o.b, -0.12), P(o.a, -0.12), [0, -1, 0]);
  });
  const roof = (x) => EAVE(x) + 0.12; for (const { a, b } of out) f.tri(ROUND, [a[0], roof(a[0]), a[1]], [b[0], roof(b[0]), b[1]], [M[0], top, M[1]], [0, 1, 0]);
  for (const e of out) for (let t = 0.6; t < e.len; t += 1.2) { // folds between the sheets, running to the middle
    const [x, z] = at(e, t), q = 0.6, w = 0.03, y = roof(e.a[0]) + ((roof(e.b[0]) - roof(e.a[0])) * t) / e.len, c = [x + (M[0] - x) * q, y + (top - y) * q, z + (M[1] - z) * q], d = [((e.b[0] - e.a[0]) / e.len) * w, ((e.b[1] - e.a[1]) / e.len) * w];
    f.fine.quad(ROUND_FOLD, [x - d[0], y + 0.03, z - d[1]], [x + d[0], y + 0.03, z + d[1]], [c[0] + d[0], c[1] + 0.03, c[2] + d[1]], [c[0] - d[0], c[1] + 0.03, c[2] - d[1]], [0, 1, 0]);
  }
  for (const e of [bulge, S, park, south]) f.drain(e, 0.3, y0 + 0.4, EAVE(e.a[0]) - 0.15, { hex: PALE });
}

/** The green tower over the stage and the flat block beside it, with its machinery. */
function tower(p, f) {
  const y = HIGH + 0.2, low = y + 1.9, high = y + 5.9;
  block(f, STAGE, y - 0.4, low, SHEET, FOLD, 0.6); p.prism(p.grow(STAGE, 0.1), low, low + 0.15, FOLD, SHEET);
  block(f, TOWER, y - 0.4, high, GREEN, SEAM, 0.55); p.prism(p.grow(TOWER, 0.12), high, high + 0.14, SEAM, SHEET);
  for (const [x, z, w, h, d] of [[2.5, 5.2, 2.6, 0.9, 1.2], [7, 8.6, 3.6, 0.8, 1.3], [8.5, 3.2, 1.2, 1.1, 1.2], [12.4, 5.5, 1.6, 0.7, 4]]) p.box(w, h, d, UNIT, x, low + 0.15 + h / 2, z);
}

/** Five-pointed star against a wall. */
function star(f, [x, z], y, [nx, nz], r, d, hex) {
  const P = (i) => { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; return [x + nz * Math.sin(a) * q + nx * d, y + Math.cos(a) * q, z - nx * Math.sin(a) * q + nz * d]; };
  for (let i = 0; i < 10; i++) f.tri(hex, [x + nx * d, y, z + nz * d], P(i), P(i + 1), [nx, 0, nz]);
}

/** Black boards towards the road, a band of posters, the box of the sign over a canopy edged with lamps, glass doors in brown timber behind a low step. */
function entrance(p, f, y0, cap) {
  const top = up(11.5), es = edges(FRONT), e = es[0], box = [3.4, 14.2], sign = up(9.45), band = up(9.7), high = top - 0.35; // tops of the sign's box and of the posters, foot of the wide one
  es.forEach((q, i) => wall(f, q, y0, top, i % 6 ? PINK : BLACK)); // all round: its back looks out over the low wing
  for (let k = 0; k < 5; k++) f.window(...at(e, 5.3 + k * 1.55), ...e.n, LAND + 0.03, 1.4, 2.25, { frame: TIMBER, fw: 0.09, out: 0.02, depth: 0.12, bars: [1, 1], lit: 1, fan: false });
  joints(f.fine, e, y0, top, GAP, f.holes(e), 0.2); joints(f.fine, es[1], y0, top, GROOVE, [], 0.45); joints(f.fine, es[5], WING_TOP, top, GROOVE, [], 0.45); joints(f.fine, es[6], WING_TOP, top, GAP, [], 0.2);
  cap(FRONT, top + 0.08, SHEET); f.band(FRONT, top - 0.05, top + 0.1, 0.12, PALE);
  // Posters: plain colours, a star on each.
  for (const [k, [a, b]] of [[1.2, 3.1], [3.6, 13.4], [13.9, 16.2]].entries()) { const y = k === 1 ? band : 3.9; f.block(...at(e, (a + b) / 2), ...e.n, b - a, y, high, 0.08, POSTER[[2, 0, 1][k]]); star(f, at(e, (a + b) / 2), (y + high) / 2, e.n, 0.62, 0.1, POSTER[k === 1 ? 1 : 0]); }
  for (const t of [5.6, 11.4]) star(f, at(e, t), (band + high) / 2, e.n, 0.45, 0.1, PALE);
  // The box, its canopy and the lamps under the edge.
  const deep = 1.55, ring = [at(e, box[0]), at(e, box[1]), at(e, box[1], deep), at(e, box[0], deep)], lip = p.grow(ring, 0.18), s = edges(ring)[2];
  p.prism(ring, 3.35, sign, BOX, FELT); f.band(ring, sign - 0.12, sign, 0.05, STAR); p.prism(lip, 3.05, 3.35, GAP, GAP);
  for (let k = 0; k < 5; k++) star(f, at(s, (s.len * (k + 0.5)) / 5), 4.85, s.n, 0.72, 0.03, STAR);
  for (const q of edges(lip).slice(1)) for (let t = 0.15; t < q.len; t += 0.3) { const [a, c] = at(q, t, 0.03); f.fine.block(a, c, ...q.n, 0.07, 3.08, 3.15, 0.05, LAMP); }
  p.prism(PORCH, y0, LAND, STONE, STEP); f.block(...at(e, MID, DEEP), ...e.n, 4.5, y0, LAND / 2, 0.35, STEP);
  for (const [a, b] of [[3.35, 6.1], [10.9, 13.75]]) { const A = at(e, a, 1.8), B = at(e, b, 1.8); for (const h of [0.5, 0.95]) p.limb([A[0], LAND + h, A[1]], [B[0], LAND + h, B[1]], 0.022, 0.022, GAP, 5); for (let k = 0; k < 4; k++) { const [u, v] = at(e, a + ((b - a) * k) / 3, 1.8); p.limb([u, LAND, v], [u, LAND + 0.95, v], 0.025, 0.025, GAP, 5); } }
  // A long lantern of zinc runs across this roof to the hall.
  p.prism(strip([-14.5, -14.1], [-1.6, -4.4], 1.6), top - 0.3, top + 1.1, ZINC, ZINC);
}

/** Low pink wing along the road, a dark flat roof with ventilation. */
function wing(p, f, y0, cap) {
  const top = WING_TOP, es = edges(WING), road = es[0];
  f.walls(WING, y0, top, PINK);
  f.row(road, 4, 1.5, 1.2, 1.5, small({ margin: 1.5 })); f.window(...at(es[5], 4), ...es[5].n, 0.55, 1.6, 2.1, door());
  for (const e of es) joints(f.fine, e, y0, top, GROOVE, f.holes(e), 0.45);
  cap(WING, top + 0.06, FELT); f.band(WING, top - 0.15, top + 0.08, 0.14, PALE);
  for (const [x, z, w, h, d] of [[-31, -8, 2.2, 1.1, 1.6], [-27, -7, 1.2, 0.8, 1.2], [-22.6, -10.5, 3, 1.4, 2], [-22, -4.5, 1.6, 0.9, 1.6], [-18.5, -1, 2.4, 0.8, 1.2]]) p.box(w, h, d, UNIT, x, top + 0.06 + h / 2, z);
}

/** The annexe of 2021 towards the park: one slope of pale sheet. */
function annexe(f, y0) {
  const h = (x, z) => WING_TOP - ((z - 4) / 10) * 1.3, es = edges(ANNEXE), M = [-20.6, 9];
  for (const e of es) { wall(f, e, y0, h, UNIT); joints(f.fine, e, y0, h, ZINC, [], 0.4); }
  lid(f, ANNEXE, M, (x, z) => h(x, z) + 0.02, SHEET);
}

/** The kitchen: modules side by side in two storeys on steel beams across the river, a lower link to the hall, a round shaft and a stair at its ends. */
function kitchen(p, f, ground, foot, cap) {
  const top = up(11.15), [road, far, river] = edges(KITCHEN);
  f.walls(KITCHEN, FLOOR, top, MODULE);
  for (const [t, w] of [[4.5, 1.6], [7.4, 1.6], [16.5, 1.6], [28.5, 1.6]]) f.window(...at(road, t), ...road.n, FLOOR + 4.6, w, 1.1, small({ frame: RIB }));
  for (const [t, w] of [[4.7, 1.6], [14.05, 1.6], [20.3, 1.6]]) f.window(...at(river, t), ...river.n, FLOOR + 4.6, w, 1.1, small({ frame: RIB }));
  const way = at(far, EXIT), g0 = ground(...way); f.window(...way, ...far.n, FLOOR + 0.05, 1.1, 2.1, door({ frame: RIB }));
  for (let y = FLOOR, d = 1.3; y > g0 + 0.05; y -= 0.18, d += 0.28) f.block(...way, ...far.n, 1.4, y - 0.18, y, d, STEEL); // steps down to the bank
  for (const e of [road, far, river]) {
    joints(f.fine, e, FLOOR, top, RIB, f.holes(e), 0.3); const n = Math.max(1, e === far ? 2 : Math.round(e.len / 3)); // the seams between the modules
    for (let k = 0; k <= n; k++) f.block(...at(e, (e.len * k) / n), ...e.n, 0.14, FLOOR, top, 0.05, RIB);
    f.block(...at(e, e.len / 2), ...e.n, e.len, FLOOR + 3.55, FLOOR + 3.75, 0.06, RIB);
  }
  // A roof with hardly any pitch, its ridge lengthwise.
  const eave = top + 0.12, Q = p.grow(KITCHEN, 0.25).map(([x, z]) => [x, eave, z]), mid = (a, b) => [(a[0] + b[0]) / 2, top + 0.55, (a[2] + b[2]) / 2], W = mid(Q[0], Q[4]), E = mid(Q[1], Q[2]);
  f.quad(ROOF, Q[0], Q[1], E, W, [0, 1, 0]); f.quad(ROOF, Q[4], Q[2], E, W, [0, 1, 0]); f.tri(ROOF, Q[4], Q[3], Q[2], [0, 1, 0]); f.tri(MODULE, Q[1], Q[2], E, [1, 0, 0]); f.tri(MODULE, Q[0], Q[4], W, [-1, 0, 0]); f.band(KITCHEN, top - 0.1, top + 0.1, 0.25, RIB);
  for (const [t, d] of [[4, -2.6], [22, -2.4]]) { const [x, z] = at(road, t, d); p.box(1.4, 1.1, 1, UNIT, x, top + 0.75, z); }
  // The bridge: a deck, beams across, round piles into the river bed.
  const deck = p.grow(KITCHEN, 0.35); p.prism(deck, FLOOR - 0.75, FLOOR, STEEL, STEEL);
  for (let k = 0; k <= 4; k++) for (const s of [0.6, 9.2]) { const [x, z] = at(road, 0.8 + ((road.len - 1.6) * k) / 4, -s); const g = ground(x, z) - 2.5; p.cyl(0.3, 0.3, FLOOR - 0.7 - g, 10, STEEL, x, (FLOOR - 0.7 + g) / 2, z); }
  const link = up(10.6), shaft = up(11.2), stair = up(11); f.walls(LINK, foot(LINK), link, RIB); cap(LINK, link, FELT);
  const g = ground(SHAFT[0], SHAFT[1]) - 0.4; p.cyl(SHAFT[2], SHAFT[2], shaft - g, 20, ZINC, SHAFT[0], (shaft + g) / 2, SHAFT[1]);
  block(f, STAIR, foot(STAIR), stair, UNIT, ZINC, 0.4); cap(STAIR, stair, FELT);
}
