// The car maker's campus by Lindholmsallén, 2018 to 2024: five houses, each a block of coloured glass on a foot of pale stone. Green and blue round a glass-roofed hall, black round a court, a small black one, brass, red.
// Plans and heights: the city's base map; the brass house's height: its shadow. Roofs: the city's aerial photo of 2025. Fronts: the campus' and the builder's own photos, for reference.
// Guesses: the sides no photo shows, how the feet are divided, and the red house's top storey towards the west. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, edges, lid, posts, wall } from './facade.js';
import { DOWN, UP, along, field, range } from './boards.js';

const panes = (day, share) => [paint(day, 'pane'), paint(day.replace(/.$/, (d) => (d === 'f' ? 'e' : 'f')), 'paneRoom'), share]; // dark at night, lit at night, how many are
const GREEN = { skin: paint('#646c59', 'enamel'), joint: paint('#39422f', 0), glass: panes('#4c5a50', 0.35) };
const BLUE = { skin: paint('#3b4d5b', 'enamel'), joint: paint('#232e37', 0), glass: panes('#56788c', 0.35) };
const BRASS = { skin: paint('#a69370', 'enamel'), joint: paint('#4a4234', 0), glass: panes('#5b8f90', 0.35) };
const RED = { skin: paint('#7b3a40', 'enamel'), joint: paint('#4b1a22', 0), glass: panes('#44686c', 0.4) };
const BLACK = { skin: paint('#25292d', 'enamel'), joint: paint('#3a3f43', 0), glass: panes('#343d44', 0.4) };
const BRICK = paint('#aaaaa3', 'brick'), CONCRETE = paint('#b3afa6', 'concrete'), FOOT = { glass: panes('#3f5458', 0.7) };
const FELT = paint('#6d7275', 'roofing'), SEDUM = paint('#635d48', 'roofing'), DECK = paint('#85796d', 'wood'), DARK = paint('#2a2d30', 0), SHEET = paint('#6f6c62', 'copper');
const RIBBED = paint('#2c2d30', 37), HOTRED = paint('#a03341', 'copper'), GILT = paint('#a28749', 'copper'), ROOFGLASS = paint('#2f6280', 'pane'), BAR = paint('#6fa9b3', 0), SOLAR = paint('#1f2a3a', 'enamel'), STEEL = paint('#474b4e', 0), GOLD = paint('#b98a35', 'copper'), MESH = paint('#c39a48', 0), HOTEL_TOP = 37.5, HOTEL_DOOR = [-1065, 397];

// Corners as the survey has them, metres east and north.
const WING = [[-1306.4, 476.1], [-1235.3, 551.8], [-1219.5, 536.9], [-1290.5, 461.1]], TOWER = [[-1217.8, 517.4], [-1183.4, 459.1], [-1199.8, 449.4], [-1234.2, 507.7]];
const HALL = [[-1286.5, 465.4], [-1227.2, 528.7], [-1220.1, 516], [-1234.2, 507.7], [-1199.8, 449.4], [-1244.3, 425.5]], RAISED = [[-1281.8, 470.4], [-1238, 517.2], [-1234.2, 507.7], [-1208.8, 464.7], [-1241.2, 447], [-1265.2, 468.1], [-1272, 459.5]];
const STREET = [[-1254, 531.9], [-1291.5, 491.9], [-1294, 494.3], [-1256.5, 534.2]], CANOPY = [[-1190.2, 475.3], [-1174.3, 484.5], [-1170.3, 477.6], [-1186.1, 468.3]];
const ATRIA = [[[-1269.8, 478.4], [-1240.1, 509.2], [-1228.7, 490.4], [-1260.6, 471.2]], [[-1254.1, 465.5], [-1224.3, 482.1], [-1214.4, 466.6], [-1240.1, 451.3]]];
const STUDIO = [[-1147.8, 460.6], [-1116.6, 407.6], [-1172.2, 374.8], [-1203.4, 427.7]], COURT = [[-1158, 432.5], [-1146.6, 408.9], [-1162.4, 399.9], [-1173.6, 423.1]];
const CUBE = [[-1238.5, 411.9], [-1214.1, 426.4], [-1199.8, 401.9], [-1217.2, 391.6]], HOTEL = [[-1081.3, 406.6], [-1055.2, 381.9], [-1096.5, 357.4], [-1114.1, 387.1]];
const BEACON = [[-1121.5, 366.9], [-1109.5, 347], [-1149.8, 322.7], [-1171.7, 359], [-1151.5, 371.1], [-1141.6, 354.7]];
const ATTIC = [[[-1164.9, 351.2], [-1149.9, 360.5], [-1141.5, 346.3], [-1155.9, 337]], [[-1143.3, 349.7], [-1133.5, 355.3], [-1125.7, 343], [-1138.2, 335.8]]];

