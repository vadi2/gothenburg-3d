// Linnégatan 50, the corner to Majorsgatan, 1902: yellow brick with a pattern of brown bricks over two floors of red-brown brick, windows in
// white plaster with toothed sides and a keystone, a bow at the northern end, a square corner tower with an onion of red sheet.
// Measured in photographs from the street of 2024 and 2025 (three cameras fitted to the corners on the base map and its roof edges): every floor, the
// windows to Majorsgatan, the tower, the strings, balconies, dormers and the onion. In the front to Linnégatan trees and the tower hide the window beside
// the tower and the two north of the bow (those are in the city museum's old photograph). Guesses: the yard, the chimneys, the leaf in the last portal to Majorsgatan.
// The sign of the shop is left out. `y` is counted from 9.9 m in the game, the pavement at the corner.
import { paint } from '../../core/landmark-kit.js';
import { front } from './haga-corners.js';
import { back, door, inner, shell } from './linne-east.js';
import { edge, off } from './linne-row.js';
import { rod } from './on-wall.js';
import { shrub } from './planters.js';
import { at, balcony } from './school-jarntorget.js';
import { on } from './two-bricks.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0);
const YELLOW = brick('#cdb887'), BROWN = brick('#a8764f'), DARK = brick('#83523d'), LINE = brick('#9c6b4a'), WHITE = plaster('#e6e1d6'), RED = sheet('#8a4642'), SASH = flat('#5c2527'), PALE = flat('#e4e0da'), IRON = flat('#232527'), OAK = paint('#5a2f28', 'wood'), PIPE = flat('#6d3a2e');
const STONE = granite('#8d8880'), SLAB = flat('#b9b2a6'), CHIMNEY = brick('#8d6a5e');

// From the front's north end south along Linnégatan, along Majorsgatan, and round the back.
const PLAN = [[0, 0], [5.95, 27.24], [28.9, 22.3], [26.4, 10.8], [15.6, 13.1], [13.1, -2.8]], W = edge(PLAN[0], PLAN[1]), S = edge(PLAN[1], PLAN[2]), Y = 0.11;
const T = (t) => W.len - t; // the photographs count from the corner, the wall from its north end
const SILL = [3.1, 6.75, 10.5, 14.27, 18.05].map((y) => y + Y), HEAD = [5.2, 9, 12.7, 16.45, 20.1].map((y) => y + Y), EAVE = 21.3 + Y, H1 = 2.86 + Y, H2 = 10.35 + Y, H3 = 17.87 + Y, TOP = 23.45 + Y;
const WEST = [7.3, 9.85, 12.3, 14.7, 17, 25, 26.8].map(T), BALCONY = [9.85, 17].map(T), PORTAL = T(14.7);
const SOUTH = [[3.3, 1.65], ...[7.3, 9.7, 12.2, 14.15, 16.7, 19.05].map((s) => [s, 0.92])], SHOPS = [[2.1, 0.98], [3.7, 0.98]], GATE = 21.9;
const GARDEN = [[0.3, PORTAL - 1.2], [PORTAL + 1.2, T(5.3)]].map(([a, b]) => ({ a: off(at(W, a), W.n, 3), b: off(at(W, b), W.n, 3), n: W.n }));

export default [{ name: 'Linnégatan 50', at: [-830, 1465], origin: [-839, 1452], heading: 0, door: [2, 9.5], build: no50, fine: true, solids: GARDEN.map(({ a, b, n }) => [a, b, off(b, n, -0.3), off(a, n, -0.3)]) }];

