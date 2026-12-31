// Kronan, Karl Johansgatan 23-25: a brewery of 1891 by A. Jacobi, built out in stages; later workshops, Majorna's library (1925-62), and flats up into the roof.
// Four floors of red brick with pale plaster at the ground and the corners, windows in groups under round arches, a gable in the middle over a gateway of two arches on granite columns.
// The street front: a photo in the city museum's conservation programme (vol. 1, Majorna), measured against the city's survey, which gives outline and eaves; roofs, colours
// and the boxes towards the yard: the city's aerial photos of 2015 to 2025. The photo shows the western half clearly: the eastern half is drawn as its mirror image, as far as the photo confirms it.
// Guesses: the windows towards the yard, in the ends and in the wing behind.
// Local frame: x along the street from the western corner, z towards the street, y = 0 at SEA metres above the sea.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, arch, at, rect } from './facade.js';
import { edge } from './linne-row.js';
import { corbels } from './masonry.js';

const flat = (hex) => paint(hex, 0), brick = (hex) => paint(hex, 'brick');
const BRICK = brick('#93584a'), TOOTH = brick('#7f4a3e'), PLASTER = flat('#d6cdbc'), HEAD = flat('#ddd5c5'), STRING = flat('#4b3a34'), SASH = flat('#3d3632'), IRON = flat('#26262a'), OAK = paint('#4a3428', 'wood'), GRANITE = paint('#8f8b86', 'granite');
const SHEET = paint('#9fabb0', 'roofing'), SEAM = flat('#87939a'), BOX = flat('#b4bdc0'), DARK = flat('#3c4247');

const SEA = 5.2, EAVES = 14.2, RIDGE = EAVES + 4.2, LEN = 65.3, MID = LEN / 2, BAY = 8.8, FOOT = 24.67; // the corner bays end at BAY, the middle part begins at FOOT
const BACK = -12.5, TOP = -6.3, R0 = 3.7, R1 = LEN - R0; // the ridge
const PLINTH = 2.9, LOW = 4.95, HIGH = 10.4; // how high the plaster goes, and the two string courses
const W0 = [-2.57, -2.65], W1 = [-2.5, -10.6], S0 = [0, 0], S1 = [LEN, 0], E0 = [67.7, -2.65], E1 = [67.6, BACK], JOG = [6.85, -10.8];
const WING = [[22.9, BACK], [22.9, -18.95], [12.68, -18.92], [6.85, -18.3], JOG], WING_TOP = 17.3, TOWER = rect(26.2, 28.6, -14.8, BACK);

const LIP = 0.4, LOWEST = EAVES - 0.02; // how far the roof leans out, and the height of its edge
/** The two slopes of the main roof. */
const slope = (z) => LOWEST + (z > TOP ? (LIP - z) / (LIP - TOP) : (z - BACK + LIP) / (TOP - BACK + LIP)) * (RIDGE - LOWEST);

