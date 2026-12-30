// Röhsska museet on Vasagatan (Carl Westman, 1912-13, opened in 1916): a long closed wall of handmade brick under a steep, broken
// tiled roof with copper at the eaves and at the break. Heights and openings are measured off the architect's drawings, colours read off
// photos, both in the owner's conservation plan (Higab, 2021), used as reference only; the yard side is simplified. Outline: map data.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const HAND = paint('#b27f6b', 'handmade'), HAND_RED = paint('#a36a54', 'handmade'), HAND_DARK = paint('#794a32', 'handmade'); // every brick its own shade
const GRANITE = paint('#85807a', 'granite'), GRANITE_PALE = paint('#a29d94', 'step'), ROUGH = paint('#5d5751', 'step'), LEDGE = paint('#665b52', 'step');
const MILK = paint('#dfe3de', 'smooth'), TILE = paint('#8a5242', 'tile'), COPPER = paint('#6d9c8b', 'copper'), LION = paint('#c9c4b8', 0), FRAME = paint('#3b2b26', 0), IRON = paint('#24262a', 0);
const OAK = paint('#3f2b1f', 'wood'), OAK_BAR = paint('#5a4030', 'wood'), OAK_PALE = paint('#a8793f', 'wood'), LAMP = paint('#d3be8e', 'paneLit'), SHINGLE = paint('#8f4f3b', 'tile');
const CLOTH = paint('#e2e0d8', 0), INK = paint('#2f5670', 0), PAPERS = ['#c9d6d8', '#d8c7a6', '#b9c4b4', '#cfb0a0', '#d9d6cc', '#a9b9c6'].map((c) => paint(c, 0));

const M = 0.8, Z = 0.8, LIONS = [-6.7, 6.7]; // the door's axis, the front wall, the lions beside it
export default [
  { name: 'Röhsska museet', at: [395, 811], origin: [391, 805], heading: -142.2, door: [0.8, 3], solids: LIONS.map((x) => rect(x + M - 0.6, x + M + 0.6, 0.8, 3.1)), build: designMuseum },
];

const EAVE = 14.4, BREAK = 19, RIDGE = 23.7;
const MAIN = [[27.85, 0.8], [27.9, -15.7], [19.8, -15.7], [19.7, -17.6], [4, -17.6], [4, -23.8], [-5.7, -23.8], [-5.7, -17.8], [-26.32, -17.8], [-26.3, 0.8]];
const LINK = [[-18.1, -17.8], [-18, -28.7], [-26.34, -28.7], [-26.32, -17.8]], WING = [[-10.75, -28.7], [-10.7, -37.5], [-26.35, -37.5], [-26.34, -28.7]];
const on = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];

