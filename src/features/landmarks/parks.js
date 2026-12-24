// By the moat and in Vasaparken: Palmhuset and the university's main building.
// Plans follow the map outlines. Heights, colours, window counts and ornaments are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), plaster = (hex) => paint(hex, 'ochre'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const VERDIGRIS = metal('#86b3a0'), DOOR = paint('#4a3324', 'wood'), STONE = stone('#c5baa3');
const BROWN = brick('#8d6b52'), BROWN_DARK = brick('#73543f');
const PANE = paint('#9db9b4', 'pane'), PANE_GREEN = paint('#5d7d61', 'pane'), IRON = paint('#eef1ec', 0);

export default [
  { name: 'Palmhuset', at: [533.8, 181.6], origin: [533.8, 181.6], heading: 35.5, door: [0, 17], hall: true, build: palmHouse },
  { name: 'Göteborgs universitet', at: [277, 968], origin: [277, 968], heading: 220, door: [2.9, 23], build: university },
];

/** Palmhuset, 1878: a white cast-iron glasshouse, tall centre, lower wings and end pavilions, all vaulted. */
function palmHouse(p, f, drop) {
  const house = (x0, x1, z0, z1, eave, rise, along, { purlins = 5, step = 1.05, rows = 3, end = PANE } = {}) => {
    const r = rect(x0, x1, z0, z1);
    f.band(r, -drop, 0.75, 0.12, C.granite); f.walls(r, 0.75, Math.min(2.9, eave), PANE_GREEN); if (eave > 2.9) f.walls(r, 2.9, eave, PANE);
    for (const e of edges(r)) f.grid(e, 0.75, eave, step, rows, IRON, 0.07);
    f.band(r, eave - 0.12, eave + 0.16, 0.14, IRON);
    f.barrel(x0, x1, z0, z1, eave + 0.1, rise, PANE, along, { ribs: IRON, pitch: step, purlins, end, n: 12 });
  };
  const fan = (x, z, nx, nz, r, y, rise) => { // sunburst bars in a gable
    const P = (u, v) => [x + nz * u + nx * 0.05, y + v, z - nx * u + nz * 0.05];
    for (let i = 1; i < 8; i++) { const a = (Math.PI * i) / 8, c = Math.cos(a), s = Math.sin(a), b = 0.045; f.quad(IRON, P(c * r * 0.3 - s * b, s * rise * 0.3 + c * b), P(c * r - s * b, s * rise + c * b), P(c * r + s * b, s * rise - c * b), P(c * r * 0.3 + s * b, s * rise * 0.3 - c * b), [nx, 0, nz]); }
    for (const k of [0.3, 0.68, 1]) for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 12, b = (Math.PI * (i + 1)) / 12, q = (t, o) => P(Math.cos(t) * r * (k + o), Math.sin(t) * rise * (k + o)); f.quad(IRON, q(a, -0.012), q(b, -0.012), q(b, 0.012), q(a, 0.012), [nx, 0, nz]); }
  };
  house(-6.3, 6.4, -16, 15.7, 7, 5.4, 'z', { purlins: 7, rows: 5 }); fan(0.05, 15.7, 0, 1, 6.35, 7.1, 5.4); fan(0.05, -16, 0, -1, 6.35, 7.1, 5.4);
  for (const s of [-1, 1]) {
    const o = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    house(...o(6.4, 21.7), -5.8, 5.8, 3.6, 3.4, 'x', { end: null }); house(...o(21.7, 29.8), -9.5, 9.3, 4.4, 3.6, 'z', { rows: 4 });
    fan(s * 25.75, 9.3, 0, 1, 4.05, 4.5, 3.6); fan(s * 25.75, -9.5, 0, -1, 4.05, 4.5, 3.6);
  }
  // Ventilator lantern with a crest along the top of the middle house, and the porch.
  f.walls(rect(-1.1, 1.2, -13, 12.7), 12.2, 13.2, PANE); for (const e of edges(rect(-1.1, 1.2, -13, 12.7))) f.grid(e, 12.3, 13.2, 1.05, 1, IRON, 0.07);
  f.barrel(-1.1, 1.2, -13, 12.7, 13.2, 0.7, IRON, 'z', { n: 6, over: 0.2 });
  for (let z = -12.8; z < 12.8; z += 0.8) f.pinnacle(0.05, z, 13.8, 14, 0.4, 0.07, IRON, IRON);
  for (const z of [-13.1, 12.8]) { p.limb([0.05, 13.8, z], [0.05, 16, z], 0.07, 0.03, IRON, 6); p.ball(0.16, C.gold, 0.05, 16.05, z); }
  f.block(0.05, 15.7, 0, 1, 4.2, -drop, 3.5, 2.2, PANE); f.barrel(-2.05, 2.15, 15.8, 17.9, 3.5, 1.4, PANE, 'z', { ribs: IRON, pitch: 1.05, purlins: 3, end: PANE, over: 0.05, n: 8 });
  for (const e of [{ a: [-2.05, 17.9], b: [2.15, 17.9], n: [0, 1], len: 4.2 }, { a: [2.15, 15.7], b: [2.15, 17.9], n: [1, 0], len: 2.2 }, { a: [-2.05, 15.7], b: [-2.05, 17.9], n: [-1, 0], len: 2.2 }]) f.grid(e, 0.1, 3.5, 1.05, 3, IRON, 0.09);
  f.window(0.05, 17.9, 0, 1, 0.1, 1.7, 2.6, { frame: IRON, fw: 0.14, glass: PANE_GREEN, bars: [1, 1], proud: 0.04 });
}