function build(p, f, drop) {
  const V = ([x, z], y) => [x, y, z], UP = [0, 1, 0];
  const wall = (w, y0, y1, hex) => f.quad(hex, V(w.a, y0), V(w.b, y0), V(w.b, y1), V(w.a, y1), [w.n[0], 0, w.n[1]]);
  const put = (w, t0, t1, y0, y1, out, hex, to = f) => to.block(...at(w, (t0 + t1) / 2), ...w.n, t1 - t0, y0, y1, out, hex);
  let count = 0;
  const window = (w, t, y, wide, tall, o = {}) => f.window(...at(w, t), ...w.n, y, wide, tall, { frame: SASH, fw: 0.05, out: 0.02, bars: [wide > 0.8 ? 1 : 0, 1], depth: 0.22, glass: count++ % 5 ? UNLIT : ROOM, ...o });
  const street = edge(S0, S1), west = edge(W1, W0), cutW = edge(W0, S0), cutE = edge(S1, E0), east = edge(E0, E1), yard = edge(E1, [22.9, BACK]), behind = edge(JOG, W1);

  // Walls: brick on a foot of plaster, two dark string courses, a row of brick teeth between pale bands under the eaves.
  for (const w of [street, west, cutW, cutE, east, yard, behind]) { wall(w, PLINTH, EAVES, BRICK); wall(w, -drop, PLINTH, w === yard || w === behind ? BRICK : PLASTER); }
  const cornice = (w, t0, t1) => {
    const part = edge(at(w, t0), at(w, t1));
    put(w, t0, t1, 12.65, 12.8, 0.05, HEAD); put(w, t0, t1, 13.65, EAVES, 0.16, TOOTH); corbels(f, part, 13.65, TOOTH, { pitch: 0.55, w: 0.3, h: 0.6, d: 0.14 });
  };
  for (const w of [west, cutW, cutE, east]) cornice(w, 0, w.len);
  cornice(street, 0, FOOT); cornice(street, LEN - FOOT, LEN);
  for (const w of [street, west, cutW, cutE, east]) for (const y of [LOW, HIGH]) put(w, 0, w.len, y - 0.1, y + 0.08, 0.09, STRING);
  const quoins = (w, t, side) => { for (let k = 0; PLINTH + k * 0.5 < 12.4; k++) { const wide = k % 2 ? 0.45 : 0.75; put(w, side < 0 ? t - wide : t, side < 0 ? t : t + wide, PLINTH + k * 0.5, PLINTH + k * 0.5 + 0.44, 0.04, HEAD, f.fine); } };
  for (const [w, t, side] of [[street, 0.02, 1], [street, BAY, -1], [street, LEN - BAY, 1], [street, LEN - 0.02, -1], [cutW, 0.02, 1], [cutW, cutW.len - 0.02, -1], [cutE, 0.02, 1], [cutE, cutE.len - 0.02, -1]]) quoins(w, t, side);

  const y0 = (t) => p.ground(...at(street, t, 0.8)) + 0.04;
  /** An opening of the ground floor under a pale band; `o.glass` fills it. */
  const vault = (t, wide, sill, top = 3.5, o = {}) => { window(street, t, sill, wide, top - sill, { arch: true, bars: [1, 2], ...o }); arch(f, HEAD, [...at(street, t), ...street.n], top - wide / 2, wide / 2 + 0.05, 0.32, 0.06, 12); };
  /** Tall slim windows side by side, with their middles `pitch` apart. */
  const group = (t, n, pitch, y, wide, tall, o) => { for (let i = 0; i < n; i++) window(street, t + (i - (n - 1) / 2) * pitch, y, wide, tall, o); };

  for (const s of [-1, 1]) {
    const X = (t) => MID + s * (MID - t); // `t` from the nearest end of the street front
    // Corner bay: three great arches, three windows in plaster, three round arches, four slim windows.
    put(street, Math.min(X(1), X(7.8)), Math.max(X(1), X(7.8)), LOW + 0.15, 7.3, 0.04, PLASTER); put(street, Math.min(X(1), X(7.8)), Math.max(X(1), X(7.8)), 7.3, 7.42, 0.12, STRING);
    for (const t of [2.1, 4.4, 6.7]) {
      vault(X(t), 1.55, Math.max(0.55, y0(X(t)) + 0.3));
      window(street, X(t), 5.25, 0.85, 1.35); window(street, X(t), 7.6, 0.85, 1.75, { arch: true, frame: HEAD, bar: SASH, fw: 0.2, out: 0.06 });
    }
    group(X(4.4), 4, 1.25, 10.6, 0.7, 1.45);
    // Between the corner and the middle: one axis every four metres, pairs on the top floor, slits between them.
    for (const [i, t] of [10.9, 14.9, 18.9, 22.9].entries()) {
      window(street, X(t), 5.25, 0.8, 1.35); window(street, X(t), 7.6, 0.8, 1.6, { arch: true }); group(X(t), 2, 0.85, 10.6, 0.6, 1.35);
      if (s > 0 || i === 0) vault(X(t), 1.3, s < 0 ? y0(X(t)) : 0.7, 3.4, s < 0 ? { glass: OAK, bar: OAK, door: true, panes: true, depth: 0.4 } : {});
      else if (i === 1) { vault(X(t), 1.3, 2.6, 3.4); window(street, X(t), y0(X(t)), 1.15, 2.35 - y0(X(t)), { glass: IRON, bar: IRON, door: true, panes: true, depth: 0.3 }); }
      else vault(X(t), 1.3, 0.6, 3.4, { glass: PLASTER, frame: PLASTER, bars: [0, 0], depth: 0.12 }); // bricked up
    }
    for (const t of [7.95, 12.9, 16.9, 20.9]) for (const y of [3.9, 6.6, 9.1]) window(street, X(t), y, 0.2, 0.6, { bars: [0, 0], fw: 0.03, glass: UNLIT });
    window(street, X(27.6), 5.25, 0.8, 1.35); window(street, X(27.6), 7.6, 0.8, 1.6, { arch: true }); group(X(27.6), 2, 0.85, 10.6, 0.6, 1.35); vault(X(27.6), 1.1, 0.7, 3.4);
    f.drain(street, X(FOOT), y0(X(FOOT)), EAVES);
  }

  // The middle: groups of windows over the gateway, and the gable.
  const [G0, G1] = [FOOT, LEN - FOOT], half = MID - G0;
  put(street, MID - 3.2, MID + 3.2, LOW + 0.15, 7.3, 0.04, PLASTER); put(street, MID - 3.2, MID + 3.2, 7.3, 7.42, 0.14, HEAD);
  group(MID, 5, 1.2, 5.25, 0.7, 1.35); group(MID, 5, 1.2, 7.65, 0.7, 1.55); group(MID, 6, 1, 10.6, 0.62, 1.4);
  put(street, G0, G1, 13.2, EAVES, 0.1, HEAD); put(street, G0 + 0.65, G1 - 0.65, EAVES, EAVES + 0.25, 0.1, HEAD); put(street, G0 + 0.65, G1 - 0.65, EAVES + 0.25, EAVES + 0.37, 0.18, STRING);
  f.tri(BRICK, [G0, EAVES, 0.06], [G1, EAVES, 0.06], [MID, RIDGE, 0.06], [0, 0, 1]);
  for (const [t, y, wide, tall] of [[MID, 15, 0.95, 1.15], [MID - 2.4, 15, 0.35, 0.7], [MID + 2.4, 15, 0.35, 0.7]]) f.window(t, 0.06, 0, 1, y, wide, tall, { frame: HEAD, bar: SASH, fw: 0.09, out: 0.04, bars: [wide > 0.5 ? 1 : 0, wide > 0.5 ? 1 : 0], glass: UNLIT, depth: 0.02 });
  for (const s of [-1, 1]) {
    const c = MID + s * 1.42, sill = y0(c);
    f.window(c, 0, 0, 1, sill, 2.3, 4.15 - sill, { frame: HEAD, bar: IRON, fw: 0.2, out: 0.08, arch: true, bars: [5, 2], thick: 0.025, depth: 1.1, glass: DARK }); // gates of wrought iron
    p.limb([MID + s * 0.27, y0(MID) - 0.1, 0.12], [MID + s * 0.27, 2.55, 0.12], 0.2, 0.17, GRANITE, 10);
  }
  put(street, MID - 0.55, MID + 0.55, 2.55, 2.85, 0.34, GRANITE);

  // Ends and corners.
  for (const [w, axes] of [[cutW, [0.5]], [cutE, [0.5]], [west, [0.28, 0.72]], [east, [0.2, 0.5, 0.8]]]) for (const k of axes) {
    const t = k * w.len, g = p.ground(...at(w, t, 0.8));
    if (w !== west) window(w, t, Math.max(0.9, g + 0.6), 1.05, 2.3, { arch: true });
    if (w !== west) window(w, t, 5.25, 0.85, 1.35);
    window(w, t, 7.6, 0.85, 1.7, { arch: true }); window(w, t, 10.7, 0.85, 1.5, { arch: true, frame: HEAD, bar: SASH, fw: 0.12 });
  }

  // Towards the yard: plain rows, a stair tower, the wing behind the western half.
  const rows = (w, free = () => false) => { const n = Math.round(w.len / 3); for (let i = 0; i < n; i++) for (const y of [1, 4.7, 8, 11.2]) { const t = ((i + 0.5) / n) * w.len; if (!free(at(w, t)[0])) window(w, t, y, 1.05, 1.5); } };
  rows(yard, (x) => x < 29.4); rows(behind);
  f.walls(TOWER, -drop, 16.2, BRICK); f.quad(SHEET, ...TOWER.map((q) => V(q, 16.2)), UP); f.band(TOWER, 16.05, 16.2, 0.08, SEAM);
  { const w = edge([28.6, -14.8], [26.2, -14.8]); window(w, 1.2, p.ground(...at(w, 1.2, 0.8)) + 0.05, 1, 2.1, { glass: OAK, bar: OAK, door: true, panes: true }); for (const y of [3.4, 6.6, 9.8, 13]) window(w, 1.2, y, 0.9, 1.5); }
  for (let i = 0; i + 1 < WING.length; i++) { const w = edge(WING[i], WING[i + 1]); wall(w, -drop, WING_TOP, BRICK); put(w, 0, w.len, WING_TOP - 0.15, WING_TOP + 0.02, 0.12, SEAM); if (w.len > 5) rows(w); if (w.len > 5) for (let n = Math.round(w.len / 3), k = 0; k < n; k++) { const t = ((k + 0.5) / n) * w.len; if (at(w, t)[1] < BACK - 1) window(w, t, 14.3, 1.05, 1.4); } } // the main roof runs into the wall beside the last one
  const back = -8; // where the wing's flat roof meets the slope
  f.quad(SHEET, [12.68, WING_TOP, back], [23, WING_TOP, back], [23, WING_TOP, -19.05], [12.68, WING_TOP, -19.03], UP); f.quad(SHEET, [6.75, WING_TOP, back], [12.68, WING_TOP, back], [12.68, WING_TOP, -19.03], [6.75, WING_TOP, -18.4], UP);
  for (const [x, n, z] of [[22.9, 1, BACK], [6.85, -1, JOG[1]]]) f.quad(SHEET, [x, EAVES - 0.2, z], [x, EAVES - 0.2, back], [x, WING_TOP, back], [x, WING_TOP, z], [n, 0, 0]);
  p.box(2.6, 1.6, 2.2, BOX, 15.5, WING_TOP + 0.8, -14);

  // The roof of pale sheet: a ridge between two hips, and the ridge of the gable that runs into it.
  const lip = p.grow([S0, S1, E0, E1, [JOG[0], BACK], JOG, W1, W0], LIP), y = LOWEST, A = [R0, RIDGE, TOP], B = [R1, RIDGE, TOP], [s0, s1, e0, e1, n1, n0, w1, w0] = lip.map((q) => V(q, y));
  f.quad(SHEET, s0, s1, B, A, UP); f.tri(SHEET, s1, e0, B, UP); f.tri(SHEET, e0, e1, B, UP); f.quad(SHEET, e1, n1, A, B, UP); f.tri(SHEET, n0, w1, A, UP); f.tri(SHEET, w1, w0, A, UP); f.tri(SHEET, w0, s0, A, UP); f.tri(SHEET, n0, n1, A, [-1, -1, 0]);
  for (let i = 0; i < lip.length; i++) { const e = edge(lip[i], lip[(i + 1) % lip.length]), q = [S0, S1, E0, E1, [JOG[0], BACK], JOG, W1, W0]; f.quad(SEAM, V(e.a, y - 0.16), V(e.b, y - 0.16), V(e.b, y), V(e.a, y), [e.n[0], 0, e.n[1]]); f.quad(HEAD, V(e.a, y - 0.16), V(e.b, y - 0.16), V(q[(i + 1) % q.length], y - 0.16), V(q[i], y - 0.16), [0, -1, 0]); }
  for (const s of [-1, 1]) {
    const k = (half + 0.45) / half, foot = MID + s * half * k, low = RIDGE - (RIDGE - EAVES) * k + 0.05, r = RIDGE + 0.05;
    f.tri(SHEET, [foot, low, 0.5], [MID, r, 0.5], [MID, r, TOP], [s, 1, 0]); f.tri(SHEET, [foot, low, 0.5], [MID, r, TOP], [foot, low, 0], [s, 1, 0]);
    f.quad(SASH, [foot, low - 0.24, 0.5], [MID, r - 0.24, 0.5], [MID, r, 0.5], [foot, low, 0.5], [0, 0, 1]); f.quad(SASH, [foot, low - 0.24, 0.5], [MID, r - 0.24, 0.5], [MID, r - 0.24, 0.06], [foot, low - 0.24, 0.06], [0, -1, 0]);
  }
  p.limb(A, B, 0.09, 0.09, SEAM, 6);
  for (const q of [s0, w0, w1]) p.limb(q, A, 0.06, 0.06, SEAM, 5); for (const q of [s1, e0, e1]) p.limb(q, B, 0.06, 0.06, SEAM, 5);
  /** A pane or a dark opening in the slope, with a rim. */
  const skylight = (x, wide, z0, z1, glass, rim = 0.08) => {
    const n = z0 > TOP ? [0, 1, 0.6] : [0, 1, -0.6], P = (a, z, up) => [a, slope(z) + up, z];
    f.quad(DARK, P(x - wide / 2 - rim, z0, 0.07), P(x + wide / 2 + rim, z0, 0.07), P(x + wide / 2 + rim, z1, 0.07), P(x - wide / 2 - rim, z1, 0.07), n);
    const m = (z1 - z0) * 0.08; f.quad(glass, P(x - wide / 2, z0 + m, 0.1), P(x + wide / 2, z0 + m, 0.1), P(x + wide / 2, z1 - m, 0.1), P(x - wide / 2, z1 - m, 0.1), n);
  };
  for (const x of [4.2, 7, 45.4, 51, 54.2, 57.4, 60.2]) for (const d of [-0.55, 0.55]) skylight(x + d, 0.75, -1.7, -2.9, UNLIT);
  for (const x of [32.4, 41.9, 49.2, 52.1, 55, 57.9, 60.8, 63.6]) for (const d of [-0.55, 0.55]) skylight(x + d, 0.75, -10.8, -9.5, UNLIT);
  skylight(12.6, 3.8, -3.4, -5.4, IRON, 0.18); // a terrace cut into the slope
  for (const x of [37.2, 44.4]) { // wide boxes with windows towards the yard
    const r = rect(x, x + 2.4, -11.6, -7.4), n = edge([x + 2.4, -11.6], [x, -11.6]);
    f.walls(r, EAVES + 0.4, 17.4, BOX); f.quad(SHEET, ...r.map((q) => V(q, 17.4)), UP); f.band(r, 17.25, 17.4, 0.1, SEAM); window(n, 1.2, 15.3, 1.7, 1.5, { bars: [2, 0] });
  }
}

export default [{ name: 'Kronan on Karl Johansgatan', at: [-2391, 1133], origin: [-2415.8, 1158.5], heading: 29.04, sea: SEA, door: [MID, 1], fine: true, solids: [[S0, S1, E0, E1, [JOG[0], BACK], JOG, W1, W0], WING, TOWER], tall: 17, build }];
