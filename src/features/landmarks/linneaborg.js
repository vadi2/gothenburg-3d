// Linneaborg, Linnégatan 5 to 7, 1893: two houses behind one front of yellow brick. Round bays with iron balconies on both corners, the northern one under a white cap, the southern one under a
// grey onion; between them a raised middle part with two round bays, a large and a small pyramid roof; one more over the stairs in the yard.
// Read off a street photo of the south corner (city's planning paper of 2012): the rows of windows, the corner bay, colours. Read off a photo from the air (linne-air in docs/reference/photos.md): caps, pyramids,
// round bays, the row of small round hoods over the eaves of the north house, colours of the roofs, chimneys. The museum's programme says that the front is one and in yellow brick, with towers on the corners and the middle.
// Guesses: the north house's windows, which repeat those of the south house, the middle part below its roofs, the ground floor, the yards.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, corner, onto } from './corner-turrets.js';
import { edges } from './facade.js';
import { front, spread, yard } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { inner } from './linne-east.js';
import { off } from './linne-row.js';
import { corbels } from './masonry.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const RED = sheet('#8f5a53'), LEAD = sheet('#6f7376'), PALE = sheet('#a9adae'), WHITE = sheet('#d9dad4'), IRON = flat('#2b2e30'), CHIMNEY = brick('#93695d'), OAK = paint('#62452f', 'wood'), BROWN = paint('#4a3a33', 'wood');
const WALL = brick('#aaa292'), TRIM = brick('#9a7f6e'), LIGHT = plaster('#c9bea6'), SASH = flat('#33302f'), FOOT = paint('#8e8880', 'step'), BASE = plaster('#a59e92'), WINE = flat('#5a2430');

const O = [-926, 1005], from = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
// Both plans begin with the street front that ends at the turret, then come the corner (three short walls on the northern tip) and the front that begins there.
const SOUTH = from([[-939.9, 1007.9], [-926.2, 1005.3], [-924.7, 1003.8], [-917, 978.3], [-929, 974.8], [-932.4, 984.5], [-934.8, 995], [-942.3, 996.1]]);
const NORTH = from([[-917, 978.3], [-907.2, 945.5], [-906.9, 943], [-908.3, 941.4], [-910.9, 941.4], [-937, 946.1], [-935, 956.6], [-924, 954.5], [-923.3, 958.3], [-926.8, 964.2], [-929, 974.8]]);
const EAVE = 20.4, TOP = 23.3, RIDGE = 24.6, SILL = [5.6, 9.46, 13.32, 17.12], SHOPS = 3.6, ATTIC = 23, BAYS = [2.7, 13.1], MIDDLE = 15.8; // m over the footway; the middle part is the first 15.8 m of the north house. The eaves are from the city's base map (23.0 to 23.7 m over the sea), the rows of windows spread to fit
const LINNE = edges(NORTH)[0], LAND = edges(NORTH)[4], COLUMNS = spread(MIDDLE, LINNE.len - 2.3, 6), SIDE = spread(2.4, LAND.len - 0.4, 9);

// The narrow wing of the south house in the yard: lower than the street fronts (its eaves are 19.5 to 20 m over the sea in the base map), its roof runs in against their wall.
const WING = from([[-942.3, 996.1], [-936.9, 995.3], [-940.6, 977.2], [-945.9, 977.8]]), WING_ROOF = from([[-942.3, 996.1], [-936.1, 999], [-940.6, 977.2], [-945.9, 977.8]]), WING_EAVE = 16.8, WING_SILL = [4.95, 7.95, 10.95, 13.95];

export default [
  { name: 'Linnégatan 5 to 7, Linneaborg', at: [-925, 990], also: [[-922, 960]], origin: O, heading: 0, door: [0.8, 0.8], build,
    shops: [counter(LINNE, [COLUMNS[0], COLUMNS[2]], COLUMNS[1], SHOPS, EAVE), counter(LINNE, [COLUMNS[3], COLUMNS[5]], COLUMNS[4], SHOPS, EAVE), counter(LAND, [SIDE[1], SIDE[3]], SIDE[2], SHOPS, EAVE)] },
];

