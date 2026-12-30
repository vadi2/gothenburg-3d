// Linnégatan 42 to 52, the east side between Djupedalsgatan and Majorsgatan: a brick house with a pointed gable, one with its whole front in
// limestone, a corner house with an onion dome, and one in pale brick with stepped gables.
// Read off the city museum's black and white photographs: the order of windows, gables, balconies, the tower, the dome. Heights are scaled in them by
// the widths on the map. Guesses: which outline is which number, all of no. 42 but its brick, every colour of nos. 48, 50 and 52 beyond "limestone"
// and "pale brick", what trees hide of the lower floors, the shop windows, and all
// yards. The house door of no. 44 is left out: the map's footpath goes through the house right beside it, and the passage takes its place. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { bay, curve, edge, gable, ledge, off, plate, rail } from './linne-row.js';
import { corbels } from './masonry.js';
import { shrub } from './planters.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const RED = sheet('#8c4f47'), OAK = wood('#5a3a2a'), IRON = flat('#26282a'), DARK = flat('#17181b'), CHIMNEY = brick('#8d6a5e'), PIPE = flat('#4a4442'), WHITE = plaster('#d9d6cc'), UP = [0, 1, 0];

// Every plan starts at the front's north end and runs south along the street, then round the back.
const P42 = [[0, 0], [3.5, 15.7], [15.8, 13.1], [12.7, -3]], P44 = [[0, 0], [7.2, 31.2], [19.4, 28.5], [12.3, -2.6]], P48 = [[0, 0], [3.4, 15.8], [16.5, 13], [13, -2.8]];
const P50 = [[0, 0], [5.95, 27.24], [28.9, 22.3], [26.4, 10.8], [15.6, 13.1], [13.1, -2.8]], P52 = [[0.27, 1.78], [4.1, 27.7], [16.6, 25.85], [14.25, 10], [25.2, 7.9], [22.9, -4.6], [1.77, -0.35]];
/** Garden walls in front of a house, `d` out from it: pieces [from, to] along the front. */
const plot = (ring, d, pieces) => { const e = edge(ring[0], ring[1]); return pieces.map(([a, b]) => ({ a: off(at(e, a), e.n, d), b: off(at(e, b), e.n, d), n: e.n })); };
const G44 = plot(P44, 3, [[1, 13.3], [18.4, 20.4]]), G48 = plot(P48, 3, [[0.4, 8.6]]), G50 = plot(P50, 3, [[0.4, 8.4], [11, 21]]);
const solids = (walls) => walls.map(({ a, b, n }) => [a, b, off(b, n, -0.4), off(a, n, -0.4)]);

export default [
  { name: 'Linnégatan 42', at: [-845, 1395], origin: [-853.1, 1389.3], heading: 0, door: [1.7, 7.8], build: no42, fine: true },
  { name: 'Linnégatan 44', at: [-841, 1418], origin: [-849.6, 1405], heading: 0, door: [3.2, 13.84], build: no44, fine: true, solids: solids(G44) },
  { name: 'Linnégatan 48', at: [-835, 1443], origin: [-842.4, 1436.2], heading: 0, door: [2.1, 9.7], build: no48, fine: true, solids: solids(G48) },
  { name: 'Linnégatan 50', at: [-830, 1465], origin: [-839, 1452], heading: 0, door: [2, 9.5], build: no50, fine: true, solids: solids(G50) },
  { name: 'Linnégatan 52', at: [-820, 1503], origin: [-829.4, 1496.9], heading: 0, door: [2, 13], build: no52, fine: true },
];

