// Along the moat and in Vasaparken: Stora Teatern, Stora Saluhallen, Palmhuset and the university's main building.
// Plans follow the map outlines. Heights, colours, window counts and ornaments are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), plaster = (hex) => paint(hex, 'ochre'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const VERDIGRIS = metal('#86b3a0'), TIN = metal('#565b5e'), ZINC = metal('#8d9698'), DOOR = paint('#4a3324', 'wood'), STONE = stone('#c5baa3');
const BUFF = plaster('#e3d5b4'), BUFF_LOW = plaster('#d6c6a2'), YELLOW = brick('#b99f6c'), YELLOW_DARK = brick('#8f6f4c');
const BROWN = brick('#8d6b52'), BROWN_DARK = brick('#73543f');
const PANE = paint('#9db9b4', 'pane'), PANE_GREEN = paint('#5d7d61', 'pane'), PANE_LIT = paint('#8ea9a3', 'paneLit'), IRON = paint('#eef1ec', 0), GREEN_IRON = paint('#3f5c4e', 0);

export default [
  { name: 'Stora Teatern', at: [228.9, 519.1], origin: [228.9, 519.1], heading: 39.8, door: [31.5, 0], build: theatre },
  { name: 'Stora Saluhallen', at: [64.6, 408.5], origin: [64.6, 408.5], heading: 29.2, door: [0, 20.5], hall: true, build: marketHall },
  { name: 'Palmhuset', at: [533.8, 181.6], origin: [533.8, 181.6], heading: 35.5, door: [0, 17], hall: true, build: palmHouse },
  { name: 'Göteborgs universitet', at: [277, 968], origin: [277, 968], heading: 220, door: [2.9, 23], build: university },
];

