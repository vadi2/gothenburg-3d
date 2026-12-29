// "Våren" (Spring) by Erik Grate, 1951, on Torpa's square (T67): a woman of bronze on a plinth of pale granite. Where: src/yards/kaggeledstorget.js. The size is
// read off a photo (docs/reference/vastra-torpa.md); the figure is one of those the game has, not a likeness of Grate's.
import { SPRING } from '../../yards/kaggeledstorget.js';

const HIGH = 0.95, HALF = 0.24;
/** The bronze: [name in statues.bin, places]. */
export const SPRING_BRONZE = ['bather', [{ k: 0.8, y: HIGH, z: 0 }]];

export function addSpring({ site, solid }) {
  const [x, z] = SPRING.at;
  return site('Våren', x, z, SPRING.turn, solid(x, z, 0.36, 4), (p) => {
    const base = p.ground(0, 0);
    for (const [half, y0, y1, hex] of [[HALF + 0.08, -0.3, 0.12, '#a5a196'], [HALF, 0.12, HIGH - 0.01, '#bdb8ab'], [HALF - 0.05, HIGH - 0.01, HIGH, '#4b4f45']]) p.block(-half, half, base + y0, base + y1, -half, half, hex);
  });
}
