// Haga's first block along Linnégatan, south of the corner house on Järntorget: the two brick houses that O. A. Burman built in 1893.
// Known from the city museum's programme for Haga: year, builder, five floors, pale yellow brick, fields of ceramic tiles in several colours.
// Read off one photograph from the air (the city guide's page on Linnégatan): the order of windows, bands, awnings, dormers and roofs, the glazed
// bay, the cut corner in plaster. Distances along the fronts are scaled by the widths on the map. The eaves are from the city's base map (22.6 m over the sea at the cut
// corner, 21.8 to 22.4 m on the yard). Guesses: how the floors share that height, exact colours
// (the photo is edited warm, and there the corner house is pinker than "pale yellow"), the pattern of the tiles, the shops, the doors, the yards.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { LIT } from './facade.js';
import { front, spread } from './haga-corners.js';
import { shop } from './haga-linne.js';
import { back, door, inner, shell } from './linne-east.js';
import { bay, edge, ledge, off, rail } from './linne-row.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const OAK = wood('#4d3529'), DARK = flat('#23262a'), SASH = flat('#4b3b34'), RED = sheet('#8c4f47'), PALE = sheet('#c9cbc8'), YARD = plaster('#d9c795'), CHIM = brick('#a07565'), PIPE = flat('#a9a59c');
// A colour keeps one surface for the whole game (paint), so SASH is a shade that no other file has.
const TILES = ['#758a7e', '#b0905f', '#8b5c4e'].map(flat);

// Every plan starts at the front's north end and runs south along the street, then round the back. The middle house takes in its part of the yard,
// which the map draws as a house of its own.
const MIDDLE = [[0, 0], [-5.1, 16.3], [7.5, 20.4], [10, 14.1], [13.2, 12.1], [15.6, 5.8], [12, 3.9]];
const CORNER = [[0, 0], [-8.8, 28], [-6.4, 30.7], [24.1, 24.7], [21.8, 14.9], [18, 14.3], [10.6, 15.7], [7.5, 17.4], [11, 3.6]];

const BAY = [11.6, 13.1], ROUND = 1.5; // the middle house's stair bay stands outside every outline on the map, so it needs a collider of its own

export default [
  { name: 'Haga, middle house of the first block', at: [-851, 884.5], also: [[-841, 882.5]], origin: [-854.7, 874.3], heading: 0, door: [-3, 8.5], build: middle, solids: [Array.from({ length: 10 }, (_, i) => [BAY[0] + Math.cos((i / 5) * Math.PI) * ROUND, BAY[1] + Math.sin((i / 5) * Math.PI) * ROUND])] },
  { name: 'Haga, corner house with white dormers', at: [-858, 906], origin: [-859.8, 890.6], heading: 0, door: [-5, 14], build: corner },
];

const EAVE = 19.8, SHOPS = 4.1, S = [0, 1, 2, 3].map((k) => 5 + k * 3.7); // eaves, top of the shop storey, window sills

/** Dormer under a pointed roof, its front `set` metres behind the wall: width, height to its eaves, height of its gable. */
const pointed = (f, e, t, y, set, [w, h, rise], deep, hex, o) => f.dormer(...off(at(e, t), e.n, -set), ...e.n, y, w, h, deep, hex, hex, { rise, trim: 0.45, frame: hex, bar: SASH, depth: 0.1, lit: 0.35, ...o });
/** A field of small square tiles in three colours, middle at distance t, between y0 and y1. */
function tiles(f, e, t, w, y0, y1, trim) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], q = (hex, a, b, c, d, o) => f.quad(hex, P(a, c, o), P(b, c, o), P(b, d, o), P(a, d, o), N), n = Math.round(w / (y1 - y0)), s = w / n;
  q(trim, -w / 2 - 0.08, w / 2 + 0.08, y0 - 0.08, y1 + 0.08, 0.03);
  for (let i = 0; i < n; i++) q(TILES[(i + Math.round(t)) % 3], -w / 2 + i * s + 0.03, -w / 2 + (i + 1) * s - 0.03, y0, y1, 0.045);
}
/** Round stair bay on a yard wall under a red cap. */
function stairs(p, f, [x, z], n, r, drop) {
  const A = around(p, { x, z, n }, 12); f.walls(A.ring(r), -drop, EAVE + 0.3, YARD); A.stack([[r + 0.25, EAVE + 0.2], [r + 0.25, EAVE + 0.4], [0.05, EAVE + 1.7]], RED);
  A.faces(r, 0.8, (e) => S.forEach((y) => front(f, e).window(e.len / 2, y - 1.6, 0.6, 1.4, { frame: YARD, bar: SASH, bars: [0, 1], fw: 0.05, out: 0.02, depth: 0 })));
}

