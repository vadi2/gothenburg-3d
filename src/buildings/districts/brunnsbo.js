// Brunnsbo, 1962 to 1965: the brick blocks round the yards on Berättelsegatan, the slabs and point blocks by the square and the row houses on Romangatan (T72).
// What each house is made of: the city museum's conservation programme (Backa 66:B and 66:C), an oblique photo in the city's plan for the square and photos on
// Wikimedia Commons. Where the balconies are: the same photos and the city's aerial photo of 2025. docs/reference/brunnsbo.md says what is measured and what is a guess.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { doorOf } from './toltorp-terraces.js';

const WHITE = '#e6e4de', SHADE = '#cfd2d1', SHEET = '#4a5157', SOUTH = [0, -1];
const NOWHERE = 99; // `balcony` only keeps the doors off the side `to`: the balconies themselves are in `dress`
const noDoors = (to) => ({ balcony: { cols: [WHITE], from: NOWHERE, to } });

/** Four floors round a yard: pairs of white balconies towards the south and on the outside. [x, z]: the middle of the house. */
const yard = (x, z, more) => {
  const pair = { every: 15.2, n: 2, w: 3.7, gap: 0.1, deep: 1.25, field: SHADE, screen: WHITE };
  return [x, z, { style: LAMELLA, walls: ['#8b5a49'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.5, eaves: 0.7, soffit: '#dcd8ce', ...noDoors(SOUTH),
    dress: { stacks: [{ ...pair, to: SOUTH }, { ...pair, to: [-1, 0], away: [x, -z] }, { ...pair, to: [1, 0], away: [x, -z] }] }, stacks: { every: 10, rows: [3.5], size: [0.45, 0.4], high: 1.2 }, ...more }];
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
const school = (x, z, more, top = DARK) => [x, z, { style: LAMELLA, walls: [BRICKS], brick: 1, plain: 1, tight: 1, stack: 0, roof: 'gabled', pitch: 0.14, sheet: DARK, eaves: 0.4, soffit: WHITE, ...more }, 0, 0, top];
/** A hall of the works in the west and by the river: corrugated sheet. Roofs are measured, walls are a guess. */
const works = (x, z, wall, more) => [x, z, { style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', ...more }];
const BLUISH = '#66747d', LEVEL = { roof: 'gabled', pitch: 0.12, span: 30, hall: 1, noPlant: 1 };
/** The same with the colour of its roof. */
const roofed = (x, z, wall, top, more) => [...works(x, z, wall, more), 0, 0, top];
/** On the roofs of the house round a court at 814,-2582, off the photo: white pipes for air from the plant room over the eastern hall (x and z of their bends), its hoods, and those of the western wing. */
const FELT = '#74848d', COURT_HOUSE = { style: MODERN, walls: ['#8d6a58'], brick: 1, roof: 'flat', cap: DARK, noPlant: 1 };
const onRoof = (x, z, long, wide, walls, skin = 'white', c = 0.955, s = 0.297) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const u = i * long / 2, v = j * wide / 2; return [x + u * c - v * s, z + u * s + v * c].map((n) => Math.round(n * 100) / 100); }), skin, walls });
const pipe = (line) => line.slice(1).map(([bx, bz], i) => { const [ax, az] = line[i], l = Math.hypot(bx - ax, bz - az); return onRoof((ax + bx) / 2, (az + bz) / 2, l + 0.6, 0.6, 0.9, 'white', (bx - ax) / l, (bz - az) / l); });
const DUCTS = [
  onRoof(833.4, -2575, 3.4, 7, 2.6, 'slate'), onRoof(824.6, -2557.6, 4.6, 2.6, 1.4, 'dark'), // the plant room, a flat box
  ...pipe([[826.4, -2570], [827, -2572.6], [831.6, -2571.4], [838, -2569.8], [841.6, -2581.4], [843.8, -2580.9]]), ...pipe([[832, -2571], [829.4, -2561.4], [840.8, -2558.2], [841, -2556.6]]), ...pipe([[832, -2560.4], [830.2, -2554.2]]),
  onRoof(836.2, -2557, 0.8, 3, 0.9), onRoof(842, -2587.8, 1.6, 1.6, 0.9), onRoof(840.4, -2582.4, 1.6, 1.6, 0.9), onRoof(842.2, -2577.8, 0.7, 0.7, 1), onRoof(844.2, -2574.8, 0.7, 0.7, 1),
];
const HOODS = [
  ...[[802.6, -2606.8], [794.4, -2597.2], [801, -2587.6], [794.4, -2581.6], [790, -2567.2]].map(([x, z]) => onRoof(x, z, 1, 1, 1)),
  ...[[803.4, -2616], [798.8, -2611.8], [804.4, -2610.4], [796.4, -2604.2], [802.2, -2603.2], [801.4, -2598.6], [791, -2586.4], [788.8, -2579.4], [794.2, -2577.8], [794.8, -2574.2], [786.6, -2571.8], [791.8, -2570.2], [784.4, -2564.8], [789.6, -2563.2]].map(([x, z]) => onRoof(x, z, 0.6, 0.6, 0.5)),
  onRoof(797.4, -2594.6, 12, 4.4, 0.04, 'slate'), // a terrace let into the roof
];
/** One of the large shop's flat roofs. */
const shop = (x, z, more) => roofed(x, z, '#d3d4d0', '#85847e', { hall: 1, cap: WHITE, ...more });
/** An office of white panels with a broad white edge round a flat roof. */
const office = (x, z, top = '#5e635f') => [x, z, { style: MODERN, walls: ['#e4e5e1'], brick: 0, roof: 'flat', cap: '#eceded', board: 0.9, noPlant: 1 }, 0, 0, top];
/** A row of garages: dark red boards, a flat dark roof, white doors to the south. */
const garages = (x, z) => [x, z, { style: PLAIN, plain: 1, walls: ['#6b2f2b'], roof: 'flat', felt: '#3f464b', cap: '#3f464b', gates: SOUTH }];
/** Two of them stand back to back and have doors on both long sides, as the aisles along either on the aerial photo show: without `gates`, which gives one side only. */
const BACK_TO_BACK = [[463, -2649], [442, -2579]];
const doubleGarages = ([x, z]) => { const [, , look] = garages(x, z); return [x, z, { ...look, gates: undefined }]; };
/** The two rows between Romangatan's homes and the main road: pale boards under a pale green-grey roof, a door for every car towards the homes. */
const paleGarages = (x, z) => [x, z, { style: PLAIN, plain: 1, walls: ['#cdbfa6'], roof: 'flat', felt: '#b3b9ad', cap: '#c3c7bd', gates: [0.76, -0.65] }];

