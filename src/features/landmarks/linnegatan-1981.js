// Linnégatan's long house of 1981 between Olivedalsgatan's end and Nordenskiöldsgatan: seven floors of orange-brown brick over a row of shops, bays of cream
// frames and white panels in pairs, which rise a floor above the eaves, a round one on each corner beside a pier of brick, arched windows on the first,
// fourth and seventh floor, balconies with orange fronts.
// Measured in photographs from the street of 2025 (two cameras fitted to the bays on the map, a third to the southern corner), heights scaled to the roof edges
// of the city's base map: floors, windows, bays, piers and the balconies at the northern end. White roofs, solar panels and the terraces on the yard's side
// of the roof: the city's aerial photo of 2025. Guesses: the front to the side street in the north, the windows of the southern front west of its
// balconies, the yard. Signs are left out. `y` is counted from 12 m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { awning } from './corner-turrets.js';
import { front } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { door, shell } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { rod } from './on-wall.js';
import { at } from './school-jarntorget.js';
import { on } from './two-bricks.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const BRICK = brick('#a97b61'), BROWN = brick('#8a6a5a'), WHITE = plaster('#deddd3'), CREAM = flat('#ddd2ae'), SASH = flat('#3b2a27'), RED = sheet('#9d5347'), PIPE = flat('#43292a'), PLINTH = granite('#a29b90');
const ORANGE = flat('#cf8142'), MAROON = flat('#6e3532'), SLAB = flat('#8d877f'), ROOFWHITE = sheet('#d9d8d2'), IRON = flat('#2b2a2b'), CELL = flat('#232a33'), PAVED = flat('#c9c4ba'), DARK = flat('#2a2524');
const BANDS = [flat('#e4e1d8'), flat('#2f2c2c'), flat('#d9a02c'), flat('#7c2f2c')];

const O = [-870, 1560], L = ([x, z]) => [x - O[0], z - O[1]];
/** The walls without bays: up along Linnégatan from the southern corner, west along the side street, round the yard, and the southern front. The points in the long front lie inside the bays. */
const PLAN = [[-867.05, 1615.1], [-867.3, 1587], [-867.55, 1579.2], [-868.15, 1563.5], [-868.75, 1555.9], [-870, 1540.1], [-871.35, 1532.5], [-874.35, 1506.7], [-901.3, 1512], [-899.1, 1523.6], [-887.1, 1521.3], [-885.4, 1535.3], [-883.5, 1557], [-881.9, 1603.3], [-896.7, 1603.3], [-896.7, 1615.1]].map(L);
const E = PLAN.map((a, i) => edge(a, PLAN[(i + 1) % PLAN.length])), NORTH = E[7], SOUTH = E[15];
const HEAD = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => 7.35 + 2.655 * k), TALL = 1.65, SILL = HEAD.map((y) => y - TALL), EAVE = 24.5, SHOP = 4.1, SIGN = [4.8, 5.6], ARCHED = [0, 3, 6];
const STEP = [5.4, 4.5]; // the roof: so far in, so high

/** Where z = `z` (in the world) lies along wall `e` of the long front. */
const along = (e, z) => ((z - O[1] - e.a[1]) / (e.b[1] - e.a[1])) * e.len;
/** Between the bays, from south to north: wall, from, to. In each the windows stand two and two on either side of a rain pipe. */
const FOURS = [[2, 1577.2, 1565.4], [4, 1554.1, 1541.9]].map(([i, a, b]) => ({ e: E[i], m: (along(E[i], a) + along(E[i], b)) / 2 }));
const SINGLES = [[1, 1583.4], [3, 1560], [5, 1536.6]].map(([i, z]) => ({ e: E[i], t: along(E[i], z) }));
const LAST = E[6], FIRST = E[0], last = (t) => LAST.len - t; // t counted from the northern corner
const WIDE = 0, SLIM = 1;
/** Bays: the wall, the middle along it, wide windows or slim ones, how deep, height of the parapet. */
const BAYS = [[1, 1587, WIDE], [2, 1579.2, SLIM], [3, 1563.4, WIDE], [4, 1555.9, SLIM], [5, 1540.1, WIDE], [6, 1532.4, SLIM]].map(([i, z, kind]) => ({ e: E[i], t: along(E[i], z), kind, deep: 1.75, top: 26.9 }));
const WEST = SOUTH.a[0], side = (x) => x - O[0] - WEST;
BAYS.push({ e: SOUTH, t: side(-873.1), kind: WIDE, deep: 0.9, top: EAVE + 0.25 }, { e: SOUTH, t: side(-892.6), kind: WIDE, deep: 1.2, top: 26.9 });