/** A house in its own metres round the spot (east, north): x east, z south, y = 0 on the pavement at its door. */
const house = (name, at, [e, n], door, build, more) => {
  const here = (ring) => ring.map(([x, y]) => [x - e, n - y]);
  return { name, at: [at[0], -at[1]], origin: [e, -n], heading: 0, door: here([door])[0], build: (p, f, drop) => build(p, f, -drop - 0.5, here), ...more?.(here) };
};
export default [
  house('Uni3, the green and the blue house', [-1244, 482], [-1240, 480], [-1181, 487], offices, (here) => ({ gone: [[-1181, -476]], solids: [here([[-1238.6, 548.3], [-1220.1, 516.1], [-1219.5, 536.9], [-1235.3, 551.8]])], tall: 30.6 })),
  house('Uni3, the black design centre', [-1190, 418], [-1160, 418], [-1129, 437], studio),
  house('Uni3, the small black house', [-1217, 408], [-1217, 408], [-1229, 422], cube),
  house('Uni3, the brass house', [-1142, 348], [-1141, 347], [-1149, 374], beacon),
  house('Uni3, the red hotel', [-1087, 378], [-1087, 382], HOTEL_DOOR, hotel, (here) => ({ open: true, solids: [here(HOTEL)], tall: 37.5 })), // the map's outline lies 5 m too far south,
];

const pick = ([dark, lit, share], ...seed) => (hash01(seed.reduce((sum, v, i) => sum + v * [17.3, 7.9, 3.1][i], 0)) < share ? lit : dark);
/** The ring moved in by d metres. */
const inset = (ring, d) => {
  const es = edges(ring);
  return ring.map((v, i) => { const { n: m } = es[(i + es.length - 1) % es.length], { n } = es[i], k = d / (1 + m[0] * n[0] + m[1] * n[1]); return [v[0] - (m[0] + n[0]) * k, v[1] - (m[1] + n[1]) * k]; });
};
/** Part of a four-cornered plan: u from its first corner to the second, v from there towards the other two. */
const within = ([a, b, c, d], [u0, u1], [v0, v1]) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v));
const middle = (ring) => [0, 1].map((k) => ring.reduce((sum, v) => sum + v[k], 0) / ring.length);
const box = (f, ring, y0, y1, side, top = side) => { for (const e of edges(ring)) wall(f, e, y0, y1, side); lid(f, ring, middle(ring), y1, top); };

