// Landala Egnahem, 1913 to 1922, after Carl Westman's drawings: dark brown boards, red pantiles, white small-paned windows, by turns straight
// and broken gable roofs with dormers, on a hill of pines. From docs/reference/chalmers-and-guldheden.md.
import { inside } from '../shapes.js';
import { houseAt, settleHouses } from './settle.js';
import { LAMELLA, WOOD } from '../styles.js';
import { settleRoofs } from './landala-roofs.js';
import { settleTops } from './landala-tops.js';

const BROWNS = ['#66503f', '#5e4a3d', '#6b5444', '#625045'], SHED_WALLS = ['#5d4336', '#66503f', '#54463c', '#6f3a30'];
const TILES = '#d0a080'; // most roofs here in the aerial photo of 2025, for those that lie in the shade of trees in it
const own = { style: WOOD, walls: BROWNS, brick: 1, pitch: 1.05, clay: [0.76, 0.85] };
const asBuilt = { ...own, roof: 'gabled', dormers: 'gables', steep: 1, lights: 0, stack: 0 };
const inShade = (hex) => parseInt(hex.slice(1, 3), 16) < 0x70;

// The blocks of flats round green yards by the pond: three floors of smooth pale render on a foot of stone, low tiled roofs.
const flats = (wall) => ({ style: LAMELLA, walls: [wall], tiles: 1, roof: 'hipped', pitch: 0.5, foot: [0.9, '#8b8782'] });

export const LOOKS = {
  pondRing: { ...flats('#d9d1bb'), joined: [6.4, 0.5] }, pondWest: { ...flats('#d9d1bb'), joined: [6.4, 0.5] }, pondSouth: { ...flats('#dedbd0'), joined: [7.2, 0.5] },
  pondOne: { ...flats('#dedbd0'), joined: [7.5, 0.5], stack: 0 },
  // Dormers, chimneys and porches of each are in landala-roofs.js, for all but two (`egnahemWings`); `egnahemPorch`: the door is in the porch; `egnahemHigh`: Skjutbanegatan.
  egnahem: asBuilt,
  egnahemHigh: { ...asBuilt, loft: 1, shut: 1 },
  egnahemPorch: { ...asBuilt, shut: 1 },
  egnahemWings: { ...own, roof: 'gabled', dormers: 0 },
  // The two long rows of 1921: two floors, hipped.
  egnahemRow: { ...own, roof: 'hipped', pitch: 0.8, dormers: 0, stack: 0, lights: 0 },
  // The scouts' lodge of 1979 below the hill, now a preschool.
  scoutLodge: { style: WOOD, walls: ['#66564a'], brick: 1, roof: 'gabled', pitch: 0.58 },
};

// The hill, corners in metres east and north.
const HILL = [250, -2170, 440, -2165, 480, -2225, 530, -2310, 600, -2415, 480, -2485, 425, -2440, 325, -2375, 275, -2290];
const HOMES = new Set(['detached', 'house', 'terrace', 'semidetached_house']), SHEDS = new Set(['shed', 'garage', 'garages']);

const middle = (r) => { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; } return [2 * x / r.length, 2 * y / r.length]; };
/** How many corners two houses have in common, within half a metre. */
function shared(p, q) {
  let n = 0;
  if (Math.abs(p[0] - q[0]) < 400 && Math.abs(p[1] - q[1]) < 400) for (let i = 0; i < p.length; i += 2) for (let k = 0; k < q.length; k += 2) if (Math.hypot(p[i] - q[k], p[i + 1] - q[k + 1]) < 5) n++;
  return n;
}

