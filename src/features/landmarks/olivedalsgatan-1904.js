// The round corner of 1904 between Olivedalsgatan and Övre Husargatan (J Andersson): pinkish-yellow brick over two floors of pink stone, green sashes, stacks of heavy iron balconies under
// curved gables, and on the corner a flared hood of red sheet with a pale lantern and a pointed cap.
// Plan: the map's outline, its yard side simplified. Eaves: the open base map (metres over the sea, less 2). Olivedalsgatan's end by the corner, the hood and the lantern: an estate agent's photograph from
// the house across the street, sizes scaled in it. The places of the balconies: the city's aerial photo of 2025. The two lower floors: docs/reference/annedal-crossing.md.
// Guesses: Övre Husargatan's front and the western half of Olivedalsgatan's repeat what the photograph shows; the yard.
import { paint } from '../../core/landmark-kit.js';
import { around, onto } from './corner-turrets.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { door, low, shell } from './linne-east.js';
import { curve, gable, ledge, rail } from './linne-row.js';

const flat = (h) => paint(h, 0), brick = (h) => paint(h, 'brick'), granite = (h) => paint(h, 'granite'), sheet = (h) => paint(h, 'copper');
const BRICK = brick('#cfab87'), TRIM = brick('#bd9674'), STONE = granite('#b59283'), LINE = granite('#9f8073'), RED = sheet('#8c4745'), GREEN = flat('#23423a'), WHITE = flat('#d6d5cb'), GREY = flat('#a3b0ab'), CAP = sheet('#56635f'), IRON = flat('#26282a'), CHIMNEY = brick('#a97b66');
const O = [-757, 1724], PLAN = [[-741.9, 1710.5], [-774.8, 1709.7], [-774.9, 1721.7], [-759.2, 1722.5], [-763.6, 1728], [-769.4, 1736.3], [-778.9, 1737.8], [-763.5, 1748.6], [-739.7, 1714.6]].map(([x, z]) => [x - O[0], z - O[1]]);
const BASE = 19.7, EAVE = 33.1, ROUND = 17, S = [20.5, 23.8, 27.1, 30.3], HEIGHT = [2, 2, 2, 1.7];

export default [{ name: 'Olivedalsgatan and Övre Husargatan, round corner of 1904', at: [-756, 1716], origin: O, heading: 0, sea: 2, door: [2, -15], fine: true, build }];

