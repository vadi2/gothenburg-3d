// Linnégatan's corner to Olivedalsgatan, 1982: seven floors over arched shops, brick that goes from red at the corner over buff to yellow in the north, with
// lintels and two bands of white concrete, two gables that stand out to the street, dark steel balconies beside them, a steep red roof full of dormer
// windows, and a block with a rounded roof and one more floor on the corner.
// Measured in photographs from the street of 2024 and 2025 (two cameras fitted to the gables on the map): floors, windows, bands, gables, balconies and where
// the colour changes. Heights and the steps of the roof up the hill: the city's base map; roof, dormers and balconies of the side street: its aerial photo of
// 2025. Guesses: the walls to the side street above the first bend, the yard, the ridge's height. Signs are left out. `y` is counted from 12 m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { front } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { inner } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { rod } from './on-wall.js';
import { at, balcony } from './school-jarntorget.js';
import { on } from './two-bricks.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const REDS = brick('#ab6d53'), BUFF = brick('#a88460'), YELLOW = brick('#b99f77'), BROWN = brick('#857166'), RUST = brick('#a0654f'), TAN = brick('#8d715b');
const WHITE = flat('#d8d4c8'), SASH = flat('#2c2b2c'), PANEL = flat('#4a494b'), ROOF = sheet('#9b6062'), PLINTH = granite('#a29b90'), IRON = flat('#242628'), SLAB = flat('#b5b1a8'), PIPE = flat('#5a2c2a'), DARK = flat('#221f20'), FIN = flat('#cfcabb'), PAVED = flat('#b9b4ab');

const O = [-885, 1470], L = ([x, z]) => [x - O[0], z - O[1]];
/** The plan without the gables and the corner block: up along Linnégatan from the corner, round the yard, down the side street with its two steps of the roof. */
const PLAN = [[-879.75, 1491.6], [-891.2, 1433.2], [-903.6, 1435.5], [-894.6, 1481.5], [-909.5, 1485], [-921.8, 1484.4], [-934, 1483.7], [-934.2, 1496.3], [-921.8, 1496.7], [-908, 1497.1]].map(L);
const E = PLAN.map((a, i) => edge(a, PLAN[(i + 1) % PLAN.length])), STREET = E[0];
const EAVE = 21.75, YARD = 24.7, RIDGE = 26, STOREY = 2.53, HEAD = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => 5.7 + STOREY * k), GLASS = 1.42, FOOT = 2.05; // glass; glass and the dark panel under it
const BASE = 4.35, ARCH = 3.1, BAND = [HEAD[0], HEAD[5]];
/** Distance along the long front of what lies at z in the world. */
const T = (z) => ((z - O[1] - STREET.a[1]) / (STREET.b[1] - STREET.a[1])) * STREET.len;
/** Colours of the front from the corner north: up to z, walls, ground floor. */
const PARTS = [[1470.5, REDS, BROWN], [1450.5, BUFF, RUST], [1433.2, YELLOW, TAN]];
const GABLES = [[1459.55, 3, BUFF, RUST], [1441.85, 3, YELLOW, TAN]], OUT = 1.3;
const SINGLE = 0.92, AXES = [[1480.6, SINGLE], [1477.8, 1.8], [1475.4, SINGLE], [1465.7, SINGLE], [1453.3, SINGLE], [1451.5, SINGLE], [1449.5, SINGLE], [1447.6, SINGLE], [1435.6, SINGLE]];
const BALCONIES = [[1483.6, 2.6], [1472.4, 3.1], [1468.8, 2.7], [1463.75, 2.3], [1455.4, 2.2], [1445.8, 1.9], [1437.7, 2.2]];
const DOORS = [[1480.7, 1.5], [1477.9, 1.4], [1475.2, 1.3], [1473.2, 1.2], [1471.6, 1.2], [1467.7, 1.4], [1465.4, 1.4], [1453.4, 1.4], [1451.3, 1.4], [1449.2, 1.4], [1447.2, 1.4], [1435.8, 1.3]];
const CORNER = [[-877, 1491.7], [-878.2, 1485.4], [-884.1, 1486.55], [-882.85, 1492.85]].map(L);

