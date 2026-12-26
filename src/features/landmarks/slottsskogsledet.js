// The two houses of 1904 in the block Slottsskogsledet (architect J Andersson): the round corner of Övre Husargatan and Olivedalsgatan, and Övre Husargatan 27.
// Plan and eaves follow the open base map (metres over the sea, less 2), gables and chimneys the city's aerial photo of 2025. Windows, balconies,
// colours, hood and lantern are read off photographs of Övre Husargatan (docs/reference/annedal.md).
// Guesses: most of the front to Olivedalsgatan, of which only the two columns of balconies and their gables are seen, and the yard, whose walls differ by up to 1.2 m from the game's own outline, which stops the bike.
import { paint } from '../../core/landmark-kit.js';
import { meet, pent } from './backebron.js';
import { awning } from './corner-turrets.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { bay, curve, dormer, edge, gable, ledge, off, rail } from './linne-row.js';
import { door } from './linne-east.js';
import { corbels } from './masonry.js';
import { arch, field } from './two-bricks.js';

const WALL = paint('#cfc1a3', 'brick'), PALE = paint('#d3cdae', 'brick'), LINE = paint('#b5a68a', 'brick'), PINK = paint('#b5a08f', 'granite'), STONE = paint('#a4978b', 'granite'), YARD = paint('#cbbf9f', 'ochre');
const SHEET = paint('#98504f', 'copper'), LEAD = paint('#8d9aa3', 'copper'), GREEN = paint('#3e5a55', 0), RED = paint('#5b3234', 0), DARK = paint('#2f3234', 0), PIPE = paint('#5e3b38', 0), CLOTH = paint('#6b2f35', 0), GATE = paint('#4b3b35', 'wood');
const PANE = { frame: GREEN, bar: GREEN, fw: 0.08, out: 0.02, depth: 0.2, bars: [1, 1], lit: 0.4 };

const O = [-757, 1728], L = (x, z) => [x - O[0], z - O[1]], UP = [0, 1, 0], V = ([x, z], y) => [x, y, z];
const DEEP = 11.9, R = 3;
export default [
  { name: 'Övre Husargatan, round corner of 1904', at: [-745, 1716], origin: O, heading: 0, sea: 2, door: [11, 1.2], fine: true, build: corner },
  { name: 'Övre Husargatan 27', at: [-774, 1753], origin: O, heading: 0, sea: 2, door: [-14, 30], fine: true, build: no27 },
];

const EAVE = 33.2, STEEP = [1.3, 2.7], TOP = [6, 3.9], OVER = 0.3, RISE = STEEP[1] / (STEEP[0] + OVER); // the roof: [metres in, metres up], a steep part and a flat one, and how far it stands out
const ROWS = [19.7, 23, 26.4], ATTIC = 29.9;

