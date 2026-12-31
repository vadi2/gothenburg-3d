// The long house on Tredje Långgatan beside Linnégatan 3: in the east red brick with thin black bands, in the west plain pinkish brick over a black shop.
// Read off a photo of June 2023, whose camera is placed by the house's two drainpipes and the end of its roof: where every window stands along the street, to about half a metre, and all
// heights, scaled by the eaves of the city's base map. Both have three tall storeys. See docs/reference/langgatorna.md. Off the city's aerial photo of 2025: the solar panels, the fire walls,
// the raised edge of the roof between the drainpipes. Guesses: the head of the top windows, the whole side towards the yard, the panes of the shop.
// The low dark box that the map has before Linnégatan 3 (-911, 933) goes: the photo has bare pavement there.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { counter, gable } from './haga-dragonen.js';
import { edge } from './linne-row.js';
import { arch, field, teeth } from './two-bricks.js';

const RED = paint('#8f6552', 'brick'), PIER = paint('#966c58', 'brick'), HEADS = paint('#a6816c', 'brick'), BLACK = paint('#48403f', 'brick'), PINK = paint('#9e7f75', 'brick'), YARD = paint('#80594d', 'brick');
const STONE = paint('#a09482', 'step'), FOOT = paint('#847c72', 'granite'), SASH = paint('#a59c89', 0), GREEN = paint('#2f4a45', 'wood'), OAK = paint('#8a5d3a', 'wood'), PIPE = paint('#7d4a35', 0);
const SHOP = paint('#26282a', 0), LINTEL = paint('#45443f', 0), LINE = paint('#c9c4ba', 0), NARROW = paint('#3a3d3f', 0), SHEET = paint('#9b5b54', 'copper'), RIM = paint('#7e403a', 'copper'), CELLS = paint('#3f4c58', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0];

const O = [-971.3, 940.2], RING = [[-973, 930.8], O, [-919.8, 931.4], [-921.9, 921.7]].map(([x, z]) => [x - O[0], z - O[1]]);
const EAVE = 14.8, RISE = 1.9, OUT = 0.3, SPLIT = 19.5; // SPLIT: where the two houses meet, m from the western corner, as all that follow
const PIPES = [28.1, 42.6], ARCHED = [21.1, 23.8, 26.4], WIDE = [31.6, 35.9, 40.1, 44.7, 48], GATE = 50.75, WAY_IN = 35.9;
const SHOP_BAYS = [3.1, 6, 8.7, 11.5, 14.4, 17.2], BANDS = [1.2, 1.87, 2.54, 3.2, 3.88];

export default [{ name: 'Tredje Långgatan, brick house with black bands', at: [-946.4, 931], gone: [[-911, 932.5]], origin: O, heading: 0, door: [36.4, -5], build,
  shops: [counter(edge(RING[1], RING[2]), [31.6, 40.1], WAY_IN, 3.75, EAVE, true, { y: 4.5, out: 0.06 }), counter(edge(RING[1], RING[2]), [6, 8.7, 14.4, 17.2], 11.5, 4.1, EAVE, false, { y: 5.05, out: 0.1 })] }];