const PLANTED = [[371.8, -2673.7], [387.3, -2635.8]];
/** A low house in the yard between the pale towers, with stonecrop on its flat roof. The walls are a guess. */
const planted = (x, z) => [x, z, { style: PLAIN, plain: 1, walls: ['#8a8d8b'], roof: 'flat', cap: '#a9aba4', planted: 1, rim: 0.12, noPlant: 1, gates: [-1, 0] }, 0, 0, '#8c8a3c'];
/** Two short rows of four homes: one floor and an attic with a wide box dormer for each on both sides, by the aerial photo. The walls are a guess. */
const PAIRS = { style: WOOD, walls: ['#b9b2a4'], brick: 0, roof: 'gabled', pitch: 0.7, eaves: 0.3, sheet: '#6e6d6a', footing: 1, villa: 1, boxes: { col: '#8a8984', bay: 4.7, wide: 2, sill: 0.6 } };

const { LOOKS: NAMED, named: HOUSES } = nameLooks('brunnsbo', [
  yard(102, -2380), yard(-25, -2368), yard(-63, -2387, { stacks: undefined }), yard(-91, -2304), yard(15, -2303), yard(122, -2302), // Berättelsegatan
  [-93.5, -2383.4, hut('#8b5a49', { tiles: 1, eaves: 0.4 })], // the house by the playground in the north-west; its height is a guess from its shadow
  [126, -2354, hut('#d8d2c4', { brick: 0 })], [17, -2329, hut('#8b5a49')], [-90, -2332, hut('#8b5a49')], [123, -2331, hut('#8b5a49', { roof: 'gabled', pitch: 0.15, sheet: '#76818a' })], // in their yards
  toothed(324, -2394, 318, -2432), toothed(268, -2342, 262, -2380),
  [364, -2483, { ...tower, pitch: 0.4, tip: RED, ...noDoors([-1, 0]), dress: { stacks: [{ to: [-1, 0], every: 8, w: 2.9, deep: 1.2 }, slabEnd] } }, 0, 0, SHEET, 9],
  point(270, -2523, [282, -2532], [267, -2538]), point(314, -2530, [326, -2540], [311, -2545]), point(245, -2476, [257, -2487], [242, -2492]), point(271, -2436, [283, -2446], [268, -2451]),
  // stacks of site cabins in blue steel frames round a yard by the river, two storeys and one
  ...[[1310, -2109], [1284, -2175], [1292, -2171], [1301, -2167], [1310, -2164], [1316, -2156], [1330, -2158], [1326, -2149], [1315, -2123], [1321, -2132], [1274, -2141], [1270, -2131], [1282, -2109]].map(([x, z]) => [x, z, CABINS, 0, 0, '#50585c']),
  paleSlab(399, -2570), paleSlab(426, -2661),
  palePoint(328, -2646, '#7d3330', SHADE), palePoint(355, -2610, '#8d9092', '#a8433a'), palePoint(331, -2702, '#8d9092', SHADE), palePoint(372, -2701, '#8d9092', SHADE),
  school(159, -2634), school(90, -2592), school(109, -2623, { pitch: 0.4 }), school(120, -2610), school(123, -2563), school(202, -2589), school(162, -2557), school(145, -2553),
  school(240, -2551, { walls: ['#c9c6ba'], brick: 0, roof: 'hipped', pitch: 0.16, eaves: 0.5, noPlant: 1, works: [ // the pre-school, two blocks on its roof; how high they are is a guess from their shadows
    { at: [237.2, -2560.6, 249.2, -2555.8, 244.9, -2543.3, 232.3, -2549.1], skin: 'slate', walls: 4.6 },
    { at: [224.9, -2548.3, 238.4, -2543, 235.8, -2536.3, 222, -2542.2], skin: 'slate', walls: 3.4 }] }),
  // the new school: panels on its south-western slope, and a wing whose southern slope is white
  [78, -2518, { style: LAMELLA, walls: [BRICKS], brick: 1, plain: 1, tight: 1, stack: 0, roof: 'gabled', wings: 1, pitch: 0.14, sheet: '#7f8f9a', eaves: 0.3, soffit: WHITE, sheetBy: { col: '#e4e6e6', at: [[84.2, -2517.7], [60, -2527]] },
    cells: [{ at: [[65.9, -2533.8], [92.6, -2479.1], [98.9, -2482.2], [72, -2539.6]], rows: 8, cols: 5, fill: [0.92, 0.97] }, { at: [[52.9, -2528.1], [64.6, -2533.2], [65.9, -2540.5], [51, -2533.8]], rows: 6, cols: 2, fill: [0.6, 0.94] }] }],
  [36.6, -2489.2, { style: PLAIN, plain: 1, walls: ['#6b5a4a'], roof: 'flat', cap: '#8d9092' }, 0, 0, '#b4b6b8'], // the shed in its yard
  [80, -2498, { style: LAMELLA, walls: [WHITE], brick: 0, plain: 1, tight: 1, roof: 'flat', felt: '#8b99a1', cap: WHITE, stack: 0, shut: 1 }],
  works(-766.5, -2633, '#c3c8c8'), works(-755, -2691, '#d6d8d5'), works(-703, -2594, '#d6d8d5'), works(-585, -2619.5, '#b9bdbc'), works(-533, -2632, '#8d9598'), works(-520, -2593, '#dcdedb'), works(-782.5, -2585, '#a7aeb0'),
  works(1245.5, -2588, '#7f8d96', { roof: 'gabled', pitch: 0.12, span: 45 }), works(1425, -2705, '#8a969d'), works(1479, -2709.5, '#a7aeb0'), works(1480, -2668, '#c3c8c8', { roof: 'gabled' }), works(1400, -2643, '#a4acb0', { felt: '#66717a', noPlant: 1, solar: { at: [[1376.8, -2655.8, 1390.9, -2651.8, 10.3], [1391.7, -2651.1, 1406.0, -2647.3, 10.1], [1377.4, -2641.8, 1391.8, -2637.6, 10.4], [1392.6, -2637.3, 1407.1, -2633.5, 10.4]] } }), works(1459.5, -2629, '#9aa3a6'),
  works(1500, -2589.5, '#7f8d96'), works(1551, -2652, '#d6d8d5', { roof: 'gabled' }), works(1539, -2568, '#8a969d'),
  // by the river, roofs off the aerial photo: the timber yard, the large shop, the crane yard's three halls, the depot, the recycling works
  roofed(1209.4, -2550.1, '#8d9aa1', BLUISH, { hall: 1, noPlant: 1 }), roofed(1202.3, -2527.4, '#8d9aa1', BLUISH, { roof: 'gabled', pitch: 0.2, span: 30, hall: 1, noPlant: 1 }), roofed(1247.3, -2524.5, '#8d9aa1', BLUISH, { noPlant: 1 }), roofed(1177.5, -2500.1, '#5b6469', BLUISH, { hall: 1, noPlant: 1 }),
  shop(1017.2, -2438.1), shop(1026.8, -2468.8), shop(1036.7, -2500.2), shop(1032.2, -2423.9, { noPlant: 1, solar: { at: [[1024, -2416, 1040, -2411, 11], [1027, -2430, 1042, -2425, 9]] } }), shop(1044.5, -2463.2), shop(1057.1, -2503.3),
  roofed(1415.8, -2543.5, '#8d979d', '#5d676e', LEVEL), roofed(1437.3, -2539.1, '#8d979d', '#7c868b', LEVEL), roofed(1460, -2537.4, '#8d979d', '#4f5961', LEVEL),
  roofed(1194, -2140, '#a9aeb0', '#7f7e7a', { noPlant: 1 }), roofed(1191.5, -1827.9, '#a9aeb0', '#363c41', { noPlant: 1 }),
  // The building of Tingstadstunneln: one slope up towards the river, measured in the city's survey. Its walls are a guess.
  roofed(1049.1, -1813.7, '#b5b4ae', '#3a4145', { roof: 'lean_to', pitch: 0.51, falls: [10400, 18250], noPlant: 1, stack: 0, lights: 0 }),
  roofed(1070.5, -1979, '#a9aeb0', '#5f625f'),
  roofed(1067.8, -2079.8, '#8f9596', '#3b3e42', { noPlant: 1 }), roofed(1091.4, -2064.2, '#8f9596', '#3b3e42', { noPlant: 1 }), roofed(1111.5, -2054.1, '#c9ccca', '#8b8f8d', { noPlant: 1 }),
  roofed(1127.8, -2029.3, '#c9ccca', '#6d7376'), roofed(1155, -2026.5, '#c9ccca', '#6d7376'), roofed(1163, -2049.4, '#c9ccca', '#8b8f8d'),
  // white wings on a dark works, and an office in white steps down to the river
  roofed(1149.2, -1925.3, PANEL, '#dcdcd6', LEVEL), roofed(1164.2, -1907.2, PANEL, '#59636a', LEVEL), roofed(1177.3, -1882.8, PANEL, '#dcdcd6'), roofed(1147.3, -1894.1, PANEL, '#59636a', { noPlant: 1 }), roofed(1179.2, -1898.2, PANEL, '#4a5258'),
  office(1273.8, -1952.3), office(1266.6, -1962.1), office(1260.4, -1970.5), office(1235, -1998), office(1238.9, -2003.8, '#7f97a5'),
  // on Litteraturgatan's east side: four floors in the west, a low middle and a hall round a small green court. Heights are measured, walls are a guess
  [791.9, -2587, { ...COURT_HOUSE, works: HOODS }, 0, 0, FELT, 4], [813.4, -2572.6, COURT_HOUSE, 0, 0, FELT],
  roofed(834.2, -2569.6, '#8d9aa1', FELT, { gates: [0.95, -0.3], noPlant: 1, works: DUCTS }), roofed(834.6, -2597.8, '#8d9aa1', FELT),
  works(1363.5, -2352.4, '#a9b4ba', { gates: [0.92, -0.39], noPlant: 1 }),
  [186, -2282, { style: LAMELLA, walls: ['#564a43'], brick: 0, plain: 1, roof: 'flat', cap: '#303336' }, 0, 0, '#3f4144'], // the restaurant: low and dark
  [539.6, -2484.2, PAIRS], [532, -2461.7, PAIRS],
  ...PLANTED.map(([x, z]) => planted(x, z)),
  school(418.3, -2716.9, { pitch: 0.2, sheet: '#9fd3bf' }, '#9fd3bf'), // at the end of the pale slab, under green copper; its walls are a guess
  roofed(1557.3, -2628.9, '#e4e5e1', '#dcded6', { noPlant: 1 }), // the white hall before the dark one
  paleGarages(357.6, -2292.4), paleGarages(407.1, -2347),
  garages(468, -2700), ...BACK_TO_BACK.map(doubleGarages),
]);