/** Coloured glass from y0 to y1 in `rows` storeys: thin joints round every panel, and a window w wide and h high in each of the fields `step` apart. `from` = the first row that shows over the house in front. */
function clad(f, e, y0, y1, rows, step, [w, h], { skin, joint, glass }, from = 0) {
  const P = along(e), n = Math.max(1, Math.round(e.len / step)), pitch = e.len / n, storey = (y1 - y0) / rows, low = y0 + from * storey;
  field(f, P, skin, 0, e.len, low, y1);
  for (const k of range(rows)) if (k >= from) field(f, P, joint, 0, e.len, y0 + k * storey, y0 + k * storey + 0.07, 0.03);
  for (const i of range(n)) {
    const t = (i + 0.5) * pitch - w / 2;
    for (const s of [t - 0.07, t + w]) field(f, P, joint, s, s + 0.07, low, y1, 0.018);
    for (const k of range(rows)) if (k >= from) { const y = y0 + (k + 0.5) * storey - h / 2 + 0.05; field(f, P, pick(glass, i, k, e.len), t, t + w, y, y + h, 0.045); }
  }
}
/** The foot of a house: tall panes between piers of pale brick, `d` metres behind the glass above, a dark band at every floor. `door` = the bay with the entrance. */
function piers(f, e, foot, y1, storey, step, w, d = 0.35, door = -1) {
  const P = along(e), n = Math.max(1, Math.round((e.len - w) / step)), pitch = (e.len - w) / n, floors = Math.max(1, Math.round(y1 / storey)), h = y1 / floors;
  field(f, P, DARK, 0, e.len, foot, 0.15);
  for (const i of range(n)) for (const k of range(floors)) field(f, P, pick(FOOT.glass, i, k, e.len), w + i * pitch, (i + 1) * pitch, Math.max(0.15, k * h), (k + 1) * h - 0.35);
  for (const k of range(floors)) field(f, P, DARK, 0, e.len, (k + 1) * h - 0.35, (k + 1) * h);
  for (const i of range(n + 1)) f.block(...at(e, w / 2 + i * pitch), ...e.n, w, foot, y1, d - 0.03, BRICK);
  if (door < 0) return;
  const m = (door + 0.5) * pitch + w / 2; // two leaves of glass in a dark frame
  field(f, P, DARK, m - 1, m + 1, 0, 2.6, 0.03);
  for (const s of [m - 0.92, m + 0.04]) field(f, P, FOOT.glass[1], s, s + 0.88, 0.1, 2.5, 0.06);
}
/** A flat roof 0.5 m below the rim of its walls; no rim on the sides `against` a higher house. */
function top(f, ring, y, deck, rim, c = middle(ring), against = []) {
  lid(f, ring, c, y - 0.5, deck);
  for (const e of edges(ring).filter((_, i) => !against.includes(i))) { wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, y - 0.5, y + 0.1, rim); f.block(...at(e, e.len / 2, -0.3), ...e.n, e.len, y - 0.12, y + 0.1, 0.38, rim); }
}
/** A whole house of the campus: foot, glass, roof. `door` = { side: bay }. `from(i)` = the first row of the glass that shows on side i; where it is not 0 the foot is hidden too. */
function block(f, ring, foot, [base, y1], rows, storey, look, fields, { deck = FELT, rim = look.joint, c, from = () => 0, door } = {}) {
  const inner = inset(ring, 0.35), low = edges(inner), sides = edges(ring);
  sides.forEach((e, i) => {
    const [step, size] = fields[i % fields.length];
    clad(f, e, base, y1, rows, step, size, look, from(i));
    if (from(i)) return;
    piers(f, low[i], foot, base, storey, 3.1, 1.1, 0.35, door?.[i]);
    f.quad(DARK, ...[e.a, e.b, low[i].b, low[i].a].map(([x, z]) => [x, base, z]), DOWN);
    const u = along(e).u, n = sides.length; // where the next foot is hidden: the end of the gap under the glass
    if (from((i + n - 1) % n)) wall(f, { a: e.a, b: low[i].a, n: [u[0], u[2]] }, foot, base, DARK);
    if (from((i + 1) % n)) wall(f, { a: e.b, b: low[i].b, n: [-u[0], -u[2]] }, foot, base, DARK);
  });
  top(f, ring, y1, deck, rim, c);
}
/** Glass roof: a low box with bars both ways. */
function skylight(f, ring, y0, y1, bars) {
  box(f, ring, y0, y1, DARK, ROOFGLASS);
  for (const i of range(bars - 1)) f.quad(BAR, ...within(ring, [(i + 1) / bars - 0.0015, (i + 1) / bars + 0.0015], [0, 1]).map(([x, z]) => [x, y1 + 0.03, z]), UP);
  for (const v of [1 / 3, 2 / 3]) f.quad(BAR, ...within(ring, [0, 1], [v - 0.006, v + 0.006]).map(([x, z]) => [x, y1 + 0.045, z]), UP);
}