const FLATS = [[537.8, 2504.8, 'scoutLodge'], [433.8, 2325, 'egnahemRow', 0, 0, '#c58a6a'], [491.5, 2331.8, 'egnahemRow', 0, 0, '#8f8560'], [293.9, 1995.7, 'pondRing', 0, 0, '#cc8a60', 3], [327.9, 2015.0, 'pondRing', 0, 0, '#7d5a4c', 3], [350.5, 2058.8, 'pondRing', 0, 0, '#c08a68', 3], [336.8, 2077.1, 'pondRing', 0, 0, '#c48560', 3], [316.1, 2086.8, 'pondRing', 0, 0, '#c89068', 3], [302.3, 2069.1, 'pondRing', 0, 0, '#c08a6c', 3], [296.0, 2051.4, 'pondRing', 0, 0, '#bb8b70', 3], [291.6, 2033.8, 'pondRing', 0, 0, '#c08c70', 3], [288.8, 2015.8, 'pondRing', 0, 0, '#c98a66', 3],
  // its three neighbours, cut in pipeline/blocks/landala.py
  [221.8, 1989.3, 'pondWest', 0, 0, '#a58a7c', 3], [215.9, 2007.6, 'pondWest', 0, 0, '#bd8064', 3], [215.5, 2026.3, 'pondWest', 0, 0, '#bd8b74', 3], [223.2, 2044.0, 'pondWest', 0, 0, '#c98c6c', 3], [240.2, 1988.0, 'pondWest', 0, 0, '#c08a76', 3], [257.1, 1992.5, 'pondWest', 0, 0, '#cc7f52', 3], [261.3, 2010.8, 'pondWest', 0, 0, '#b07f6b', 3], [256.6, 2033.2, 'pondWest', 0, 0, '#cb977c', 3],
  [230.4, 2074.9, 'pondSouth', 0, 0, '#c58c6e', 3], [237.7, 2095.4, 'pondSouth', 0, 0, '#c09384', 3], [250.8, 2116.6, 'pondSouth', 0, 0, '#c39584', 3], [266.4, 2115.2, 'pondSouth', 0, 0, '#c69c8e', 3], [274.4, 2111.5, 'pondSouth', 0, 0, '#d8a47c', 3], [285.7, 2099.6, 'pondSouth', 0, 0, '#d39a70', 3], [269.2, 2070.4, 'pondSouth', 0, 0, '#bb8f7a', 3],
  [320.6, 2142.8, 'pondOne', 0, 0, '#a08462', 3], [341.4, 2100.8, 'pondOne', 0, 0, '#bd9b8d', 3], [383.9, 2113.2, 'pondOne', 0, 0, '#a98872', 4], [358.2, 2157.1, 'pondOne', 0, 0, '#bd988a', 3]];
// Where the ground floor of those on the steepest ground begins, in metres: at the height of the yard, on a foot of stone. [x, z, y]
export const FLOORS = [[327.9, 2015.0, 70.1], [350.5, 2058.8, 71.6], [341.4, 2100.8, 74.6], [358.2, 2157.1, 74.7], [383.9, 2113.2, 72.3]];

/** Sets look, height and tiles of the houses on the hill, and the walls of their sheds, whose roofs keep the colour read off the photo. Returns how many houses were found. */
export function settle(buildings, chance) {
  const homes = [];
  settleHouses(buildings, FLATS, LOOKS);
  for (const b of buildings) { const floor = b.look?.startsWith('pond') && houseAt(FLOORS, b.r[0]); if (floor) b.floor = floor[2]; }
  settleTops(buildings);
  for (const b of buildings) {
    if (b.mh || b.look || !inside(HILL, b.r[0][0] / 10, b.r[0][1] / 10)) continue;
    if (SHEDS.has(b.c)) { b.fc = SHED_WALLS[Math.floor(chance(b) * SHED_WALLS.length)]; b.rc ??= TILES; continue; }
    if (!HOMES.has(b.c)) continue;
    b.look = 'egnahemWings'; b.gables = 'W'; b.attic = 1;
    if (!b.rc || inShade(b.rc)) b.rc = TILES; // the others keep the colour that was read off the photo
    if (!b.e) { b.h = 48; b.g = 1; } // one floor and an attic. Up to the eaves, not to the ridge
    homes.push(b);
  }
  // The two halves of a double house lie under one ridge and the same tiles.
  for (const a of homes) for (const b of homes) if (a !== b && shared(a.r[0], b.r[0]) > 1) {
    const [ax, ay] = middle(a.r[0]), [bx, by] = middle(b.r[0]), L = Math.hypot(bx - ax, by - ay) || 1;
    a.way ??= [(bx - ax) / L, (by - ay) / L];
    b.rc = a.rc;
    if (Math.abs(a.h - b.h) < 8) {
      const h = Math.round((a.h + b.h) / 2);
      for (const half of [a, b]) { half.h = h; if (half.e) half.e = h; } // `e` as well: it still counts as measured
    }
  }
  settleRoofs([...homes, ...buildings.filter((b) => b.look === 'egnahemRow')]);
  return homes.length;
}