function build(p, f, drop) {
  const E = shell(p, f, PLAN, BASE, EAVE, [[0.8, 2.3], [4, 3.9]], { wall: BRICK, roof: RED, over: 0.4, party: [1, 6], yard: [2, 3, 4, 5] }), N = E[0], H = E[7];
  E.forEach((e, i) => f.quad(i === 0 || i > 6 ? STONE : BRICK, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], BASE, e.b[1]], [e.a[0], BASE, e.a[1]], [e.n[0], 0, e.n[1]]));
  const o = { frame: GREEN, bar: GREEN, bars: [1, 0], fw: 0.1, out: 0.015, depth: 0.18, lit: 0.4 };
  /** A column over the shops: a round arch in the stone, then four floors of brick, ribbed under the sills, arched over the third. */
  const column = (F, t, w = 1.2, from = 0) => {
    F.window(t, ROUND, w, 2, { ...o, arch: true }); F.block(t, w + 0.3, ROUND - 0.14, ROUND, 0.1, LINE);
    for (let k = from; k < 4; k++) {
      const y = S[k], h = HEIGHT[k]; F.window(t, y, w, h, o); F.block(t, w, y + h * 0.68, y + h * 0.68 + 0.08, 0.02, GREEN); F.block(t, w + 0.2, y - 0.12, y, 0.1, LINE);
      if (k) for (let i = 0; i < 6; i++) F.block(t + (i - 2.5) * (w / 6), 0.09, y - 0.8, y - 0.2, 0.05, TRIM);
      if (k === 2) { const P = onto(...at(F.e, t), F.e.n), r = w / 2 + 0.06, n = [F.e.n[0], 0, F.e.n[1]], q = (i, R) => P(Math.cos((i * Math.PI) / 8) * R, y + h + 0.08 + Math.sin((i * Math.PI) / 8) * R, 0.04); for (let i = 0; i < 8; i++) f.quad(TRIM, q(i, r), q(i + 1, r), q(i + 1, r + 0.24), q(i, r + 0.24), n); }
    }
  };
  const shop = (F, t, w) => { const y = p.ground(...at(F.e, t, 0.5)); F.window(t, y + 0.5, w, 15.7 - y - 0.5, { ...o, bars: [w > 1.8 ? 2 : 0, 0], lit: 0.9 }); };
  const PROF = [[-0.05, 2.6], [0.35, 2.6], ...curve(0.35, 2.6, 1.7, 1.2, -1), ...curve(1.7, 1.2, 2.3, 0, 1)];
  /** One front: balconies at `stacks`, columns at `ts`, doors at `doors`, rain pipes at `pipes`. */
  const side = (e, stacks, ts, doors, pipes) => {
    const F = front(f, e);
    for (const t of ts) column(F, t);
    for (const t of stacks) {
      column(F, t, 1.2, 4); S.forEach((y, k) => { F.window(t, y - 0.55, 1.7, HEIGHT[k] + 0.55, { ...o, bars: [2, 0] }); F.block(t, 1.7, y + HEIGHT[k] * 0.68, y + HEIGHT[k] * 0.68 + 0.08, 0.02, GREEN); rail(f, e, t, y - 0.68, 2.2, 1.25); });
      gable(f, e, t, EAVE, PROF, BRICK, RED, RED, 1.6); F.window(t, EAVE + 0.35, 1.5, 1.2, { ...o, frame: WHITE, bar: WHITE, out: 0.05, depth: 0.05 });
      for (const s of [-1, 1]) F.block(t + s * 2.75, 0.42, S[2] + 2.6, EAVE + 0.5, 0.16, BRICK);
    }
    for (const t of [...ts, ...stacks]) if (!doors.some((d) => Math.abs(d - t) < 1.1)) shop(F, t, stacks.includes(t) ? 2.6 : 1.5);
    for (const t of doors) door(p, F, t, 1.5, 15.7, { frame: GREEN, bar: GREEN, glass: GREEN });
    for (const t of pipes) f.drain(e, t, p.ground(...at(e, t, 0.4)), EAVE - 0.3, { out: 0.1, hex: IRON });
    ledge(f, e, 16.1, 16.3, 0.12, LINE); ledge(f, e, BASE - 0.15, BASE + 0.05, 0.12, LINE); ledge(f, e, EAVE - 0.5, EAVE - 0.32, 0.1, TRIM); ledge(f, e, EAVE - 0.18, EAVE - 0.02, 0.22, BRICK);
  };
  side(N, [5.1, 26.3], [9.4, 11.6, 13.8, 16.2, 18.4, 20.6, 22.8, 29.9, 31.8], [18.4], [2.35, 14.95, 24]);
  const long = spread(8.2, 31.2, 10); side(H, [4.6, 34.6], [1.2, ...long, 38.2], [long[4]], [long[2] + 1.15, long[7] + 1.15, H.len - 0.9]);
  for (const [e, ts] of [[N, [10.5, 14, 17.4, 20.8, 30.8]], [H, [9.5, 13, 16.4, 19.8, 23.2, 26.6, 30]]]) for (const t of ts) f.dormer(...at(e, t, 0.15), ...e.n, EAVE + 0.65, 1.25, 1.25, 1.4, RED, RED, { bars: [1, 0], bar: WHITE, frame: WHITE });

  // The round corner: the same storeys, small arches under the eaves, the hood, the lantern, the cap.
  const mid = E[8], u = mid.n, c = [-741.96 - O[0], 1713.12 - O[1]], A = around(p, { x: c[0], z: c[1], n: u }, 12), r = 2.72;
  f.walls(A.ring(r), -drop, BASE, STONE); f.walls(A.ring(r), BASE, EAVE + 0.1, BRICK);
  for (const [a, b, d, hex] of [[16.1, 16.3, 0.12, LINE], [BASE - 0.15, BASE + 0.05, 0.12, LINE], [EAVE - 0.6, EAVE - 0.4, 0.14, TRIM], [EAVE - 0.18, EAVE + 0.1, 0.3, BRICK]]) f.band(A.ring(r), a, b, d, hex);
  A.faces(r, 0.45, (q, k) => { const F = front(f, q); if (k > 0.95 || k < 0.6) { column(F, q.len / 2, 0.95); shop(F, q.len / 2, 1.05); } for (const t of spread(0, q.len, 3)) F.block(t, 0.2, EAVE - 1, EAVE - 0.6, 0.12, TRIM); });
  A.stack([[r + 0.35, EAVE + 0.1], [2.55, EAVE + 0.5], [2.2, EAVE + 1.5], [1.65, EAVE + 2.9], [1.2, EAVE + 4.2], [1, EAVE + 4.8]], RED);
  A.faces(2.2, 0.45, (q, k) => { if (k > 0.95 || k < 0.6) f.dormer(...at(q, q.len / 2, 0.5), ...q.n, EAVE + 0.6, 1, 1.35, 1, RED, RED, { bars: [1, 0], bar: WHITE, frame: WHITE }); });
  const L = EAVE + 4.8, B = around(p, { x: c[0], z: c[1], n: u }, 8); B.stack([[1.15, L], [1.15, L + 0.15], [0.86, L + 0.2], [0.86, L + 1.6], [1.1, L + 1.7], [1.1, L + 1.8]], GREY);
  B.faces(0.86, -2, (q) => front(f, q).window(q.len / 2, L + 0.4, 0.36, 0.95, { ...o, frame: GREY, bars: [0, 0], arch: true, depth: 0.04, lit: 0 }));
  B.stack([[1.12, L + 1.8], [0.95, L + 2.1], [0.6, L + 2.45], [0.3, L + 2.9], [0.13, L + 3.5], [0.07, L + 4]], CAP); p.ball(0.24, CAP, c[0], L + 4.15, c[1]);

  // Yard: the same brick, plain.
  for (const e of E.slice(2, 6)) for (const t of spread(0.4, e.len - 0.4, Math.max(1, Math.round(e.len / 2.8)))) for (const y of [low(p, e, t, 13.6), ROUND, ...S]) f.window(...at(e, t), ...e.n, y, 1.05, 1.6, { ...o, bars: [1, 1], depth: 0 });
  for (const [e, t, b] of [[N, 12, 6], [N, 22, 6], [H, 11, 5.5], [H, 21, 5.5], [H, 30, 5.5]]) f.chimney(...at(e, t, -b), EAVE + 3.7, EAVE + 5.3, 1.5, 0.8, CHIMNEY);
}