/** A seated stone lion on a plinth, looking along +z. */
function lion(p, f, x, z, y, s) {
  const L = (a, b) => [x + a[0] * s, y + a[1], z + a[2]].concat(b ?? []);
  p.box(0.95, 0.9 + 1.2, 1.5, GRANITE, x, y + 0.9 - 1.05, z); p.box(1.08, 0.12, 1.62, GRANITE_PALE, x, y + 0.96, z);
  const Y = 1.02, q = (a, b, r0, r1) => p.limb(L([a[0], a[1] + Y, a[2]]), L([b[0], b[1] + Y, b[2]]), r0, r1, LION, 9);
  q([0, 0.3, -0.42], [0, 0.95, 0.12], 0.34, 0.27); // back
  for (const k of [-1, 1]) { q([k * 0.17, 0.85, 0.18], [k * 0.19, 0.04, 0.42], 0.12, 0.09); q([k * 0.19, 0.06, 0.38], [k * 0.19, 0.06, 0.6], 0.1, 0.09); q([k * 0.26, 0.24, -0.42], [k * 0.28, 0.09, 0.12], 0.23, 0.1); }
  p.ball(0.36, LION, ...L([0, Y + 1.12, 0.12])); p.ball(0.25, LION, ...L([0.03, Y + 1.2, 0.36])); q([0.03, 1.2, 0.44], [0.03, 1.18, 0.68], 0.17, 0.15); q([0.03, 1.02, 0.44], [0.03, 0.99, 0.63], 0.13, 0.1); // mane, head, upper and lower jaw
  p.box(0.2, 0.06, 0.2, IRON, ...L([0.03, Y + 1.07, 0.56])); p.ball(0.06, LION, ...L([0.03, Y + 1.31, 0.68])); for (const k of [-1, 1]) { p.ball(0.075, LION, ...L([0.03 + k * 0.13, Y + 1.38, 0.5])); p.ball(0.03, IRON, ...L([0.03 + k * 0.13, Y + 1.36, 0.57])); }
  for (let i = 0; i < 11; i++) { const a = -0.75 + (i / 10) * 4.64; p.ball(0.12, LION, ...L([0.02 + Math.cos(a) * 0.35, Y + 1.14 + Math.sin(a) * 0.35, 0.27])); if (i % 2) p.ball(0.13, LION, ...L([Math.cos(a) * 0.36, Y + 1.08 + Math.sin(a) * 0.34, 0.02])); } // curls
  p.ball(0.11, LION, ...L([0, Y + 0.72, 0.42])); // bell on the chest
  for (const k of [-1, 1]) p.ball(0.07, LION, ...L([k * 0.3, Y + 1.42, 0.36]));
  q([0, 0.12, -0.66], [0.1, 0.75, -0.72], 0.06, 0.1);
}

/** Voussoirs over an opening `w` wide: a flat curve of bricks on end, or a half circle (rise = w / 2). */
function arch(f, x, z, nx, nz, y, w, rise, t, hex, out = 0.03) {
  const n = 9, P = (i, k) => { const q = Math.PI * (i / n), u = -Math.cos(q) * (w / 2 + k), v = Math.sin(q) * (rise + k); return [x + nz * u + nx * out, y + v, z - nx * u + nz * out]; };
  for (let i = 0; i < n; i++) f.quad(hex, P(i, 0), P(i + 1, 0), P(i + 1, t), P(i, t), [nx, 0, nz]);
}