export const LOOKS = {
  ...NAMED,
  // One floor and an attic: upright dark brown boards, a steep roof that ends at the gables, for every home two box dormers to the south-west, a wide one to the north-east and a chimney in black sheet.
  brunnsboRow: { stacks: { every: 6.4, rows: [1.1], to: [1, 1], size: [0.35, 0.35], high: 1.1, col: '#2c2b2b' }, style: WOOD, walls: ['#46322a'], soffit: '#38281f', brick: 1, roof: 'gabled', pitch: 0.85, steep: 1, eaves: 0.3, boxes: [{ col: '#3b3634', every: 6.5, sill: 0.9, to: [-1, -1] }, { col: '#3b3634', bay: 6.5, wide: 2, sill: 0.9, to: [1, 1] }] },
};

/** The homes of the six rows on Romangatan: the narrow houses with their ridge along the row (`rx`) between these lines. */
const rowHouse = (b) => { const [x, y] = b.r[0]; return b.rx && x > 2850 && x < 4860 && y > 21600 && y < 23700; };

/** The large shop's middle hall and its goods gates, [x, z, …], two of them under the roof on posts behind it (features/brunnsbo-loading.js). */
const DOORS = [[1044.5, -2463.2, [1055.7, -2457, 1053, -2448.5, 1051.3, -2443]]];

