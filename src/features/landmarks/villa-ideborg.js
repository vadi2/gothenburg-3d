// The last small house on Linnégatan (no. 32 A, 1897): two floors of wood over a plastered one, under a blue-grey sheet roof with a pointed gable at the
// corner, and the one-storey row of shops from 1931 in front of it, whose roof is the villa's terrace.
// Read off two of the city museum's black and white photographs: the north half of the front, the gable, the roof, the shop row. Heights are scaled in
// them. Guesses: every colour but the roof's, the south half of the front behind a tree, the sides and the back, the terrace's rail and parasols. Names are left out.
import { paint } from '../../core/landmark-kit.js';
import { awning, onto } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { inner, shell } from './linne-east.js';
import { edge, ledge, off, rail } from './linne-row.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), flat = (h) => paint(h, 0), wood = (h) => paint(h, 'wood');
const BOARDS = wood('#c9bf9f'), TRIM = plaster('#dcd8cc'), ROOF = paint('#83919d', 'copper'), FOOT = plaster('#bdb5a2'), JOINT = flat('#8b8474'), SASH = flat('#4b3b30'), OAK = wood('#5a3a2a'), IRON = flat('#26282a'), UP = [0, 1, 0];
const VILLA = [[0, 0], [-4.2, 18.3], [3.3, 19.7], [11.5, 19.3], [15.6, 18], [12.2, 3.2]], SHOPS = [[0, 0], [-6.4, 26.2], [-5, 33.3], [3.6, 31.3], [0.8, 24.2], [5.8, 1.5]];
const DECK = 3.6; // the terrace above the pavement in front of the shops

export default [
  { name: 'Villa Ideborg', at: [-870, 1246], origin: [-876.4, 1235.4], heading: 0, door: [-9.4, 11.6], build: villa },
  { name: 'Linnégatan 32, shops', at: [-882, 1250], origin: [-882.2, 1233.9], heading: 0, door: [-3.6, 13.1], build: shops },
];

function villa(p, f, drop) {
  const Y = DECK, EAVE = Y + 9.7, E = shell(p, f, VILLA, -drop, EAVE, [[4.4, 4.3], [5.6, 4.6]], { wall: BOARDS, foot: FOOT, footTop: Y + 3.25, roof: ROOF, over: 0.6 }), M = E[0], F = front(f, M), o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.14, out: 0.06, depth: 0.12, lit: 0.45 };
  for (const e of E) { ledge(f, e, Y + 3.2, Y + 3.45, 0.12, TRIM); ledge(f, e, Y + 6.45, Y + 6.6, 0.07, TRIM); ledge(f, e, EAVE - 0.55, EAVE - 0.3, 0.1, TRIM); }
  const pair = (H, t, y, h = 1.75) => { for (const s of [-0.62, 0.62]) H.window(t + s, y, 0.86, h, o); H.block(t, 2.4, y - 0.2, y - 0.06, 0.14, TRIM); H.block(t, 2.4, y + h + 0.16, y + h + 0.3, 0.16, TRIM); };
  for (const y of [Y + 4.1, Y + 7.25]) { for (const t of [1.75, 5.4, 13.4, 17]) pair(F, t, y); F.window(9.4, y - 0.55, 1.5, 2.35, { ...o, bars: [2, 2] }); rail(f, M, 9.4, y - 0.62, 1.7, 1.25); }
  for (const t of [1.75, 5.4, 13.4, 17]) F.window(t, Y + 0.85, 1.5, 1.75, { ...o, bars: [2, 1] }); F.window(9.4, Y + 0.05, 1.5, 2.6, { ...o, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2] });
  for (const t of [0.15, 3.6, 7.5, 11.3, 15.2, M.len - 0.15]) F.block(t, 0.22, Y + 3.45, EAVE - 0.5, 0.08, TRIM); F.block(M.len / 2, M.len, Y - 0.1, Y + 0.35, 0.06, JOINT);
  for (const e of E.slice(1)) { const H = front(f, e), n = Math.max(1, Math.round(e.len / 3.1)); for (const t of spread(0.3, e.len - 0.3, n)) for (const y of [Y + 0.95, Y + 4.1, Y + 7.25]) if (y > p.ground(...at(e, t)) + 0.4) { H.window(t, y, 1.05, 1.7, o); H.block(t, 1.4, y - 0.18, y - 0.05, 0.1, TRIM); } H.lines(Array.from({ length: 7 }, (_, i) => Y + 0.3 + i * 0.42), 0.05, JOINT); }
  F.lines(Array.from({ length: 7 }, (_, i) => Y + 0.3 + i * 0.42), 0.05, JOINT);
  // The pointed gable at the corner, sheet all the way down, and small ones over the other windows.
  for (const [t, w, h] of [[1.75, 1.45, 4.6], [5.4, 1, 2.3], [13.4, 1, 2.3], [17, 1.3, 3.8]]) {
    const [x, z] = off(at(M, t), M.n, -w), P = onto(x, z, M.n), Q = [P(-w, 0, w), P(w, 0, w), P(w, 0, -w), P(-w, 0, -w)]; f.walls(Q.map((v) => [v[0], v[2]]), EAVE - 0.05, EAVE + 0.12, TRIM);
    f.slope(Q.map((v) => [v[0], v[2]]), Q.map((v) => [x + (v[0] - x) * 0.03 + M.n[0] * w * 0.55, z + (v[2] - z) * 0.03 + M.n[1] * w * 0.55]), EAVE + 0.12, EAVE + h, ROOF); f.dormer(...off(at(M, t), M.n, 0.04), ...M.n, EAVE + 0.12, w * 0.95, h * 0.33 + 0.35, 1, ROOF, ROOF, { ...o, fw: 0.09, trim: 0.35, sill: 0.15, rise: 0.3 });
    if (h > 3) { const [u, v] = off(at(M, t), M.n, -w * 0.45); p.limb([u, EAVE + h - 0.3, v], [u, EAVE + h + 1, v], 0.06, 0.02, IRON, 5); p.ball(0.12, IRON, u, EAVE + h + 0.35, v); }
  }
  f.chimney(6.5, 7.5, EAVE + 4, EAVE + 6.3, 1.4, 0.8, paint('#8d6a5e', 'brick')); f.chimney(4, 14, EAVE + 4, EAVE + 6, 1.1, 0.8, paint('#8d6a5e', 'brick'));
}