const round = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
/** The plan with each wall moved in by its own distance (negative: out). */
export function inner(E, d) {
  return E.map((e, i) => {
    const q = E[(i + E.length - 1) % E.length], c = q.n[0] * e.n[1] - q.n[1] * e.n[0], a = q.a[0] * q.n[0] + q.a[1] * q.n[1] - d[(i + E.length - 1) % E.length], b = e.a[0] * e.n[0] + e.a[1] * e.n[1] - d[i];
    return [(a * e.n[1] - b * q.n[1]) / c, (q.n[0] * b - e.n[0] * a) / c];
  });
}
/** Walls and a roof in steps [inset, height above the eaves], `top` = colour of its flat top; walls numbered in `party` stand against a neighbour and go straight up. */
export function shell(p, f, plan, y0, eave, steps, { wall, side = wall, foot, footTop = y0, roof, top: cover = roof, party = [], over = 0.45, yard = [] }) {
  const E = round(plan), V = ([x, z], y) => [x, y, z], own = (d) => E.map((_, i) => (party.includes(i) ? 0 : d));
  E.forEach((e, i) => { const h = yard.includes(i) || party.includes(i) ? side : wall, n = [e.n[0], 0, e.n[1]], q = (hex, a, b) => f.quad(hex, V(e.a, a), V(e.b, a), V(e.b, b), V(e.a, b), n); if (foot) q(foot, y0, footTop); q(h, foot ? footTop : y0, eave); });
  let low = inner(E, own(-over)), h = 0;
  for (const [d, up] of steps) {
    const top = inner(E, own(d));
    E.forEach((e, i) => { const j = (i + 1) % E.length, gone = party.includes(i); f.quad(gone ? side : roof, V(low[i], eave + h), V(low[j], eave + h), V(top[j], eave + up), V(top[i], eave + up), [e.n[0], gone ? 0 : 0.7, e.n[1]]); });
    low = top; h = up;
  }
  p.prism(low, eave + h - 0.05, eave + h, roof, cover); f.band(inner(E, own(0)), eave - 0.12, eave, over, roof);
  return E;
}
/** Rows of plain windows on yard walls. */
export const back = (f, E, list, sills, o) => { for (const i of list) for (const y of sills) f.row(E[i], Math.max(1, Math.round(E[i].len / 2.9)), y, 1.05, 1.65, { fw: 0.06, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0, ...o }); };
/** Street level: from `top` down to wherever the pavement leaves room. */
export const low = (p, e, t, y = 0.5) => Math.max(y, p.ground(...at(e, t)) + 0.4);
export const door = (p, F, t, w, top, o) => { const y = p.ground(...off(at(F.e, t), F.e.n, 0.6)) + 0.12; F.window(t, y, w, top - y, { glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], ...o }); F.block(t, w + 0.7, y - 0.9, y - 0.005, 0.9, granite('#8b8680')); };
/** Low walls round the front gardens, with capped posts, and bushes behind them. */
function garden(p, f, walls, hex, cap, seed) {
  walls.forEach(({ a, b, n }, w) => {
    const e = edge(a, b), k = Math.max(1, Math.round(e.len / 2.6)), M = (t, d) => off(at(e, t), n, d), g = (t) => p.ground(...at(e, t));
    const post = (t) => { const [x, z] = M(t, -0.2), y = g(t); f.walls([[x - 0.24, z - 0.24], [x + 0.24, z - 0.24], [x + 0.24, z + 0.24], [x - 0.24, z + 0.24]], y - 0.8, y + 1.02, hex); p.box(0.6, 0.16, 0.6, cap, x, y + 1.1, z); };
    for (let i = 0; i < k; i++) {
      const t0 = (e.len * i) / k, t1 = (e.len * (i + 1)) / k, top = Math.max(g(t0), g(t1)) + 0.55, r = [M(t0, 0), M(t1, 0), M(t1, -0.4), M(t0, -0.4)], c = [M(t0, 0.05), M(t1, 0.05), M(t1, -0.45), M(t0, -0.45)];
      f.walls(r, top - 1.9, top, hex); f.walls(c, top, top + 0.09, cap); f.quad(cap, ...c.map(([x, z]) => [x, top + 0.09, z]), UP);
      for (let j = 0; j < 2; j++) { const v = Math.abs(Math.sin(seed + w * 31 + i * 7.3 + j * 12.9)), [x, z] = M(t0 + (t1 - t0) * ((j + 0.3 + v * 0.4) / 2), -1 - v * 0.7); if (v > 0.12) shrub(f, [x, p.ground(x, z) - 0.05, z], 0.7 + v * 0.9, 0.45 + v * 0.3, [0, 3, 2, 0][(w + i + j) % 4], seed + w * 100 + i * 10 + j); }
    }
    post(0); post(e.len);
    for (const t of [0.2, e.len - 0.2]) { const q = edge(M(t, 0), M(t, -2.6)), y = g(t); f.block(...at(q, 1.5), ...q.n, 2.2, y - 0.8, y + 0.6, 0.18, hex); f.block(...at(q, 1.5), -q.n[0], -q.n[1], 2.2, y - 0.8, y + 0.6, 0.18, hex); }
  });
}