export default [{ name: 'Linnégatan, the long house of 1981 with white bays', at: [-877, 1575], origin: O, heading: 0, door: [2.4, 0.2], sea: 12, build, fine: true,
  shops: FOURS.flatMap(({ e, m }) => [-2.75, 2.75].map((u) => counter(e, [m + u - 1.1, m + u + 1.1], m + u, SHOP, EAVE))) }];

/** Flat patch on a wall, `d` out. */
const patch = (f, e, hex, t0, t1, y0, y1, d) => { const P = on(e); f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), [e.n[0], 0, e.n[1]]); };
const loop = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

function build(p, f, drop) {
  const g = f.fine ?? f;
  shell(p, f, PLAN, -drop, EAVE, [STEP], { wall: BRICK, foot: PLINTH, footTop: 1.1, roof: RED, party: [8, 14], over: 0.35 });
  const F = E.map((e) => front(f, e));

  /** One window of the brick walls: dark sashes, or cream ones under an arch. */
  const win = (H, t, w, k) => {
    const arch = ARCHED.includes(k);
    H.window(t, SILL[k], w, TALL, arch ? { frame: CREAM, fw: 0.09, out: 0.02, bar: CREAM, bars: [1, 0], arch: k ? 0.5 : Math.min(0.75, w / 2), depth: 0.12, lit: 0.35 } : { frame: SASH, fw: 0.05, out: 0.015, bar: SASH, bars: [1, 0], depth: 0.12, lit: 0.35 });
    patch(g, H.e, arch ? CREAM : SASH, t - w / 2, t + w / 2, SILL[k] + 0.36, SILL[k] + 0.43, -0.09);
  };
  const axis = (H, t, w = 1.5, from = 0) => { for (let k = from; k < 7; k++) win(H, t, w, k); };
  /** A shop front between brick piers: glass over a low plinth, a band for the sign over it. */
  const shop = (H, a, b, hex, floor) => {
    const t = (a + b) / 2, w = b - a, y = Math.max(floor, p.ground(...at(H.e, t)) + 0.12);
    H.window(t, y, w, SHOP - y, { frame: DARK, fw: 0.07, out: 0.03, bar: DARK, bars: [3, 0], depth: 0.25, lit: 0.85, shop: true });
    H.block(t, w + 0.5, SIGN[0], SIGN[1], 0.12, hex);
  };

  // Linnégatan
  FOURS.forEach(({ e, m }, i) => {
    const H = F[E.indexOf(e)];
    if (i) patch(f, e, BROWN, m - 6.1, m, 5.6, EAVE - 0.15, 0.008);
    for (const u of [-4, -1.5, 1.5, 4]) axis(H, m + u);
    H.drain(m, 0.4, EAVE - 0.15, PIPE, 0.13);
    shop(H, m - 5, m - 0.5, BANDS[i ? 1 : 0], 0.3); shop(H, m + 0.5, m + 5, BANDS[i ? 0 : 1], 0.3);
  });
  for (const { e, t } of SINGLES) {
    const H = F[E.indexOf(e)]; axis(H, t + 0.1, 1.9);
    door(p, H, t, 1.4, 3.1, { frame: DARK, glass: MAROON, bar: MAROON, fw: 0.08, out: 0.03 });
    H.block(t, 3.2, SIGN[0] - 0.15, SIGN[0] + 0.1, 0.1, WHITE); awning(f, at(e, t), e.n, 3.1, 3.3, 4.4, 1.7, MAROON);
  }
  { const H = F[6];
    for (const t of [20, 17.4, 14.1, 11.7, 8.6, 6.4]) axis(H, last(t), 1.4);
    H.drain(last(15.8), 0.4, EAVE - 0.15, PIPE, 0.13);
    shop(H, last(21.2), last(16.3), BANDS[0], 0.3); shop(H, last(15.3), last(10.6), BANDS[0], 0.3); shop(H, last(9.4), last(5.9), BANDS[3], 0.3); shop(H, last(5.2), last(2.2), DARK, 0.3); }
  { const H = F[0], a = E[0].len; // from the pier to the first bay
    for (const t of [6.6, 9, 14.1, 16.6, 20.6, 23.1]) axis(H, t);
    H.drain(18.6, 0.4, EAVE - 0.15, PIPE, 0.13);
    shop(H, 5.4, 11, BANDS[1], 0.3); shop(H, 12.6, 18, BANDS[0], 0.3); shop(H, 19.3, a - 2.5, BANDS[1], 0.3); }

  // Side streets
  { const H = F[7], n = 9; for (let i = 0; i < n; i++) axis(H, 3.4 + (i * (NORTH.len - 5.2)) / (n - 1), 1.4); for (const i of [2.5, 5.5]) H.drain(3.4 + (i * (NORTH.len - 5.2)) / (n - 1), 0.4, EAVE - 0.15, PIPE, 0.13);
    for (let i = 0; i < n; i++) { const t = 3.4 + (i * (NORTH.len - 5.2)) / (n - 1), y = p.ground(...at(NORTH, t)) + 1.1; if (SIGN[0] - y > 1.2) H.window(t, y, 1.6, Math.min(2.2, SIGN[0] - y), { frame: SASH, fw: 0.06, out: 0.02, bar: SASH, bars: [1, 0], depth: 0.12, lit: 0.4 }); } }
  { const H = F[15];
    for (const x of [-874.9 - 0.7]) axis(H, side(x), 0.75);
    for (const x of [-884.6, -887]) axis(H, side(x), 1.4);
    H.drain(side(-871), 0.4, EAVE - 0.15, PIPE, 0.13); H.drain(side(-876.5), 0.4, EAVE - 0.15, PIPE, 0.13);
    patch(f, SOUTH, WHITE, side(-877), side(-869.5), 4.9, 5.5, 0.05);
    for (const [x, w] of [[-889.5, 1.8], [-885.8, 1.8], [-880, 1.8], [-875.72, 0.9]]) { const t = side(x), y = p.ground(...at(SOUTH, t)) + 0.9; H.window(t, y, w, 4.2 - y, { frame: SASH, fw: 0.06, out: 0.02, bar: SASH, bars: [1, 0], depth: 0.12, lit: 0.6 }); } }

  // Bays
  /** Storeys of glass between white panels on the faces of a bay or corner tower. `ring` runs as the walls do, its last side stands in the house. */
  const stack = (ring, kind, y0, top, arched = false) => {
    const S = loop(ring).slice(0, -1), foot = SILL[0] - 0.85, n = top > EAVE + 1 ? 8 : 7;
    f.walls(ring, y0, foot, kind === WIDE ? CREAM : BRICK); f.walls(ring, foot, top, CREAM);
    for (const e of S) {
      for (let k = 0; k <= n; k++) { const a = k ? HEAD[k - 1] + (arched && k === 8 ? 0.93 : 0.08) : foot, b = k < n ? SILL[k] - 0.08 : top; if (b - a > 0.05) f.block(...at(e, e.len / 2), ...e.n, e.len + 0.05, a, b, 0.05, WHITE); }
      const w = kind === WIDE ? e.len - 0.18 : Math.min(e.len * 0.62, 1), H = front(f, e);
      if (w > 0.3) for (let k = 0; k < n; k++) { const last = arched && k === 7; H.window(e.len / 2, SILL[k], w, last ? TALL + 0.85 : TALL, { frame: CREAM, fw: 0, out: 0, bar: CREAM, bars: [kind === WIDE && w > 0.5 ? 1 : 0, 0], depth: 0, lit: 0.35, arch: last ? Math.min(w / 2, 0.45) : false }); if (!last) patch(g, e, CREAM, e.len / 2 - w / 2, e.len / 2 + w / 2, SILL[k] + 0.36, SILL[k] + 0.42, 0.05); }
      if (kind === WIDE) { const y = Math.max(0.7, p.ground(...at(e, e.len / 2)) + 0.3); H.window(e.len / 2, y, e.len - 0.3, 4.2 - y, { frame: CREAM, fw: 0, out: 0, bar: CREAM, bars: [0, 0], depth: 0, lit: 0.8 }); }
    }
    const lip = p.grow(ring, 0.12); f.band(ring, top - 0.12, top, 0.12, WHITE); const [cx, cz] = ring.reduce(([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length], [0, 0]);
    lip.forEach((a, i) => { const b = lip[(i + 1) % lip.length], e = edge(a, b); f.tri(ROOFWHITE, [a[0], top, a[1]], [b[0], top, b[1]], [cx, top + 0.55, cz], [e.n[0], 2, e.n[1]]); });
    return [cx, cz];
  };
  for (const { e, t, kind, deep, top } of BAYS) {
    const P = (u, d) => off(at(e, t + u), e.n, d), s = deep < 1.5 ? 0.35 : 0.75;
    stack([[-1.9, -1], [-1.9, s], [-0.9, deep], [0.9, deep], [1.9, s], [1.9, -1]].map(([u, d]) => P(u, d)), kind, -drop, top);
  }
  /** Eight sides, the last of them towards `inward` (an angle), where the house is. */
  const eight = ([x, z], r, inward) => Array.from({ length: 8 }, (_, i) => { const a = inward - ((i + 0.5) / 8) * 2 * Math.PI; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  const box = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map(L);
  for (const [c, inward, pier] of [[[-867.7, 1615.05], -2.36, box(-868.5, -865.75, 1610.5, 1613.4)], [[-875.2, 1505.1], 2.36, box(-876, -873.15, 1505.6, 1508.7)]]) {
    const ring = eight(L(c), 2.05, inward), [x, z] = stack(ring, SLIM, -drop, 28.2, true);
    p.lathe([[0.1, 0], [0.05, 0.3], [0.13, 0.5], [0.1, 0.65], [0.02, 0.8], [0.01, 1.2]], 8, ROOFWHITE, x, 28.7, z);
    f.walls(pier, -drop, 1.1, PLINTH); f.walls(pier, 1.1, 26.1, BRICK); f.band(pier, 26, 26.15, 0.06, RED); p.prism(p.grow(pier, 0.06), 26.1, 26.15, RED);
  }

  // Balconies with orange fronts at their ends, dark red ones along the street
  const stackOf = (e, t, w, deep) => {
    const P = (u, d) => off(at(e, t + u), e.n, d), h = w / 2, ring = [[-h, -0.1], [-h, deep * 0.55], [-h + 0.75, deep], [h - 0.75, deep], [h, deep * 0.55], [h, -0.1]].map(([u, d]) => P(u, d)), S = loop(ring).slice(0, -1);
    for (let k = 0; k < 7; k++) {
      const y = SILL[k] - 0.72; p.prism(ring, y - 0.2, y, SLAB);
      S.forEach((q, i) => { const hex = i === 2 ? MAROON : ORANGE; f.block(...at(q, q.len / 2), ...q.n, q.len, y - 0.12, y + 0.98, 0.04, hex); f.quad(hex, [q.b[0], y, q.b[1]], [q.a[0], y, q.a[1]], [q.a[0], y + 0.98, q.a[1]], [q.b[0], y + 0.98, q.b[1]], [-q.n[0], 0, -q.n[1]]);
        if (i !== 2) for (const s of [0, 1]) { const A = off(at(q, 0.05 + s * (q.len - 0.1)), q.n, 0.05), B = off(at(q, q.len - 0.05 - s * (q.len - 0.1)), q.n, 0.05); rod(g, [A[0], y - 0.08, A[1]], [B[0], y + 0.94, B[1]], 0.018, MAROON); } });
      const H = front(f, e); H.window(t, y + 0.05, w - 0.5, HEAD[k] - y - 0.05, { frame: SASH, fw: 0.05, out: 0.015, bar: SASH, bars: [2, 0], depth: 0.12, lit: 0.4 });
    }
  };
  stackOf(LAST, last(3.7), 3.3, 1.4); stackOf(SOUTH, side(-880), 4, 1.2); stackOf(SOUTH, side(-889.6), 2.4, 1.2);

  // Yard
  for (const i of [9, 10, 11, 12, 13]) { const e = E[i], n = Math.max(1, Math.round(e.len / 3.2)); for (let k = 0; k < 7; k++) f.row(e, n, SILL[k], 1.3, TALL, { frame: SASH, fw: 0.05, out: 0.015, bar: SASH, bars: [1, 0], lit: 0.4, depth: 0 }); }

  // Roof: a dark slot of windows behind the gutter, solar panels, terraces on the yard's side, whose floor meets the slope 2.3 m in
  const DECK = EAVE + 1.9;
  const slope = (e, t, s, up) => { const [x, z] = off(at(e, t), e.n, -s); return [x, EAVE + (s * STEP[1]) / STEP[0] + up, z]; }, N = (e) => [e.n[0], 1.2, e.n[1]];
  const field = (e, t0, t1, s0, s1, hex = CELL, up = 0.09) => { const n = Math.max(1, Math.round((t1 - t0) / 3.1)); for (let i = 0; i < n; i++) { const a = t0 + ((t1 - t0) * i) / n + 0.03, b = t0 + ((t1 - t0) * (i + 1)) / n - 0.03; f.quad(hex, slope(e, a, s0, up), slope(e, b, s0, up), slope(e, b, s1, up), slope(e, a, s1, up), N(e)); } };
  for (const { e, m } of FOURS) field(e, m - 5.4, m + 5.4, 0.35, 0.8, DARK, 0.05);
  field(FIRST, 6, FIRST.len - 2.4, 0.35, 0.8, DARK, 0.05); field(LAST, 2.4, LAST.len - 2.6, 0.35, 0.8, DARK, 0.05);
  for (const [i, a, b] of [[0, 9.5, 20.4], [0, 21.4, 27.6], [1, 0.4, 7.4], [2, 0.8, 7], [2, 8.2, 15.2], [3, 0.4, 7.2], [4, 0.6, 7.6], [4, 8.6, 15.4], [5, 0.4, 7.2], [6, 0.6, 8], [6, 9, 21]]) field(E[i], a, b, 2.6, 4.9);
  for (const [i, a, b] of [[11, 2, 20], [12, 3, 20], [12, 23, 38]]) field(E[i], a, b, 3.2, 4.9);
  field(NORTH, 6.5, 24.5, 1.4, 4.6); field(SOUTH, 2, 20, 1, 4.8);
  for (const [i, z0, z1] of [[11, 1532, 1541.5], [12, 1556, 1565.5], [12, 1579, 1588.5]].map(([i, a, b]) => [i, along(E[i], a), along(E[i], b)])) {
    const e = E[i], [a, b] = [Math.min(z0, z1), Math.max(z0, z1)], A = off(at(e, a), e.n, -0.25), B = off(at(e, b), e.n, -0.25), ring = [A, B, off(B, e.n, -2.9), off(A, e.n, -2.9)];
    p.prism(ring, EAVE, DECK, WHITE, PAVED); for (const h of [0.5, 1]) for (const [q, r] of [[A, B], [B, ring[2]], [ring[3], A]]) rod(g, [q[0], DECK + h, q[1]], [r[0], DECK + h, r[1]], 0.025, IRON);
    for (const [x, z] of ring.slice(2)) rod(g, [x, DECK + 0.4, z], [x, DECK + 1, z], 0.025, IRON);
    for (let k = 0; k <= 4; k++) { const [x, z] = at(edge(A, B), ((b - a) * k) / 4); rod(g, [x, DECK, z], [x, DECK + 1, z], 0.025, IRON); }
  }
}