/** Flat patch on a wall, `d` out. */
const patch = (f, e, hex, t0, t1, y0, y1, d) => { const P = on(e); f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), [e.n[0], 0, e.n[1]]); };
/** The same from a list of [u0, u1, v0, v1] round (t, y). */
const mark = (f, e, t, y, list) => { for (const [u0, u1, v0, v1] of list) patch(f, e, LINE, t + u0, t + u1, y + v0, y + v1, 0.02); };
const CROSS = [[-0.4, 0.4, -0.05, 0.05], [-0.05, 0.05, 0.05, 0.4], [-0.05, 0.05, -0.4, -0.05], [-0.34, -0.26, -0.13, 0.13], [0.26, 0.34, -0.13, 0.13], [-0.13, 0.13, 0.26, 0.34], [-0.13, 0.13, -0.34, -0.26]];
const LOZENGE = [[-0.04, 0.04, 0.3, 0.8], [-0.04, 0.04, -0.8, -0.3], [-0.12, 0.12, 0.64, 0.72], [-0.12, 0.12, -0.72, -0.64], [-0.12, 0.12, 0.2, 0.3], [-0.12, 0.12, -0.3, -0.2], [-0.24, -0.12, -0.18, 0.18], [0.12, 0.24, -0.18, 0.18]];
const DOTS = [[-0.04, 0.04, 0.35, 0.95], [-0.12, 0.12, 0.3, 0.38], [-0.09, 0.09, -0.24, -0.06], [-0.09, 0.09, -0.75, -0.57]], DOT = [[-0.08, 0.08, -0.08, 0.08]];