function shops(p, f, drop) {
  const WALL = plaster('#d2cfc6'), BOARD = plaster('#e0ddd4'), SLAB = paint('#98938a', 'paving'), CLOTH = ['#5d6a5c', '#b9b2a2', '#7a3f38'].map(flat), CREAM = flat('#d9d2c0'), E = SHOPS.map((a, i) => edge(a, SHOPS[(i + 1) % SHOPS.length])), M = E[0], F = front(f, M);
  f.walls(SHOPS, -drop, DECK, WALL); p.prism(SHOPS, DECK - 0.1, DECK, SLAB); f.band(SHOPS, DECK - 0.62, DECK + 0.1, 0.22, BOARD); f.band(SHOPS, DECK + 0.02, DECK + 0.1, 0.3, JOINT);
  const units = spread(0.4, M.len - 0.4, 5), room = (M.len - 0.8) / 5;
  units.forEach((t, i) => {
    const g = p.ground(...at(M, t)), y = g + 0.45, top = DECK - 0.75, o = { frame: SASH, bar: SASH, fw: 0.08, out: 0.03, depth: 0.25, lit: 0.9 };
    if (top - y > 0.7) { F.window(t - 0.75, y, room - 2.1, top - y, { ...o, bars: [1, 0] }); F.window(t + room / 2 - 0.95, g + 0.1, 0.95, top - g - 0.1, { ...o, bars: [0, 1] }); if (i !== 2) awning(f, at(M, t - 0.2), M.n, room - 0.8, Math.max(DECK - 1.25, g + 2.2), DECK - 0.55, 1.2, CLOTH[i % 3]); }
    F.block(t + room / 2, 0.35, -drop, DECK - 0.6, 0.1, BOARD);
  });
  { const e = E[1], H = front(f, e); H.block(e.len / 2, e.len - 0.6, DECK - 0.6, DECK - 0.55, 0.05, JOINT); }
  // Terrace: iron rail along the edge, parasols over small tables.
  const inset = inner(E, [0.15, 0.15, 0.15, 0.15, 0.15, 0.15]), G = E.map((_, i) => edge(inset[i], inset[(i + 1) % inset.length]));
  for (const e of [G[0], G[1], G[2], G[5]]) {
    const P = onto(...at(e, e.len / 2), e.n), h = e.len / 2, bar = (u0, u1, y0, y1) => { for (const d of [1, -1]) f.quad(IRON, P(u0, DECK + y0, 0.012 * d), P(u1, DECK + y0, 0.012 * d), P(u1, DECK + y1, 0.012 * d), P(u0, DECK + y1, 0.012 * d), [e.n[0] * d, 0, e.n[1] * d]); };
    bar(-h, h, 1, 1.05); bar(-h, h, 0.14, 0.18); for (let u = -h; u <= h; u += 0.16) bar(u - 0.009, u + 0.009, 0.14, 1.02);
  }
  for (const [t, d] of [[3, 1.9], [7.6, 2], [12.2, 2], [16.8, 2.1], [21.4, 2.4], [24.6, 4.6]]) {
    const [x, z] = off(at(M, t), M.n, -d); p.cyl(0.03, 0.03, 2.5, 6, IRON, x, DECK + 1.25, z); p.cyl(0.42, 0.42, 0.04, 12, JOINT, x, DECK + 0.74, z); p.cyl(0.25, 0.25, 0.05, 10, IRON, x, DECK + 0.03, z);
    const n = 8, q = (i, r, y) => [x + Math.cos((i / n) * 6.2832) * r, y, z + Math.sin((i / n) * 6.2832) * r]; for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n) * 6.2832, o = [Math.cos(m), 1.4, Math.sin(m)]; f.tri(CREAM, q(i, 1.45, DECK + 2.15), q(i + 1, 1.45, DECK + 2.15), [x, DECK + 2.65, z], o); f.tri(CREAM, q(i, 1.45, DECK + 2.13), q(i + 1, 1.45, DECK + 2.13), [x, DECK + 2.63, z], o.map((v) => -v)); }
  }
}
