// The two old corners of the block Vaktposten in Kommendantsängen. Sveagatan 2 and Risåsgatan 18 (1903, Hansson & Löfmark): yellow plaster and red
// brick, two hanging turrets over a round stone portal. Sveagatan 10 and Majorsgatan 5 (1899 to 1901, H. Hedlund, a listed monument): red brick with
// yellow stripes over a yellow ground floor, a rounded corner between two gables.
// Fronts, colours and yards are read off photographs, heights scaled in them by the widths on the map, plans follow the map, simplified in the yards.
// Guesses: how the windows are spread along the far half of each street front, the rows in the yards that no picture shows, the size of the dormers, and
// how deep the front garden is (the map's footpath leaves 1.8 m). The workshop's name and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, onto } from './corner-turrets.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { low, shell } from './linne-east.js';
import { bay, curve, edge, gable, ledge, off } from './linne-row.js';
import { corbels } from './masonry.js';
import { balcony } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const RED = sheet('#96584f'), OAK = wood('#7a4f2c'), IRON = flat('#232527'), DARK = flat('#191a1c'), SASH = flat('#5a2624'), PIPE = flat('#37312f'), CHIMNEY = brick('#a17c6d');
const STONE = granite('#a29d92'), ROUGH = granite('#8b8279'), UP = [0, 1, 0];

const local = ([x, z], ring) => ring.map(([a, b]) => [a - x, b - z]);
const T = [-768, 1364], H = [-745, 1450];
// Both plans run with the house on the left: along the street fronts first, then the yard.
const TIP = local(T, [[-741.6, 1365.9], [-769.8, 1349], [-777.3, 1354.4], [-770.4, 1386.8], [-759.1, 1384.3], [-763.4, 1367.9], [-762.3, 1366.5], [-760.4, 1367.5], [-747.6, 1376.3]]);
const GARDEN = (() => { const e = edge(TIP[1], TIP[2]), P = (t, d) => off(at(e, t), e.n, d); return [[P(0.4, 0.3), P(0.4, 0.9)], [P(0.4, 0.9), P(1.2, 1.5)], [P(1.2, 1.5), P(3.55, 1.5)], [P(5.7, 1.5), P(8, 1.5)]]; })();
/** The rounded corner: five facets, the middle one wide enough for the windows. */
const HEDLUND = (() => {
  const [a, b, c, ...yard] = local(H, [[-760.1, 1434], [-754.42, 1463.22], [-727.5, 1457.6], [-729.9, 1445.9], [-744.2, 1448.9], [-747.9, 1431.4]]), w = edge(a, b), s = edge(b, c), round = [at(w, w.len - 3.67)];
  for (const [deg, len] of [[15, 0.6], [30, 0.6], [45, 3], [60, 0.6]]) { const [x, z] = round.at(-1), u = Math.cos((deg * Math.PI) / 180) * len, v = Math.sin((deg * Math.PI) / 180) * len; round.push([x - w.n[1] * -u - s.n[1] * -v, z + w.n[0] * -u + s.n[0] * -v]); }
  return [a, ...round, at(s, 3.67), c, ...yard];
})();

export default [
  { name: 'Sveagatan 2, the house with the two turrets', at: [-772, 1360], origin: T, heading: 0, door: [-6.4, -13.4], build: tip, solids: GARDEN.map(([a, b]) => { const { n } = edge(a, b); return [a, b, off(b, n, -0.35), off(a, n, -0.35)]; }) },
  { name: 'Sveagatan 10, corner of Majorsgatan', at: [-752, 1455], origin: H, heading: 0, door: [-2, 12.8], build: hedlund },
];

const wallsUp = (f, E, y0, y1, hex) => E.forEach((e, i) => f.quad(hex(i), [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]));
/** Lattice of brick: crossed diagonals over a paler or darker field, between t0 and t1. */
function lattice(f, e, t0, t1, y0, y1, field, hex, pitch = 0.42) {
  const P = onto(...at(e, 0), e.n), N = [e.n[0], 0, e.n[1]], k = Math.max(1, Math.round((t1 - t0) / pitch)), w = (t1 - t0) / k, r = 0.06;
  f.quad(field, P(t0, y0, 0.03), P(t1, y0, 0.03), P(t1, y1, 0.03), P(t0, y1, 0.03), N);
  for (let i = 0; i < k; i++) for (const s of [0, 1]) { const a = t0 + w * (i + s), b = t0 + w * (i + 1 - s); f.quad(hex, P(a - r, y0, 0.05 + s * 0.015), P(a + r, y0, 0.05 + s * 0.015), P(b + r, y1, 0.05 + s * 0.015), P(b - r, y1, 0.05 + s * 0.015), N); }
}

