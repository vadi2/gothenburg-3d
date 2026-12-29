// The last houses of Hagen before the height grid ends at x -5008 (pipeline/hagen-edge.json): the school north of the rows on Viggstigen's hill, the long house and the preschool south of it,
// the flats on the hill at z 3056, and a villa at z 2960. Outlines and eaves are the city's survey, roofs and solar panels its aerial photo of 2025. docs/reference/hagen.md
import { houseAt, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { LAMELLA } from '../styles.js';

const plaster = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'flat', ...more });
const EDGE = '#b9bfc1'; // the sheet round the flat roofs; without a parapet the panels would lie under the roof
const school = (more) => plaster('#e6e2d6', more), flat = (more) => school({ cap: EDGE, board: 0.25, noPlant: 1, ...more });

export const LOOKS = {
  hagenEdgeSchoolNorth: school({ roof: 'hipped', pitch: 0.42, tiles: 1 }),
  hagenEdgeSchoolWest: school({ roof: 'lean_to', pitch: 0.2, falls: [-88700, -46300], tiles: 1, stack: 0, lights: 0 }),
  hagenEdgeSchoolMid: flat({ solar: { at: [[-4944, 3953.7, -4934.7, 3971.5, 2.2], [-4948.6, 3956.2, -4939.3, 3974, 1.8]] } }),
  hagenEdgeSchoolSouth: flat({ solar: { at: [[-4946, 3985.4, -4930, 3977, 8]] } }),
  hagenEdgeSchoolLow: flat(),
  hagenEdgeFlatsWing: plaster('#d9d6cd', { noPlant: 1 }),
  hagenEdgeLong: plaster('#e9e6de', { roof: 'hipped', pitch: 0.42, tiles: 1, balcony: { to: [-0.467, 0.884], cols: ['#e4e2dc'], every: 2, min: 5 } }),
  hagenEdgePreschool: plaster('#d9d2c2', { roof: 'gabled', pitch: 0.2, hall: 1, lights: 0 }),
};

const NAMED = [
  [-4959.8, 3938.2, 'hagenEdgeSchoolNorth'], [-4949.1, 3967.8, 'hagenEdgeSchoolWest'], [-4941.2, 3963.7, 'hagenEdgeSchoolMid'], [-4936.2, 3980.2, 'hagenEdgeSchoolSouth'],
  [-4923, 3973.3, 'hagenEdgeSchoolLow'], [-4934.9, 3959.6, 'hagenEdgeSchoolLow'], [-4948.9, 3932.4, 'hagenEdgeSchoolLow'],
  [-4973.7, 3032.8, 'hagenEdgeFlatsWing'], [-4990.3, 4007.3, 'hagenEdgeLong'], [-4977.6, 4047.3, 'hagenEdgePreschool'],
];

// In the form of grimmered-panels.js.
export const PANELS = [[-4960, 3938, '-16:15,-8.8:-1.6 -14:17,2:8.8'], [-4949, 3968, '-11.6:-3.5,-3.8:0.3 -2.5:6,-3.8:2.6']];
const VILLAS = [[-4961, 2963, 'UD@0:5.5']]; // as in hagen-church.js

/** Sets looks, roofs and panels. Comes before hagen-west.js. Returns how many houses it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, NAMED, LOOKS);
  for (const b of buildings) if (b.look === 'hagenEdgeSchoolNorth' || b.look === 'hagenEdgeSchoolWest') b.solar = houseAt(PANELS, b.r[0])?.[2];
  return found + settleVillas(buildings, chance, { villas: VILLAS, panels: [], within: (x, z) => x < -4955 && x > -4990 && z > 2945 && z < 2975 });
}
