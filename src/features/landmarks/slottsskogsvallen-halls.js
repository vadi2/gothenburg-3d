// The three halls west of Slottsskogsvallen: Frölundaborg, Friidrottens hus and the ice hall, long vaults that the map had as flat boxes.
// Measured on the city's base map: outlines and the edges of the roofs. Read off its photo of 2025: which way the vaults run, their sheets, roof
// windows, solar cells, what stands on the flat parts. From a photo in the city's study of the area (2013): Frölundaborg's silver sheet, and its
// south-eastern corner of dark glass with three floors of windows beside it. Guessed: how high the vaults rise, the walls of the other two halls.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { onWall } from './on-wall.js';

const flat = (hex) => paint(hex, 0), UP = [0, 1, 0];
const SILVER = flat('#b4bcc3'), SEAM = flat('#8f989f'), GREY_ROOF = flat('#8b979d'), GREY_LID = paint('#7f8689', 'roofing'), FRAME = flat('#33383b'), CONCRETE = paint('#a3a29c', 'step');
const WHITE_ROOF = flat('#dfe4e4'), CREAM = flat('#d9c9ae'), WHITE_WALL = flat('#cfd4d3'), GREEN_GREY = flat('#8b9690');
const BLACK_ROOF = flat('#474d54'), DARK_WALL = flat('#565d62'), CELLS = flat('#252d38'), UNIT = flat('#a7adaf');

/** Heights and corners below are of the map: metres above the sea, x east, z south. `at` turns a corner into the model's frame. */
const frame = (a, b) => {
  const heading = Math.atan2(a[1] - b[1], b[0] - a[0]), c = Math.cos(heading), s = Math.sin(heading);
  return { heading: (heading * 180) / Math.PI, at: ([x, z]) => [(x - a[0]) * c - (z - a[1]) * s, (x - a[0]) * s + (z - a[1]) * c] };
};
/** The part of a convex ring between z0 and z1. */
function slice(ring, z0, z1) {
  const cut = (r, inside, z) => r.flatMap((a, i) => {
    const b = r[(i + 1) % r.length], out = inside(a) ? [a] : [];
    if (inside(a) !== inside(b)) out.push([a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]);
    return out;
  });
  return cut(cut(ring, (v) => v[1] >= z0, z0), (v) => v[1] <= z1, z1);
}
/** Hall with a vault along x over a convex ring: `north`, `south` = height of its eaves, `rise` of the vault, `roof(z)` = colour of the sheet. */
function vault(p, f, ring, { north, south, rise, wall, roof, seams = 0, n = 16 }) {
  const zs = ring.map((v) => v[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), t = (z) => (z - z0) / (z1 - z0);
  const top = (z) => north + (south - north) * t(z) + 4 * rise * t(z) * (1 - t(z)), at = (i) => z0 + ((z1 - z0) * i) / n;
  for (let i = 0; i < n; i++) {
    const r = slice(ring, at(i), at(i + 1)), P = ([x, z], up = 0) => [x, top(z) + up, z], hex = roof((at(i) + at(i + 1)) / 2);
    for (let k = 1; k + 1 < r.length; k++) f.tri(hex, P(r[0]), P(r[k]), P(r[k + 1]), UP);
  }
  edges(ring).forEach((e, i) => {
    const N = [e.n[0], 0, e.n[1]], steps = Math.max(1, Math.round((Math.abs(e.b[1] - e.a[1]) / (z1 - z0)) * n)), foot = Math.min(p.ground(...e.a), p.ground(...e.b)) - 0.8;
    const V = (q) => [e.a[0] + ((e.b[0] - e.a[0]) * q) / steps, e.a[1] + ((e.b[1] - e.a[1]) * q) / steps];
    for (let q = 0; q < steps; q++) {
      const a = V(q), b = V(q + 1), strip = (hex, lo, hi, o) => f.quad(hex, [a[0] + N[0] * o, lo(a), a[1] + N[2] * o], [b[0] + N[0] * o, lo(b), b[1] + N[2] * o], [b[0] + N[0] * o, hi(b), b[1] + N[2] * o], [a[0] + N[0] * o, hi(a), a[1] + N[2] * o], N);
      strip(wall, () => foot, (v) => top(v[1]), 0); strip(SEAM, (v) => top(v[1]) - 0.45, (v) => top(v[1]) + 0.12, 0.14);
    }
    const w = onWall(f, e, 0, 60 + i);
    w.box(CONCRETE, 0, e.len, foot, Math.min(Math.max(p.ground(...e.a), p.ground(...e.b)) + 0.5, top(e.a[1]) - 0.5, top(e.b[1]) - 0.5), -0.1, 0.05);
    if (seams) for (let y = 3; y < Math.min(top(e.a[1]), top(e.b[1])) - 0.8; y += seams) w.quad(SEAM, 0, e.len, y, y + 0.05, 0.02);
  });
  return top;
}
/** A flat thing lying `up` metres above the vault, in pieces short enough to follow it. */
function onRoof(f, top, x0, x1, z0, z1, hex, up) {
  const n = Math.ceil((z1 - z0) / 2.8), at = (i) => z0 + ((z1 - z0) * i) / n;
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); f.quad(hex, [x0, top(a) + up, a], [x1, top(a) + up, a], [x1, top(b) + up, b], [x0, top(b) + up, b], UP); }
}

