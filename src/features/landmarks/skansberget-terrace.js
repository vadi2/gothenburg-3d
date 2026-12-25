// The restaurant dug into the foot of Skansberget at Övre Husargatan: one high floor towards the street and on top of it a deep balcony full of tables,
// with the slope and its garden behind. Plan and heights (balcony 16 m above the sea, the larger small roof 21 to 22 m): the city's base map; tables and
// roofs: its aerial photo of 2025; white folding chairs, cream parasols: photos of the restaurant's garden. Guesses: the whole front towards the street,
// the doors behind the balcony, the height of the lean-to, how many parasols stand there (the photo was taken in early spring).
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { at, wall } from './facade.js';
import { counter } from './haga-dragonen.js';
import { inner } from './linne-east.js';
import { edge, off } from './linne-row.js';

const flat = (h) => paint(h, 0), UP = [0, 1, 0], N3 = (n) => [n[0], 0, n[1]], V = ([x, z], y) => [x, y, z];
const O = [-392, 1216], local = (list) => list.map(([x, z]) => [x - O[0], z - O[1]]);
// The outline on the map, from the corner by the next house along the street and back along the hill.
const RING = local([[-374.7, 1212.3], [-392.6, 1211.4], [-395, 1213], [-409.6, 1228.2], [-401.2, 1235.7], [-397.9, 1231.5], [-402.4, 1227.7], [-400.5, 1225.6], [-396.3, 1223.2], [-388.7, 1222.3], [-381.7, 1222.7], [-380, 1225.1], [-378.4, 1228.8], [-375.4, 1228.8]]);
const E = RING.map((a, i) => edge(a, RING[(i + 1) % RING.length])), DECK = 14, STREET = 10.2;
// The balcony's floor in triangles, by the corners of the outline. The hill rises above it before the outline ends: opened there, up to 10 cm inside the walls.
const FLOOR = [[0, 1, 2, 8], [0, 8, 9, 10], [0, 10, 11, 13], [11, 12, 13], [2, 3, 7, 8], [3, 6, 7], [3, 4, 5, 6]].flatMap((l) => l.slice(2).map((c, i) => [l[0], l[i + 1], c]));
const IN = inner(E, E.map(() => 0.1)), PITS = FLOOR.map((t) => { const [a, b, c] = t.map((i) => IN[i]); return [a, b, c, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]]; }); // a pit has four corners

const RENDER = paint('#c9c4b7', 'ochre'), FOOT = paint('#7e7b75', 'granite'), BACK = paint('#a6a197', 'ochre'), BOARDS = paint('#8a7a66', 'wood'), RAIL = flat('#2a2d2e'), WHITE = flat('#e3dfd2'), CLOTH = flat('#e2d8c2'), POLE = flat('#9a7d55'), ROOF = flat('#b4bac0'), EDGE = flat('#d6d3ca'), GREEN = flat('#4f6a39'), POT = flat('#8c5b45');