/** The university's main building, 1907: brick on a granite ground floor, stone trim, a five-bay centre and copper roofs. */
function university(p, f, drop) {
  const EAVE = 16.4, cx = 2.95, front = rect(-20.5, 26.5, 4, 20.6), L = rect(-31.4, -20.5, 2.8, 23.3), R = rect(26.5, 37, 5.2, 25.6), M = rect(cx - 9, cx + 9, 6, 21.9);
  const coat = (r, eave) => {
    f.band(r, -drop, 1.1, 0.25, C.granite); f.walls(r, 1.1, 5.4, C.granite); f.walls(r, 5.4, eave, BROWN); f.band(r, 5.4, 5.8, 0.25, STONE); f.band(r, 11, 11.25, 0.12, STONE); f.band(r, eave - 0.7, eave - 0.45, 0.2, BROWN_DARK); f.band(r, eave - 0.45, eave, 0.5, STONE);
  };
  const g = { arch: 0.5, fw: 0.2, frame: STONE, bars: [1, 2] }, a = { fw: 0.24, frame: STONE, bars: [1, 2], sill: 0.25, lit: 0.5 };
  const bays = (e, n, o = {}) => { f.row(e, n, 2, 1.6, 2.6, { ...g, ...o }); f.row(e, n, 6.7, 1.6, 3.2, { ...a, hood: 0.25, ...o }); f.row(e, n, 12, 1.5, 2.6, { ...a, arch: 0.4, ...o }); };
  coat(front, EAVE); f.hip(-24, 30, 4, 20.6, EAVE, 22.5, VERDIGRIS, { over: 0.6 });
  bays(edges(front)[2], 13, { skip: (i) => i > 3 && i < 9 }); f.drains(edges(front)[2], (47 / 13) * 2, -drop, EAVE - 0.7, { out: 0.26 }); bays(edges(front)[0], 13, { skip: (i) => i > 3 && i < 10 });
  for (const r of [L, R]) { // end pavilions with their own gables
    coat(r, EAVE); const [n, e, s, w] = edges(r), x = (r[0][0] + r[1][0]) / 2, z = r[2][1];
    f.hip(r[0][0], r[1][0], r[0][1], z, EAVE, 24, VERDIGRIS, { over: 0.6 }); bays(s, 3); bays(n, 3); bays(r === L ? w : e, 6);
    f.block(x, z, 0, 1, 6.4, EAVE, EAVE + 1.4, 0.2, BROWN); f.back(x, z - 0.1, 0, 1, 6.4, EAVE, EAVE + 1.4, BROWN); f.pediment(x, z + 0.15, 0, 1, 6.4, EAVE + 1.7, 2.6, 5, BROWN, STONE, VERDIGRIS, 0.35); f.window(x, z + 0.2, 0, 1, EAVE + 2.2, 1, 1, { arch: true, fw: 0.14, frame: STONE, bars: [1, 0], lit: 0 });
    for (const t of [0.5, s.len - 0.5]) f.pilaster(s, t, 5.8, EAVE - 0.7, 0.8, 0.2, STONE);
  }
  // Centre: three great doors, tall arched hall windows between columns, a stone gable.
  coat(M, 18.6); f.hip(cx - 9, cx + 9, 6, 21.9, 18.6, 25.5, VERDIGRIS, { over: 0.6 });
  const face = edges(M)[2];
  f.row(face, 5, 1.2, 2, 3.8, { arch: true, fw: 0.36, out: 0.2, frame: STONE, bars: [1, 1], at: (i) => (i > 0 && i < 4 ? { glass: DOOR } : {}) });
  f.row(face, 5, 6.6, 2.2, 6.6, { arch: true, fw: 0.3, frame: STONE, bars: [1, 4], lit: 1 }); f.row(face, 5, 14.6, 1.5, 1.8, { ...a, sill: 0, bars: [1, 1] });
  for (let i = 0; i <= 5; i++) { const x = cx - 9 + Math.min(Math.max(3.6 * i, 0.5), 17.5); p.cyl(0.36, 0.42, 7.2, 10, STONE, x, 10, 22.2); p.box(1.05, 0.5, 1.05, STONE, x, 6.15, 22.2); p.box(1.05, 0.5, 1.05, STONE, x, 13.8, 22.2); }
  f.block(cx, 21.9, 0, 1, 18.6, 14, 14.4, 0.75, STONE);
  f.block(cx, 21.9, 0, 1, 11.4, 18.6, 19.6, 0.3, STONE); f.back(cx, 21.8, 0, 1, 11.4, 18.6, 19.6, STONE); f.pediment(cx, 22.15, 0, 1, 11.4, 19.9, 3.4, 8, BROWN, STONE, VERDIGRIS, 0.5);
  f.clock(cx, 22.25, 0, 1, 21.2, 0.75);
  p.steps(cx, 22, 0, 1, 15, 1.15, 2.2);
  for (const s of [-1, 1]) p.block(cx + s * 8.4 - 0.7, cx + s * 8.4 + 0.7, -drop, 2.1, 22, 26, C.granite);
  // The aula behind, ending in a round apse.
  const hall = rect(-4.4, 13, -18, 6); coat(hall, 13.4); f.hip(-4.4, 13, -18, 8, 13.4, 19, VERDIGRIS, { over: 0.5 });
  const [, e, , w] = edges(hall); for (const s of [e, w]) f.row(s, 5, 6.8, 2, 5, { arch: true, fw: 0.28, frame: STONE, bars: [1, 3], lit: 0.8 });
  const ap = f.apse(4.4, -18, 0, -1, 6.6, -drop, 10.4, 13.2, BROWN, VERDIGRIS, 9); f.band(ap, -drop, 1.1, 0.25, C.granite); edges(ap).slice(0, 9).forEach((s, i) => i % 2 && f.row(s, 1, 5.6, 1.2, 3.2, { arch: true, fw: 0.2, frame: STONE, bars: [1, 2] }));
  p.cyl(1.3, 1.5, 2.4, 8, VERDIGRIS, cx, 26, 11.5); p.cyl(0.95, 0.95, 1.8, 8, C.dark, cx, 28, 11.5); // roof lantern
  for (let i = 0; i < 8; i++) { const t = ((i + 0.5) / 8) * Math.PI * 2; p.box(0.18, 1.8, 0.18, VERDIGRIS, cx + Math.cos(t) * 1.1, 28, 11.5 + Math.sin(t) * 1.1); }
  p.cyl(0.05, 1.5, 3, 8, VERDIGRIS, cx, 30.4, 11.5); p.ball(0.2, C.gold, cx, 32, 11.5);
  for (const [x, z] of [[-14, 12], [20, 12], [-26, 9], [31.8, 11]]) f.chimney(x, z, 19, 25, 1.1, 1.8, BROWN_DARK);
}
