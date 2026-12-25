// The bronze in the mirror pool of the Botanical garden: a woman in a long dress who pours water from a jar on her shoulder. The place is real,
// off the aerial photo of 2025: on the middle line, 7 m from the far end. The figure is our own; about 1.2 m tall, looking down the pool to the gate.
import { KIND, paint } from '../../core/landmark-kit.js';

export const NAIAD = { x: -945.7, z: 2732.6, rot: -2.2 };
const BRONZE = paint('#7ba394', KIND.bronze + 64), STONE = paint('#6d6a62', 'granite');

export function buildNaiad(p, drop) {
  p.cyl(0.3, 0.36, drop + 0.14, 9, STONE, 0, (0.14 - drop) / 2, 0);
  const f = p.figure(0.68, 0, 0.12, 0, BRONZE);
  // [x, y, z, half width, half depth]: the hem, the knees, the weight on her right hip, waist, chest, neck
  f.loft([[0, 0.02, 0, 0.21, 0.19], [0, 0.12, 0, 0.18, 0.165], [0.01, 0.48, 0.03, 0.155, 0.145], [-0.02, 0.8, 0.01, 0.175, 0.14], [-0.025, 0.95, 0, 0.17, 0.13], [-0.01, 1.12, 0, 0.12, 0.095],
    [0, 1.28, 0.015, 0.15, 0.11], [0.005, 1.4, 0, 0.165, 0.085], [0.005, 1.46, 0, 0.08, 0.06], [0.01, 1.56, 0.01, 0.045, 0.045]], 'z');
  for (let i = 0; i < 9; i++) { // folds of the dress
    const a = (i / 9) * Math.PI * 2 + 0.2, s = Math.sin(a), c = Math.cos(a);
    f.limb([-0.02 + s * 0.14, 0.84, c * 0.11], [s * 0.2, 0.03, c * 0.18], 0.014, 0.024);
  }
  f.ball(0.095, 0.015, 1.65, 0.02); f.ball(0.055, 0.01, 1.7, -0.085); // head and knotted hair
  f.limb([0.165, 1.4, 0], [0.29, 1.58, 0.05], 0.045, 0.036); f.limb([0.29, 1.58, 0.05], [0.2, 1.74, 0.12], 0.036, 0.026); // her left arm, up round the jar
  f.limb([-0.155, 1.4, 0], [-0.24, 1.14, 0.02], 0.045, 0.036); f.limb([-0.24, 1.14, 0.02], [-0.17, 0.95, 0.13], 0.036, 0.026); // the other hand on her hip
  f.loft([[0.2, 1.52, -0.13, 0.05, 0.05], [0.2, 1.57, -0.08, 0.1, 0.1], [0.2, 1.65, 0.02, 0.105, 0.105], [0.2, 1.72, 0.11, 0.05, 0.05], [0.2, 1.75, 0.15, 0.065, 0.065]], 'x'); // the jar, mouth forward
}
