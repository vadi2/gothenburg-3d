// The four small pavilions on the quay in front of Stora Tullhuset: grey upright boards under a white pyramid with a small raised box on its tip.
// Outlines from the map, height and looks from photos taken across the river; those don't show the doors, so the plain double doors towards the quay's middle are a guess.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';

const BOARDS = paint('#8e9496', 'wood'), STRIP = paint('#7c8285', 0), DOOR = paint('#5b6164', 0), ROOF = paint('#d3d7d7', 'copper'), FOOT = paint('#6f6f6b', 'step');
const FIRST = [-452.8, -94.1], EAVES = 2.9, TIP = 4.6;
const RINGS = [
  [[-447.7, -95.1], [-454.2, -99.2], [-458, -93.1], [-451.4, -89]],
  [[-454, -84.9], [-460.5, -88.8], [-464.3, -82.6], [-457.8, -78.6]],
  [[-478.8, -46.5], [-484.8, -50.2], [-488.8, -43.9], [-482.7, -40.1]],
  [[-489.4, -30], [-485.3, -36.1], [-491.5, -40.1], [-495.6, -33.8]],
];

export default [
  { name: 'Packhuskajen, pavilions', at: FIRST, also: [[-459.1, -83.7], [-483.8, -45.2], [-490.4, -35]], origin: FIRST, heading: 0, door: [0, 6], fine: true, build },
];

function build(p, f, drop, ground) {
  for (const world of RINGS) {
    const ring = world.map(([x, z]) => [x - FIRST[0], z - FIRST[1]]), mid = [0, 1].map((k) => ring.reduce((sum, q) => sum + q[k], 0) / 4);
    pavilion(f, ring, mid, ground(...mid));
  }
}

function pavilion(f, ring, [mx, mz], y) {
  const eaves = y + EAVES, tip = y + TIP, toward = (r) => ring.map(([x, z]) => [mx + (x - mx) * r, mz + (z - mz) * r]);
  f.band(ring, y - 0.5, y + 0.2, 0.04, FOOT); f.walls(ring, y, eaves, BOARDS);
  for (const e of edges(ring)) {
    const n = Math.round(e.len / 0.3);
    for (let i = 1; i < n; i++) f.fine.block(...at(e, (e.len * i) / n), ...e.n, 0.05, y + 0.2, eaves, 0.03, STRIP);
  }
  const front = edges(ring).reduce((a, b) => (b.n[0] > a.n[0] ? b : a));
  for (const s of [-1, 1]) f.block(...at(front, front.len / 2 + s * 0.62), ...front.n, 1.2, y + 0.05, y + 2.3, 0.06, DOOR);

  const out = toward(1.07), box = toward(0.13);
  f.walls(out, eaves - 0.16, eaves, ROOF);
  for (const [k, q] of out.entries()) {
    const r = out[(k + 1) % 4], up = [q[0] + r[0] - 2 * mx, 9, q[1] + r[1] - 2 * mz];
    f.tri(ROOF, [q[0], eaves, q[1]], [r[0], eaves, r[1]], [mx, tip, mz], up);
    f.quad(DOOR, [q[0], eaves - 0.16, q[1]], [r[0], eaves - 0.16, r[1]], [mx, eaves - 0.16, mz], [mx, eaves - 0.16, mz], [0, -1, 0]);
  }
  f.walls(box, tip - 0.4, tip + 0.3, ROOF); f.quad(ROOF, ...box.map(([x, z]) => [x, tip + 0.3, z]), [0, 1, 0]);
}
