// Gives houses the doors that OpenStreetMap knows on their walls (pipeline/entrances.py); where nobody has mapped any, some are set by hand.
import MAPPED from './entrances-mapped.js';

const NEAR = 0.8; // m between a mapped door and the wall
const SHORT = 5; // m of wall: a shorter one often has no room for a door. A house whose doors all are in such walls keeps the ones it had.
const NO_HOUSE = new Set(['roof', 'garage', 'shed', 'service']); // these have doors or openings of their own kind
// [x, z] on a wall. Guesses, because nobody has mapped these: in the middle of the wall towards the street or the path, which the city's aerial photo of 2025 shows.
const BY_HAND = [
  [848.7, 2007.0], [1158.4, 1967.2], [1169.6, 1986.0], // Gibraltargatan and Meijerbergsgatan
  [776.0, 1739.0], [744.1, 1759.1], [659.5, 1581.6], [677.0, 1414.5], [744.0, 1447.5], [747.6, 1426.0], [684.5, 1402.0], // brick blocks in Nedre Johanneberg
  [551.6, 1800.2], [575.5, 1787.3], [627.8, 1770.2], // physics and the low wing behind it
  [621.1, 2266.7], [662.1, 2362.2], // the glazed passage through the school of architecture
  [1130.1, 2271.5], [1126.5, 2258.5], // the pavilions by the roundabout on Eklandagatan
];

export const LOOKS = {};
export function settle(buildings) {
  const doors = [...Object.values(MAPPED).flat().map((v) => v / 10), ...BY_HAND.flat()];
  let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
  for (let i = 0; i < doors.length; i += 2) { west = Math.min(west, doors[i]); east = Math.max(east, doors[i]); north = Math.min(north, doors[i + 1]); south = Math.max(south, doors[i + 1]); }
  for (const b of buildings) {
    const [x0, y0] = b.r[0], reach = 200; // no house is longer than that
    if (b.mh || NO_HOUSE.has(b.c) || x0 / 10 < west - reach || x0 / 10 > east + reach || -y0 / 10 < north - reach || -y0 / 10 > south + reach) continue;
    const own = [];
    let room = 0; // the longest wall with a door
    for (let i = 0; i < doors.length; i += 2) {
      const L = Math.max(...b.r.map((r) => wallAt(r, doors[i] * 10, -doors[i + 1] * 10)));
      if (L) { own.push(doors[i], doors[i + 1]); room = Math.max(room, L); }
    }
    if (room >= SHORT) b.doors = own;
  }
  return 0; // it sets no looks
}

/** Metres of the longest wall of the ring `r` that (x, y) lies on, 0 if on none; both in decimetres. */
function wallAt(r, x, y) {
  let best = 0;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l2 = dx * dx + dy * dy;
    if (!l2) continue;
    const m = Math.min(1, Math.max(0, ((x - r[i]) * dx + (y - r[i + 1]) * dy) / l2));
    if (Math.hypot(r[i] + dx * m - x, r[i + 1] + dy * m - y) < NEAR * 10) best = Math.max(best, Math.sqrt(l2) / 10);
  }
  return best;
}
