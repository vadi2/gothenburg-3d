// Göteborgs Lagerhus, Johannebergskyrkan and Landala kapell.
// Plans follow the map outlines; the pale walls and the brown-red roof of the warehouse come from the map data.
// Everything else (heights, roofs, materials of the churches, windows, doors, ornament) is an interpretation.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), wood = (hex) => paint(hex, 'wood');
const STORE = plaster('#e2cfa6'), STORE_RIB = plaster('#ead9b6'), STORE_LOW = stone('#a99f8c'), STORE_ROOF = paint('#8c6a5c', 'tile'), HATCH = wood('#3f5a4a'), HATCH_BAR = wood('#567262');
const CLAY = brick('#9a7462'), CLAY_TRIM = stone('#d3c7b0'), PATINA = metal('#84a897');
const RUST = brick('#94644f'), RUST_DARK = brick('#744d3d'), RUST_TRIM = stone('#cfc0a4'), SLATE = paint('#474a50', 'slate');
const OAK = wood('#4a3424'), OAK_BAR = wood('#694a31'), LOUVRE = wood('#2c2a27'), TIN = metal('#4c5254'), IRON = '#26282a';

export default [
  { name: 'Göteborgs Lagerhus', at: [-783, 562.5], origin: [-783, 562.5], heading: 128.3, door: [0, -13], build: warehouse },
  { name: 'Johannebergskyrkan', at: [810, 1793], origin: [810, 1793], heading: 22.7, door: [29, -1], hall: true, build: johanneberg },
  { name: 'Landala kapell', at: [390.8, 1702.3], origin: [390.8, 1702.3], heading: -147, door: [15.5, 0], hall: true, build: landala },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });
const pipe = (p, e, t, y0, y1) => { const [x, z] = at(e, t); p.cyl(0.07, 0.07, y1 - y0, 6, TIN, x + e.n[0] * 0.24, (y0 + y1) / 2, z + e.n[1] * 0.24); };

