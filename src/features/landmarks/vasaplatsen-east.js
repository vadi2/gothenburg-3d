// The east side of Vasaplatsen from Storgatan's corner southwards: no. 2, the palace in banded orange brick with pointed gables and sheet
// pyramids, no. 4 in yellow brick with the onion dome, and no. 6 in dark grey roughcast with its stacks of recessed balconies.
// Read off three street photographs of 1977 and fifteen of no. 2 from 2007 (docs/reference/vasaplatsen.md); the colours of the roofs
// are those of the aerial photo of 2025. Plans are the map's, simplified in the yards; heights are counted in storeys from the photographs.
// Guesses: no. 2 towards Götabergsgatan and the avenue (its square front again), no. 4 along Storgatan beyond the first windows,
// the yards of nos 4 and 6, and what stands at street level today. Signs and names are left out.
import { paint } from '../../core/landmark-kit.js';
import { around, onto } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { back, door, low, shell } from './linne-east.js';
import { bay, edge, gable, ledge, off, plate, rail } from './linne-row.js';
import { corbels } from './masonry.js';
import { at, balcony } from './school-jarntorget.js';

const brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), stone = (h) => paint(h, 'step'), plaster = (h) => paint(h, 'ochre'), flat = (h) => paint(h, 0);
const IRON = flat('#26282a'), DARK = flat('#17181b'), GREY = sheet('#878d92');
const from = ([x, z], ring) => ring.map(([a, b]) => [a - x, b - z]);
const O2 = [161.6, 755], O4 = [168, 803], O6 = [186, 827];
export default [
  { name: 'Vasaplatsen 2', at: [145, 762], origin: O2, heading: 0, door: [-20.2, 14.9], build: no2, fine: true },
  { name: 'Vasaplatsen 4', at: [169, 810], origin: O4, heading: 0, door: [-5.6, 9.6], build: no4, fine: true },
  { name: 'Vasaplatsen 6', at: [182, 826], origin: O6, heading: 0, door: [-6.9, 6.2], build: no6, fine: true },
];

/** Voussoirs over an opening, the colours of `hexes` in turn: from half width `w` and rise `h`, `k` thick, cut off `clip` from the middle. */
function fan(f, e, t, y, w, h, k, hexes, d = 0.04, n = 11, clip = 9) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], q = (i, g) => { const a = (i / n) * Math.PI; return [Math.max(-clip, Math.min(clip, Math.cos(a) * (w + g))), y + Math.sin(a) * (h + g)]; };
  for (let i = 0; i < n; i++) f.fine.quad(hexes[i % hexes.length], P(...q(i, 0), d), P(...q(i + 1, 0), d), P(...q(i + 1, k), d), P(...q(i, k), d), N);
}
/** Four-sided roof with a rod on its tip; its middle at c, its sides along the wall direction n. */
function pyramid(p, f, c, n, r, y0, y1, hex) {
  const a = [n[1], -n[0]], q = (s) => [[-s, -s], [-s, s], [s, s], [s, -s]].map(([u, v]) => [c[0] + a[0] * u + n[0] * v, c[1] + a[1] * u + n[1] * v]);
  f.slope(q(r), q(r * 0.86), y0, y0 + 0.9, hex); f.slope(q(r * 0.86), q(0.12), y0 + 0.9, y1, hex); for (const v of q(r * 0.86)) p.limb([v[0], y0 + 0.9, v[1]], [c[0], y1, c[1]], 0.05, 0.04, hex, 4);
  p.lathe([[0.2, 0], [0.26, 0.3], [0.1, 0.6], [0.14, 0.9], [0.03, 1.2], [0.02, 2.4]], 6, hex, c[0], y1 - 0.1, c[1]);
}
/** Brick pier with a stone cap standing on the eaves. */
const post = (p, f, e, t, y0, y1, hex, cap, w = 0.42) => { const [x, z] = off(at(e, t), e.n, -0.02); f.pinnacle(x, z, y0, y1, 0.55, w, hex, cap); };

/** The walls below the shell: strips [top, colour] from `y` up towards the street, plain render towards the yard. */
function lower(f, E, y, strips, yard, plain) {
  E.forEach((e, i) => { let a = y; for (const [b, hex] of yard.includes(i) ? [[strips.at(-1)[0], plain]] : strips) { f.quad(hex, [e.a[0], a, e.a[1]], [e.b[0], a, e.b[1]], [e.b[0], b, e.b[1]], [e.a[0], b, e.a[1]], [e.n[0], 0, e.n[1]]); a = b; } });
}

