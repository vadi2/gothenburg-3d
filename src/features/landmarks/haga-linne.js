// Haga's second and third block along Linnégatan: a long brick house of the 1980s, the older corner house with two turrets, and the dark red
// block with round stair towers and white balconies.
// Read off one photograph from the air (the city guide's page on Linnégatan): the order of windows, balconies, bays and towers, the roofs, how
// many floors, and which colour is lighter than which. Distances along the fronts are scaled by the widths on the map; the towers' spacing is that
// of the steps in the map's yard outline. The eaves are from the city's base map (over the sea: 23.0 m, 23.7 m and 25.7 to 27.0 m).
// Guesses: how the floors share that height, exact colours, the shops, the sides towards the cross streets
// and all yards. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { back, door, inner, low, shell } from './linne-east.js';
import { bay, edge, gable, ledge, off, rail } from './linne-row.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const OAK = wood('#4d3529'), DARK = flat('#23262a'), IRON = flat('#26282a'), SASH = flat('#3b3733'), WHITE = plaster('#d6d4cc'), PIPE = flat('#c3c0b8');

// Every plan starts at the front's north end and runs south along the street, then round the back.
const LONG = [[0.44, -1.38], [-14.4, 44.7], [2.1, 49.9], [14.3, 9.4], [16.3, -4.4]];
const TURRETS = [[0, 0], [-11.02, 34.4], [-9.2, 39.8], [14.6, 45.1], [16.9, 33.5], [5.1, 30.8], [12.9, 4.1]];
const TOWERS = [[0.74, -2.33], [-19.5, 60.9], [-3.8, 61.3], [11, 13.9], [15.8, 15], [18.9, 1.8]];
const STAIRS = [12.8, 27.2, 41.6, 56], R = 1.65; // the round towers: distance along the front, radius
const stair = (e, t) => { const [x, z] = off(at(e, t), e.n, -0.45); return { x, z, n: e.n }; };
const ring = ({ x, z }, r, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r]);

export default [
  { name: 'Haga, long brick house on Linnégatan', at: [-871, 958], origin: [-873.2, 935.2], heading: 0, door: [-8, 23], build: long, fine: true },
  { name: 'Haga, corner house with two turrets', at: [-885, 1002], origin: [-887.6, 979.9], heading: 0, door: [-9, 25], build: turrets, fine: true },
  { name: 'Haga, brick block with round towers', at: [-904, 1061], origin: [-903.5, 1032.3], heading: 0, door: [-4, 9], build: towers, fine: true, solids: STAIRS.map((t) => ring(stair(edge(TOWERS[0], TOWERS[1]), t), R)) },
];

const roofWindow = (f, e, t, y, w, h, roof, o = {}) => { const [x, z] = at(e, t); f.dormer(x, z, ...e.n, y, w, h, 1.7, roof, roof, { rise: 0.1, bar: SASH, frame: roof, bars: [1, 0], trim: 0.12, sill: 0.1, ...o }); };
/** Shop window from just above the pavement up to `top`. */
export const shop = (p, F, t, w, top, o) => { const y = low(p, F.e, t, -9); if (top - y > 1.1) F.window(t, y, w, top - y, { lit: 0.85, bars: [Math.max(1, Math.round(w / 1.4) - 1), 0], ...o, shop: true }); };

/** Low iron grille across a French window. */
const grille = (F, t, y) => { for (const v of [0.08, 0.95]) F.block(t, 1.2, y + v, y + v + 0.05, 0.12, IRON); for (let i = 0; i <= 8; i++) F.block(t - 0.58 + i * 0.145, 0.03, y + 0.08, y + 0.95, 0.1, IRON); };