/* ---------- 42 and 44: brown-red brick of 1912, broken roof of red sheet; tiles only on 44's steep slope to the street ---------- */
const BRICK = brick('#80655b'), RED_ROOF = sheet('#8a4a44'), TILES = paint('#b06a3d', 'tile'), PANE = flat('#d8d3c6'), LEAD = sheet('#6f625c'), STOREY = 3.4, SILLS = [1, 2, 3, 4].map((k) => k * STOREY + 0.95);
const small = { frame: BRICK, bar: PANE, bars: [2, 3], fw: 0.07, out: 0.02, depth: 0.24, lit: 0.42 };
/** Box-shaped roof window under a flat sheet lid. */
const box = (f, F, t, y, inset, w = 1.7, h = 1.75) => { const [x, z] = off(at(F.e, t), F.e.n, -inset); f.dormer(x, z, ...F.e.n, y, w, h, 1.8, LEAD, LEAD, { rise: 0.12, bar: PANE, frame: LEAD, bars: [2, 2], trim: 0.35, sill: 0.3 }); };
function brown(p, f, drop, plan, wing) {
  const o = { wall: BRICK, roof: RED_ROOF, foot: BRICK, footTop: 1, party: [1, 3], yard: [2] }, E = shell(p, f, plan, -drop, 16, [[1.5, 3.9], [6.25, 7.2]], o), F = front(f, E[0]);
  back(f, E, [2], [1.4, ...SILLS], small); for (const q of wing) { const W = shell(p, f, q, -drop, 13, [[3.35, 2.4]], { ...o, party: [], side: brick('#8f7468') }); back(f, W, [0, 1, 2], [1.4, ...SILLS.slice(0, 3)], small); }
  ledge(f, E[0], 3.55, 3.75, 0.09, BRICK); ledge(f, E[0], 15.5, 15.72, 0.14, BRICK); ledge(f, E[0], 15.72, 15.95, 0.34, LEAD);
  return { E, F, M: E[0] };
}
function no42(p, f, drop) {
  const { F, M } = brown(p, f, drop, P42, [[[32.4, 2.7], [14.4, 6.2], [15.8, 13.1], [33.7, 9.4]]]), B = bay(f, M, 6.1, 10, 0.55), G = front(f, B.face);
  f.walls(B.ring, 3.7, 13.3, BRICK); f.slope(B.ring, B.ring.map((v, i) => (i === 1 || i === 2 ? off(v, M.n, -0.5) : v)), 13.3, 13.8, LEAD); corbels(f, B.face, 3.7, BRICK, { pitch: 0.55, w: 0.25, h: 0.35, d: 0.3 });
  SILLS.forEach((y, k) => { for (const t of [1.6, 4.4, 11.8, 14.5]) F.window(t, y, 1.5, 1.75, small); if (k < 3) for (const s of [-1.05, 0, 1.05]) G.window(1.95 + s, y, 0.8, 1.75, { ...small, bars: [1, 3] }); else F.window(8.05, y, 1.7, 1.75, small); });
  for (const t of [1.7, 4.6, 11.6, 14.4]) { const y = low(p, M, t, 0.3); F.window(t, y, 1.8, 3.1 - y, { ...small, arch: true, lit: 0.85, bars: [2, 1] }); } door(p, F, 8.05, 1.6, 3.1, { ...small, frame: granite('#7f7a74'), fw: 0.25, out: 0.1, arch: true, glass: OAK, bar: OAK, bars: [1, 2] });
  for (const t of [2.9, 8.05, 13.2]) box(f, F, t, 16.9, 0); for (const t of [2.9, 13.2]) box(f, F, t, 20.1, 1.7, 1.3, 1.1);
  for (const [t, b] of [[0.8, 5], [15, 5.6]]) f.chimney(...off(at(M, t), M.n, -b), 21, 24.6, 1.9, 0.8, CHIMNEY); for (const t of [0.25, 15.8]) F.drain(t, -drop, 15.6, PIPE, 0.1);
}
function no44(p, f, drop) {
  const { F, M } = brown(p, f, drop, P44, [[[30.2, -6.3], [12.3, -2.6], [13.5, 4.2], [31.6, 0.7]], [[17.9, 28.8], [36.6, 24.8], [35.4, 18.8], [16.5, 22.4]]]), c = 16, N = [M.n[0], 0, M.n[1]];
  { const V = (e, d, y) => { const [x, z] = off(e, M.n, d); return [x, y, z]; }; f.quad(TILES, V(M.a, 0.5, 16.05), V(M.b, 0.5, 16.05), V(M.b, -1.46, 19.96), V(M.a, -1.46, 19.96), [N[0], 0.5, N[2]]); } // tiles on the steep slope to the street, sheet above
  for (const s of [-1, 1]) { // the two flat bays with three narrow windows on each floor
    const B = bay(f, M, c + s * 12.4 - 1.7, c + s * 12.4 + 1.7, 0.5), G = front(f, B.face); f.walls(B.ring, 3.8, 13.2, BRICK); f.slope(B.ring, B.ring.map((v, i) => (i === 1 || i === 2 ? off(v, M.n, -0.45) : v)), 13.2, 13.7, LEAD); corbels(f, B.face, 3.8, BRICK, { pitch: 0.55, w: 0.25, h: 0.35, d: 0.3 });
    for (const y of SILLS.slice(0, 3)) for (const u of [-1, 0, 1]) G.window(1.7 + u, y, 0.72, 1.75, { ...small, bars: [1, 3] });
    F.window(c + s * 12.4, SILLS[3], 1.6, 1.75, small);
  }
  SILLS.forEach((y, k) => { for (const u of [-15.1, -9, -5.5, 5.5, 9, 15.1]) F.window(c + u, y, Math.abs(u) > 15 ? 1.1 : 1.65, 1.75, small); for (const u of [-1.8, 1.8]) F.window(c + u, y, 1.7, k === 3 ? 2.15 : 1.75, { ...small, arch: k === 3, bars: [2, 3] }); });
  for (const u of [-3.65, 3.65]) F.block(c + u, 0.5, 3.75, 16, 0.07, BRICK);
  gable(f, M, c, 16, [[0, 4.1], [0.35, 4.1], [8.3, 0.16], [8.5, 0]], BRICK, BRICK, RED_ROOF, 6);
  for (const u of [-2.25, -0.78, 0.78, 2.25]) F.window(c + u, 16.7, 0.8, 1.55, { ...small, arch: true, bars: [1, 2], proud: 0.03 }); F.window(c, 20.6, 0.9, 1, { ...small, arch: true, bars: [1, 1], proud: 0.03 });
  { const P = onto(...at(M, c), M.n); for (const u of [-0.25, 0.25]) f.quad(DARK, P(u - 0.2, 15.55, 0.16), P(u + 0.2, 15.55, 0.16), P(u + 0.2, 16.05, 0.16), P(u - 0.2, 16.05, 0.16), N); }
  const STONE = granite('#7f7a74'), stoneDoor = { ...small, frame: STONE, fw: 0.24, out: 0.08, arch: true, glass: OAK, bar: OAK, bars: [1, 2] };
  for (const u of [6.4, 10.2]) door(p, F, c + u, 2.3, 3.5, { ...stoneDoor, fw: 0.12 });
  for (const u of [-15, -12.4, -9, -5.5, 2, 14.2]) { const y = low(p, M, c + u, 0.55); if (3.1 - y > 1.2) F.window(c + u, y, u === -12.4 ? 2.4 : 1.7, 3.1 - y, { ...small, frame: Math.abs(u + 1.75) < 3.9 ? WHITE : BRICK, arch: true, lit: 0.85, bars: [2, 1] }); }
  for (const u of [-14, -9.6, -6, 6, 9.6, 14]) box(f, F, c + u, 16.9, 0); for (const u of [-11.8, -6, 6, 11.8]) box(f, F, c + u, 20.1, 1.7, 1.3, 1.1);
  for (const [t, b] of [[9, 4.6], [24.2, 4.6], [0.9, 5.6]]) f.chimney(...off(at(M, t), M.n, -b), 20.5, 25, 2, 0.85, CHIMNEY); for (const t of [0.25, 11.3, 20.7, 31.7]) F.drain(t, -drop, 15.6, PIPE, 0.1);
  garden(p, f, G44, BRICK, WHITE, 3);
}