/* ---------- Sveagatan 2 and Risåsgatan 18 ---------- */
function tip(p, f, drop) {
  const YELLOW = plaster('#d6b972'), CREAM = plaster('#ddd1b0'), BRICK = brick('#bc9080'), TRIM = plaster('#8f5d4f'), GREEN = flat('#2f5350');
  const EAVE = 18.1, BASE = 5.5, S = [5.9, 9, 12.1, 15.2], o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.2, out: 0.035, arch: 0.22, depth: 0.24, lit: 0.4 };
  const E = shell(p, f, TIP, BASE, EAVE, [[1.3, 2.3], [4.6, 3.3]], { wall: YELLOW, side: CREAM, roof: RED, over: 0.3, party: [3, 8], yard: [4, 5, 6, 7] }), [R, C, V] = E, street = [R, C, V], [FR, FC, FV] = street.map((e) => front(f, e));
  wallsUp(f, E, -drop, BASE, (i) => (i < 3 ? BRICK : CREAM));
  const stripes = S.flatMap((y) => [y - 0.62, y - 0.48, y + 0.42, y + 0.56, y + 1.42]);
  const waist = (F, t0, t1) => lattice(f, F.e, t0, t1, 5.02, 5.42, YELLOW, TRIM);
  /** The street side of a round bay or turret: a window in some facets, stripes in what is left of each. */
  const facets = (A, r, ys, open) => A.faces(r, -0.4, (q, k) => { const G = front(f, q); open(G, q.len / 2, k); G.lines(ys, 0.06, TRIM); });
  for (const F of [FR, FV]) {
    const e = F.e; ledge(f, e, 4.86, 5, 0.08, BRICK); ledge(f, e, 5.44, 5.56, 0.12, TRIM);
    ledge(f, e, EAVE - 0.86, EAVE - 0.72, 0.06, TRIM); corbels(f, e, EAVE - 0.36, TRIM, { pitch: 0.42, w: 0.2, h: 0.3, d: 0.14 }); ledge(f, e, EAVE - 0.36, EAVE - 0.12, 0.2, BRICK);
    const n = Math.round(e.len / 2), w = e.len / n; for (let i = 0; i < n; i++) f.block(...at(e, w * (i + 0.5)), ...e.n, w, -drop, Math.min(p.ground(...at(e, w * i)), p.ground(...at(e, w * (i + 1)))) + 0.42, 0.06, STONE); // the low grey foot
  }
  /** The round bay with its small curved gable. */
  const oriel = (F, t) => {
    const e = F.e, c = off(at(e, t), e.n, -1.35), A = around(p, { x: c[0], z: c[1], n: e.n }, 16), r = 2.35;
    f.walls(A.ring(r), 4.9, 7.3, BRICK); f.walls(A.ring(r), 7.3, EAVE + 0.5, YELLOW); A.stack([[1.45, 4.2], [1.9, 4.5], [r, 4.9]], BRICK); f.band(A.ring(r), 4.9, 5.02, 0.06, TRIM); f.band(A.ring(r), 5.4, 5.54, 0.08, TRIM);
    F.block(t, 0.7, 3.2, 4.5, 0.45, BRICK);
    facets(A, r, [...stripes.filter((v) => v > 7.4), EAVE - 0.1, EAVE + 0.1], (G, m, k) => { // the windows beside the middle stand close to the wall behind: shallow
      if (k > 0.97) for (const y of S) G.window(m, y, 0.62, 1.75, { ...o, bars: [0, 1], fw: 0.14 }); else if (k > 0.55 && k < 0.75) for (const y of S) G.window(m, y, 0.5, 1.5, { ...o, bars: [0, 1], fw: 0.14, depth: 0.07 }); });
    A.stack([[r + 0.14, EAVE + 0.5], [1.5, EAVE + 1.1], [0.1, EAVE + 1.5]], RED); f.band(A.ring(r), EAVE + 0.38, EAVE + 0.5, 0.14, RED);
    gable(f, edge(...[-1.5, 1.5].map((u) => { const [x, , z] = onto(...at(e, t), e.n)(u, 0, 0.8); return [x, z]; })), 1.5, EAVE + 0.5, [[0, 1.5], [0.2, 1.45], ...curve(0.2, 1.45, 0.7, 0.75, -1, 3), ...curve(0.7, 0.75, 1.35, 0.05, 1, 5)], YELLOW, TRIM, RED, 1.2);
  };
  const column = (F, t, w = 1, bars = o.bars) => { for (const y of S) F.window(t, y, w, 1.85, { ...o, bars }); };
  const ground = (F, t, w = 1) => F.window(t, 2.5, w, 1.85, o);
  // Risåsgatan: t runs towards the corner.
  { const L = R.len, F = FR; for (const s of [4.7, 7.6, 10.3, 12.4, 14.5, 16.6, 25.4, 28.2, 31]) { column(F, L - s); ground(F, L - s); } column(F, L - 1.95, 1.35, [2, 1]); ground(F, L - 1.95, 1.35); for (const y of S) F.window(L - 3.35, y + 0.2, 0.3, 1.3, { ...o, bars: [0, 0], fw: 0.1 });
    for (const s of [19.6, 22.2]) ground(F, L - s, 0.8); for (const s of [6, 11.4, 15.6, 26.8]) { const y = p.ground(...at(R, L - s)) + 0.5; if (y < 1.6) F.window(L - s, y, 0.6, 0.45, { ...o, bars: [0, 0], arch: false, fw: 0.05 }); }
    oriel(F, L - 20.9); F.keep(L - 22.85, L - 18.95, BASE, EAVE); for (const s of [9, 24.2]) F.drain(L - s, -drop, EAVE, PIPE, 0.14); waist(F, 0, L - 22.85); waist(F, L - 18.95, L - 0.4); }
  // Sveagatan: balconies, the brick gable, the round bay; the workshop's arches at street level.
  { const F = FV, L = V.len, arch = (t, w, h, extra) => { const y = Math.max(low(p, V, t, -2) + 0.05, -1.2); F.window(t, y, w, Math.min(h, 1.95 - y), { ...o, bar: OAK, bars: [w > 1.5 ? 2 : 0, 0], arch: Math.min(w / 2, 0.55), fw: 0.16, lit: 0.85, ...extra }); };
    const B = bay(f, V, 3.75, 10.45, 0.34), G = front(f, B.face); // the brick-framed part under the gable, a little forward
    f.walls(B.ring, BASE, 7.35, BRICK); f.walls(B.ring, 7.35, EAVE + 0.02, YELLOW); f.quad(BRICK, ...B.ring.map(([x, z]) => [x, BASE, z]), [0, -1, 0]); ledge(f, B.face, 5.44, 5.56, 0.08, TRIM);
    for (const t of [1.65, 3.35, 5.05]) { column(G, t); ground(F, 3.75 + t); arch(3.75 + t, 1.05, 1.6); }
    for (const t of [11.6, 14.2, 17, 27.4, 30.6]) { column(F, t); ground(F, t); arch(t, 1.05, 1.6); } for (const t of [20.9, 23.3]) { ground(F, t, 0.8); arch(t, 1, 1.6); }
    arch(2, 2.2, 1.6); ground(F, 2, 1.45);
    for (const y of S) { F.window(2, y - 0.3, 1.45, 2.2, { ...o, bars: [2, 1] }); balcony(f, ...at(V, 1.98), V.n, y - 0.42, 1.65, 1.35, STONE, IRON, YELLOW, false); for (const u of [0.6, 3.4]) { const a = at(V, u), b = off(a, V.n, 1.2); p.limb([a[0], y - 1.7, a[1]], [b[0], y - 0.7, b[1]], 0.025, 0.025, IRON, 4); } }
    for (const t of [0.3, 6.4]) G.block(t, 0.58, 7.35, EAVE + 0.35, 0.06, BRICK); G.lines(stripes.filter((y) => y > 7.4), 0.06, TRIM, 0.6, 6.1); F.keep(3.7, 10.5, BASE, EAVE);
    gable(f, B.face, 3.35, EAVE, [[0, 3.35], [0.45, 3.35], ...curve(0.45, 3.35, 0.95, 2.6, -1, 4), ...curve(0.95, 2.6, 2.1, 0.1, 1, 8)], YELLOW, BRICK, RED, 2.6);
    for (const u of [-0.55, 0, 0.55]) G.window(3.35 + u, EAVE + 0.35, 0.3, 1.05, { ...o, glass: TRIM, door: false, bars: [0, 0], fw: 0.06, arch: 0.08, depth: 0.1, proud: 0.03 });
    for (const t of [4.1, 6.2, 7.9, 10]) { F.block(t, 0.42, 3.55, 3.85, 0.42, STONE); F.block(t, 0.34, 2.5, 3.55, 0.3, BRICK); F.block(t, 0.42, 2.2, 2.5, 0.42, STONE); }
    oriel(F, 22.1); F.keep(20.15, 24.05, BASE, EAVE); for (const t of [0.25, 12.9, 25.4]) F.drain(t, -drop, EAVE, PIPE, 0.14); waist(F, 0.4, 20.15); waist(F, 24.05, L); }
  // The cut corner: turrets on stone consoles, balconies between them, the round portal below.
  const mid = C.len / 2, inside = 1.72;
  for (const t of [1.5, C.len - 1.5]) {
    const c = at(C, t, -0.1), r = 1.45, A = around(p, { x: c[0], z: c[1], n: C.n }, 12), pier = round4(off(c, C.n, 0.72), C.n, 0.62, 0.36), K = around(p, { x: c[0], z: c[1], n: C.n }, 8);
    f.walls(A.ring(r), 5.1, 7.4, BRICK); f.walls(A.ring(r), 7.4, 17.5, YELLOW);
    A.stack([[0.62, 3.7], [0.85, 3.95], [0.85, 4.1], [1.08, 4.3], [1.08, 4.45], [1.3, 4.68], [1.3, 4.8], [r, 5.1]], STONE); A.stack([[0.3, 1.9], [0.55, 2.15], [0.62, 3.7]], ROUGH);
    f.band(A.ring(r), 5.42, 5.5, 0.05, TRIM); f.band(A.ring(r), 14.2, 14.42, 0.04, BRICK);
    facets(A, r, [5.15, ...stripes.filter((v) => v > 7.4 && v < 17.3)], (G, m, k) => { if (k > 0.98) for (const y of S) G.window(m, y - 0.02, 0.5, 1.95, { ...o, bars: [0, 0], fw: 0.11 }); });
    f.band(K.ring(1.58), 17.4, 17.6, 0.06, STONE); f.walls(K.ring(1.6), 17.6, 19.2, BRICK); f.band(K.ring(1.6), 19.05, 19.2, 0.08, TRIM); p.prism(K.ring(1.6), 19.1, 19.22, RED, RED);
    K.faces(1.6, 0.98, (e) => { const F = front(f, e); F.window(e.len / 2, 18.1, 0.5, 0.62, { ...o, bars: [0, 0], arch: false, fw: 0.05 }); F.block(e.len / 2, 1.15, 19.2, 19.75, 0.05, BRICK); for (const u of [-0.55, 0.55]) F.block(e.len / 2 + u, 0.22, 16.95, 17.6, 0.2, STONE); });
    K.stack([[1.45, 19.22], [0.85, 19.75], [0.62, 20.3], [0.62, 21]], RED); p.prism(K.ring(0.66), 20.95, 21.05, RED, RED);
    f.walls(pier, 19.2, 19.9, BRICK); f.quad(TRIM, ...pier.map(([x, z]) => [x, 19.9, z]), UP);
  }
  FC.window(mid, 0.35, 2.5, 4, { frame: STONE, fw: 0.42, out: 0.2, arch: true, glass: OAK, bar: OAK, bars: [1, 2], door: true, panes: true, depth: 0.45 }); for (const s of [-1, 1]) FC.block(mid + s * 1.5, 0.62, -drop, 1.5, 0.32, STONE); FC.block(mid, 3.6, -drop, 0.33, 0.7, STONE); FC.block(mid, 0.42, 4.25, 4.95, 0.28, STONE);
  lattice(f, C, mid - inside, mid + inside, 5.02, 5.42, YELLOW, TRIM); FC.block(mid, inside * 2, 4.88, 5, 0.08, BRICK);
  S.forEach((y, k) => {
    if (k < 3) for (const s of [-0.85, 0.85]) FC.window(mid + s, y - 0.25, 1.05, 2.1, { ...o, bars: [1, 1] }); else FC.window(mid, y - 0.25, 2.5, 2.35, { ...o, bars: [3, 1], arch: 1, fw: 0.4, out: 0.08 });
    balcony(f, ...at(C, mid), C.n, y - 0.4, 1.62, k ? 0.95 : 0.4, YELLOW, IRON, YELLOW, false);
  });
  ledge(f, { ...C, a: at(C, mid - inside), b: at(C, mid + inside), len: inside * 2 }, 17.75, 18, 0.12, TRIM); FC.lines(stripes, 0.06, TRIM, mid - inside, mid + inside);
  balcony(f, ...at(C, mid, -0.4), C.n, EAVE + 0.35, inside, 0.6, RED, IRON, RED, false);
  FR.lines(stripes, 0.06, TRIM); FV.lines(stripes, 0.06, TRIM);
  for (const [e, ts] of [[R, [2, 4.6, 7.2, 9.8, 15.8, 18.4, 21, 23.6, 26.2, 28.8]], [V, [12.6, 15.2, 17.8, 26.8, 29.6]]]) for (const t of ts) f.dormer(...at(e, t, -0.55), ...e.n, EAVE + 0.75, 1.05, 1.35, 1.5, RED, RED, { bars: [1, 0], bar: SASH, frame: RED });
  // Yard: cream walls, green windows, two round stair towers taller than the eaves.
  const inYard = { frame: GREEN, bar: GREEN, arch: 0.18, fw: 0.09 }; for (const [i, ts] of [[4, [1.5, 4.6, 11.4, 14.4]], [7, [1.6, 4.5, 10.7, 13.7]]]) for (const t of ts) for (const y of [low(p, E[i], t, 1.3), ...S.map((v) => v - 0.9)]) f.window(...at(E[i], t), ...E[i].n, y, 1.05, 1.65, { ...inYard, out: 0.02, bars: [1, 1], lit: 0.4, depth: 0 }); for (const i of [4, 7]) ledge(f, E[i], EAVE - 0.3, EAVE - 0.12, 0.12, TRIM);
  for (const [i, t] of [[4, 8.2], [7, 7.6]]) {
    const e = E[i], c = at(e, t, 0.2), A = around(p, { x: c[0], z: c[1], n: e.n }, 14), r = 1.55; f.walls(A.ring(r), -drop, EAVE + 1.3, CREAM); f.band(A.ring(r), EAVE + 1.05, EAVE + 1.3, 0.1, TRIM); A.stack([[r + 0.12, EAVE + 1.3], [0.1, EAVE + 1.85]], RED);
    A.faces(r, 0.95, (q) => { for (const y of [2.6, 5.7, 8.8, 11.9, 15, 17.2]) front(f, q).window(q.len / 2, y, 0.5, 1.35, { ...inYard, lit: 0.5, bars: [0, 1], depth: 0 }); });
  }
  for (const [e, t, b] of [[R, 11, 5.4], [R, 26, 5.4], [V, 9, 5], [V, 24, 5]]) f.chimney(...at(e, t, -b), EAVE + 2.8, EAVE + 5, 1.5, 0.8, CHIMNEY);
  // Front garden: a low wall of granite with an iron fence. In the photograph it is closed before the portal; the map's footpath leads to the door there, so it is open here.
  for (const [a, b] of GARDEN) {
    const e = edge(a, b), g = Math.max(p.ground(...a), p.ground(...b)), ring = [a, b, off(b, e.n, -0.35), off(a, e.n, -0.35)], top = g + 0.45; f.walls(ring, -drop, top, ROUGH); f.quad(STONE, ...ring.map(([x, z]) => [x, top, z]), UP);
    const M = (t) => off(at(e, t), e.n, -0.17), k = Math.max(2, Math.round(e.len / 0.16)); for (const y of [0.14, 0.86]) { const [x, z] = M(0), [u, w] = M(e.len); p.limb([x, top + y, z], [u, top + y, w], 0.018, 0.018, IRON, 4); }
    for (let i = 0; i <= k; i++) { const [x, z] = M((e.len * i) / k); p.limb([x, top, z], [x, top + 0.98, z], 0.011, 0.011, IRON, 3); }
  }
}
/** Rectangle round a point, its long side across the direction `n`. */
const round4 = ([x, z], n, w, d) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + n[1] * u + n[0] * v, z - n[0] * u + n[1] * v]);