function no2(p, f, drop) {
  const BRICK = brick('#9f7a5c'), BLACK = brick('#51494c'), PLUM = brick('#5e4846'), RED = plaster('#98604f'), CREAM = stone('#b9ad96'), PALE = brick('#b39a75'), OX = flat('#5a2a2b'), PLAIN = plaster('#a59b8c'), FROST = plaster('#c4b293');
  const plan = from(O2, [[132.1, 758], [150.7, 781.8], [167.1, 769.1], [160, 760], [154.2, 764.7], [149.5, 758.8], [169.1, 743.4], [174, 749.7], [167.1, 754.8], [174, 763.7], [190.8, 750.6], [172.2, 726.8]]);
  const EAVE = 19.7, BASE = 1.35, TOP = 5.35, FLOOR = [6.4, 9.95, 13.4, 16.9], YARD = [2, 3, 4, 5, 6, 7, 8];
  const E = shell(p, f, plan, TOP, EAVE, [[2.6, 2.3], [3.6, 2.7]], { wall: BRICK, side: PLAIN, roof: GREY, yard: YARD, over: 0.4 });
  const o = { frame: OX, bar: OX, fw: 0.07, out: 0.02, depth: 0.24, lit: 0.42 }, MIX = [BLACK, PALE], BASEB = [RED, CREAM];
  /** A window on each of the floors in `only`, 4 = the top one, under striped arches. */
  const axis = (e, F, t, w = 1.15, { g = true, only = [0, 1, 2, 3], thin = false } = {}) => {
    if (g) {
      const y = low(p, e, t, 2.35), W = Math.max(w, 1.35); F.window(t, y, W, 4.75 - y, { ...o, arch: W / 2, bars: [1, 1], lit: 0.75 }); fan(f, e, t, 4.75 - W / 2, W / 2 + 0.05, W / 2 + 0.05, 0.42, [PLUM, BLACK], 0.03);
      const q = p.ground(...at(e, t)); if (q < 0.35) { F.window(t, Math.max(q, 0) + 0.2, 0.95, BASE - 0.35 - Math.max(q, 0), { ...o, bars: [1, 0], arch: 0.2, glass: DARK, door: false }); fan(f, e, t, BASE - 0.3, 0.55, 0.16, 0.24, BASEB, 0.03, 9); }
    }
    for (const k of only) {
      const y = FLOOR[k], h = k === 3 ? 1.75 : 2.15; F.window(t, y, w, h, { ...o, arch: 0.28, bars: [thin ? 0 : 1, 1] }); F.block(t, w + 0.22, y - 0.16, y - 0.03, 0.1, CREAM);
      fan(f, e, t, y + h - 0.24, w / 2 + 0.07, 0.32, thin ? 0.3 : 0.42, MIX); if (k === 2 && !thin) fan(f, e, t, y + h - 0.24, w / 2 + 0.5, 0.75, 0.1, [BLACK], 0.05, 8);
    }
  };
  const bands = (F, t0 = 0, t1 = F.e.len, g = true, floors = FLOOR) => {
    if (g) { F.lines([-1.2, -0.7, -0.2, 0.3, 0.8], 0.26, RED, t0, t1); F.lines([3.75], 0.2, CREAM, t0, t1); F.lines([2, 3.4], 0.16, BLACK, t0, t1); }
    const Y = floors.flatMap((y) => [y + 0.42, y + 1.5]); F.lines(Y, 0.15, CREAM, t0, t1); F.lines(Y.flatMap((y) => [y - 0.17, y + 0.17]), 0.14, BLACK, t0, t1); F.lines(floors.map((y) => y - 0.55), 0.13, BLACK, t0, t1);
  };
  /** String courses, the red terracotta frieze under the top floor and the cornice on its row of bricks. */
  const trim = (e) => { ledge(f, e, BASE, BASE + 0.2, 0.14, CREAM); ledge(f, e, TOP, TOP + 0.38, 0.14, CREAM); ledge(f, e, 15.85, 16.45, 0.1, RED); ledge(f, e, 16.45, 16.6, 0.2, RED); corbels(f.fine, e, 16.42, RED, { pitch: 0.5, w: 0.3, h: 0.34, d: 0.17 }); ledge(f, e, EAVE - 0.3, EAVE - 0.05, 0.28, GREY); corbels(f.fine, e, EAVE - 0.3, BRICK, { pitch: 0.42, w: 0.24, h: 0.3, d: 0.14 }); };
  const streets = [0, 1, 9, 10, 11].map((i) => E[i]);
  lower(f, E, -drop, [[BASE, FROST], [TOP, PLUM]], YARD, PLAIN);

  /** Projecting bay with cut corners on stone consoles, a balcony on it, and the pointed gable over it. */
  const tower = (e, F, t) => {
    const B = bay(f, e, t - 2.15, t + 2.15, 1.05, 0.95), G = front(f, B.face), m = B.face.len / 2, y0 = 5.75, y1 = 15.85;
    f.walls(B.ring, y0, y1, BRICK); for (const [a, b, d] of [[y0 - 0.1, y0 + 0.2, 0.08], [y1, y1 + 0.35, 0.12]]) f.band(B.ring, a, b, d, a > 9 ? RED : CREAM); p.prism(p.grow(B.ring, 0.1), y1 + 0.3, y1 + 0.38, CREAM); p.prism(B.ring, y0 - 0.12, y0 - 0.06, CREAM);
    for (const s of [-1.95, 0, 1.95]) for (const [a, b, d] of [[4.1, 4.55, 0.25], [4.55, 5, 0.5], [5, 5.35, 0.75], [5.35, 5.7, 0.98]]) F.block(t + s, 0.36, a, b, d, CREAM);
    F.block(t, 3.3, 5.35, 5.68, 0.8, CREAM);
    axis(B.face, G, m, 1.3, { g: false, only: [0, 1, 2] }); bands(G, 0, B.face.len, false, FLOOR.slice(0, 3));
    for (const c of [B.left, B.right]) { const K = front(f, c); axis(c, K, c.len / 2, 0.5, { g: false, only: [0, 1, 2], thin: true }); bands(K, 0, c.len, false, FLOOR.slice(0, 3)); }
    { const q = p.grow(B.ring, 0.02), r = q.length; for (let i = 1; i < r - 2; i++) f.balustrade(q[i], q[i + 1], y1 + 0.38, CREAM, 0.7, 0.3); }
    for (const s of [-1, 0, 1]) { F.window(t + s * 1.15, 16.95, 0.95, 1.7, { ...o, arch: 0.24, bars: [0, 1] }); fan(f, e, t + s * 1.15, 18.45, 0.53, 0.28, 0.36, MIX, 0.04, 9, 0.575); }
    gable(f, e, t, EAVE - 0.35, [[0, 2.75], [4.3, 0.12]], BRICK, CREAM, GREY, 2.5);
    { const [x, z] = at(e, t), n = e.n, P = onto(x, z, n), N = [n[0], 0, n[1]]; for (const [v, w, hex] of [[0.45, 2.05, RED], [0.95, 1.75, BLACK], [1.3, 1.5, RED], [2.35, 0.85, BLACK]]) f.fine.quad(hex, P(-w, EAVE - 0.35 + v, 0.035), P(w, EAVE - 0.35 + v, 0.035), P(w - 0.12, EAVE - 0.15 + v, 0.035), P(-w + 0.12, EAVE - 0.15 + v, 0.035), N); for (const s of [-0.36, 0, 0.36]) f.window(x + n[1] * s, z - n[0] * s, ...n, EAVE + 1.15, 0.2, 0.75, { ...o, proud: 0.02, depth: 0, bars: [0, 0], fw: 0.04, frame: RED }); }
    { const [x, z] = off(at(e, t), e.n, -0.12); p.lathe([[0.14, 0], [0.2, 0.25], [0.09, 0.5], [0.13, 0.7], [0.02, 1.1]], 6, CREAM, x, EAVE + 3.8, z); }
    for (const s of [-2.85, 2.85]) { F.block(t + s, 0.45, 12.9, EAVE, 0.16, BRICK); F.block(t + s, 0.55, 16.4, 16.65, 0.24, RED); post(p, f, e, t + s, EAVE - 0.1, EAVE + 1.6, BRICK, CREAM); }
  };
  /** A whole street front: `T` = where the bays are, `X` = the windows between them, `iron` = balconies [t, half, floors], `gap` = the door. */
  const street = (e, T, X, { iron = [], doors = [], gables = [], pipes = [] } = {}) => {
    const F = front(f, e); for (const t of T) { tower(e, F, t); for (const s of [-1, 1]) axis(e, F, t + s * 1.05, 1.05, { only: [] }); }
    for (const t of X) axis(e, F, t, 1.15, { g: !doors.some((d) => Math.abs(d - t) < 1.4) });
    trim(e); bands(F);
    for (const [t, half, ks] of iron) for (const k of ks) balcony(f, ...at(e, t), e.n, FLOOR[k] - 0.1, half, 1, CREAM, IRON, CREAM, false);
    const free = X.slice(1).map((t, i) => [(t + X[i]) / 2, t - X[i]]).filter(([t, d]) => d < 4 && !T.some((v) => Math.abs(v - t) < 3.2));
    for (const [t] of free) { F.block(t, 0.36, 16.7, EAVE, 0.12, BRICK); if (!gables.some((g) => Math.abs(g - t) < 1.2)) post(p, f, e, t, EAVE - 0.1, EAVE + 0.75, BRICK, CREAM, 0.34); }
    for (const t of X) if (!gables.some((g) => Math.abs(g - t) < 1.3)) { const [x, z] = off(at(e, t), e.n, -0.35); f.dormer(x, z, ...e.n, EAVE + 0.1, 1.25, 1.05, 2, GREY, GREY, { rise: 0.55, frame: GREY, bar: OX, trim: 0.45, sill: 0.15, bars: [1, 0], depth: 0 }); p.lathe([[0.1, 0], [0.14, 0.15], [0.04, 0.4], [0.02, 0.95]], 5, GREY, x, EAVE + 1.6, z); }
    for (const t of gables) { gable(f, e, t, EAVE - 0.2, [[0, 1.35], [2.5, 0.1]], BRICK, CREAM, GREY, 2); const [x, z] = at(e, t); f.window(x, z, ...e.n, EAVE + 0.35, 0.3, 0.7, { ...o, proud: 0.03, depth: 0, bars: [0, 0], frame: RED }); }
    for (const t of pipes) F.drain(t, p.ground(...at(e, t)), EAVE - 0.4, GREY, 0.14);
    return F;
  };
  const [S, A, G1, G2, N] = streets, mid = S.len / 2, SX = [6.9, 9.3, 12, mid, S.len - 12, S.len - 9.3, S.len - 6.9];
  const main = (e) => {
    const F = street(e, [3.1, e.len - 3.1], SX, { iron: [[9.3, 1.35, [0, 1, 2]], [e.len - 9.3, 1.35, [0, 1, 2]]], doors: [mid], gables: [mid], pipes: [5.95, e.len - 5.95] });
    // The portal: a round arch in red stone between striped piers, a cream shield over it.
    door(p, F, mid, 1.5, 3.55, { arch: 0.75, frame: CREAM, fw: 0.16, out: 0.3, glass: paint('#80512f', 'wood'), bar: paint('#6a4125', 'wood') });
    for (const s of [-1, 1]) { F.block(mid + s * 1.45, 0.85, -drop, 2.75, 0.34, CREAM); for (let y = 0; y < 2.5; y += 0.5) F.block(mid + s * 1.45, 0.88, y, y + 0.24, 0.36, RED); F.block(mid + s * 1.45, 1, 2.75, 3, 0.42, CREAM); }
    fan(f, e, mid, 2.8, 0.95, 0.95, 0.5, [RED], 0.36, 12); fan(f, e, mid, 2.8, 1.45, 1.45, 0.24, [CREAM], 0.38, 12);
    F.block(mid, 3.4, 4.3, 4.5, 0.36, CREAM); { const P = onto(...at(e, mid), e.n), n = [e.n[0], 0, e.n[1]]; plate(f, P, n, 0, 5.05, 1.35, 0.95, 0.3, CREAM, 16); plate(f, P, n, 0, 6, 0.55, 0.55, 0.32, CREAM, 14); for (const s of [-1, 1]) plate(f, P, n, s * 0.92, 4.95, 0.26, 0.26, 0.34, RED, 10); f.window(...at(e, mid), ...e.n, 4.7, 0.62, 0.72, { ...o, proud: 0.33, depth: 0, frame: CREAM, bars: [1, 0] }); }
  };
  main(S); main(G2);
  street(A, [3.1], [7.2, 9.7, 12, 14.7, 17.4], { iron: [[10.85, 2.1, [0, 1, 2]]], pipes: [6, A.len - 0.5] });
  street(G1, [G1.len - 3.1], [7.2, 9.7, 12, 14.7, 17.4].map((t) => G1.len - t), { iron: [[G1.len - 10.85, 2.1, [0, 1, 2]]], pipes: [G1.len - 6, 0.5] });
  street(N, [3.1, N.len - 3.1], spread(6, N.len - 6, 15), { iron: [[N.len / 2, 1.3, [0, 1, 2]]], gables: [N.len / 2], pipes: [6, N.len - 6] });
  // A steep sheet pyramid in each of the four corners.
  for (const [i, e] of [[0, S], [1, S], [10, G2], [11, G2]]) { const l = i === 0 || i === 10 ? 3.1 : e.len - 3.1; pyramid(p, f, off(at(e, l), e.n, -3.1), e.n, 2.85, EAVE + 0.15, EAVE + 8.4, GREY); }
  back(f, E, YARD, [2.4, ...FLOOR], { frame: PLAIN, bar: OX }); for (const i of [5]) for (const y of FLOOR) rail(f, E[i], 6, y - 0.1, 1.5, 1);
  { const c = plan[3], R = around(p, { x: c[0] - 0.4, z: c[1] - 0.4, n: [0, 1] }, 12), r = 2.1; f.walls(R.ring(r), -drop, EAVE + 1.4, PLAIN); f.band(R.ring(r), EAVE - 0.3, EAVE - 0.1, 0.12, RED); f.band(R.ring(r), EAVE + 1.2, EAVE + 1.4, 0.15, RED); R.stack([[r + 0.2, EAVE + 1.4], [r - 0.2, EAVE + 2.1], [1.2, EAVE + 2.8], [0.1, EAVE + 3.1]], GREY); R.faces(r, 0.2, (e) => { if (e.len > 0.9) for (const y of FLOOR) f.window(...at(e, e.len / 2), ...e.n, y + 1.5, 0.6, 1.3, { ...o, depth: 0, bars: [0, 1] }); }); }
  for (const [e, t, b] of [[S, 9.5, 5.5], [S, 13, 5.5], [S, 20.5, 5.5], [N, 12, 5.5], [N, 21, 5.5], [N, 31, 5.5], [N, 40, 5.5], [G2, 10, 5.5], [G2, 19, 5.5], [A, 13, 5.5]]) f.chimney(...off(at(e, t), e.n, -b), EAVE + 2.4, EAVE + 4.4, 1.7, 1, GREY);
}

