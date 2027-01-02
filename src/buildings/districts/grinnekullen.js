// Grinnekullen in the north of Tuve, beyond the city's own streets, from pipeline/far/grinnekullen.json (T73): twelve slabs at Arvesgärde (1964), five newer point blocks at Glöstorps Röseväg, homes of one storey
// round small courts at Hinnebäcksgatan, long terraces of two storeys at Grinnekullegatan (1972), and Tuve Ishall. Outlines and eaves are the city's survey, roofs and what stands on them its aerial photo of 2025.
// No photo from the street was found: walls, doors and windows are guesses by the kind of house. docs/reference/grinnekullen.md. x east and z south, m.
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { giveDoors } from './entrances.js';
import { COURTS } from './grinnekullen-courts.js';
import DOORS from './grinnekullen-doors.js';
import { SHEDS } from './grinnekullen-sheds.js';
import { keepDecks, settleHouses } from './settle.js';

// roof-works.js counts from the usual parapet's foot, 0.7 m below the edge; these roofs have almost none (`rim`), so what stands on them has walls of 0.62 m more
const RIM = 2.3, HIP = 0.24; // m of white sheet round the tiles of a slab; the part of the ridge that slopes at either end
/** The tiled roof in the middle of a slab whose box has the corners a, b (a long side) and c. */
function crown([ax, az], [bx, bz], [cx, cz], skin) {
  const L = Math.hypot(bx - ax, bz - az), W = Math.hypot(cx - bx, cz - bz), ux = (bx - ax) / L, uz = (bz - az) / L, vx = (cx - bx) / W, vz = (cz - bz) / W;
  const at = (u, v) => [ax + ux * u + vx * v, az + uz * u + vz * v], ends = RIM + 1.2;
  return { at: [...at(ends, RIM), ...at(L - ends, RIM), ...at(L - ends, W - RIM), ...at(ends, W - RIM)], skin, walls: 0.62, rise: 2.3, hip: HIP / 2 };
}
const RED = 'redTile', TAN = 'tanTile';
const SLABS = [ // the first one goes on beyond the edge of the map: its roof ends before that, and the last entry is the middle of the whole house
  [[-2593.3, -5146], [-2604, -5119.3], [-2618.9, -5125.3], RED, [-2601, -5148.3]], [[-2787.3, -5093.2], [-2766.3, -5144.9], [-2751.4, -5138.9], RED], [[-2654.3, -5117], [-2675.2, -5065.1], [-2690, -5071.1], RED],
  [[-2791.1, -5069.8], [-2812.1, -5018], [-2827, -5024.1], RED], [[-2695, -5057.9], [-2715.8, -5006.1], [-2730.8, -5012.1], RED], [[-2874.4, -4965], [-2853.4, -5016.8], [-2838.6, -5010.8], RED],
  [[-2767.1, -4951.3], [-2746.3, -5003.2], [-2731.3, -4997.2], RED], [[-2842.5, -4921.7], [-2821.6, -4973.5], [-2806.8, -4967.5], RED], [[-2807, -4887.4], [-2786.1, -4939.3], [-2771.3, -4933.3], RED],
  [[-2732.3, -4907.7], [-2753.2, -4856], [-2767.9, -4861.9], RED], [[-2719.5, -4858.5], [-2698.6, -4912.1], [-2683.4, -4906.1], TAN], [[-2668.6, -4855.6], [-2647.8, -4909.3], [-2632.5, -4903.4], TAN],
];
/** The look of a slab whose tiled roof stands back behind a flat rim, from three corners as for `crown`. */
export const tiledSlab = ([a, b, c, skin]) => ({ style: LAMELLA, walls: ['#d8cdb4'], plain: 1, roof: 'flat', cap: '#dfe3df', rim: 0.08, board: 0.3, deck: ['#d3d9d4'], stack: 0, noPlant: 1, balcony: { cols: ['#e4e6e2'], every: 2, from: 1, min: 40 }, works: [crown(a, b, c, skin)] });