/** Lagerhuset: a long harbour warehouse with ribs, small windows, and stacks of loading hatches under hoists in the roof. */
function warehouse(p, f, drop) {
  const R = rect(-34, 34, -10.6, 10.6), LOW = 4, H = 3, EAVE = 13.6, N = 17, HOIST = [2, 8, 14], hoist = (i) => HOIST.includes(i);
  const w = { frame: IRON, fw: 0.07, bars: [2, 2], sill: 0.14, lit: 0.4 }, hatch = { planks: true, glass: HATCH, bar: HATCH_BAR, frame: STORE_LOW, fw: 0.16, bars: [1, 2] };
  f.band(R, -drop, 0.5, 0.2, C.granite); f.walls(R, 0.5, LOW - 0.25, STORE_LOW); f.band(R, LOW - 0.25, LOW, 0.2, STORE_RIB); f.walls(R, LOW, EAVE, STORE); f.band(R, EAVE - 0.35, EAVE, 0.4, STORE_RIB);
  f.hip(-34, 34, -10.6, 10.6, EAVE, 20, STORE_ROOF, { over: 0.5, end: 0, wall: STORE });
  const [back, right, front, left] = edges(R);
  for (const e of [back, front]) {
    const step = e.len / N;
    f.row(e, N, 1.3, 1.9, 1.8, { ...w, bars: [3, 1], skip: (i) => hoist(i) || i === 5 || i === 11 });
    f.row(e, N, 0.15, 1.9, 2.9, { ...hatch, planks: false, frame: STORE_RIB, fw: 0.22, proud: 0.21, skip: (i) => i !== 5 && i !== 11, glass: OAK, bar: OAK_BAR, hood: 0.8 });
    f.row(e, N, 0.9, 2.3, 2.6, { ...hatch, bars: [3, 1], skip: (i) => !hoist(i) });
    for (let s = 0; s < 3; s++) { f.row(e, N, LOW + 0.85 + s * H, 1.7, 1.6, { ...w, skip: hoist }); f.row(e, N, LOW + 0.3 + s * H, 1.9, 2.3, { ...hatch, skip: (i) => !hoist(i) }); }
    for (let i = 0; i <= N; i++) { const t = Math.min(Math.max(i * step, 0.4), e.len - 0.4); f.block(...at(e, t), e.n[0], e.n[1], 0.75, 0.5, EAVE - 0.35, 0.22, STORE_RIB); }
    for (let s = 1; s < 3; s++) f.band(R, LOW + s * H - 0.08, LOW + s * H + 0.06, 0.06, STORE_RIB);
    for (const i of HOIST) { // gabled hoist house over each stack, a beam with hook, and a loading platform
      const [x, z] = at(e, (i + 0.5) * step), [nx, nz] = e.n;
      f.dormer(x, z, nx, nz, EAVE, 3.4, 2.5, 5.6, STORE, STORE_ROOF, { rise: 1.4, sill: 0.2, trim: 1.7, ...hatch });
      const d = (q) => [x + nx * q, z + nz * q]; p.box(Math.abs(nz) > 0.5 ? 0.2 : 1.6, 0.26, Math.abs(nz) > 0.5 ? 1.6 : 0.2, IRON, d(0.7)[0], EAVE + 3.05, d(0.7)[1]);
      p.cyl(0.025, 0.025, 1.1, 5, IRON, d(1.35)[0], EAVE + 2.4, d(1.35)[1]); p.box(0.22, 0.3, 0.22, IRON, d(1.35)[0], EAVE + 1.8, d(1.35)[1]);
      f.block(x, z, nx, nz, 3.4, -drop, 0.85, 0.55, C.granite); f.block(x, z, nx, nz, 3.4, 3.62, 3.76, 1.4, TIN);
    }
    for (const t of [0.95, e.len / 3, (e.len * 2) / 3, e.len - 0.95]) pipe(p, e, t, 0.2, EAVE - 0.35);
  }
  for (const e of [right, left]) {
    f.row(e, 5, 1.3, 1.9, 1.8, { ...w, bars: [3, 1], skip: (i) => i === 2 }); f.row(e, 5, 0.15, 2, 3, { ...hatch, planks: false, glass: OAK, bar: OAK_BAR, proud: 0.21, fw: 0.24, frame: STORE_RIB, skip: (i) => i !== 2 });
    for (let s = 0; s < 3; s++) f.row(e, 5, LOW + 0.85 + s * H, 1.7, 1.6, w);
    for (let i = 0; i <= 5; i++) f.block(...at(e, Math.min(Math.max((i * e.len) / 5, 0.4), e.len - 0.4)), e.n[0], e.n[1], 0.75, 0.5, EAVE - 0.35, 0.22, STORE_RIB);
    f.row(span(e, 5, e.len - 5), 3, EAVE + 0.7, 1.4, 1.5, w); f.row(span(e, 8.6, e.len - 8.6), 1, EAVE + 3.4, 1.3, 1.3, { ...w, arch: true, sill: 0 });
  }
}