const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.015, depth: 0.22, lit: 0.4 };
const COURSES = [[4.35, 4.5, 0.12, LIGHT], [4.5, 4.74, 0.24, LIGHT], [8.6, 8.76, 0.07, TRIM], [12.5, 12.64, 0.05, TRIM], [16.25, 16.38, 0.08, LIGHT], [16.38, 16.57, 0.16, LIGHT], [19.55, 19.66, 0.08, LIGHT]];
const teeth = (f, e) => corbels(f, e, 19.7, LIGHT, { pitch: 0.34, w: 0.16, h: 0.3, d: 0.2 });

/** The four windows above each other that the whole front repeats; `tall` ones are balcony doors. */
function column(F, t, w, tall = false) {
  SILL.forEach((y, k) => {
    const h = k === 3 ? 2 : 2.3, arch = k === 0 ? 0.42 : k < 3 ? 0.16 : false, y0 = tall && k < 3 ? y - 0.5 : y;
    F.window(t, y0, w, h + y - y0, { ...o, arch, bars: [1, tall && k < 3 ? 2 : 1] }); if (!tall || k > 2) F.block(t, w + 0.28, y - 0.14, y, 0.1, LIGHT);
    if (k < 3) F.hood(t, y + h + 0.1, w + 0.42, TRIM, 'arc', k ? 0.22 : 0.3);
  });
}
/** Ground floor of one column: `what` is a shop window, a shop door or the arched door of the stairs. */
function ground(p, F, t, what) {
  const g = p.ground(...at(F.e, t)), y = what === 'window' ? Math.max(0.65, g + 0.45) : g + 0.08;
  if (what === 'window') F.window(t, y, 2, SHOPS - y, { ...o, bars: [1, 0], lit: 0.85, fw: 0.09 });
  else if (what === 'shop') F.window(t, y, 1.2, SHOPS - y, { ...o, glass: BROWN, bar: BROWN, bars: [1, 1], door: true });
  else F.window(t, y, 1.4, 3.6, { ...o, arch: true, frame: LIGHT, fw: 0.18, out: 0.08, glass: OAK, bar: OAK, bars: [1, 2], door: true });
}
/** Half-round hood of sheet over a wall point, `r` wide to each side, running `back` metres into the roof; `face` closes it in front. */
function hood(f, x, z, n, y, r, back, face, d = 0.1) {
  const P = onto(x, z, n), K = 6, A = Array.from({ length: K + 1 }, (_, i) => [Math.cos((i * Math.PI) / K) * r, y + Math.sin((i * Math.PI) / K) * r]), N = [n[0], 0, n[1]];
  for (let i = 0; i < K; i++) {
    const [a, b] = [A[i], A[i + 1]], u = a[0] + b[0], v = a[1] + b[1] - 2 * y;
    f.tri(face, P(...a, d), P(...b, d), P(0, y, d), N); f.quad(RED, P(...a, d + 0.12), P(...b, d + 0.12), P(...b, -back), P(...a, -back), [n[1] * u, v, -n[0] * u]);
  }
}

/** Steep slopes to TOP and flatter ones to the RIDGE. Over the walls numbered `gables`, to a neighbour, it ends in a gable, or runs on where `open` is one of them.
 * The corners numbered `tucked` stay inside the walls, where the turret hides them. */
