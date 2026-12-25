// The long low front of the mathematics building on Chalmers Tvärgata (1945): one tall storey of dark red-brown brick under a broad edge of brown sheet, thirteen large windows in white frames of four panes, pipes between them.
// Outline and heights: the city's survey. The front: a photo of the owner. Roof: the aerial photo of 2025. Guesses: how many windows, the short ends. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, wall } from './facade.js';

const BRICK = paint('#6a4a42', 'brick'), SHEET = paint('#6b4d3a', 0), LAP = paint('#553c2d', 0), WHITE = paint('#d9d8d2', 0), PIPE = paint('#4d3a2f', 0), ROOF = paint('#a9b3bb', 'roofing'), VENT = paint('#4b5154', 0);
const AT = [607.1, 1903], local = (ring) => ring.map(([x, z]) => [x - AT[0], z - AT[1]]);
const RING = local([[583.8, 1907.7], [624.9, 1888.5], [630.4, 1900.5], [588.7, 1917.5], [587.7, 1916.1]]), FRONT = edges(RING)[0];
const EAVE = 9.2, RIDGE = 9.9, WINDOWS = 13; // heights above the street at the middle of the front

// The bed of shrubs along the wall, in rows of 2 m.
const BED = Array.from({ length: 19 }, (_, k) => { const [x, z] = at(FRONT, 3 + k * 2, 0.95); return { x, z, rot: Math.atan2(FRONT.b[0] - FRONT.a[0], FRONT.b[1] - FRONT.a[1]), len: 2, kind: 'shrubs', luck: (k * 7 % 10) / 10, h: 0.75, wide: 1.1 }; });

export default [{ name: 'Mathematics, the front', at: AT, origin: AT, heading: 0, hedges: BED, build }];

function build(p, f, drop) {
  const e = FRONT, zero = p.ground(...at(e, e.len / 2, 1)), Y = (v) => zero + v, foot = -drop - 0.5, step = (e.len - 1.6) / WINDOWS;
  p.bare(...RING);
  for (const w of edges(RING)) { wall(f, w, foot, Y(EAVE), BRICK); if (w.len > 3) f.block(...at(w, w.len / 2), ...w.n, w.len + 0.1, Y(EAVE - 1.6), Y(EAVE + 0.05), 0.07, SHEET); }
  for (let t = 0.6; t < e.len; t += 0.6) f.block(...at(e, t, 0.07), ...e.n, 0.03, Y(EAVE - 1.58), Y(EAVE), 0.02, LAP);
  f.block(...at(e, e.len / 2), ...e.n, e.len + 0.2, Y(EAVE), Y(EAVE + 0.12), 0.16, LAP);
  for (let k = 0; k < WINDOWS; k++) {
    const t = 0.8 + (k + 0.5) * step;
    f.window(...at(e, t), ...e.n, Y(3.6), step - 0.75, 3.5, { frame: WHITE, fw: 0.12, out: 0.03, depth: 0.14, bars: [1, 1], glass: k % 3 ? ROOM : UNLIT });
    if (k % 3 === 2 && k < WINDOWS - 1) f.drain(e, t + step / 2, zero - 0.2, Y(EAVE), { out: 0.03, hex: PIPE });
  }
  // The sheet roof rises a little to a line past its middle.
  const [A, B, C, D] = [RING[0], RING[1], RING[2], RING[3]], mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], R = (u, v) => { const [x, z] = mix(mix(A, B, u), mix(D, C, u), v); return [x, Y(EAVE + 0.06 + (RIDGE - EAVE) * (v < 0.55 ? v / 0.55 : (1 - v) / 0.45)), z]; };
  for (const [v0, v1] of [[0, 0.55], [0.55, 1]]) f.quad(ROOF, R(0, v0), R(1, v0), R(1, v1), R(0, v1), [0, 1, 0]);
  for (const i of [[A, D, 0], [B, C, 1]]) f.tri(BRICK, R(i[2], 0), R(i[2], 0.55), R(i[2], 1), i[2] ? [1, 0, 0] : [-1, 0, 0]);
  for (const [u, v] of [[0.22, 0.45], [0.42, 0.48], [0.68, 0.42], [0.74, 0.42]]) { const [x, y, z] = R(u, v); p.cyl(0.3, 0.3, 0.7, 10, VENT, x, y + 0.3, z); }
}
