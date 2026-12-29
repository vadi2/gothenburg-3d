// The extensions of houses between Kålltorp and Utby; most are off pipeline/far/east-edge.json (T68).
// Outline, height (2.2 m where the survey gives less) and nearly every colour of a roof are measured. The walls are a guess: white, unless grimmered-annexes.js knows those of the house.
export const LOOKS = {}; // no looks of its own

const [X0, Z0, X1, Z1] = [3759, -2538, 5000, 4000]; // m, the box of that list

/** Gives them a plain roof in place of one sunk behind a white rim. Runs before grimmered-annexes.js, which dresses them. Returns how many it found. */
export function settle(buildings) {
  let n = 0;
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (b.c !== 'annexe' || b.look || b.rs || x < X0 || x > X1 || z < Z0 || z > Z1) continue;
    b.rs = b.ro === 'pitched' ? 'gabled' : 'flat';
    n++;
  }
  return n;
}
