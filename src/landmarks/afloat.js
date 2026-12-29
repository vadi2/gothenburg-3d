// The map has ships as buildings, on islands cut out of the river, with footways on board. This clears all that away.
// The build does the same before it works out the bridges (vite.config.js), so no three.js or ctx here.
import { pointInRing, ringBounds } from '../core/geo.js';
import { isShip } from './ships.js';

/** Moored ships that landmarks-river.js models by itself: middle in metres, east and north. */
export const VIKING = { e: -86.5, n: 616 }, EIRA = { e: -612.2, n: -202.6 };

/** Ships that the map still has but that have left: the hotel ship Astoria was towed from Gullbergskajen to Sundsvall in September 2017.
 *  Kalmarsund is on none of the aerial photos of 2021, 2023 and 2025. */
const LEFT = new Set(['Astoria', 'Kalmarsund']);

/** Ships that lie elsewhere than the map has them, with their outline there, off the aerial photos of 2023 and 2025: the patrol boat is outside the monitor Sölve. */
const MOVED = { 'HMS Hugin': [-4268, 2015, -4290, 1997, -4341, 1949, -4425, 1836, -4483, 1729, -4455, 1702, -4389, 1788, -4318, 1890, -4279, 1953] };

/** Middles (decimetres, east and north) of all that floats: islands of the map there are no land. */
export function moorings(buildings) {
  const at = [VIKING, EIRA].map(({ e, n }) => [e * 10, n * 10]);
  for (const b of buildings) if (isShip(b)) at.push(middle(b));
  return at;
}

function middle({ r: [p] }) {
  let x = 0, y = 0;
  for (let k = 0; k < p.length; k += 2) { x += p[k]; y += p[k + 1]; }
  return [(2 * x) / p.length, (2 * y) / p.length];
}

// Raised steps and decks that a landmark brings with it, as [x, y, reach] in map units (dm): without this they stood there twice, once as a bridge.
const MODELLED = [[-23580, -40504, 90], // the stair to Axelhuset, landmarks/axel-dahlstrom.js
  [-4010, 2320, 440]]; // the gangways of the ship museum, landmarks/museum-ships.js
const modelled = ({ p, br }) => !!br && MODELLED.some(([x, y, r]) => { for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] - x, p[i + 1] - y) > r) return false; return true; });

/** Takes ships and houseboats, the islands they lie on and the ways on board out of the layers. Returns the vessels, last one first. */
export function clearShips({ buildings, water, segments }) {
  const ships = [], left = [], at = moorings(buildings);
  for (let i = buildings.length - 1; i >= 0; i--) {
    const b = buildings[i];
    if (!LEFT.has(b.n) && !isShip(b)) continue;
    buildings.splice(i, 1);
    (LEFT.has(b.n) ? left : ships).push(b);
  }
  for (const w of water) if (w.r?.length > 1) w.r = w.r.filter((r, k) => !k || !at.some(([x, y]) => pointInRing(x, y, r)));
  // Footways and the destroyer's mine rails would become bridges through the hulls.
  const decks = [...ships, ...left].map((s) => ({ r: s.r[0], b: ringBounds(s.r[0]) }));
  const aboard = ({ p }) => decks.some(({ r, b }) => {
    if (p[0] < b.minx - 5 || p[0] > b.maxx + 5 || p[1] < b.minz - 5 || p[1] > b.maxz + 5) return false;
    for (let i = 2; i < p.length; i += 2) if (!pointInRing((p[i - 2] + p[i]) / 2, (p[i - 1] + p[i + 1]) / 2, r)) return false;
    return true;
  });
  for (let i = segments.length - 1; i >= 0; i--) if (aboard(segments[i]) || modelled(segments[i])) segments.splice(i, 1);
  return ships.map((b) => (MOVED[b.n] ? { ...b, r: [MOVED[b.n]] } : b));
}
