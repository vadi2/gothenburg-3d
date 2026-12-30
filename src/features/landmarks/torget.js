// Tomtehuset in Vasastan, the brick house with painted gnomes. Its outline comes from the map data. Storeys, colours, ornaments
// and the scenes on the frieze are interpretations, not a survey.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const TIN = metal('#54595b');
const GNOME = brick('#8c6250'), GNOME_DARK = brick('#6d493d'), LIME = stone('#cabfa8'), SHEET = paint('#7f423d', 'copper'), FRESCO = plaster('#e9dfc4');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), PIPE = paint('#4b4f50', 0), IRON = paint('#25282b', 0), LANTERN = paint('#c8b083', 'paneLit');
const CAP = paint('#a8382c', 0), SKIN = paint('#d9a988', 0), BEARD = paint('#ece8dc', 0), TOOL = paint('#6a4b30', 0), STEEL = paint('#7d8487', 0), COATS = ['#5d6f7d', '#6d7350', '#7c5f49', '#59616b'].map((h) => paint(h, 0));

export default [
  { name: 'Tomtehuset', at: [-83.8, 1056.8], origin: [-83.8, 1056.8], heading: -163.6, door: [0, 9.2], build: gnomes },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const pipe = (p, e, t, y0, y1, out = 0.24) => { const [x, z] = at(e, t); p.cyl(0.065, 0.065, y1 - y0, 6, PIPE, x + e.n[0] * out, (y0 + y1) / 2, z + e.n[1] * out); };

/** One painted gnome, flat on the wall: `u` along the wall, feet at `y`. `act` picks the tool; `s` = the way they face. */
function gnome(f, e, u, y, k, act, s) {
  const N = [e.n[0], 0, e.n[1]], [ox, oz] = at(e, u), dx = (e.b[0] - e.a[0]) / e.len, dz = (e.b[1] - e.a[1]) / e.len;
  const P = ([a, b], d) => [ox + dx * a * k * s + e.n[0] * d, y + b * k, oz + dz * a * k * s + e.n[1] * d];
  const shape = (hex, d, ...c) => { for (let i = 1; i + 1 < c.length; i++) f.tri(hex, P(c[0], d), P(c[i], d), P(c[i + 1], d), N); };
  const line = (hex, d, [a, b], [c, g], r) => { const l = Math.hypot(c - a, g - b), q = (-(g - b) / l) * r, v = ((c - a) / l) * r; shape(hex, d, [a + q, b + v], [c + q, g + v], [c - q, g - v], [a - q, b - v]); };
  const coat = COATS[(act * 3 + Math.round(u)) % COATS.length], D = 0.06;
  line(IRON, D, [-0.09, 0], [-0.07, 0.3], 0.06); line(IRON, D, [0.12, 0], [0.07, 0.3], 0.06); // legs
  shape(coat, D + 0.005, [-0.24, 0.24], [0.24, 0.24], [0.15, 0.74], [-0.15, 0.74]);
  shape(SKIN, D + 0.01, [-0.12, 0.72], [0.12, 0.72], [0.15, 0.84], [0.1, 0.94], [-0.1, 0.94], [-0.12, 0.84]);
  shape(BEARD, D + 0.015, [-0.1, 0.78], [0.14, 0.78], [0.07, 0.46]);
  shape(CAP, D + 0.02, [-0.15, 0.9], [0.15, 0.9], [-0.14, 1.36]);
  const arm = (a, b) => line(coat, D + 0.02, a, b, 0.05);
  if (act === 0) { arm([0.08, 0.64], [0.36, 0.78]); line(TOOL, D + 0.01, [0.36, 0.62], [0.42, 1.14], 0.022); shape(STEEL, D + 0.015, [0.28, 1.08], [0.56, 1.12], [0.55, 1.24], [0.27, 1.2]); shape(STEEL, D, [0.5, 0], [0.96, 0], [0.86, 0.34], [1.0, 0.44], [0.44, 0.44], [0.6, 0.34]); } // smith at an anvil
  else if (act === 1) { arm([0.08, 0.62], [0.38, 0.46]); line(TOOL, D, [0.3, 0.42], [1.05, 0.3], 0.03); shape(TOOL, D + 0.01, [0.62, 0.34], [1.24, 0.28], [1.1, 0.12], [0.74, 0.12]); shape(LIME, D + 0.005, [0.66, 0.34], [1.18, 0.29], [0.94, 0.56]); shape(STEEL, D + 0.015, [0.84, 0], [1.0, 0], [1.0, 0.16], [0.84, 0.16]); } // barrow with stones
  else if (act === 2) { arm([0.08, 0.64], [0.4, 0.72]); for (const a of [0.36, 0.62]) line(TOOL, D, [a, 0], [a + 0.12, 1.3], 0.02); for (let i = 1; i < 6; i++) line(TOOL, D + 0.005, [0.36 + i * 0.02, i * 0.21], [0.62 + i * 0.02, i * 0.21], 0.016); } // with a ladder
  else { arm([0.08, 0.64], [0.34, 0.5]); shape(TOOL, D, [0.36, 0], [0.96, 0], [0.96, 0.36], [0.36, 0.36]); line(STEEL, D + 0.015, [0.3, 0.5], [0.9, 0.42], 0.035); line(LIME, D + 0.01, [0.24, 0.4], [1.12, 0.4], 0.04); } // sawing a plank
}

/** Tomtehuset, about 1890: red brick with stone bands, oriels, a steep roof of red sheet and a painted frieze of gnomes at work. */
function gnomes(p, f, drop) {
  const R = rect(-8.9, 8.9, -7.8, 7.8), EAVE = 17, F = 14.9, [back, right, front, left] = edges(R), w = { frame: LIME, fw: 0.17, bars: [1, 2], sill: 0.18, lit: 0.5 };
  f.band(R, -drop, 0.9, 0.18, C.granite); f.walls(R, 0.9, 4.3, GNOME); f.band(R, 4.3, 4.7, 0.2, LIME); f.walls(R, 4.7, F, GNOME); f.walls(R, F, EAVE, FRESCO);
  for (const y of [1.9, 2.8, 3.6]) f.band(R, y, y + 0.16, 0.03, LIME);
  for (const y of [8, 11.4]) f.band(R, y, y + 0.22, 0.07, GNOME_DARK);
  f.band(R, F - 0.28, F, 0.16, LIME); f.band(R, EAVE - 0.35, EAVE, 0.55, OAK_BAR);
  p.walls(p.grow(R, 0.5), EAVE, 21.4, SHEET, p.grow(R, -3.4)); f.hip(-5.5, 5.5, -4.4, 4.4, 21.4, 23, SHEET, { over: 0 });
  const shows = [[front, 5, 2], [left, 4, -1], [right, 4, -1]];
  for (const [e, n, gate] of shows) {
    f.row(e, n, 1.2, 1.7, 2.7, { ...w, arch: true, bars: [1, 2], sill: 0.14, lit: 0.8, skip: (i) => i === gate, margin: 0.5 });
    const oriel = e === front ? [1, 3] : [];
    for (const [y, h] of [[5.4, 2.2], [8.9, 2.1], [12.1, 1.9]]) f.row(e, n, y, 1.2, h, { ...w, arch: y > 12 ? 0.3 : false, hood: y < 6 ? 0.22 : 0, margin: 0.5, skip: (i) => oriel.includes(i) && y < 12 });
    // Oriels through two storeys, on corbels, each with a small copper hood.
    for (const i of oriel) {
      const [x, z] = at(e, 0.5 + ((e.len - 1) * (i + 0.5)) / n), O = [[x - 1.35, z - 0.1], [x - 0.85, z + 0.9], [x + 0.85, z + 0.9], [x + 1.35, z - 0.1]], o = edges(O);
      f.walls(O, 4.9, 11.5, GNOME); f.band(O, 4.7, 5.05, 0.08, LIME); f.band(O, 8.05, 8.3, 0.06, LIME); f.band(O, 11.25, 11.5, 0.14, LIME);
      for (let k = 0; k < 4; k++) f.block(x, z, 0, 1, 2.2 - k * 0.45, 4.7 - (k + 1) * 0.22, 4.7 - k * 0.22, 0.85 - k * 0.2, LIME);
      const g = p.grow(O, 0.16); for (let k = 0; k < 3; k++) f.tri(TIN, [g[k][0], 11.5, g[k][1]], [g[k + 1][0], 11.5, g[k + 1][1]], [x, 12, z], [0, 1, 0]);
      for (const y of [5.55, 8.85]) { f.window(x, z + 0.9, 0, 1, y, 1.15, 2.05, { ...w, fw: 0.12, sill: 0 }); for (const k of [0, 2]) f.window((o[k].a[0] + o[k].b[0]) / 2, (o[k].a[1] + o[k].b[1]) / 2, ...o[k].n, y, 0.55, 2.05, { ...w, fw: 0.08, bars: [0, 2], sill: 0 }); }
    }
    // The frieze: gnomes at work between flat brick piers.
    const m = e === front ? 7 : 6, step = (e.len - 1) / m;
    for (let i = 0; i <= m; i++) f.block(...at(e, 0.5 + step * i), ...e.n, 0.26, F, EAVE - 0.35, 0.1, GNOME_DARK);
    for (let i = 0; i < m; i++) { const s = (i * 5 + n) % 2 ? 1 : -1; gnome(f, e, 0.5 + step * (i + 0.5) - s * 0.42, F + 0.1, 1.02, (i * 3 + n) % 4, s); }
    for (const t of [0.2, e.len - 0.2]) pipe(p, e, t, -drop, EAVE - 0.35, 0.27);
  }
  for (const [y, h] of [[1.6, 1.8], [5.4, 2.2], [8.9, 2.1], [12.1, 1.9]]) f.row(back, 4, y, 1.1, h, { ...w, margin: 0.8, lit: 0.3 });
  // Doorway in a stone frame.
  f.window(0, 7.8, 0, 1, 0.45, 1.7, 3.1, { proud: 0.05, arch: true, glass: OAK, frame: LIME, fw: 0.34, out: 0.22, bars: [1, 1], bar: OAK_BAR }); p.steps(0, 8, 0, 1, 2.8, 0.45, 0.6);
  // A stepped brick gable over the middle of the street front, dormers beside it and on the sides.
  { const z = 7.95, steps = [[2.6, 18.7], [1.9, 19.8], [1.2, 20.9], [0.55, 21.8]]; let y0 = EAVE;
    for (const [h, y] of steps) { f.block(0, z - 0.4, 0, 1, h * 2, y0, y, 0.4, GNOME); f.back(0, z - 0.4, 0, 1, h * 2, y0, y, GNOME); f.block(0, z - 0.45, 0, 1, h * 2 + 0.16, y, y + 0.14, 0.52, LIME); y0 = y + 0.14; }
    f.quad(SHEET, [-2.4, 18.6, z - 0.4], [0, 20.8, z - 0.4], [0, 20.8, 4.2], [-2.4, 18.6, 6], [0, 1, 0]); f.quad(SHEET, [2.4, 18.6, z - 0.4], [0, 20.8, z - 0.4], [0, 20.8, 4.2], [2.4, 18.6, 6], [0, 1, 0]);
    f.row({ a: [2.2, z], b: [-2.2, z], n: [0, 1], len: 4.4 }, 2, 17.3, 1, 1.35, { ...w, fw: 0.12, sill: 0 }); f.window(0, z, 0, 1, 19.95, 0.55, 0.85, { ...w, arch: true, bars: [0, 1], fw: 0.1, sill: 0 }); }
  for (const x of [-5.6, 5.6]) f.dormer(x, 7.4, 0, 1, EAVE + 0.4, 1.7, 1.9, 1.8, GNOME, SHEET, { frame: LIME, rise: 0.9, lit: 0.4 });
  for (const s of [-1, 1]) for (const z of [-3.6, 0, 3.6]) f.dormer(s * 8.5, z, s, 0, EAVE + 0.4, 1.5, 1.8, 1.8, GNOME, SHEET, { frame: LIME, rise: 0.8, lit: 0.4 });
  for (const [x, z] of [[-4.6, -2.5], [4.6, -2.5]]) f.chimney(x, z, 20, 24.4, 1.7, 1, GNOME_DARK);
}