/* ---------- 48: the front in limestone ---------- */
function no48(p, f, drop) {
  const LIME = granite('#aba394'), SMOOTH = plaster('#b3ab9c'), SLATE = paint('#484a4e', 'slate'), SASH = flat('#4b3b30'), YARD = plaster('#b9a98c');
  const E = shell(p, f, P48, -drop, 20.4, [[1.6, 4.2], [6.6, 5.6]], { wall: LIME, side: YARD, foot: LIME, footTop: 1, roof: SLATE, party: [1, 3], yard: [2] }), M = E[0], F = front(f, M), B = bay(f, M, 0.02, 5.9, 0.45), G = front(f, B.face), S = [1, 2, 3, 4, 5].map((k) => 3.45 * k + 0.75), o = { frame: SMOOTH, bar: SASH, bars: [1, 1], fw: 0.16, out: 0.07, depth: 0.28, lit: 0.42 };
  const W = shell(p, f, [[29.4, -6.4], [13, -2.8], [14.5, 3.9], [30.9, 0.5]], -drop, 16.5, [[3.35, 2]], { wall: YARD, roof: SLATE }); back(f, W, [0, 1, 2], [1.6, ...S.slice(0, 4)], { frame: YARD, bar: SASH }); back(f, E, [2], [1.6, ...S], { frame: YARD, bar: SASH });
  f.walls(B.ring, -drop, 20.42, LIME);
  for (const [y0, y1, d] of [[3.75, 3.95, 0.12], [3.95, 4.05, 0.2], [17.2, 17.4, 0.14], [19.85, 20.1, 0.16], [20.1, 20.4, 0.4]]) { ledge(f, M, y0, y1, d, SMOOTH); f.band(B.ring, y0, y1, d, SMOOTH); }
  const win = (H, t, k) => {
    const y = S[k], arch = k === 0 || k === 4, w = 1.15; H.window(t, y, w, 2.05, { ...o, arch: arch || false }); H.block(t, w + 0.6, y - 0.22, y - 0.06, 0.18, SMOOTH);
    if (arch) H.block(t, 0.3, y + 2.1, y + 2.5, 0.16, SMOOTH); else H.block(t, w + 0.4, y + 2.2, y + 2.38, 0.14, SMOOTH);
    if (k === 1 || k === 2) H.block(t, w + 0.1, y - 0.95, y - 0.3, 0.05, SMOOTH);
  };
  for (let k = 0; k < 5; k++) { for (const t of [1.55, 4.3]) win(G, t, k); for (const t of [7.5, 10.4, 13.9]) win(F, t, k); if (k && k < 4) rail(f, M, 10.4, S[k] - 0.12, 1.2, 0.9); }
  for (const k of [1, 2, 3]) for (const t of [0.35, 5.5]) G.block(t, 0.5, S[k] - 1, S[k] + 2.2, 0.08, SMOOTH);
  for (const [H, t] of [[G, 1.55], [G, 4.3], [F, 7.4], [F, 13.8]]) { const y = low(p, H.e, t, 0.7); H.window(t, y, 1.75, 3.3 - y, { ...o, arch: true, lit: 0.85, bars: [2, 1], fw: 0.26, out: 0.1 }); }
  door(p, F, 10, 1.7, 3.3, { ...o, frame: SMOOTH, glass: OAK, bar: OAK, bars: [1, 2], arch: true, fw: 0.36, out: 0.18 });
  gable(f, B.face, B.face.len / 2, 20.4, [[0, 2.95], [0.5, 2.95], [0.55, 2.7], [4.9, 0.3], [5.4, 0.24], [5.6, 0]], LIME, SMOOTH, SLATE, 5);
  G.window(2.95, 21.3, 1.5, 1.9, { ...o, arch: true, bars: [2, 1], proud: 0.03 }); { const P = onto(...at(B.face, 2.95), M.n); plate(f, P, [M.n[0], 0, M.n[1]], 0, 24, 0.35, 0.35, 0.09, SMOOTH, 12); }
  for (const t of [8.4, 12.6]) { const [x, z] = off(at(M, t), M.n, 0); f.dormer(x, z, ...M.n, 21.3, 1.5, 1.9, 1.7, SLATE, SLATE, { bar: SASH, frame: SMOOTH, rise: 0.7 }); }
  for (const t of [6.2, 15]) f.chimney(...off(at(M, t), M.n, -6), 25.4, 27.6, 1.4, 0.8, CHIMNEY); for (const t of [6.15, 15.6]) F.drain(t, -drop, 20, PIPE, 0.12);
  garden(p, f, G48, LIME, SMOOTH, 11);
}