function offices(p, f, foot, here) {
  const wing = here(WING), tower = here(TOWER), hall = here(HALL), raised = here(RAISED), TERRACE = 23.7;
  block(f, wing, foot, [8, 30.6], 6, 4, GREEN, [[2.6, [1.35, 2.3]]], { from: (i) => (i === 2 ? 4 : 0), door: { 0: 30 } });
  for (const [a, b, inside] of [[HALL[1], WING[2], WING[1]], [WING[3], HALL[0], WING[0]]]) { // both ends of the wing's long back stand clear of the hall
    const [end] = edges(here([a, b, inside]));
    clad(f, end, 8, 8 + (22.6 * 4) / 6, 4, 2.6, [1.35, 2.3], GREEN); piers(f, end, foot, 8, 4, 3.1, 1.1, 0.18);
  }
  block(f, tower, foot, [15, 52.2], 10, 3.75, BLUE, [[2.42, [1.35, 2.75]]], { from: (i) => (i === 2 ? 2 : 0), door: { 0: 17 } });
  const attic = within(tower, [0.08, 0.8], [0.3, 0.92]);
  box(f, attic, 51.7, 56, SHEET, FELT);

  // The hall between them: brick piers to the top, a terrace behind a rim of sedum, and one storey more under two glass roofs.
  edges(hall).forEach((e, i) => { if (i === 1 || i > 3) piers(f, i === 1 ? { ...e, b: at(e, e.len + 0.7), len: e.len + 0.7 } : e, foot, TERRACE, 3.95, 3.1, 1.1, 0.33); });
  top(f, hall, TERRACE, FELT, DARK, here([[-1246, 503]])[0], [0, 2, 3]);
  const deck = here([[-1270.5, 457.3], [-1265.4, 465.2], [-1241.3, 444.5], [-1231.5, 449.5], [-1224.5, 441], [-1243.8, 429.8]]);
  lid(f, deck, here([[-1246, 440]])[0], TERRACE - 0.3, DECK);
  const [, , , , , west] = edges(hall), south = edges(hall)[4];
  for (const [e, t0, t1] of [[west, 1, west.len - 2], [south, south.len - 25, south.len - 2]]) box(f, [at(e, t0, -1), at(e, t1, -1), at(e, t1, -3.4), at(e, t0, -3.4)], TERRACE - 0.5, TERRACE - 0.05, DARK, SEDUM);
  const sides = edges(raised);
  for (const i of [1, 3, 4, 5, 6]) { wall(f, sides[i], TERRACE - 0.5, 27.6, DARK); for (const k of range(Math.floor(sides[i].len / 2.4))) field(f, along(sides[i]), pick(FOOT.glass, k, i), 0.3 + k * 2.4, 2.5 + k * 2.4, TERRACE + 0.1, 27, 0.04); }
  top(f, raised, 27.6, FELT, DARK, here([[-1243, 504]])[0], [0, 2]);
  for (const ring of ATRIA) skylight(f, here(ring), 27.1, 27.9, 10);
  const shade = sides[4]; // dark beams over the terrace
  for (const i of range(15)) { const t = 2 + i * 1.9; f.block(...at(shade, t), ...shade.n, 0.14, 26.6, 26.85, 5, DARK); f.block(...at(shade, t, 4.85), ...shade.n, 0.12, TERRACE - 0.3, 26.6, 0.12, DARK); }

  // Low and all of stone towards Lindholmsallén, planted on top.
  const low = here(STREET);
  edges(low).forEach((e, i) => { if (i) piers(f, { ...e, a: at(e, i === 1 ? -0.5 : 0), b: at(e, i === 3 ? e.len + 0.5 : e.len), len: e.len + (i === 2 ? 0 : 0.5) }, foot, 8.7, 8.7, 3.1, 1.1, 0.3); });
  top(f, low, 8.7, SEDUM, BRICK, middle(low), [0]);
  const canopy = here(CANOPY);
  box(f, canopy, 4, 4.7, paint('#b9bfc2', 0), SEDUM); f.quad(DECK, ...canopy.map(([x, z]) => [x, 4, z]), DOWN);
  for (const [x, z] of inset(canopy, 1)) p.limb([x, foot, z], [x, 4, z], 0.12, 0.12, GILT, 8);
}

