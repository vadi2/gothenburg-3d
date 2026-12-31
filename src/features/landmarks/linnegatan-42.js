// Linnégatan 42 to 46: three houses of 1912 in dark brown brick that make one front, the same from both ends, with a plain pointed gable in the middle.
// Measured in three photographs from the street of November 2024 and April 2025, fitted together on the ends of the row on the base map: storeys, windows, bays,
// the two small oriels under red hoods, arches, eaves, gable, the strip of plaster at the south end. Colours of the roofs: the city's aerial photo of 2025.
// The footways through the houses lie where the map has them, about a metre south of the real arches. Guesses: the yard and its wings, the doors under
// the two bays, the ground floor between the bay and the plaster at the south end. `y` is counted from 10 m in the game, 12 m over the sea; the ground lies at -0.9 to -0.6.
import { paint } from '../../core/landmark-kit.js';
import { at } from './facade.js';
import { front } from './haga-corners.js';
import { gateway } from './haga-dragonen.js';
import { back, door, low, shell } from './linne-east.js';
import { bay, edge, gable, off } from './linne-row.js';
import { BRICKS, frontGardens, wallRings } from './linnegatan-gardens.js';
import { corbels } from './masonry.js';
import { arch, field, on } from './two-bricks.js';
import { BRICK_WALLS } from '../../yards/linnegatan-east-gardens.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), flat = (h) => paint(h, 0);
const BRICK = brick('#6a5f57'), YARD = brick('#7d7168'), FOOT = plaster('#82736a'), CHIMNEY = brick('#8d6a5e'), RED = sheet('#94493b'), DORMER = sheet('#8a4035'), HOOD = sheet('#c0302a'), TILES = paint('#b06a3d', 'tile');
const SASH = flat('#4b3d35'), WHITE = flat('#d9d6cc'), CREAM = plaster('#a88e74'), PINK = plaster('#a57f70'), GREY = plaster('#8d8480'), PIPE = flat('#5d4238'), LEAD = sheet('#5f4a42'), OAK = paint('#4f382a', 'wood');

const O = [-853.1, 1389.3], L = ([x, z]) => [x - O[0], z - O[1]], PLAN = [O, [-842.4, 1436.2], [-830.2, 1433.5], [-840.4, 1386.3]].map(L), M = edge(PLAN[0], PLAN[1]);
const WINGS = [[[-820.7, 1392], [-838.7, 1395.5], [-836.1, 1409.2], [-818, 1405.7]], [[-831.7, 1433.8], [-813, 1429.8], [-814.2, 1423.8], [-833.1, 1427.4]]].map((r) => r.map(L));
/** Sill of each floor over the ground floor, height of the windows, eaves; joints of the three houses along the front; the footways through them on the map; middle of the gable. */
const SILLS = [0, 1, 2, 3].map((k) => 4.71 + k * 3.43), TALL = 1.85, EAVE = 17.7, JOINTS = [16.1, 32.2], GATES = [4, 32.1], TIP = 24.1, HEAD = 2.88;
const mirror = (t) => M.len - t;

export default [{ name: 'Linnégatan 42 to 46', at: [-845, 1395], also: [[-841, 1418]], origin: O, heading: 0, door: at(M, 22.5), sea: 12, build, fine: true, fences: wallRings(BRICK_WALLS, O) }];