function mansard(p, f, ring, gables, open, hex, tucked = []) {
  const E = edges(ring), at = (d) => inner(E, E.map((_, i) => (gables.includes(i) ? 0 : d))), hidden = at(0.2), lip = at(-0.4).map((v, i) => (tucked.includes(i) ? hidden[i] : v)), mid = at(1.7), up = at(3.4), V = ([x, z], y) => [x, y, z];
  for (const [r, q, y0, y1] of [[lip, mid, EAVE - 0.02, TOP], [mid, up, TOP, RIDGE]]) E.forEach(({ n }, i) => {
    if (i === open) return; const j = (i + 1) % ring.length, gable = gables.includes(i);
    f.quad(gable ? WALL : hex(i), V(r[i], y0), V(r[j], y0), V(q[j], y1), V(q[i], y1), [n[0], gable ? 0 : 1, n[1]]);
  });
  p.prism(up, RIDGE - 0.05, RIDGE, hex(0), hex(0));
}
/** Walls and courses of one house or wing. */
function shell(f, drop, ring, eave = EAVE, courses = COURSES) {
  f.walls(ring, -drop, 0.55, FOOT); f.walls(ring, 0.55, 4.5, BASE); f.walls(ring, 4.5, eave, WALL); for (const [y0, y1, d, h] of courses) f.band(ring, y0, y1, d, h);
  f.band(ring, eave - 0.32, eave - 0.16, 0.3, LIGHT); f.band(ring, eave - 0.16, eave, 0.42, RED);
}

/** The round bay on a street corner with three iron balconies and an attic of its own; ends in an eight-sided red bell roof, whose top is returned. */
function turret(p, f, c, r = 3.15) {
  const A = around(p, c, 16), H = ATTIC, nn = [c.n[0], 0, c.n[1]];
  A.stack([[2.1, 3.6], [r + 0.05, 4.35]], LIGHT); f.walls(A.ring(r), 4.35, H, WALL); for (const [y0, y1, d, h] of [[4.35, 4.74, 0.22, LIGHT], [8.6, 8.76, 0.07, TRIM], [12.5, 12.64, 0.05, TRIM], [16.25, 16.57, 0.16, LIGHT], [19.55, 19.7, 0.08, LIGHT], [EAVE - 0.32, EAVE + 0.03, 0.34, LIGHT], [H - 0.35, H - 0.18, 0.14, LIGHT], [H - 0.18, H, 0.3, LIGHT]]) f.band(A.ring(r), y0, y1, d, h);
  A.faces(r, 0.2, (e, q, m) => {
    const F = front(f, e); if (q > 0.98 || (q > 0.6 && q < 0.8)) column(F, e.len / 2, q > 0.98 ? 1.02 : 0.92, true); teeth(f, e);
    f.block(...m, ...e.n, e.len, EAVE, H - 0.3, 0.05, LIGHT); if (q < 0.9 && q > 0.3) f.block(...m, ...e.n, 0.72, EAVE + 0.6, EAVE + 1.7, 0.1, BASE);
  });
  for (const y of SILL.slice(0, 3)) gallery(p, f, c, r, y - 0.55, 1.05, LIGHT);
  // Attic window under a round gable, bell roof.
  const [gx, gz] = [c.x + c.n[0] * r * 0.985, c.z + c.n[1] * r * 0.985], P = onto(gx, gz, c.n), K = 10, arc = (s, v) => Array.from({ length: K + 1 }, (_, i) => [Math.cos((i * Math.PI) / K) * s, ATTIC - 0.15 + Math.sin((i * Math.PI) / K) * v]);
  f.block(gx, gz, ...c.n, 2.3, EAVE, ATTIC - 0.15, 0.24, LIGHT); for (const s of [-0.45, 0.45]) { const [x, , z] = P(s, 0); f.window(x, z, ...c.n, EAVE + 0.45, 0.68, 1.6, { ...o, frame: LIGHT, bars: [0, 1], fw: 0.08, proud: 0.24, depth: 0.12 }); }
  { const a = arc(1.35, 1.25), b = arc(1.0, 0.92); for (let i = 0; i < K; i++) { f.quad(LIGHT, P(...a[i], 0.34), P(...a[i + 1], 0.34), P(...b[i + 1], 0.34), P(...b[i], 0.34), nn); f.tri(RED, P(...b[i], 0.25), P(...b[i + 1], 0.25), P(0, ATTIC - 0.15, 0.25), nn); const u = a[i][0] + a[i + 1][0]; f.quad(RED, P(...a[i], 0.34), P(...a[i + 1], 0.34), P(...a[i + 1], -1.6), P(...a[i], -1.6), [c.n[1] * u, 1.4, -c.n[0] * u]); } }
  A.stack([[r + 0.32, H - 0.05], [r + 0.32, H + 0.05]], RED); around(p, c, 8).stack([[r + 0.45, H], [r + 0.22, H + 0.25], [r, H + 1.1], [2.7, H + 2], [1.9, H + 2.65], [1.25, H + 2.95], [1.1, H + 3.2]], RED);
  return H + 3.15;
}

