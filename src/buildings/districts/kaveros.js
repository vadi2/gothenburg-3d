// Kaverös, x -3480 to -2540, z 4660 to 5200, and the works east of the motorway: the brick slabs and towers of 1953 to 1964 on the hill by Musikvägen, Flöjtgatan and Basungatan, the long house of sheet round the yards at Konsertgatan,
// the ice hall in Ruddalen. Outlines and heights: pipeline/beyond_edge.py ... farsouth. What the walls are made of: the city's survey of the district's heritage (Kulturmiljöunderlag Frölunda) and photos (looked at only); roofs, solar cells
// and balconies: the city's aerial photo of 2025. The walls of works, sheds and the care home are a guess. Kaverös kyrka is in ../../features/landmarks/kaveros-kyrka.js. docs/reference/kaveros-flatas.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import FLOORS from './floors-kaveros.js';
import { all, floors, houseAt, nameLooks, settleHouses } from './settle.js';

const RED = ['#8f4f3e', '#894a3a'], CREAM = '#e0d2a8', ORANGE = '#b5613a', PALE = '#dcdad2';
const rails = (col, more) => ({ cols: [col], every: 3, from: 1, min: 14, ...more });
const home = (walls, felt, more) => ({ style: LAMELLA, walls: [].concat(walls), grounded: 1, sober: 1, roof: 'hipped', tiles: 1, pitch: 0.4, felt, ...more });
const brick = (felt, more) => home(RED, felt, { brick: 1, ...more });
const sheeted = (sheet, more) => brick(undefined, { sheet, ...more });
/** Twelve floors under a skirt of sheet round a dark roof. */
export const tower = (sheet) => ({ style: LAMELLA, walls: RED, brick: 1, grounded: 1, skirt: [2.6, 3.4, '#4c4a4b'], sheet, stack: 0, noPlant: 1, balcony: rails('#cfd6da', { every: 2, min: 21 }) });
/** The long house in fourteen parts: ribbons of windows in orange sheet to the outside, white panels and open galleries to its yards. */
const YARDS = [[-2670, -4715], [-2690, -4715], [-2650, -4715], [-2670, -4695], [-2670, -4735], [-2640, -4745], [-2640, -4730], [-2640, -4765], [-2640, -4780], [-2640, -4795], [-2665, -4835], [-2675, -4820], [-2650, -4835], [-2680, -4812],
  [-2592, -4870], [-2592, -4840], [-2592, -4855], [-2592, -4885], [-2592, -4900], [-2607, -4870], [-2577, -4870]];
const long = (more) => ({ style: LAMELLA, walls: [ORANGE], plain: 1, grounded: 1, sober: 1, roof: 'gabled', pitch: 0.22, sheet: '#606e79', foot: [0.9, '#a5a39b'], ...more, dress: { fronts: [
  { yards: YARDS, min: 9, parts: [{ from: 0, upto: 1, bands: '#e3e2dc', above: 0.9, every: 4.2, gap: 1, frame: '#8c3f2e' }, { from: 0, upto: 1, gallery: '#dcdcd6', post: '#c9c9c3', doors: 0 }] },
  { yards: YARDS, away: 1, min: 18, parts: [{ from: 0, upto: 1, bands: ORANGE, above: 0.9, every: 9, gap: 0.25, frame: '#e4e2da' }] }] } });
