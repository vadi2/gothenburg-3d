// Mölndal between Krokslätt and the motorway's far side, Bosgården, Bifrost and Gruvgatan: ground floors of the houses that would sink into the slope. What is measured and what is a guess: docs/reference/molndal-edge.md.
import FLOORS from './floors-molndal.js';
import { houseAt } from './settle.js';

export const LOOKS = {};

/** Floors, and a height for works in a bank; the looks come from molndal.js and south-edge.js. Returns 0: it finds no house that those did not. */
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < -15000 || x > 31000 || y > -24000 || b.mh) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) { b.floor = floor[2]; b.exact = !!floor[3]; b.h = floor[4] ?? b.h; }
  }
  return 0;
}
