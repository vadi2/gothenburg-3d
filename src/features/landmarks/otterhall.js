// Otterhall (1927-29), a mark of the skyline by the river: the copper-clad tower with turned-up roof corners. The outline comes from the
// map. Floors, windows and roof are read off two photographs; its back and north-east side repeat them and are guesses.
// The colour of the roof and what stands on the terrace behind it: the city's aerial photo of 2025; how high the hut and the turret there are is a guess.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, wall } from './facade.js';
import { strip } from './old-town.js';
import { at, balcony } from './school-jarntorget.js';

const metal = (hex) => paint(hex, 'copper'), IRON = paint('#22272a', 0);

export default [
  { name: 'Otterhall', at: [-567, 362], origin: [-579.6, 353.25], heading: 228.3, door: [0, 22], build: otterhall },
];

/** Railing along a line of points: two rails and a post every `step` metres. */
function railing(p, pts, y, step = 1.2, h = 1.05) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (const v of [h * 0.5, h]) p.limb([a[0], y + v, a[1]], [b[0], y + v, b[1]], 0.025, 0.025, IRON, 4);
    for (let k = i ? 1 : 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; p.limb([x, y, z], [x, y + h, z], 0.02, 0.02, IRON, 4); }
  }
}

/** Corner of the roof that curls up and out like a tongue, with a gilded niche in its outer face. (dx, dz) points outwards. */
function horn(f, x, z, y, dx, dz, hex, gold) {
  const shape = [[0, -0.1, 0.62], [0, 0.9, 0.62], [0.04, 1.35, 0.58], [0.2, 1.75, 0.46], [0.48, 2.02, 0.3], [0.85, 2.12, 0.06]]; // out, up, half width
  const P = ([o, v, w], s, back = 0) => [x + dx * (o - back) - dz * w * s, y + v + (back && v > 1.3 ? 0.14 : 0), z + dz * (o - back) + dx * w * s];
  for (let i = 0; i + 1 < shape.length; i++) {
    const [a, b] = [shape[i], shape[i + 1]], t = i > 2 ? 0.16 : 0.34, u = i > 1 ? 0.16 : 0.34;
    f.quad(hex, P(a, -1), P(a, 1), P(b, 1), P(b, -1), [dx, i > 2 ? -1 : 0, dz]); f.quad(hex, P(a, -1, t), P(a, 1, t), P(b, 1, u), P(b, -1, u), [-dx, i > 2 ? 1 : 0.1, -dz]);
    for (const s of [-1, 1]) f.quad(hex, P(a, s), P(a, s, t), P(b, s, u), P(b, s), [-dz * s, 0, dx * s]);
  }
  const Q = (w, v) => P([0.012, v, w], 1), n = 6; // the niche
  f.quad(gold, Q(-0.3, 0.1), Q(0.3, 0.1), Q(0.3, 0.8), Q(-0.3, 0.8), [dx, 0, dz]);
  for (let i = 0; i < n; i++) { const c = (k) => Q(Math.cos((k / n) * Math.PI) * 0.3, 0.8 + Math.sin((k / n) * Math.PI) * 0.3); f.tri(gold, Q(0, 0.8), c(i), c(i + 1), [dx, 0, dz]); }
}