/* ---------- the long house: seven low floors, two bays, a steep strip of roof with windows ---------- */
function long(p, f, drop) {
  const WALL = brick('#a5887b'), BAND = brick('#80625a'), BAY = brick('#94785f'), ROOF = sheet('#8c9182'), EAVE = 20, FLOOR = 2.83, S = [0, 1, 2, 3, 4, 5].map((k) => 3 + k * FLOOR + 0.85);
  const E = shell(p, f, LONG, -drop, EAVE, [[1.2, 2.5], [7.9, 6]], { wall: WALL, foot: BAND, footTop: 3, roof: ROOF, party: [1], yard: [2, 3] }), M = E[0], N = E[4], F = front(f, M), D = front(f, N), o = { frame: WALL, bar: SASH, bars: [1, 0], fw: 0.05, out: 0.02, depth: 0.16, lit: 0.42 };
  const cols = [3.9, 6.3, 8.8, 11.4, 14.1, 16.3, 18.8, 24.7, 27.3, 29.7, 32.1, 34.4, 36.5, 42.7, 44.6, 46.7], doors = [16.3, 27.3, 34.4], bays = [21.8, 39.7];
  for (const e of [M, N]) { ledge(f, e, 3 + FLOOR - 0.06, 3 + FLOOR + 0.12, 0.08, BAND); ledge(f, e, EAVE - 0.2, EAVE, 0.3, ROOF); }
  S.forEach((y, k) => {
    for (const t of cols) if (k && doors.includes(t)) { F.window(t, y - 0.75, 1, 2.1, { ...o, bars: [1, 1], lit: 0.25 }); grille(F, t, y - 0.7); } else F.window(t, y, 1.3, 1.3, o);
    for (const t of spread(0.6, N.len - 0.6, 5)) D.window(t, y, 1.3, 1.3, o);
  });
  for (const t of bays) {
    const y0 = 3 + FLOOR, B = bay(f, M, t - 1.75, t + 1.75, 0.85, 0.85), G = front(f, B.face);
    f.walls(B.ring, y0, EAVE - 0.25, BAY); f.slope(B.ring.map((v) => off(v, M.n, -0.7)), B.ring, y0 - 1.1, y0, BAND); p.prism(B.ring, EAVE - 0.25, EAVE - 0.1, ROOF);
    S.slice(1).forEach((y) => { f.band(B.ring, y - 0.22, y - 0.1, 0.05, BAND); G.window(B.face.len / 2, y, 1.55, 1.35, o); for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, y, 0.8, 1.35, { ...o, bars: [0, 0] }); });
  }
  // One small balcony in white sheet, and the roof windows: wide ones and narrow ones as in the photograph.
  for (const k of [3, 4]) { const B = bay(f, M, 7.7, 9.9, 0.8, 0.5); f.walls(B.ring, S[k] - 0.95, S[k] + 0.05, k === 4 ? WHITE : BAY); p.prism(B.ring, S[k] - 0.98, S[k] - 0.85, BAY); }
  for (const [t, w] of [[3.7, 2.8], [7.7, 1.4], [9.9, 1.4], [13.8, 2.8], [17.5, 1.4], [20.3, 1.4], [23.5, 1.4], [27.2, 2.8], [31, 1.4], [34.5, 2.8], [38.8, 1.4], [42.8, 2.8], [45.8, 1.4]]) roofWindow(f, M, t, EAVE + 0.55, w, 1.35, ROOF, { bars: [w > 2 ? 3 : 1, 0] });
  for (const t of spread(1.5, N.len - 1.5, 3)) roofWindow(f, N, t, EAVE + 0.55, 1.4, 1.35, ROOF);
  // Raised boxes across the ridge, vents and one chimney; soot below them.
  const SOOT = sheet('#666a61'), slopeY = (d) => EAVE + 2.5 + ((d - 1.2) * 3.5) / 6.7, P = (t, d, up) => { const [x, z] = off(at(M, t), M.n, -d); return [x, slopeY(d) + up, z]; };
  for (const t of [18.6, 37]) { const [x, z] = off(at(M, t), M.n, -5.6); f.block(x, z, ...M.n, 3.9, EAVE + 3.5, EAVE + 6.7, 0.02, ROOF); const q = [-1.95, 1.95].map((u) => at(M, t + u)), r = [off(q[0], M.n, -5.6), off(q[1], M.n, -5.6), off(q[1], M.n, -11.6), off(q[0], M.n, -11.6)]; f.walls(r, EAVE + 3.4, EAVE + 6.6, ROOF); p.prism(r, EAVE + 6.6, EAVE + 6.72, ROOF); }
  for (const [t, d, w, hex] of [[8.4, 5.6, 2.6, WHITE], [12.8, 5.2, 1.3, BAND], [30.3, 5.6, 1.6, WHITE], [9.5, 10, 2.6, ROOF], [33.5, 10, 1.6, ROOF]]) { const q = edge(off(at(M, t - w / 2), M.n, -d), off(at(M, t + w / 2), M.n, -d)), r = [q.a, q.b, off(q.b, M.n, -1.3), off(q.a, M.n, -1.3)]; f.walls(r, EAVE + 3, EAVE + 6.9, hex); f.band(r, EAVE + 6.7, EAVE + 6.9, 0.1, hex); p.prism(r, EAVE + 6.7, EAVE + 6.88, DARK); if (d < 6) for (const [u, v] of [[-0.55, 2.6], [0.1, 3.4], [0.62, 1.8]]) f.quad(SOOT, P(t + u * w - 0.22, d, 0.03), P(t + u * w + 0.22, d, 0.03), P(t + u * w + 0.16, d - v, 0.03), P(t + u * w - 0.16, d - v, 0.03), [M.n[0], 1.6, M.n[1]]); }
  // Street level: set-back shop fronts between brick piers, with dark canopies over two stretches.
  const glass = { ...o, frame: BAND, fw: 0.1, depth: 0.45 };
  for (const [a, b, n] of [[2.6, 12.4, 4], [23.6, 37.4, 5], [42, 47.4, 2]]) for (const t of spread(a, b, n)) shop(p, F, t, (b - a) / n - 0.6, 2.6, glass);
  for (const t of [14.6, 39.7]) door(p, F, t, 1.5, 2.5, { ...o, glass: OAK, bar: OAK, bars: [1, 1], frame: BAND, depth: 0.5 }); for (const t of [18, 21.4]) shop(p, F, t, 1.9, 2.6, glass);
  for (const [a, b] of [[2.4, 12.6], [23.4, 37.6]]) F.block((a + b) / 2, b - a, 2.68, 2.9, 0.95, DARK); for (const t of spread(0.8, N.len - 0.6, 5)) shop(p, D, t, 1.8, 2.6, glass);
  for (const t of [0.3, 12.8, 31, 48]) F.drain(t, -drop, EAVE - 0.2, BAND, 0.08); back(f, E, [2, 3], [1, ...S], { ...o, bars: [1, 0] });
}