export default [{ name: 'Linnégatan, the corner house of 1982 with gables', at: [-888, 1465], origin: O, heading: 0, door: [6, 0], sea: 12, build, fine: true,
  shops: [[1477.9, 1475.2], [1467.7, 1465.4], [1453.4, 1451.3]].map(([a, b]) => counter(STREET, [T(a), T(b)], T((a + b) / 2), ARCH, EAVE)) }];

/** Flat patch on a wall, `d` out. */
const patch = (f, e, hex, t0, t1, y0, y1, d) => { const P = on(e); f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), [e.n[0], 0, e.n[1]]); };
const loop = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));

function build(p, f, drop) {
  const g = f.fine ?? f, F = E.map((e) => front(f, e));

  /** A window of the upper floors: dark sashes, a dark panel under the glass, a white lintel. */
  const win = (H, t, w, head, lintel = true) => {
    H.window(t, head - GLASS, w, GLASS, { frame: SASH, fw: 0.05, out: 0.01, bar: SASH, bars: [w > 1.3 ? 1 : 0, 0], depth: 0.1, lit: 0.35 });
    patch(f, H.e, PANEL, t - w / 2 - 0.05, t + w / 2 + 0.05, head - FOOT, head - GLASS - 0.05, 0.012);
    if (lintel) H.block(t, w + 0.36, head + 0.03, head + 0.4, 0.05, WHITE);
  };
  const axis = (H, t, w, n = 7, lift = 0, floor = -99) => { for (let k = 0; k < n; k++) { const y = HEAD[k] + lift; if (y - FOOT > floor) win(H, t, w, y, k < n - 1 && !(lift === 0 && BAND.includes(HEAD[k]))); } };
  const band = (H, t0, t1, d = 0.05) => { for (const y of BAND) H.block((t0 + t1) / 2, t1 - t0, y + 0.03, y + 0.4, d, WHITE); };
  /** Arched opening of the ground floor, for glass down to the floor. */
  const arch = (H, t, w, top = ARCH, low = 0.45, o = {}) => { const y = Math.max(low, p.ground(...at(H.e, t)) + 0.35); if (top - y > 1.2) H.window(t, y, w, top - y, { frame: DARK, fw: 0.05, out: 0.01, bar: DARK, bars: [w > 2 ? 3 : 0, 0], arch: Math.min(0.55, w * 0.3), depth: 0.25, lit: 0.85, ...o }); };

  // Linnégatan
  const H = F[0]; let from = 0;
  for (const [z, wall, base] of PARTS) { const to = T(z); patch(f, STREET, PLINTH, from, to, -drop, 0.35, 0); patch(f, STREET, base, from, to, 0.35, BASE, 0); patch(f, STREET, wall, from, to, BASE, EAVE, 0); H.drain(Math.min(to, STREET.len - 0.3), 0.4, EAVE - 0.2, PIPE, 0.12); from = to; }
  band(H, 0, STREET.len);
  for (const [z, w] of AXES) axis(H, T(z), w);
  for (const [z, w] of DOORS) arch(H, T(z), w);
  for (const [z, w] of BALCONIES) for (let k = 0; k < 7; k++) {
    const t = T(z), y = HEAD[k] - FOOT - 0.12;
    H.window(t, y + 0.08, w - 0.55, HEAD[k] - y - 0.08, { frame: SASH, fw: 0.05, out: 0.01, bar: SASH, bars: [2, 0], depth: 0.12, lit: 0.4 });
    balcony(g, ...at(STREET, t), STREET.n, y, w / 2, 1.4, SLAB, IRON, SLAB, false); if (g !== f) f.block(...at(STREET, t), ...STREET.n, w, y - 0.2, y, 1.4, SLAB);
  }
  { const t = T(1470.65), q = at(STREET, t); for (let k = 0; k < 7; k++) f.block(...q, ...STREET.n, 0.12, HEAD[k] - FOOT - 0.12, HEAD[k] - 0.1, 1.42, FIN); } // the pale screen between two balconies

  // Gables
  for (const [z, half, wall, base] of GABLES) {
    const t = T(z), P = (u, d) => off(at(STREET, t + u), STREET.n, d), ring = [P(-half, 0), P(-half, OUT), P(half, OUT), P(half, 0)], S = loop(ring).slice(0, 3), G = front(f, S[1]), m = half;
    for (const e of S) { patch(f, e, PLINTH, 0, e.len, -drop, 0.35, 0); patch(f, e, base, 0, e.len, 0.35, BASE, 0); patch(f, e, wall, 0, e.len, BASE, EAVE, 0); }
    const C = on(S[1]), top = [[0, EAVE], [2 * m, EAVE], [m + 0.55, RIDGE - 0.5], [m, RIDGE - 0.25], [m - 0.55, RIDGE - 0.5]], n = [STREET.n[0], 0, STREET.n[1]];
    for (let i = 1; i < 4; i++) f.tri(wall, C(...top[0], 0), C(...top[i], 0), C(...top[i + 1], 0), n);
    f.block(...at(S[1], m), ...S[1].n, 2 * m, HEAD[0] + 0.03, HEAD[0] + 0.4, 0.05, WHITE); f.block(...at(S[1], m), ...S[1].n, 2 * m, HEAD[5] + 0.03, HEAD[5] + 0.4, 0.05, WHITE);
    for (const u of [-1.05, 1.05]) axis(G, m + u, SINGLE);
    G.window(m, 22.55, 0.85, 1.5, { frame: SASH, fw: 0.05, out: 0.01, bar: SASH, bars: [1, 0], arch: true, depth: 0.1, lit: 0.3 });
    arch(G, m, 3.4, 3.6, 0.35);
    // its roof runs back into the main one
    const R = (u, y, d) => { const [x, w] = P(u, d); return [x, y, w]; }, o = OUT + 0.18, b = -6.3, line = [[-half - 0.12, EAVE - 0.12], [-0.55, RIDGE - 0.44], [0, RIDGE - 0.17], [0.55, RIDGE - 0.44], [half + 0.12, EAVE - 0.12]];
    for (let i = 0; i < 4; i++) { const [u0, y0] = line[i], [u1, y1] = line[i + 1], s = i < 2 ? -1 : 1, N = [STREET.n[1] * s, 0.8, -STREET.n[0] * s]; f.quad(ROOF, R(u0, y0, o), R(u1, y1, o), R(u1, y1, b), R(u0, y0, b), N); f.quad(ROOF, R(u0, y0 - 0.16, o), R(u1, y1 - 0.16, o), R(u1, y1, o), R(u0, y0, o), n); f.quad(ROOF, R(u0, y0 - 0.16, o), R(u1, y1 - 0.16, o), R(u1, y1 - 0.16, 0), R(u0, y0 - 0.16, 0), N.map((v) => -v)); }
    for (const k of [0, 4]) { const [u, y] = line[k], q = k ? 1 : -1; f.quad(ROOF, R(u, y - 0.16, o), R(u, y, o), R(u, y, 0), R(u, y - 0.16, 0), [STREET.n[1] * q, 0, -STREET.n[0] * q]); }
  }

  // The other walls: party walls, the yard, the side street, whose roof climbs with the hill in two steps
  const LIFT = { 9: 0, 8: 2.6, 7: 5.2 };
  for (const [i, top] of [[1, EAVE], [2, YARD], [3, YARD], [4, YARD + 2.6], [5, YARD + 5.2], [6, EAVE + 5.2]]) patch(f, E[i], [1, 6].includes(i) ? TAN : BUFF, 0, E[i].len, -drop, top, 0);
  for (const i of [2, 3, 4, 5]) { const e = E[i], n = Math.max(1, Math.round(e.len / 3)), up = { 4: 2.6, 5: 5.2 }[i] ?? 0; for (let j = 0; j < n; j++) { const t = (e.len * (j + 0.5)) / n, low = p.ground(...at(e, t)) + 0.6; for (let k = 0; k < 8; k++) if (HEAD[k] + up - FOOT > low) F[i].window(t, HEAD[k] + up - GLASS, 1.4, GLASS, { frame: SASH, fw: 0.05, out: 0.01, bar: SASH, bars: [1, 0], depth: 0, lit: 0.35 }); } }
  for (const i of [7, 8, 9]) {
    const e = E[i], up = LIFT[i], q = F[i], n = Math.max(1, Math.round((e.len - (i === 9 ? 6 : 0)) / 3.1)), span = e.len - (i === 9 ? 6.2 : 0);
    patch(f, e, i === 9 ? PLINTH : REDS, 0, e.len, -drop, i === 9 ? 0.35 : BASE, 0); if (i === 9) patch(f, e, BROWN, 0, e.len, 0.35, BASE, 0); patch(f, e, REDS, 0, e.len, BASE, EAVE + up, 0);
    for (let j = 0; j < n; j++) {
      const t = (span * (j + 0.5)) / n, low = p.ground(...at(e, t)) + 0.55, out = j % 2 === 1;
      if (out) for (let k = 0; k < 7; k++) { const y = HEAD[k] + up - FOOT - 0.12; if (y < low + 1.6) continue; q.window(t, y + 0.08, 1.9, HEAD[k] + up - y - 0.08, { frame: SASH, fw: 0.05, out: 0.01, bar: SASH, bars: [2, 0], depth: 0.12, lit: 0.4 }); balcony(g, ...at(e, t), e.n, y, 1.35, 1.3, SLAB, IRON, SLAB, false); if (g !== f) f.block(...at(e, t), ...e.n, 2.7, y - 0.2, y, 1.3, SLAB); }
      else axis(q, t, j % 4 ? 1.8 : SINGLE, 7, up, low);
      if (i === 9) arch(q, t, 1.4);
    }
    if (i === 9) for (const y of BAND) q.block((e.len - 3) / 2, e.len - 3, y + 0.03, y + 0.4, 0.05, WHITE);
    q.drain(0.3, p.ground(...at(e, 0.3)) + 0.1, EAVE + up - 0.2, PIPE, 0.12);
  }

  // Roof: steep to the streets, then flat up to the ridge, and down to the yard's walls, which are a floor higher
  const inset = (d) => inner(E, E.map((_, i) => ([0, 7, 8, 9].includes(i) ? d : 0))), A = inset(-0.35), B = inset(1.1), C = inset(6.3), V = ([x, z], y) => [x, y, z];
  /** One part of it: the nodes of the plan along the street and those of the yard across from them. */
  const part = (street, yard, up, caps) => {
    const y = [EAVE - 0.12, EAVE + 2.35, RIDGE, YARD].map((v) => v + up);
    for (let k = 0; k + 1 < street.length; k++) {
      const [i, j] = [street[k], street[k + 1]], [m, n] = [yard[k], yard[k + 1]], e = edge(PLAN[i], PLAN[j]), N = [e.n[0], 0.5, e.n[1]];
      f.quad(ROOF, V(A[i], y[0]), V(A[j], y[0]), V(B[j], y[1]), V(B[i], y[1]), N); f.quad(ROOF, V(B[i], y[1]), V(B[j], y[1]), V(C[j], y[2]), V(C[i], y[2]), [e.n[0], 4, e.n[1]]);
      f.quad(ROOF, V(C[i], y[2]), V(C[j], y[2]), V(PLAN[n], y[3]), V(PLAN[m], y[3]), [-e.n[0], 5, -e.n[1]]); f.quad(ROOF, V(A[i], y[0]), V(A[j], y[0]), V(PLAN[j], y[0]), V(PLAN[i], y[0]), [0, -1, 0]);
      // dormer windows, set into the steep part
      const L0 = Math.hypot(A[j][0] - A[i][0], A[j][1] - A[i][1]), c = Math.floor(L0 / 1.75);
      for (let s = 0; s < c; s++) { const t = ((s + 0.5) / c) * e.len; if (i === 0 && (t < 7 || GABLES.some(([z, half]) => Math.abs(T(z) - t) < half + 0.7))) continue; if (j === 0 && t > e.len - 6) continue;
        const P = on(e), D = (u, v, d) => P(t + u, EAVE + up + v, d), w = 0.42;
        f.quad(DARK, D(-w, 0.55, 0.0), D(w, 0.55, 0.0), D(w, 1.75, -0.42), D(-w, 1.75, -0.42), N); f.quad(ROOF, D(-w - 0.1, 1.75, 0.02), D(w + 0.1, 1.75, 0.02), D(w + 0.1, 1.85, -0.85), D(-w - 0.1, 1.85, -0.85), [0, 1, 0]); f.quad(ROOF, D(-w - 0.1, 1.65, 0.02), D(w + 0.1, 1.65, 0.02), D(w + 0.1, 1.75, 0.02), D(-w - 0.1, 1.75, 0.02), [e.n[0], 0, e.n[1]]);
        f.quad(ROOF, D(-w - 0.1, 1.65, 0.02), D(w + 0.1, 1.65, 0.02), D(w + 0.1, 1.65, -0.75), D(-w - 0.1, 1.65, -0.75), [0, -1, 0]);
        for (const q of [-1, 1]) { const side = [(e.b[0] - e.a[0]) * q, 0, (e.b[1] - e.a[1]) * q], x = w * q, o = (w + 0.1) * q; f.tri(ROOF, D(x, 0.55, 0), D(x, 1.75, -0.42), D(x, 1.75, -0.8), side); f.quad(ROOF, D(o, 1.65, 0.02), D(o, 1.75, 0.02), D(o, 1.85, -0.85), D(o, 1.65, -0.75), side); } }
    }
    for (const [k, s, floor] of caps) { // the end of the part, from `floor` up, or without it only that of the eaves, where a higher part closes the rest; s = which way it looks along the street
      const i = street[k], e = edge(PLAN[street[0]], PLAN[street[1]]), l = [V(PLAN[i], floor), V(PLAN[i], y[0]), V(A[i], y[0]), V(B[i], y[1]), V(C[i], y[2]), V(PLAN[yard[k]], y[3]), V(PLAN[yard[k]], floor)], u = [(e.b[0] - e.a[0]) * s, 0, (e.b[1] - e.a[1]) * s];
      if (floor === undefined) { f.tri(TAN, l[1], l[2], V(PLAN[i], y[0] + 0.59), u); continue; }
      for (const [a, b, c] of [[0, 1, 3], [1, 2, 3], [0, 3, 4], [0, 4, 6], [4, 5, 6]]) f.tri(TAN, l[a], l[b], l[c], u);
    }
  };
  part([9, 0, 1], [4, 3, 2], 0, [[0, -1], [2, 1, EAVE - 0.12]]); // round the corner
  part([8, 9], [5, 4], 2.6, [[0, -1], [1, 1, EAVE - 0.12]]); part([7, 8], [6, 5], 5.2, [[0, -1, EAVE + 5.08], [1, 1, EAVE + 2.48]]);
  for (const [x, z] of [[-893.5, 1452], [-889, 1470], [-898, 1489.5], [-915, 1490.5]].map(L)) f.chimney(x, z, RIDGE - 1, RIDGE + (x < -28 ? 3.9 : 1.3), 0.6, 1.4, ROOF);

  // The corner block, a floor higher, under a rounded roof with a railing on top
  const top = YARD, S = loop(CORNER), east = S[0], south = S[3];
  S.forEach((e) => { patch(f, e, PLINTH, 0, e.len, -drop, 0.35, 0); patch(f, e, BROWN, 0, e.len, 0.35, BASE, 0); patch(f, e, REDS, 0, e.len, BASE, top, 0); });
  for (const e of [east, south, S[1]]) for (const y of BAND) f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, y + 0.03, y + 0.4, 0.05, WHITE);
  for (const [e, ts] of [[east, [1.9, 4.5]], [south, [1.7, 4.3]]]) { const Q = front(f, e); for (const t of ts) { axis(Q, t, SINGLE, 8); arch(Q, t, 1.35); } }
  const curve = [[-0.3, 0], [-0.24, 0.55], [0.1, 1.2], [0.7, 1.75], [1.4, 2.05]], ringOf = (d) => p.grow(CORNER, -d);
  for (let i = 0; i + 1 < curve.length; i++) f.slope(ringOf(curve[i][0]), ringOf(curve[i + 1][0]), top + curve[i][1], top + curve[i + 1][1], ROOF);
  f.band(CORNER, top - 0.14, top, 0.3, ROOF);
  const deck = ringOf(1.4); f.walls(deck, top + 2.03, top + 2.5, ROOF); p.prism(p.grow(deck, 0.12), top + 2.44, top + 2.56, ROOF, PAVED);
  for (const e of loop(deck)) { rod(g, [e.a[0], top + 3.4, e.a[1]], [e.b[0], top + 3.4, e.b[1]], 0.025, IRON); rod(g, [e.a[0], top + 3, e.a[1]], [e.b[0], top + 3, e.b[1]], 0.015, IRON); for (let k = 0; k < 3; k++) { const [x, z] = at(e, (e.len * k) / 3); rod(g, [x, top + 2.5, z], [x, top + (k ? 3.4 : 3.65), z], 0.025, IRON); } }
}