/** Stora Teatern, 1859: pale plaster, arcaded foyer towards the park, the auditorium and stage house stepping up behind. */
function theatre(p, f, drop) {
  const main = rect(-23.8, 23.5, -15.6, 15.2), foyer = rect(23.5, 30, -10.2, 10.9), rear = rect(-27.9, -23.8, -10.5, 10.6), EAVE = 10.6;
  const coat = (r, eave) => {
    f.band(r, -drop, 0.8, 0.14, C.granite); f.walls(r, 0.8, eave, BUFF);
    for (let y = 1.4; y < 4.7; y += 0.66) f.band(r, y, y + 0.54, 0.05, BUFF_LOW);
    f.band(r, 5, 5.4, 0.28, C.trim); f.band(r, eave - 0.55, eave, 0.45, C.trim); f.band(r, eave, eave + 0.22, 0.7, C.trim);
  };
  coat(main, EAVE); coat(foyer, EAVE); coat(rear, 9);
  f.hip(...[-23.8, 23.5, -15.6, 15.2], EAVE + 0.2, 14.6, TIN, { over: 0.6 }); f.hip(-27.9, -20, -10.5, 10.6, 9.2, 11.6, TIN, { over: 0.5 });
  const low = { arch: true, fw: 0.2, proud: 0.06, bars: [1, 2] }, high = { fw: 0.22, sill: 0.25, hood: 0.3, bars: [1, 2], lit: 0.6 };
  const [north, , south] = edges(main);
  for (const e of [north, south]) {
    f.row(e, 13, 1.5, 1.5, 2.9, { ...low, at: (i) => (i === 6 ? { glass: DOOR, bars: [1, 0] } : {}) });
    f.row(e, 13, 6.2, 1.35, 2.9, { ...high, at: (i) => (i % 2 ? {} : { pediment: 0.45 }) });
    for (let i = 0; i <= 13; i++) f.pilaster(e, Math.min(Math.max((e.len * i) / 13, 0.45), e.len - 0.45), 5.4, EAVE - 0.5, 0.55, 0.13, C.trim);
    f.drains(e, (e.len * 2) / 13 + 0.46, -drop, EAVE - 0.55, { out: 0.29 });
  }
  for (const s of [-1, 1]) for (const y of [1.5, 6.2]) f.window(23.5, s * 12.9, 1, 0, y, 1.35, 2.9, y > 5 ? high : low);
  f.row(edges(rear)[3], 5, 1.6, 1.3, 2.5, low); f.row(edges(rear)[3], 5, 6, 1.2, 2, { ...high, hood: 0 });
  // The front: five arched doors under five arched foyer windows between half columns, and a gable over the middle.
  const front = edges(foyer)[1], mid = 0.35;
  f.row(front, 5, 0.9, 1.9, 3.6, { arch: true, fw: 0.22, glass: DOOR, panes: true, bars: [1, 1], proud: 0.06 });
  f.row(front, 5, 6, 2, 3.7, { arch: true, fw: 0.24, bars: [1, 2], lit: 1 });
  for (let i = 0; i <= 5; i++) { const z = Math.min(Math.max(-10.2 + 4.22 * i, -9.7), 10.4); p.cyl(0.3, 0.35, 4.2, 10, C.trim, 30.2, 7.75, z); p.box(0.9, 0.3, 0.9, C.trim, 30.2, 5.55, z); p.box(0.85, 0.3, 0.85, C.trim, 30.2, 9.9, z); }
  for (const e of [edges(foyer)[0], edges(foyer)[2]]) { f.row(e, 2, 1.4, 1.5, 3, low); f.row(e, 2, 6, 1.7, 3.5, { arch: true, fw: 0.22, bars: [1, 2], lit: 1 }); }
  f.hip(16, 30, -10.2, 10.9, EAVE + 0.2, 13.4, TIN, { over: 0.6 });
  f.block(30, mid, 1, 0, 14.2, EAVE + 0.2, EAVE + 1.5, 0.35, BUFF); f.back(29.9, mid, 1, 0, 14.2, EAVE, EAVE + 1.5, BUFF); f.pediment(30.1, mid, 1, 0, 14.2, EAVE + 1.7, 2.6, 8, BUFF, C.trim, TIN, 0.5);
  p.steps(30.15, mid, 1, 0, 19, 0.9, 1);
  // Stage house.
  const stage = rect(-21, -3, -9.4, 9.4);
  f.walls(stage, EAVE, 18, BUFF); f.band(stage, 17.4, 18, 0.35, C.trim); f.hip(-21, -3, -9.4, 9.4, 18, 21, TIN, { over: 0.5 });
  for (const e of edges(stage)) f.row(e, 5, 15, 1.1, 1.5, { arch: 0.3, fw: 0.16, bars: [1, 0], lit: 0.2 });
  for (const [x, z] of [[10, -9], [10, 9], [-23, 8]]) f.chimney(x, z, 11, 15.2, 1, 1.6, BUFF_LOW);
}