const F = frame([-1886.2, 3244.9], [-1800.9, 3279.3]), F0 = 20.8; // its foot, metres above the sea: the game's ground at the door, whose 0 is 2 m up
const ARENA = [[-1886.2, 3244.9], [-1800.9, 3279.3], [-1796.4, 3287.3], [-1797.5, 3295.1], [-1812.9, 3335.2], [-1824.8, 3340.3], [-1891.4, 3313.8], [-1902.6, 3287.2]].map(F.at);
const FRONT = [[-1799.8, 3300.2], [-1782.1, 3307.3], [-1793.8, 3337.4], [-1812.5, 3330.1]].map(F.at); // up to the wall of the hall, as in the photo
function frolundaborg(p, f) {
  const top = vault(p, f, ARENA, { north: 30.6 - F0, south: 31.8 - F0, rise: 3.2, wall: SILVER, roof: () => GREY_ROOF, seams: 1.2 });
  const mid = (Math.min(...ARENA.map((v) => v[1])) + Math.max(...ARENA.map((v) => v[1]))) / 2;
  for (let i = 0; i < 8; i++) p.block(18 + i * 8, 19 + i * 8, top(mid) - 0.2, top(mid) + 0.9, mid - 1.8, mid - 0.8, UNIT); // vents along the ridge
  const H = 34.8 - F0, foot = -1.2;
  edges(FRONT).forEach((e, i) => {
    const w = onWall(f, e, 0, 90 + i), L = e.len, long = L > 25, corner = Math.hypot(e.a[0] - FRONT[2][0], e.a[1] - FRONT[2][1]) < 0.1 ? 'a' : Math.hypot(e.b[0] - FRONT[2][0], e.b[1] - FRONT[2][1]) < 0.1 ? 'b' : null;
    w.quad(SILVER, 0, L, foot, H); for (let y = 1.2; y < H; y += 1.2) w.quad(SEAM, 0, L, y, y + 0.05, 0.02);
    w.box(SEAM, 0, L, H - 0.12, H + 0.1, -0.2, 0.08);
    if (!corner) return;
    const glass = Math.min(L, long ? 9 : 11), [g0, g1] = corner === 'a' ? [0, glass] : [L - glass, L];
    w.box(FRAME, g0, g1, 0, 7.6, 0, 0.1); w.pane(g0 + 0.15, g1 - 0.15, 0.1, 7.4, { depth: -0.13, n: Math.round(glass / 1.5), rails: [2.5, 3.9], frame: FRAME, shop: true, blinds: 0 });
    if (long) for (let k = 0; k < 3; k++) for (let t = corner === 'a' ? glass + 1.5 : 1.5; t < (corner === 'a' ? L - 1.8 : L - glass - 2); t += 2.9) w.pane(t, t + 1.7, 1.2 + k * 3.6, 2.9 + k * 3.6, { depth: -0.03, n: 2, frame: FRAME });
  });
  p.prism(p.grow(FRONT, -0.1), H - 0.4, H - 0.3, GREY_LID, GREY_LID);
  const [cx, cz] = [0, 1].map((k) => FRONT.reduce((s, v) => s + v[k], 0) / 4);
  p.block(cx - 2, cx + 3, H - 0.3, H + 1.6, cz + 4, cz + 10, UNIT); p.block(cx - 3, cx - 0.5, H - 0.3, H + 1.2, cz - 9, cz - 2, UNIT);
}