/** Johannebergskyrkan: a tall plain brick hall on a slope, round apse to the west, a slim bell turret on the ridge. */
function johanneberg(p, f, drop) {
  const nave = rect(-24, 24, -8.3, 8.5), porch = rect(23.8, 27.1, -3.2, 1.4), wing = rect(-21.5, -15.2, 8.3, 10.5), wing2 = rect(-18.2, 22, -10.5, -8.2), E = 10.4;
  const w = { frame: CLAY_TRIM, fw: 0.14, bars: [2, 7], sill: 0.16, lit: 1, arch: true };
  const dress = (r, eave, low = -1.4) => { f.band(r, -drop, low, 0.16, C.granite); f.walls(r, low, eave, CLAY); f.band(r, eave - 0.35, eave, 0.3, CLAY_TRIM); };
  dress(nave, E); f.hip(-24, 24, -8.3, 8.5, E, 16.6, PATINA, { over: 0.5, end: 0, wall: CLAY });
  // South: eight tall windows between thin buttresses. North: a lower aisle with small windows under it.
  const [n, , s, west] = edges(nave), S = span(s, 0.8, 38.6);
  f.row(S, 8, 2.2, 1.7, 6.6, w); for (let i = 0; i <= 8; i++) { const q = at(S, (S.len * i) / 8); f.block(...q, 0, 1, 0.84, -drop, -1.4, 0.56, C.granite); f.block(...q, 0, 1, 0.7, -1.4, 8.9, 0.45, CLAY); }
  for (const t of [0.4, s.len - 0.4]) pipe(p, s, t, t < 1 ? 0 : -4, E - 0.35);
  f.row(n, 11, 6.4, 1.5, 2.6, { ...w, bars: [1, 3] });
  dress(wing2, 5); { const [a, b, c, d] = p.grow(wing2, 0.3); f.quad(PATINA, [a[0], 5, a[1]], [b[0], 5, b[1]], [c[0], 5.7, -8.3], [d[0], 5.7, -8.3], [0, 1, -0.3]); } f.row(edges(wing2)[0], 9, 2.2, 1.1, 1.6, { ...w, arch: false, bars: [1, 1], lit: 0.6 });
  dress(wing, 6.2, -3); { const [a, b, c, d] = p.grow(wing, 0.3); f.quad(PATINA, [a[0], 7, 8.5], [b[0], 7, 8.5], [c[0], 6.2, c[1]], [d[0], 6.2, d[1]], [0, 1, 0.3]); }
  f.row(edges(wing)[2], 2, 2, 1, 2.4, { ...w, bars: [1, 2] }); { const e = edges(wing)[2]; f.window(...at(e, e.len / 2), 0, 1, -3.7, 1.4, 2.5, { proud: 0.17, glass: OAK, frame: CLAY_TRIM, fw: 0.2, out: 0.14, bars: [1, 1], bar: OAK_BAR, hood: 0.7 }); }
  // Round apse.
  const c = [-23.8, -1.9], ring = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.5 + i / 8); ring.push([c[0] + Math.cos(a) * 3.4, c[1] + Math.sin(a) * 3.9]); }
  dress(ring, 8.4, -4); for (let i = 0; i < 8; i++) { const a = p.grow(ring, 0.35); f.tri(PATINA, [a[i][0], 8.4, a[i][1]], [a[i + 1][0], 8.4, a[i + 1][1]], [-23.9, 10.1, -1.9], [-1, 1, 0]); }
  for (const i of [1, 3, 4, 6]) f.row(edges(ring)[i], 1, 3, 0.7, 3.4, { ...w, bars: [0, 4] });
  for (const z of [-6.4, 5.4]) f.window(-24, z, -1, 0, 3, 1.1, 5, { ...w, bars: [1, 5] });
  // Entrance front to the east.
  dress(porch, 5.6, 0.4); f.hip(23.8, 27.1, -3.2, 1.4, 5.6, 7.4, PATINA, { over: 0.3, end: 0, wall: CLAY });
  f.window(27.1, -0.9, 1, 0, 0.4, 2, 3.4, { arch: true, glass: OAK, frame: CLAY_TRIM, fw: 0.35, out: 0.2, bars: [1, 2], bar: OAK_BAR }); p.steps(27.3, -0.9, 1, 0, 3.6, 0.4, 0.8);
  for (const z of [-5.8, 5.2]) f.window(24, z, 1, 0, 2, 1.3, 5, { ...w, bars: [1, 5] }); f.window(24, 0.1, 1, 0, 8.6, 1.5, 3.8, { ...w, bars: [1, 4] });
  p.box(0.14, 2, 0.14, C.gold, 24.3, 17.6, 0.1); p.box(0.14, 0.14, 1.1, C.gold, 24.3, 17.9, 0.1);
  // Turret on the ridge near the entrance.
  const T = rect(16.6, 19.6, -1.4, 1.6); f.walls(T, 14.4, 20.4, PATINA); f.band(T, 20.1, 20.4, 0.25, PATINA); for (const e of edges(T)) f.row(e, 2, 17.2, 0.7, 2.3, { arch: true, glass: LOUVRE, frame: PATINA, fw: 0.1, bars: [0, 5], margin: 0.3 });
  p.lathe([[2.05, 20.4], [1.3, 21.4], [0.5, 22.4], [0.28, 25.4], [0.04, 27.4]], 8, PATINA, 18.1, 0, 0.1); p.ball(0.2, C.gold, 18.1, 27.5, 0.1); p.box(0.1, 1.3, 0.1, C.gold, 18.1, 28.2, 0.1); p.box(0.1, 0.1, 0.75, C.gold, 18.1, 28.4, 0.1);
}

