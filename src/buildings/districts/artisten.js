// The music school behind Götaplatsen: walls of pale yellow brick, a roof of pale sheet with a long roof of glass over its inner street, three long boxes that let in light from the north, and fields of solar panels.
// Outline and heights are the city's base map's; the roof is read off the city's aerial photo of 2025, the panels on the eastern wing and its wall off a photo from the air of 19 November 2026
// (docs/reference/station-sites.md), fitted to the outline. Not in either: panels on the southern half of the eastern wing. Guesses: every height on the roof, and that the other walls are like the eastern one.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const WALL = '#cfc296', WOOD = '#6d4a38', SHEET = '#a7bcc3';
const rect = (x0, x1, z0, z1) => [x0, z0, x1, z0, x1, z1, x0, z1]; // its first side to the north
const tall = (x0, x1, z0, z1) => [x0, z0, x0, z1, x1, z1, x1, z0]; // its first side to the west
const LOW = 0.9; // the works begin this much under the sheet that shows, at the edge of the roof

// The eastern wing leans 1.5 degrees: `u` metres west of its eastern wall, `v` south of its north-eastern corner.
const east = (u, v) => [974 - 0.026 * v - u, 1171.2 + v - 0.026 * u];
const field = (u0, u1, v0, v1) => ({ kind: 'solar', at: east((u0 + u1) / 2, (v0 + v1) / 2), w: v1 - v0, d: u0 - u1, way: [-1, 0] });
const tops = [field(5.3, 1.8, 3.2, 11), field(5.1, 1.7, 11.5, 20.3), field(7.4, 5.6, 14.2, 20.3), field(9.1, 7.4, 15, 20.3), field(7.2, 5.5, 20.8, 26.9), field(8.9, 7.2, 20.8, 26.1), field(5.1, 1.6, 20.8, 28.7), // on the eastern wing
  { kind: 'solar', at: [945.2, 1190], w: 8.6, d: 2.5, way: [0, 1] }, { kind: 'solar', at: [945.2, 1195.2], w: 9, d: 2.2, way: [0, 1] }, // west of the inner street
  ...[[894.5, 898, 1149.5, 1162], [894.2, 896.1, 1162.5, 1172], [894.2, 897.6, 1172, 1175.4]].map(([a, b, c, d]) => ({ kind: 'solar', at: [(a + b) / 2, (c + d) / 2], w: d - c, d: b - a, way: [1, 0] }))];
// Boxes for daylight: sheet, with a slope of glass at the southern end.
const lights = [[902.7, 905.1, 1141.5, 1174], [914.6, 917.2, 1153, 1176], [926.4, 929, 1165, 1181]].flatMap(([a, b, c, d]) => [
  { at: tall(a, b, c, d - 0.5), skin: 'paleBlue', walls: LOW + 1.5, rise: 0.35 }, { at: rect(a + 0.15, b - 0.15, d - 0.5, d), skin: 'deepGlass', walls: LOW + 1.4 }]);
const vents = [[935.6, 1194, 1.2, 2.6], [946.4, 1198.6, 1.4, 1.2], [947, 1204, 1.3, 1.5], [931, 1200.6, 2, 1.2], [936, 1182.6, 1.2, 1.6], [965.4, 1174.6, 1, 1.4], [964.4, 1209.4, 1.2, 3], [966.6, 1213, 3.6, 1.2], [965.4, 1218.4, 1.2, 3.4]]
  .map(([x, z, w, d]) => ({ at: rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), skin: 'dull', walls: LOW + 0.7 }));

export const LOOKS = {
  artisten: { style: LAMELLA, walls: [WALL], brick: 1, plain: 1, roof: 'flat', deck: [SHEET], cap: '#8d999d', board: 0.2, stack: 0, noPlant: 1, seed: 90,
    art: [{ kind: 'evenBrick', wall: WALL, every: 2.72, frame: WOOD, leaves: 2, cross: 0.66, rows: [[2.6, 1.5, 1.4], [5.9, 1.5, 1.4], [9.2, 1.5, 1.4], [11.6, 0.8, 1.1]], min: 1.5 }],
    works: [{ at: tall(954.1, 961.8, 1179.7, 1214.9), skin: 'glass', walls: LOW, rise: 2.4 }, ...lights, // the inner street under glass
      { at: rect(922.3, 927.8, 1181.5, 1190.5), skin: 'paleBlue', walls: LOW + 0.5 }, { at: rect(922.7, 927.4, 1181.9, 1190.1), skin: 'drab', walls: LOW + 0.52 }, // a sunk yard, here its floor lies on the edge
      ...vents] },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[931, -1185, 'artisten', 12, 2]];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'artisten') b.tops = tops;
  return n;
}