function no4(p, f, drop) {
  const WALL = brick('#ada084'), FOOT = brick('#86705f'), TRIM = stone('#a39a89'), GREEN = sheet('#86b39d'), IRONG = flat('#6f7a58'), ROOF = sheet('#a9adac'), SASH = flat('#4a3b33'), PLAIN = plaster('#c6bba6'), BAND = brick('#94745c');
  const plan = from(O4, [[155.9, 800.7], [155.9, 803.2], [170.5, 822], [181.6, 813.4], [174.1, 803.8], [183, 796.6], [174.7, 785.9]]);
  const EAVE = 18.9, TOP = 4.75, FLOOR = [5.5, 8.95, 12.35, 15.7];
  const E = shell(p, f, plan, TOP, EAVE, [[3.4, 2.3], [4.2, 2.6]], { wall: WALL, side: PLAIN, roof: ROOF, party: [2, 5], yard: [3, 4], over: 0.35 });
  const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.02, depth: 0.24, lit: 0.42 }, [, M, , , , , N] = E;
  lower(f, E, -drop, [[TOP, FOOT]], [3, 4], PLAIN);
  const axis = (e, F, t, { g = true, pair = false, w = 1.1, only = [0, 1, 2, 3], drawn = false } = {}) => {
    if (g) { const y = low(p, e, t, 1.75); F.window(t, y, 1.3, 3.95 - y, { ...o, arch: 0.65, lit: 0.7 }); fan(f, e, t, 3.3, 0.72, 0.72, 0.34, [BAND, FOOT], 0.05, 9); const q = p.ground(...at(e, t)); if (q < 0.4) F.window(t, Math.max(q, 0) + 0.2, 0.95, 0.75 - Math.max(q, 0), { ...o, glass: DARK, door: false, bars: [1, 0] }); }
    for (const k of only) {
      const two = pair && k === 3, y = FLOOR[k], h = k === 3 ? 1.85 : 2;
      for (const s of two ? [-0.5, 0.5] : [0]) { F.window(t + s, y, two ? 0.78 : w, h, { ...o, arch: k === 3 ? (two ? 0.39 : 0.5) : 0.22, bars: [two ? 0 : 1, 1] }); fan(f, e, t + s, y + h - (k === 3 ? (two ? 0.39 : 0.5) : 0.18), (two ? 0.39 : w / 2) + 0.07, k === 3 ? 0.48 : 0.26, 0.28, k === 3 ? [WALL] : [BAND, WALL], 0.05, 9, two ? 0.5 : 9); }
      F.block(t, (two ? 1.8 : w) + 0.22, y - 0.16, y - 0.03, 0.1, TRIM);
    }
  };
  const trim = (e, F) => { ledge(f, e, 1.05, 1.2, 0.08, TRIM); ledge(f, e, TOP, TOP + 0.28, 0.12, TRIM); ledge(f, e, 15.25, 15.4, 0.07, TRIM); ledge(f, e, EAVE - 0.25, EAVE, 0.3, TRIM); corbels(f.fine, e, EAVE - 0.25, WALL, { pitch: 0.4, w: 0.22, h: 0.32, d: 0.16 }); F.lines([-0.6, 0, 0.55, 1.6, 2.15, 2.7, 3.25, 3.8, 4.35], 0.05, BAND, 0, e.len); };
  /** Green iron balcony with a rounded front, closed like a basket. */
  const basket = (e, t, y, d = 1) => { const B = bay(f, e, t - 1.2, t + 1.2, d, 0.4); f.walls(p.grow(B.ring, 0.02), y - 0.2, y - 0.02, TRIM); p.prism(B.ring, y - 0.04, y, TRIM); p.prism(B.ring, y - 0.22, y - 0.2, TRIM); for (const w of [B.left, B.face, B.right]) { f.quad(IRONG, [w.a[0], y, w.a[1]], [w.b[0], y, w.b[1]], [w.b[0], y + 0.95, w.b[1]], [w.a[0], y + 0.95, w.a[1]], [w.n[0], 0, w.n[1]]); f.back(...at(w, w.len / 2), ...w.n, w.len, y, y + 0.95, IRONG); for (const v of [0.05, 0.85]) ledge(f, w, y + v, y + v + 0.08, 0.04, IRON); } };
  const F = front(f, M), S = front(f, N), MID = 12.6;

  // The front: four stacked balconies on the left, two on the right, between them a flat bay under the stepped gable.
  for (const [t, opt] of [[3.3, { pair: true }], [5.7, {}], [7.9, { pair: true }], [17.1, {}], [19.4, { pair: true }], [22, { pair: true }]]) axis(M, F, t, opt);
  for (const k of [0, 1, 2, 3]) basket(M, 5.7, FLOOR[k] - 0.1); for (const k of [1, 2]) basket(M, 17.1, FLOOR[k] - 0.1);
  { const B = bay(f, M, MID - 2.7, MID + 2.7, 0.55), G = front(f, B.face), m = B.face.len / 2; f.walls(B.ring, 5.1, 11.7, WALL); f.band(B.ring, 5.05, 5.3, 0.1, TRIM); p.prism(B.ring, 5.02, 5.08, TRIM); f.band(B.ring, 11.55, 11.8, 0.14, TRIM); p.prism(p.grow(B.ring, 0.12), 11.75, 11.82, TRIM);
    for (const s of [-1.25, 1.25]) { axis(B.face, G, m + s, { g: false, only: [0, 1], w: 1.2 }); axis(M, F, MID + s, { g: false, only: [2], w: 1.2 }); for (const [a, b, d] of [[4.2, 4.5, 0.15], [4.5, 4.8, 0.32], [4.8, 5.08, 0.5]]) F.block(MID + s * 1.02, 1.7, a, b, d, TRIM); }
    for (const s of [-0.95, 0, 0.95]) { F.window(MID + s, FLOOR[3], 0.78, 1.85, { ...o, arch: 0.39, bars: [0, 1] }); fan(f, M, MID + s, FLOOR[3] + 1.46, 0.46, 0.46, 0.26, [WALL], 0.05, 8, 0.475); } F.block(MID, 3, FLOOR[3] - 0.16, FLOOR[3] - 0.03, 0.12, TRIM); }
  // Portal between the balconies and the bay: a stone arch and a round window with the wreath round it.
  { const t = 10.7; door(p, F, t, 1.35, 3, { arch: 0.68, frame: TRIM, fw: 0.42, out: 0.3 }); const P = onto(...at(M, t), M.n), n = [M.n[0], 0, M.n[1]]; plate(f, P, n, 0, 3.95, 1.05, 0.85, 0.3, TRIM, 16); f.window(...at(M, t), ...M.n, 3.52, 0.86, 0.86, { ...o, proud: 0.33, depth: 0, arch: true, frame: TRIM, fw: 0.1, bars: [1, 1] }); F.block(t, 2.3, 3, 3.18, 0.4, TRIM); axis(M, F, 13.9, { only: [] }); }
  trim(M, F);
  gable(f, M, MID, EAVE, [[0, 2.9], [1.15, 2.9], [1.15, 2.35], [1.9, 2.05], [2.45, 1.7], [2.45, 1.25], [3.4, 1.25], [3.4, 0.75], [3.42, 0.7]], WALL, TRIM, ROOF, 3);
  for (const s of [-0.5, 0.5]) f.window(...at(M, MID + s), ...M.n, EAVE + 0.45, 0.72, 1.45, { ...o, proud: 0.03, depth: 0, arch: 0.36, bars: [0, 1] }); f.window(...at(M, MID), ...M.n, EAVE + 2.45, 0.55, 0.55, { ...o, proud: 0.03, depth: 0, arch: true, bars: [0, 0], frame: TRIM, fw: 0.12 });
  { const [x, z] = off(at(M, MID), M.n, -0.8); const q = (r) => [[x - r, z - r], [x - r, z + r], [x + r, z + r], [x + r, z - r]]; f.slope(q(0.75), q(0.05), EAVE + 3.3, EAVE + 4.7, GREEN); p.limb([x, EAVE + 4.6, z], [x, EAVE + 6, z], 0.03, 0.02, GREEN, 4); }
  // Two round turrets hanging on the front, each with a little open lantern.
  for (const t of [MID - 3.25, MID + 3.25]) {
    const [x, z] = off(at(M, t), M.n, 0.1), R = around(p, { x, z, n: M.n }, 10);
    R.stack([[0.05, 13.6], [0.22, 13.9], [0.3, 14.3], [0.52, 14.9]], TRIM); f.walls(R.ring(0.5), 14.9, EAVE + 1.3, WALL); for (const y of [15.25, 17.6, EAVE - 0.25, EAVE + 1.1]) f.band(R.ring(0.5), y, y + 0.2, 0.08, TRIM);
    p.lathe([[0.5, 0], [0.5, 0.12], [0.24, 0.14], [0.24, 1.15], [0.5, 1.2], [0.56, 1.3], [0.48, 1.6], [0.2, 1.95], [0.08, 2.1], [0.03, 2.9]], 10, GREEN, x, EAVE + 1.3, z); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb([x + Math.cos(a) * 0.42, EAVE + 1.4, z + Math.sin(a) * 0.42], [x + Math.cos(a) * 0.42, EAVE + 2.5, z + Math.sin(a) * 0.42], 0.05, 0.05, GREEN, 5); }
  }
  // The round tower on the corner, its copper dome with a lantern and an onion.
  { const c = off([(plan[0][0] + plan[1][0]) / 2, (plan[0][1] + plan[1][1]) / 2], [1, 0], 1.25), R = around(p, { x: c[0], z: c[1], n: [-1, 0] }, 16), r = 1.95, Y = EAVE + 1.9;
    f.walls(R.ring(r), -drop, TOP, FOOT); f.walls(R.ring(r), TOP, Y, WALL); for (const [y0, y1, d] of [[1.05, 1.2, 0.08], [TOP, TOP + 0.28, 0.14], [7.95, 8.15, 0.12], [15.25, 15.4, 0.07], [EAVE - 0.6, EAVE - 0.35, 0.16], [Y - 0.2, Y, 0.22]]) f.band(R.ring(r), y0, y1, d, TRIM);
    // The house's own walls stand close behind the slanting faces: shallow windows there.
    R.faces(r, -0.5, (e, q) => { const T = front(f, e), t = e.len / 2, depth = q > 0.95 ? 0.24 : 0.05; if (q > 0.95 || (q > 0.6 && q < 0.8)) { for (const y of FLOOR) T.window(t, y, 0.52, 1.9, { ...o, depth, arch: 0.26, bars: [0, 1] }); const g = low(p, e, t, 1.75); T.window(t, g, 0.55, 3.8 - g, { ...o, depth, arch: 0.27, bars: [0, 1] }); } if (q > 0.2) T.window(t, EAVE - 0.1, 0.46, 1.35, { ...o, arch: 0.23, bars: [0, 0], depth: 0.1 }); });
    p.lathe([[r + 0.25, 0], [r + 0.2, 0.2], [r - 0.05, 0.75], [1.55, 1.5], [1.05, 2.1], [0.95, 2.3], [0.95, 2.5], [0.55, 2.55], [0.5, 3.9], [0.95, 3.95], [1, 4.05], [0.9, 4.15], [1.02, 4.45], [0.98, 4.8], [0.62, 5.25], [0.26, 5.55], [0.12, 6], [0.05, 6.6], [0.02, 8.4]], 16, GREEN, c[0], Y, c[1]);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, x = c[0] + Math.cos(a) * 0.8, z = c[1] + Math.sin(a) * 0.8; p.limb([x, Y + 2.45, z], [x, Y + 4, z], 0.07, 0.07, GREEN, 6); }
    p.limb([c[0], TOP, c[1]], [c[0], TOP + 0.1, c[1]], 0.1, 0.1, TRIM, 4); }
  // Storgatan.
  const xs = spread(0.4, N.len - 3.2, 8); xs.forEach((t, i) => { axis(N, S, t, { pair: i % 3 !== 1, g: i !== 4 }); }); for (const k of [0, 1, 2]) { rail(f, N, xs[1], FLOOR[k] - 0.1, 1.1, 0.9); rail(f, N, xs[5], FLOOR[k] - 0.1, 1.1, 0.9); }
  door(p, S, xs[4], 1.35, 3, { arch: 0.68, frame: TRIM, fw: 0.3, out: 0.15 }); trim(N, S);
  back(f, E, [3, 4], [1.9, ...FLOOR], { frame: PLAIN, bar: SASH });
  // Roof windows in the sheet, chimneys, drainpipes.
  for (const [e, ts] of [[M, [3.6, 7.6, 18.2, 21.4]], [N, [3, 6.5, 10, 13.5, 17]]]) for (const t of ts) { const n = e.n, P = (u, d) => { const [x, z] = off(at(e, t + u), n, -d); return [x, EAVE + 0.06 + (d + 0.35) * (2.3 / 3.75), z]; }; f.quad(IRON, P(-0.5, 1.1), P(0.5, 1.1), P(0.5, 2.4), P(-0.5, 2.4), [n[0] * 0.6, 1, n[1] * 0.6]); }
  for (const [e, t, b] of [[M, 9, 6], [M, 18.5, 6], [N, 6, 6], [N, 14, 6]]) f.chimney(...off(at(e, t), e.n, -b), EAVE + 2.2, EAVE + 4, 1.8, 1, WALL);
  for (const t of [M.len - 0.35]) F.drain(t, p.ground(...at(M, t)), EAVE - 0.4, ROOF, 0.14); S.drain(0.3, p.ground(...at(N, 0.3)), EAVE - 0.4, ROOF, 0.14);
}