function designMuseum(p, f, drop) {
  const main = edges(MAIN), front = main[9];
  const w = { frame: FRAME, fw: 0.09, out: 0.02, bars: [3, 4], lit: 0.4, depth: 0.24, thick: 0.022 };
  f.band(MAIN, -drop, 1.2, 0.12, GRANITE); f.walls(MAIN, 1.2, EAVE, HAND);
  f.band(MAIN, EAVE - 0.75, EAVE - 0.35, 0.12, HAND_RED); f.band(MAIN, EAVE - 0.35, EAVE - 0.02, 0.3, HAND_RED);

  // The broken roof in three lengths: the ends are a little lower, and the one on Chalmersgatan is less deep.
  const parts = [[-26.3, -17, -8.4, 9.2, RIDGE - 0.7], [-17, 19.75, -8.4, 9.2, RIDGE], [19.75, 27.85, -7.45, 8.25, RIDGE - 0.8]];
  for (const [i, [x0, x1, c, half, top]] of parts.entries()) {
    const knee = half - 1.95, inner = (x, n) => { // the end of the taller middle, over its neighbour
      f.quad(HAND, [x, EAVE, c - half], [x, EAVE, c + half], [x, BREAK, c + knee], [x, BREAK, c - knee], [n, 0, 0]); f.tri(HAND, [x, BREAK, c - knee], [x, BREAK, c + knee], [x, top, c], [n, 0, 0]);
    };
    for (const s of [-1, 1]) {
      const eave = c + s * (half + 0.45), k = c + s * knee, face = [0, 0.5, s];
      f.quad(TILE, [x0, EAVE - 0.05, eave], [x1, EAVE - 0.05, eave], [x1, BREAK, k], [x0, BREAK, k], face);
      f.quad(TILE, [x0, BREAK + 0.12, k + s * 0.12], [x1, BREAK + 0.12, k + s * 0.12], [x1, top, c], [x0, top, c], [0, 1, 0]);
      f.quad(HAND_RED, [x0, EAVE - 0.05, c + s * half], [x1, EAVE - 0.05, c + s * half], [x1, EAVE - 0.05, eave], [x0, EAVE - 0.05, eave], [0, -1, 0]);
      f.block((x0 + x1) / 2, k, 0, s, x1 - x0, BREAK - 0.24, BREAK + 0.13, 0.2, COPPER);
      const gap = i === 1 && s > 0 ? [[x0, M - 1.75], [M + 1.75, x1]] : [[x0, x1]]; // the gutter stops at the small gable over the door
      for (const [a, b] of gap) f.block((a + b) / 2, eave - s * 0.12, 0, s, b - a, EAVE - 0.2, EAVE + 0.1, 0.22, COPPER);
    }
    p.box(x1 - x0, 0.2, 0.36, TILE, (x0 + x1) / 2, top + 0.02, c);
    for (const x of [[-21.5], [-13.2, -8.4, 11.5], [23.6]][i]) { // the white lights over the halls, on the slope to the yard
      const y = (z) => top - ((top - BREAK - 0.12) * (c - z)) / knee, Q = (hex, w, z0, z1, o) => f.quad(hex, [x - w, y(z0) + o, z0], [x + w, y(z0) + o, z0], [x + w, y(z1) + o, z1], [x - w, y(z1) + o, z1], [0, 1, -0.5]), z0 = c - 5.4, z1 = c - 2.4;
      Q(COPPER, 1.9, z0 - 0.15, z1 + 0.15, 0.2); Q(MILK, 1.75, z0, z1, 0.23); for (const [w, n] of [[-1.9, -1], [1.9, 1]]) f.quad(COPPER, [x + w, y(z0 - 0.15), z0 - 0.15], [x + w, y(z1 + 0.15), z1 + 0.15], [x + w, y(z1 + 0.15) + 0.2, z1 + 0.15], [x + w, y(z0 - 0.15) + 0.2, z0 - 0.15], [n, 0, 0]);
      f.quad(COPPER, [x - 1.9, y(z0 - 0.15), z0 - 0.15], [x + 1.9, y(z0 - 0.15), z0 - 0.15], [x + 1.9, y(z0 - 0.15) + 0.2, z0 - 0.15], [x - 1.9, y(z0 - 0.15) + 0.2, z0 - 0.15], [0, 0, -1]);
    }
    if (i === 1) { inner(x0, -1); inner(x1, 1); }
  }
  // Gables: brick with a coping of cut stone, a carved block at every turn, three rows of windows and one at the top.
  for (const [x, n, c, half, top] of [[27.86, 1, -7.45, 8.25, RIDGE - 0.8], [-26.31, -1, -8.4, 9.2, RIDGE - 0.7]]) {
    const knee = half - 1.95, N = [n, 0, 0], line = [[c + half, EAVE - 0.4], [c + knee, BREAK], [c, top], [c - knee, BREAK], [c - half, EAVE - 0.4]];
    f.quad(HAND, [x, EAVE - 0.02, c - half], [x, EAVE - 0.02, c + half], [x, BREAK, c + knee], [x, BREAK, c - knee], N); f.tri(HAND, [x, BREAK, c - knee], [x, BREAK, c + knee], [x, top, c], N);
    for (let i = 0; i < 4; i++) {
      const [[az, ay], [bz, by]] = [line[i], line[i + 1]], l = Math.hypot(bz - az, by - ay), [oz, oy] = [((by - ay) / l) * (i < 2 ? 1 : -1), Math.abs((bz - az) / l)];
      const P = (z, y, d, h) => [x + n * d, y + oy * h, z + (i < 2 ? Math.abs(oz) : -Math.abs(oz)) * h];
      f.quad(LEDGE, P(az, ay, 0.16, -0.2), P(bz, by, 0.16, -0.2), P(bz, by, 0.16, 0.3), P(az, ay, 0.16, 0.3), N);
      f.quad(LEDGE, P(az, ay, 0.16, 0.3), P(bz, by, 0.16, 0.3), P(bz, by, -0.4, 0.3), P(az, ay, -0.4, 0.3), [0, 1, 0]);
      f.quad(LEDGE, P(az, ay, -0.4, 0.3), P(bz, by, -0.4, 0.3), P(bz, by, -0.4, -0.2), P(az, ay, -0.4, -0.2), [-n, 0, 0]);
    }
    for (const [z, y] of line) p.box(0.72, 0.75, 0.6, LEDGE, x - n * 0.08, y + 0.1, z);
    const m = x > 0 ? -7.45 : -8.4;
    for (const u of [-5.7, -1.9, 1.9, 5.7]) { f.window(x, m + u, n, 0, 3, 1.45, 2.1, w); arch(f, x, m + u, n, 0, 5.25, 1.5, 0.12, 0.34, HAND_RED); }
    for (const u of [-5.2, -2.6, 0, 2.6, 5.2]) {
      f.window(x, m + u, n, 0, 6.9, 1.4, 2.3, w); f.block(x, m + u, n, 0, 1.75, 6.68, 6.8, 0.14, LEDGE);
      f.window(x, m + u, n, 0, 11.2, 1.35, 2.2, { ...w, arch: 0.35 }); arch(f, x, m + u, n, 0, 13.1, 1.45, 0.4, 0.3, HAND_RED);
      if (u < 5) f.block(x, m + u + 1.3, n, 0, 0.06, 12.9, 13.7, 0.05, IRON);
    }
    for (let i = 0; i < 4; i++) f.block(x, m - 3.9 + i * 2.6, n, 0, 0.5, 6.7, 13.2, 0.1, HAND); // flat strips between the bays
    f.window(x, c, n, 0, 16.7, 1.15, 1.9, { ...w, arch: true, bars: [2, 3] }); arch(f, x, c, n, 0, 18, 1.3, 0.65, 0.3, HAND_RED); f.block(x, c, n, 0, 1.5, 16.5, 16.62, 0.12, LEDGE);
  }

  // Street front. Ground floor: five windows on each side of the door; above, thirteen on a ledge of dark stone, each in a blind arch.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = M + s * (4.6 + i * 3.04); f.window(x, Z, 0, 1, 3.1, 1.42, 2.1, w); arch(f, x, Z, 0, 1, 5.32, 1.6, 0.16, 0.36, HAND_RED); }
  f.block(M, Z, 0, 1, 36, 7.6, 7.86, 0.16, LEDGE);
  for (let i = -6; i <= 6; i++) {
    const x = M + i * 2.79; f.window(x, Z, 0, 1, 7.98, 1.3, 1.9, w);
    f.block(x, Z, 0, 1, 1.4, 9.97, 10.05, 0.05, FRAME); arch(f, x, Z, 0, 1, 10.02, 1.42, 0.52, 0.32, HAND_RED);
    const u = x + 1.395; if (i > 5) continue;
    if (i < -2 || i > 1) { f.block(u, Z, 0, 1, 0.06, 10.45, 11.1, 0.06, IRON); f.block(u, Z, 0, 1, 0.34, 10.82, 10.88, 0.06, IRON); } // wall anchors,
    else digit(p, '1913'[i + 2], u, 10.78, Z + 0.05); // four of them the year
  }
  for (let i = 0; i < 6; i++) f.window(M - 14 + i * 5.6, Z, 0, 1, 12, 0.3, 0.42, { ...w, bars: [0, 0], lit: 0, fw: 0.05 });
  for (const [x, y, a, h] of [[-23.4, 7.3, 1.05, 1.8], [24.6, 7, 1.05, 1.75], [-21.2, 11.2, 0.5, 0.6], [23, 11, 0.5, 0.6]]) { f.window(x, Z, 0, 1, y, a, h, { ...w, bars: a > 1 ? [2, 3] : [0, 0] }); if (a > 1) arch(f, x, Z, 0, 1, y + h + 0.12, a, 0.14, 0.32, HAND_RED); }
  for (const u of [-4.6, -7.64, -10.68, -13.72, -16.76, -24.2, 4.6, 7.64, 10.68, 13.72, 16.76]) if (p.ground(M + u, 1.6) < 0.15) f.window(M + u, Z + 0.12, 0, 1, 0.3, 0.95, 0.75, { ...w, arch: 0.3, bars: [3, 1], lit: 0.1 });
  for (let x = -25; x < 27.5; x += 2.62) if (Math.abs(x - M) > 2) f.block(x, Z, 0, 1, 0.3, EAVE - 0.8, EAVE - 0.4, 0.34, LEDGE); // stone brackets under the eaves
  for (const x of [-18.6, 20.2]) f.drain(front, front.a[0] < 0 ? x + 26.3 : 27.85 - x, -drop, EAVE - 0.4, { out: 0.14 });

  // The small gable over the door breaks through the eaves; in it a tall block of granite that was never carved.
  { const y0 = EAVE - 1.1, y1 = 17, y2 = 18.9, h = 1.7, F = Z + 0.16, P = (u, y, z) => [M + u, y, z];
    f.quad(HAND, P(-h, y0, F), P(h, y0, F), P(h, y1, F), P(-h, y1, F), [0, 0, 1]); f.tri(HAND, P(-h, y1, F), P(h, y1, F), P(0, y2, F), [0, 0, 1]);
    for (const s of [-1, 1]) {
      f.quad(HAND, P(s * h, y0, F), P(s * h, y1, F), P(s * h, y1, Z - 2.2), P(s * h, y0, Z - 2.2), [s, 0, 0]);
      f.quad(TILE, P(s * (h + 0.12), y1 - 0.1, F), P(0, y2 + 0.04, F), P(0, y2 + 0.04, -2.6), P(s * (h + 0.12), y1 - 0.1, -2.6), [0, 1, 0]);
      const v = [[s * (h + 0.3), y1 - 0.45], [0, y2 - 0.1], [0, y2 + 0.35], [s * (h + 0.3), y1]];
      f.quad(LEDGE, ...v.map(([u, y]) => P(u, y, F + 0.14)), [0, 0, 1]); f.quad(LEDGE, P(...v[3], F + 0.14), P(...v[2], F + 0.14), P(...v[2], F - 0.3), P(...v[3], F - 0.3), [0, 1, 0]); f.quad(LEDGE, P(...v[0], F + 0.14), P(...v[1], F + 0.14), P(...v[1], F), P(...v[0], F), [0, -1, 0]);
      f.block(M + s * (h + 0.12), Z, 0, 1, 0.5, y1 - 0.75, y1 - 0.3, 0.42, LEDGE);
    }
    p.box(0.5, 0.5, 0.4, LEDGE, M, y2 + 0.3, F); arch(f, M, F, 0, 1, 16.4, 1.1, 0.75, 0.28, HAND_RED);
    f.window(M, F, 0, 1, 14.2, 0.92, 2.75, { glass: ROUGH, frame: ROUGH, fw: 0.05, out: 0.12, bars: [0, 0], arch: 0.7, depth: 0.01, door: false }); f.block(M, F, 0, 1, 0.6, 13.75, 14.1, 0.3, ROUGH);
  }

  // Portal: an arched field of rough granite in the brick, a barred window over the oak doors, lanterns of green copper.
  f.window(M, Z, 0, 1, 1.05, 2.5, 4.75, { glass: GRANITE, frame: ROUGH, fw: 0.12, out: 0.05, bars: [0, 0], arch: true, depth: 0.12, door: false });
  arch(f, M, Z, 0, 1, 4.55, 2.76, 1.38, 0.34, HAND_RED, 0.05); arch(f, M, Z, 0, 1, 4.55, 3.5, 1.75, 0.14, HAND_DARK, 0.04);
  p.box(1.86, 0.2, 0.12, ROUGH, M, 3.74, Z - 0.03); for (const s of [-1, 1]) p.box(0.2, 2.6, 0.12, ROUGH, M + s * 0.86, 2.35, Z - 0.03);
  p.box(1.52, 2.6, 0.04, OAK, M, 2.35, Z - 0.05); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.box(0.54, 0.46, 0.05, OAK_BAR, M + s * 0.37, 1.42 + i * 0.61, Z - 0.03); p.box(0.03, 2.6, 0.06, IRON, M, 2.35, Z - 0.03);
  p.window(M, Z - 0.1, 0, 1, 4.1, 0.78, 1.15, true, IRON); for (const u of [-0.2, 0, 0.2]) p.box(0.025, 0.95, 0.03, ROUGH, M + u, 4.6, Z - 0.02); for (const y of [4.35, 4.65, 4.95]) p.box(0.7, 0.025, 0.03, ROUGH, M, y, Z - 0.02);
  for (const s of [-1, 1]) {
    const x = M + s * 1.95, z = Z + 0.34; p.limb([x, 5, Z], [x, 5.02, z], 0.03, 0.03, COPPER, 5); p.cyl(0.17, 0.12, 0.62, 6, LAMP, x, 4.55, z); p.cyl(0.05, 0.24, 0.2, 6, COPPER, x, 4.95, z); p.cyl(0.13, 0.08, 0.1, 6, COPPER, x, 4.2, z);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; p.limb([x + Math.cos(a) * 0.12, 4.24, z + Math.sin(a) * 0.12], [x + Math.cos(a) * 0.175, 4.87, z + Math.sin(a) * 0.175], 0.014, 0.014, COPPER, 4); }
    const b = M + s * 3.05; p.box(1.05, 3.6, 0.03, CLOTH, b, 5.05, Z + 0.3); p.box(1.05, 1.1, 0.034, INK, b, 5.9, Z + 0.3); p.box(1.05, 0.16, 0.034, INK, b, 3.5, Z + 0.3); for (const y of [6.88, 3.22]) p.limb([b - 0.6, y, Z + 0.3], [b + 0.6, y, Z + 0.3], 0.025, 0.025, IRON, 5); p.limb([b, 6.88, Z], [b, 6.88, Z + 0.3], 0.02, 0.02, IRON, 4); // plain banners
    for (let i = 0; i < 3; i++) { const u = M + s * (2.55 + i * 0.98), y = 2.12 + (i ? 0 : 0.22); p.box(0.86, 1.18, 0.07, FRAME, u, y, Z + 0.05); p.box(0.72, 1.04, 0.02, PAPERS[i + (s > 0 ? 3 : 0)], u, y, Z + 0.09); p.box(0.5, 0.3, 0.02, i % 2 ? INK : HAND_RED, u, y - 0.16, Z + 0.096); } // show cases
    p.block(M + s * 6.7 - 0.28, M + s * 6.7 + 0.28, -drop, 0.85, Z, 1.8, GRANITE_PALE); // low walls with a seat, from the front to the lions
  }
  p.steps(M, Z, 0, 1, 8.6, 1.05, 0.7);
  for (const [i, x] of LIONS.entries()) lion(p, f, M + x, 2.3, 0.25, i ? 1 : -1);

  // Left end: a bay window of brick on a corbelled foot, under a tiled hood edged with copper.
  { const X = -20, ring = (k, d = 1) => [[1.4 * k, 0], [1.4 * k, 0.45 * d], [0.75 * k, 1.15 * d], [-0.75 * k, 1.15 * d], [-1.4 * k, 0.45 * d], [-1.4 * k, 0]].map(([u, v]) => [X + u, Z - 0.05 + v]), R = ring(1).reverse();
    const E = edges(R); f.walls(R, 2.75, 5.55, HAND); p.walls(ring(0.35, 0.3), 1.6, 2.35, LEDGE, ring(0.92, 0.9)); f.band(R, 2.35, 2.75, 0.1, LEDGE);
    for (const e of E) if (e.len < 1.7 && e.len > 0.8) f.window(...on(e, e.len / 2), ...e.n, 3.3, e.len > 1.2 ? 1.05 : 0.6, 1.75, { ...w, bars: [e.len > 1.2 ? 2 : 1, 3], lit: 1 });
    f.band(R, 5.45, 5.68, 0.22, COPPER); p.walls(ring(1.18, 1.22), 5.68, 7.2, TILE, ring(0.12, 0.1)); p.cyl(0.05, 0.2, 0.4, 6, COPPER, X, 7.3, Z + 0.05);
  }
  // Right end: the cellar's own gateway, a gabled porch with an arched door of oak.
  { const X = 22.4, g = p.ground(X, 2.2), h = 2, D = 0.95, F = Z + D, y1 = g + 3, y2 = g + 4.75, P = (u, y, z) => [X + u, y, z], N = [0, 0, 1];
    f.quad(HAND, P(-h, g - 0.6, F), P(h, g - 0.6, F), P(h, y1, F), P(-h, y1, F), N); f.tri(HAND, P(-h, y1, F), P(h, y1, F), P(0, y2, F), N);
    for (const s of [-1, 1]) {
      f.quad(HAND, P(s * h, g - 0.6, F), P(s * h, y1, F), P(s * h, y1, Z), P(s * h, g - 0.6, Z), [s, 0, 0]); f.block(X + s * 1.5, F, 0, 1, 0.95, g - 0.5, g + 1, 0.06, GRANITE);
      f.quad(TILE, P(s * (h + 0.2), y1 - 0.15, F + 0.1), P(0, y2 + 0.1, F + 0.1), P(0, y2 + 0.1, Z), P(s * (h + 0.2), y1 - 0.15, Z), [0, 1, 0]);
      f.quad(LEDGE, P(s * (h + 0.22), y1 - 0.45, F + 0.12), P(0, y2 - 0.2, F + 0.12), P(0, y2 + 0.16, F + 0.12), P(s * (h + 0.22), y1 - 0.1, F + 0.12), N);
    }
    f.window(X, F, 0, 1, g + 0.05, 1.7, 2.75, { arch: true, glass: OAK, frame: LEDGE, fw: 0.14, out: 0.05, bars: [1, 1], bar: OAK_BAR, depth: 0.3 }); arch(f, X, F, 0, 1, g + 1.95, 2.0, 1, 0.3, HAND_RED, 0.04);
  }

  // Yard side of the main house: the stair tower with its own gable, windows on three floors.
  { const T = [[4, -17.6], [4, -23.8], [-5.7, -23.8], [-5.7, -17.8]], t = edges(T); f.walls(T, EAVE - 0.05, 18.6, HAND); f.hip(-5.7, 4, -23.8, -10, 18.6, 22.4, TILE, { over: 0.35, end: 0, wall: HAND });
    f.row(t[1], 2, 14.4, 1.3, 2.3, { ...w, arch: true, margin: 1.6 }); f.row(t[1], 2, 8.3, 1.4, 2.6, { ...w, arch: true, margin: 1.6 }); f.row(t[1], 2, 3, 1.3, 2, { ...w, margin: 1.6 }); f.window(-0.85, -23.8, 0, -1, 18.9, 0.8, 1.4, { ...w, arch: true, bars: [1, 2] }); }
  for (const i of [1, 3, 7]) { const e = main[i], n = Math.max(2, Math.round(e.len / 3.1)); f.row(e, n, 3, 1.35, 2, w); f.row(e, n, 7.2, 1.4, 2.4, w); f.row(e, n, 11.4, 1.4, 1.9, w); }
  for (const x of [-17.2, 19.9]) f.chimney(x, -8.4, 20, 25.6, 1.1, 2.3, HAND);

  // The lower wing on Teatergatan: a link with a row of small windows in its roof, and a gabled house at the end.
  const link = edges(LINK), wing = edges(WING), g = p.ground(-27.5, -30);
  f.band(LINK, -drop, Math.max(0.5, g + 0.5), 0.1, GRANITE); f.walls(LINK, 0.4, 7.9, HAND); f.band(WING, -drop, Math.max(0.5, g + 0.5), 0.1, GRANITE); f.walls(WING, 0.4, 9.2, HAND);
  { const z0 = -28.7, z1 = -17.8, S = (hex, x0, y0, x1, y1, n) => f.quad(hex, [x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], n);
    S(TILE, -26.8, 7.8, -25.5, 8.6, [-0.3, 1, 0]); S(SHINGLE, -25.5, 8.5, -25.5, 9.8, [-1, 0, 0]); S(TILE, -25.9, 9.7, -22.2, 12.7, [-0.3, 1, 0]); S(TILE, -17.6, 7.8, -22.2, 12.7, [0.3, 1, 0]);
    S(HAND_RED, -26.34, 7.8, -26.8, 7.8, [0, -1, 0]); S(HAND_RED, -18, 7.8, -17.6, 7.8, [0, -1, 0]); S(HAND_RED, -25.5, 9.7, -25.9, 9.7, [0, -1, 0]); f.block(-26.75, -23.25, -1, 0, 10.9, 7.68, 7.82, 0.12, COPPER);
    for (const u of [-27, -24.4, -23.1, -20.2]) f.window(-25.5, u, -1, 0, 8.75, 0.85, 0.85, { ...w, frame: LEDGE, bars: [1, 1] }); }
  f.hip(-26.35, -10.7, -37.5, -28.7, 9.2, 13.9, TILE, { over: 0.35, end: 0, wall: HAND }); f.chimney(-14, -31, 11, 15.2, 1.3, 1, HAND); f.chimney(-22, -27.5, 11, 14.2, 1.2, 0.9, HAND);
  const low = Math.max(1.3, g + 1.2);
  for (const z of [-35.6, -31.2]) { f.window(-26.35, z, -1, 0, low, 0.95, 1.2, { ...w, bars: [1, 2] }); f.window(-26.35, z, -1, 0, 4.9, 1.6, 2.1, w); arch(f, -26.35, z, -1, 0, 7.1, 1.7, 0.14, 0.32, HAND_RED); }
  f.window(-26.35, -33.1, -1, 0, 9.3, 1.55, 2.1, { ...w, arch: true }); arch(f, -26.35, -33.1, -1, 0, 10.62, 1.75, 0.88, 0.3, HAND_RED);
  for (const z of [-27.3, -24.7, -22.1, -19.7]) { f.window(-26.34, z, -1, 0, 5, 1.3, 1.65, w); if (z > -27) f.window(-26.34, z, -1, 0, low, 1.15, 1.5, { ...w, bars: [2, 2] }); }
  f.window(-26.34, -27.3, -1, 0, g + 0.15, 1.3, 2.3, { glass: OAK_PALE, frame: HAND_RED, fw: 0.1, bars: [1, 2], bar: OAK, depth: 0.25 });
  for (const e of [link[0], wing[0], wing[1]]) { const n = Math.max(2, Math.round(e.len / 3.2)); f.row(e, n, 2, 1.2, 1.6, w); f.row(e, n, 5, 1.3, 1.7, w); }
  f.window(-10.72, -33.1, 1, 0, 9.4, 1.3, 1.9, { ...w, arch: true });
}

/** One of the iron numerals that hold the wall, 0.7 m tall. */
function digit(p, c, x, y, z) {
  const S = { 1: [[-0.1, 0.22, 0.04, 0.36], [0.04, 0.36, 0.04, -0.34]], 9: [[0.16, 0.18, 0, 0.34], [0, 0.34, -0.16, 0.18], [-0.16, 0.18, 0, 0.04], [0, 0.04, 0.16, 0.18], [0.16, 0.18, 0.12, -0.12], [0.12, -0.12, -0.08, -0.34]], 3: [[-0.14, 0.34, 0.14, 0.34], [0.14, 0.34, -0.02, 0.08], [-0.02, 0.08, 0.16, -0.1], [0.16, -0.1, 0.02, -0.34], [0.02, -0.34, -0.14, -0.26]] };
  for (const [a, b, c1, d] of S[c]) p.limb([x + a, y + b, z], [x + c1, y + d, z], 0.03, 0.03, IRON, 5);
}