function studio(p, f, foot, here) {
  const ring = here(STUDIO), court = here(COURT), H = 20.5;
  for (const e of edges(ring)) { // glass below, slats that close upwards, ribbed black sheet on top
    const P = along(e), n = Math.round(e.len / 3);
    field(f, P, DARK, 0, e.len, foot, 0.2); field(f, P, RIBBED, 0, e.len, 12.2, H);
    for (const [k, [y0, y1]] of [[0.2, 4.5], [4.7, 8.3], [8.5, 12]].entries()) {
      for (const i of range(n)) field(f, P, pick(BLACK.glass, i, k, e.len), (i * e.len) / n, ((i + 1) * e.len) / n, y0, y1);
      field(f, P, DARK, 0, e.len, y1, y1 + 0.2);
    }
    posts(f, e, 0.2, 4.5, 3, 0.12, 0.1, DARK); posts(f, e, 4.7, 8.3, 1.5, 0.2, 0.22, DARK); posts(f, e, 8.5, 12, 0.75, 0.22, 0.22, DARK);
  }
  const rims = edges(ring), wells = edges(court);
  rims.forEach((e, i) => {
    f.quad(FELT, ...[ring[i], ring[(i + 1) % 4], court[(i + 1) % 4], court[i]].map(([x, z]) => [x, H - 0.4, z]), UP);
    wall(f, { ...e, n: [-e.n[0], -e.n[1]] }, H - 0.4, H + 0.05, DARK); f.block(...at(e, e.len / 2, -0.3), ...e.n, e.len, H - 0.1, H + 0.05, 0.33, DARK);
    const w = wells[i], inward = { ...w, n: [-w.n[0], -w.n[1]] };
    wall(f, inward, 11, H - 0.4, BLACK.skin);
    for (const k of range(2)) for (const j of range(Math.floor(w.len / 2.6))) field(f, along({ ...inward }), pick(BLACK.glass, j, k, i), 0.3 + j * 2.6, 2.6 + j * 2.6, 12.4 + k * 3.8, 15 + k * 3.8, 0.04);
  });
  skylight(f, court, 11, 11.3, 8);
  for (const i of [0, 2]) { // steel lattices along two sides of the court
    const w = wells[i], P = (t, y) => { const [x, z] = at(w, t, 1.2); return [x, y, z]; }, n = 8, step = (w.len + 6) / n;
    for (const y of [H, H + 1.9]) p.limb(P(-3, y), P(w.len + 3, y), 0.09, 0.09, STEEL, 5);
    for (const k of range(n)) p.limb(P(-3 + k * step, k % 2 ? H + 1.9 : H), P(-3 + (k + 1) * step, k % 2 ? H : H + 1.9), 0.06, 0.06, STEEL, 5);
  }
  const small = (u, v, w, d, y, side, lidHex) => box(f, within(ring, [u - w, u + w], [v - d, v + d]), H - 0.4, y, side, lidHex);
  for (const i of range(5)) small(0.21 + i * 0.145, 0.17, 0.05, 0.025, H, DARK, ROOFGLASS);
  for (const i of range(4)) small(0.33 + i * 0.15, 0.86, 0.05, 0.025, H, DARK, ROOFGLASS);
  small(0.05, 0.42, 0.035, 0.2, H + 1.6, RIBBED, FELT); small(0.8, 0.5, 0.05, 0.05, H + 1.8, SHEET, FELT);
}

function cube(p, f, foot, here) {
  const ring = here(CUBE), H = 15;
  edges(ring).forEach((e, i) => {
    const P = along(e);
    field(f, P, CONCRETE, 0, e.len, foot, 5);
    clad(f, e, 5, H, 3, 2.45, [2.3, 2.6], BLACK);
    for (const [t, w, y0, y1] of i % 2 ? [[4, 1.2, 1.2, 2.2], [9, 2.6, 0, 3.6]] : [[3, 1.4, 0, 3.4], [8, 3.4, 0, 3.8], [15, 1.2, 1.2, 2.2], [20, 1.4, 0, 3.4]]) if (t + w < e.len) field(f, P, y0 ? FOOT.glass[0] : DARK, t, t + w, y0, y1, 0.03);
  });
  top(f, ring, H, DECK, DARK);
  box(f, within(ring, [0.42, 0.84], [0.22, 0.55]), H - 0.5, H + 2.8, DARK, FELT);
}

function beacon(p, f, foot, here) {
  const ring = here(BEACON), H = 47.5;
  block(f, ring, foot, [8, H], 11, 4, BRASS, [[2.05, [1.2, 2.2]]], { deck: DECK, rim: GILT, door: { 4: 2 }, c: here([[-1141, 350]])[0] });
  for (const [k, plan] of ATTIC.entries()) {
    const attic = here(plan), y = H + 4.2 - k * 0.3;
    box(f, attic, H - 0.5, y, GILT, FELT);
    for (const u of k ? [0.3, 0.7] : [0.2, 0.5, 0.8]) for (const v of [0.3, 0.7]) box(f, within(attic, [u - 0.11, u + 0.11], [v - 0.14, v + 0.14]), y, y + 0.35, DARK, SOLAR);
  }
  const red = HOTEL_TOP + p.ground(...here([HOTEL_DOOR])[0]); // the red house's heights start at its own door
  bridge(f, here([[-1112.8, 350.1], [-1108.4, 352.5], [-1097, 358.8], [-1092.2, 361.4]]), [H + 0.14, H + 0.14, red + 0.14, red + 0.14]);
}