function no6(p, f, drop) {
  const WALL = paint('#77736c', 'ochre'), STONE = stone('#979187'), FOOT = paint('#8f8c86', 'granite'), DEEP = paint('#55524d', 'ochre'), ROOF = sheet('#93b8a4'), SASH = flat('#b7b39f'), PLAIN = plaster('#c9c0ae'), RAIL = flat('#7c5a4c');
  const plan = from(O6, [[170.5, 822], [187.5, 843.9], [208.5, 827.3], [204, 821.5], [194, 829.4], [181.6, 813.4]]);
  const EAVE = 20.8, FLOOR = [3.75, 7.35, 10.85, 14.3, 17.75], HIGH = [1.9, 2.1, 2.1, 2.1, 2];
  const E = shell(p, f, plan, 2.95, EAVE, [[2.2, 3], [3.2, 3.4]], { wall: WALL, side: PLAIN, roof: ROOF, party: [1, 5], yard: [2, 3, 4], over: 0.35 });
  const M = E[0], F = front(f, M), o = { frame: STONE, bar: SASH, bars: [1, 1], fw: 0.09, out: 0.03, depth: 0.24, lit: 0.42 }, N = [M.n[0], 0, M.n[1]];
  lower(f, E, -drop, [[2.95, FOOT]], [2, 3, 4], PLAIN);
  const groups = [[1.1, 2.9, 4.7], [10.6, 12.8, 15, 17.2], [23.1, 24.9, 26.6]], loggias = [7.7, 20.1], DOOR = 13.9, GATE = 2.3;
  /** Small pointed hood of carved stone over a window, or an ogee one. */
  const hood = (t, y, round) => { const P = onto(...at(M, t), M.n); if (round) { fan(f, M, t, y - 0.05, 0.62, 0.42, 0.13, [STONE], 0.07, 8); f.fine.tri(STONE, P(-0.12, y + 0.45, 0.07), P(0.12, y + 0.45, 0.07), P(0, y + 0.95, 0.07), N); } else { f.fine.tri(STONE, P(-0.62, y + 0.1, 0.08), P(0.62, y + 0.1, 0.08), P(0, y + 0.85, 0.08), N); f.fine.tri(DEEP, P(-0.3, y + 0.2, 0.09), P(0.3, y + 0.2, 0.09), P(0, y + 0.58, 0.09), N); } };
  for (const t of groups.flat()) FLOOR.forEach((y, k) => {
    F.window(t, y, 1.15, HIGH[k], { ...o, arch: k === 0 ? 0.4 : k === 4 ? 0.2 : false }); F.block(t, 1.4, y - 0.16, y - 0.04, 0.1, STONE);
    if (k === 1 || k === 2) hood(t, y + HIGH[k] + 0.05, false); if (k === 3) hood(t, y + HIGH[k] + 0.05, true); if (k === 0) fan(f, M, t, y + 1.5, 0.66, 0.5, 0.18, [STONE], 0.05, 8);
  });
  // The recessed balconies: a dark niche on each floor between hanging piers, stone railings, an arch at the top under a pointed gable.
  for (const t of loggias) {
    FLOOR.forEach((y, k) => {
      if (k === 0) { for (const s of [-0.75, 0.75]) F.window(t + s, y, 0.95, 1.9, { ...o, arch: 0.35 }); return; }
      F.window(t, y - 0.08, 2.5, k === 4 ? 2.75 : 2.5, { ...o, arch: k === 4 ? 1.25 : 0.3, frame: STONE, fw: 0.2, out: 0.1, depth: 0.7, bars: [2, 1], bar: SASH });
      F.block(t, 3.5, y - 0.36, y - 0.1, 1.15, STONE); F.block(t, 3.1, y - 0.55, y - 0.36, 0.95, STONE); for (const s of [-1.35, 1.35]) for (const [a, b, d] of [[0.55, 0.85, 0.75], [0.85, 1.2, 0.45], [1.2, 1.6, 0.22]]) F.block(t + s, 0.3, y - b, y - a, d, STONE);
      const [A, B] = [-1.7, 1.7].map((s) => at(M, t + s)), q = (v, d) => off(v, M.n, d); f.balustrade(q(A, 1), q(B, 1), y - 0.1, STONE, 0.92, 0.3); for (const v of [A, B]) f.block(...q(v, 0), ...M.n, 0.12, y + 0.7, y + 0.82, 1, STONE); const P = onto(...at(M, t), M.n); f.fine.quad(RAIL, P(-1.05, y + 0.12, 1.17), P(1.05, y + 0.12, 1.17), P(1.05, y + 0.6, 1.17), P(-1.05, y + 0.6, 1.17), N);
    });
    for (const s of [-1.95, 1.95]) { F.block(t + s, 0.5, 6.6, EAVE + 1.2, 0.3, WALL); F.block(t + s, 0.42, 6.15, 6.6, 0.18, STONE); for (const y of [9.6, 13.1, 16.6, EAVE - 0.3]) F.block(t + s, 0.6, y, y + 0.2, 0.36, STONE); const [x, z] = off(at(M, t + s), M.n, 0.12); f.pinnacle(x, z, EAVE + 1.1, EAVE + 1.45, 0.5, 0.55, WALL, STONE); }
    f.block(...at(M, t), ...M.n, 3.4, EAVE - 0.34, EAVE + 0.2, 0.1, WALL);
    gable(f, M, t, EAVE, [[0, 1.75], [1.1, 1.75], [3.5, 0.15]], WALL, STONE, ROOF, 2.6); for (const u of [-0.24, 0.24]) for (const v of [1.15, 1.75]) f.window(...at(M, t + u), ...M.n, EAVE + v, 0.34, 0.46, { ...o, proud: 0.03, depth: 0, bars: [0, 0], fw: 0.07 });
  }
  // Street level: a gateway, shops in arched openings, the door between two short columns.
  F.window(GATE, p.ground(...at(M, GATE)) + 0.08, 2.7, 2.75 - p.ground(...at(M, GATE)), { ...o, arch: 0.6, frame: STONE, fw: 0.22, out: 0.08, glass: paint('#4b3a2e', 'wood'), bar: DARK, door: true });
  door(p, F, DOOR, 1.7, 3.05, { arch: 0.5, frame: STONE, fw: 0.45, out: 0.28 }); for (const s of [-1, 1]) { F.block(DOOR + s * 1.55, 0.42, -drop, 3.05, 0.42, STONE); const [x, z] = off(at(M, DOOR + s * 1.55), M.n, 0.2); p.ball(0.24, STONE, x, 3.24, z); }
  for (const t of [5, 6.9, 8.6, 10.9, 16.9, 19.2, 21, 23.2, 25, 26.6]) { const y = low(p, M, t, 0.55); F.window(t, y, 1.25, 2.55 - y, { ...o, frame: FOOT, arch: 0.35, lit: 0.85, bars: [0, 0] }); }
  ledge(f, M, 2.95, 3.15, 0.16, STONE); ledge(f, M, 6.55, 6.72, 0.1, STONE); ledge(f, M, 17.25, 17.38, 0.06, STONE); ledge(f, M, EAVE - 0.35, EAVE - 0.1, 0.3, STONE); for (const [a, b] of [[0, 5.5], [9.9, 17.9], [22.3, M.len]]) corbels(f.fine, edge(at(M, a), at(M, b)), EAVE - 0.35, STONE, { pitch: 0.7, w: 0.26, h: 0.45, d: 0.18 });
  // Dormers in the front slope, a small stone one at the left end.
  for (const [t, hex] of [[2.9, WALL], [12, ROOF], [15.9, ROOF], [25, ROOF]]) { const [x, z] = off(at(M, t), M.n, -0.4); f.dormer(x, z, ...M.n, EAVE + 0.35, 1.7, 1.5, 2, hex, ROOF, { rise: 0.8, frame: hex === WALL ? STONE : ROOF, bar: SASH, depth: 0 }); }
  back(f, E, [3, 4], [1, ...FLOOR], { frame: PLAIN, bar: SASH });
  for (const [t, b] of [[5.5, 6], [14, 6], [22.6, 6]]) f.chimney(...off(at(M, t), M.n, -b), EAVE + 3.1, EAVE + 4.8, 1.8, 1, PLAIN);
  for (const t of [24.05]) F.drain(t, p.ground(...at(M, t)), EAVE - 0.4, ROOF, 0.14);
}
