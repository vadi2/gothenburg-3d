// Landala Egnahem, 1913 to 1922, after Carl Westman's drawings: dark brown boards, red pantiles, white small-paned windows, by turns straight
// and broken gable roofs with dormers, on a hill of pines. From docs/reference/chalmers-and-guldheden.md.
import { inside } from '../shapes.js';
import { WOOD } from '../styles.js';

const BROWNS = ['#4f3a31', '#47342c', '#553f34', '#4b3b34'], TILES = ['#c0714c', '#b86845', '#a9604a'];
const own = { style: WOOD, walls: BROWNS, pitch: 1.05, dormers: 1 };

export const LOOKS = {
  egnahem: { ...own, roof: 'gabled' },
  // The scouts' lodge of 1979 below the hill, now a preschool.
  scoutLodge: { style: WOOD, walls: ['#54433a'], roof: 'gabled', pitch: 0.58 },
};

// The hill, corners in metres east and north.
const HILL = [250, -2170, 440, -2165, 480, -2225, 530, -2310, 600, -2415, 480, -2485, 425, -2440, 325, -2375, 275, -2290];
const HOMES = new Set(['detached', 'house', 'terrace', 'semidetached_house']), SHEDS = new Set(['shed', 'garage', 'garages']);

/** Sets look, height and tiles of the houses on the hill, and the colours of their sheds. Returns how many houses were found. */
export function settle(buildings, chance) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh || b.look || !inside(HILL, b.r[0][0] / 10, b.r[0][1] / 10)) continue;
    const tile = TILES[Math.floor(chance(b) * TILES.length)];
    if (SHEDS.has(b.c)) { b.fc = '#5d4336'; b.rc = tile; continue; }
    if (!HOMES.has(b.c)) continue;
    b.look = 'egnahem'; b.rc = tile; found++;
    b.h = b.h < 60 ? 48 : 90; // one floor and an attic; Skjutbanegatan's houses for four families stand higher on their stone
    if (b.h < 60) b.g = 1; // up to the eaves, not to the ridge
  }
  return found;
}