const A = frame([-1877.4, 3382.6], [-1776.6, 3353.7]), A0 = 20.1;
const TRACK = [[-1865, 3374.3], [-1777.9, 3349], [-1759.6, 3413.2], [-1846.7, 3438.5]].map(A.at), WEST = [[-1877.6, 3381.8], [-1864, 3377.8], [-1846.7, 3437.5], [-1860.4, 3441.5]].map(A.at);
function athletics(p, f) {
  const z1 = Math.max(...TRACK.map((v) => v[1])), top = vault(p, f, TRACK, { north: 20.5 - A0, south: 23.2 - A0, rise: 6, wall: WHITE_WALL, roof: (z) => (z > z1 - 11.5 ? CREAM : WHITE_ROOF), n: 24 });
  for (const z of [21, 38]) for (let x = 24; x < 95; x += 7) onRoof(f, top, x, x + 1.8, z, z + 1.3, FRAME, 0.08);
  for (let x = 17; x < 100; x += 5.6) onRoof(f, top, x, x + 0.12, z1 - 11, z1 - 0.6, SEAM, 0.05);
  vault(p, f, WEST, { north: 26.7 - A0, south: 23.2 - A0, rise: 0, wall: WHITE_WALL, roof: (z) => (z > z1 - 11.5 ? CREAM : GREEN_GREY) });
  for (const [z, d] of [[14, 4], [22, 5], [29, 4]]) p.block(7, 10, 26.7 - A0 - z * 0.055 - 0.3, 28.3 - A0 - z * 0.055, z, z + d, UNIT);
}

const I = frame([-1764.9, 3362.8], [-1701.9, 3343.6]), I0 = 20.5;
const RINK = [[-1765.6, 3362.2], [-1701.9, 3343.5], [-1696.3, 3342], [-1690.9, 3351.4], [-1685.3, 3370.8], [-1687.2, 3393.5], [-1751, 3412.2]].map(I.at);
function rink(p, f) {
  const top = vault(p, f, RINK, { north: 29.1 - I0, south: 28.9 - I0, rise: 1.6, wall: DARK_WALL, roof: () => BLACK_ROOF, n: 10 }), n = 8;
  for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) { const z = 29 + j * 2.5 + (j >= 4 ? 0.7 : 0); onRoof(f, top, 3 + i * 16, 17.8 + i * 16, z, z + 2.4, CELLS, 0.14); }
}

const hall = (name, middle, origin, fr, door, build, extra = {}) => ({ name, at: middle, origin, heading: fr.heading, door: fr.at(door), gates: false, build, ...extra });
export default [
  hall('Frölundaborg', [-1849, 3293], [-1886.2, 3244.9], F, [-1797.5, 3295.1], frolundaborg, { also: [[-1801, 3320]], solids: [FRONT] }),
  hall('Friidrottens hus', [-1818, 3398], [-1877.4, 3382.6], A, [-1759.4, 3413.9], athletics, { solids: [TRACK] }),
  hall('Ice hall, Frölundaborgs allé', [-1724, 3378], [-1764.9, 3362.8], I, [-1764.9, 3362.8], rink),
];
