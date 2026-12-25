// Kaverös, x -3480 to -2540, z 4660 to 5200, and the works east of the motorway: the brick slabs and towers of 1953 to 1964 on the hill by Musikvägen, Flöjtgatan and Basungatan, the long house of sheet round the yards at Konsertgatan,
// the ice hall in Ruddalen. Outlines and heights: pipeline/beyond_edge.py ... farsouth. What the walls are made of: the city's survey of the district's heritage (Kulturmiljöunderlag Frölunda) and photos (looked at only); roofs, solar cells
// and balconies: the city's aerial photo of 2025. The walls of works, sheds and the care home are a guess. Kaverös kyrka is in ../../features/landmarks/kaveros-kyrka.js. docs/reference/kaveros-flatas.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const RED = ['#8f4f3e', '#894a3a'], CREAM = '#e0d2a8', ORANGE = '#b5613a', PALE = '#dcdad2', TILES = '#b1643f', DARK = '#6b4a3e';
const rails = (col, more) => ({ cols: [col], every: 3, from: 1, min: 14, ...more });
const home = (walls, felt, more) => ({ style: LAMELLA, walls: [].concat(walls), grounded: 1, sober: 1, roof: 'hipped', tiles: 1, pitch: 0.4, felt, ...more });
const brick = (felt, more) => home(RED, felt, { brick: 1, ...more });
const sheeted = (sheet, more) => ({ ...brick(undefined, more), felt: undefined, sheet });
/** Twelve floors under a skirt of sheet round a dark roof. */
const tower = (sheet) => ({ style: LAMELLA, walls: RED, brick: 1, grounded: 1, skirt: [2.6, 3.4, '#4c4a4b'], sheet, stack: 0, noPlant: 1, balcony: rails('#cfd6da', { every: 2, min: 21 }) });
/** The long house in fourteen parts: ribbons of windows in orange sheet to the outside, white panels and open galleries to its yards. */
const YARDS = [[-2670, -4715], [-2690, -4715], [-2650, -4715], [-2670, -4695], [-2670, -4735], [-2640, -4745], [-2640, -4730], [-2640, -4765], [-2640, -4780], [-2640, -4795], [-2665, -4835], [-2675, -4820], [-2650, -4835], [-2680, -4812],
  [-2592, -4870], [-2592, -4840], [-2592, -4855], [-2592, -4885], [-2592, -4900], [-2607, -4870], [-2577, -4870]];
const long = (more) => ({ style: LAMELLA, walls: [ORANGE], plain: 1, grounded: 1, sober: 1, roof: 'gabled', pitch: 0.22, sheet: '#606e79', foot: [0.9, '#a5a39b'], ...more, dress: { fronts: [
  { yards: YARDS, min: 9, parts: [{ from: 0, upto: 1, bands: '#e3e2dc', every: 4.2, gap: 1, frame: '#8c3f2e' }, { from: 0, upto: 1, gallery: '#dcdcd6', post: '#c9c9c3' }] },
  { yards: YARDS, away: 1, min: 18, parts: [{ from: 0, upto: 1, bands: ORANGE, every: 9, gap: 0.25, frame: '#e4e2da' }] }] } });
