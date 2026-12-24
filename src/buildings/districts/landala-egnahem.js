// Landala Egnahem, the villas of 1908 to 1922 between Fyrverkaregatan and Guldheden: dark brown boards, steep roofs of orange tiles with a brick
// chimney, small-paned white windows. The two long rows have two floors, a hipped roof and red strips at the corners.
// From photos, see docs/reference/landala-egnahem.md.
import { WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const VILLAGE = [190, 2160, 570, 2480]; // [x0, z0, x1, z1]
const VILLAS = new Set(['detached', 'house', 'terrace']);
const TILES = '#b5674a', RED = '#7a3529';
export const LOOKS = {
  egVilla: { style: WOOD, brick: 1, walls: ['#4a3a30', '#55402f', '#44362e', '#5a4636', '#4d3b32'], tiles: 1, felt: TILES },
  egVillaRed: { style: WOOD, brick: 1, walls: ['#6a3529', '#5f3228'], tiles: 1, felt: TILES },
  egRow: { style: WOOD, brick: 1, walls: ['#4f3c31'], tiles: 1, felt: TILES, fields: { col: RED, at: [[0, 0.018], [0.982, 1]] } },
};
const ROWS = [[433.8, 2326.2, 'egRow'], [491.8, 2333.2, 'egRow']];

export function settle(buildings, chance) {
  const rows = settleHouses(buildings, ROWS, LOOKS);
  let villas = 0;
  for (const b of buildings) {
    if (b.look || !VILLAS.has(b.c)) continue;
    const x = b.r[0][0] / 10, z = -b.r[0][1] / 10;
    if (x < VILLAGE[0] || x > VILLAGE[2] || z < VILLAGE[1] || z > VILLAGE[3]) continue;
    b.look = (chance(b) * 271) % 1 < 0.12 ? 'egVillaRed' : 'egVilla';
    b.rc = TILES;
    villas++;
  }
  return rows + villas;
}
