// The house of 1985 on Linnéplatsen, block Slottsskogsledet: nine floors, seven in yellow brick over two in pale stone, a front that bends inwards round the square, black glazed bays through all floors and a steep red
// storey of sheet; along Övre Husargatan a longer part, one floor lower, with brick bays under red gables.
// Read off the photos in the city's report on the new tramway (linne-tram-report in docs/reference/photos.md): floors, the order of windows and bays, colours, the step between the two parts. Read off the city's
// aerial photo: where the bays stand along Övre Husargatan, chimneys, the glazed stacks in the yard. Heights are the map's and the number of floors. Guesses: exact distances between windows,
// the lower floors along Övre Husargatan, the yard, the pavement cafés' fronts. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning } from './corner-turrets.js';
import { UNLIT } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter, under, way } from './haga-dragonen.js';
import { slab, upright } from './haga-kanonen.js';
import { back, inner, low } from './linne-east.js';
import { bay, edge, ledge, off } from './linne-row.js';
import { nook } from './linneplatsen.js';
import { at } from './school-jarntorget.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), V = ([x, z], y) => [x, y, z];
const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length])), O = [-850, 1830], place = (x, z) => [x - O[0], z - O[1]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// The bent front of the map, cut again so that every column of windows has a flat piece of wall.
const BEND = [[-860.5, 1814.6], [-854.8, 1823.3], [-851.7, 1830.6], [-849.9, 1838.4], [-850.2, 1847.2]].map((q) => place(...q)), PIECES = [0, 9.6, 13.2, 16.7, 20.2, 23.7, 27.2, 99];
const along = (t) => { for (let i = 0; i + 1 < BEND.length; i++) { const e = edge(BEND[i], BEND[i + 1]); if (t <= e.len || i + 2 === BEND.length) return at(e, Math.min(t, e.len)); t -= e.len; } };
const TIP = place(-832.7, 1847.4), LONG = edge(TIP, place(-773.5, 1764.3)), STEP = 26, DEEP = 11.6, CUT = at(LONG, STEP), CUT1 = off(CUT, LONG.n, -DEEP);
// Both plans run with the house on their left, from the north end of their western wall.
const TALL = [place(-857.5, 1804.8), ...PIECES.map(along), TIP, CUT, CUT1, ...[[-834.3, 1829.6], [-838.6, 1826], [-843, 1818.5], [-846.3, 1807.7]].map((q) => place(...q))];
const LOW = [CUT1, CUT, LONG.b, off(LONG.b, LONG.n, -DEEP)], T = round(TALL), L = round(LOW);
const BLACK_BAY = 12.9, CORNERS = [[nook(T[0], T[1], 1.7), 2.6], [nook(T[7], T[8], 2.3), 3], [nook(T[8], LONG, 3.3), 3.9], [{ ...middle(off(at(LONG, BLACK_BAY), LONG.n, -0.9)), n: LONG.n }, 2.55]]; // the black bays: middle and radius; they stand outside the outline down to the pavement
const BRICK_BAYS = [35.1, 52.6, 72.2, 90.7]; // distances along Övre Husargatan from the corner

const NAME = { y: 3.275, out: 0.14 }; // the shops' names, on the cream band over the ground floor

function middle([x, z]) { return { x, z }; }

export default [
  { name: 'Linnéplatsen, the curved house of 1985', at: [-843, 1840], also: [[-798, 1791]], origin: O, heading: 0, door: place(-852, 1840), build, solids: CORNERS.map(([c, r]) => around(null, c, 8).ring(r)),
    shops: [counter(T[1], [3.6, 7.9], 5.75, 2.9, 24.4, true, NAME), ...[3, 5].map((i) => counter(T[i], [2.3], 0.65, 2.9, 24.4, false, NAME)), counter(T[8], [5.6, 9.6], 7.6, 2.9, 24.4, true, NAME)] },
];

const YELLOW = brick('#c2a270'), STONE = paint('#b9b09d', 'ochre'), CREAM = flat('#d3cbb8'), RED = sheet('#7e3b39'), RIM = flat('#6a302e'), SHUTTER = flat('#8f9592'), FLOOR_IN = paint('#7f7e7a', 'roofing'), LAMP = paint('#e2dfd1', 'paneLit'), BLACK = flat('#2b2726'), FRAME = flat('#2f3a34'), GREEN = flat('#4d6049'), BROWN = flat('#5a4a38'), PIPE = flat('#5a2b27'), RUST = flat('#a8492f'), GREY = sheet('#8f999e');
const BASE = 6.4, FLOOR = 2.57, EAVE = BASE + 7 * FLOOR, SHORT = BASE + 6 * FLOOR;
const o = { frame: FRAME, bar: FRAME, bars: [0, 1], thick: 0.025, fw: 0.05, out: 0.02, depth: 0.12, lit: 0.42 }, sill = (k) => BASE + k * FLOOR + 0.75;

/** Steep storey of sheet and a low slope above it. `party` = walls against a neighbour, which go straight up; `ridge`, `to` as in mansard(), each ridge point [x, z, height above the eaves]. */
function roofs(f, E, ridge, to, y, party) {
  const own = (d) => E.map((_, i) => (party.includes(i) ? 0 : d)), lip = inner(E, own(-0.3)), top = inner(E, own(1.1)), Y = (k) => V(ridge[k], y + ridge[k][2]);
  E.forEach((e, i) => {
    const j = (i + 1) % E.length;
    if (party.includes(i)) return upright(f, YELLOW, e.n, V(lip[i], y), V(lip[j], y), V(top[j], y + 2.9), Y(to[j]), Y(to[i]), V(top[i], y + 2.9));
    f.quad(RED, V(lip[i], y + 0.25), V(lip[j], y + 0.25), V(top[j], y + 2.9), V(top[i], y + 2.9), [e.n[0], 0.5, e.n[1]]);
    f.quad(RIM, V(lip[i], y - 0.05), V(lip[j], y - 0.05), V(lip[j], y + 0.25), V(lip[i], y + 0.25), [e.n[0], 0, e.n[1]]); under(f, RIM, y - 0.05, lip[i], e.a, e.b, lip[j]);
    slab(f, RED, V(top[i], y + 2.9), V(top[j], y + 2.9), Y(to[j])); if (to[i] !== to[j]) slab(f, RED, V(top[i], y + 2.9), Y(to[j]), Y(to[i]));
  });
}

function build(p, f, drop) {
  for (const [E, y, party] of [[T, EAVE, [10, 15]], [L, SHORT, [0, 2]]]) E.forEach((e, i) => { const q = (hex, a, b) => f.quad(hex, V(e.a, a), V(e.b, a), V(e.b, b), V(e.a, b), [e.n[0], 0, e.n[1]]); if (party.includes(i)) return q(YELLOW, -drop, y); q(STONE, -drop, BASE); q(YELLOW, BASE, y); });
  roofs(f, T, [[...mid(T[15].a, T[15].b), 4.6], [...place(-851.6, 1816.5), 4.6], [...place(-846.6, 1829), 4.6], [...place(-842, 1838.4), 6], [...mid(CUT, CUT1), 5]], [0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 3, 2, 1, 0], EAVE, [10, 15]);
  roofs(f, L, [[...mid(CUT, CUT1), 4.6], [...mid(L[2].a, L[2].b), 4.6]], [0, 0, 1, 1], SHORT, [0, 2]);
  const F = new Map([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i, Object.assign(front(f, T[i]), { trim: CREAM })])), H = Object.assign(front(f, LONG), { trim: CREAM });

  // Upper windows. Two floors out of three are tied together by a green panel over a white sill.
  const pane = (G, t, w, floors) => { for (let k = 0; k < floors; k++) { G.window(t, sill(k), w, 1.42, { ...o, bars: [w > 1.2 ? 1 : 0, 1] }); if (k % 3 === 2) { G.block(t, w + 0.1, sill(k) - 0.6, sill(k) - 0.05, 0.04, GREEN); G.block(t, w + 0.2, sill(k) - 0.68, sill(k) - 0.6, 0.07, CREAM); } } };
  const trio = (G, t, floors) => { for (const u of [-1.25, 1.25]) pane(G, t + u, 0.78, floors); for (let k = 0; k < floors; k++) { const y = BASE + k * FLOOR + 0.12; G.window(t, y, 1.15, 2.08, { ...o, bars: [1, 1] }); for (const v of [0.25, 0.55, 0.9]) G.block(t, 1.2, y + v, y + v + 0.04, 0.12, FRAME); } };
  const loggia = (G, t) => { for (let k = 0; k < 7; k++) { G.window(t, BASE + k * FLOOR + 0.2, 1.75, 2.1, { ...o, bars: [1, 1], fw: 0.07, depth: 0.22 }); G.block(t, 1.8, BASE + k * FLOOR + 0.95, BASE + k * FLOOR + 1.0, 0.08, FRAME); } };
  /** Windows in the red storey: `n` upright ones in a box, or two lying in the slope. */
  const attic = (e, t, y, n = 3) => { const [x, z] = off(at(e, t), e.n, 0.02), w = n * 1.15; f.block(x, z, ...e.n, w + 0.3, y + 0.35, y + 2.75, 0.02, RED); f.dormer(x, z, ...e.n, y + 0.3, w + 0.3, 2.4, 1.2, RED, RED, { ...o, rise: 0.06, frame: RED, bars: [n - 1, 0], thick: 0.14, fw: 0.05, trim: 0.35, sill: 0.45, lit: 0.5 }); };
  const skylight = (e, t, y) => { const w = 0.62, P = (u, h) => { const d = 0.3 - (1.4 * (h - 0.25)) / 2.65 + 0.04, q = off(at(e, t + u), e.n, d); return [q[0], y + h, q[1]]; }; for (const u of [-0.68, 0.68]) f.quad(UNLIT, P(u - w, 0.75), P(u + w, 0.75), P(u + w, 2.3), P(u - w, 2.3), [e.n[0], 0.5, e.n[1]]); };

  // The two stone floors: windows over brown panels upstairs, cafés below, a broad ledge above and a narrow one between.
  const stone = (G, ts, { w = 2, door = false, shop } = {}) => { if (shop) way(p, G, shop, 1, 2.7); for (const t of ts) { G.window(t, 4.3, w, 1.35, { ...o, bars: [w > 1.5 ? 2 : 1, 0], frame: BROWN }); G.block(t, w + 0.1, 3.62, 4.25, 0.04, BROWN); if (door) way(p, G, t, 1.3, 2.7); else { const s = low(p, G.e, t, 0.4), c = shop && shop < 1 ? 2.3 : t; G.window(c, s, c === t ? w : 1.7, 2.9 - s, { ...o, bars: [w > 1.5 ? 2 : 1, 0], frame: BROWN, lit: 0.85, depth: 0.3 }); } } };
  const trim = (G, t0 = 0, t1 = G.e.len) => { const c = (t0 + t1) / 2, w = t1 - t0; G.block(c, w, 5.95, BASE, 0.2, CREAM); G.block(c, w, 3.18, 3.42, 0.12, CREAM); G.lines([0.55, 1.1, 1.65, 2.2, 2.75, 3.8, 4.35, 4.9, 5.45], 0.03, BROWN, t0, t1); };

  trio(F.get(0), 5, 7); attic(T[0], 5, EAVE); stone(F.get(0), [3.4, 6.6]);
  trio(F.get(1), 5.8, 7); attic(T[1], 5.8, EAVE); stone(F.get(1), [3.6, 7.9], { shop: 5.75 });
  for (const i of [2, 3, 4, 5, 6]) { const G = F.get(i), t = G.e.len / 2; if (i === 2 || i === 6) loggia(G, t); else pane(G, t, 1.45, 7); skylight(T[i], t, EAVE); stone(G, [t], { door: i === 4, shop: i === 3 || i === 5 ? 0.65 : 0 }); }
  trio(F.get(7), 2.6, 7); attic(T[7], 2.6, EAVE); stone(F.get(7), [2.4]);
  trio(F.get(8), 9.6, 7); attic(T[8], 9.6, EAVE); stone(F.get(8), [5.6, 9.6], { shop: 7.6 });
  for (const t of [6.1, 20.8]) { trio(H, t, 7); attic(LONG, t, EAVE); } for (const t of [9.2, 16.6]) pane(H, t, 1.35, 7); attic(LONG, 17.4, EAVE, 2); for (const t of [6.1, 9.2]) stone(H, [t], { w: 1.8 }); stone(H, [16.6], { w: 1.8, door: true }); stone(H, [20.8], { w: 1.8 });
  for (const i of F.keys()) trim(F.get(i)); trim(H);
  awning(f, at(T[2], T[2].len / 2), T[2].n, 3.2, 2.5, 3.1, 1.6, flat('#6b2a2a')); awning(f, at(T[1], 7.9), T[1].n, 2.6, 2.5, 3.1, 1.6, flat('#6b2a2a'));

  /** Black glazed bay from the first brick floor through the eaves, `up` floors into the roof, on two floors of dark glass between pale ledges. */
  const glazed = (c, r, up, { arch = false, open = -0.35 } = {}) => {
    const A = around(p, c, 8), n = 7 + up, top = BASE + n * FLOOR + 0.35;
    f.walls(A.ring(r - 0.12), -drop, BASE, BLACK); f.walls(A.ring(r), BASE - 0.4, top, BLACK); f.band(A.ring(r), BASE - 0.45, BASE, 0.18, CREAM); f.band(A.ring(r), 3.05, 3.5, 0.1, CREAM);
    A.faces(r - 0.12, open, (e) => { const G = front(f, e), g = p.ground(...at(e, e.len / 2)); G.window(e.len / 2, g + 0.25, e.len - 0.3, 2.8 - g, { ...o, frame: BLACK, bar: BLACK, bars: [1, 0], lit: 0.8, depth: 0.06 }); G.window(e.len / 2, 3.95, e.len - 0.3, 1.75, { ...o, frame: BLACK, bar: BLACK, bars: [2, 1], depth: 0.06 }); });
    A.faces(r, open, (e) => { const G = front(f, e); for (let k = 0; k < n; k++) { G.window(e.len / 2, BASE + k * FLOOR + 0.42, e.len - 0.12, 2.1, { ...o, frame: BLACK, bar: BLACK, bars: [2, 1], thick: 0.03, depth: 0.05, lit: 0.35 }); if (k % 3 === 2 && k < 7) G.block(e.len / 2, e.len, BASE + k * FLOOR + 0.02, BASE + k * FLOOR + 0.1, 0.05, CREAM); } });
    f.band(A.ring(r), EAVE - 0.1, EAVE + 0.3, 0.12, RIM); A.stack([[r + 0.05, top - 0.1], [r + 0.3, top + 0.05], [r + 0.12, top + 1.35]], RED); p.prism(A.ring(r + 0.1), top + 1.2, top + 1.36, RED);
    if (arch) A.faces(r + 0.14, 0.95, (e) => { const G = front(f, e); G.window(e.len / 2, top + 0.25, 1.7, 0.95, { ...o, arch: 0.8, bars: [2, 0], frame: RED, fw: 0.3, depth: 0.05 }); });
  };
  [[1], [1], [2, { arch: true }], [0, { open: 0.2 }]].forEach((rest, i) => glazed(...CORNERS[i], ...rest));

  // Övre Husargatan beyond the step: four brick bays, columns of windows with red frames between them, dark shops under a pale ledge.
  const red = { ...o, frame: RUST, bar: RUST };
  BRICK_BAYS.forEach((t, i) => {
    const B = bay(f, LONG, t - 2.7, t + 2.7, 1.25, 1.25), top = SHORT + (i ? 1.7 : 2.6), G = front(f, B.face), c = B.face.len / 2, N = LONG.n;
    f.walls(B.ring, BASE, top, YELLOW); f.band(B.ring, BASE - 0.35, BASE, 0.15, CREAM); under(f, CREAM, BASE - 0.35, ...B.ring);
    for (let k = 0; k < 6 + (i ? 0 : 1); k++) { for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, sill(k), 1.1, 1.42, { ...red, bars: [1, 0] }); G.window(c, sill(k), 1.2, 1.42, { ...o, bars: [1, 1] }); }
    // Front gable running back into the roof; the first bay has a hip instead.
    const l = off(at(LONG, t - 2.9), N, 0.05), r = off(at(LONG, t + 2.9), N, 0.05), a = off(B.face.a, N, 0.2), b = off(B.face.b, N, 0.2), m = off(at(LONG, t), N, i ? 1.45 : -1.4), back = off(at(LONG, t), N, -DEEP / 2), h = top + 2.3, l1 = off(l, N, -5), r1 = off(r, N, -5);
    for (const [q, w, w1] of [[a, l, l1], [b, r, r1]]) { slab(f, RED, V(q, top), V(w, top), V(m, h)); slab(f, RED, V(w, top), V(w1, top), V(back, h), V(m, h)); const s = w === l ? -1 : 1; upright(f, YELLOW, [-N[1] * s, N[0] * s], V(w, SHORT - 0.3), V(w1, SHORT - 0.3), V(w1, top), V(w, top)); }
    if (i) upright(f, YELLOW, N, V(a, top), V(b, top), V(m, h)); else slab(f, RED, V(a, top), V(b, top), V(m, h)); under(f, RIM, top, l, a, b, r);
  });
  const gaps = [[STEP, BRICK_BAYS[0]], [BRICK_BAYS[0], BRICK_BAYS[1]], [BRICK_BAYS[1], BRICK_BAYS[2]], [BRICK_BAYS[2], BRICK_BAYS[3]], [BRICK_BAYS[3], LONG.len + 2.4]];
  gaps.forEach(([a, b], i) => { for (const [k, t] of spread(a + (i ? 2.9 : 0.3), b - 2.9, i ? Math.round((b - a - 5.8) / 2.7) : 2).entries()) { for (let v = 0; v < 6; v++) H.window(t, sill(v), k % 3 ? 1.1 : 1.6, 1.42, { ...red, bars: [1, 0] }); if (i && k % 2 === 0 && t + 2.65 < b - 2.9) attic(LONG, t + 1.2, SHORT, 2); } });
  // The way in under the first bay, two floors high and lit, with a shutter four metres in, with a parapet of sheet over it; shops from there on.
  H.keep(28.2, 37.4, 0, 5.9); H.window(30.6, p.ground(...at(LONG, 30.6)) + 0.05, 4.4, 5 - p.ground(...at(LONG, 30.6)), { ...o, bars: [0, 0], frame: CREAM, fw: 0.2, depth: 4, glass: SHUTTER, door: false }); for (const s of [-1.3, 1.3]) { const [x, z] = off(at(LONG, 30.6 + s), LONG.n, -2.2); p.box(0.5, 0.06, 0.5, LAMP, x, 4.93, z); }
  f.quad(FLOOR_IN, ...[[-2.2, 0.1], [2.2, 0.1], [2.2, -4], [-2.2, -4]].map(([s, d]) => { const [x, z] = off(at(LONG, 30.6 + s), LONG.n, d); return [x, p.ground(x, z) + 0.05, z]; }), [0, 1, 0]); H.block(30.6, 3.3, BASE, BASE + 1.05, 1.45, GREY);
  for (const t of spread(39, LONG.len - 1, 17)) { H.window(t, 3.9, 1.9, 1.5, { ...o, bars: [1, 0], frame: BROWN }); const s = low(p, LONG, t, 0.4); if (2.9 - s > 0.9) H.window(t, s, 2.3, 2.9 - s, { ...o, bars: [1, 0], frame: BROWN, lit: 0.8, depth: 0.3 }); }

  // Yard: plain rows of windows, and four stacks of glazed balconies under grey sheet.
  back(f, T, [11, 12, 13, 14], [4.2, ...[0, 1, 2, 3, 4, 5, 6].map(sill)], { ...o, bars: [1, 0] });
  const Y = L[3], G3 = front(f, Y), STACKS = [11, 30, 49, 68]; for (const t of STACKS) { const B = bay(f, Y, t - 2.7, t + 2.7, 1.5); f.walls(B.ring, 2.8, SHORT - 0.4, GREY); p.prism(p.grow(B.ring, 0.1), SHORT - 0.4, SHORT - 0.25, GREY); under(f, GREY, 2.8, ...B.ring); for (let k = 0; k < 6; k++) front(f, B.face).window(2.7, sill(k) - 0.1, 5, 1.6, { ...o, bars: [4, 0] }); }
  for (const t of spread(0, Y.len, Math.round(Y.len / 2.9))) if (STACKS.every((u) => Math.abs(u - t) > 3.3)) for (const v of [4.2, ...[0, 1, 2, 3, 4, 5].map(sill)]) G3.window(t, v, 1.05, 1.65, { ...o, bars: [1, 0], depth: 0 });
  for (const [i, t] of [[1, 9.4], [6, 0.3], [6, 3.3], [8, 12]]) F.get(i).drain(t, -drop, EAVE, PIPE, 0.1); for (const t of [18.8, 25.8, 46.3, 60.9, 82.8]) H.drain(t, -drop, t < STEP ? EAVE : SHORT, PIPE, 0.1);
  // Chimneys, and the thin red masts for antennas.
  for (const [x, z] of [[-853, 1812], [-845, 1826], [-843, 1833.5], [-838, 1838]]) f.chimney(...place(x, z), EAVE + 3.6, EAVE + 6.4, 1, 1, RED);
  for (const t of [40, 58, 77, 94]) f.chimney(...off(at(LONG, t), LONG.n, -7), SHORT + 3.4, SHORT + 6, 1.1, 0.9, RED);
  for (const [x, z] of [[-856.5, 1813.5], [-847, 1841.5], [-834, 1838]]) { const [a, b] = place(x, z); p.limb([a, EAVE + 3, b], [a, EAVE + 7.6, b], 0.06, 0.06, RIM, 6); p.box(0.3, 1.6, 0.18, RIM, a + 0.2, EAVE + 6.6, b); }
}
