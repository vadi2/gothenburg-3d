// Linnégatan 40, the corner house towards Djupedalsgatan, 1903 (the year stands on its portal): pale yellow-pink brick with cream window frames over two floors of cream plaster striped with orange brick,
// an eight-sided bay at the corner that ends in a cream turret with round windows under a low black dome and spire, a curved gable on either side of it.
// Plan: the map's outline. Eaves: the open base map (metres over the sea, less 2). The middle of the front with the portal: an estate agent's photograph, heights scaled in it; turret and gables: a photograph
// on Commons (docs/reference/linnegatan.md). The roof has been dark grey with skylights since the attic became flats in 2019 to 2020 (the city's aerial photo of 2025).
// Guesses: how low the corner bay begins, the front to Djupedalsgatan, which repeats Linnégatan's, and the yard. Front garden: linnegatan-gardens.js. Shops have no names.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { at, UNLIT } from './facade.js';
import { front } from './haga-corners.js';
import { door, low, shell } from './linne-east.js';
import { curve, gable, ledge, off, plate, rail } from './linne-row.js';
import { frontGardens, openGate, STONES, wallRings } from './linnegatan-gardens.js';
import { GATES, STONE_WALLS } from '../../yards/linnegatan-east-gardens.js';

const flat = (h) => paint(h, 0), plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper');
const BRICK = brick('#cdae8e'), STRIPE = brick('#b4633f'), CREAM = plaster('#e6d9b9'), TRIM = plaster('#dccfad'), ROOF = sheet('#4a5057'), BLACK = sheet('#2a2c31'), SASH = flat('#3d2a27'), DOOR = flat('#8c1f22'), CLOTH = flat('#27282c'), IRON = flat('#262829'), CHIMNEY = brick('#a9805f');
const O = [-847, 1372], PLAN = [[-837.1, 1357.6], [-859.2, 1362.6], [-857.3, 1372.2], [-859.7, 1372.6], [-857.9, 1382], [-854.9, 1381.3], [-853.1, 1389.3], [-840.4, 1386.3], [-843.6, 1371.8], [-834.6, 1369.8]].map(([x, z]) => [x - O[0], z - O[1]]);
const BASE = 16.1, EAVE = 31, FIRST = 13.35, S = [16.8, 20.1, 23.4, 26.7];

export default [{ name: 'Linnégatan 40, corner of Djupedalsgatan', at: [-847, 1374], origin: O, heading: 0, sea: 2, door: [-11.4, 7.4], fine: true, build, fences: wallRings(STONE_WALLS, O) }];