function build(p, f, drop) {
  south(p, f, drop); north(p, f, drop);
}

function south(p, f, drop) {
  const all = edges(SOUTH), [S, C, E] = all; shell(f, drop, SOUTH); mansard(p, f, SOUTH, [3, 7], 3, () => RED);
  shell(f, drop, WING, WING_EAVE, COURSES.slice(0, 2)); yard(f, edges(WING), [1], [1.2, ...WING_SILL], o);
  { const e = edges(WING_ROOF), up = inner(e, [0, 2.6, 2.2, 2.6]), y = WING_EAVE + 2.7; f.slope(inner(e, [0, -0.4, -0.4, -0.4]), up, WING_EAVE - 0.02, y, RED); p.prism(up, y - 0.04, y, RED, RED); }
  for (const [e, ts] of [[S, spread(0.5, S.len - 2.55, 4)], [E, spread(2.65, E.len - 0.4, 9)]]) {
    const F = front(f, e); ts.forEach((t, i) => { column(F, t, 1.05); ground(p, F, t, e === E && i === 4 ? 'door' : 'window'); });
    if (e === S) awning(f, at(e, (ts[0] + ts[1]) / 2), e.n, 5.4, 3.05, 3.8, 1.3, WINE);
    F.lines(SILL.map((y) => y + 1.25), 0.07, TRIM); teeth(f, e); for (const t of e === S ? [0.25, S.len - 2.65] : [2.65, E.len - 0.25]) F.drain(t, -drop, EAVE - 0.7, SASH, 0.24);
  }
  yard(f, all, [4, 5], [1.2, ...SILL], o); ground(p, front(f, C), C.len / 2, 'shop');
  for (const [x, z] of [[-922.5, 984.5], [-926, 987], [-924.5, 995], [-932, 1002], [-938, 1000.5]]) f.chimney(x - O[0], z - O[1], TOP - 0.3, RIDGE + 1.6, 1.2, 0.8, CHIMNEY);
  const c = corner(S, E, 3), y = turret(p, f, c); // the onion and its long finial
  p.lathe([[1.0, 0], [1.28, 0.3], [1.42, 0.75], [1.34, 1.2], [1.05, 1.65], [0.6, 2.05], [0.3, 2.3], [0.2, 2.6], [0.34, 2.72], [0.3, 2.9], [0.1, 3.05], [0.08, 3.9], [0.2, 4.0], [0.06, 4.15], [0.02, 5.6]], 16, LEAD, c.x, y, c.z);
}

