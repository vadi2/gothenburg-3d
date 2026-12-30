// Sveagatan 1, the corner house towards Djupedalsgatan in Kommendantsängen: cream plaster over a brick ground floor with round stone arches, three
// round bays under small roofs of their own. The city's survey dates the houses along Djupedalsgatan to 1902 to 1912.
// The portal, the arches beside it, the bay next to it and its balcony are read off one photograph, heights scaled in its brick courses (storeys of 3.6 m);
// the eaves are the base map's (36.1 m over the sea); the places of the three
// bays, the roofs and the yard off the city's aerial photograph. Guesses: the rest of both fronts repeats what the photograph shows, how the bays end
// under the roofs, the dormers' size, and the windows to the yard. Shop names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, onto } from './corner-turrets.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { low, shell } from './linne-east.js';
import { ledge, off } from './linne-row.js';
import { balcony } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const CREAM = plaster('#e3d3a3'), TRIM = plaster('#cdbd8e'), BRICK = brick('#9f796c'), STONE = granite('#a29d92'), ROUGH = granite('#8b8279'), ROOF = paint('#7a6963', 'copper'), CHIMNEY = brick('#a17c6d');
const SASH = flat('#43322d'), PLUM = flat('#4b2f3a'), IRON = flat('#232527'), OAK = wood('#a8764a'), GLOBE = flat('#e9e6dc'), PIPE = flat('#37312f');

const O = [-800, 1360];
// The house on the left: Sveagatan from the south, the cut corner, Djupedalsgatan; then the neighbour, the yard, the neighbour.
const PLAN = [[-792, 1376.5], [-797.7, 1350], [-799.1, 1349.1], [-820.9, 1354], [-818, 1366.9], [-806.6, 1364.8], [-807.4, 1372.3], [-806.1, 1379.5]].map(([x, z]) => [x - O[0], z - O[1]]);
const BASE = 3.85, EAVE = 18.9, FLOOR = 3.58, S = [0, 1, 2, 3].map((k) => 4.1 + k * FLOOR), PORTAL = 17.7;
/** Arches at street level: place on the front, a door or not, top of the opening. */
const SHOPS_V = [[1.7], [3.1, true], [4.5], [7.7], [9.1, true], [10.5], [12.25], [13.65], [15.05, true], [20.35, true], [21.75], [23.15], [25.4]];
const SHOPS_N = [[2.4], [5.6, false, 2.1], [7, true, 2.1], [8.4, false, 2.1], [11, false, 1.6], [12.4, true, 1.6], [15.2, false, 1.1], [16.6, false, 1.1], [19.2, true, 0.7], [20.6, false, 0.7]];

export default [{ name: 'Sveagatan 1, corner of Djupedalsgatan', at: [-803, 1358], origin: O, heading: 0, door: [5, -0.9], build }];

/** Round arch of dressed stone on two imposts, with a rough keystone: `r` is the opening's half width, `y` where the arch begins,
 * `ends` how far it may reach to the left and right: neighbours meet in the middle and share an impost. */
function arch(f, F, t, y, r, thick, d, ends = [r + thick, r + thick]) {
  const P = onto(...at(F.e, t), F.e.n), N = [F.e.n[0], 0, F.e.n[1]], K = 10, ray = (i, q, v) => { const a = (Math.PI * i) / K; return P(Math.max(-ends[0], Math.min(ends[1], Math.cos(a) * q)), y + Math.sin(a) * q, v); };
  for (let i = 0; i < K; i++) {
    const m = (Math.PI * (i + 0.5)) / K, up = [N[0] * 0.01 + F.e.n[1] * Math.cos(m), Math.sin(m), N[2] * 0.01 - F.e.n[0] * Math.cos(m)], o = r + thick;
    f.quad(STONE, ray(i, r, d), ray(i, o, d), ray(i + 1, o, d), ray(i + 1, r, d), N); f.quad(STONE, ray(i, o, 0), ray(i, o, d), ray(i + 1, o, d), ray(i + 1, o, 0), up); f.quad(STONE, ray(i, r, 0), ray(i, r, d), ray(i + 1, r, d), ray(i + 1, r, 0), up.map((v) => -v));
  }
  ends.forEach((q, i) => F.block(t + (i ? 1 : -1) * ((r + q) / 2), q - r + (q < r + thick ? 0 : 0.04), y - 0.16, y, d + 0.05, ROUGH));
  F.block(t, thick, y + r - 0.04, y + r + thick + 0.1, d + 0.06, ROUGH);
}