function corner(p, f, drop) {
  // Both fronts end where the round corner begins.
  const s0 = edge(L(-763.5, 1748.6), L(-739.7, 1714.6)), n0 = edge(L(-741.9, 1710.5), L(-774.8, 1709.7)), C = meet(s0, n0, R), round = (e) => [C[0] + e.n[0] * R, C[1] + e.n[1] * R];
  const S = edge(s0.a, round(s0)), N = edge(round(n0), n0.b);
  // The corner: three flat pieces wide enough for a window, narrow ones between them.
  const a0 = Math.atan2(S.n[1], S.n[0]), sweep = Math.atan2(N.n[1], N.n[0]) - a0, WIDE = 0.47, slim = (Math.abs(sweep) - 3 * WIDE) / 4, turns = [0];
  for (let i = 0; i < 7; i++) turns.push(turns[i] + (i % 2 ? WIDE : slim));
  const ring = (r) => turns.map((v) => { const a = a0 + Math.sign(sweep) * v; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; }), arc = ring(R), CURVE = arc.slice(1).map((b, i) => edge(arc[i], b));
  const yard = meet(S, N, DEEP), sBack = off(S.a, S.n, -DEEP), nBack = off(N.b, N.n, -DEEP), INNER = [edge(nBack, yard), edge(yard, sBack)], PARTY = [edge(sBack, S.a), edge(N.b, nBack)];

  for (const e of [S, ...CURVE, N]) {
    field(f, e, STONE, 0, e.len, -drop, 15.75); field(f, e, PINK, 0, e.len, 15.75, 19.1); field(f, e, WALL, 0, e.len, 19.1, EAVE);
    ledge(f, e, 15.7, 15.85, 0.08, PINK); ledge(f, e, EAVE - 0.28, EAVE - 0.08, 0.2, WALL); corbels(f, e, EAVE - 0.28, WALL, { pitch: 0.42, w: 0.2, h: 0.34, d: 0.14 }); ledge(f, e, EAVE - 0.8, EAVE - 0.7, 0.06, LINE);
  }
  for (const e of [...INNER, ...PARTY]) field(f, e, YARD, 0, e.len, -drop, EAVE);
  for (const e of INNER) for (const t of spread(0.6, e.len - 0.6, Math.round(e.len / 3.1))) for (const y of [13.6, 16.4, ...ROWS, ATTIC]) if (y > p.ground(...at(e, t, 0.3)) + 0.5) f.window(...at(e, t), ...e.n, y, 1.1, 1.6, PANE);

  // Roof.
  const [i1, h1] = STEEP, [i2, h2] = TOP, lip = ring(R + 0.3), mid = ring(R - i1), K = meet(S, N, i2), line = (e, end, d) => off(end, e.n, -d);
  const slope = (n, q, up) => f.quad(SHEET, ...q, [n[0], up, n[1]]);
  for (const [e, far, near, m] of [[S, S.a, lip[0], mid[0]], [N, N.b, lip.at(-1), mid.at(-1)]]) {
    slope(e.n, [V(line(e, far, -0.3), EAVE), V(near, EAVE), V(m, EAVE + h1), V(line(e, far, i1), EAVE + h1)], 0.5);
    slope(e.n, [V(line(e, far, i1), EAVE + h1), V(m, EAVE + h1), V(K, EAVE + h2), V(line(e, far, i2), EAVE + h2)], 4);
    slope(e.n.map((v) => -v), [V(line(e, far, DEEP), EAVE), V(yard, EAVE), V(K, EAVE + h2), V(line(e, far, i2), EAVE + h2)], 1.5);
    f.quad(LINE, V(line(e, far, -0.3), EAVE), V(near, EAVE), V(off(near, e.n, -0.3), EAVE - 0.02), V(far, EAVE - 0.02), [0, -1, 0]);
  }
  mid.slice(1).forEach((b, i) => f.tri(SHEET, V(mid[i], EAVE + h1), V(b, EAVE + h1), V(K, EAVE + h2), UP));
  for (const [e, end, w] of [[PARTY[0], S.a, S], [PARTY[1], N.b, N]]) { const q = [[0, 0], [i1, h1], [i2, h2], [DEEP, 0]].map(([d, h]) => V(line(w, end, d), EAVE + h)), n = [e.n[0], 0, e.n[1]]; f.tri(YARD, q[0], q[1], q[2], n); f.tri(YARD, q[0], q[2], q[3], n); }
  hood(p, f, C, CURVE);

  const D = { eave: EAVE + OVER * RISE, rise: RISE, sheet: SHEET, pane: PANE, back: 0.35, w: 1.25, h: 1.5 };
  const win = (F, t, rows = ROWS, w = 1.3) => { for (const y of rows) { F.window(t, y, w, 2.05, PANE); F.block(t, w + 0.3, y - 0.14, y - 0.02, 0.12, LINE); teethUnder(F, t, y, w); } arch(f, F.e, t, ROWS[2] + 2.05, w + 0.1, 0.55, 0.14, LINE, 0.03); };
  const round2 = (F, t, w = 1.3) => { F.window(t, 16.15, w, 2.1, { ...PANE, arch: true }); arch(f, F.e, t, 18.25 - w / 2, w + 0.16, w / 2 + 0.08, 0.26, PINK, 0.06); };
  const shop = (F, t, w) => { const y = p.ground(...at(F.e, t, 0.6)) + 0.55; F.window(t, y, w, 15.2 - y, { ...PANE, frame: DARK, bar: DARK, fw: 0.05, bars: [w > 1.8 ? 1 : 0, 0], lit: 0.9 }); };
  /** Two windows on a floor with balconies the width of both, up to a gable with a round window in it. */
  const balconies = (F, t) => {
    for (const s of [-1.55, 1.55]) { for (const y of ROWS) F.window(t + s, y - 0.55, 1.1, 2.6, { ...PANE, bars: [1, 2] }); F.window(t + s, ATTIC - 0.5, 1.05, 2.15, PANE); round2(F, t + s, 1.25); }
    for (const y of [...ROWS.map((v) => v - 0.6), ATTIC - 0.55]) rail(f, F.e, t, y, 2.5, 1.25);
    gable(f, F.e, t, EAVE - 0.1, [[0, 2.6], [0.75, 2.6], [0.75, 1.75], ...curve(0.75, 1.75, 2.35, 0, 1, 7)], WALL, SHEET, SHEET, 2.4);
    F.window(t, EAVE + 0.78, 1.7, 1.2, { ...PANE, arch: true, bars: [2, 0], out: 0.06, depth: 0.05 });
    for (const s of [-2.75, 2.75]) F.block(t + s, 0.42, 19.1, EAVE + 0.4, 0.14, WALL);
  };
  CURVE.forEach((e, i) => { if (i % 2) { const F = front(f, e), t = e.len / 2; win(F, t, ROWS, 1.12); F.window(t, ATTIC, 1.05, 1.65, PANE); round2(F, t, 1.12); shop(F, t, 1.2); } });

  { // Övre Husargatan; `u` counts from the round corner
    const F = front(f, S), T = (u) => S.len - u;
    balconies(F, T(3.8)); balconies(F, T(31.2));
    for (const u of [16.7, 20.2, 23.3, 26.4]) { win(F, T(u)); round2(F, T(u)); }
    round2(F, T(13.7)); win(F, T(37.4), ROWS, 1.7);
    for (const u of [15.4, 17.1, 19.4, 21.1, 23.3, 25.2, 27, 8.6, 13.4, 36.4, 38.4]) F.window(T(u), ATTIC, 1, 1.65, PANE);
    { // the bay over the gate, with a red roof of its own
      const q = bay(f, S, T(12.9), T(8.7), 0.95, 0.85), G = front(f, q.face), y0 = 19, y1 = ROWS[2] + 2.35;
      f.walls(q.ring, y0, y1, WALL); f.band(q.ring, y0 - 0.2, y0, 0.12, PINK); f.band(q.ring, y1 - 0.2, y1, 0.14, WALL); f.walls(q.ring, y0 - 0.2, y0, PINK); p.prism(q.ring, y0 - 0.22, y0 - 0.18, PINK, PINK);
      const M = T(10.8), foot = bay(f, S, M - 1.5, M + 1.5, 0.12, 0.6), wall = [at(S, T(12.9), -0.02), at(S, T(8.7), -0.02)];
      for (let i = 0; i < 5; i++) { const n = edge(foot.ring[i], foot.ring[i + 1]).n; f.quad(PINK, V(foot.ring[i], 18.5), V(foot.ring[i + 1], 18.5), V(q.ring[i + 1], y0 - 0.2), V(q.ring[i], y0 - 0.2), [n[0], -1, n[1]]); } // widens upwards, so it looks down
      const E = [q.left, q.face, q.right]; E.forEach((e, i) => f.quad(SHEET, V(off(e.a, e.n, 0.14), y1), V(off(e.b, e.n, 0.14), y1), V(i > 1 ? wall[1] : at(S, M + 0.7, 0), y1 + 0.85), V(i ? at(S, M - 0.7, 0) : wall[0], y1 + 0.85), [e.n[0], 1, e.n[1]]));
      for (const y of ROWS) { G.window(q.face.len / 2, y, 1.35, 2.05, PANE); for (const e of [q.left, q.right]) front(f, e).window(e.len / 2, y, 0.7, 2.05, { ...PANE, bars: [0, 1] }); }
    }
    // Gates to the yard, and shops with square openings.
    for (const [u, w] of [[10.3, 1.9], [37.4, 2]]) { const y = p.ground(...at(S, T(u), 0.6)) + 0.1; F.window(T(u), y, w, 17.9 - y, { ...PANE, frame: DARK, bar: GATE, glass: GATE, arch: true, door: true, bars: [1, 2] }); arch(f, S, T(u), 17.9 - w / 2, w + 0.16, w / 2 + 0.08, 0.5, PINK, 0.1); }
    for (const [u, w] of [[2.2, 1.8], [5.4, 1.8], [13.9, 1.6], [16.7, 2.2], [20.2, 1.6], [23.3, 1.6], [26.4, 1.6], [29.7, 1.9], [32.8, 1.9]]) shop(F, T(u), w);
    for (const [u, w] of [[3.8, 5.4], [15.6, 4.6]]) awning(f, at(S, T(u)), S.n, w, 15, 15.6, 0.8, CLOTH);
    for (const u of [14.8, 17.4, 20, 22.6, 25.2]) pent(f, S, T(u), D);
    for (const u of [0.25, 18.3]) f.drain(S, T(u), 12.9, EAVE - 0.3, { out: 0.05, hex: PIPE });
  }
  { // Olivedalsgatan
    const F = front(f, N), G = [N.len - 6.8, N.len - 27.8];
    for (const t of G) balconies(F, t);
    const rest = spread(G[1] + 3.2, G[0] - 3.2, 5);
    for (const t of [...rest, N.len - 1.8]) { win(F, t); round2(F, t); F.window(t, ATTIC, 1.05, 1.65, PANE); }
    for (const t of [...rest, G[0], G[1], N.len - 1.8]) shop(F, t, 1.6);
    for (const t of rest) pent(f, N, t, D);
    f.drain(N, 0.25, 12.6, EAVE - 0.3, { out: 0.05, hex: PIPE });
  }
  for (const [e, end, list] of [[S, S.a, [6, 14, 21, 28]], [N, N.b, [5, 11, 17, 22]]]) for (const d of list) { const q = off(end, e.n, -i2), s = e === S ? 1 : -1, dir = [e.n[1] * s, -e.n[0] * s]; f.chimney(q[0] + dir[0] * d, q[1] + dir[1] * d, EAVE + h2 - 0.6, EAVE + h2 + 1.1, 0.9, 0.9, SHEET); }
}