const FREE = 1.9; // m before the doors of a home where no shed or other house may stand
const CRAMPED = [[734.9, -2222.2], [723.9, -2231.2], [743.5, -2287.5]]; // a villa and its garage, a metre apart; a villa behind its shed

/** Solar cells on the halls of the crane yard, over whole slopes, and on the large one by the timber yard: x, z, fields in the frame of the house, see ../panels.js. */
export const PANELS = [[1416, -2543, '-21:21,-9.4:-0.4 -21:21,0.4:9.4'], [1460, -2537, '-20:20,-10:-0.4'], [1245, -2588, '-51:-44,-24.4:-14.6']];

export function settle(buildings) {
  let n = settleHouses(buildings, HOUSES, NAMED);
  for (const b of buildings) {
    const cells = b.look?.startsWith('brunnsbo') && houseAt(PANELS, b.r[0]);
    if (cells) b.solar = cells[2];
    const doors = houseAt(DOORS, b.r[0])?.[2];
    if (doors) b.doors = doors;
    if (houseAt(PLANTED, b.r[0])) b.c = 'shed'; // only an outbuilding has its door where `gates` says
    if (houseAt(BACK_TO_BACK, b.r[0])) b.hut = 1; // or the game takes one with a look and a measured height for a house, without gates
    if (rowHouse(b) || houseAt(CRAMPED, b.r[0])) b.room = FREE;
    if (!b.look && rowHouse(b)) {
      b.look = 'brunnsboRow'; n++;
      b.doors = doorOf(b.r[0], [1, 1]); // to the street in the north-east, also at the ends of a row
      b.h = b.e = Math.max(b.h, 30); // dm: a lower house gets its floor under the ground at the door
    }
  }
  return n;
}
