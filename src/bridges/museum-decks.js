// The ship museum at Packhuskajen: two floating decks with a gangway each from the quay, which a bike can ride on. Outlines and the ends of the
// gangways from the map, which calls the decks Ada I and Ada II; that they are flat and dark from the museum's own photo from the air
// (docs/reference/torget-library-kuggen.md). Heights are read off photos, about 0.3 m either way. Drawn by landmarks/museum-ships.js.
import { pointInRing } from '../core/geo.js';

// 1.1 m above the harbour, which is lowWater(0) = -1.55. Written out: low-water.js reads the list of ships, which reads this file.
export const DECK = -0.45;
const dm = (...p) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, p[2 * i + 1] / 10]);
export const DECK_A = dm(-3835, 2668, -3819, 2637, -3780, 2635, -3766, 2641, -3565, 2964, -3570, 2993, -3588, 3006, -3618, 3009, -3634, 2996, -3828, 2689);
export const DECK_B = dm(-4198, 2094, -4191, 2051, -4169, 2040, -4137, 2046, -3923, 2394, -3982, 2428, -3997, 2416, -4190, 2110);
export const HALF = 0.85;
/** From the quay to a deck: [e, n, y] at both ends. */
export const GANGWAYS = [[[-365.2, 253.9, 0.04], [-380.4, 263.8, DECK + 0.02]], [[-379.1, 230.3, 0.04], [-393.6, 239.3, DECK + 0.02]]];

// The water between the quay and the ships.
const BOX = [-470, -340, 190, 330], QUAY = [-380, 230.9], ALONG = [0.517, 0.856];
export function inMuseum(x, z) {
  const e = x, n = -z;
  return e > BOX[0] && e < BOX[1] && n > BOX[2] && n < BOX[3] && (e - QUAY[0]) * ALONG[1] - (n - QUAY[1]) * ALONG[0] < 0;
}

/** Height of the deck or gangway at (x, z), or null. */
export function museumFloor(x, z) {
  const e = x, n = -z;
  if (e < BOX[0] || e > BOX[1] || n < BOX[2] || n > BOX[3]) return null;
  for (const [a, b] of GANGWAYS) {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = ((e - a[0]) * dx + (n - a[1]) * dy) / (dx * dx + dy * dy);
    if (t >= 0 && t <= 1 && Math.hypot(e - a[0] - t * dx, n - a[1] - t * dy) < HALF) return a[2] + t * (b[2] - a[2]);
  }
  return pointInRing(e, n, DECK_A_FLAT) || pointInRing(e, n, DECK_B_FLAT) ? DECK : null;
}
const DECK_A_FLAT = DECK_A.flat(), DECK_B_FLAT = DECK_B.flat();

/** The café's tables (made up): e, n; their chairs stand along the deck, which runs at ALONG_DECK (radians, east to north). For yard-cafes.js. */
export const TABLES = [[-374.6, 278.1], [-372.4, 281.7], [-370.2, 285.3], [-368, 288.9], [-365.8, 292.5], [-371.4, 276.6], [-369, 280.6], [-366.6, 284.6], [-364.2, 288.6], [-361.6, 293.4]];
export const ALONG_DECK = Math.atan2(297.4 - 263.6, -357 + 377.4);