/* ---------- the middle house (its wall 5 is a fire wall without windows): pale piers from the shops to the eaves, tiles under the windows, a glazed bay, red dormers at the eaves ---------- */
function middle(p, f, drop) {
  const WALL = brick('#cfc19d'), TRIM = plaster('#d8d3c3'), FOOT = plaster('#c8c4ba');
  const E = shell(p, f, MIDDLE, -drop, EAVE, [[3.9, 3.5]], { wall: WALL, side: YARD, foot: FOOT, footTop: SHOPS, roof: RED, party: [1, 5, 6], yard: [2, 3, 4] }), M = E[0], F = front(f, M);
  const o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.1, out: 0.04, depth: 0.2, lit: 0.42 }, cols = spread(0.5, M.len - 0.5, 8), pitch = cols[1] - cols[0], held = cols.slice(4, 6), mid = (held[0] + held[1]) / 2;
  for (const [y0, y1, d] of [[SHOPS, SHOPS + 0.25, 0.2], [S[3] - 0.75, S[3] - 0.5, 0.18], [EAVE - 0.5, EAVE - 0.05, 0.3]]) ledge(f, M, y0, y1, d, TRIM);
  for (let i = 0; i <= 8; i++) F.block(cols[0] + (i - 0.5) * pitch, 0.42, SHOPS + 0.25, EAVE - 0.5, 0.1, TRIM);
  S.forEach((y, k) => { for (const t of cols) { if (k || !held.includes(t)) F.window(t, y, 1.1, 2.25, { ...o, arch: k === 3 ? true : undefined }); if (k === 2 || (k === 1 && !held.includes(t))) tiles(f, M, t, 1.2, y - 0.72, y - 0.32, TRIM); } });
  // The bay on the first floor: glass all round under a sloping sheet roof.
  const B = bay(f, M, mid - 1.75, mid + 1.75, 1.05, 0.55), y0 = SHOPS + 0.45, y1 = S[0] + 2.2;
  f.walls(B.ring, y0, y1, TRIM); f.slope(B.ring.map((v) => off(v, M.n, -0.6)), B.ring, y0 - 0.8, y0, TRIM); f.slope(p.grow(B.ring, 0.12), B.ring.map((v) => off(v, M.n, -1)), y1, y1 + 0.95, PALE);
  front(f, B.face).window(B.face.len / 2, y0 + 0.6, 2, y1 - y0 - 0.8, { ...o, bars: [2, 1] }); for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, y0 + 0.6, e.len - 0.3, y1 - y0 - 0.8, { ...o, bars: [0, 1] });
  for (const t of spread(0.8, M.len - 0.8, 4)) pointed(f, M, t, EAVE - 0.05, 0, [2.4, 2.1, 1], 4, RED, { bars: [2, 1] });
  // Street level: three wide shop fronts under dark red awnings; passages.js cuts the way into the yard south of them.
  const glass = { ...o, frame: FOOT, fw: 0.14, depth: 0.25 };
  for (const t of [2.5, 6.7, 10.9]) { shop(p, F, t, 3.3, 3.3, glass); awning(f, at(M, t), M.n, 3.7, 2.75, 3.6, 1.3, flat('#5b2a29')); }
  back(f, E, [2, 4], [1.3, ...S], { frame: YARD }); stairs(p, f, BAY, E[3].n, ROUND, drop);
  for (const [t, d] of [[1.1, 5.2], [M.len - 1.1, 5.2], [9, 6.5]]) f.chimney(...off(at(M, t), M.n, -d), EAVE + 3.4, EAVE + 5.3, 0.9, 1.3, CHIM);
  F.drain(0.15, -drop, EAVE - 0.5, PIPE);
}