/** The golden footbridge from the brass house's terrace down to the red one's roof: a beam, steps, and a balustrade of mesh between tall posts, along the points `way` at the heights `ys`. */
function bridge(f, way, ys, half = 1.1) {
  for (const i of range(way.length - 1)) {
    const [a, b] = [way[i], way[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len], N = [n[0], 0, n[1]];
    const P = (k, d, h) => [a[0] + (b[0] - a[0]) * k + n[0] * d, ys[i] + (ys[i + 1] - ys[i]) * k + h, a[1] + (b[1] - a[1]) * k + n[1] * d];
    const treads = Math.max(1, Math.round(Math.abs(ys[i + 1] - ys[i]) / 0.18)), rise = (ys[i + 1] - ys[i]) / treads, up = [(b[0] - a[0]) / len, 0, (b[1] - a[1]) / len].map((v) => -v * Math.sign(rise));
    for (const k of range(treads)) { // each lies as high as its upper end, with a riser at the lower one
      const lift = (d) => P(k / treads, d, rise < 0 ? 0 : rise), far = (d) => P((k + 1) / treads, d, rise < 0 ? -rise : 0), low = (q) => [q[0], q[1] - Math.abs(rise), q[2]], foot = rise < 0 ? far : lift;
      f.quad(DECK, lift(-half), far(-half), far(half), lift(half), UP); if (treads > 1) f.quad(STEEL, low(foot(-half)), low(foot(half)), foot(half), foot(-half), up);
    }
    f.quad(STEEL, P(0, -half, -0.5), P(1, -half, -0.5), P(1, half, -0.5), P(0, half, -0.5), DOWN);
    for (const s of [-1, 1]) for (const k of [1, -1]) f.quad(k > 0 ? GOLD : MESH, P(0, s * (half + k * 0.03), -0.5), P(1, s * (half + k * 0.03), -0.5), P(1, s * (half + k * 0.03), 1.05), P(0, s * (half + k * 0.03), 1.05), N.map((v) => v * s * k));
    for (const [k, s] of [[0, -1], [1, 1]]) if (k ? i === way.length - 2 : !i) f.quad(STEEL, P(k, -half, -0.7), P(k, half, -0.7), P(k, half, 0), P(k, -half, 0), [((b[0] - a[0]) / len) * s, 0, ((b[1] - a[1]) / len) * s]); // the two ends, down to the roofs
    const posts = Math.max(1, Math.round(len / 1.6));
    for (const k of range(posts + 1).slice(i ? 1 : 0)) for (const s of [-1, 1]) { const [x, y, z] = P(k / posts, s * (half + 0.08), 0); f.block(x, z, ...n, 0.12, y - 0.55, y + 1.75, 0.16, GOLD); }
  }
}

function hotel(p, f, foot, here) {
  const ring = here(HOTEL), H = HOTEL_TOP;
  block(f, ring, foot, [4.6, H], 9, 4.6, RED, [[4.5, [1.6, 2]], [2.7, [1.5, 2.1]]], { rim: HOTRED, door: { 0: 5 } });
  const attic = within(ring, [0.22, 0.95], [0.05, 0.76]);
  for (const e of edges(attic)) { wall(f, e, H - 0.5, H + 3.3, HOTRED); for (const i of range(Math.floor(e.len / 2.7))) field(f, along(e), pick(RED.glass, i, e.len), 0.5 + i * 2.7, 2.7 + i * 2.7, H + 0.3, H + 2.2, 0.04); }
  top(f, attic, H + 3.3, FELT, HOTRED);
  box(f, within(attic, [0.35, 0.62], [0.52, 0.8]), H + 2.8, H + 3.6, DARK, SOLAR); box(f, within(attic, [0.45, 0.62], [0.2, 0.42]), H + 2.8, H + 5.2, SHEET, FELT);
}
