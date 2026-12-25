// Kronhuset, the arsenal and storehouse of 1643 to 1654, the oldest secular house in town. Red brick with sooty courses, a buttress between every
// window, two tall floors of leaded windows between copper shutters gone green, a steep copper roof between brick gables, and a third gable as high
// as the ridge in the middle of both long sides. Outline from the map; heights, pitch and the attic windows from the sections in the owner's care
// plan of 2017 (Higab), the rest read off its photos and three others (looked at only). Guesses: which shutters are shut, the north side's upper
// windows, how deep things stand out. The trophies are simplified shapes. Local frame: x along the house, the yard at +z, y = 0 at the foot of the portal.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { buttress } from './masonry.js';

const BRICK = paint('#7e5c4e', 'brick'), SOOT = paint('#5e4a43', 'brick'), ARCH = paint('#93655a', 'brick'), FOOT = paint('#9c9184', 'granite');
const PLASTER = paint('#b0a18b', 'ochre'), SAND = paint('#95897a', 'step'), CARVED = paint('#c5c0b1', 'step'), IRON = paint('#252427', 0), LEAD = paint('#34322f', 0);
const ROOF = paint('#6f9a8a', 'copper'), SHUTTER = paint('#6c9a87', 'bronze'), DOOR = paint('#54776a', 'wood');

const X = 23.45, Z = 7.55, IN = 0.8, EAVE = 11.05, TOP = 22.05, FOOT_TOP = 0.95; // outline; how far the walls stand back between the buttresses
const LIP = 7.35, BEND = [5.9, 12.5], HALF = 6.4; // the roof: its eaves and the bend above them (z, y); half the middle gable at the eaves
const half = (y) => (HALF * (TOP - y)) / (TOP - EAVE), over = (z) => (z > BEND[0] ? BEND[1] - z + BEND[0] : TOP - (z * (TOP - BEND[1])) / BEND[0]); // the middle gable's half width at a height; the roof's height at a depth