/* ---------- the corner house: brick with pale bands, arched windows on the second floor, white sheet and white dormers over both streets ---------- */
function corner(p, f, drop) {
  const WALL = brick('#c8ab95'), BAND = plaster('#dcc6ae'), FOOT = plaster('#d5ccbb'), CUT = plaster('#d9bf8c'), JOINT = flat('#8d7552'), LEDGE = sheet('#84483f');
  const E = shell(p, f, CORNER, -drop, EAVE, [[1, 2.5], [3.1, 3.9]], { wall: WALL, side: YARD, foot: FOOT, footTop: SHOPS, roof: RED, party: [3, 8], yard: [4, 5, 6, 7] }), [M, C, K] = E, F = front(f, M), G = front(f, C), D = front(f, K);
  // White sheet over the steep lower slope towards the streets, laid on the red.
  const ring = (d) => inner(E, E.map((_, i) => (i === 3 || i === 8 ? 0 : d))), r0 = ring(-0.5), r1 = ring(0.95), V = ([x, z], y) => [x, y, z];
  for (const i of [0, 1, 2]) f.quad(PALE, V(r0[i], EAVE + 0.02), V(r0[i + 1], EAVE + 0.02), V(r1[i + 1], EAVE + 2.55), V(r1[i], EAVE + 2.55), [E[i].n[0], 0.7, E[i].n[1]]);
  f.quad(CUT, V(off(C.a, C.n, 0.02), SHOPS), V(off(C.b, C.n, 0.02), SHOPS), V(off(C.b, C.n, 0.02), EAVE), V(off(C.a, C.n, 0.02), EAVE), [C.n[0], 0, C.n[1]]);
  for (const e of [M, C, K]) { ledge(f, e, SHOPS - 0.05, SHOPS + 0.18, 0.4, LEDGE); ledge(f, e, S[3] - 0.7, S[3] - 0.45, 0.16, BAND); ledge(f, e, EAVE - 0.6, EAVE - 0.35, 0.16, BAND); ledge(f, e, EAVE - 0.3, EAVE - 0.03, 0.5, PALE); }
  const o = { frame: BAND, bar: SASH, bars: [1, 1], fw: 0.08, out: 0.04, depth: 0.22, lit: 0.42 }, H = [2.1, 2.5, 2.1, 2.05], win = (Q, t, k, w = 1.15) => Q.window(t, S[k], w, H[k], { ...o, arch: k === 1 });
  const cols = [spread(0.5, M.len - 0.3, 10), spread(0.3, K.len - 0.5, 11)];
  [[F, M], [D, K]].forEach(([Q, e], j) => {
    for (const t of cols[j]) for (let k = 0; k < 4; k++) { win(Q, t, k); if (k === 2) tiles(f, e, t, 1.2, S[2] - 0.62, S[2] - 0.24, BAND); }
    Q.lines([S[0] - 0.35, S[0] + 1.2, S[1] - 0.5, S[1] + 1.55, S[2] + 1.2, S[3] + 1.2], 0.16, BAND);
  });
  for (let k = 0; k < 4; k++) win(G, C.len / 2, k, 1.2); G.lines(Array.from({ length: 19 }, (_, i) => SHOPS + 0.75 + i * 0.78), 0.05, JOINT, 0.05, C.len - 0.05, 0.035);
  for (const k of [0, 1]) rail(f, C, C.len / 2, S[k] - 0.15, 0.95, 0.75);
  // Pointed dormers in the white sheet: every other window on Linnégatan, the western two thirds of the side street, a wider one over the corner.
  const small = [1.45, 1.5, 0.8];
  for (const t of cols[0].filter((_, i) => i % 2)) pointed(f, M, t, EAVE + 0.4, -0.2, small, 2.4, PALE); for (const t of [0, 2, 4, 6].map((i) => cols[1][i])) pointed(f, K, t, EAVE + 0.4, -0.2, small, 2.4, PALE);
  pointed(f, C, C.len / 2, EAVE + 0.1, -0.3, [2.1, 2.2, 1.5], 3, PALE, { bars: [2, 1] });
  // Street level: black awnings on the north half, the way into the yard (passages.js), wide panes towards the corner, the shop door in the cut corner. The side street has a way in too.
  const glass = { ...o, frame: FOOT, fw: 0.14, depth: 0.25 }, BLACK = flat('#1f2023');
  for (const t of [1.9, 5.2, 8.5, 11.8]) { shop(p, F, t, 2.5, 3.2, glass); awning(f, at(M, t), M.n, 2.8, 2.7, 3.5, 1.2, BLACK); }
  for (const t of [21.5, 24.5, 27.5]) shop(p, F, t, 2.4, 3.3, glass); door(p, F, 18.7, 1.6, 3.2, { ...o, frame: FOOT, fw: 0.2, arch: true });
  door(p, G, C.len / 2, 1.5, 3.1, { ...o, frame: FOOT, glass: LIT }); for (const t of spread(0.6, 22.8, 6)) shop(p, D, t, 2.4, 3.3, glass); for (const t of [27.2, 29.6]) shop(p, D, t, 1.9, 3.3, glass);
  const Y = E[7]; back(f, E, [4, 5, 6], [1.3, ...S], { frame: YARD }); stairs(p, f, off(at(Y, Y.len - 2.2), Y.n, 0.1), Y.n, 1.6, drop);
  for (const t of spread(0.3, Y.len - 4, 3)) for (const y of [1.3, ...S]) front(f, Y).window(t, y, 1.05, 1.65, { frame: YARD, fw: 0.06, out: 0.02, depth: 0 });
  for (const [e, t, d] of [[M, 0.7, 5], [M, 14, 6], [K, 8, 5.4], [K, 20, 5.4]]) f.chimney(...off(at(e, t), e.n, -d), EAVE + 3.4, EAVE + 5.3, 1.2, 0.9, CHIM);
  F.drain(M.len - 0.25, -drop, EAVE - 0.6, PIPE); D.drain(0.25, -drop, EAVE - 0.6, PIPE); D.drain(K.len - 0.3, -drop, EAVE - 0.6, PIPE);
}