/* ---------- the older corner house: a rendered front with balconies, a brick one with a turret at each end ---------- */
function turrets(p, f, drop) {
  const WALL = brick('#a17f74'), STRIPE = brick('#6f4f48'), TRIM = plaster('#bfaea4'), FOOT = granite('#8a807a'), ROOF = sheet('#8a9794'), CAP = sheet('#bcbfb4'), LANTERN = plaster('#cfccc0'), CHIM = brick('#a89a93');
  const EAVE = 20.5, G0 = 4.5, FLOOR = 3.95, S = [0, 1, 2, 3].map((k) => G0 + k * FLOOR + 0.9), T1 = 19, L0 = [2.3, 5.6, 8.7, 12, 15.5], L1 = [22.7, 25.1, 27.6, 30.3, 33];
  const E = shell(p, f, TURRETS, -drop, EAVE, [[1, 2.5], [5.6, 5.4]], { wall: WALL, foot: FOOT, footTop: G0 - 0.2, roof: ROOF, party: [3, 6], yard: [4, 5] }), [M, C, K] = E, F = front(f, M), o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.13, out: 0.05, depth: 0.2, lit: 0.42 };
  const H = front(f, C), D = front(f, K), strips = [0, 1, 2, 3].flatMap((k) => [G0 + k * FLOOR + 0.6, G0 + k * FLOOR + 2.45]);
  const win = (G, t, k, w = 1.15, h = 2.15) => { const y = S[k]; G.window(t, y, w, h, o); G.block(t, w + 0.4, y - 0.2, y - 0.06, 0.13, TRIM); };
  for (const e of [M, C, K]) { ledge(f, e, G0 - 0.25, G0, 0.2, TRIM); ledge(f, e, EAVE - 0.5, EAVE - 0.35, 0.14, TRIM); ledge(f, e, EAVE - 0.35, EAVE - 0.04, 0.36, TRIM); }
  // North half: pale strips between the windows, taller windows on the two middle floors, a broad balcony with a narrow one above.
  for (let k = 0; k < 4; k++) for (const t of L0) { win(F, t, k, k === 3 ? 1.5 : 1.35, k === 0 || k === 3 ? 2 : 2.6); if (k < 3) F.block(t, 1.7, S[k] + (k ? 2.8 : 2.2), S[k] + (k ? 2.97 : 2.38), 0.16, TRIM); }
  for (const t of [0.55, 3.95, 7.15, 10.35, 13.75, 17.1]) F.block(t, 0.6, G0, EAVE - 0.5, 0.1, TRIM); for (const y of [G0 + FLOOR - 0.22, G0 + 3 * FLOOR - 0.12]) F.block(8.8, 17.2, y, y + 0.22, 0.13, TRIM);
  rail(f, M, 8.7, S[0] - 0.75, 4.7, 1.2); rail(f, M, 8.7, S[1] - 0.55, 1.6, 1.1);
  for (const t of [2.1, 15.2]) { gable(f, M, t, EAVE, [[0, 1.75], [0.5, 1.45], [1, 0.95], [2.3, 0.95], [2.75, 0.6], [2.95, 0]], WALL, TRIM, ROOF, 2.5); F.window(t, EAVE + 0.6, 0.85, 1.5, { ...o, arch: true, proud: 0.03 }); }
  // South half: brick with dark lines, three balconies above each other over the house door.
  for (let k = 0; k < 4; k++) { for (const t of L1) win(F, t, k); if (k < 3) rail(f, M, 27.6, S[k] - 0.45, 1.65, 1.1); win(H, C.len / 2 + 0.6, k); for (const t of spread(1, K.len - 0.5, 8)) win(D, t, k); }
  for (const [G, a, b] of [[F, T1 + 1.8, M.len], [H, 0, C.len], [D, 0, K.len]]) G.lines(strips, 0.09, STRIPE, a, b);
  for (const t of [22.6, 25.1, 27.6, 31.3]) roofWindow(f, M, t, EAVE + 0.6, 1.25, 1.35, ROOF); roofWindow(f, C, C.len / 2 + 0.5, EAVE + 0.6, 1.2, 1.35, ROOF); for (const t of spread(2, K.len - 1, 6)) roofWindow(f, K, t, EAVE + 0.6, 1.25, 1.35, ROOF);
  // The turrets: from the first floor up through the eaves, a lantern with windows all round and a wide cap in pale sheet.
  const nose = [M.n[0] + C.n[0], M.n[1] + C.n[1]], nl = Math.hypot(...nose);
  for (const [[x, z], n] of [[off(at(M, T1), M.n, 0.1), M.n], [off(M.b, nose.map((v) => v / nl), -0.1), nose.map((v) => v / nl)]]) {
    const A = around(p, { x, z, n }, 12), r = 1.65, y = EAVE + 0.3;
    A.stack([[0.5, G0 - 1.5], [1.1, G0 - 1], [r, G0 - 0.2]], TRIM); f.walls(A.ring(r), G0 - 0.2, y, WALL); for (const [a, b, d] of [[G0 - 0.25, G0 + 0.1, 0.16], [EAVE - 0.4, EAVE - 0.1, 0.12]]) f.band(A.ring(r), a, b, d, TRIM); for (const s of strips) f.band(A.ring(r), s, s + 0.09, 0.015, STRIPE);
    A.stack([[r + 0.35, y - 0.25], [r + 0.35, y], [1.35, y + 0.75]], ROOF); f.walls(A.ring(1.3), y + 0.6, y + 2.6, LANTERN);
    A.faces(r, 0.4, (e) => { const G = front(f, e); for (const v of S) { G.window(e.len / 2, v, 0.6, 2, { ...o, bars: [0, 1], fw: 0.08 }); G.block(e.len / 2, 0.8, v - 0.18, v - 0.06, 0.1, TRIM); } });
    A.faces(1.3, -2, (e) => front(f, e).window(e.len / 2, y + 0.95, 0.42, 1.35, { ...o, frame: LANTERN, bars: [0, 1], fw: 0.06 }));
    const B = around(p, { x, z, n }, 8); f.band(B.ring(1.7), y + 2.45, y + 2.65, 0.12, CAP); B.stack([[1.95, y + 2.6], [1.72, y + 3], [1.25, y + 3.3], [0.75, y + 3.5], [0.6, y + 3.75], [0.66, y + 4.1], [0.5, y + 4.5], [0.18, y + 4.8], [0.07, y + 5.1], [0.05, y + 6]], CAP); p.ball(0.13, CAP, x, y + 5.5, z);
  }
  // Street level: wide shop windows in the north half, a gateway, small shops, the arched door under the balconies.
  const glass = { ...o, frame: TRIM, fw: 0.16, out: 0.07 }, gate = { ...o, glass: OAK, bar: OAK, bars: [1, 2], arch: true, fw: 0.28, out: 0.12 };
  for (const t of [3, 7.4, 11.8]) shop(p, F, t, 3.5, 3.7, glass); door(p, F, 15.7, 2.1, 3.6, gate); door(p, F, 27.6, 1.9, 3.6, gate); for (const t of [20.6, 23.4, 32.2]) shop(p, F, t, 2, 3.6, glass); for (const t of [25.6, 29.7]) F.window(t, 1.4, 0.9, 1.7, o);
  shop(p, H, C.len / 2 + 0.4, 2.6, 3.6, glass); for (const t of spread(0.8, K.len - 0.5, 7)) shop(p, D, t, 2.2, 3.6, glass);
  for (const [e, t, d, w] of [[M, 6.5, 5.4, 1.8], [M, 17.8, 7.6, 2], [M, 21.5, 5.2, 1.1], [M, 33, 5.8, 2], [K, 9, 5.6, 2], [K, 18, 5.6, 1.4]]) f.chimney(...off(at(e, t), e.n, -d), EAVE + 4, EAVE + 6.6, w, 0.9, CHIM);
  for (const t of [0.2, 17.25, 21]) F.drain(t, -drop, EAVE - 0.5, STRIPE, 0.12); D.drain(K.len - 0.3, -drop, EAVE - 0.5, STRIPE, 0.12); back(f, E, [4], [1.4, ...S], { ...o, frame: WALL });
  // The yard wall with its two round stair bays, which the map has too.
  const Y = E[5], G = front(f, Y), bays = [30.8 - 24.3, 30.8 - 15].map((z) => (z * Y.len) / 26.7); for (const t of [2.4, 10.1, 13, 19.6, 22.2, 25]) for (const y of [1.4, ...S]) G.window(t, y, 1.1, 1.65, { ...o, frame: WALL });
  for (const t of bays) { const [x, z] = at(Y, t), A = around(p, { x, z, n: Y.n }, 12); f.walls(A.ring(1.85), -drop, EAVE + 0.4, WALL); f.band(A.ring(1.85), EAVE + 0.2, EAVE + 0.4, 0.15, TRIM); A.stack([[2.05, EAVE + 0.4], [1.5, EAVE + 1.2], [0.5, EAVE + 1.8], [0.05, EAVE + 2.3]], CAP); A.faces(1.85, 0.9, (e) => S.forEach((y) => front(f, e).window(e.len / 2, y - 1.6, 0.6, 1.4, { ...o, frame: WALL, bars: [0, 1], fw: 0.06 }))); }
}