function build(p, f, drop) {
  const F = front(f, M), small = { frame: SASH, bar: SASH, fw: 0.08, out: 0.02, depth: 0.2, lit: 0.42 }, three = { ...small, bars: [2, 1] }, two = { ...small, bars: [1, 1] }, one = { ...small, bars: [0, 1] };
  const o = { wall: BRICK, side: YARD, roof: RED, foot: FOOT, footTop: 1.15, party: [1, 3], yard: [2], over: 0.12 }, E = shell(p, f, PLAN, -drop, EAVE, [[1.3, 5.6], [5.4, 8], [6.1, 8.2]], o), g = f.fine ?? f;
  for (const t of GATES) gateway(F, t);
  back(f, [[6.8, 24.4], [39.9, E[2].len]].map(([a, b]) => edge(at(E[2], a), at(E[2], b))), [0, 1], [1.4, ...SILLS], two); WINGS.forEach((q, i) => { const W = shell(p, f, q, -drop, EAVE, [[3, 3.2]], { ...o, wall: YARD, foot: YARD, party: [], yard: [], over: 0.3 }); back(f, i ? [W[1], edge(W[2].a, at(W[2], 17))] : [W[0], W[2]], [0, 1], [1.4, ...SILLS], two); if (!i) back(f, W, [3], SILLS, two); });

  // tiles on the steep part of the two outer roofs, and on the flatter one above it in the south
  const slope = (t0, t1, [d0, y0], [d1, y1]) => { const P = on(M); f.quad(TILES, P(t0, y0, d0), P(t1, y0, d0), P(t1, y1, d1), P(t0, y1, d1), [M.n[0], 0.4, M.n[1]]); };
  for (const [a, b] of [[0, JOINTS[0]], [JOINTS[1], M.len]]) slope(a, b, [0.17, EAVE + 0.05], [-1.24, EAVE + 5.62]);
  slope(JOINTS[1], M.len, [-1.24, EAVE + 5.62], [-5.38, EAVE + 8.06]);

  // eaves on both sides of the gable, and the gable, which stands a little proud of the wall
  const HALF = 4.1, W = edge(off(at(M, TIP - HALF), M.n, 0.15), off(at(M, TIP + HALF), M.n, 0.15));
  for (const [a, b] of [[0, TIP - HALF], [TIP + HALF, M.len]]) { const m = (a + b) / 2; F.block(m, b - a, EAVE - 0.55, EAVE - 0.2, 0.12, BRICK); F.block(m, b - a, EAVE - 0.2, EAVE + 0.02, 0.36, LEAD); }
  F.block(TIP, 2 * HALF, 16.95, EAVE + 0.1, 0.15, BRICK); gable(f, W, HALF, EAVE, [[0, HALF], [8.2, 0.12], [8.35, 0]], BRICK, BRICK, RED, 6);
  const H = front(f, W); for (const u of [-2.1, -0.72, 0.72, 2.1]) H.window(HALF + u, 18.7, 0.7, 1.5, { ...one, proud: 0.03 }); for (const u of [-0.72, 0.72]) H.window(HALF + u, 21.6, 0.62, 1.25, { ...one, proud: 0.03 }); H.window(HALF, 23.9, 0.5, 0.8, { ...one, proud: 0.03 });

  // windows of the four floors: the same from both ends
  const narrow = [1.95, 3.2], wide = [6.4, 14.35, 18.35, 22.6];
  SILLS.forEach((y, k) => {
    for (const s of [0, 1]) {
      const T = s ? mirror : (t) => t; for (const t of narrow) F.window(T(t), y, 0.85, TALL, two);
      for (const t of wide) if (t < 20 || k) F.window(T(t), y, t === 14.35 ? 1.6 : 1.75, TALL, { ...three, ...(t === 22.6 && k === 3 ? { arch: 0.6 } : t === 18.35 && k === 2 ? { arch: 0.2 } : {}) });
      if (k === 3) F.window(T(10.2), y, 1.5, TALL, { ...three, arch: 0.3 });
    }
  });
  for (const mid of [10.2, mirror(10.2)]) { // the bays with slanting sides, three floors high
    const B = bay(f, M, mid - 1.6, mid + 1.6, 0.65, 0.8), hat = bay(f, M, mid - 1.4, mid + 1.4, 0.1, 0.5); f.walls(B.ring, 3.6, 14.1, BRICK); f.slope(B.ring, hat.ring, 14.1, 14.7, LEAD); p.prism([...B.ring], 3.5, 3.62, BRICK); corbels(f, B.face, 3.55, BRICK, { pitch: 0.5, w: 0.25, h: 0.4, d: 0.3 });
    for (const y of SILLS.slice(0, 3)) { front(f, B.face).window(B.face.len / 2, y, 0.8, TALL, one); for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, y, 0.6, TALL, one); }
  }
  oriel(22.45, 1.65, 5.1, 6.65); oriel(26.55, 1.95, 4.85, 6.75);

  // the ground floor: arches, some with white tracery
  for (const t of [6.5, 14.35, 18.35, 26.55, 34.5, 42]) {
    const w = t === 34.5 ? 1.55 : 1.85, r = w / 2, y = Math.max(0.65, low(p, M, t)); F.window(t, y, w, HEAD - y, { ...small, frame: WHITE, bar: WHITE, bars: [1, 0], arch: r, depth: 0.3, lit: 0.8, shop: true });
    for (const s of [-1, 1]) arch(g, M, t + s * r / 2, HEAD - r - 0.05, r - 0.1, r * 0.55, 0.07, WHITE, -0.2); arch(f, M, t, HEAD - r, w, r, 0.26, BRICK, 0.03);
  }
  for (const [t, w] of [[10.2, 1.4], [22.45, 1.6], [mirror(10.2), 1.4]]) { door(p, F, t, w, HEAD, { ...small, frame: OAK, glass: OAK, bar: OAK, bars: [1, 2], arch: w / 2, depth: 0.35 }); arch(f, M, t, HEAD - w / 2, w, w / 2, 0.28, CREAM, 0.03); }
  { // a strip of plaster round the last windows in the south, a shop with a broad arch and a black awning under it
    const a = mirror(4.2), b = mirror(0.95), m = (a + b) / 2, y = Math.max(0.75, low(p, M, m)); field(f, M, GREY, a, b, 4.2, EAVE - 0.55, 0.02);
    for (const s of SILLS) { for (const [y0, y1] of [[s - 0.4, s], [s + TALL, s + TALL + 0.3]]) field(g, M, PINK, a, b, y0, y1, 0.035); const e = [a, ...narrow.map(mirror).sort((u, v) => u - v).flatMap((t) => [t - 0.43, t + 0.43]), b]; for (let i = 0; i < 6; i += 2) field(g, M, PINK, e[i], e[i + 1], s, s + TALL, 0.035); }
    F.window(m, y, 2.1, 2.6 - y, { ...small, bars: [1, 0], arch: 0.7, depth: 0.3, lit: 0.85, shop: true }); F.block(m, 3, 3, 3.95, 0.12, SASH);
  }

  // roof windows in boxes of red sheet, taller beside the gable
  const box = (t, w, y, h, deep) => { const [x, z] = off(at(M, t), M.n, 0.12); f.dormer(x, z, ...M.n, EAVE + y, w, h, deep, DORMER, DORMER, { rise: 0.15, bar: SASH, frame: DORMER, bars: [2, 1], trim: 0.3, sill: 0.3, depth: 0 }); };
  for (const t of [6.4, 10.2, 14.35]) for (const u of [t, mirror(t)]) box(u, 1.6, 0.45, 1.8, 1.3); box(mirror(2.4), 1.6, 0.45, 1.8, 1.3); for (const t of [17.95, mirror(17.95)]) box(t, 2, 0.45, 2.6, 1.6);
  for (const [t, b] of [[0.7, 6], [16.1, 5.6], [32.2, 5.6], [47.3, 6]]) f.chimney(...off(at(M, t), M.n, -b), EAVE + 6, EAVE + 9.6, 1.9, 0.8, CHIMNEY);
  for (const t of [0.25, 16.1, 28.45, M.len - 0.3]) F.drain(t, -drop, EAVE - 0.4, PIPE, 0.11);
  frontGardens(p, f, BRICK_WALLS, O, BRICKS);

  /** Small oriel at t on a pointed foot of brick, with windows from y0 to y1 and a red hood that swings out. */
  function oriel(t, w, y0, y1) {
    const ring = (k, d) => bay(f, M, t - w / 2 - k, t + w / 2 + k, d, 0.4), B = ring(0, 0.7), v = { ...small, bars: [0, 1], depth: 0.08, frame: CREAM, bar: CREAM };
    f.walls(B.ring, y0 - 0.2, y1, CREAM); front(f, B.face).window(B.face.len / 2, y0, B.face.len - 0.2, y1 - y0 - 0.05, { ...v, bars: [w > 1.8 ? 1 : 0, 1] }); for (const e of [B.left, B.right]) front(f, e).window(e.len / 2, y0, e.len - 0.25, y1 - y0 - 0.05, v);
    const [r0, r1, r2] = [ring(0.16, 0.9), ring(-0.12, 0.55), ring(-w / 2 + 0.25, 0.1)].map((b) => b.ring); p.prism([...r0], y1 - 0.06, y1, HOOD); f.slope(r0, r1, y1, y1 + 0.45, HOOD); f.slope(r1, r2, y1 + 0.45, y1 + 1.15, HOOD);
    for (let i = 0; i < 5; i++) { const s = 1 - i / 5.5; F.block(t, w * s * 0.92, y0 - 0.2 - (i + 1) * 0.27, y0 - 0.2 - i * 0.27, 0.66 * s, CREAM); }
  }
}