const SUN = { solar: { to: [0, -1] } };
const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: felt, ...more });
const garages = works('#a9a69d', '#6a7076', { noPlant: 1 });
const boards = (wall, sheet, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', pitch: 0.25, sheet, ...more });
const shed = { style: PLAIN, walls: ['#6f5a47'], roof: 'flat', felt: '#565c60', cap: '#4a4f50', board: 0.2, noPlant: 1 };

const { LOOKS, named } = nameLooks('kaveros', [
  // Barytongatan, 1964: brick, four floors, dark roofs
  [-2864.1, 4809.1, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2', { court: 1 }) })], [-2788.7, 4831.8, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2') })], [-2850, 4864, sheeted('#434b53', { pitch: 0.25, balcony: rails('#d8d8d2', { to: [0.2, -1] }) })],
  // Konsertgatan
  ...[[-2696.1, 4682.4], [-2584.4, 4817.1], [-2593.6, 4917], [-2655.8, 4857.6], [-2696.3, 4751.4]].map(([x, z]) => [x, z, long(SUN)]),
  [-2690.2, 4831.1, long({ solar: { to: [-1, 0] } })],
  ...[[-2646.3, 4679.9], [-2617.1, 4701.4], [-2614.3, 4745.8], [-2611.7, 4792], [-2557.3, 4838.3], [-2559.5, 4890.9], [-2627.7, 4886.5], [-2717.2, 4716.9]].map(([x, z]) => [x, z, long()]),
  // Musikvägen and Klarinettgatan, 1961: two long curved houses and the towers in their bend
  [-3292, 5172, brick('#a34a35', { balcony: rails(PALE, { court: 1 }) })], [-3054, 5089, brick('#a8694a', { balcony: rails(PALE, { court: 1 }) })],
  [-3226, 5164, tower('#a3c4ae')], [-3173, 5140, tower('#a3c4ae')], [-3128, 5094, tower('#7c878a')], [-3087, 5136, tower('#7c878a')],
  [-3010, 5047, brick('#a5603f', { balcony: rails(PALE, { court: 1 }) })],
  // Basungatan, 1953: eight floors of render, with solar cells on both slopes
  ...[[-2930, 4954], [-2807, 5018]].map(([x, z]) => [x, z, home([CREAM, '#dccb9c'], '#c4693f', { pitch: 0.36, solar: { to: [-0.7, -0.7] }, balcony: rails('#d9d2bd', { to: [-0.7, -0.7] }) })]),
  // Flöjtgatan, 1953: three floors, blue balconies
  ...[[-2720, 4957], [-2669, 4994], [-2720, 5029], [-2700, 5155]].map(([x, z]) => [x, z, brick('#8a5547', { balcony: rails('#5f7f9c') })]),
  [-2876, 5137, brick('#96604b', { balcony: rails('#c9c4b4') })],
  // The care home, the youth clinic, the preschool by the church
  [-2950, 4984, home('#d9c6a0', '#a8453a', { pitch: 0.35, plain: 1 })], [-2930, 5054, home('#a9694f', '#b8593c', { brick: 1, pitch: 0.35, plain: 1 })],
  [-2597, 5069, boards('#4a4b3e', '#3f6b57', { roof: 'flat', felt: '#3f6b57', sheet: undefined })], [-2918, 5111, boards('#c7bfae', undefined, { roof: 'flat', felt: '#3d434a', noPlant: 1 })],
  // Ruddalen: the hall over the ice oval, what stands beside it, the club houses, the old heating plant and its chimney
  [-3443, 4987, works('#c3c7c8', '#7b858b', { noPlant: 1 })], [-3391, 4934, works('#9aa0a2', '#7f888d')], [-3390, 4953, works('#9aa0a2', '#7f888d')], [-3394, 4945, garages], [-3396, 4958, garages], [-3398, 4981, works('#e4e5e2', '#dfe1df', { noPlant: 1 })],
  [-3467, 4875, works('#8f9294', '#6a747b')], [-3367, 4895, { style: LAMELLA, walls: ['#d8d5cb'], plain: 1, roof: 'flat', felt: '#d5d6d2', cap: '#c9cac6' }], [-3298, 4867, boards('#7d4a38', '#6b5a50')], [-3252, 4892, boards('#8a4a3a', '#7a5a4c')], [-3286, 4893, boards('#7d4a38', '#4b5257')], [-3272, 4906, boards('#7d4a38', '#4b5257')],
  [-3224, 4981, works('#8c5344', '#8f979b', { brick: 1 })], [-3234, 4969, garages], [-3239, 4966, { style: PLAIN, walls: ['#9b9890'], blind: 1, gable: '#9b9890', roof: 'flat', felt: '#3a3a3a', cap: '#8a877f', noPlant: 1, shut: 1 }, 300, 1],
  ...[[-2922, 4891], [-2872, 4937]].map(([x, z]) => [x, z, garages]),
  ...[[-2984, 5003], [-2911, 5068], [-3254, 5077], [-2626, 5078], [-2512, 5092], [-2551, 5099], [-2600, 5100], [-2936, 5114], [-3322, 5153]].map(([x, z]) => [x, z, shed]),
  // East of the motorway
  [-1639, 4902, { style: LAMELLA, walls: ['#b9bab6'], plain: 1, seed: 255, roof: 'flat', felt: '#7d8f6c', cap: '#8a949c' }], [-1656, 4981, garages], [-1610, 5001, works('#a7adb1', '#6d767d')], [-1517, 5030, works('#b9bab6', '#707a80')],
  [-1651, 5064, works('#9c6a52', '#5a6167', { brick: 1 })], [-1722, 5099, works('#c4c6c4', '#83898c')], [-1642, 5154, garages],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
