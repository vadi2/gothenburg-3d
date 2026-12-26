// The school and the rows of homes in western Påvelund, x -6000 to -5000, z 4205 to 5168 (pipeline/pavelund-west.json, by western_villas.py; in public/data/far-houses.json).
// Outlines and eaves are the city's survey; roofs were seen in its aerial photo of 2025, where the school's new hall was still a pit. Walls, windows and doors are a guess, but for the white walls that show there. The villas round them: western-villas.js. docs/reference/hagen.md
import { homeDoors } from './home-doors.js';
import { all, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';

const WHITE = '#e6e3da';
const home = (more) => ({ style: LAMELLA, walls: [WHITE], plain: 1, stack: 0, ...more });
const flat = (more) => home({ roof: 'flat', cap: '#dcdad4', ...more });

export const LOOKS = {
  pavWestRow: home({ roof: 'gabled', pitch: 0.12, walls: ['#ddd3bd'] }), pavWestDark: home({ roof: 'gabled', pitch: 0.7 }), pavWestBrown: home({ roof: 'gabled', pitch: 0.35, walls: ['#d8cfc0'] }),
  pavWestFlat: flat(), pavWestSlab: home({ roof: 'hipped', pitch: 0.55 }), pavWestSlabGable: home({ roof: 'gabled', pitch: 0.55 }),
  pavWestSchool: home({ roof: 'hipped', pitch: 0.3, plain: 0 }), pavWestSchoolNew: flat({ style: MODERN, walls: ['#dcdad3'] }), pavWestSchoolFlat: flat(), pavWestSchoolWhite: flat({ walls: ['#d9dcdc'] }), pavWestTiles: home({ roof: 'gabled', pitch: 0.3, tiles: 1 }),
  pavWestHall: flat({ style: INDUSTRY, walls: ['#b6b8b6'] }), pavWestHallHip: home({ style: INDUSTRY, roof: 'hipped', pitch: 0.25, walls: ['#c4c5c2'] }),
};

const HOUSES = [ // x, z, look
  ...all('pavWestRow', [[-5687.3, 4685.7], [-5642.6, 4682.6], [-5610.6, 4687.5], [-5688.4, 4733.8], [-5643.8, 4734.8], [-5611.6, 4735.4], [-5720.9, 4797.9], [-5689.8, 4795.6], [-5645.1, 4796.6], [-5613, 4797.4], [-5721.9, 4842.9], [-5690.9, 4843.6], [-5646.3, 4847.6], [-5614.1, 4848.4], [-5615.3, 4896.9]]),
  ...all('pavWestDark', [[-5317.6, 4752.6], [-5279.9, 4799.2], [-5372.4, 4809.8], [-5240.7, 4830.9], [-5299.8, 4867.9]]), ...all('pavWestBrown', [[-5811.9, 5092.6], [-5778.1, 5073.4], [-5745.1, 5068.1], [-5714.1, 5070.5]]),
  ...all('pavWestFlat', [[-5741.6, 4297.9], [-5703.1, 4303.5], [-5672.6, 4284.6], [-5773.9, 4305.6]]), ...all('pavWestSlab', [[-5466.6, 4659.7], [-5478.4, 4691.1]]), ...all('pavWestSlabGable', [[-5523.1, 4674.1], [-5499.6, 4717.4]]),
  ...all('pavWestSchool', [[-5470.3, 4533.6], [-5538.6, 4584.8]]), [-5410, 4499.1, 'pavWestSchoolNew'], [-5508.4, 4542.6, 'pavWestSchoolFlat'], [-5510.2, 4527.4, 'pavWestSchoolWhite'], ...all('pavWestTiles', [[-5434.1, 4470.1], [-5374.2, 4509.3], [-5330.1, 4558.9]]),
  [-5025.2, 4393.6, 'pavWestHall'], [-5677.4, 5109, 'pavWestHallHip'],
];

/** Sets their looks. Comes before western-villas.js, which has the villas and the rows in steps. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.c === 'terrace' && b.look in LOOKS) b.doors = homeDoors(b.r[0]);
  return found;
}