function build(p, f, drop) {
  const E = shell(p, f, PLAN, BASE, EAVE, [[1.1, 2.7], [2, 3.2]], { wall: CREAM, roof: ROOF, over: 0.4, party: [3, 7], yard: [4, 5, 6] }), [V, C, N] = E, [FV, FC, FN] = [V, C, N].map((e) => front(f, e));
  E.forEach((e, i) => f.quad(i < 3 ? BRICK : CREAM, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], BASE, e.b[1]], [e.a[0], BASE, e.a[1]], [e.n[0], 0, e.n[1]]));
  const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.09, out: 0.015, depth: 0.2, lit: 0.4 }, sill = (F, t, y, w) => F.block(t, w + 0.3, y - 0.12, y - 0.04, 0.09, TRIM);
  const column = (F, t, w = 1.1) => { for (const y of S.slice(1)) { F.window(t, y, w, 1.95, o); sill(F, t, y, w); } };
  const first = (F, t, w = 1.5) => F.window(t, S[0], w, 1.85, { ...o, bars: [w > 1.3 ? 2 : 1, 1] });
  /** One arch at street level: a shop door, or a window over a brick breast. */
  const shop = (F, list, [t, door, top = 2.6]) => { const g = p.ground(...off(at(F.e, t), F.e.n, 0.5)), y = door ? g + 0.08 : low(p, F.e, t, -2.6) + 0.2; F.window(t, y, 1.04, top - y, { ...o, frame: PLUM, bar: PLUM, bars: [0, door ? 1 : 0], arch: true, lit: 0.85, ...(door && { door: true, glass: PLUM, panes: true }) }); const near = (s) => list.some(([u]) => Math.abs(u - t - s * 1.4) < 0.01); arch(f, F, t, top - 0.6, 0.62, 0.3, 0.09, [-1, 1].map((s) => (near(s) ? 0.7 : 0.92))); };
  /** Round bay from the second floor up, on two consoles; `way` is the side (-1 or 1) of its balcony door. */
  const oriel = (F, t, way = 0) => {
    const e = F.e, c = off(at(e, t), e.n, -0.55), A = around(p, { x: c[0], z: c[1], n: e.n }, 8), r = 2, top = EAVE + 1.3;
    A.stack([[1.6, 6.4], [1.85, 6.7], [r, 7]], CREAM); f.walls(A.ring(r), 7, top, CREAM);
    const doorway = (q, k, [x, z]) => k > 0.5 && k < 0.9 && Math.sign((x - c[0]) * e.n[1] - (z - c[1]) * e.n[0]) === way;
    f.band(A.ring(r), 7, 7.07, 0.05, TRIM); A.faces(r, -0.1, (q, k, m) => { if (!doorway(q, k, m)) for (const y of [7.2, 7.4]) f.block(...m, ...q.n, q.len + 0.04, y, y + 0.07, 0.05, TRIM); }); f.band(A.ring(r), top - 0.2, top, 0.12, TRIM);
    A.faces(r, 0.5, (q, k, m) => {
      const G = front(f, q), out = doorway(q, k, m);
      for (const y of S.slice(1)) if (out) G.window(q.len / 2, y - 0.42, 0.8, 2.35, { ...o, bars: [0, 1] }); else G.window(q.len / 2, y, k > 0.9 ? 1.1 : 0.85, 1.95, { ...o, bars: [k > 0.9 ? 1 : 0, 1] });
    });
    A.stack([[r + 0.3, top], [0.05, top + 2.1]], ROOF);
    for (const s of [-1.05, 1.05]) { F.block(t + s, 0.36, 5.95, 6.42, 0.4, CREAM); F.block(t + s, 0.3, 5.2, 5.95, 0.2, CREAM); }
  };
  const DOORS = new Map([[FV, SHOPS_V], [FC, []], [FN, SHOPS_N]].map(([F, list]) => [F, list.filter((s) => s[1]).map(([t]) => [t, 0.62])])); DOORS.get(FV).push([PORTAL, 1.1]);
  for (const F of [FV, FC, FN]) {
    const e = F.e;
    ledge(f, e, 3.55, 3.87, 0.14, STONE); ledge(f, e, EAVE - 0.55, EAVE - 0.42, 0.08, TRIM); ledge(f, e, EAVE - 0.32, EAVE - 0.12, 0.2, CREAM);
    // A low foot of rough stone, stepping with the street, open at the doors.
    const gaps = DOORS.get(F).map(([t, half]) => [t - half, t + half]).sort((a, b) => a[0] - b[0]); let from = 0;
    for (const [a, b] of [...gaps, [e.len, 0]]) { const k = Math.ceil((a - from) / 2), w = (a - from) / k; for (let i = 0; i < k; i++) F.block(from + w * (i + 0.5), w, -drop, Math.min(p.ground(...at(e, from + w * i)), p.ground(...at(e, from + w * (i + 1)))) + 0.42, 0.06, ROUGH); from = b; }
  }
  // Sveagatan.
  for (const t of [2, 4, 5.9, 12.3, 14.05, 15.85, PORTAL, 24.4, 26]) column(FV, t);
  for (const t of [2, 5.2, 9.1, 11.8, 14.6]) first(FV, t, t === 9.1 ? 1.35 : 1.5); first(FV, 21.1, 1.35); first(FV, 24.8);
  for (const s of SHOPS_V) shop(FV, SHOPS_V, s);
  oriel(FV, 9.1); oriel(FV, 21.1, -1);
  // The portal of No. 1 under its stepped frame, and the framed window over it.
  FV.block(PORTAL, 3.5, 3.55, 4, 0.2, STONE); for (const s of [-1, 1]) { FV.block(PORTAL + s * 1.68, 0.16, 0.3, 3.55, 0.12, STONE); FV.block(PORTAL + s * 1.45, 0.34, 4, 4.24, 0.12, STONE); FV.block(PORTAL + s * 0.82, 0.24, 4, 5.98, 0.06, STONE); FV.block(PORTAL + s * 0.99, 0.1, 4, 6.08, 0.03, BRICK); }
  FV.block(PORTAL, 1.88, 5.85, 5.98, 0.06, STONE); FV.block(PORTAL, 2.08, 5.98, 6.08, 0.03, BRICK); FV.window(PORTAL, 4.15, 1.24, 1.62, { ...o, bars: [1, 0] });
  { const y = p.ground(...off(at(V, PORTAL), V.n, 0.5)) + 0.05; FV.window(PORTAL, y, 2, 3.1 - y, { ...o, frame: OAK, bar: OAK, glass: OAK, bars: [1, 2], arch: true, door: true, panes: true, depth: 0.35 }); arch(f, FV, PORTAL, 2.06, 1.1, 0.42, 0.12); }
  for (const s of [-1, 1]) { const [x, , z] = onto(...at(V, PORTAL), V.n)(s * 1.32, 0, 0.3); FV.block(PORTAL + s * 1.32, 0.09, 2.2, 2.5, 0.3, IRON); p.ball(0.15, GLOBE, x, 2.66, z); }
  S.slice(1).forEach((y, i) => { const t = 18.94, Y = y - 0.47; balcony(f, ...at(V, t), V.n, Y, 1.37, 1.15, IRON, IRON, CREAM, false); if (i < 2) { const [x, z] = off(at(V, t - 1.27), V.n, 1.08); p.limb([x, Y + 0.95, z], [x, Y + FLOOR - 0.19, z], 0.022, 0.022, IRON, 5); } });
  // The cut corner and Djupedalsgatan, where the street falls away and the ground floor grows taller.
  column(FC, C.len / 2, 0.8); first(FC, C.len / 2, 0.8);
  for (const t of [1.5, 3.4, 10.6, 12.6, 14.6, 16.7, 18.8, 20.8]) column(FN, t); for (const t of [2.2, 7, 11.2, 14.6, 17.8, 20.6]) first(FN, t, t === 7 ? 1.35 : 1.5);
  for (const s of SHOPS_N) shop(FN, SHOPS_N, s);
  for (const t of [15.2, 16.6, 19.2, 20.6]) FN.window(t, 2, 0.9, 1.25, { ...o, arch: 0.12 });
  oriel(FN, 7);
  for (const F of [FV, FN]) F.lines([6.12], 0.05, TRIM);
  for (const [e, t] of [[V, 0.3], [V, 6.62], [N, 0.4], [N, 21.9]]) f.drain(e, t, -drop, EAVE, { out: 0.1, hex: PIPE });
  for (const [e, ts] of [[V, [2.6, 5.2, 12.9, 15.7, 18.3, 24.8]], [N, [2.6, 11.4, 14.4, 17.4, 20.2]]]) for (const t of ts) f.dormer(...at(e, t, -0.05), ...e.n, EAVE + 0.75, 1.05, 1.3, 1.5, ROOF, ROOF, { bars: [1, 0], bar: SASH, frame: ROOF });
  // Yard: the same cream, a round stair bay under its own roof.
  const rows = (e, ts) => { for (const t of ts) for (const y of [low(p, e, t, 1), ...S]) f.window(...at(e, t), ...e.n, y, 1.05, 1.8, { ...o, depth: 0 }); };
  rows(E[4], [1.4, 8.4, 10.4]); rows(E[5], [2, 5]); rows(E[6], [2, 5]);
  const c = at(E[4], 4.9), A = around(p, { x: c[0], z: c[1], n: E[4].n }, 14), top = EAVE + 1; f.walls(A.ring(1.7), -drop, top, CREAM); f.band(A.ring(1.7), top - 0.2, top, 0.08, TRIM); A.stack([[1.85, top], [0.05, top + 1.3]], ROOF);
  A.faces(1.7, 0.95, (q) => { for (let k = 0; k < 5; k++) front(f, q).window(q.len / 2, 2.6 + k * FLOOR, 0.52, 1.5, { ...o, bars: [0, 1], depth: 0 }); });
  for (const [e, t, b] of [[V, 5, 6], [V, 16, 6], [N, 5, 6], [N, 15, 6]]) f.chimney(...at(e, t, -b), EAVE + 2.8, EAVE + 4.4, 1.5, 0.8, CHIMNEY);
}