/** The bell-shaped hood with its small windows, and the pale lantern on it. */
function hood(p, f, [x, z], walls) {
  const y = EAVE;
  p.lathe([[R + 0.32, 0], [R + 0.05, 0.25], [2.65, 1.1], [2.1, 2.3], [1.6, 3.5], [1.2, 4.6], [0.98, 5.3]], 20, SHEET, x, y, z);
  p.cyl(1.12, 1.12, 0.16, 8, LEAD, x, y + 5.36, z); p.cyl(0.78, 0.82, 1.5, 8, LEAD, x, y + 6.15, z); p.cyl(1.08, 0.86, 0.18, 8, LEAD, x, y + 6.96, z);
  p.lathe([[1.08, 0], [0.62, 0.35], [0.3, 0.95], [0.12, 1.5], [0.07, 2.2]], 8, LEAD, x, y + 7.05, z); p.ball(0.2, LEAD, x, y + 9.3, z);
  for (let i = 0; i < 4; i++) { const a = Math.atan2(walls[3].n[1], walls[3].n[0]) + (i * Math.PI) / 2, n = [Math.cos(a), Math.sin(a)]; f.block(x + n[0] * 0.7, z + n[1] * 0.7, ...n, 0.46, y + 5.75, y + 6.6, 0.13, DARK); }
  walls.forEach((e, i) => { if (i % 2) dormer(p, f, e, e.len / 2, y + 0.2, SHEET, GREEN, 1.2, 1.7); });
}
/** A sunk panel with upright slots under a window. */
function teethUnder(F, t, y, w) { F.block(t, w, y - 0.85, y - 0.77, 0.04, LINE); for (let i = 0; i < 5; i++) F.block(t - w / 2 + (w * (i + 0.5)) / 5, 0.07, y - 0.77, y - 0.3, 0.04, LINE); }