/* ---------- the third block: round stair towers, stacks of white balconies. Its walls stop where the slanted corner begins; distances along the two fronts count from
 * the point where their lines would meet ---------- */
function towers(p, f, drop) {
  const WALL = brick('#83594f'), FOOT = granite('#87827b'), ROOF = sheet('#787d80'), WORN = sheet('#686c6f'), LID = sheet('#b4b7b6'), LEDGE = plaster('#a8a39a'), CLOTH = flat('#a08a3f'), FLOOR = 2.95, G0 = 3.5, TOP = G0 + 6 * FLOOR, EAVE = TOP + 1.4, S = [0, 1, 2, 3, 4, 5].map((k) => G0 + k * FLOOR + 0.9);
  const E = shell(p, f, [[0, 0], ...TOWERS.slice(1), [3.1, -1.8]], -drop, EAVE, [[0.7, 0.7]], { wall: WALL, foot: FOOT, footTop: G0 - 0.4, roof: ROOF, party: [1, 4], yard: [2, 3] }), M = edge(TOWERS[0], TOWERS[1]), N = edge(TOWERS[5], TOWERS[0]), F = front(f, M), D = front(f, N), o = { frame: WHITE, bar: WHITE, bars: [1, 0], fw: 0.09, out: 0.04, depth: 0.14, lit: 0.42 };
  // The upper slopes come from the plan with its sharp corner, which lies under the pointed roof: the short slanted edge would turn over before the ridge.
  // They begin a little under the lowest step, and the party walls stand 2 cm out, over the rim of the lid that `shell` lays there.
  { const U = TOWERS.map((a, i) => edge(a, TOWERS[(i + 1) % 6])), party = (i) => i === 1 || i === 4, inset = (d) => inner(U, U.map((_, i) => (party(i) ? 0 : d))), lo = inset(0.6), hi = inset(6.7), V = ([x, z], y) => [x, y, z];
    U.forEach((e, i) => { const j = (i + 1) % 6, P = (q, y) => V(off(q, e.n, party(i) ? 0.02 : 0), y); f.quad(party(i) ? WALL : ROOF, P(lo[i], EAVE + 0.625), P(lo[j], EAVE + 0.625), P(hi[j], EAVE + 5.2), P(hi[i], EAVE + 5.2), [e.n[0], party(i) ? 0 : 0.7, e.n[1]]); }); p.prism(hi, EAVE + 5.15, EAVE + 5.2, ROOF); }
  for (const e of [E[0], E[5]]) { ledge(f, e, TOP, EAVE, 0.06, WHITE); ledge(f, e, EAVE - 0.16, EAVE, 0.4, LID); ledge(f, e, G0 + FLOOR - 0.12, G0 + FLOOR + 0.1, 0.16, LEDGE); }
  /** Balcony with a slanted white front, `k` = floor. */
  const bow = (t, k) => { const B = bay(f, M, t - 1.5, t + 1.5, 0.95, 0.6), y = G0 + k * FLOOR, r = B.ring; f.walls(r, y - 0.2, y + 0.95, WHITE); p.prism(r, y - 0.22, y - 0.12, WHITE); f.band(r, y + 0.87, y + 0.97, 0.04, WHITE); p.prism(p.grow(r, -0.12), y + 0.8, y + 0.9, LEDGE); };
  const bows = STAIRS.flatMap((t) => [t - 5.3, ...(t + 5.3 < M.len - 1.6 ? [t + 5.3] : [])]), pairs = [4.3, ...STAIRS.flatMap((t) => [t - 2.75, t + 2.75])].filter((t) => t < M.len - 1);
  for (const t of pairs) { S.forEach((y) => F.window(t, y, 1.25, 1.3, o)); for (const u of [-0.42, 0.42]) F.window(t + u, TOP + 0.32, 0.62, 0.62, { ...o, bars: [0, 0], frame: DARK, fw: 0.03, proud: 0.09 }); }
  for (const t of bows) {
    for (let k = 1; k < 6; k++) { F.block(t, 2.6, G0 + k * FLOOR - 0.1, G0 + (k + 1) * FLOOR - 0.25, 0.05, WHITE); bow(t, k); F.window(t, S[k] + 0.1, 2.15, 1.25, { ...o, bars: [2, 0], proud: 0.06 }); }
    F.block(t, 2.6, S[0] + 1.45, G0 + FLOOR - 0.23, 0.05, WHITE); F.block(t, 2.9, TOP - 0.18, TOP, 0.75, WHITE); F.window(t, S[0], 2.5, 1.25, { ...o, bars: [3, 0], fw: 0.2 }); for (const u of [-0.8, 0, 0.8]) if (Math.round(t) % 3) F.window(t + u, TOP + 0.32, 0.62, 0.62, { ...o, bars: [0, 0], frame: DARK, fw: 0.03, proud: 0.09 });
  }
  // The stair towers: plain brick, a pale ring on top, a low gabled box in sheet behind.
  const slopeY = (d) => EAVE + 0.7 + ((d - 0.7) * 4.5) / 6, W = (t, d, up) => { const [x, z] = off(at(M, t), M.n, -d); return [x, slopeY(d) + up, z]; };
  for (const t of STAIRS) {
    const c = stair(M, t), A = around(p, c, 20), h = EAVE + 2.7, y = p.ground(...at(M, t)); f.walls(A.ring(R), -drop, y + 0.5, LEDGE); f.walls(A.ring(R), y + 0.5, h, WALL); f.band(A.ring(R), h - 0.22, h, 0.1, LID); A.stack([[R + 0.02, h - 0.04], [R - 0.3, h - 0.03], [0.1, h + 0.5]], ROOF);
    const a = off(at(M, t - 2.3), M.n, -0.5), b = off(at(M, t + 2.3), M.n, -0.5), a1 = off(a, M.n, -4.4), b1 = off(b, M.n, -4.4), m = off(at(M, t), M.n, -0.35), m1 = off(m, M.n, -5.6), Y = (q, v) => [q[0], v, q[1]]; f.walls([a, b, b1, a1], EAVE, h - 0.35, ROOF);
    f.tri(ROOF, Y(a, h - 0.35), Y(b, h - 0.35), Y(m, h + 0.95), [M.n[0], 0, M.n[1]]); f.quad(ROOF, Y(a, h - 0.35), Y(m, h + 0.95), Y(m1, h + 0.95), Y(a1, h - 0.35), [M.n[1], 1.8, -M.n[0]].map((v, i) => (i === 1 ? v : v * Math.sign((a[0] - b[0]) * M.n[1] - (a[1] - b[1]) * M.n[0])))); f.quad(ROOF, Y(b, h - 0.35), Y(m, h + 0.95), Y(m1, h + 0.95), Y(b1, h - 0.35), [M.n[1], 1.8, -M.n[0]].map((v, i) => (i === 1 ? v : -v * Math.sign((a[0] - b[0]) * M.n[1] - (a[1] - b[1]) * M.n[0]))));
  }
  // Worn strips running down from the ridge between the seams.
  for (const [t0, n] of [[15.4, 9], [24.2, 3], [29.8, 5], [39.4, 3], [44.6, 11], [59, 6]]) for (let i = 0; i < n; i++) { const v = Math.abs(Math.sin((t0 + i) * 12.9898) * 43758.5453) % 1, w = Math.abs(Math.sin((t0 + i) * 78.233) * 9631.17) % 1, t = t0 + i * 0.62, d1 = 6.55 - w * w * 2.2, d0 = Math.max(1.2, d1 - 1 - v * 4.4); f.quad(WORN, W(t - 0.24, d1, 0.02), W(t + 0.24, d1, 0.02), W(t + 0.12 + v * 0.12, d0, 0.02), W(t - 0.2 + w * 0.1, d0, 0.02), [M.n[0], 1.3, M.n[1]]); }
  // The white corner towards Frigångsgatan, on the slant of the map's outline, under a small pointed roof.
  const Q = [[3.1, -1.8], [2.6, -2.9], [-0.6, -1.1], [0, 0], [2.6, 1.6]], X = Q.map((a, i) => edge(a, Q[(i + 1) % 5])), nose = front(f, X[1]), tip = [1.5, -0.6];
  f.walls(Q, -drop, G0 - 0.4, FOOT); f.walls(Q, G0 - 0.4, EAVE, WALL); for (const [k, y] of S.entries()) { f.band(Q, y - (k ? FLOOR - 1.5 : 1.05), y - 0.12, 0.1, WHITE); nose.window(X[1].len / 2, y, 2.9, 1.3, { ...o, bars: [3, 0] }); } f.band(Q, TOP - 0.4, EAVE, 0.08, WHITE); nose.window(X[1].len / 2, TOP + 0.32, 2.7, 0.62, { ...o, bars: [3, 0], frame: DARK, fw: 0.03, proud: 0.11 });
  { const lip = inner(X, X.map(() => -0.35)); lip.forEach((a, i) => { const b = lip[(i + 1) % 5]; f.tri(ROOF, [a[0], EAVE, a[1]], [b[0], EAVE, b[1]], [tip[0], EAVE + 2.3, tip[1]], [X[i].n[0], 1, X[i].n[1]]); const c = Q[i], d = Q[(i + 1) % 5]; f.quad(LID, [a[0], EAVE, a[1]], [b[0], EAVE, b[1]], [d[0], EAVE, d[1]], [c[0], EAVE, c[1]], [0, -1, 0]); }); }
  for (const t of spread(1, N.len - 3.6, 4)) { S.forEach((y) => D.window(t, y, 1.25, 1.3, o)); for (const u of [-0.42, 0.42]) D.window(t + u, TOP + 0.32, 0.62, 0.62, { ...o, bars: [0, 0], frame: DARK, fw: 0.03, proud: 0.09 }); }
  // Street level follows the hill: shop fronts under a flat canopy, a door beside each tower.
  const glass = { ...o, frame: LEDGE, fw: 0.14 }, gl = (t) => p.ground(...at(M, t)), top = (t) => Math.min(G0 - 0.6, gl(t) + 3.1);
  for (const t of STAIRS) { door(p, F, t + 2.9, 1.3, top(t + 2.9) - 0.3, { ...o, glass: OAK, bar: OAK, bars: [1, 1], frame: LEDGE, fw: 0.2, out: 0.1 }); }
  STAIRS.forEach((t, i) => { const a = i ? STAIRS[i - 1] + 4.2 : 3.2, b = t - 2; for (const u of spread(a, b, 3)) shop(p, F, u, (b - a) / 3 - 0.5, top(u), glass); const c = (a + b) / 2, y = Math.min(top(a), top(b)) + 0.12; F.block(c, b - a, y, y + 0.26, 0.9, i === 1 ? CLOTH : DARK); });
  { const a = STAIRS[3] + 4.4; for (const u of spread(a, M.len - 0.6, 2)) shop(p, F, u, 2.2, top(u), glass); } for (const t of spread(1, N.len - 3.6, 4)) shop(p, D, t, 1.9, G0 - 0.6, glass); shop(p, nose, X[1].len / 2, 2.5, G0 - 0.6, glass);
  for (const t of [2.75, ...STAIRS.slice(0, 3).map((s) => s + 7.2), M.len - 0.3]) F.drain(t, -drop, EAVE - 0.2, PIPE, 0.08); back(f, E, [2, 3], [0.6, ...S], { ...o });
}