/* ---------- 50: the corner tower with the onion ---------- */
function no50(p, f, drop) {
  const WALL = brick('#ab9a80'), TRIM = plaster('#cfc8b6'), FOOT = granite('#8f8980'), SASH = flat('#59463a'), COPPER = sheet('#7f9c8c'), EAVE = 20.6, S = [1, 2, 3, 4, 5].map((k) => 3.45 * k + 0.85);
  const E = shell(p, f, P50, -drop, EAVE, [[1.3, 3.6], [6.2, 5]], { wall: WALL, foot: FOOT, footTop: 0.9, roof: RED, party: [2, 5], yard: [3, 4] }), M = E[0], K = E[1], F = front(f, M), D = front(f, K), o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.15, out: 0.06, depth: 0.22, lit: 0.42 };
  const bands = [[3.75, 3.92, 0.12], [3.92, 4.05, 0.22], [17.55, 17.7, 0.12], [EAVE - 0.75, EAVE - 0.6, 0.1], [EAVE - 0.35, EAVE - 0.12, 0.3], [EAVE - 0.12, EAVE + 0.06, 0.5]];
  for (const e of [M, K]) for (const [a, b, d] of bands) ledge(f, e, a, b, d, TRIM);
  const win = (H, t, k, w = 1.05) => { const y = S[k]; H.window(t, y, w, 1.95, o); H.block(t, w + 0.5, y - 0.24, y - 0.1, 0.16, TRIM); H.block(t, w + 0.44, y + 2.14, y + 2.3, 0.16, TRIM); if (k < 4) H.block(t, 0.28, y + 2, y + 2.34, 0.13, TRIM); };
  const out = [8.9, 18.6]; // the two stacks of balconies
  for (let k = 0; k < 5; k++) {
    for (const t of [1.1, 2.9, 11.6, 13.8, 16]) win(F, t, k);
    for (const t of out) { F.window(t, S[k] - 0.45, 1.5, 2.4, { ...o, bars: [2, 2] }); if (k) rail(f, M, t, S[k] - 0.55, 1.5, 1.15); }
    for (const t of spread(5.2, K.len - 0.4, 8)) win(D, t, k, 0.95);
  }
  // Round bay near the north end, with a small storey of its own above the eaves.
  const [bx, bz] = off(at(M, 6.1), M.n, 0.25), A = around(p, { x: bx, z: bz, n: M.n }, 12), r = 1.75, T = EAVE + 2.6;
  f.walls(A.ring(r), -drop, 0.9, FOOT); f.walls(A.ring(r), 0.9, T, WALL); for (const [a, b, d] of [...bands, [T - 0.3, T - 0.12, 0.12], [T - 0.12, T + 0.05, 0.26]]) f.band(A.ring(r), a, b, d, TRIM); A.stack([[r + 0.2, T + 0.05], [1.1, T + 0.55], [0.3, T + 0.8], [0.12, T + 1.9]], RED);
  A.faces(r, 0.4, (e) => { const H = front(f, e), t = e.len / 2; for (const y of S) { H.window(t, y, 0.62, 1.95, { ...o, bars: [0, 1], fw: 0.1 }); H.block(t, 0.86, y - 0.24, y - 0.1, 0.12, TRIM); } H.window(t, EAVE + 0.55, 0.6, 1.5, { ...o, bars: [0, 1], fw: 0.1 }); const y = low(p, e, t, 0.9); H.window(t, y, 0.64, 3.4 - y, { ...o, bars: [0, 1], fw: 0.1 }); });
  // Square tower on the corner, one floor higher than the eaves, in strips of pale stone.
  const plan = [[3.1, 22.8], [4.3, 27.6], [9.3, 26.52], [8.1, 21.72]], Q = round(plan), H0 = EAVE + 3.9;
  f.walls(plan, -drop, 0.9, FOOT); f.walls(plan, 0.9, H0, WALL); for (const [a, b, d] of [...bands.slice(0, 3), [EAVE - 0.3, EAVE, 0.14], [H0 - 0.75, H0 - 0.6, 0.12], [H0 - 0.4, H0 - 0.15, 0.32], [H0 - 0.15, H0, 0.6]]) f.band(plan, a, b, d, TRIM);
  f.slope(inner(Q, [-0.6, -0.6, -0.6, -0.6]), inner(Q, [1.7, 1.7, 1.7, 1.7]), H0, H0 + 0.75, COPPER); p.prism(inner(Q, [1.65, 1.65, 1.65, 1.65]), H0 + 0.6, H0 + 0.76, COPPER);
  for (const e of [Q[0], Q[1]]) {
    const H = front(f, e), c = e.len / 2; H.corners([0.36, e.len - 0.36], 4.2, H0 - 0.9, 0.7, TRIM);
    for (let k = 0; k < 4; k++) { H.window(c, S[k], 2, 2.05, { ...o, bars: [2, 1] }); H.block(c, 2.6, S[k] - 0.26, S[k] - 0.1, 0.18, TRIM); H.block(c, 2.5, S[k] + 2.24, S[k] + 2.42, 0.18, TRIM); }
    for (const u of [-0.85, 0.85]) H.window(c + u, S[4], 0.95, 2, o); H.block(c, 3, S[4] - 0.26, S[4] - 0.1, 0.18, TRIM); for (const u of [-1.15, 0, 1.15]) H.window(c + u, EAVE + 0.75, 0.62, 1.9, { ...o, bars: [0, 1], fw: 0.12 });
  }
  { const [x, z] = plan.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4], [0, 0]), y = H0 + 0.6; p.lathe([[0.75, 0], [0.72, 0.25], [0.5, 0.4], [0.46, 1], [0.62, 1.12], [1.02, 1.45], [1.3, 1.95], [1.36, 2.4], [1.22, 2.9], [0.86, 3.35], [0.45, 3.7], [0.22, 4], [0.14, 4.35], [0.24, 4.5], [0.2, 4.65], [0.05, 4.85], [0.02, 6.7]], 18, COPPER, x, y, z); p.ball(0.16, COPPER, x, y + 5.6, z); }
  // Street level: shop windows towards the corner, the house door between bay and balconies.
  const shop = { ...o, frame: TRIM, fw: 0.2, out: 0.09, lit: 0.85, bars: [1, 0] }, pane = (H, t, w, base = 0.6) => { const y = low(p, H.e, t, base); if (3.35 - y > 1) H.window(t, y, w, 3.35 - y, shop); };
  for (const t of [1.1, 2.9]) pane(F, t, 1.05, 1); for (const t of [12.6, 15.6, 18.6]) pane(F, t, 1.9); for (const t of spread(5.2, K.len - 0.4, 8)) pane(D, t, 1.3, 0.9); door(p, F, 9.4, 1.5, 3.35, { ...o, glass: OAK, bar: OAK, bars: [1, 2], arch: 0.4, fw: 0.3, out: 0.14 });
  pane(front(f, Q[0]), Q[0].len / 2, 2.4); door(p, front(f, Q[1]), Q[1].len / 2, 1.8, 3.4, { ...shop, glass: OAK, bar: OAK, bars: [1, 1] });
  for (const t of [1.6, 11.2, 13.8, 16.4, 19.2]) { const [x, z] = off(at(M, t), M.n, 0); f.dormer(x, z, ...M.n, EAVE + 0.95, 1.35, 1.6, 1.5, RED, RED, { bar: SASH, frame: TRIM, rise: 0.25 }); } for (const t of spread(5.2, K.len - 0.4, 6)) { const [x, z] = off(at(K, t), K.n, 0); f.dormer(x, z, ...K.n, EAVE + 0.95, 1.35, 1.6, 1.5, RED, RED, { bar: SASH, frame: TRIM, rise: 0.25 }); }
  for (const [t, b] of [[0.8, 6], [12.6, 6]]) f.chimney(...off(at(M, t), M.n, -b), EAVE + 4.8, EAVE + 7, 1.5, 0.8, CHIMNEY); f.chimney(...off(at(K, 17), K.n, -5), EAVE + 4.6, EAVE + 7, 1.5, 0.8, CHIMNEY);
  back(f, E, [3, 4], [1.4, ...S], { frame: WALL, bar: SASH }); for (const t of [0.25, 10.2]) F.drain(t, -drop, EAVE - 0.5, PIPE, 0.12); D.drain(K.len - 0.25, -drop, EAVE - 0.5, PIPE, 0.12); garden(p, f, G50, FOOT, TRIM, 23);
}