function north(p, f, drop) {
  const all = edges(NORTH), [E, , C, , N] = all, F = front(f, E), G = front(f, N); shell(f, drop, NORTH); mansard(p, f, NORTH, [5, 10], 10, (i) => (i === 4 || i === 6 ? PALE : RED), [2, 3]);
  const low = ['window', 'shop', 'window']; COLUMNS.forEach((t, i) => { column(F, t, 1.05); ground(p, F, t, low[i % 3]); }); SIDE.forEach((t, i) => { column(G, t, 1.05); ground(p, G, t, i === 6 ? 'door' : i === 2 ? 'shop' : 'window'); });
  for (const [e, ts] of [[E, COLUMNS], [N, SIDE]]) for (const t of ts) hood(f, ...at(e, t), e.n, EAVE, 0.72, 1.7, LIGHT, 0.32);
  middle(p, f, F);
  for (const H of [F, G]) { H.lines(SILL.map((y) => y + 1.25), 0.07, TRIM); teeth(f, H.e); }
  for (const [H, ts] of [[F, [MIDDLE, E.len - 2.25]], [G, [2.25, N.len - 0.25]]]) for (const t of ts) H.drain(t, -drop, EAVE - 0.7, SASH, 0.24);
  yard(f, all, [6, 8, 9], [1.2, ...SILL], o); ground(p, front(f, C), C.len / 2, 'shop');
  for (const [x, z, w = 1.2] of [[-912.5, 949.5, 1.5], [-919, 948.8], [-925.5, 949], [-932, 951.5], [-917.2, 956], [-918.5, 960.5], [-923.3, 968.5, 1.5], [-924.5, 972.5, 1.5]]) f.chimney(x - O[0], z - O[1], TOP - 0.3, RIDGE + 1.6, w, 0.8, CHIMNEY);
  pyramid(p, f, [-922.4 - O[0], 961 - O[1]], E.n, 5.2, EAVE - 1, 22.6, 25.6, PALE, [0, 1, 2, 3], 0.8); // over the stairs in the yard: its eaves too are from the base map, so its windows are low
  // An eight-sided white cap instead of the onion.
  const c = { n: C.n, x: -909.65 - O[0], z: 943.97 - O[1] }, y = turret(p, f, c), A = around(p, c, 8);
  A.stack([[1.5, y - 0.6], [1.5, y + 0.9]], WHITE); A.faces(1.5, -2, (e, q, m) => f.block(...m, ...e.n, 0.62, y + 0.05, y + 0.75, 0.02, LEAD));
  A.stack([[1.95, y + 0.9], [1.95, y + 1.02], [1.62, y + 1.2], [1.5, y + 1.75], [1.2, y + 2.35], [0.7, y + 2.8], [0.3, y + 3.0], [0.24, y + 3.45], [0.4, y + 3.55], [0.3, y + 3.75], [0.08, y + 3.95], [0.05, y + 5.2]], WHITE);
}

/** Square tower top with a pyramid roof, `w` wide, looking along `n`; windows, `tall` metres high, in the sides `list`. */
function pyramid(p, f, [x, z], n, w, y0, y1, tip, hex, list, tall = 1.5) {
  const s = [n[1], -n[0]], h = w / 2, ring = [[h, -h], [h, h], [-h, h], [-h, -h]].map(([a, b]) => [x + n[0] * a + s[0] * b, z + n[1] * a + s[1] * b]);
  f.walls(ring, y0, y1, WALL); f.band(ring, y1 - 0.3, y1, 0.18, LIGHT); const lip = p.grow(ring, 0.4); f.slope(lip, p.grow(ring, 0.05 - h), y1 - 0.05, tip, hex);
  edges(lip).forEach((e, i) => { const q = edges(ring)[i]; f.quad(LIGHT, [e.a[0], y1 - 0.05, e.a[1]], [e.b[0], y1 - 0.05, e.b[1]], [q.b[0], y1 - 0.05, q.b[1]], [q.a[0], y1 - 0.05, q.a[1]], [0, -1, 0]); });
  p.limb([x, tip - 0.2, z], [x, tip + 1.1, z], 0.05, 0.02, IRON, 5);
  edges(ring).forEach((e, i) => { if (list.includes(i)) for (const t of spread(0.4, w - 0.4, w > 5.5 ? 3 : 2)) f.window(...at(e, t), ...e.n, y1 - 0.55 - tall, 0.85, tall, { ...o, arch: true }); });
}