/** A field of solar cells on the slope above the wall from (x0, z0) to (x1, z1), the house on its left; from `d0` m off its start to `d1` m before its end. */
const field = (x0, z0, x1, z1, d0 = 2, d1 = 2) => {
  const l = Math.hypot(x1 - x0, z1 - z0), [ux, uz] = [(x1 - x0) / l, (z1 - z0) / l], at = (s, up) => [x0 + ux * s + uz * up, z0 + uz * s - ux * up];
  return { at: [at(d0, 1.1), at(l - d1, 1.1), at(l - d1, 4.3), at(d0, 4.3)], rows: 3, cols: Math.round((l - d0 - d1) / 3.5), fill: [0.95, 0.98] };
};
const SUN = { solar: { to: [0, -1] } };
const basun = (cells) => home([CREAM, '#dccb9c'], '#c4693f', { pitch: 0.36, bend: 1, cells, balcony: rails('#d9d2bd', { to: [-0.7, -0.7] }) });
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: felt, ...more });
const offices = (at, cells) => ({ style: LAMELLA, walls: ['#b9bab6'], plain: 1, seed: 255, roof: 'hipped', pitch: 0.15, span: 17, sheet: '#566a58', stack: 0, noPlant: 1, pyramid: { at, half: 5, rise: 3.5, from: 14.8, way: [0.98, 0.2] }, cells });
const DOME = Array.from({ length: 12 }, (_, i) => [-1640.2 + 2.3 * Math.cos((i * Math.PI) / 6), -4898.8 + 2.3 * Math.sin((i * Math.PI) / 6)]).flat();
const garages = works('#a9a69d', '#6a7076', { style: PLAIN, noPlant: 1 }); // a gate for each car, where a hall has windows
const boards = (wall, sheet, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', pitch: 0.25, sheet, ...more });
const shed = { style: PLAIN, walls: ['#6f5a47'], roof: 'flat', felt: '#565c60', cap: '#4a4f50', board: 0.2, noPlant: 1 };

const { LOOKS, named } = nameLooks('kaveros', [
  // Barytongatan, 1964: brick, four floors, dark roofs
  ...floors(4, [[-2864.1, 4809.1, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2', { court: 1 }) })], [-2788.7, 4831.8, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2') })], [-2850, 4864, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2', { to: [0.2, -1] }) })]]),
  // Konsertgatan
  ...floors(3, [...all(long(SUN), [[-2696.1, 4682.4], [-2584.4, 4817.1], [-2593.6, 4917], [-2655.8, 4857.6], [-2696.3, 4751.4]]),
  [-2690.2, 4831.1, long({ solar: { to: [-1, 0] } })],
  ...all(long(), [[-2646.3, 4679.9], [-2617.1, 4701.4], [-2614.3, 4745.8], [-2611.7, 4792], [-2557.3, 4838.3], [-2559.5, 4890.9], [-2627.7, 4886.5], [-2717.2, 4716.9]])]),
  // Musikvägen and Klarinettgatan, 1961: two long curved houses and the towers in their bend
  [-3292, 5172, brick('#a34a35', { balcony: rails(PALE, { court: 1 }) })], [-3054, 5089, brick('#a8694a', { balcony: rails(PALE, { court: 1 }) })],
  ...floors(12, [[-3226, 5164, tower('#a3c4ae')], [-3173, 5140, tower('#a3c4ae')], [-3128, 5094, tower('#7c878a')], [-3087, 5136, tower('#7c878a')]]),
  [-3010, 5047, brick('#a5603f', { balcony: rails(PALE, { court: 1 }) })],
  // Basungatan, 1953: eight floors of render, with solar cells on both slopes
  [-2930, 4954, basun([field(-3018.5, 4886.6, -2964.9, 4916, 6), field(-2963.7, 4915, -2921.5, 4952), field(-2920.3, 4950.9, -2860.3, 5016.8, 2, 3),
    field(-2840.7, 5021, -2912.7, 4942.8, 7), field(-2913.9, 4943.7, -2957.3, 4905.7), field(-2958.4, 4906.8, -3013.3, 4876.8, 2, 6)])],
  [-2807, 5018, basun([field(-2839.6, 4989.3, -2799.3, 5028.4, 6), field(-2799.3, 5028.4, -2783.9, 5055, 3, 6), field(-2774, 5048.9, -2790.5, 5020.7, 6, 3), field(-2790.5, 5020.7, -2831.9, 4980.5, 2, 6)])],
  // Flöjtgatan, 1953: three floors, blue balconies; the pieces of pipeline/blocks/kaveros.py, with the low link between the two in the east
  ...floors(3, [...all(brick('#94705c', { balcony: rails('#5f7f9c') }), [[-2719.5, 4931.8], [-2664.9, 4957.3], [-2679.1, 5029.5], [-2720, 5029], [-2700, 5155]]),
    [-2741.4, 4967.5, brick('#94705c', { balcony: rails('#5f7f9c'), roof: 'gabled', hipAt: [-2742, -4994] })]]),
  [-2668.1, 4994, brick(undefined, { roof: 'flat', tiles: 0, felt: '#7f8487', cap: '#6f7578', noPlant: 1, stack: 0 })],
  [-2876, 5137, brick('#96604b', { balcony: rails('#c9c4b4') })],
  // The care home, the youth clinic, the preschool by the church
  [-2950, 4984, home('#d9c6a0', '#a8453a', { pitch: 0.35, plain: 1 })], [-2930, 5054, home('#a9694f', '#b8593c', { brick: 1, pitch: 0.35, plain: 1 })],
  [-2597, 5069, boards('#4a4b3e', undefined, { roof: 'flat', felt: '#3f6b57' })], [-2918, 5111, boards('#c7bfae', undefined, { roof: 'flat', felt: '#3d434a', noPlant: 1 })],
  // Ruddalen: the hall over the ice oval, what stands beside it, the club houses, the old heating plant and its chimney
  [-3443, 4987, works('#c3c7c8', '#7b858b', { noPlant: 1 })], [-3391, 4934, works('#9aa0a2', '#7f888d')], [-3390, 4953, works('#9aa0a2', '#7f888d')], [-3394, 4945, garages], [-3396, 4958, garages], [-3398, 4981, works('#e4e5e2', '#dfe1df', { noPlant: 1 })],
  [-3467, 4875, works('#8f9294', '#6a747b')], [-3367, 4895, { style: LAMELLA, walls: ['#d8d5cb'], plain: 1, roof: 'flat', felt: '#d5d6d2', cap: '#c9cac6' }], [-3298, 4867, boards('#7d4a38', '#6b5a50')], [-3252, 4892, boards('#8a4a3a', '#7a5a4c')], [-3286, 4893, boards('#7d4a38', '#4b5257')], [-3272, 4906, boards('#7d4a38', '#4b5257')],
  [-3224, 4981, { style: PLAIN, walls: ['#8c5344'], brick: 1, plain: 1, blind: 1, gable: '#8c5344', roof: 'flat', felt: '#8f979b', cap: '#8f979b', shop: { to: [], row: { y: 2, h: 0.6, w: 2.2, step: 4 } } }], [-3234, 4969, garages], [-3239, 4966, { style: PLAIN, walls: ['#9b9890'], blind: 1, gable: '#9b9890', roof: 'flat', felt: '#3a3a3a', cap: '#8a877f', noPlant: 1, shut: 1 }, 300, 1],
  ...all(garages, [[-2922, 4891], [-2872, 4937]]),
  ...all(shed, [[-1978.1, 4991.5], [-2984, 5003], [-2911, 5068], [-3254, 5077], [-2626, 5078], [-2512, 5092], [-2551, 5099], [-2600, 5100], [-2936, 5114], [-3322, 5153]]),
  // East of the motorway
  [-1758.7, 4940, works('#8b9094', '#646b70', { noPlant: 1 })], [-1656.6, 4942.5, boards('#6e5040', undefined, { roof: 'flat', felt: '#5a4a41', cap: '#5a4a41', noPlant: 1, solar: { at: [[-1664, 4942.6, -1656.8, 4941, 3], [-1663.5, 4946.8, -1651, 4944.4, 3], [-1654.6, 4940.6, -1651.4, 4940, 3]] } })],
  // ... the offices with a pyramid of glass on either roof, and the white stairs between them (pipeline/blocks/gruvgatan_pyramids.py)
  [-1656.4, 4914.3, offices([-1656.6, 4915.2], [{ at: [[-1672.1, 4907.1], [-1668.5, 4927.8], [-1664.4, 4925.8], [-1667.9, 4906.7]], rows: 4, cols: 15, fill: [0.92, 0.92] }, { at: [[-1646.7, 4911.5], [-1644.2, 4921.7], [-1640.7, 4921.2], [-1642.5, 4911.1]], rows: 4, cols: 8, fill: [0.92, 0.92] }, { at: [[-1651.2, 4906.8], [-1649.6, 4917.0], [-1647.7, 4916.7], [-1649.3, 4906.7]], rows: 2, cols: 8, fill: [0.92, 0.92] }, { at: [[-1664.8, 4931.0], [-1651.5, 4929.0], [-1652.5, 4925.0], [-1663.3, 4927.0]], rows: 3, cols: 11, fill: [0.92, 0.92] }])],
  [-1621.2, 4890.3, offices([-1621.7, 4890.4], [{ at: [[-1632.1, 4907.5], [-1621.9, 4905.0], [-1622.5, 4901.4], [-1632.8, 4903.3]], rows: 3, cols: 9, fill: [0.92, 0.92] }, { at: [[-1621.2, 4905.0], [-1610.2, 4902.7], [-1613.1, 4899.5], [-1621.8, 4901.2]], rows: 3, cols: 9, fill: [0.92, 0.92] }, { at: [[-1606.8, 4888.3], [-1608.3, 4872.5], [-1612.8, 4873.3], [-1611.2, 4889.8]], rows: 4, cols: 13, fill: [0.92, 0.92] }, { at: [[-1607.2, 4900.4], [-1607.9, 4895.2], [-1610.2, 4895.4], [-1609.4, 4900.8]], rows: 2, cols: 5, fill: [0.92, 0.92] }, { at: [[-1613.3, 4890.2], [-1614.2, 4884.8], [-1616.0, 4885.0], [-1615.2, 4890.6]], rows: 2, cols: 5, fill: [0.92, 0.92] }])],
  [-1638.8, 4902.5, works('#e4e5e2', '#dfe1df', { style: LAMELLA, plain: 1, noPlant: 1, tower: [{ ring: DOME, h: 17, wall: '#6f8ba3', cap: '#6f8ba3', deck: '#5b7f9f', blind: 1, noPlant: 1 }] })],
  [-1656, 4981, garages], [-1610, 5001, works('#a7adb1', '#6d767d')], [-1517, 5030, works('#b9bab6', '#707a80')],
  [-1651, 5064, works('#9c6a52', '#5a6167', { brick: 1 })], [-1642, 5154, garages],
]);
export { LOOKS };

const HEAT_DOOR = [-3224, 4981, [-3204.5, 4966.1]]; // the heating plant's, in the wall to the yard, where the ground lies lowest
const ACROSS = [[-3292, 5172], [-2700, 5155], [-2096, 5155]]; // they stand across the end of the height grid, z 5168

/** Looks for Kaverös; ground floors for Flatås too. */
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < -40000 || x > -14000 || y > -48000 || b.mh) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) b.floor = floor[2];
    if (houseAt([HEAT_DOOR], b.r[0])) b.doors = HEAT_DOOR[2];
    if (houseAt(ACROSS, b.r[0])) b.deep = 3;
  }
  return settleHouses(buildings, named, LOOKS);
}
