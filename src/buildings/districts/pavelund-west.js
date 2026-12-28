// The school and the rows of homes in western Påvelund, x -6000 to -5000, z 4205 to 5168 (pipeline/pavelund-west.json, by western_villas.py; in public/data/far-houses.json).
// Outlines and eaves are the city's survey; roofs were seen in its aerial photo of 2025, where the school's new hall was still a pit. The halls south of the pitches at (-5035, 4340) and the garages in a row are too new for the survey, or not in it: off that photo, their heights by their shadows. Walls, windows and doors are a guess, but for the white walls that show there. The villas round them: western-villas.js. docs/reference/hagen.md
import { homeDoors } from './home-doors.js';
import { all, houseAt, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';

const WHITE = '#e6e3da';
const home = (more) => ({ style: LAMELLA, walls: [WHITE], plain: 1, stack: 0, ...more });
const flat = (more) => home({ roof: 'flat', cap: '#dcdad4', ...more });

export const LOOKS = {
  pavWestRow: home({ roof: 'gabled', pitch: 0.12, walls: ['#ddd3bd'] }), pavWestDark: home({ roof: 'gabled', pitch: 0.7 }), pavWestBrown: home({ roof: 'gabled', pitch: 0.35, walls: ['#d8cfc0'] }),
  pavWestFlat: flat(), pavWestSlab: home({ roof: 'hipped', pitch: 0.55 }), pavWestSlabGable: home({ roof: 'gabled', pitch: 0.55 }),
  pavWestSchool: home({ roof: 'hipped', pitch: 0.3, plain: 0 }), pavWestSchoolNew: flat({
    style: MODERN, walls: ['#dcdad3'], works: [{ at: [-5413.6, 4479.6, -5404, 4482.1, -5409.4, 4497, -5418.5, 4493.7], skin: 'slate', walls: 2.6 }],
    solar: { at: [
      [-5409.4, 4465.9, -5386.6, 4477.3, 2.3], [-5407.1, 4474.6, -5396.2, 4478.3, 3], [-5388.7, 4480, -5425.2, 4528.8, 3.5], [-5420.6, 4493.7, -5433.4, 4524.7, 3.7],
      [-5416.9, 4494.9, -5422.3, 4510.6, 3], [-5409, 4498.2, -5414.8, 4506.5, 3.5], [-5415.6, 4507.7, -5421.8, 4516.8, 2.5], [-5424.7, 4511.5, -5428, 4521, 2],
      [-5413.8, 4483.7, -5416.5, 4493.2, 3, 2.75], [-5408.6, 4485, -5411.7, 4494.9, 3, 2.75], // on the plant room
    ] },
  }), pavWestSchoolFlat: flat(), pavWestSchoolWhite: flat({ walls: ['#d9dcdc'] }), pavWestTiles: home({ roof: 'gabled', pitch: 0.3, tiles: 1 }),
  pavWestHall: flat({ style: INDUSTRY, walls: ['#b6b8b6'] }), pavWestHallHip: home({ style: INDUSTRY, roof: 'hipped', pitch: 0.25, walls: ['#c4c5c2'] }),
  pavWestHallEast: flat({ style: INDUSTRY, walls: ['#8f9698'], solar: { at: [[-5041.6, 4349, -5020, 4328.8, 19]] } }), pavWestHallMid: flat({ style: INDUSTRY, walls: ['#8a5a4a'], solar: { at: [[-5061.2, 4365.7, -5046.3, 4353.3, 16]] } }),
  pavWestShop: flat({ style: MODERN, walls: ['#d5d8d6'], solar: { at: [[-5632.2, 4281.8, -5632.2, 4291.3, 3.6], [-5628.7, 4282.7, -5616.8, 4280.6, 4.2]] } }),
};

const HOUSES = [ // x, z, look
  ...all('pavWestRow', [[-5687.3, 4685.7], [-5642.6, 4682.6], [-5610.6, 4687.5], [-5688.4, 4733.8], [-5643.8, 4734.8], [-5611.6, 4735.4], [-5720.9, 4797.9], [-5689.8, 4795.6], [-5645.1, 4796.6], [-5613, 4797.4], [-5721.9, 4842.9], [-5690.9, 4843.6], [-5646.3, 4847.6], [-5614.1, 4848.4], [-5615.3, 4896.9]]),
  ...all('pavWestDark', [[-5317.6, 4752.6], [-5279.9, 4799.2], [-5372.4, 4809.8], [-5240.7, 4830.9], [-5299.8, 4867.9]]), ...all('pavWestBrown', [[-5811.9, 5092.6], [-5778.1, 5073.4], [-5745.1, 5068.1], [-5714.1, 5070.5]]),
  ...all('pavWestFlat', [[-5741.6, 4297.9], [-5703.1, 4303.5], [-5672.6, 4284.6], [-5773.9, 4305.6]]), ...all('pavWestSlab', [[-5466.6, 4659.7], [-5478.4, 4691.1]]), ...all('pavWestSlabGable', [[-5523.1, 4674.1], [-5499.6, 4717.4]]),
  ...all('pavWestSchool', [[-5470.3, 4533.6], [-5538.6, 4584.8]]), [-5410, 4499.1, 'pavWestSchoolNew'], [-5508.4, 4542.6, 'pavWestSchoolFlat'], [-5510.2, 4527.4, 'pavWestSchoolWhite'], ...all('pavWestTiles', [[-5434.1, 4470.1], [-5374.2, 4509.3], [-5330.1, 4558.9]]),
  [-5025.2, 4393.6, 'pavWestHall'], [-5017.8, 4348.4, 'pavWestHall'], [-5035.4, 4333.5, 'pavWestHallEast'], [-5058.7, 4355, 'pavWestHallMid'], [-5625, 4285.7, 'pavWestShop'], [-5499.9, 4727.7, 'pavWestFlat'], [-5677.4, 5109, 'pavWestHallHip'],
];

/** `n` places in a row for `tops`, `step` metres apart along x from the first at (x, z). */
const row = (n, step, x, z) => Array.from({ length: n }, (_, i) => [x + i * step, z]).flat();
/** The windows and the pale dormers on both slopes of a block of flats, `x` and `z` metres from where the first of the two stands. */
const slab = (x, z) => [
  { kind: 'pane', w: 0.9, d: 1.4, at: [-5492.8, -5490.5, -5482.6, -5480, -5476.8, -5474.5, -5466.3, -5464].flatMap((at) => [at + x, 4685.6 + z]) },
  { kind: 'box', col: '#dfe0dc', w: 3, d: 2.7, at: [-5490.5, -5482.8, -5474.2, -5466.3].flatMap((at) => [at + x, 4695.4 + z]) },
];
// On their roofs, off the same photo. The long row has pale roof windows to the south: they throw no shade, as dormers would.
const TOPS = [
  [-5434.1, 4470.1, [{ kind: 'solar', w: 28, d: 4.3, at: [-5428.5, 4476.3] }]],
  [-5499.6, 4717.4, [
    { kind: 'pane', w: 0.9, d: 2.6, at: row(11, 5.59, -5528.4, 4711) }, { kind: 'pane', col: '#d5dcdc', w: 1, d: 3.3, at: row(22, 2.77, -5528.9, 4721.8) },
    { kind: 'stack', col: '#d8dad6', w: 0.8, d: 0.8, up: 0.6, at: row(7, 8.4, -5525, 4716.5) },
  ]],
  [-5478.4, 4691.1, slab(0, 0)], [-5466.6, 4659.7, slab(11.8, -31.4)],
];

/** Sets their looks. Comes before western-villas.js, which has the villas and the rows in steps. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!(b.look in LOOKS)) continue;
    if (b.c === 'terrace') b.doors = homeDoors(b.r[0]);
    b.tops = houseAt(TOPS, b.r[0])?.[2];
  }
  return found;
}