/* ---------- Sveagatan 10 and Majorsgatan 5 ---------- */
function hedlund(p, f, drop) {
  const WALL = brick('#c58a72'), STRIPE = plaster('#d6b06a'), BUFF = brick('#dcc08a'), BAND = granite('#a5897c'), LINTEL = plaster('#7d3330'), BLIND = plaster('#dcd3bd');
  const EAVE = 16.2, FOOT = 1.9, BASE = 5, S = [6, 9.1, 12.3], n = HEDLUND.length, o = { frame: STRIPE, bar: SASH, bars: [1, 1], fw: 0.14, out: 0.03, arch: 0.2, depth: 0.26, lit: 0.4 };
  const E = shell(p, f, HEDLUND, BASE, EAVE, [[4.4, 3.4], [5.4, 3.6]], { wall: WALL, side: BUFF, roof: RED, party: [n - 4, n - 1], yard: [n - 3, n - 2] }), V = E[0], N = E[3], M = E[6], fronts = E.slice(0, 7), SF = [V, N, M].map((e) => front(f, e)), [FV, FN, FM] = SF;
  wallsUp(f, E, FOOT, BASE, () => BUFF); wallsUp(f, E, -drop, FOOT, (i) => (i < 7 ? ROUGH : BUFF));
  const red = [5.55, 6.5, 7, 7.5, 8.35, 9.55, 10.05, 10.55, 11.75, 12.75, 13.3, 14.3], grey = [2.35, 2.95, 3.55, 4.15, 4.6];
  const courses = (F) => { F.lines(red, 0.075, STRIPE); F.lines(grey, 0.2, BAND, 0, F.e.len, 0.02); };
  /** Everything that runs round the whole house, on one stretch of wall. */
  const girdle = (e, slots = true) => { // slots: the row of openings under the eaves
    ledge(f, e, FOOT - 0.12, FOOT + 0.05, 0.1, STONE); ledge(f, e, BASE - 0.1, BASE + 0.08, 0.12, STONE); ledge(f, e, BASE + 0.08, BASE + 0.24, 0.06, BAND);
    { const g = Math.min(p.ground(...e.a), p.ground(...e.b)); f.block(...at(e, e.len / 2), ...e.n, e.len, -drop, g + 0.62, 0.07, STONE); }
    if (!slots) return;
    ledge(f, e, 14.72, 14.86, 0.08, STRIPE); const k = Math.max(1, Math.round(e.len / 0.62)); for (let i = 0; i < k; i++) { f.block(...at(e, (e.len * (i + 0.5)) / k), ...e.n, 0.24, 15, 15.6, 0.02, DARK); f.block(...at(e, (e.len * i) / k + 0.02), ...e.n, 0.3, 14.86, 15.7, 0.08, WALL); } ledge(f, e, 15.7, 15.98, 0.16, WALL);
  };
  /** Paired windows on two floors, three on the top one, a wide one below, blind cellar arches in the foot. */
  const pairs = (F, t, wide = 2.1) => {
    for (const s of [-0.68, 0.68]) { F.window(t + s, S[0], 0.95, 1.85, o); F.window(t + s, S[1], 0.95, 1.95, o); } for (const s of [-1, 0, 1]) F.window(t + s, S[2], 0.72, 1.7, { ...o, arch: false, fw: 0.08, bars: [1, 1] });
    F.block(t, 2.9, S[2] + 1.82, S[2] + 2, 0.05, LINTEL); lattice(f, F.e, t - 1.25, t + 1.25, 8.15, 8.72, STRIPE, LINTEL, 0.3); F.keep(t - 1.3, t + 1.3, 8.1, 8.8); hoodArc(f, F.e, t, S[1] + 1.95, 2.75, STRIPE);
    F.window(t, 2.55, wide, 1.95, { ...o, arch: 0.4, bars: [2, 1], fw: 0.2 }); for (const s of [-0.9, 0, 0.9]) cellar(F, t + s);
  };
  const cellar = (F, t, w = 0.42) => { const g = p.ground(...at(F.e, t)), y = Math.max(0.7, g + 0.66); if (y < 1.05) F.window(t, y, w, 1.62 - y, { frame: BUFF, glass: BLIND, door: false, bars: [0, 0], arch: Math.min(w / 2, 0.21), fw: 0.12, out: 0.06, depth: 0.12 }); };
  const single = (F, t) => { F.window(t, S[0], 0.95, 1.85, o); F.window(t, S[1], 0.95, 1.95, o); F.window(t, S[2], 0.95, 1.7, { ...o, arch: false }); F.window(t, 2.55, 1.1, 1.85, { ...o, fw: 0.2 }); cellar(F, t); };
  const slit = (F, t) => { for (const y of S) F.window(t, y + 0.1, 0.34, 1.05, { ...o, bars: [0, 0], fw: 0.09, arch: 0.12 }); };
  /** Stone porch with a pointed top round a house door. */
  const portal = (F, t) => { const g = p.ground(...off(at(F.e, t), F.e.n, 0.6)); F.window(t, g + 0.12, 1.15, 2.25, { frame: BAND, glass: SASH, bar: SASH, door: true, fan: false, bars: [1, 2], fw: 0.1, out: 0.06, depth: 0.5 }); F.window(t, g + 2.75, 1.05, 0.95, { ...o, arch: 0.3, bars: [1, 0], frame: BAND }); for (const s of [-0.85, 0.85]) F.block(t + s, 0.3, g + 2.3, g + 4.3, 0.2, BAND); F.hood(t, g + 4.3, 2, BAND, 'tri', 0.95); F.block(t, 1.7, g - 1, g + 0.1, 0.45, STONE); F.keep(t - 1, t + 1, -9, g + 4.4); };
  // The gables beside the corner stand a little forward, from the ground to their points.
  const wing = (e, c, side, entrance) => {
    const B = bay(f, e, c - 1.75, c + 1.75, 0.22), G = front(f, B.face), t = 1.75, set = { ...o, depth: 0.16 }; f.walls(B.ring, BASE, EAVE, WALL); f.walls(B.ring, FOOT, BASE, BUFF); f.walls(B.ring, -drop, FOOT, ROUGH); girdle(B.face, false);
    S.forEach((y, k) => { G.window(t + side * 0.55, y, 0.95, 1.85, { ...set, arch: k < 2 ? 0.2 : false }); G.window(t - side * 0.75, y + 0.2, 0.36, 1.1, { ...set, bars: [0, 0], fw: 0.09, arch: 0.12 }); }); G.block(t, 3.1, 8.55, 8.68, 0.06, LINTEL); G.block(t + side * 0.55, 1.4, S[2] + 1.97, S[2] + 2.12, 0.05, LINTEL);
    for (const s of [-0.42, 0.42]) G.window(t + s, 14.75, 0.5, 1.3, { ...set, bars: [0, 1], arch: true, fw: 0.12 });
    if (entrance) portal(G, t - side * 0.3); else { G.window(t + side * 0.55, 2.55, 1, 1.85, set); const g = p.ground(...at(B.face, t - side * 0.85)); G.window(t - side * 0.85, g + 0.1, 0.95, 1.75, { frame: BAND, glass: LINTEL, door: false, bars: [0, 0], fw: 0.08, out: 0.03, depth: 0.14 }); cellar(G, t + side * 0.55); G.keep(t - side * 0.85 - 0.6, t - side * 0.85 + 0.6, -9, g + 2); }
    courses(G); gable(f, B.face, t, EAVE, [[0, 1.85], [3.35, 0.14], [3.55, 0]], WALL, RED, RED, 4.2);
    const P = onto(...at(B.face, t), B.face.n), F3 = [B.face.n[0], 0, B.face.n[1]], q = 0.17; for (let r = 0; r < 14; r++) { const y = EAVE + 0.35 + r * q, half = 1.85 * (1 - (y + q - EAVE) / 3.45) - 0.3; for (let u = -9; u < 9; u++) if ((u + r) % 2 && (u + 1) * q <= half && u * q >= -half) f.quad(STRIPE, P(u * q, y, 0.04), P((u + 1) * q, y, 0.04), P((u + 1) * q, y + q, 0.04), P(u * q, y + q, 0.04), F3); }
    const [x, z] = at(B.face, t, -0.15); f.walls(round4([x, z], B.face.n, 0.2, 0.2), EAVE + 3, EAVE + 4.3, RED); f.quad(RED, ...round4([x, z], B.face.n, 0.2, 0.2).map(([a, b]) => [a, EAVE + 4.3, b]), UP);
    for (const u of [-0.12, 3.62]) { F2(e).drain(c - 1.75 + u, -drop, EAVE, PIPE, 0.18); }
  };
  const F2 = (e) => (e === V ? FV : FM), L = V.len;
  const part = (e, a, b) => edge(at(e, a), at(e, b)); girdle(part(V, 0, L - 3.7)); girdle(part(M, 3.7, M.len)); girdle(part(V, L - 0.2, L), false); girdle(part(M, 0, 0.2), false); for (const e of fronts.slice(1, 6)) girdle(e);
  wing(V, L - 1.95, -1, false); wing(M, 1.95, 1, true);
  for (const s of [5.7, 10, 14.4]) pairs(FV, L - s); for (const s of [18.2, 21.2]) single(FV, L - s); portal(FV, L - 23.2);
  for (const t of [5.8, 11, 18.6]) pairs(FM, t); for (const t of [8.4, 14.6]) slit(FM, t); portal(FM, 14.6);
  // The corner itself.
  { const t = N.len / 2; for (const s of [-0.75, 0.75]) { FN.window(t + s, S[0], 1.1, 1.9, o); FN.window(t + s, S[1], 1.1, 1.95, o); } for (const s of [-0.95, 0, 0.95]) FN.window(t + s, S[2], 0.78, 1.75, { ...o, arch: false, fw: 0.07 }); FN.block(t, 2.95, S[2] + 1.88, S[2] + 2.05, 0.05, LINTEL); lattice(f, N, 0.05, N.len - 0.05, 8.15, 8.72, STRIPE, LINTEL, 0.3); FN.keep(0, N.len, 8.1, 8.8); hoodArc(f, N, t, S[1] + 1.98, 2.95, STRIPE);
    FN.window(t, 2.45, 2.5, 2.1, { ...o, arch: 0.35, bars: [3, 1], fw: 0.16 }); for (const s of [-1.42, 1.42]) FN.block(t + s, 0.16, 3.5, 4.2, 0.2, BAND); cellar(FN, t, 0.8); }
  for (const e of fronts) courses(e === V ? FV : e === M ? FM : e === N ? FN : front(f, e));
  // Roof: tiny pointed dormers, the great chimney behind the corner.
  const vent = (e, t, up, w = 0.6) => { const run = 4.85 / 3.4, [x, z] = at(e, t, 0.45 - up * run), P = onto(x, z, e.n), y = EAVE + up, h = w * 0.95, B = [e.n[0], 0, e.n[1]]; f.tri(RED, P(-w, y - 0.1), P(w, y - 0.1), P(0, y + h), B); f.tri(DARK, P(-w * 0.55, y + 0.1, 0.02), P(w * 0.55, y + 0.1, 0.02), P(0, y + h * 0.72, 0.02), B); for (const s of [-1, 1]) { const q = [s * e.n[1], 1, -s * e.n[0]], a = P(s * (w + 0.12), y - 0.2, 0.14), b = P(0, y + h + 0.08, 0.14), c = P(0, y + h + 0.08, -h * run - 0.2); f.tri(RED, a, b, c, q); f.tri(RED, a, b, c, q.map((v) => -v)); } };
  for (const s of [5.7, 9.4, 13, 16.6, 20.2]) vent(V, L - s, 1.1); for (const t of [5.8, 9.4, 13, 16.6]) vent(M, t, 1.1); vent(N, N.len / 2, 1.5, 0.8); vent(V, L - 0.2, 1.5, 0.7); vent(M, 0.2, 1.5, 0.7);
  { const mid = at(N, N.len / 2, -6), shaft = round4(mid, N.n, 1.5, 0.65), rim = round4(mid, N.n, 1.3, 0.45); f.walls(shaft, EAVE + 2, EAVE + 5, CHIMNEY); f.band(shaft, EAVE + 5, EAVE + 5.08, 0.25, ROUGH); f.slope(p.grow(shaft, 0.25), rim, EAVE + 5.08, EAVE + 5.4, ROUGH); f.quad(DARK, ...rim.map(([x, z]) => [x, EAVE + 5.4, z]), UP); }
  f.chimney(...at(V, 5, -5.6), EAVE + 3, EAVE + 5.2, 1.4, 0.8, CHIMNEY); f.chimney(...at(M, 17, -5.6), EAVE + 3, EAVE + 5.2, 1.4, 0.8, BUFF);
  // Yard: yellow brick with red courses, a stair bay in the longer wing, iron balconies.
  { const [Y1, Y2] = [E[n - 3], E[n - 2]], st = bay(f, Y2, Y2.len - 6.9, Y2.len - 3.6, 0.9, 0.5), yard = { frame: LINTEL, bar: SASH, arch: 0.18, fw: 0.06, out: 0.02, bars: [1, 1], depth: 0, lit: 0.4 }, [G1, G2, G3] = [Y1, Y2, st.face].map((e) => front(f, e));
    f.walls(st.ring, -drop, EAVE - 0.2, BUFF); f.slope(st.ring, st.ring.map((v) => off(v, Y2.n, -0.8)), EAVE - 0.2, EAVE + 0.4, RED);
    for (const [G, ts, out] of [[G1, [1.5, 4.4, 7.3, 10.2, 13.1], [4.4, 10.2]], [G2, [2.2, 5, 7.9, 9.9, 16.2], [9.9]]]) for (const t of ts) for (const y of [3.2, ...S]) { const open = y >= S[0] && out.includes(t); if (t !== 9.9 || open) G.window(t, open ? y - 0.3 : y, open ? 0.95 : 1.05, open ? 2.1 : 1.65, { ...yard, bars: [1, open ? 2 : 1] }); if (open) balcony(f, ...at(G.e, t), G.e.n, y - 0.35, 1.2, 1, STONE, IRON, STONE, false); }
    for (const y of [2.2, 4.6, 7.6, 10.7, 13.4]) G3.window(st.face.len / 2, y, 0.8, 1.5, { ...yard, lit: 0.5 });
    G2.keep(Y2.len - 6.9, Y2.len - 3.6, -9, EAVE); for (const G of [G1, G2, G3]) G.lines([2.6, 4.2, 5.4, 6.9, 8.5, 10, 11.6, 13.1, 14.7], 0.075, LINTEL); }
}
/** Flat segment of a brick arch over a pair of windows. */
function hoodArc(f, e, t, y, w, hex, k = 8) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], Q = (i, r) => { const u = (i / k) * 2 - 1; return P(u * (w / 2 + r), y + 0.42 * (1 - u * u) + r, 0.045); };
  for (let i = 0; i < k; i++) f.quad(hex, Q(i, 0), Q(i + 1, 0), Q(i + 1, 0.16), Q(i, 0.16), N);
}