/** The raised middle of the front: two round bays under half-round hoods, three columns between them, and above those a tower with a pyramid roof. */
function middle(p, f, F) {
  const e = F.e, V = (t, d) => off(at(e, t), e.n, d);
  for (const b of BAYS) {
    const arc = [[-1.9, 0], [-1.5, 0.62], [-0.62, 1.05], [0.62, 1.05], [1.5, 0.62], [1.9, 0]].map(([t, d]) => V(b + t, d)), ring = [...arc, V(b + 1.9, -0.3), V(b - 1.9, -0.3)], es = edges(ring), H = EAVE + 0.5, mid = V(b, -0.1), small = (k) => ring.map(([x, z]) => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k]);
    F.keep(b - 1.9, b + 1.9, 4.3, EAVE); f.slope(small(0.55), ring, 3.7, 4.5, LIGHT); f.walls(ring, 4.5, H, WALL); for (const [y0, y1, d, h] of COURSES.slice(2)) f.band(ring, y0, y1, d, h); f.band(ring, 4.5, 4.74, 0.12, LIGHT); f.band(ring, H - 0.45, H - 0.2, 0.14, LIGHT); f.band(ring, H - 0.2, H, 0.28, LIGHT);
    for (const [i, w] of [[1, 0.6], [2, 0.95], [3, 0.6]]) { const G = front(f, es[i]), t = es[i].len / 2; SILL.forEach((y, k) => { G.window(t, y, w, k === 3 ? 2 : 2.3, { ...o, bars: [i === 2 ? 1 : 0, 1], arch: k === 0 ? 0.3 : false }); G.block(t, w + 0.2, y - 0.14, y, 0.08, LIGHT); }); }
    const R = p.grow(ring, 0.3); let last = R, y = H - 0.02; // half dome of sheet against the wall behind
    for (let i = 1; i <= 5; i++) { const a = (i / 5) * Math.PI * 0.5, k = Math.max(0.02, Math.cos(a)), next = R.map(([x, z]) => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k]), y1 = H + Math.sin(a) * 1.9; f.slope(last, next, y, y1, RED); last = next; y = y1; }
    ground(p, F, b, 'window');
  }
  const m = (BAYS[0] + BAYS[1]) / 2;
  for (const t of [m - 1.95, m, m + 1.95]) { column(F, t, 1.05); ground(p, F, t, t === m ? 'door' : 'window'); }
  pyramid(p, f, V(m, -3.05), e.n, 6.3, EAVE - 0.2, 24.9, 29.3, RED, [0, 1, 2, 3]); F.block(m, 4.6, EAVE + 0.55, EAVE + 1.35, 0.08, LIGHT); // the plate that carries the house's name, left blank
  pyramid(p, f, V(BAYS[0], -2.9), e.n, 4.2, EAVE - 0.2, 23.7, 26.7, RED, [0, 1, 3]);
}

/** Balcony bent round a bay of radius r: a slab with an iron railing, over the front third of the circle. */
export function gallery(p, f, { x, z, n }, r, y, deep, hex) {
  const a0 = Math.atan2(n[1], n[0]), HALF = 1.12, K = 14, V = (i, q) => { const a = a0 - HALF + (2 * HALF * i) / K; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }, ro = r + deep, ids = Array.from({ length: K + 1 }, (_, i) => i);
  p.prism([...ids.map((i) => V(i, ro)), ...ids.map((i) => V(K - i, r - 0.2))], y - 0.18, y, hex, hex);
  for (const i of [1, 5, 9, 13]) { const a = V(i, r - 0.05), b = V(i, ro - 0.2); p.limb([a[0], y - 0.85, a[1]], [b[0], y - 0.2, b[1]], 0.06, 0.05, IRON, 5); }
  const rail = (A, B, w) => p.limb(A, B, w, w, IRON, 4), Q = (i, q, v) => { const [a, b] = V(i, q); return [a, y + v, b]; };
  for (const v of [0.1, 0.52, 1]) { for (let i = 0; i < K; i++) rail(Q(i, ro - 0.06, v), Q(i + 1, ro - 0.06, v), 0.02); for (const i of [0, K]) rail(Q(i, r, v), Q(i, ro - 0.06, v), 0.02); }
  for (let i = 0; i <= K * 4; i++) rail(Q(i / 4, ro - 0.06, 0), Q(i / 4, ro - 0.06, 1), i % 8 ? 0.009 : 0.024); for (const i of [0, K]) for (let q = r + 0.2; q < ro - 0.1; q += 0.2) rail(Q(i, q, 0), Q(i, q, 1), 0.009);
}