/** Paler brick, eight windows on a floor between flat strips, two columns of balconies. */
function no27(p, f, drop) {
  const E = 33.9, M = edge(L(-773.5, 1764.3), L(-763.5, 1748.6)), a1 = off(M.a, M.n, -DEEP), b1 = off(M.b, M.n, -DEEP), B = edge(b1, a1), SIDES = [edge(M.b, b1), edge(a1, M.a)], F = front(f, M);
  const T = spread(0.35, M.len - 0.35, 8), SILL = [17.5, 20.95, 24.4, 27.85], TOPS = 31.2, sash = { ...PANE, frame: RED, bar: RED };
  field(f, M, STONE, 0, M.len, -drop, 16.8); field(f, M, PINK, 0, M.len, 16.8, 18.1); field(f, M, PALE, 0, M.len, 18.1, E); for (const e of [B, ...SIDES]) field(f, e, YARD, 0, e.len, -drop, E);
  ledge(f, M, 16.72, 16.9, 0.16, DARK); ledge(f, M, 30.52, 30.72, 0.14, PALE); ledge(f, M, E - 0.3, E - 0.05, 0.22, PALE);
  for (let i = 0; i <= 8; i++) { const t = Math.min(M.len - 0.22, Math.max(0.22, 0.35 + ((M.len - 0.7) * i) / 8)); F.block(t, 0.44, 16.9, 18.1, 0.13, PINK); F.block(t, 0.44, 18.1, E - 0.3, 0.13, PALE); }
  T.forEach((t, i) => {
    const out = [2, 3, 5, 6].includes(i);
    SILL.forEach((y, k) => { const o = out && k; F.window(t, o ? y - 0.5 : y, 1.15, o ? 2.6 : 2.1, { ...sash, bars: [1, o ? 2 : 1] }); arch(f, M, t, y + 2.12, 1.25, 0.14, 0.16, LINE, 0.03); if (!o && k) for (let j = 0; j < 5; j++) F.block(t - 0.46 + j * 0.23, 0.1, y - 0.85, y - 0.25, 0.04, LINE); });
    F.window(t, out ? TOPS - 0.4 : TOPS, 1.15, out ? 2 : 1.6, sash);
    if (i) { const y = p.ground(...at(M, t, 0.6)) + 0.6; F.window(t, y, 1.35, 16.1 - y, { ...PANE, frame: DARK, bar: DARK, bars: [0, 0], lit: 0.9 }); }
  });
  for (const i of [2, 5]) for (const y of [...SILL.slice(1).map((v) => v - 0.55), TOPS - 0.45]) rail(f, M, (T[i] + T[i + 1]) / 2, y, 2, 1.2);
  door(p, F, T[0] + 0.2, 1.7, 15.9, { frame: DARK });
  for (const t of spread(0.5, B.len - 0.5, 6)) for (const y of [13.6, ...SILL, TOPS]) if (y > p.ground(...at(B, t, 0.3)) + 0.5) f.window(...at(B, t), ...B.n, y, 1.1, 1.6, sash);
  const [i1, h1] = STEEP, [i2, h2] = TOP, P = (end, d, h) => V(off(end, M.n, -d), E + h);
  for (const [d0, e0, d1, e1, s] of [[-0.3, 0, i1, h1, 1], [i1, h1, i2, h2, 1], [i2, h2, DEEP, 0, -1]]) f.quad(SHEET, P(M.a, d0, e0), P(M.b, d0, e0), P(M.b, d1, e1), P(M.a, d1, e1), [M.n[0] * s, 1.5, M.n[1] * s]);
  f.quad(LINE, P(M.a, -0.3, 0), P(M.b, -0.3, 0), P(M.b, 0, -0.02), P(M.a, 0, -0.02), [0, -1, 0]);
  for (const [e, end] of [[SIDES[0], M.b], [SIDES[1], M.a]]) { const n = [e.n[0], 0, e.n[1]]; f.tri(SHEET, P(end, 0, 0), P(end, i1, h1), P(end, i2, h2), n); f.tri(SHEET, P(end, 0, 0), P(end, i2, h2), P(end, DEEP, 0), n); }
  for (const [t, w] of [[2, 1.1], [6.2, 2.1], [12, 2.1], [16.4, 1.1]]) pent(f, M, t, { eave: E + OVER * RISE, rise: RISE, sheet: SHEET, pane: sash, back: 0.45, w, h: 1.2 });
  for (const t of [3.4, 9.3, 15.2]) f.chimney(...at(M, t, -i2), E + h2 - 0.6, E + h2 + 1, 0.9, 0.9, SHEET);
}
