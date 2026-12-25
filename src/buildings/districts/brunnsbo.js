// Brunnsbo, 1962 to 1965: the brick blocks round the yards on Berättelsegatan, the slabs and point blocks by the square and the row houses on Romangatan (T72).
// What each house is made of: the city museum's conservation programme (Backa 66:B and 66:C), an oblique photo in the city's plan for the square and photos on
// Wikimedia Commons. Where the balconies are: the same photos and the city's aerial photo of 2025. docs/reference/brunnsbo.md says what is measured and what is a guess.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const WHITE = '#e6e4de', SHADE = '#cfd2d1', SHEET = '#4a5157', SOUTH = [0, -1];
const NOWHERE = 99; // `balcony` only keeps the doors off the side `to`: the balconies themselves are in `dress`
const noDoors = (to) => ({ balcony: { cols: [WHITE], from: NOWHERE, to } });

/** Four floors round a yard: pairs of white balconies towards the south and on the outside. [x, z]: the middle of the house. */
const yard = (x, z) => {
  const pair = { every: 15.2, n: 2, w: 3.7, gap: 0.1, deep: 1.25, field: SHADE, screen: WHITE };
  return [x, z, { style: LAMELLA, walls: ['#8b5a49'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.5, eaves: 0.7, soffit: '#dcd8ce', ...noDoors(SOUTH),
    dress: { stacks: [{ ...pair, to: SOUTH }, { ...pair, to: [-1, 0], away: [x, -z] }, { ...pair, to: [1, 0], away: [x, -z] }] } }];
};

const tower = { style: LAMELLA, walls: ['#7c5245'], brick: 1, roof: 'gabled', sheet: SHEET, eaves: 0.35, soffit: WHITE };
const RED = '#5d1a24';
/** The end wall of a slab towards the south: balconies at the corner, a white strip with windows, dark red sheet on the other half. */
const slabEnd = { to: SOUTH, panels: [{ from: 0.32, upto: 0.5, col: WHITE, win: 1.3 }, { from: 0.5, upto: 1, col: RED }], u: 0.15, w: 2.6, deep: 1.1, field: SHADE };
/** A slab of nine floors, its north end at z `north`: on the west balconies with three corners under roofs of their own, straight ones between them. */
const toothed = (x, z, wall, north) => {
  const at = (list) => list.map((d) => [wall, -north - d]);
  return [x, z, { ...tower, pitch: 0.4, tip: RED, ...noDoors([-1, 0]), dress: { stacks: [
    { to: [-1, 0], at: at([3, 9.4, 22.4, 29, 35.3, 48.5, 55.5, 61.1]), w: 3.2, deep: 2, tooth: 1, top: SHEET },
    { to: [-1, 0], at: at([16, 42, 69.5]), w: 3, deep: 1.2 }, slabEnd] } }, 0, 0, SHEET, 9];
};
/** A point block of nine floors, `ne` and `nw` its northern corners, [x, z]: two stacks on a white field in the south gable, one with three corners on each long side. */
const point = (x, z, ne, nw) => {
  const down = ([e, z0]) => [[e - 1.4, -(z0 + 3.8)]];
  return [x, z, { ...tower, pitch: 0.42, tip: WHITE, ...noDoors([-0.33, -0.94]), dress: { stacks: [
    { to: [-0.33, -0.94], panels: [{ from: 0, upto: 0.26, brick: 1 }, { from: 0.74, upto: 1, brick: 1 }], u: 0.5, n: 2, w: 3.2, gap: 1.2, deep: 1.1, field: SHADE, between: '#59656c' },
    { to: [0.94, -0.33], at: down(ne), w: 3.2, deep: 1.9, tooth: -1, top: SHEET }, { to: [-0.94, 0.33], at: down(nw), w: 3.2, deep: 1.9, tooth: 1, top: SHEET }] } }, 0, 0, SHEET, 9];
};
const hut = (walls, more) => ({ style: LAMELLA, walls: [walls], brick: 1, plain: 1, roof: 'hipped', pitch: 0.45, ...more });
const CABINS = { style: INDUSTRY, walls: ['#47586c'], brick: 0, plain: 1, tight: 1, noPlant: 1, roof: 'flat' };

// North of them, on Litteraturgatan: smooth pale panels instead of brick, low grey roofs. Photos on pages 1, 13 and 14 of the city's quality programme for Brunnsbo, 2025.
const PANEL = '#d9dad6', CLAY = '#b2674f', GREY = '#717c82';
const pale = { style: LAMELLA, walls: [PANEL], brick: 0, roof: 'gabled', pitch: 0.24, sheet: GREY, eaves: 0.25, soffit: WHITE };
/** A slab of nine floors: white balconies along the west, the end walls and the ground floor in brick red. */
const paleSlab = (x, z) => [x, z, { ...pale, tip: CLAY, foot: [2.7, CLAY], ...noDoors([-1, 0]), dress: { stacks: [{ to: [-1, 0], every: 8, w: 2.9, deep: 1.2, field: SHADE },
  ...[SOUTH, [0, 1]].map((to) => ({ to, panels: [{ from: 0, upto: 0.5, col: CLAY, win: 0.9 }, { from: 0.5, upto: 1, col: CLAY, win: 0.9 }] }))] } }, 0, 0, GREY, 9];
/** A point block of nine floors: two stacks of balconies in the south gable, before walls in the colour `behind`, a ground floor in the colour `foot`. */
const palePoint = (x, z, foot, behind) => [x, z, { ...pale, tip: PANEL, foot: [2.7, foot], ...noDoors([-0.35, -0.93]),
  dress: { stacks: [{ to: [-0.35, -0.93], u: 0.5, n: 2, w: 3, gap: 2.6, deep: 1.2, field: behind }] } }, 0, 0, GREY, 9];
const BRICKS = '#c2ad80', DARK = '#454d53';
/** A part of the old school: pale yellow brick under a low dark roof. */
const school = (x, z, more) => [x, z, { style: LAMELLA, walls: [BRICKS], brick: 1, plain: 1, tight: 1, stack: 0, roof: 'gabled', pitch: 0.14, sheet: DARK, eaves: 0.4, soffit: WHITE, ...more }, 0, 0, DARK];
/** A hall of the works in the west and by the river: corrugated sheet. Roofs are measured, walls are a guess. */
const works = (x, z, wall, more) => [x, z, { style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', ...more }];
/** A row of garages: dark red boards, a flat dark roof, white doors on one side. */
const garages = (x, z, to) => [x, z, { style: PLAIN, plain: 1, walls: ['#6b2f2b'], roof: 'flat', felt: '#3f464b', cap: '#3f464b', gates: to }, 0, 0, '#3f464b'];

const { LOOKS: NAMED, named: HOUSES } = nameLooks('brunnsbo', [
  yard(102, -2380), yard(-25, -2368), yard(-63, -2387), yard(-91, -2304), yard(15, -2303), yard(122, -2302), // Berättelsegatan
  [126, -2354, hut('#d8d2c4', { brick: 0 })], [17, -2329, hut('#8b5a49')], [-90, -2332, hut('#8b5a49')], [123, -2331, hut('#8b5a49', { roof: 'gabled', pitch: 0.15, sheet: '#76818a' })], // in their yards
  toothed(324, -2394, 318, -2432), toothed(268, -2342, 262, -2380),
  [364, -2483, { ...tower, pitch: 0.4, tip: RED, ...noDoors([-1, 0]), dress: { stacks: [{ to: [-1, 0], every: 8, w: 2.9, deep: 1.2 }, slabEnd] } }, 0, 0, SHEET, 9],
  point(270, -2523, [282, -2532], [267, -2538]), point(314, -2530, [326, -2540], [311, -2545]), point(245, -2476, [257, -2487], [242, -2492]), point(271, -2436, [283, -2446], [268, -2451]),
  // stacks of site cabins in blue steel frames round a yard by the river, two storeys and one
  ...[[1310, -2109], [1284, -2175], [1292, -2171], [1301, -2167], [1310, -2164], [1316, -2156], [1330, -2158], [1326, -2149], [1315, -2123], [1321, -2132], [1274, -2141], [1270, -2131], [1282, -2109]].map(([x, z]) => [x, z, CABINS, 0, 0, '#50585c']),
  paleSlab(399, -2570), paleSlab(426, -2661),
  palePoint(328, -2646, '#7d3330', SHADE), palePoint(355, -2610, '#8d9092', '#a8433a'), palePoint(331, -2702, '#8d9092', SHADE), palePoint(372, -2701, '#8d9092', SHADE),
  school(159, -2634), school(90, -2592), school(109, -2623, { pitch: 0.4 }), school(120, -2610), school(123, -2563), school(202, -2589), school(162, -2557), school(145, -2553),
  [240, -2551, { style: LAMELLA, walls: ['#c9c6ba'], brick: 0, plain: 1, tight: 1, stack: 0, roof: 'hipped', pitch: 0.16, sheet: DARK, eaves: 0.5, soffit: WHITE }, 0, 0, DARK], // the pre-school
  [78, -2518, { style: LAMELLA, walls: [BRICKS], brick: 1, plain: 1, tight: 1, roof: 'flat', felt: '#59656c', cap: WHITE, stack: 0, solar: { at: [[65, -2538, 95, -2483, 9]] } }, 0, 0, '#59656c'], // the new school
  works(-766.5, -2633, '#c3c8c8'), works(-755, -2691, '#d6d8d5'), works(-703, -2594, '#d6d8d5'), works(-585, -2619.5, '#b9bdbc'), works(-533, -2632, '#8d9598'), works(-520, -2593, '#dcdedb'), works(-782.5, -2585, '#a7aeb0'),
  works(1245.5, -2588, '#7f8d96'), works(1425, -2705, '#8a969d'), works(1479, -2709.5, '#a7aeb0'), works(1480, -2668, '#c3c8c8', { roof: 'gabled' }), works(1400, -2643, '#d6d8d5'), works(1459.5, -2629, '#9aa3a6'),
  works(1500, -2589.5, '#7f8d96'), works(1551, -2652, '#d6d8d5', { roof: 'gabled' }), works(1539, -2568, '#8a969d'),
  garages(468, -2700, SOUTH), garages(463, -2649, SOUTH), garages(442, -2579, SOUTH),
]);

export const LOOKS = {
  ...NAMED,
  // One floor and an attic: upright dark brown boards, a steep roof that ends at the gables, two box dormers for every home on each slope.
  brunnsboRow: { style: WOOD, walls: ['#46322a'], brick: 1, roof: 'gabled', pitch: 0.85, steep: 1, eaves: 0.3, boxes: { col: '#3b3634', every: 6.5, sill: 0.9 } },
};

/** The homes of the six rows on Romangatan: the narrow houses with their ridge along the row (`rx`) between these lines. */
const rowHouse = (b) => { const [x, y] = b.r[0]; return b.rx && x > 2850 && x < 4860 && y > 21600 && y < 23700; };

export function settle(buildings) {
  let n = settleHouses(buildings, HOUSES, NAMED);
  for (const b of buildings) if (!b.look && rowHouse(b)) { b.look = 'brunnsboRow'; n++; }
  return n;
}