function build(p, f, drop) {
  const [west, street, east, yard] = RING.map((a, i) => edge(a, RING[(i + 1) % 4])), L = street.len, F = front(f, street), N = (e) => [e.n[0], 0, e.n[1]];
  field(f, street, PINK, 0, SPLIT, -drop, EAVE); field(f, street, RED, SPLIT, L, -drop, EAVE);
  for (const e of [west, east, yard]) field(f, e, YARD, 0, e.len, -drop, EAVE);

  // The banded house. Ground floor: narrow round-topped windows under arches with a keystone of stone.
  const w = 0.85, sash = { frame: SASH, bar: SASH, fw: 0.06, out: 0.01, depth: 0.3 };
  const keyed = (t, spring, wide, rise) => { arch(f, street, t, spring, wide + 0.1, rise, 0.36, HEADS); F.block(t, 0.2, spring + rise - 0.04, spring + rise + 0.5, 0.09, STONE); for (const s of [-1, 1]) F.block(t + s * (wide / 2 + 0.2), 0.3, spring - 0.3, spring, 0.05, STONE); F.keep(t - wide / 2 - 0.42, t + wide / 2 + 0.42, spring - 0.32, spring + rise + 0.4); };
  for (const t of [...ARCHED, ...WIDE]) {
    if (t === WAY_IN) { F.door(t, 3.75, 1.5, { ...sash, frame: OAK, glass: OAK, bar: OAK, bars: [1, 2], door: true, panes: true, arch: 0.45 }); keyed(t, 3.3, 1.5, 0.45); continue; }
    F.window(t, 1.3, w, 2.45, { ...sash, arch: true, bars: [1, 2], lit: 0.6 }); keyed(t, 1.3 + 2.45 - w / 2, w, w / 2); F.block(t, w + 0.5, 1.08, 1.26, 0.14, STONE);
  }
  F.door(GATE, 3.75, 1.7, { ...sash, frame: GREEN, glass: GREEN, bar: GREEN, bars: [1, 1], door: true, arch: 0.5, depth: 0.5 }); keyed(GATE, 3.25, 1.7, 0.5);
  F.lines(BANDS, 0.18, BLACK, SPLIT, L); F.lines([4.72], 0.26, BLACK, SPLIT, L);
  const ledge = (y0, y1, d, hex, a = SPLIT, b = L) => F.block((a + b) / 2, b - a, y0, y1, d, hex);
  ledge(5.16, 5.28, 0.08, PIER); ledge(5.28, 5.42, 0.14, PIER); ledge(5.66, 5.8, 0.18, STONE);
  // Above, the windows stand in fields between piers; in the western end they are as narrow as below.
  for (const [ts, wide, head] of [[ARCHED, w, true], [[...WIDE, GATE], 1.25, false]]) for (const t of ts) for (const [y, h] of [[5.95, head ? 3.1 : 3.65], [10.35, head ? 2.75 : 3]]) {
    F.window(t, y, wide, h, { ...sash, arch: head, bars: [1, 2] }); F.block(t, wide + 0.3, y - 0.14, y - 0.03, 0.12, STONE);
    if (head) keyed(t, y + h - w / 2, w, w / 2); else F.block(t, wide + 0.3, y + h + 0.05, y + h + 0.3, 0.05, HEADS);
  }
  const axes = [...ARCHED, ...WIDE, GATE], half = (t) => (ARCHED.includes(t) ? 0.75 : 0.95), piers = [[SPLIT, axes[0] - half(axes[0])], ...axes.map((t, i) => [t + half(t), axes[i + 1] === undefined ? L : axes[i + 1] - half(axes[i + 1])])].filter(([a, b]) => b - a > 0.15);
  for (const [a, b] of piers) for (const [y0, y1, hex] of [[5.8, 6.2, PIER], [6.2, 6.42, BLACK], [6.42, 13.8, PIER]]) F.block((a + b) / 2, b - a, y0, y1, 0.1, hex);
  ledge(13.8, 14.1, 0.1, RED); teeth(f, street, PIER, SPLIT, L, 14.1, 14.35, 0.16); ledge(14.35, 14.55, 0.16, PIER); ledge(14.55, 14.72, 0.24, PIER);
  for (const t of PIPES) { F.drain(t, 5.8, EAVE - 0.1, PIPE, 0.12); F.drain(t, -drop, 5.8, PIPE, 0.2); }
  ledge(-drop, 0.5, 0.08, FOOT, SPLIT, GATE - 1.05); ledge(-drop, 0.5, 0.08, FOOT, GATE + 1.05, L);

  // The plain house: upright windows in pairs of three over a dark band, a black front of glass below.
  field(f, street, SHOP, 0, SPLIT, 0.4, 4.4, 0.02); ledge(-drop, 0.45, 0.1, SHOP, 0, SPLIT); ledge(4.4, 5.75, 0.06, LINTEL, 0, SPLIT); ledge(4.2, 4.4, 0.12, SHOP, 0, SPLIT);
  SHOP_BAYS.forEach((t, i) => {
    if (i === 3) F.door(t, 3.9, 1.6, { frame: SHOP, bar: SHOP, glass: SHOP, fw: 0.1, out: 0.02, bars: [1, 1], lit: 1, door: true, panes: true }); else F.window(t, 0.5, 2.35, 3.6, { frame: SHOP, bar: SHOP, fw: 0.1, out: 0.02, bars: [2, 1], lit: 1, shop: true });
    for (const [y, h] of [[5.85, 2.6], [10.1, 2.35]]) { F.window(t, y, 1.15, h, { frame: NARROW, bar: NARROW, fw: 0.05, out: 0.01, bars: [1, 0], depth: 0.16 }); F.block(t, 1.3, y - 0.12, y - 0.04, 0.07, LINE); if (y > 6) F.block(t, 1.3, y + h + 0.06, y + h + 0.13, 0.05, LINE); }
  });
  for (let i = 0; i <= 6; i++) F.block(i === 0 ? 0.6 : i === 6 ? SPLIT - 0.4 : (SHOP_BAYS[i - 1] + SHOP_BAYS[i]) / 2, i === 0 ? 1.2 : i === 6 ? 0.8 : 0.35, 0.45, 4.2, 0.04, SHOP);
  F.lines([9.35, 13.55], 0.07, YARD, 0, SPLIT); F.drain(0.25, -drop, EAVE, SHOP);

  // Towards the yard only the western end is free, over a low part.
  const Y = front(f, yard); for (const t of [34.5, 37.5, 40.5, 43.5, 46.5, 49.5]) for (const y of [6.4, 10.3]) Y.window(t, y, 1.2, 2, { frame: SASH, bar: SASH, fw: 0.06, out: 0.01, bars: [1, 1] });

  // The roof: two slopes of red sheet, ridge `RISE` over the eaves, with gables at both ends.
  const V = ([x, z], y) => [x, y, z], k = RISE / (west.len / 2 + OUT), tips = [west, east].map((e) => V(at(e, e.len / 2, 0.05), EAVE + RISE)), low = (q, d = 0.14) => [q[0], q[1] - d, q[2]];
  for (const [e, r0, r1] of [[street, tips[0], tips[1]], [yard, tips[1], tips[0]]]) {
    const a = V(at(e, -0.05, OUT), EAVE), b = V(at(e, e.len + 0.05, OUT), EAVE);
    f.quad(SHEET, a, b, r1, r0, UP); f.quad(RIM, low(a), low(b), b, a, N(e)); f.quad(RIM, low(a), low(b), V(e.b, EAVE - 0.14), V(e.a, EAVE - 0.14), DOWN);
  }
  for (const [e, r] of [[west, tips[0]], [east, tips[1]]]) { const a = at(e, -OUT, 0), b = at(e, e.len + OUT, 0); gable(f, YARD, a, b, EAVE, [r[0], r[2]], EAVE + RISE, e.n, [e.a, a], [e.b, b]); }
  /** A point on the southern slope, `t` along the street and `d` metres in from its edge, `up` over the sheet. */
  const on = (t, d, up = 0) => V(at(street, t, OUT - d), EAVE + d * k + up);
  for (const [a, b] of [[0.6, 15.6], [17, 25.8], [28, 39.4], [41.4, 51.2]]) for (let j = 0, n = Math.round((b - a) / 1.7), w = (b - a) / n; j < 3 * n; j++) { const d = 0.75 + Math.floor(j / n) * 1.2, u = a + (j % n) * w, v = u + w - 0.05; f.quad(CELLS, on(u, d, 0.1), on(v, d, 0.1), on(v, d + 1.1, 0.1), on(u, d + 1.1, 0.1), UP); }
  for (const t of [16.2, 27]) { const m = west.len / 2 + OUT; for (const s of [-1, 1]) f.quad(RIM, on(t + s * 0.14, 0.1), on(t + s * 0.14, m), on(t + s * 0.14, m, 0.25), on(t + s * 0.14, 0.1, 0.25), [street.n[1] * s, 0, -street.n[0] * s]); f.quad(RIM, on(t - 0.14, 0.1, 0.25), on(t + 0.14, 0.1, 0.25), on(t + 0.14, m, 0.25), on(t - 0.14, m, 0.25), UP); f.quad(RIM, on(t - 0.14, 0.1), on(t + 0.14, 0.1), on(t + 0.14, 0.1, 0.25), on(t - 0.14, 0.1, 0.25), N(street)); }
  // Raised edges: a low one all along the plain house, one with a pale top between the drainpipes.
  for (const [a, b, y, hex, lid] of [[-0.03, SPLIT, EAVE + 0.45, PINK, RIM], [PIPES[0], PIPES[1], EAVE + 0.55, PIER, LINE]]) {
    const q = [at(street, a, OUT + 0.04), at(street, b, OUT + 0.04), at(street, b, OUT - 0.3), at(street, a, OUT - 0.3)]; f.walls(q, EAVE - 0.16, y, hex); f.quad(hex, ...q.map((c) => V(c, EAVE - 0.16)), DOWN);
    f.quad(lid, ...q.map((c) => V(c, y)), UP);
  }
}