/** Stora Saluhallen, 1889: low yellow-brick walls with arched windows, and an iron and glass vault high over the middle aisle. */
function marketHall(p, f, drop) {
  const c = 4, X = 33, Z = 19.8, ring = [[-X + c, -Z], [X - c, -Z], [X, -Z + c], [X, Z - c], [X - c, Z], [-X + c, Z], [-X, Z - c], [-X, -Z + c]], EAVE = 6.4;
  f.band(ring, -drop, 0.8, 0.14, C.granite); f.walls(ring, 0.8, EAVE, YELLOW); f.band(ring, 1.7, 1.95, 0.07, YELLOW_DARK); f.band(ring, 4.95, 5.15, 0.07, YELLOW_DARK);
  f.band(ring, EAVE - 0.5, EAVE, 0.25, YELLOW_DARK); f.band(ring, EAVE, EAVE + 0.2, 0.5, C.trim);
  const e = edges(ring), win = { arch: 0.7, frame: YELLOW_DARK, fw: 0.24, bars: [2, 2], bar: C.trim, lit: 0.8 };
  const door = (x, z, nx, nz, w) => { // gabled entrance pavilion
    const half = w / 2 + 1.1, at = [x + nx * 0.7, z + nz * 0.7];
    f.block(x, z, nx, nz, half * 2, -drop, 8.6, 0.7, YELLOW); f.block(x - nx * 5, z - nz * 5, nx, nz, half * 2, EAVE - 0.4, 8.75, 5.1, YELLOW); f.back(x - nx * 5, z - nz * 5, nx, nz, half * 2, EAVE, 8.75, YELLOW);
    f.pediment(...at, nx, nz, half * 2, 8.8, 2.1, 5.7, YELLOW, C.trim, ZINC, 0.35);
    f.tri(YELLOW, [x - nx * 5 + nz * half, 8.75, z - nz * 5 - nx * half], [x - nx * 5 - nz * half, 8.75, z - nz * 5 + nx * half], [x - nx * 5, 11, z - nz * 5], [-nx, 0, -nz]); // back of the gable
    f.window(...at, nx, nz, 0.15, w, 5.8, { arch: true, frame: STONE, fw: 0.4, out: 0.14, bars: [3, 2], bar: GREEN_IRON, lit: 1 });
    f.window(...at, nx, nz, 0.12, w * 0.62, 2.6, { frame: GREEN_IRON, fw: 0.12, glass: DOOR, panes: true, bars: [1, 0], out: 0.16, proud: 0.05 });
  };
  for (const i of [0, 4]) f.row(e[i], 15, 2.2, 2.2, 2.6, { ...win, skip: (k) => k === 7 || k === 2 || k === 12 });
  for (const i of [2, 6]) f.row(e[i], 7, 2.2, 2.2, 2.6, { ...win, skip: (k) => k === 3 });
  for (const i of [1, 3, 5, 7]) f.row(e[i], 1, 1.1, 2, 3.7, { ...win, arch: true, glass: DOOR, bars: [1, 1] });
  for (const s of [-1, 1]) { door(0, s * Z, 0, s, 3.6); for (const x of [-19.3, 19.3]) door(x, s * Z, 0, s, 2.4); door(s * X, 0, s, 0, 3.6); }
  // Sheet-metal lean-to roofs over the side aisles, a band of upright glazing, then the vault with a ventilator along its crown.
  const inner = rect(-25, 25, -7.6, 7.6), g = p.grow(ring, 0.5), corner = [[-25, -7.6], [25, -7.6], [25, -7.6], [25, 7.6], [25, 7.6], [-25, 7.6], [-25, 7.6], [-25, -7.6]];
  g.forEach((a, i) => { const j = (i + 1) % 8; f.quad(ZINC, [a[0], EAVE + 0.2, a[1]], [g[j][0], EAVE + 0.2, g[j][1]], [corner[j][0], 9, corner[j][1]], [corner[i][0], 9, corner[i][1]], [0, 1, 0]); });
  f.walls(inner, 8.6, 10.8, PANE_LIT); for (const s of edges(inner)) f.grid(s, 9, 10.8, 1.5, 1, GREEN_IRON);
  f.barrel(-25, 25, -7.6, 7.6, 10.8, 6, PANE_LIT, 'x', { ribs: GREEN_IRON, pitch: 2.1, purlins: 5, end: PANE_LIT, n: 12 });
  for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) { const z = i * 1.9, y = 10.8 + 6 * Math.sqrt(1 - (z / 7.6) ** 2); f.block(s * 25, z, s, 0, 0.12, 10.8, y, 0.07, GREEN_IRON); }
  f.barrel(-21, 21, -1.4, 1.4, 17.2, 0.8, ZINC, 'x', { n: 6, over: 0.25 }); f.walls(rect(-21, 21, -1.2, 1.2), 16.4, 17.3, GREEN_IRON);
  for (const s of [-1, 1]) p.limb([s * 25, 16.8, 0], [s * 25, 20.6, 0], 0.09, 0.03, C.trim, 6);
}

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
