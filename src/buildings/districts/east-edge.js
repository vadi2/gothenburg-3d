// The sheds and extensions between Kålltorp and Utby. pipeline/far/east-edge.json adds most of them, all of the class `annexe`, whether they touch a house or not (T68).
// Outline, height and the colour of the roof are measured. Guesses: a roof whose shape nobody measured has a ridge if it stands apart and has the colour of tiles, else it is flat;
// and the walls, which are those of the house beside it, or of a shed.
import { boxMiddle } from './settle.js';
import { houseBeside } from './grimmered-annexes.js';

export const LOOKS = {}; // no looks of its own

const [X0, Z0, X1, Z1] = [3759, -2538, 5000, 4000]; // m, the box of that list
const TILES = 0.15, TALL = 45; // (red - blue) / 255 of a roof, from where it is tiles; and dm, higher than any shed
const tiled = (k) => k && (parseInt(k.slice(1, 3), 16) - parseInt(k.slice(5, 7), 16)) / 255 > TILES;

/** Runs before grimmered-annexes.js, which gives every annexe the walls of its house. Returns how many it found. */
export function settle(buildings) {
  const here = buildings.filter((b) => { const x = b.r[0][0] / 10, z = -b.r[0][1] / 10; return x > X0 && x < X1 && z > Z0 && z < Z1; });
  const annexes = here.filter((b) => b.c === 'annexe' && !b.look && !b.rs), homes = here.filter((b) => !['annexe', 'shed', 'garage'].includes(b.c));
  for (const b of annexes) {
    const apart = b.h < TALL && !houseBeside(b, ...boxMiddle(b.r[0]), homes);
    b.rs = b.ro === 'pitched' || (!b.ro && apart && tiled(b.k)) ? 'gabled' : 'flat';
    if (apart) b.c = 'shed';
  }
  return annexes.length;
}