/** Otterhall. +z looks north-west over the river; y = 0 is the street, 66 m below the edge of the roof. */
function otterhall(p, f, drop) {
  const BODY = metal('#5b6765'), SIDE = metal('#525c5e'), RIB = metal('#7d9089'), RIB2 = metal('#6d807a'), DARK = metal('#40494a'), PANEL = metal('#8fa5a7'), CORNICE = metal('#616f6b'), SEAM = paint('#3f4c49', 0),
    SHEET = metal('#8f989b'), PALE = metal('#a3b3a6'), RED = metal('#a5605a'), GOLD = paint('#c79a45', 'gold'), WHITE = paint('#d8d9d3', 0);
  const FOOT = 17, SHOULDER = 58, EAVE = 65, TOP = 66, W = 5.6, BACK = -27, ROWS = Array.from({ length: 11 }, (_, i) => 56.2 - i * 3.4); // sills of the rows under the shoulder
  const ring = [[-4.4, -34.6], [4.7, -34.8], [8.3, -30.4], [8.2, -1.7], [W, -1.7], [W, 0], [-W, 0], [-W, -2], [-9.9, -2], [-10.5, -20.7], [-7.9, -20.7], [-7.9, -30.9]], all = edges(ring);
  const [south, corner, west, flankR, , front, , flankL, east, , east2, south2] = all, o = { frame: WHITE, bar: WHITE, fw: 0.07, out: 0.03, depth: 0.12, bars: [1, 0], lit: 0.4 };
  for (const e of all) if (e !== front) wall(f, e, -drop, SHOULDER, e === flankR || e === flankL ? BODY : SIDE);
  p.walls(p.grow(ring, -0.45), -drop, SHOULDER - 1, DARK); // lining: no daylight through the hairline joints round the windows

  // The shoulders: a cornice, a flat terrace and a railing round the edge.
  for (const [y0, y1, d] of [[SHOULDER - 0.55, SHOULDER - 0.3, 0.3], [SHOULDER - 0.3, SHOULDER, 0.62]]) f.band(ring.filter(([, z]) => z < -0.5), y0, y1, d, CORNICE);
  p.prism(ring.filter(([, z]) => z < -0.5), SHOULDER - 0.05, SHOULDER + 0.02, PALE, PALE);
  railing(p, [[W, -1.4], [8.5, -1.4], [8.6, -30.5], [4.9, -35.1], [-4.6, -34.9], [-8.2, -31.1], [-8.2, -21], [-10.8, -21], [-10.2, -1.7], [-W, -1.7]], SHOULDER);

  // Front bay: ribbed piers either side of four windows a floor, the two top floors sunk in behind a balcony.
  const IN = 2.65, DEEP = 0.95, N = [0, 0, 1], F = (x0, x1, y0, y1, z, hex) => f.quad(hex, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], N);
  F(-W, -IN, -drop, EAVE, 0, BODY); F(IN, W, -drop, EAVE, 0, BODY); F(-IN, IN, -drop, SHOULDER, -0.12, DARK); F(-IN, IN, SHOULDER, EAVE - 0.6, -DEEP, DARK); F(-IN, IN, EAVE - 0.6, EAVE, 0, BODY);
  for (const s of [-1, 1]) { f.quad(BODY, [s * IN, SHOULDER, 0], [s * IN, SHOULDER, -DEEP], [s * IN, EAVE - 0.6, -DEEP], [s * IN, EAVE - 0.6, 0], [-s, 0, 0]); f.quad(BODY, [s * IN, FOOT, 0], [s * IN, FOOT, -0.12], [s * IN, SHOULDER, -0.12], [s * IN, SHOULDER, 0], [-s, 0, 0]); }
  f.quad(DARK, [-IN, EAVE - 0.6, 0], [IN, EAVE - 0.6, 0], [IN, EAVE - 0.6, -DEEP], [-IN, EAVE - 0.6, -DEEP], [0, -1, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = s * (IN + 0.32 + i * 0.58); f.block(x, 0, 0, 1, 0.5, FOOT, EAVE - 0.05, 0.1, i % 2 ? RIB : RIB2);
    for (let y = FOOT + (i % 2 ? 0.4 : 1.2); y < EAVE - 0.4; y += 1.6) F(x - 0.25, x + 0.25, y, y + 0.035, 0.104, SEAM);
  }
  const four = { ...o, bars: [3, 0], thick: 0.09 };
  for (const y of ROWS) { f.window(0, -0.12, 0, 1, y, 5, 1.5, four); for (let x = -2.2; x < 2.4; x += 0.55) F(x - 0.02, x + 0.02, y + 1.62, y + 3.3, -0.1, SEAM); }
  f.window(0, -DEEP, 0, 1, SHOULDER + 0.35, 5, 2.1, four); f.window(0, -DEEP, 0, 1, 62.5, 5, 1.5, four);
  balcony(f, 0, 0, [0, 1], SHOULDER + 0.05, 3.5, 1.5, CORNICE, IRON);

  // Flanks and long sides: windows in upright stacks with fluted panels of lighter copper between them.
  for (const e of [flankR, flankL]) for (const y of ROWS) f.window(...at(e, e.len / 2), ...e.n, y, 1.35, 1.5, o);
  const stacks = (e, n, from, w = 0.95) => {
    for (let i = 0; i < n; i++) {
      const [x, z] = at(e, (e.len * (i + 0.5)) / n), [nx, nz] = e.n;
      ROWS.forEach((y, k) => { if (y < from) return; f.window(x, z, nx, nz, y, w, 1.65, o); if (k) for (const u of [-0.32, 0, 0.32]) strip(f, x + nz * u * w, z - nx * u * w, nx, nz, w * 0.26, y + 1.74, y + 3.3, 0.04, PANEL); });
    }
  };
  stacks(west, 8, 22); stacks(east, 5, 22); stacks(east2, 3, 22); stacks(south, 3, 22, 1.2); stacks(corner, 1, 22, 1.2); stacks(south2, 1, 22, 1.2);
  // Entrance from the hill at the back, where the ground lies seventeen metres above the street.
  const [ex, ez] = at(south, south.len / 2), STONE = paint('#8b8a86', 'granite'), [sx, sz] = south.n; f.block(ex, ez, sx, sz, 3.6, FOOT - 1.5, 20.2, 0.22, STONE);
  f.window(ex + sx * 0.22, ez + sz * 0.22, sx, sz, FOOT + 0.05, 2, 2.6, { ...o, frame: IRON, bar: IRON, bars: [1, 1], depth: 0.02, lit: 1 }); f.block(ex, ez, sx, sz, 4.4, 20.2, 20.45, 1.5, CORNICE);
  for (const e of [corner, south2]) f.window(...at(e, e.len / 2), ...e.n, FOOT + 1.6, 1.2, 1.65, o);

  // The top storeys: as wide as the front bay, two rows of windows on the long sides, the lower ones in a flat bay.
  const crown = rect(-W, W, BACK, 0), [rear, right, , left] = edges(crown);
  for (const e of [rear, right, left]) {
    wall(f, e, SHOULDER, EAVE, BODY); const n = e === rear ? 3 : 8;
    for (let i = 0; i < n; i++) f.window(...at(e, 1.6 + ((e.len - 3.2) * (i + 0.5)) / n), ...e.n, 62.7, 0.85, 1.35, { ...o, bars: [0, 0] });
    if (e === rear) { f.row(e, 3, SHOULDER + 0.1, 1.2, 2.1, o); continue; }
    const m = at(e, e.len / 2), w = e.len - 5.6, d = 0.6; f.block(...m, ...e.n, w, SHOULDER, 61.3, d, SIDE); f.block(...m, ...e.n, w + 0.3, 61.3, 61.45, d + 0.2, CORNICE);
    for (let i = 0; i < 4; i++) { const [x, z] = at(e, 2.8 + (w * (i + 0.5)) / 4); f.window(x + e.n[0] * d, z + e.n[1] * d, ...e.n, 59, 3.4, 1.75, { ...o, bars: [1, 0], thick: 0.16, depth: 0.06 }); }
  }
  f.band(crown, EAVE - 0.1, EAVE + 0.3, 0.22, CORNICE); f.band(crown, EAVE + 0.3, TOP - 0.05, 0.42, CORNICE);
  const lip = p.grow(crown, 0.42); p.prism(lip, TOP - 0.1, TOP, CORNICE, SHEET); f.hip(0.3 - W, W - 0.3, BACK + 0.3, -0.3, TOP, TOP + 0.95, SHEET, { over: 0, end: 1.2 });
  for (const [x, z] of lip) { const l = Math.SQRT1_2, dx = x > 0 ? l : -l, dz = z > BACK / 2 ? l : -l; horn(f, x - dx * 0.35, z - dz * 0.35, TOP, dx, dz, CORNICE, GOLD); }
  // On the terrace behind: a hut under a red sheet roof and a low round turret.
  const hut = rect(-1.8, 1.5, -33, -29.6); f.walls(hut, SHOULDER, SHOULDER + 2.2, SIDE); f.band(hut, SHOULDER + 2.1, SHOULDER + 2.25, 0.2, RED); f.hip(-1.8, 1.5, -33, -29.6, SHOULDER + 2.25, SHOULDER + 2.8, RED, { over: 0.2 });
  p.cyl(1.9, 1.9, 2.5, 20, SIDE, -5.3, SHOULDER + 1.25, -29.9); p.cyl(2.05, 2.05, 0.18, 20, CORNICE, -5.3, SHOULDER + 2.55, -29.9); p.cyl(0.1, 2.05, 0.4, 20, SHEET, -5.3, SHOULDER + 2.84, -29.9);
  p.limb([-W + 0.4, TOP + 0.35, -0.5], [W - 0.4, TOP + 0.35, -0.5], 0.03, 0.03, IRON, 4);
}
