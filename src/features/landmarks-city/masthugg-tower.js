// Masthuggskyrkan's tower (Sigfrid Ericson, 1914): a heavy brick shaft, and on it a tall stepped hood of dark copper with a bell-shaped
// turret on each corner, a clock under a gable on each side, and a dome like a pointed bullet with a ball, a cross and a gilded cock.
// Proportions read off photographs of the whole tower and of its top from below.
import { C, paint } from '../../core/landmark-kit.js';

const HOOD = paint('#4a5557', 'copper'), LEDGE = '#394143', FACE = '#20262a', BALL = paint('#6d8a7a', 'copper'), LIGHT = paint('#c9bda6', 'ochre');
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function buildMasthuggTower(THREE, p, b, cx, cz, PANE) {
  const sq = (h, x = cx, z = cz) => [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]];
  const stack = (l, hex, x, z) => { for (let i = 0; i + 1 < l.length; i++) p.walls(sq(l[i][0], x, z), l[i][1], l[i + 1][1], hex, sq(l[i + 1][0], x, z)); };
  const W = 5.7, B = 36.5; // half width under the hood, top of the brick
  p.walls(sq(6.55), b, 3, C.rubbleDark); p.walls(sq(6.55), 3, 3.25, C.graniteDark, sq(6.3)); // sloping top sheds the rain
  p.walls(sq(6.25), 1.2, B - 2.6, C.brick, sq(W));
  for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // corners run up past the clocks and carry the turrets
    const x = cx + i * (W - 1.5), z = cz + k * (W - 1.5);
    p.walls(sq(1.5, x, z), B - 2.7, B - 0.2, C.brick); p.walls(sq(1.62, x, z), B - 0.2, B + 0.05, C.brickDark); p.walls(sq(1.72, x, z), B + 0.05, B + 0.2, LEDGE);
    stack([[1.62, B + 0.2], [1.6, B + 0.7], [1.42, B + 1.5], [1.08, B + 2.3], [0.9, B + 3], [0.95, B + 3.5]], HOOD, x, z);
    p.walls(sq(1.2, x, z), B + 3.5, B + 3.75, LEDGE); stack([[0.98, B + 3.75], [0.96, B + 4.4], [0.78, B + 5.1], [0.42, B + 5.6], [0.1, B + 5.9]], HOOD, x, z);
    p.cyl(0.05, 0.06, 1.9, 5, LEDGE, x, B + 6.8, z); p.box(1.6, 0.06, 0.06, LEDGE, x, B + 6.7, z);
    for (const [u, v] of [[-0.8, 6.7], [0.8, 6.7], [0, 7.8]]) p.ball(0.17, BALL, x + u, B + v, z);
    p.walls(sq(0.34, cx + i * 3.8, cz + k * 3.8), B + 7.3, B + 9, HOOD); p.walls(sq(0.42, cx + i * 3.8, cz + k * 3.8), B + 9, B + 10.4, HOOD, sq(0.03, cx + i * 3.8, cz + k * 3.8));
  }
  // The hood, storey by storey, each a little narrower, with a ledge between; the dome curves in to a point.
  p.walls(sq(W - 0.55), B - 2.6, B + 0.2, HOOD); p.walls(sq(W + 0.12), B - 2.75, B - 2.5, C.brickDark); p.walls(sq(W - 0.2), B + 0.2, B + 0.4, LEDGE);
  p.walls(sq(4.75), B + 0.4, B + 3.6, HOOD, sq(4.35)); p.walls(sq(4.6), B + 3.6, B + 3.8, LEDGE);
  p.walls(sq(4.3), B + 3.8, B + 7.6, HOOD, sq(4.0)); p.walls(sq(4.2), B + 7.6, B + 7.8, LEDGE);
  p.walls(sq(3.7), B + 7.8, B + 10.7, HOOD, sq(3.65)); p.walls(sq(4.15), B + 10.7, B + 10.95, LEDGE);
  const DOME = [[4.05, 0], [3.97, 1.2], [3.78, 2.6], [3.45, 4.2], [2.98, 5.8], [2.35, 7.4], [1.55, 9], [0.8, 10.3], [0.22, 11.2]].map(([h, y]) => [h, B + 10.95 + y]);
  stack(DOME, HOOD, cx, cz);
  for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let n = 0; n + 1 < DOME.length; n++) p.limb([cx + i * DOME[n][0], DOME[n][1], cz + k * DOME[n][0]], [cx + i * DOME[n + 1][0], DOME[n + 1][1], cz + k * DOME[n + 1][0]], 0.07, 0.07, LEDGE, 4);
  const top = B + 22;
  p.add(new THREE.SphereGeometry(0.62, 12, 8), BALL, new THREE.Matrix4().makeTranslation(cx, top + 0.55, cz)); p.cyl(0.05, 0.09, 4.4, 6, LEDGE, cx, top + 3, cz);
  p.box(2.3, 0.09, 0.09, LEDGE, cx, top + 3.2, cz); for (const [u, v] of [[-1.15, 3.2], [1.15, 3.2], [0, 4.5]]) p.ball(0.26, BALL, cx + u, top + v, cz);
  // The cock: a body, a neck and a fanned tail in gold.
  p.box(0.85, 0.42, 0.14, C.gold, cx, top + 5.1, cz); p.limb([cx + 0.35, top + 5.2, cz], [cx + 0.6, top + 5.85, cz], 0.15, 0.09, C.gold, 5); p.limb([cx - 0.35, top + 5.1, cz], [cx - 0.75, top + 5.95, cz], 0.13, 0.2, C.gold, 5); p.limb([cx - 0.3, top + 5.2, cz], [cx - 0.4, top + 6, cz], 0.1, 0.14, C.gold, 5);

  for (const [nx, nz] of SIDES) {
    const P = (u, y, d) => [cx + nx * d + nz * u, y, cz + nz * d - nx * u], at = (u, d) => { const q = P(u, 0, d); return [q[0], q[2]]; };
    const tri = (hex, a, c, e) => p.tris([...a, ...c, ...e, ...a, ...e, ...c], hex);
    // Clock in a copper case under a gable, between the corners.
    const d = W + 0.02, y0 = B - 2.5, y1 = B + 0.5, box = (u0, u1, v0, v1, d0, d1, hex) => { const m = (d0 + d1) / 2, l = d1 - d0; p.box(nx ? l : u1 - u0, v1 - v0, nx ? u1 - u0 : l, hex, cx + nx * m + nz * (u0 + u1) / 2, (v0 + v1) / 2, cz + nz * m - nx * (u0 + u1) / 2); };
    box(-1.5, 1.5, y0, y1, W - 0.8, d, HOOD); box(-1.85, 1.85, y1, y1 + 0.18, W - 1, d + 0.2, LEDGE);
    tri(HOOD, P(-1.6, y1 + 0.18, d), P(1.6, y1 + 0.18, d), P(0, y1 + 1.9, d));
    for (const s of [-1, 1]) { const q = [P(s * 1.85, y1 + 0.18, d + 0.2), P(0, y1 + 2.15, d + 0.2), P(0, y1 + 2.15, W - 1.6), P(s * 1.85, y1 + 0.18, W - 1.6)]; tri(LEDGE, q[0], q[1], q[2]); tri(LEDGE, q[0], q[2], q[3]); }
    p.disc(1.32, C.gold, ...[P(0, 0, d)[0], B - 1.05, P(0, 0, d)[2]], nx, nz, 0.03); p.disc(1.24, FACE, P(0, 0, d)[0], B - 1.05, P(0, 0, d)[2], nx, nz, 0.05);
    const stroke = (a, r0, r1, w) => { const [s, c] = [Math.sin(a), Math.cos(a)], R = (r, k) => P(s * r + c * k, B - 1.05 + c * r - s * k, d + 0.08); tri(C.gold, R(r0, -w), R(r0, w), R(r1, w)); tri(C.gold, R(r0, -w), R(r1, w), R(r1, -w)); };
    for (let i = 0; i < 12; i++) stroke((i / 12) * Math.PI * 2, 0.86, 1.14, 0.045);
    stroke(4.55, -0.2, 0.95, 0.04); stroke(4.2, -0.15, 0.62, 0.06);
    // Below: two light rounds in the brick, a pair of small arched windows, a slit further down.
    const lean = (y) => W + ((6.25 - W) * (B - 2.6 - y)) / (B - 3.8);
    for (const u of [-2.7, 2.7]) p.disc(0.5, LIGHT, ...[at(u, lean(30.9))[0], 30.9, at(u, lean(30.9))[1]], nx, nz, 0.06);
    for (const u of [-1.6, 1.6]) { p.window(...at(u, lean(25)), nx, nz, 25, 1.15, 2.7, true, C.dark, 0.12, C.brickDark); box(u - 0.8, u + 0.8, 24.75, 24.95, lean(25), lean(25) + 0.22, C.granite); }
    p.window(...at(0, lean(14)), nx, nz, 13, 0.7, 2.2, true, PANE, 0.12, C.brickDark);
  }
}
