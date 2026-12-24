// Kronhuset, the arsenal and storehouse of 1643 to 1654, the oldest secular house in town. Red brick with sooty courses, a buttress between every
// window, two tall floors of leaded windows between copper shutters gone green, a sandstone portal under a carved trophy of arms, a steep copper roof.
// Outline from the map; the front, its proportions and colours are read off two photos of the yard (looked at only), heights scaled from benches and
// bays. Guesses: ridge height, the north side and the ends (drawn like the front), how many roof hatches there are, which shutters are shut. The
// trophy is a simplified shape. Local frame: x along the house, the yard at +z, y = 0 at the foot of the portal.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { buttress } from './masonry.js';

const BRICK = paint('#7e5c4e', 'brick'), SOOT = paint('#5e4a43', 'brick'), ARCH = paint('#93655a', 'brick'), FOOT = paint('#9c9184', 'granite');
const PLASTER = paint('#b0a18b', 'ochre'), SAND = paint('#95897a', 'step'), CARVED = paint('#c5c0b1', 'step'), IRON = paint('#252427', 0), LEAD = paint('#34322f', 0);
const ROOF = paint('#6b9082', 'copper'), SHUTTER = paint('#6c9a87', 'bronze'), DOOR = paint('#54776a', 'wood');

const X = 23.45, Z = 7.55, IN = 0.8, EAVE = 11, TOP = 20.6, FOOT_TOP = 0.95; // outline; how far the walls stand back between the buttresses