function no50(p, f, drop) {
  const E = shell(p, f, PLAN, -drop, EAVE, [[1.1, 2.2], [5.3, 4]], { wall: YELLOW, side: YELLOW, foot: STONE, footTop: 0.4, roof: RED, party: [2, 5], yard: [3, 4], open: [0, 1] }), g = f.fine ?? f;
  const N = (e) => [e.n[0], 0, e.n[1]], wall = (e, hex, y0, y1) => patch(f, e, hex, 0, e.len, y0, y1, 0);
  /** White plaster round an opening: toothed sides, a sill, a head with shoulders that rises to a keystone (`plain`: without the last two). */
  const surround = (H, t, w, y0, y1, { plain = false, sill = true } = {}) => {
    const e = H.e, P = on(e), h = w / 2, r = h + 0.17, B = (u, bw, a, b, d) => g.block(...at(e, t + u), ...e.n, bw, a, b, d, WHITE);
    if (sill) B(0, w + 0.62, y0 - 0.16, y0, 0.14);
    for (const s of [-1, 1]) { B(s * (h + 0.09), 0.18, y0, y1, 0.07); for (const v of [0.12, 0.42, 0.72]) patch(g, e, WHITE, t + s * (h + 0.25) - 0.07, t + s * (h + 0.25) + 0.07, y0 + (y1 - y0) * v, y0 + (y1 - y0) * v + 0.17, 0.05); }
    if (plain) { B(0, w + 0.36, y1, y1 + 0.17, 0.07); for (const s of [-1, 1]) B(s * (h + 0.2), 0.2, y1 - 0.12, y1 + 0.1, 0.09); return; }
    for (const s of [-1, 1]) B(s * (h + 0.19), 0.3, y1 - 0.12, y1 + 0.2, 0.08);
    const up = (u) => y1 + 0.2 + 0.2 * (1 - (u / r) ** 2), n = 6;
    for (let i = 0; i < n; i++) { const a = -r + (2 * r * i) / n, b = -r + (2 * r * (i + 1)) / n; g.quad(WHITE, P(t + a, y1, 0.09), P(t + b, y1, 0.09), P(t + b, up(b), 0.09), P(t + a, up(a), 0.09), N(e)); g.quad(WHITE, P(t + a, up(a), 0), P(t + b, up(b), 0), P(t + b, up(b), 0.09), P(t + a, up(a), 0.09), [0, 1, 0]); }
    B(0, 0.26, y1 + 0.12, y1 + 0.56, 0.19); patch(g, e, WHITE, t - 0.2, t + 0.2, y1 + 0.34, y1 + 0.46, 0.12);
  };
  /** Red sashes behind it: `n` lights, a transom at two thirds. */
  const win = (H, t, w, y0, y1, o = {}) => {
    H.window(t, y0, w, y1 - y0, { frame: WHITE, fw: 0.04, out: 0.03, bar: SASH, bars: [w > 1.3 ? 2 : w > 0.7 ? 1 : 0, 0], thick: 0.055, depth: 0.2, lit: 0.35, ...o });
    if (!o.shop) { const v = y1 - (y1 - y0) * 0.32; patch(g, H.e, SASH, t - w / 2, t + w / 2, v - 0.04, v + 0.04, -0.16); }
  };
  const free = (holes, len) => { let s = 0; const out = []; for (const [t, w] of [...holes].sort((a, b) => a[0] - b[0])) { if (t - w / 2 - 0.3 > s) out.push([s, t - w / 2 - 0.3]); s = t + w / 2 + 0.3; } if (len > s) out.push([s, len]); return out; };
  /** Bands of darker brick between the openings, `list` = [bottom, top]. */
  const bands = (e, holes, list, hex = DARK, d = 0.012) => { const gaps = free(holes, e.len); for (const [a, b] of list) for (const [s, t] of gaps) patch(g, e, hex, s, t, a + Y, b + Y, d); };
  const FOOT = [[0.75, 0.9], [2.35, 2.5]], LOW = [[3.2, 3.32], [3.5, 3.58], [4.4, 4.52], [4.7, 4.78], [5.4, 5.52], [5.72, 5.94]], HIGH = [[6.5, 6.66], [9.28, 9.5], [12.86, 13.02], [14.02, 14.16], [16.54, 16.7], [18.36, 18.46], [20.3, 20.4]];
  /** Strings and the cornice along a wall; `a`, `b` = how far they go on past its ends. */
  const strings = (e, a = 0, b = 0, cornice = true) => {
    const s = (y0, y1, d) => f.block(...at(e, (e.len + b - a) / 2), ...e.n, e.len + a + b, y0, y1, d, WHITE);
    s(H1, H1 + 0.16, 0.13); s(H2 - 0.05, H2 + 0.12, 0.13); s(H3, H3 + 0.09, 0.1);
    if (cornice) for (const [y0, y1, d] of [[0.62, 0.45, 0.12], [0.45, 0.2, 0.28], [0.2, 0, 0.46]]) s(EAVE - y0, EAVE - y1, d);
    const n = Math.max(1, Math.round(e.len / 0.4)); for (let i = 0; i < n; i++) patch(g, e, DARK, (e.len * (i + 0.25)) / n, (e.len * (i + 0.75)) / n, H3 - 0.17, H3, 0.02);
  };
  /** What fills the wall between two windows over each other: a dark field with a diamond, between white strips under the second string. */
  const under = (e, t, w, from = 0) => {
    for (const [a, b] of [[HEAD[1] + 0.52, H2 - 0.05], [HEAD[2] + 0.52, SILL[3] - 0.16]]) { patch(g, e, DARK, t - w / 2 - 0.14, t + w / 2 + 0.14, a - 0.2, b, 0.02); const m = (a + b) / 2 + 0.08; for (const s of [-1, 1]) patch(g, e, YELLOW, t + s * 0.13 - 0.05, t + s * 0.13 + 0.05, m - 0.07, m + 0.07, 0.03); patch(g, e, YELLOW, t - 0.07, t + 0.07, m + 0.09, m + 0.2, 0.03); }
    for (const s of [-1, 1]) patch(g, e, WHITE, t + s * (w / 2 + 0.2) - 0.045, t + s * (w / 2 + 0.2) + 0.045, HEAD[1] + 0.2, H2 - 0.05, 0.05);
    if (!from) for (let i = -2; i <= 2; i++) patch(g, e, DARK, t + i * 0.24 - 0.07, t + i * 0.24 + 0.07, SILL[0] - 0.36, SILL[0] - 0.22, 0.02);
  };
  const axis = (H, t, w, o, from = 0) => { for (let k = from; k < 5; k++) { win(H, t, w, SILL[k], HEAD[k], o); surround(H, t, w, SILL[k], HEAD[k], { plain: k === 4 }); } under(H.e, t, w, from); };
  const street = (H, t, w, more = {}) => { const y0 = Math.max(0.45, p.ground(...at(H.e, t)) + 0.35), y1 = 2.37 + Y; if (y1 - y0 < 0.6) return; win(H, t, w, y0, y1, more); surround(H, t, w, y0, y1, { plain: true, sill: false }); };
  const shop = { shop: true, lit: 0.85, bars: [0, 0] };

  // Majorsgatan
  const Q = front(f, S);
  wall(S, STONE, -drop, 0.4); wall(S, BROWN, 0.4, 5.94 + Y); wall(S, YELLOW, 5.94 + Y, EAVE);
  bands(S, [...SHOPS, ...SOUTH.slice(1), [GATE, 2.2]], FOOT); bands(S, [...SOUTH, [GATE, 2.2]], LOW); bands(S, [...SOUTH, [GATE - 0.3, 0.92]], HIGH, LINE); strings(S, 0.46, 0);
  for (const [t, w] of SOUTH) axis(Q, t, w);
  axis(Q, GATE - 0.3, 0.92, {}, 1);
  for (const [t, w] of SHOPS) street(Q, t, w, shop); for (const [t, w] of SOUTH.slice(1)) street(Q, t, w);
  for (const [i, t] of [1.05, 8.5, 10.95, 13.18, 15.43, 17.88, 20.32].entries()) { mark(g, S, t, 6.22 + Y, CROSS); mark(g, S, t, 8.05 + Y, LOZENGE); mark(g, S, t, 11.7 + Y, i ? DOT : DOTS); mark(g, S, t, 15.4 + Y, i ? DOT : DOTS); if (i) mark(g, S, t, 19.2 + Y, DOT); }
  door(p, Q, GATE, 1.5, HEAD[0], { frame: WHITE, glass: OAK, bar: OAK, bars: [1, 2], fw: 0.36, out: 0.12, arch: 0.3 });
  Q.drain(5.62, -drop, EAVE - 0.4, PIPE, 0.12); Q.drain(S.len - 0.2, -drop, EAVE - 0.4, PIPE, 0.12);

  // Linnégatan, between the tower and the neighbour
  const F = front(f, W), bow = [[23.9, 0], [23.9, 0.95], [23.05, 1.9], [20.5, 1.9], [19.6, 0.95], [19.6, 0]].map(([t, d]) => off(at(W, T(t)), W.n, d)), B = [0, 1, 2, 3, 4].map((i) => edge(bow[i], bow[i + 1]));
  wall(W, STONE, -drop, 0.4); wall(W, BROWN, 0.4, 5.94 + Y); wall(W, YELLOW, 5.94 + Y, EAVE);
  const holes = WEST.map((t) => [t, 0.92]);
  bands(W, holes, [...FOOT, ...LOW]); bands(W, holes, HIGH, LINE); strings(W, 0, 0);
  for (const t of WEST) {
    const open = BALCONY.includes(t);
    for (let k = 0; k < 5; k++) { if (t === PORTAL && !k) continue; const y0 = open && k ? SILL[k] - 0.6 : SILL[k]; win(F, t, 0.92, y0, HEAD[k]); surround(F, t, 0.92, y0, HEAD[k], { plain: k === 4, sill: !(open && k) }); }
    under(W, t, 0.92); if (t !== PORTAL) street(F, t, 0.95, open ? shop : {});
  }
  for (const [i, t] of [8.6, 11.1, 13.5, 15.85, 25.9].entries()) { mark(g, W, T(t), 8.05 + Y, LOZENGE); if (i) for (const y of [6.22, 11.7, 15.4, 19.2]) mark(g, W, T(t), y + Y, y < 7 ? CROSS : DOT); }
  // The house door and the arched window over it stand in one tall white portal.
  F.block(PORTAL, 1.9, 0.4, 5.3 + Y, 0.1, WHITE); F.window(PORTAL, 3.25 + Y, 0.95, 2.65, { frame: WHITE, fw: 0.42, out: 0.16, bar: SASH, bars: [1, 1], arch: true, depth: 0.2 }); F.block(PORTAL, 0.3, 6 + Y, 6.6 + Y, 0.26, WHITE); F.block(PORTAL, 2, H1 - 0.1, H1 + 0.16, 0.3, WHITE);
  door(p, F, PORTAL, 1.35, 2.45 + Y, { frame: WHITE, glass: OAK, bar: OAK, bars: [1, 1], fw: 0.16, out: 0.16 });
  for (const t of BALCONY) for (let k = 1; k < 5; k++) {
    const y = SILL[k] - 0.62; balcony(g, ...at(W, t), W.n, y, 1.2, 1.15, SLAB, IRON, SLAB, false);
    for (const u of [-0.95, 0.95]) { const [x, z] = at(W, t + u), [x1, z1] = off([x, z], W.n, 0.95); rod(g, [x, y - 1, z], [x1, y - 0.3, z1], 0.035, IRON); }
  }

  // Bow, with a storey of red sheet over the cornice
  f.walls(bow, -drop, 0.4, STONE); f.walls(bow, 0.4, EAVE, BROWN);
  B.forEach((e, i) => { const lit = i === 1 || i === 2 || i === 3, w = i === 2 ? 0.95 : 0.62, H = front(f, e), t = e.len / 2; strings(e, i ? 0.1 : 0, i < 4 ? 0.1 : 0); bands(e, lit ? [[t, w]] : [], [...FOOT, ...LOW]); bands(e, lit ? [[t, w]] : [], HIGH); if (!lit) return; axis(H, t, w); street(H, t, w); });
  { const ring = [off(at(W, T(23.8)), W.n, -1.6), ...bow.slice(1, 5).map(([x, z]) => { const c = off(at(W, T(21.75)), W.n, 0); return [c[0] + (x - c[0]) * 0.93, c[1] + (z - c[1]) * 0.93]; }), off(at(W, T(19.7)), W.n, -1.6)], c = off(at(W, T(21.75)), W.n, 0.3), y = EAVE + 1.85;
    p.prism(bow, EAVE - 0.06, EAVE - 0.01, WHITE); f.walls(ring, EAVE - 0.05, y, RED); const lip = p.grow(ring, 0.22); f.band(ring, y - 0.12, y + 0.04, 0.22, RED); f.slope(lip, inner(ring.map((a, i) => edge(a, ring[(i + 1) % 6])), [1, 1, 1, 1, 1, 1]), y + 0.04, y + 0.5, RED); p.prism(inner(ring.map((a, i) => edge(a, ring[(i + 1) % 6])), [1, 1, 1, 1, 1, 1]), y + 0.44, y + 0.5, RED);
    p.lathe([[0.16, 0], [0.09, 0.35], [0.24, 0.6], [0.22, 0.75], [0.04, 1], [0.02, 1.3]], 10, RED, c[0], y + 0.48, c[1]);
    for (const i of [1, 2, 3]) { const e = edge(ring[i], ring[i + 1]); f.window(...at(e, e.len / 2), ...e.n, EAVE + 0.35, i === 2 ? 1.5 : 0.62, 1.15, { frame: RED, fw: 0.05, out: 0.03, bar: PALE, bars: [i === 2 ? 1 : 0, 0], depth: 0, lit: 0.3 }); } }

  // Corner tower: a storey more, its back over the roof in red sheet; on it the onion.
  const C = (t, d) => off(at(W, T(t)), W.n, d), ring = [C(4.93, 0), C(4.93, 1.83), C(0.55, 1.83), C(0.55, 0)], [north, west, south] = [0, 1, 2].map((i) => edge(ring[i], ring[i + 1]));
  f.walls(ring, -drop, 0.4, STONE); f.walls(ring, 0.4, TOP, BROWN);
  const block = [C(4.93, 0), C(0.55, 0), C(0.55, -2.4), C(4.93, -2.4)]; f.walls(block, EAVE - 0.3, TOP - 0.05, RED); f.band([C(4.93, -1.01), C(0.55, -1.01), C(0.55, -2.4), C(4.93, -2.4)], TOP - 0.45, TOP, 0.5, RED); // meets the white cornice, which goes 0.5 m past the brick
  const w0 = west.len / 2, s0 = 1.1, slim = { fw: 0.03 };
  for (const e of [north, west, south]) { const h = e === west ? [[w0, 1.6]] : e === south ? [[s0, 0.5]] : []; bands(e, h, [...FOOT, ...LOW]); bands(e, h, [...HIGH, [7.4, 7.5], [8.4, 8.5], [11.2, 11.3], [12.1, 12.2], [15, 15.1], [18.9, 19], [21.4, 21.5]]); strings(e, 0, 0, false); }
  f.band(ring, TOP - 0.62, TOP - 0.45, 0.12, WHITE); f.band(ring, TOP - 0.45, TOP - 0.2, 0.3, WHITE); f.band(ring, TOP - 0.2, TOP, 0.5, WHITE);
  { const all = [C(4.93, 1.83), C(0.55, 1.83), C(0.55, -2.4), C(4.93, -2.4)], lip = p.grow(all, 0.5), top = p.grow(all, -1); f.slope(lip, top, TOP, TOP + 0.35, RED); p.prism(top, TOP + 0.29, TOP + 0.35, RED);
    const [x, z] = C(2.74, 0.3), y = TOP + 0.12; p.lathe([[0.72, 0], [0.96, 0.32], [1.1, 0.75], [1.13, 1.1], [1.05, 1.5], [0.82, 1.85], [0.45, 2.1], [0.3, 2.2], [0.36, 2.4], [0.37, 2.55], [0.27, 2.75], [0.06, 2.88], [0.04, 3.75], [0.18, 3.88], [0.19, 4], [0.05, 4.2], [0.01, 4.4]], 18, RED, x, y, z); }
  const G = front(f, west), U = front(f, south);
  axis(G, w0, 1.6); axis(U, s0, 0.5, slim);
  street(G, w0, 1.55, shop); street(U, s0, 0.55, shop);
  for (const u of [-1.42, 0, 1.42]) { win(G, w0 + u, 0.52, EAVE + 0.15, EAVE + 1.4); surround(G, w0 + u, 0.52, EAVE + 0.15, EAVE + 1.4, { plain: true }); }

  // Roof
  const dormer = (e, t) => f.dormer(...off(at(e, t), e.n, -0.25), ...e.n, EAVE + 0.2, 2.1, 1.75, 1.3, RED, RED, { bar: PALE, frame: PALE, fw: 0.05, out: 0.03, bars: [1, 0], thick: 0.11, rise: 0.22, trim: 0.35, depth: 0 });
  for (const s of [8.8, 13.45, 18.1]) dormer(S, s); for (const t of [8.6, 12.4, 16.2]) dormer(W, T(t));
  for (const [e, t, d] of [[W, 2, 6], [W, 15, 6], [S, 11, 5.5], [S, 19, 5.5]]) f.chimney(...off(at(e, t), e.n, -d), EAVE + 3.5, EAVE + 5.4, 1.4, 0.8, CHIMNEY);
  back(f, E, [3, 4], [1.2, ...SILL], { frame: YELLOW, bar: SASH });

  // Front garden: a low kerb with an iron fence of crossed bars, bushes behind
  GARDEN.forEach(({ a, b, n }, w) => {
    const e = edge(a, b), k = Math.max(1, Math.round(e.len / 1.5)), X = (t, y, d = -0.12) => { const [x, z] = off(at(e, t), n, d); return [x, y, z]; };
    for (let i = 0; i < k; i++) {
      const t0 = (e.len * i) / k, t1 = (e.len * (i + 1)) / k, y = Math.max(p.ground(...at(e, t0)), p.ground(...at(e, t1))) + 0.22, y1 = y + 0.72;
      g.walls([X(t0, 0, 0), X(t1, 0, 0), X(t1, 0, -0.25), X(t0, 0, -0.25)].map(([x, , z]) => [x, z]), y - 0.9, y, STONE); g.quad(STONE, X(t0, y, 0), X(t1, y, 0), X(t1, y, -0.25), X(t0, y, -0.25), [0, 1, 0]);
      rod(g, X(t0, y), X(t0, y1 + 0.12), 0.03, IRON); for (const [q, r] of [[y1, y1], [y + 0.12, y + 0.12], [y + 0.12, y1], [y1, y + 0.12]]) rod(g, X(t0, q), X(t1, r), 0.018, IRON);
      if ((i + w) % 3 !== 1) { const [x, z] = off(at(e, (t0 + t1) / 2), n, -0.62); shrub(f, [x, p.ground(x, z) - 0.05, z], 0.8 + (i % 2) * 0.2, 0.36, [0, 3, 2][i % 3], 50 + w * 10 + i); }
    }
    rod(g, X(e.len, p.ground(...at(e, e.len))), X(e.len, p.ground(...at(e, e.len)) + 1.05), 0.03, IRON);
  });
}