/* ---------- 52: pale brick with stepped gables ---------- */
const STEPS = [[0, 2.55], [1.1, 2.55], [1.1, 2.12], [2, 2.12], [2, 1.69], [2.9, 1.69], [2.9, 1.26], [3.8, 1.26], [3.8, 0.83], [4.7, 0.83], [4.7, 0.42], [5.7, 0.42], [5.7, 0]];
function no52(p, f, drop) {
  const WALL = brick('#d3cdc0'), RUST = plaster('#b7ae9c'), JOINT = flat('#8e8678'), LINE = brick('#8d6f5f'), TRIM = plaster('#cdc6b6'), SASH = flat('#3f3a36'), ROOF = RED, CLOTH = flat('#33302f'), EAVE = 21.4, S = [1, 2, 3, 4, 5].map((k) => 3.5 * k + 1.25);
  const E = shell(p, f, P52, -drop, EAVE, [[2.6, 4], [6.1, 5.4]], { wall: WALL, foot: RUST, footTop: 3.9, roof: ROOF, party: [1, 4], yard: [2, 3] }), M = E[0], K = E[5], F = front(f, M), D = front(f, K), L = K.len, o = { frame: WALL, bar: SASH, bars: [1, 1], fw: 0.1, out: 0.04, depth: 0.26, lit: 0.42 };
  const edgeOf = (e, y, w) => { const q = front(f, e); q.block(e.len / 2, e.len, y, y + 0.12, w, LINE); };
  for (const e of [M, K]) { ledge(f, e, 3.9, 4.12, 0.14, TRIM); ledge(f, e, EAVE - 0.5, EAVE - 0.3, 0.12, TRIM); ledge(f, e, EAVE - 0.3, EAVE - 0.02, 0.34, TRIM); corbels(f, e, EAVE - 0.5, WALL, { pitch: 0.55, w: 0.22, h: 0.4, d: 0.14 }); }
  /** One opening of floor k: square, square, round, square, square heads from below; arched ones carry a dark arch of brick. */
  const one = (H, t, k, w = 0.82, bars = [1, 1]) => { const arch = k === 2, y = S[k]; H.window(t, y, w, 1.95, { ...o, arch: arch ? (w > 1.2 ? 0.55 : true) : k < 2 ? 0.16 : false, bars }); H.block(t, w + 0.3, y - 0.2, y - 0.06, 0.12, TRIM); };
  const brow = (H, t, y, w, hex = LINE) => { const P = onto(...at(H.e, t), H.e.n), N = [H.e.n[0], 0, H.e.n[1]], n = 8, Q = (i, r) => { const a = (i / n) * Math.PI; return P(Math.cos(a) * (w / 2 + r), y + Math.sin(a) * (w * 0.32 + r), 0.05); }; for (let i = 0; i < n; i++) f.quad(hex, Q(i, 0.16), Q(i + 1, 0.16), Q(i + 1, 0), Q(i, 0), N); };
  const lines = (H) => { H.lines([6.9, 10.4, 13.9, 17.5].map((v) => v + 0.1), 0.1, LINE); H.lines([4.9, 8.4, 11.9, 15.4, 18.9].map((v) => v + 0.3), 0.05, LINE); };
  // The corner: two bays of 5.2 m with a blank strip between them.
  const c = E[6], wide = 5.2, W1 = at(M, wide), N1 = at(K, L - wide), tower = [M.a, W1, off(W1, M.n, -5), off(N1, K.n, -4.6), N1, K.b], R = round(tower), body = inner(R, [-0.35, 0, 0, 0, -0.35, -0.35]), TOP = EAVE + 0.9;
  f.walls(body, -drop, 3.9, RUST); f.walls(body, 3.9, TOP, WALL); f.band(body, 3.9, 4.12, 0.14, TRIM); f.band(body, 7.55, 7.67, 0.06, LINE);
  const B = round(body), sides = [B[0], B[4]];
  for (const e of sides) {
    const H = front(f, e), t = e.len / 2; one(H, t, 0, 1.75, [2, 1]); one(H, t, 1, 1.75, [2, 1]); one(H, t, 2, 1.75, [2, 1]); brow(H, t, S[2] + 1.45, 2.2);
    for (const u of [-0.72, 0.72]) one(H, t + u, 3, 0.8); brow(H, t, S[3] + 2.05, 2.5); for (const u of [-1.05, 0, 1.05]) one(H, t + u, 4, 0.66, [0, 1]); lines(H);
    ledge(f, e, TOP - 0.55, TOP - 0.42, 0.08, LINE); ledge(f, e, TOP - 0.2, TOP, 0.16, TRIM); gable(f, e, t, TOP, STEPS, WALL, LINE, ROOF, 4);
    H.window(t, TOP + 0.55, 1.5, 2.9, { ...o, frame: TRIM, point: true, bars: [1, 2], fw: 0.14, out: 0.06, proud: 0.03 });
  }
  { const m = body.reduce((s, v) => [s[0] + v[0] / 6, s[1] + v[1] / 6], [0, 0]), base = inner(B, [0.4, 0, 0, 0, 0.4, 0.1]), y = TOP + 6.2; base.forEach((a, i) => { const b = base[(i + 1) % 6], q = B[i]; f.tri(ROOF, [a[0], TOP, a[1]], [b[0], TOP, b[1]], [m[0], y, m[1]], [q.n[0], 0.8, q.n[1]]); }); p.limb([m[0], y - 0.3, m[1]], [m[0], y + 1.4, m[1]], 0.08, 0.03, IRON, 6); }
  edgeOf(B[5], 13.95, 0.03); edgeOf(B[5], 11, 0.03);
  // Linnégatan: balconies, a broad part under a shaped gable and a steep roof, balconies again, one row of windows.
  const G0 = bay(f, M, 10.2, 18, 0.35), G = front(f, G0.face), g = G0.face.len / 2; f.walls(G0.ring, -drop, 3.9, RUST); f.walls(G0.ring, 3.9, TOP, WALL); f.band(G0.ring, 3.9, 4.12, 0.14, TRIM); f.band(G0.ring, TOP - 0.2, TOP, 0.18, TRIM);
  for (const s of [-1.95, 1.95]) for (let k = 0; k < 5; k++) { if (k === 4) for (const u of [-0.95, 0, 0.95]) one(G, g + s + u, k, 0.6, [0, 1]); else for (const u of [-0.65, 0.65]) one(G, g + s + u, k, 0.82); if (k === 2) brow(G, g + s, S[2] + 1.85, 2.5); }
  gable(f, G0.face, g, TOP, [[0, 2.5], [0.5, 2.5], ...curve(0.5, 2.5, 1.7, 1.75, -1, 4), [1.8, 1.9], [2.3, 1.9], ...curve(2.3, 1.9, 4.6, 0.55, 1, 5), [5.3, 0.4], [5.6, 0]], WALL, LINE, ROOF, 2.5); for (const u of [-0.68, 0, 0.68]) G.window(g + u, TOP + 0.6, 0.56, u ? 2 : 2.5, { ...o, frame: TRIM, bars: [0, 2], proud: 0.03 });
  { const q = [off(at(M, 10.2), M.n, 0.2), off(at(M, 18), M.n, 0.2), off(at(M, 18), M.n, -7), off(at(M, 10.2), M.n, -7)], X = round(q); f.slope(q, inner(X, [2.8, 2.9, 2.8, 2.9]), TOP, TOP + 6, ROOF); p.prism(inner(X, [2.75, 2.85, 2.75, 2.85]), TOP + 5.9, TOP + 6.05, ROOF); }
  for (const [H, e, list, half] of [[F, M, [7.7, 19.8], [2.2, 1.6]], [D, K, [7.4], [2.1]]]) list.forEach((t, i) => { for (let k = 0; k < 5; k++) { for (const u of half[i] > 2 ? [-1.1, 0.9] : [0]) H.window(t + u, S[k] - 0.45, 1.05, 2.4, { ...o, arch: k === 2, bars: [1, 2] }); if (k) rail(f, e, t, S[k] - 0.55, half[i], 1.25); } });
  for (let k = 0; k < 5; k++) { for (const t of [23, 24.6]) one(F, t, k, 0.8); for (const t of [1.6, 3.1, 11, 12.4, 14.7]) one(D, t, k, 0.8); } F.keep(0, 5.2, 0, 99); F.keep(10.2, 18, 0, 99); D.keep(L - 5.2, L, 0, 99); for (const H of [F, D, G]) lines(H);
  // Rusticated ground floor with shop windows, an awning along the corner.
  const shop = { ...o, frame: RUST, fw: 0.12, lit: 0.88, bars: [1, 0], arch: 0.3 }, pane = (H, t, w) => { const y = low(p, H.e, t, 0.65); if (3.3 - y > 0.9) H.window(t, y, w, 3.3 - y, shop); };
  const [T1, T2] = sides.map((e) => front(f, e)); pane(T1, T1.e.len / 2, 3.4); pane(T2, T2.e.len / 2, 1.7); for (const t of [6.6, 9]) pane(F, t, 1.7); for (const s of [-1.95, 1.95]) pane(G, g + s, 2.3); pane(F, 23.8, 2); for (const t of [1.6, 3.6, 7.4, 11.6, 14.7]) pane(D, t, 1.2); door(p, F, 19.8, 1.6, 3.4, { ...o, frame: TRIM, glass: OAK, bar: OAK, bars: [1, 2], arch: true, fw: 0.3, out: 0.14 });
  for (const H of [F, D, G, T1, T2, front(f, B[5])]) H.lines(Array.from({ length: 8 }, (_, i) => 0.55 + i * 0.42), 0.035, JOINT); awning(f, at(sides[0], sides[0].len / 2), M.n, 5, 2.75, 3.6, 1.7, CLOTH); awning(f, at(M, 7.8), M.n, 4.6, 2.75, 3.6, 1.7, CLOTH);
  for (const t of [6.4, 9, 19.8, 23.8]) { const [x, z] = off(at(M, t), M.n, -0.1); f.dormer(x, z, ...M.n, EAVE + 0.7, 1.5, 1.7, 1.6, ROOF, ROOF, { bar: SASH, frame: TRIM, arch: true, rise: 0.45 }); } for (const t of [2.4, 7.4, 11.6, 14.6]) { const [x, z] = off(at(K, t), K.n, -0.1); f.dormer(x, z, ...K.n, EAVE + 0.7, 1.5, 1.7, 1.6, ROOF, ROOF, { bar: SASH, frame: TRIM, arch: true, rise: 0.45 }); }
  for (const [e, t] of [[M, 20.6], [M, 25.4], [K, 5]]) f.chimney(...off(at(e, t), e.n, -6), EAVE + 5, EAVE + 7.4, 1.5, 0.8, CHIMNEY); back(f, E, [2, 3], [1.4, ...S], { frame: WALL, bar: SASH }); for (const [H, t] of [[F, 5.35], [F, 18.2], [F, 26], [D, 0.25], [D, L - 5.4]]) H.drain(t, -drop, EAVE - 0.4, PIPE, 0.12);
}