function house(p, f, drop) {
  const g = f.fine ?? f; let n = 0; // tables so far
  E.forEach((e, i) => { wall(f, e, -drop, STREET + 0.5, FOOT); wall(f, e, STREET + 0.5, DECK, i > 3 ? BACK : RENDER); });
  // Street: large panes, wherever the pavement leaves room for one
  for (const [i, panes] of [[0, 5], [2, 6]]) {
    const e = E[i], w = e.len / panes;
    for (let k = 0; k < panes; k++) {
      const t = w * (k + 0.5), door = !i && k === 3, y = Math.max(...[-1.2, 0, 1.2].map((u) => p.ground(...at(e, t + u, 0.4)))) + (door ? 0.04 : 0.45); if (13.35 - y < 0.9) continue;
      f.window(...at(e, t), ...e.n, y, door ? 1.9 : 2.7, 13.35 - y, { frame: RAIL, fw: 0.06, out: 0.03, bars: [door ? 1 : 2, 0], depth: 0.25, lit: 0.9 });
    }
  }
  for (const i of [0, 1, 2]) { const e = E[i]; f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, DECK - 0.35, DECK + 0.12, 0.14, EDGE); }
  // The balcony: boards, a railing of thin bars, and the wall against the hill as high as the ground behind it
  for (const t of FLOOR) f.tri(BOARDS, ...t.map((i) => V(RING[i], DECK)), UP);
  for (const i of [0, 1, 2]) {
    const e = E[i], a = off(e.a, e.n, -0.1), b = off(e.b, e.n, -0.1); p.limb(V(a, DECK + 1.08), V(b, DECK + 1.08), 0.025, 0.025, RAIL, 4); p.limb(V(a, DECK + 0.15), V(b, DECK + 0.15), 0.015, 0.015, RAIL, 4);
    for (let t = 0.05; t < e.len; t += 0.13) g.block(...at(e, t, -0.11), ...e.n, 0.014, DECK, DECK + 1.08, 0.014, RAIL);
  }
  for (let i = 3; i < 14; i++) {
    const e = E[i], n = e.n.map((c) => -c), top = (t) => Math.max(DECK + 1, p.ground(...at(e, t, 0.2)) + 0.35), m = Math.max(1, Math.round(e.len / 1.5)), I = (t, y) => V(at(e, t, -0.25), y);
    for (let k = 0; k < m; k++) {
      const a = (e.len * k) / m, b = (e.len * (k + 1)) / m, ha = top(a), hb = top(b), A = at(e, a), B = at(e, b);
      f.quad(BACK, I(a, DECK), I(b, DECK), I(b, hb), I(a, ha), N3(n)); f.quad(EDGE, I(a, ha), I(b, hb), V(B, hb), V(A, ha), UP); f.quad(BACK, V(A, DECK), V(B, DECK), V(B, hb), V(A, ha), N3(e.n));
    }
    if (i === 3) f.quad(BACK, I(0, DECK), V(e.a, DECK), V(e.a, top(0)), I(0, top(0)), [e.a[0] - e.b[0], 0, e.a[1] - e.b[1]]);
  }
  // Two small roofs on the balcony: the head of the stairs, and the kitchen's lean-to
  const hut = (ring, y, mouth) => { const r = local(ring); p.prism(r, DECK, y, RENDER, ROOF); p.prism(p.grow(r, 0.2), y, y + 0.15, EDGE, ROOF); const e = r.map((a, i) => edge(a, r[(i + 1) % 4]))[mouth]; f.window(...at(e, e.len / 2), ...e.n, DECK + 0.05, 1.6, 2.2, { frame: RAIL, fw: 0.06, out: 0.03, bars: [1, 0], depth: 0.08, lit: 0.9 }); };
  hut([[-381, 1215.2], [-385.2, 1215.4], [-385.4, 1221.6], [-381.3, 1221.8]], 19.4, 1); hut([[-387.6, 1219.4], [-392.6, 1219.8], [-392.4, 1221.9], [-387.8, 1221.6]], 16.9, 0);
  // Tables for four in rows along the railing, a parasol over every third one, tubs with green between them
  const table = (x, z) => {
    if (n++ % 3 === 1) { p.cyl(0.03, 0.03, 2.5, 5, POLE, x, DECK + 1.25, z); p.cyl(0.05, 1.7, 0.5, 8, CLOTH, x, DECK + 2.45, z); }
    p.cyl(0.4, 0.4, 0.04, 10, WHITE, x, DECK + 0.74, z); p.cyl(0.03, 0.03, 0.72, 4, WHITE, x, DECK + 0.36, z);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + hash01(n * 5 + k) * 0.5, c = [Math.cos(a), Math.sin(a)], q = [x + c[0] * 0.75, z + c[1] * 0.75]; g.block(...q, ...c, 0.4, DECK + 0.43, DECK + 0.46, 0.38, WHITE); g.block(q[0] + c[0] * 0.36, q[1] + c[1] * 0.36, ...c, 0.4, DECK + 0.62, DECK + 0.86, 0.02, WHITE); g.back(q[0] + c[0] * 0.36, q[1] + c[1] * 0.36, ...c, 0.4, DECK + 0.62, DECK + 0.86, WHITE); for (const s of [-0.18, 0.18]) for (const d of [0.02, 0.36]) g.block(q[0] + c[0] * d - c[1] * s, q[1] + c[1] * d + c[0] * s, ...c, 0.025, DECK, DECK + (d > 0.1 ? 0.86 : 0.43), 0.025, WHITE); }
  };
  for (const [i, d, t0] of [[0, 1.5, 11.6], [0, 4, 11.6], [0, 6.5, 12], [2, 1.5, 1.6], [2, 4, 2.6]]) for (let t = t0; t < E[i].len - (i ? 3 : 0.6); t += 2.4) table(...at(E[i], t, -d));
  for (const [i, t] of [[0, 10.4], [0, 17], [2, 1], [2, 10], [2, 19]]) { const [x, z] = at(E[i], t, -0.6); p.cyl(0.3, 0.22, 0.5, 8, POT, x, DECK + 0.25, z); p.ball(0.42, GREEN, x, DECK + 0.8, z); }
}

export default [
  { name: 'Restaurant terrace at Skansberget', at: [-392, 1218], origin: O, heading: 0, sea: 2, door: [4, -5.5], fine: true, gates: false, pits: PITS, shops: [counter(E[0], [1.8, 5.4, 9], 12.5, 13.35, 13.6, true)], build: house },
];
