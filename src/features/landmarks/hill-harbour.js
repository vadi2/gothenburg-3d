// Göteborgs Lagerhus. Landala kapell is in landala.js, Johannebergskyrkan in johannebergskyrkan.js.
// Plans follow the map outlines; the pale walls and the brown-red roof of the warehouse come from the map data.
// Everything else (heights, roofs, windows, doors, ornament) is an interpretation.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect, threshold } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), wood = (hex) => paint(hex, 'wood');
const STORE = plaster('#e2cfa6'), STORE_RIB = plaster('#ead9b6'), STORE_LOW = stone('#a99f8c'), STORE_ROOF = paint('#8c6a5c', 'tile'), HATCH = wood('#3f5a4a'), HATCH_BAR = wood('#567262');
const OAK = wood('#4a3424'), OAK_BAR = wood('#694a31'), TIN = metal('#4c5254'), IRON = '#26282a';

export default [
  { name: 'Göteborgs Lagerhus', at: [-783, 562.5], origin: [-783, 562.5], heading: 128.3, door: [0, -13], build: warehouse },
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
  /** A door from the ground up to `head`. */
  const door = (e, t, wide, head, o) => { const q = at(e, t), sill = threshold(p, ...q, ...e.n, wide); f.window(...q, ...e.n, sill, wide, head - sill, { ...hatch, planks: false, frame: STORE_RIB, proud: 0.21, glass: OAK, bar: OAK_BAR, ...o }); };
  for (const e of [back, front]) {
    const step = e.len / N;
    f.row(e, N, 1.3, 1.9, 1.8, { ...w, bars: [3, 1], skip: (i) => hoist(i) || i === 5 || i === 11 });
    for (const i of [5, 11]) door(e, (i + 0.5) * step, 1.9, 3.05, { fw: 0.22, hood: 0.8 });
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
    f.row(e, 5, 1.3, 1.9, 1.8, { ...w, bars: [3, 1], skip: (i) => i === 2 }); door(e, e.len / 2, 2, 3.15, { fw: 0.24 });
    for (let s = 0; s < 3; s++) f.row(e, 5, LOW + 0.85 + s * H, 1.7, 1.6, w);
    for (let i = 0; i <= 5; i++) f.block(...at(e, Math.min(Math.max((i * e.len) / 5, 0.4), e.len - 0.4)), e.n[0], e.n[1], 0.75, 0.5, EAVE - 0.35, 0.22, STORE_RIB);
    f.row(span(e, 5, e.len - 5), 3, EAVE + 0.7, 1.4, 1.5, w); f.row(span(e, 8.6, e.len - 8.6), 1, EAVE + 3.4, 1.3, 1.3, { ...w, arch: true, sill: 0 });
  }
}