function kronhuset(p, f, drop) {
  const x = X - IN, z = Z - IN, body = rect(-x, x, -z, z), [north, east, south, west] = edges(body);
  f.walls(body, -drop, FOOT_TOP, FOOT); f.walls(body, FOOT_TOP, EAVE, BRICK); f.band(body, FOOT_TOP - 0.12, FOOT_TOP, 0.06, FOOT);
  // Roof: two slopes with a bend, cut open by the middle gables, whose own roofs run back to the ridge.
  const V = x + 0.12, G = z + 0.12, low = 11.45, lowZ = BEND[0] + BEND[1] - low;
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const P = (a, y, c) => [s * a, y, t * c], up = [0, 1, 0], b = half(BEND[1]);
    f.quad(ROOF, P(b, BEND[1], BEND[0]), P(V, BEND[1], BEND[0]), P(V, TOP, 0), P(0, TOP, 0), up);
    f.quad(ROOF, P(HALF, EAVE, LIP), P(V, EAVE, LIP), P(V, BEND[1], BEND[0]), P(b, BEND[1], BEND[0]), up);
    f.quad(ROOF, P(0, TOP, G), P(0, TOP, 0), P(b, BEND[1], BEND[0]), P(half(low), low, lowZ), [s, 1, 0]); f.tri(ROOF, P(0, TOP, G), P(half(low), low, lowZ), P(half(low), low, G), [s, 1, 0]);
    f.tri(LEAD, P(HALF, EAVE, LIP), P(half(low), low, lowZ), P(HALF, EAVE, z), [-s, 0, 0]);
    // Cornice, gutter and rail over the wall beside the middle gable; none on the ends.
    const m = s * (HALF + x) / 2, l = x - HALF;
    for (const [y0, y1, d, hex] of [[10.42, 10.7, 0.3, PLASTER], [10.7, 10.93, 0.48, PLASTER], [10.93, 11.09, 0.66, LEAD]]) f.block(m, t * z, 0, t, l, y0, y1, d, hex);
    p.limb(P(HALF + 1, over(6.3) + 0.22, 6.3), P(V - 0.8, over(6.3) + 0.22, 6.3), 0.025, 0.025, IRON, 4);
    // Copper along the verges, brick gable walls under them.
    f.quad(BRICK, P(x, EAVE, 0), P(x, EAVE, z), P(x, BEND[1], BEND[0]), P(x, TOP, 0), [s, 0, 0]);
    f.tri(BRICK, P(0, EAVE - 0.01, z), P(half(EAVE), EAVE - 0.01, z), P(0, TOP, z), [0, 0, t]);
    for (const [a, c] of [[[TOP, 0], [BEND[1], BEND[0]]], [[BEND[1], BEND[0]], [EAVE, LIP]]]) { f.quad(ROOF, P(V, a[0], a[1]), P(V, c[0], c[1]), P(V, c[0] - 0.3, c[1]), P(V, a[0] - 0.3, a[1]), [s, 0, 0]); f.quad(ROOF, P(V, a[0] - 0.3, a[1]), P(V, c[0] - 0.3, c[1]), P(x, c[0] - 0.3, c[1]), P(x, a[0] - 0.3, a[1]), [0, -1, 0]); }
    f.quad(ROOF, P(0, TOP, G), P(half(low), low, G), P(half(low), low - 0.42, G), P(0, TOP - 0.42, G), [0, 0, t]); f.quad(ROOF, P(0, TOP - 0.42, G), P(half(low), low - 0.42, G), P(half(low), low - 0.42, z), P(0, TOP - 0.42, z), [0, -1, 0]);
  }
  for (const [a, c, w, d] of [[0, z, 0.42, 0.3], [0, -z, 0.42, 0.3], [x, 0, 0.3, 0.42], [-x, 0, 0.3, 0.42]]) p.box(w, 0.75, d, SOOT, a, TOP - 0.1, c); // the brick that crowns each gable
  p.box(2 * x, 0.14, 0.2, ROOF, 0, TOP, 0); p.box(0.2, 0.14, 2 * z, ROOF, 0, TOP, 0);
  // Attic windows in all four gables, one above the other, under low arches; a hatch at the top.
  for (const [a, c, nx, nz] of [[0, z, 0, 1], [0, -z, 0, -1], [x, 0, 1, 0], [-x, 0, -1, 0]]) {
    f.block(a, c, nx, nz, nz ? 2 * half(10.9) : 2 * z, 10.32, 10.42, 0.05, SOOT);
    for (const [u, y, w, h] of [[-3.12, 10.62, 1.15, 1.62], [0, 10.62, 1.15, 1.62], [3.12, 10.62, 1.15, 1.62], [0, 13.05, 1.3, 1.65], [0, 15.65, 1.3, 1.7], [0, 18.15, 0.72, 1.05]]) {
      const q = [a + nz * u, c - nx * u], shut = y > 18, P = (k, r) => { const v = Math.cos(k) * (w / 2 + 0.05 + r); return [q[0] + nz * v + nx * 0.03, y + h + 0.05 + Math.sin(k) * (0.3 + r), q[1] - nx * v + nz * 0.03]; };
      f.window(...q, nx, nz, y, w, h, shut ? { frame: SHUTTER, glass: SHUTTER, door: false, fw: 0.05, out: 0.04, bars: [0, 0], lit: 0, depth: 0.06 } : { frame: LEAD, bar: LEAD, fw: 0.07, out: 0.02, bars: [3, 4], thick: 0.022, depth: 0.2, lit: 0.2 });
      f.block(...q, nx, nz, w + 0.2, y - 0.12, y - 0.03, 0.1, SHUTTER);
      for (let i = 0; i < 8; i++) { const k = (i * Math.PI) / 8, l = ((i + 1) * Math.PI) / 8; f.quad(ARCH, P(k, 0), P(l, 0), P(l, 0.26), P(k, 0.26), [nx, 0, nz]); f.tri(SOOT, [q[0] + nx * 0.02, y + h + 0.05, q[1] + nz * 0.02], P(k, 0), P(l, 0), [nx, 0, nz]); }
    }
    for (const u of [-4.6, 4.6]) f.block(a + nz * u, c - nx * u, nx, nz, 0.06, 11.35, 12.2, 0.05, IRON);
    for (const u of [-1.7, 1.7]) for (const y of [14.6, 17.2]) f.block(a + nz * u, c - nx * u, nx, nz, 0.06, y, y + 0.8, 0.05, IRON);
  }
  p.box(1.9, 0.26, 0.2, IRON, -x - 0.75, 19.75, 0.35); p.box(1.95, 0.05, 0.42, ROOF, -x - 0.75, 19.92, 0.35); // the beam of the old crane
  const wall = (e, bays, portal) => {
    const n = e.n, L = e.len + 2 * IN, at = (t, d = 0) => { const k = (t - IN) / e.len; return [e.a[0] + (e.b[0] - e.a[0]) * k + n[0] * d, e.a[1] + (e.b[1] - e.a[1]) * k + n[1] * d]; };
    // f.block() and f.window() count u along (nz, -nx).
    const P = (t, u, y, d) => { const [x, z] = at(t, d); return [x + n[1] * u, y, z - n[0] * u]; }, N = [n[0], 0, n[1]];
    for (let i = 0; i <= bays; i++) {
      const t = Math.max(0.52, Math.min(L - 0.52, (L * i) / bays)), q = at(t);
      f.block(...q, ...n, 1.16, -drop, FOOT_TOP, IN + 0.12, FOOT); f.block(...q, ...n, 1.12, FOOT_TOP, 2.2, IN + 0.08, SOOT); f.block(...q, ...n, 1.24, 2.2, 2.34, IN + 0.15, SOOT); f.block(...q, ...n, 1.16, 2.34, 2.48, IN + 0.1, SOOT);
      buttress(f, ...q, ...n, 0.98, 2.48, [[9.72, IN - 0.06]], i % 3 === 1 ? SOOT : BRICK, ROOF, 1);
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
      const t = (L * (i + 0.5)) / bays, mid = portal && i === (bays - 1) / 2; opening(t, 6.35, 1.35, 1.95, false); if (!mid) { opening(t, 1.6, 1.5, 2.15, (i * 7 + Math.round(L)) % 9 === 0); continue; }
      if (portal === 'plain') { // sandstone piers, a round arch, a low pediment with a stone in its peak
        const q = at(t), T = (u, y, d = 0.5) => P(t, u, y, d);
        for (const u of [-1.32, 1.32]) { f.block(...at(t + u), ...n, 0.6, -drop, 3.05, 0.36, SAND); f.block(...at(t + u), ...n, 0.7, 2.8, 3.02, 0.46, SAND); f.block(...at(t + u), ...n, 0.7, -drop, 0.55, 0.46, SAND); }
        f.window(...q, ...n, 0.1, 2.0, 3.75, { door: true, glass: DOOR, bar: DOOR, frame: SAND, fw: 0.3, out: 0.3, arch: true, bars: [1, 0], planks: true, lit: 0, depth: 0.25 });
        f.block(...q, ...n, 3.24, 4.15, 4.4, 0.34, SAND); f.block(...q, ...n, 3.5, 4.4, 4.52, 0.5, SAND);
        f.tri(SAND, T(-1.6, 4.52, 0.36), T(1.6, 4.52, 0.36), T(0, 5.3, 0.36), N);
        for (const s of [-1, 1]) { f.quad(SAND, T(s * 1.75, 4.52), T(0, 5.38), T(0, 5.2), T(s * 1.4, 4.52), N); f.quad(SAND, T(s * 1.75, 4.52), T(0, 5.38), T(0, 5.38, 0), T(s * 1.75, 4.52, 0), [0, 1, 0]); }
        f.block(...q, ...n, 0.32, 4.95, 5.5, 0.58, SAND); f.block(...q, ...n, 2.9, -drop, 0.1, 0.9, FOOT);
        continue;
      }
      const q = at(t); // the portal: piers with imposts, a round arch, a cornice
      f.block(...q, ...n, 3.06, -drop, 5, 0.34, SAND); f.block(...q, ...n, 3.3, 5, 5.16, 0.5, SAND); f.block(...q, ...n, 3.46, 5.16, 5.32, 0.62, SAND);
      f.window(...at(t, 0.34), ...n, 0.1, 1.72, 3.95, { door: true, glass: DOOR, bar: DOOR, frame: SAND, fw: 0.2, out: 0.1, arch: true, bars: [1, 0], planks: true, lit: 0, depth: 0 });
      for (const s of [-1, 1]) { f.block(...at(t + s * 1.27, 0.34), ...n, 0.52, -drop, 0.5, 0.16, SAND); for (const [y, h, d] of [[2.92, 0.1, 0.14], [3.02, 0.12, 0.2]]) f.block(...at(t + s * 1.27, 0.34), ...n, 0.56, y, y + h, d, SAND); f.block(...at(t + s * 1.27, 0.34), ...n, 0.42, 0.5, 2.92, 0.08, SAND); }
      f.block(...q, ...n, 2.9, -drop, 0.1, 1.15, FOOT);
      // Trophies: shields and a helmet on a bed of drapery, staves and banners standing out of it at uneven lengths. One over the portal, one over the window.
      f.block(...q, ...n, 2.75, 8.6, 8.78, 0.3, LEAD); for (const s of [-1, 1]) f.block(...at(t + s * 1.05), ...n, 0.26, 8.4, 8.6, 0.24, LEAD);
      for (const [b, out] of [[5.32, 0.34], [8.78, 0.06]]) {
        const o = out - 0.18;
        f.block(...q, ...n, 2.6, b, b + 0.12, out + 0.12, CARVED);
        for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 10, c = ((k + 1) * Math.PI) / 10, r = (v, i) => P(t, Math.cos(v) * (1.12 - (i % 2) * 0.13), b + Math.sin(v) * (0.86 - (i % 2) * 0.12), 0.16 + o); f.tri(CARVED, P(t, 0, b, 0.42 + o), r(a, k), r(c, k + 1), N); }
        [[-1.2, 1.22], [-0.95, 1], [-0.62, 1.28], [-0.3, 1.02], [0.08, 1.3], [0.4, 1], [0.7, 1.24], [1.02, 1.02], [1.25, 1.2]].forEach(([a, l], k) => p.limb(P(t, Math.sin(a) * 0.4, b + 0.18, 0.24 + o), P(t, Math.sin(a) * l * 1.1, b + 0.04 + Math.cos(a) * l * 0.92, 0.12 + o), 0.04, k % 2 ? 0.1 : 0.035, CARVED, 5));
        for (const [u, y, r] of [[-0.4, 0.28, 0.27], [0.36, 0.3, 0.28], [-0.02, 0.61, 0.2], [-0.84, 0.15, 0.15], [0.8, 0.14, 0.16]]) p.ball(r, CARVED, ...P(t, u, b + y, 0.22 + o));
      }
    }
  };
  wall(south, 11, 'carved'); wall(north, 11, 'plain'); wall(east, 3, 'plain'); wall(west, 3, 'plain');
  for (const e of [south, north]) {
    // Copper hatches in the roof, two above each other on both sides of the gable.
    for (const u of [-14.8, 14.8]) for (const [d, h] of [[6.55, 1.75], [3.7, 1.8]]) f.dormer(u, e.n[1] * d, ...e.n, over(d) - 0.05, 1.1, h, h / 1.6 + 0.1, ROOF, ROOF, { frame: SHUTTER, glass: SHUTTER, door: false, bars: [1, 0], lit: 0, trim: 0.3, depth: 0, rise: 0.38 });
    for (const t of [-0.25, x - HALF - 0.25, x + HALF + 0.25, e.len + 0.25]) f.drain(e, t, -drop, 10.95, { out: 0.12, hex: SHUTTER });
  }
}

export default [{ name: 'Kronhuset', at: [-187, -73], origin: [-187.6, -73.1], heading: 16.6, door: [0, 9], build: kronhuset }];