const SHED = { style: WOOD, walls: ['#8b7a66'], blind: 1, roof: 'flat', cap: '#566067', rim: 0.08, board: 0.2, deck: ['#69747a'], stack: 0, noPlant: 1 };
const SCHOOL = { style: WOOD, walls: ['#b8793f'], plain: 1, roof: 'gabled', pitch: 0.4, tiles: 1, stack: 0 };
export const LOOKS = {
  ...Object.fromEntries(SLABS.map((s, i) => [`grinneSlab${i}`, tiledSlab(s)])),
  ...Object.fromEntries(COURTS.map(([, , works], i) => [`grinneCourt${i}`, { style: LAMELLA, walls: ['#8f6a55'], brick: 1, plain: 1, hall: 1, roof: 'flat', cap: '#4f575c', rim: 0.08, board: 0.35, deck: ['#5b6970'], stack: 0, noPlant: 1, works }])),
  grinnePoint: { style: MODERN, walls: ['#e4e5e1'], roof: 'flat', cap: '#eceeec', deck: ['#5d6870'], stack: 0, noPlant: 1, fresh: 1 },
  grinneRowA: { style: WOOD, walls: ['#b9b3a4'], plain: 1, roof: 'gabled', pitch: 0.09, sheet: '#5a676e', stack: 0 },
  grinneRowB: { style: WOOD, walls: ['#a3563f'], plain: 1, roof: 'gabled', pitch: 0.09, sheet: '#556268', stack: 0 },
  grinneShed: SHED,
  ...Object.fromEntries(SHEDS.map(([, , works], i) => [`grinneShed${i}`, { ...SHED, works }])),
  grinneDeck: { style: MODERN, walls: ['#b9bbb6'], blind: 1, roof: 'flat', cap: '#d9dbd7', deck: ['#6a5528'], stack: 0, noPlant: 1 }, // cars under a roof of sedum
  grinneIce: { style: INDUSTRY, walls: ['#c3c8c9'], hall: 1, roof: 'gabled', pitch: 0.08, sheet: '#7f8b93', stack: 0 },
  grinneIceSide: { style: INDUSTRY, walls: ['#aab2b5'], hall: 1, roof: 'flat', cap: '#6b767c', deck: ['#59646b'], stack: 0 },
  grinneSchool: SCHOOL,
  grinneSchoolSolar: { ...SCHOOL, solar: { parts: [[-1, 0, 0.16, 0.33, 0.15, 0.8], [-1, 0, 0.43, 0.6, 0.15, 0.8], [-1, 0, 0.65, 0.95, 0.1, 0.55], [1, 0, 0.07, 0.31, 0.15, 0.8], [1, 0, 0.38, 0.62, 0.12, 0.7], [1, 0, 0.64, 0.94, 0.15, 0.8]] } }, // as on the photo
};

const middle = ([a, b, c], i) => (a[i] + c[i]) / 2;
const HOUSES = [
  ...SLABS.map((s, i) => [...(s[4] ?? [middle(s, 0), middle(s, 1)]), `grinneSlab${i}`]),
  ...COURTS.map(([x, z], i) => [x, z, `grinneCourt${i}`]), ...SHEDS.map(([x, z], i) => [x, z, `grinneShed${i}`]),
  [-2983.9, -5074.7, 'grinnePoint'], [-2952.8, -5112.4, 'grinnePoint'], [-2908.5, -5113.6, 'grinnePoint'], [-3022.8, -5057.7, 'grinnePoint'], [-2972.7, -5037.7, 'grinnePoint'], [-2928.5, -5078.6, 'grinneDeck'],
  [-3152.8, -4640.6, 'grinneIce'], [-3128.1, -4647.7, 'grinneIceSide'], [-3124.3, -4665.7, 'grinneIceSide'], [-2807.5, -4720.6, 'grinneSchool'], [-2770.8, -4724.0, 'grinneSchoolSolar'],
];

/** Comes before westernVillas, which gives all the others the shape of their roofs. */
export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  const [x0, z0, x1, z1] = [-4000, -5152, -2600, -4250];
  for (const b of buildings) {
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (x < x0 || x > x1 || z < z0 || z > z1 || b.words === undefined || b.mh || b.look) continue;
    if (b.c === 'terrace') { b.look = Math.round(z / 90) % 2 ? 'grinneRowA' : 'grinneRowB'; b.rs = 'gabled'; b.gables = b.words; found++; }
    else if (b.c === 'annexe' && b.words === 'flat') { b.look = 'grinneShed'; b.rs = 'flat'; found++; }
  }
  keepDecks(buildings, LOOKS, /^grinne/);
  giveDoors(buildings, DOORS, 'pathDoors', { low: 26, short: 3 }); // as pipeline/far_doors.py chose them
  return found;
}
