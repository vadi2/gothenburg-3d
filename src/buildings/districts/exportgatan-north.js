// The works by Exportgatan north of exportgatan.js, x 1440 to 2000, z -5152 to -4440 (T74). What is not named here gets its look from there: hallOf().
// Outlines and eaves: pipeline/far/exportgatan-north-houses.json, by western_villas.py. Roofs are the colours of the city's aerial photo of 2025; the walls are a guess. docs/reference/exportgatan.md.
import { PLAIN } from '../styles.js';
import { DECK, floorsOf, pinDecks } from './backa.js';
import { brick, hall, office, ridged } from './backa-works.js';
import { nameLooks, settleHouses } from './settle.js';
import { DECKS } from '../../yards/far/exportgatan-north.js';

const CLOTH = '#e8ebe9', PALE = '#c3c8c8', GREY = '#a4acb0', BRICK = '#8d6a58', RED = '#a5644a';
const canopy = (x, z, roof) => [x, z, { style: PLAIN, plain: 1, walls: ['#8f959a'], roof: 'flat', noPlant: 1 }, 0, 0, roof];

/** Those that the photo shows to be something of their own; [x, z]: the middle of the house. */
export const { LOOKS, named: HOUSES } = nameLooks('exportgatanNorth', [
  // Offices: a small tower and a long house before the great works in the west, the wide low one by the car park, the houses round the yard at the main crossing.
  // The wide low one: three wings under pale green sheet and a flat one in the east, round a garden
  office(1718, -4817, '#b9b2a4', '#687880', 3), office(1695, -4758, '#8d9599', '#77858c', 3), brick(1789.5, -4916, '#c8cfcb', { wings: 1, pitch: 0.22 }), office(1806.5, -4920.3, BRICK, '#4b5257', 1, { brick: 1, noPlant: 1 }), office(1692, -4610, BRICK, '#788088', 3, { brick: 1 }), office(1657, -4634, BRICK, '#708088', 1, { brick: 1 }),
  office(1629, -4515, RED, '#788088', 3, { brick: 1 }), office(1650, -4501, RED, '#707880', 3, { brick: 1 }),
  office(1585, -4519, PALE, '#a8b8b8', 3), office(1654, -4476, '#b9b2a4', '#788890', 4), office(1886, -4486, '#a59f94', '#7f8890', 2), office(1915, -4481, '#a59f94', '#7f8890', 2), office(1881, -4459.5, '#a59f94', '#7f8890', 1), office(1909.6, -4454.7, '#a59f94', '#7f8890', 1), office(1877, -4863, '#d9dad6', '#708088', 1),
  // The hall with solar cells from end to end on its southern wing
  hall(1650, -5039, GREY, { solar: { at: [[1608, -5030, 1641, -5032.6, 33]] } }, '#687888'),
  // White cloth over a frame, at the southern foot of the great works
  ridged(1522, -4752, CLOTH, CLOTH, { pitch: 0.25, eaves: 0.05 }),
  // Roofs on posts: over cars before the offices, over a yard and at the corner
  canopy(1598, -4477, '#96623c'), canopy(1710, -4497, '#a3a392'), canopy(1743, -4704, '#e2e5e3'),
  [1543.2, -4542.5, DECK],
]);

/** The parking deck, as in backa.js. */
export const FLOORS = floorsOf(DECKS);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  pinDecks(buildings, FLOORS);
  return found;
}