/** Landala kapell: a small red brick chapel in Gothic style with stepped buttresses, pointed windows and a ridge turret. */
function landala(p, f, drop) {
  const hall = rect(-9.3, 10.7, -7, 7), porch = rect(10.5, 14, -3.55, 3.6), E = 7, w = { point: true, frame: RUST_TRIM, fw: 0.16, bars: [1, 4], sill: 0.18, lit: 1 };
  const dress = (r, eave) => { f.band(r, -drop, 0.7, 0.16, C.granite); f.walls(r, 0.7, eave, RUST); f.band(r, 1.7, 1.86, 0.06, RUST_DARK); f.band(r, eave - 0.3, eave, 0.2, RUST_DARK); };
  dress(hall, E); f.hip(-9.3, 10.7, -7, 7, E, 15.2, SLATE, { over: 0.35, end: 0, wall: RUST });
  const [n, , s] = edges(hall);
  for (const e of [n, s]) { f.row(e, 5, 2.4, 1.3, 3.8, w); for (let i = 0; i <= 5; i++) { const t = Math.min(Math.max((e.len * i) / 5, 0.4), e.len - 0.4), q = at(e, t); f.block(...q, 0, e.n[1], 0.84, -drop, 0.7, 0.86, C.granite); f.block(...q, 0, e.n[1], 0.7, 0.7, 3.4, 0.75, RUST); f.block(...q, 0, e.n[1], 0.8, 3.4, 3.55, 0.85, RUST_TRIM); f.block(...q, 0, e.n[1], 0.6, 3.55, 5.9, 0.42, RUST); f.block(...q, 0, e.n[1], 0.7, 5.9, 6.05, 0.5, RUST_TRIM); } }
  // Gables: a row of blind niches climbing with the roof, corner pinnacles, a cross.
  for (const [x, sg] of [[10.7, 1], [-9.3, -1]]) {
    for (const z of [-5.2, 5.2]) f.window(x, z, sg, 0, 2.4, 1, 3.6, { ...w, bars: [0, 4] });
    f.window(x, 0, sg, 0, 8.2, 1.7, 4, { ...w, bars: [2, 3] }); for (const z of [-3, 3]) f.window(x, z, sg, 0, 8, 0.7, 2, { ...w, glass: RUST_DARK, bars: [0, 0], depth: 0.12 });
    for (const z of [-7, 7]) { p.box(0.9, 2.6, 0.9, RUST, x - sg * 0.3, 7.6, z); p.cyl(0.03, 0.72, 1.8, 4, SLATE, x - sg * 0.3, 9.8, z); }
  }
  p.box(0.12, 1.6, 0.12, C.gold, 10.9, 16, 0); p.box(0.12, 0.12, 0.9, C.gold, 10.9, 16.25, 0);
  // Porch.
  dress(porch, 4.4); f.hip(10.5, 14, -3.55, 3.6, 4.4, 8, SLATE, { over: 0.3, end: 0, wall: RUST });
  f.window(14, 0, 1, 0, 0.4, 1.9, 3.7, { point: true, glass: OAK, frame: RUST_TRIM, fw: 0.34, out: 0.2, bars: [1, 2], bar: OAK_BAR }); p.steps(14.2, 0, 1, 0, 3.4, 0.4, 0.8);
  for (const i of [0, 2]) f.row(edges(porch)[i], 1, 1.9, 0.8, 1.9, { ...w, bars: [1, 2] });
  // Choir with a many-sided end.
  const choir = [[-9.1, -3.7], [-11.7, -3.7], [-14, -1.6], [-14, 1.5], [-11.7, 3.6], [-9.1, 3.6]], g = p.grow(choir, 0.3), top = [-10.6, 10.6, 0], root = [-9.1, 10.6, 0];
  dress(choir, 6); edges(choir).slice(0, 5).forEach((e) => f.row(e, 1, 2.3, 0.95, 2.9, { ...w, bars: [1, 3] }));
  for (let i = 0; i < 5; i++) { const a = [g[i][0], 6, g[i][1]], b = [g[i + 1][0], 6, g[i + 1][1]]; if (i === 0) f.quad(SLATE, a, b, top, root, [0, 1, 0]); else if (i === 4) f.quad(SLATE, a, b, root, top, [0, 1, 0]); else f.tri(SLATE, a, b, top, [0, 1, 0]); }
  // Open wooden turret on the ridge.
  const T = rect(6, 8.2, -1.1, 1.1); f.walls(T, 13.6, 18, SLATE); f.band(T, 17.8, 18, 0.2, SLATE); for (const e of edges(T)) f.row(e, 1, 15.6, 0.9, 1.9, { point: true, glass: LOUVRE, frame: SLATE, fw: 0.1, bars: [0, 4] });
  p.cyl(0.04, 1.75, 5.4, 4, SLATE, 7.1, 20.7, 0); p.ball(0.16, C.gold, 7.1, 23.4, 0); p.box(0.08, 1.1, 0.08, C.gold, 7.1, 24, 0); p.box(0.08, 0.08, 0.65, C.gold, 7.1, 24.15, 0);
}