function kronhuset(p, f, drop) {
  const body = rect(-X + IN, X - IN, -Z + IN, Z - IN), [north, east, south, west] = edges(body);
  f.walls(body, -drop, FOOT_TOP, FOOT); f.walls(body, FOOT_TOP, EAVE, BRICK); f.band(body, FOOT_TOP - 0.12, FOOT_TOP, 0.06, FOOT);
  f.band(body, 10.3, 10.62, 0.62, PLASTER); f.band(body, 10.62, 10.92, 0.92, PLASTER); f.band(body, 10.92, EAVE + 0.04, 1.12, LEAD);
  f.hip(-X, X, -Z, Z, EAVE, TOP, ROOF, { over: 0.42, end: 4.6 });
  const wall = (e, bays, portal) => {
    const n = e.n, L = e.len + 2 * IN, at = (t, d = 0) => { const k = (t - IN) / e.len; return [e.a[0] + (e.b[0] - e.a[0]) * k + n[0] * d, e.a[1] + (e.b[1] - e.a[1]) * k + n[1] * d]; };
    // f.block() and f.window() count u along (nz, -nx).
    const P = (t, u, y, d) => { const [x, z] = at(t, d); return [x + n[1] * u, y, z - n[0] * u]; }, N = [n[0], 0, n[1]];
    for (let i = 0; i <= bays; i++) {
      const t = Math.max(0.52, Math.min(L - 0.52, (L * i) / bays)), q = at(t);
      f.block(...q, ...n, 1.16, -drop, FOOT_TOP, IN + 0.12, FOOT); f.block(...q, ...n, 1.12, FOOT_TOP, 2.2, IN + 0.08, SOOT); f.block(...q, ...n, 1.24, 2.2, 2.34, IN + 0.15, SOOT); f.block(...q, ...n, 1.16, 2.34, 2.48, IN + 0.1, SOOT);
      buttress(f, ...q, ...n, 0.98, 2.48, [[9.55, IN - 0.06]], i % 3 === 1 ? SOOT : BRICK, ROOF, 1);
      f.block(...at(t, IN - 0.06), ...n, 0.07, 5.35, 6.25, 0.05, IRON);
    }
    const opening = (t, y, w, h, shut) => {
      const q = at(t); f.window(...q, ...n, y, w, h, { frame: LEAD, bar: LEAD, fw: 0.07, out: 0.02, bars: [3, 5], thick: 0.022, depth: 0.24, lit: 0.45 });
      f.block(...q, ...n, 0.09, y, y + h, 0.02, LEAD); f.block(...q, ...n, w + 0.24, y - 0.13, y - 0.04, 0.12, SHUTTER);
      // Relieving arch in the brick over the flat head.
      const K = 10, W = w / 2 + 0.06, R = 0.62, A = (a, r) => P(t, Math.cos(a) * (W + r), y + h + 0.08 + Math.sin(a) * (R + r), 0.03);
      for (let i = 0; i < K; i++) { const a = (i * Math.PI) / K, b = ((i + 1) * Math.PI) / K; f.quad(ARCH, A(a, 0), A(b, 0), A(b, 0.34), A(a, 0.34), N); }
      for (const s of [-1, 1]) {
        const hw = w / 2, u = (k) => (shut ? s * hw * (1 - k) : s * (hw + 0.05 + hw * k)), d0 = 0.05, d1 = shut ? 0.05 : 0.16, Q = (k, v, o = 0) => P(t, u(k), y + v, d0 + (d1 - d0) * k + o); // k = 0 at the hinge
        f.quad(SHUTTER, Q(0, 0, 0.05), Q(1, 0, 0.05), Q(1, h, 0.05), Q(0, h, 0.05), N);
        for (const [a, b, dir] of [[[0, 0], [1, 0], [0, -1, 0]], [[0, h], [1, h], [0, 1, 0]], [[1, 0], [1, h], [n[1] * s, 0, -n[0] * s]]]) f.quad(SHUTTER, Q(...a), Q(...b), Q(...b, 0.05), Q(...a, 0.05), dir);
        for (const v of [0.28, h - 0.34]) f.quad(IRON, Q(0, v, 0.06), Q(0.85, v, 0.06), Q(0.85, v + 0.06, 0.06), Q(0, v + 0.06, 0.06), N);
      }
    };
    for (let i = 0; i < bays; i++) {
      const t = (L * (i + 0.5)) / bays, mid = portal && i === (bays - 1) / 2; opening(t, mid ? 6.95 : 6.35, 1.35, 1.95, false); if (!mid) { opening(t, 1.6, 1.5, 2.15, (i * 7 + Math.round(L)) % 9 === 0); continue; }
      if (portal === 'plain') { f.window(...at(t), ...n, 0.05, 1.9, 3.1, { door: true, glass: DOOR, bar: DOOR, frame: SAND, fw: 0.3, out: 0.12, arch: 0.6, bars: [1, 0], planks: true, lit: 0 }); continue; }
      const q = at(t); // the portal: piers with imposts, a round arch, a cornice
      f.block(...q, ...n, 3.06, -drop, 5, 0.34, SAND); f.block(...q, ...n, 3.3, 5, 5.16, 0.5, SAND); f.block(...q, ...n, 3.46, 5.16, 5.32, 0.62, SAND);
      f.window(...at(t, 0.34), ...n, 0.1, 1.72, 3.95, { door: true, glass: DOOR, bar: DOOR, frame: SAND, fw: 0.2, out: 0.1, arch: true, bars: [1, 0], planks: true, lit: 0, depth: 0 });
      for (const s of [-1, 1]) { f.block(...at(t + s * 1.27, 0.34), ...n, 0.52, -drop, 0.5, 0.16, SAND); for (const [y, h, d] of [[2.92, 0.1, 0.14], [3.02, 0.12, 0.2]]) f.block(...at(t + s * 1.27, 0.34), ...n, 0.56, y, y + h, d, SAND); f.block(...at(t + s * 1.27, 0.34), ...n, 0.42, 0.5, 2.92, 0.08, SAND); }
      f.block(...q, ...n, 2.9, -drop, 0.1, 1.15, FOOT);
      // Trophy: shields and a helmet on a bed of drapery, staves and banners standing out of it at uneven lengths.
      for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 10, b = ((k + 1) * Math.PI) / 10, r = (v, i) => P(t, Math.cos(v) * (1.12 - (i % 2) * 0.13), 5.32 + Math.sin(v) * (0.86 - (i % 2) * 0.12), 0.16); f.tri(CARVED, P(t, 0, 5.32, 0.42), r(a, k), r(b, k + 1), N); }
      [[-1.2, 1.22], [-0.95, 1], [-0.62, 1.28], [-0.3, 1.02], [0.08, 1.3], [0.4, 1], [0.7, 1.24], [1.02, 1.02], [1.25, 1.2]].forEach(([a, l], k) => p.limb(P(t, Math.sin(a) * 0.4, 5.5, 0.24), P(t, Math.sin(a) * l * 1.1, 5.36 + Math.cos(a) * l * 0.92, 0.12), 0.04, k % 2 ? 0.1 : 0.035, CARVED, 5));
      for (const [u, y, r] of [[-0.4, 5.6, 0.27], [0.36, 5.62, 0.28], [-0.02, 5.93, 0.2], [-0.84, 5.47, 0.15], [0.8, 5.46, 0.16]]) p.ball(r, CARVED, ...P(t, u, y, 0.22));
    }
  };
  wall(south, 11, 'carved'); wall(north, 11, 'plain'); wall(east, 3); wall(west, 3);
  for (const e of [south, north]) {
    const slope = (TOP - EAVE) / (Z + 0.42);
    for (const [row, half, d, w, h] of [[5, 17.5, 0.75, 1.15, 1.75], [4, 14, 3.9, 0.95, 1.35]]) for (let i = 0; i < row; i++) f.dormer(-half + (2 * half * i) / (row - 1), e.n[1] * (Z - d), ...e.n, EAVE + (d + 0.42) * slope - 0.1, w, h, h / slope + 0.1, ROOF, ROOF, { frame: ROOF, bar: ROOF, glass: LEAD, bars: [0, 5], lit: 0, trim: 0.36, depth: 0, rise: 0.28 });
    for (const t of [-0.25, e.len + 0.25]) f.drain(e, t, -drop, 10.9, { out: 0.72, hex: SHUTTER });
  }
  f.block(0, 0, 0, 1, 2 * X - 9.2, TOP - 0.06, TOP + 0.08, 0.12, ROOF); f.block(0, 0, 0, -1, 2 * X - 9.2, TOP - 0.06, TOP + 0.08, 0.12, ROOF);
}

export default [{ name: 'Kronhuset', at: [-187, -73], origin: [-187.6, -73.1], heading: 16.6, door: [0, 9], build: kronhuset }];