function build(p, f, drop) {
  const E = shell(p, f, PLAN, BASE, EAVE, [[1.1, 2.4], [3.4, 3.7]], { wall: BRICK, roof: ROOF, over: 0.45, party: [6, 9], yard: [7, 8] }), [N, W, , M, , R] = E;
  E.forEach((e) => f.quad(CREAM, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], BASE, e.b[1]], [e.a[0], BASE, e.a[1]], [e.n[0], 0, e.n[1]]));
  const [FN, FW, FM, FR] = [N, W, M, R].map((e) => front(f, e)), o = { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.09, out: 0.015, depth: 0.2, lit: 0.42 };
  const g = (e, t) => p.ground(...at(e, t, 0.5));
  /** Casements under a fixed light, in a cream frame with a shell over it. */
  const upper = (F, t, y, w, h) => {
    F.window(t, y, w, h, o); F.block(t, w, y + h * 0.66, y + h * 0.66 + 0.09, 0.02, SASH);
    for (const s of [-1, 1]) F.block(t + s * (w / 2 + 0.13), 0.26, y, y + h, 0.07, TRIM); F.block(t, w + 0.52, y + h, y + h + 0.42, 0.07, TRIM); F.block(t, w + 0.7, y + h + 0.42, y + h + 0.52, 0.16, TRIM); F.block(t, w + 0.6, y - 0.13, y, 0.13, TRIM);
    plate(f, onto(...at(F.e, t), F.e.n), [F.e.n[0], 0, F.e.n[1]], 0, y + h + 0.21, 0.26, 0.15, 0.1, CREAM, 8);
  };
  const column = (F, t, w = 1.1) => { S.forEach((y, k) => upper(F, t, y, w, k === 3 ? 1.75 : 2.05)); first(F, t, w); };
  const first = (F, t, w = 1.1) => { F.window(t, FIRST, w, 2, { ...o, arch: 0.2 }); F.block(t, w, FIRST + 1.3, FIRST + 1.39, 0.02, SASH); F.block(t, w + 0.3, FIRST - 0.13, FIRST, 0.1, TRIM); };
  /** Balcony door on the four floors of brick, with its iron balcony. */
  const balconies = (F, t, half) => { first(F, t); S.forEach((y, k) => { upper(F, t, y - 0.5, 1.1, k === 3 ? 2.25 : 2.55); rail(f, F.e, t, y - 0.62, half, 1.15); }); };
  /** Bands, stripes of brick between the first-floor windows `ts`, moulding under the eaves. */
  const dress = (F, ts) => {
    const e = F.e; ledge(f, e, BASE - 0.12, BASE + 0.12, 0.16, TRIM); ledge(f, e, 12.35, 12.5, 0.08, TRIM); ledge(f, e, EAVE - 0.75, EAVE - 0.6, 0.09, TRIM); ledge(f, e, EAVE - 0.35, EAVE - 0.05, 0.28, TRIM);
    const edges = [0, ...[...ts].sort((a, b) => a - b).flatMap((t) => [t - 0.72, t + 0.72]), e.len];
    for (let i = 0; i < edges.length; i += 2) { const w = edges[i + 1] - edges[i]; if (w > 0.25) for (const y of [12.72, 13.3, 13.9, 14.5, 15.6]) F.block((edges[i] + edges[i + 1]) / 2, w, y - 0.12, y + 0.12, 0.012, STRIPE); }
  };
  const shop = (F, t, w, cloth) => { const y = g(F.e, t); F.window(t, y + 0.55, w, 12 - y - 0.55, { ...o, bars: [w > 2 ? 2 : 1, 0], lit: 0.9 }); if (cloth) awning(f, at(F.e, t), F.e.n, w + 0.3, 11.2, 12.1, 0.9, CLOTH); };
  const entrance = (F, t) => { const y = g(F.e, t); F.window(t, y + 0.12, 1, 11.9 - y - 0.12, { ...o, bars: [0, 1], door: true, glass: SASH, panes: true }); };

  // Linnégatan: the projecting middle with the portal, and the two pieces that stand back, each with a stack of balconies beside it.
  const mid = [1.85, 3.9, 5.95, 7.75]; for (const t of mid) column(FM, t); dress(FM, mid); shop(FM, 1.75, 2.2, true); entrance(FM, 3.6);
  const T = 6.85, sill = g(M, T) + 0.1; door(p, FM, T, 2.1, 12.05, { frame: DOOR, bar: DOOR, glass: DOOR, arch: 0.3 });
  for (const s of [-1, 1]) { FM.block(T + s * 1.42, 0.42, sill, 12.9, 0.14, TRIM); FM.block(T + s * 1.42, 0.52, 12.9, 13.05, 0.22, TRIM); plate(f, onto(...at(M, T), M.n), [M.n[0], 0, M.n[1]], s * 1.42, 11.95, 0.17, 0.22, 0.17, CREAM, 10); }
  FM.block(T, 2.42, 12.1, 12.6, 0.1, TRIM); FM.block(T, 0.44, 12, 13.1, 0.24, CREAM); plate(f, onto(...at(M, T), M.n), [M.n[0], 0, M.n[1]], 0, 13.05, 0.3, 0.38, 0.27, TRIM, 12);
  for (const t of [4.4, 6.1]) column(FW, t); balconies(FW, 8.35, 1.08); dress(FW, [4.4, 6.1, 8.35]); shop(FW, 5.2, 2.6, true); entrance(FW, 8.4);
  balconies(FR, 1.6, 1.3); for (const t of [4.3, 6.4]) column(FR, t); dress(FR, [1.6, 4.3, 6.4]); entrance(FR, 1.5); shop(FR, 4.9, 2.8, true);
  for (const e of [E[2], E[4]]) { ledge(f, e, BASE - 0.12, BASE + 0.12, 0.16, TRIM); ledge(f, e, EAVE - 0.35, EAVE - 0.05, 0.28, TRIM); }
  // Djupedalsgatan.
  const north = [1.6, 3.6, 8.2, 10, 11.8, 16.2, 18.1]; for (const t of north) column(FN, t); balconies(FN, 5.9, 1.2); balconies(FN, 14, 1.2); dress(FN, [...north, 5.9, 14]);
  for (const t of [1.8, 3.8, 14.1]) shop(FN, t, 1.4); for (const [t, w] of [[10, 2.6], [17.2, 2.8]]) shop(FN, t, w, true); entrance(FN, 5.9); entrance(FN, 12.4);

  // Curved gables, with an oval light over a pair of windows.
  const PROF = [[-0.05, 3.5], [0.7, 3.5], [0.7, 3.2], ...curve(0.7, 3.2, 3, 1.9, -1), [3.15, 1.9], ...curve(3.15, 1.7, 4.7, 0, 1)];
  for (const [F, t] of [[FM, M.len / 2], [FN, 10]]) {
    gable(f, F.e, t, EAVE, PROF, BRICK, TRIM, ROOF, 2.4); for (const s of [-0.8, 0.8]) F.window(t + s, EAVE + 0.75, 0.9, 1.5, { ...o, out: 0.05, depth: 0.05 });
    const P = onto(...at(F.e, t), F.e.n), n = [F.e.n[0], 0, F.e.n[1]]; plate(f, P, n, 0, EAVE + 3.45, 0.62, 0.5, 0.06, TRIM); plate(f, P, n, 0, EAVE + 3.45, 0.42, 0.32, 0.09, SASH);
  }

  // The corner: an eight-sided bay from the second floor up, the turret on it.
  const u = [N.n[0] + W.n[0], N.n[1] + W.n[1]], l = Math.hypot(...u), c = off(PLAN[1], u.map((v) => v / l), -1.75), A = around(p, { x: c[0], z: c[1], n: u.map((v) => v / l) }, 8), r = 2.7, top = EAVE + 0.7, drum = top + 2.9;
  A.stack([[1.6, 15.4], [2.2, 15.7], [r, BASE - 0.1]], TRIM); f.walls(A.ring(r), BASE - 0.1, top, BRICK); f.walls(A.ring(r), top, drum, CREAM);
  for (const [a, b, d, hex] of [[BASE - 0.12, BASE + 0.12, 0.14, TRIM], [EAVE - 0.75, EAVE - 0.6, 0.09, TRIM], [top - 0.3, top, 0.22, TRIM], [drum - 0.28, drum, 0.26, TRIM]]) f.band(A.ring(r), a, b, d, hex);
  A.faces(r, 0.3, (q) => { const F = front(f, q); S.forEach((y, k) => upper(F, q.len / 2, y, 0.85, k === 3 ? 1.75 : 2.05)); });
  A.faces(r, -2, (q) => { const P = onto(...at(q, q.len / 2), q.n), n = [q.n[0], 0, q.n[1]]; plate(f, P, n, 0, top + 1.4, 0.66, 0.66, 0.05, TRIM); plate(f, P, n, 0, top + 1.4, 0.46, 0.46, 0.09, SASH); });
  A.stack([[r + 0.3, drum], [r + 0.05, drum + 0.5], [2.2, drum + 1.25], [1.2, drum + 1.8], [0.5, drum + 2.05], [0.32, drum + 2.5], [0.09, drum + 5.6]], BLACK); p.limb([c[0], drum + 5.5, c[1]], [c[0], drum + 9, c[1]], 0.06, 0.03, BLACK, 5); p.ball(0.2, BLACK, c[0], drum + 5.7, c[1]);
  // The ground floor under it: shop windows round the corner.
  shop(FW, 2.1, 1.5); shop(FN, N.len - 2.1, 1.5); for (const F of [FW, FN]) first(F, F === FW ? 2.1 : N.len - 2.1);

  // Foot of the walls, broken at the doors; rain pipes.
  const DOORS = [[FN, [5.9, 12.4]], [FW, [8.4]], [FM, [3.6, T]], [FR, [1.5]]];
  for (const [F, ts] of DOORS) { let from = 0; for (const [a, b] of [...ts.map((t) => (t === T ? [T - 1.63, T + 1.63] : [t - 0.6, t + 0.6])), [F.e.len, 0]]) { const k = Math.max(1, Math.round((a - from) / 2.5)), w = (a - from) / k; for (let i = 0; i < k; i++) F.block(from + w * (i + 0.5), w, -drop, Math.min(g(F.e, from + w * i), g(F.e, from + w * (i + 1))) + 0.4, 0.07, TRIM); from = b; } }
  for (const [e, t] of [[N, 0.25], [W, 9.5], [R, 0.25], [R, R.len - 0.25]]) f.drain(e, t, g(e, t), EAVE - 0.4, { out: 0.1, hex: IRON });

  // Skylights in the steep part of the dark roof, and in its low part.
  const light = (e, t, d0, y0, d1, y1, w) => { const P = (s, k, l) => { const [x, z] = off(at(e, t + s), e.n, -(d0 + (d1 - d0) * k)); return [x, y0 + (y1 - y0) * k + l, z]; }; for (const [m, l, hex] of [[0, 0.05, IRON], [0.08, 0.08, UNLIT]]) f.quad(hex, P(-w + m, m / 2, l), P(w - m, m / 2, l), P(w - m, 1 - m / 2, l), P(-w + m, 1 - m / 2, l), [e.n[0], 1, e.n[1]]); };
  const steep = (e, t) => light(e, t, 0.2, EAVE + 1.01, 0.85, EAVE + 2.01, 0.5), gentle = (e, t) => light(e, t, 1.6, EAVE + 2.68, 2.8, EAVE + 3.36, 0.5);
  for (const t of [2.2, 4.4, 15.4, 17.6]) steep(N, t); for (const t of [3, 6.5, 13.4, 16.4]) gentle(N, t); for (const t of [5.4, 7.2]) steep(W, t); for (const t of [3, 5, 6.9]) steep(R, t); for (const t of [3.4, 6]) gentle(R, t);
  // Yard.
  for (const [e, ts] of [[E[7], [2, 4.9, 7.8, 10.7, 13.4]], [E[8], [2.2, 4.8, 7.4]]]) { for (const t of ts) for (const y of [low(p, e, t, 10.4), FIRST, ...S]) f.window(...at(e, t), ...e.n, y, 1.05, 1.65, { ...o, bars: [1, 1], depth: 0 }); for (const t of [3.4, 7.6]) gentle(e, t); }
  for (const [e, t, b] of [[N, 7, 6], [N, 15, 6], [R, 4, 6]]) f.chimney(...at(e, t, -b), EAVE + 3.5, EAVE + 5.1, 1.4, 0.8, CHIMNEY);
  frontGardens(p, f, STONE_WALLS, O, STONES); for (const g of GATES) openGate(p, f, g, O, STONES);
}
