// Gives houses the doors that OpenStreetMap knows on their walls (pipeline/entrances.py); where nobody has mapped any, some are set by hand.
import MAPPED from './entrances.json';

const NEAR = 0.8; // m between a mapped door and the wall
// [x, z] on a wall. Guesses, because nobody has mapped these: in the middle of the wall towards the street or the path, which the city's aerial photo of 2025 shows.
const BY_HAND = [
  [849.9, 2009.6], [1158.4, 1967.2], [1169.6, 1986.0], // Gibraltargatan and Meijerbergsgatan
  [776.0, 1739.0], [744.1, 1759.1], [659.5, 1581.6], [677.0, 1414.5], [693.6, 1403.7], // corners of the brick blocks in Nedre Johanneberg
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
    if (b.mh || x0 / 10 < west - reach || x0 / 10 > east + reach || -y0 / 10 < north - reach || -y0 / 10 > south + reach) continue;
    const own = [];
    for (let i = 0; i < doors.length; i += 2) if (b.r.some((r) => onWall(r, doors[i] * 10, -doors[i + 1] * 10))) own.push(doors[i], doors[i + 1]);
    if (own.length) b.doors = own;
  }
  return 0; // it sets no looks
}

/** Whether (x, y), in decimetres like the ring `r`, lies on one of its walls. */
function onWall(r, x, y) {
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l2 = dx * dx + dy * dy;
    if (!l2) continue;
    const m = Math.min(1, Math.max(0, ((x - r[i]) * dx + (y - r[i + 1]) * dy) / l2));
    if (Math.hypot(r[i] + dx * m - x, r[i + 1] + dy * m - y) < NEAR * 10) return true;
  }
  return false;
}
