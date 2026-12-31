// Mother Svea on the roof of Sveahuset: a crowned woman seated in a long gown, her right arm raised, a lion on one side and a tall shield on the other, all of pale stone.
// After photographs from the street in the national register (docs/reference/lilla-torget.md); her back, and what lies behind the shield, are guesses.
import { paint } from '../../core/landmark-kit.js';
import { onto } from './corner-turrets.js';

const STONE = paint('#b4b6b4', 'smooth'), SHADE = paint('#9a9d9c', 'smooth');

/** The group stands on height `y` at (x, z) and looks along `n`. It is about 4.4 m wide and 3.6 m high. */
export function motherSvea(p, x, y, z, n) {
  const on = onto(x, z, n), P = (u, v, d) => on(u, y + v, d); // u < 0: to the left for whoever looks at her
  const limb = (a, b, ra, rb, hex = STONE, sides = 8) => p.limb(P(...a), P(...b), ra, rb, hex, sides), ball = (r, u, v, d, hex = STONE) => p.ball(r, hex, ...P(u, v, d));
  p.cyl(1.9, 2.15, 0.35, 10, SHADE, ...P(0.1, 0.17, -0.1)); limb([0.1, 0.3, -0.4], [0.1, 1.35, -0.4], 0.85, 0.7, SHADE);
  // The gown: from the lap over the knees to the feet, in folds.
  for (const s of [-1, 1]) { limb([s * 0.2, 1.5, -0.1], [s * 0.36, 1.45, 0.62], 0.36, 0.3); ball(0.31, s * 0.36, 1.44, 0.62); limb([s * 0.36, 1.45, 0.6], [s * 0.42, 0.3, 0.85], 0.3, 0.44); }
  for (let i = -3; i <= 3; i++) limb([i * 0.12, 1.4, 0.72 - Math.abs(i) * 0.02], [i * 0.19, 0.3, 1.16 - Math.abs(i) * 0.06], 0.07, 0.12, i % 2 ? SHADE : STONE, 5);
  // Body, shoulders, neck, head with hair on the shoulders, and the crown.
  limb([0, 1.4, -0.15], [0, 2.05, -0.12], 0.42, 0.3); limb([0, 2, -0.12], [0, 2.55, -0.1], 0.3, 0.37); ball(0.36, 0, 2.52, -0.1);
  for (const s of [-1, 1]) { ball(0.17, s * 0.36, 2.6, -0.1); ball(0.15, s * 0.14, 2.42, 0.14); limb([s * 0.17, 3.05, -0.16], [s * 0.26, 2.5, -0.2], 0.12, 0.09, SHADE, 6); }
  limb([0, 2.65, -0.08], [0, 2.95, -0.05], 0.13, 0.12); ball(0.23, 0, 3.08, -0.02); ball(0.24, 0, 3.12, -0.11, SHADE);
  p.cyl(0.24, 0.2, 0.14, 10, STONE, ...P(0, 3.3, -0.06)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; limb([Math.cos(a) * 0.21, 3.34, -0.06 + Math.sin(a) * 0.21], [Math.cos(a) * 0.23, 3.5, -0.06 + Math.sin(a) * 0.23], 0.05, 0.02, STONE, 4); }
  // The right arm raised, the left one along the top of the shield.
  limb([-0.38, 2.6, -0.08], [-0.85, 2.62, 0.12], 0.15, 0.12); ball(0.12, -0.85, 2.62, 0.12); limb([-0.85, 2.62, 0.12], [-1.2, 3.08, 0.3], 0.11, 0.07); ball(0.09, -1.23, 3.14, 0.32);
  limb([-0.8, 2.58, 0.1], [-0.6, 1.9, -0.1], 0.13, 0.22, SHADE, 6); limb([0.38, 2.58, -0.08], [0.82, 2.35, 0.1], 0.15, 0.12); ball(0.12, 0.82, 2.35, 0.1); limb([0.82, 2.35, 0.1], [1.2, 2.4, 0.3], 0.11, 0.08);
  limb([0.2, 2.3, -0.4], [0.5, 0.5, -0.8], 0.35, 0.7, SHADE);
  // The shield leans on her, and wreaths and arms lie beyond it.
  limb([1.25, 0.35, 0.42], [1.25, 0.35, 0.3], 0.5, 0.5, SHADE, 12); limb([1.12, 1.45, 0.42], [1.12, 1.45, 0.26], 0.78, 0.78, STONE, 14); limb([1.12, 1.45, 0.5], [1.12, 1.45, 0.4], 0.6, 0.6, SHADE, 14);
  p.disc(0.6, SHADE, ...P(1.12, 1.45, 0.5), ...n, 0.005); p.disc(0.78, STONE, ...P(1.12, 1.45, 0.42), ...n, 0.005); for (const [u, v] of [[1.12, 1.72], [0.9, 1.3], [1.34, 1.3]]) ball(0.13, u, v, 0.48);
  for (const [u, v, r] of [[1.9, 0.5, 0.34], [1.75, 0.95, 0.24], [2.1, 0.75, 0.2]]) ball(r, u, v, 0.05, SHADE); limb([1.55, 0.5, -0.1], [2.15, 1.5, -0.1], 0.06, 0.04, STONE, 5);
  // The lion lies behind her, its head and paws towards the street.
  limb([-0.9, 0.75, -0.9], [-1.25, 0.85, 0.3], 0.45, 0.5); ball(0.46, -0.9, 0.72, -0.9); ball(0.62, -1.3, 1.12, 0.35, SHADE); ball(0.5, -1.3, 0.85, 0.5, SHADE); ball(0.36, -1.32, 1.25, 0.72);
  limb([-1.32, 1.14, 0.8], [-1.33, 1.08, 1.12], 0.23, 0.17); ball(0.17, -1.33, 1.08, 1.12); for (const s of [-1, 1]) { ball(0.1, -1.32 + s * 0.33, 1.55, 0.6); limb([-1.32 + s * 0.27, 0.6, 0.4], [-1.32 + s * 0.27, 0.44, 1.15], 0.18, 0.13); ball(0.16, -1.32 + s * 0.27, 0.43, 1.18); }
}
