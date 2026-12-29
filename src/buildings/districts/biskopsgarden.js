// Biskopsgården, Länsmansgården and Svartedalen beyond the edge of the map, x -4500 to -2600, z -3200 to 700: every big house there, and the terraces in the north-east. The villas between them take the look of their size and the colour of their roof.
// Outlines and heights come from pipeline/beyond_edge.py. Roofs, their colours, balconies and the sides they are on, lift houses and solar cells are read off the city's aerial photo of 2025 (CC0), and so are
// walls that catch the sun in it; the walls on a side that shows in no photo have the same colour, and that brick is brick is a guess by its colour. docs/reference/biskopsgarden.md.
import { houseFrame } from '../gables.js';
import { INDUSTRY, LAMELLA } from '../styles.js';
import { BENT, SHOPS, SHOP_CELLS } from './lansmansgarden-roofs.js';
import { FLOORS } from './biskopsgarden-decks.js';
import { LOOKS as DECKS } from './parking-west.js';
import { withPanels } from './flat-roof-panels.js';
import { VARVADERSTORGET, VARVADER_FLOORS } from './varvaderstorget.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const EAST = [1, 0], WEST = [-1, 0], SOUTH = [0, -1];
const CREAM = ['#e6d5a6', '#e0cd9b'], PEACH = ['#e2c3a0', '#dfc7a6'], WHITE = ['#e4e2da', '#dedbd1'], PINK = ['#d2b49e'], BROWN = ['#84553f'], OCHRE = '#d8bd86', YELLOW = ['#b8a17a', '#b09972'], WINE = ['#79503f', '#724838'], BLUSH = ['#e6d3c5'], PANEL = '#d9dad5', PALE = '#e9e2cd';
const DARK = '#5a6167', RUST = '#9a6158', SAGE = '#646d6d', COPPER = '#8fb0a0';
const rails = ({ to, court, min = 14 }) => ({ cols: ['#e6e6e2'], every: 4, from: 1, min, to, court }); // nameLooks drops what is undefined
const home = (walls, { to, court, min, ...more }) => ({ style: LAMELLA, walls, balcony: rails({ to, court, min }), ...more });
/** A long house under a low roof of sheet (`tiles: 1` for a bent one, or its slope would be the usual one); balconies on both sides, or only where they face `to`, [east, north]. */
const slab = (walls, sheet, more) => home(walls, { roof: 'gabled', sheet, pitch: 0.2, ...more });
/** Small boxes of sheet by the ridge in place of brick chimneys, see `chimneys` in ../suburbs.js. */
const vents = (row) => ({ stack: 0, lights: 0, chimneys: [row] });
const hipped = (walls, sheet, more) => slab(walls, sheet, { roof: 'hipped', tiles: 1, pitch: 0.32, ...more });
const ring = (walls, sheet) => hipped(walls, sheet, { court: 1 });
const tiled = (walls, felt, more) => home(walls, { roof: 'hipped', tiles: 1, pitch: 0.42, felt, ...more });
const box = (x, z, [ux, uz], l, w, h, skin) => ({ at: [[-l, -w], [l, -w], [l, w], [-l, w]].flatMap(([a, b]) => [x + (a * ux - b * uz) / 2, z + (a * uz + b * ux) / 2].map((v) => Math.round(v * 10) / 10)), skin, walls: h });
/** `n` lift houses of `l` by `w` metres in a row, `step` metres apart, on the middle of a roof that runs along `way`, [east, south]. */
const lifts = (x, z, way, n, step, skin = 'dark', [l, w] = [5, 4]) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step).map((s) => box(x + s * way[0], z + s * way[1], way, l, w, 2.4, skin));
const high = (walls, felt, more) => home(walls, { roof: 'flat', felt, noPlant: 1, ...more });
/** A high slab at x, z with `n` lift houses, `step` metres apart, along `way`; balconies on both sides, or only where they face `to`. */
const lifted = (x, z, walls, felt, way, n, step, to) => [x, z, high(walls, felt, { to, works: lifts(x, z, way, n, step) })];
/** Stacks of glazed balconies, `w` metres wide, on the west front of Väderbodarna, `at` metres from its northern end. */
const bodar = (at, w) => ({ kind: 'glassbays', to: WEST, min: 100, at, w, from: 1, out: 1.1, frame: '#e4e2da', hues: ['#dcd8cb', '#e2dfd5'] });
/** Two columns of windows in red frames up a southern end of nine floors, the lowest of which is in the slope. */
const redFrames = { kind: 'rows', to: SOUTH, min: 10, wall: PANEL, frame: '#b8606a', rows: Array.from({ length: 8 }, (_, i) => ({ y: 3.84 + i * 2.84, w: 1.8, h: 1.35, bars: 1, at: [4.6, 6.9], trim: ['#b8606a', 0.12] })) };
/** A house with the panels listed for it. */
const sunlit = ([x, z, look]) => [x, z, withPanels(x, z, look)];
/** A tower: narrow windows, on the ochre ones in two pale upright bands, and a long lift house; `sun`: solar cells on both sides of it. */
const tower = (wall, x, z, sun) => ({ style: LAMELLA, walls: [wall], plain: 1, tight: 1, roof: 'flat', felt: '#5b666a', cap: '#dfe2e0', noPlant: 1, works: [box(x, z, [-0.4, 0.92], 12, 5, 2.6, 'dark')],
  ...(wall === OCHRE && { fields: { col: '#ded7c2', at: [[0.2, 0.42], [0.58, 0.8]] } }), ...(sun && { solar: { at: [-7, 7].map((a) => [x + a * 0.92 + 3, z + a * 0.4 - 7, x + a * 0.92 - 3, z + a * 0.4 + 7, 5].map(Math.round)) } }) });
const point = { style: LAMELLA, walls: WHITE, roof: 'hipped', sheet: '#a9b4b4', pitch: 0.3, balcony: rails({}) };
const modern = (walls, felt, more) => high(walls, felt, { fresh: 1, ...more });
const row = { style: LAMELLA, walls: WHITE, roof: 'gabled', sheet: '#aab0b0', pitch: 0.22, fresh: 1, plain: 1 };
const low = (walls, felt, roof = 'flat', more = {}) => ({ style: LAMELLA, walls, roof, plain: 1, ...(roof === 'flat' || more.tiles ? { felt } : { sheet: felt, pitch: 0.3 }), ...more });
/** Under one slope of sheet that falls to the EAST or the WEST: towards a point far outside the district. */
const slope = (walls, sheet, pitch, way) => low(walls, sheet, 'lean_to', { pitch, steep: 1, falls: [way === EAST ? 0 : -9000, 0] });
const old = (felt) => ({ style: LAMELLA, walls: CREAM, roof: 'gabled', tiles: 1, pitch: 0.6, felt, plain: 1 });
const hall = (wall, felt, roof = 'flat') => ({ style: INDUSTRY, walls: [wall], roof, ...(roof === 'flat' ? { felt } : { sheet: felt, pitch: 0.2, span: 24 }) });
const garages = (felt) => ({ style: INDUSTRY, walls: ['#a9a69d'], roof: 'flat', felt, noPlant: 1 });
const deck = DECKS.parkSmall;
/** Towers of one colour, [x, z, 1 with solar cells]. */
const towers = (wall, places) => places.map(([x, z, sun]) => [x, z, tower(wall, x, z, sun)]);
/** One look for several houses. */
const of = (look, places) => places.map(([x, z]) => [x, z, look]);

const NO_RIM = 0.7; // m: a flat roof less than 5 m up gets no rim, so it lies this much higher than where `works` begin
/** A closed car park under sedum. `gate` and `door`: [x, z of the middle of their wall, metres along it as seen from outside, how high above the foot of the house]; `walks`: strips of sheet on the roof, [x, z, x, z], a vent at the end of each. */
const parkingHall = (x, z, gate, door, walks) => [x, z, low(['#b5b0a4'], '#75682f', 'flat', { planted: 1, blind: 1,
  art: [[gate, 5, '#7d8689'], [door, 1.1, '#5f6a6c']].map(([[wx, wz, m, h], w, hex]) => ({ kind: 'doorway', near: [wx, -wz], m, h, w, hex, stone: '#9a9c98' })),
  works: walks.flatMap(([ax, az, bx, bz]) => {
    const l = Math.hypot(bx - ax, bz - az), way = [(bx - ax) / l, (bz - az) / l];
    return [box((ax + bx) / 2, (az + bz) / 2, way, l, 0.7, 0.25 + NO_RIM, 'light'), box(bx, bz, way, 1.1, 1.1, 0.8 + NO_RIM, 'steel')];
  }) })];
/** In the map a lane ends at a wall of each and a footpath at an end: there stand the gate and the door. Walks and vents are on the photo; what the walls and gates are made of, and how wide, shows in none. */
const PARKING_HALLS = [
  parkingHall(-4079.9, -2425.9, [-4075.2, -2447.7, 11.6, 2.1], [-4084.6, -2404.2, 11.7, 1.4], [[-4087, -2441.6, -4078, -2439.1], [-4092.7, -2413.4, -4084, -2411]]),
  parkingHall(-4124.9, -2328.8, [-4139.3, -2328, 2.9, 2.9], [-4103.3, -2351.5, 8.2, 1.2], [[-4141.2, -2325.4, -4136, -2317.4], [-4121.5, -2342.8, -4113.9, -2335.7]]),
];

/** The six slabs of Länsmansgården: yellow brick over a foot of dark brick, wide balconies on the western side only, `at` these parts of it from north to south. */
const lansman = (at) => ({ ...slab(YELLOW, DARK, { brick: 1, foot: [0.9, '#5f3c33', 1], ...vents({ at: [0.15, 0.4, 0.65, 0.9], off: -0.1, size: [0.35, 0.35], up: 0.7, col: '#c3c7c6' }) }), balcony: { cols: ['#e6e6e2'], every: 1, from: 0, min: 20, to: WEST, at, wide: 1 }, hatched: 1 });
/** Eight pairs of dark hatches on the eastern slope, one above the other: metres along the house from its middle, north is above 0; the photo has them at the same places on all six slabs. */
const HATCHES = [-30.3, -19.2, -13.2, -2.2, 4.1, 15.1, 21.2, 32.2];
const hatches = (outer) => {
  const { at } = houseFrame(outer.map((c) => c / 10));
  return [{ kind: 'pane', at: HATCHES.flatMap((u) => [-1.9, -3.1].flatMap((v) => at(u, v))).map((c, i) => (i % 2 ? -c : c)), w: 0.9, d: 0.8, col: '#2d3339' }];
};

// Middle of each house (x east, z south, metres) and its look.
// The roofs of the old institution's three later houses, as `works` (roof-works.js): the first has tiled slopes on all sides of a flat white middle, open towards its court; the two others one low ridge each.
const LOW = 0.75; // m: so low a house has no parapet, and its roof lies higher than what `works` start from
const tiles = (at, rise, ridge = 1, more) => ({ at, skin: 'deepTile', walls: LOW, rise, ridge, ...more }), lowRidge = (at) => ({ at, skin: 'oldTile', walls: LOW, rise: 1.6 });
const INSTITUTION = [
  [-4393.8, 40.1, [
    tiles([-4390.6, 15.3, -4412.3, 33.4, -4407.8, 38.8, -4386.1, 20.7], 2.6), tiles([-4381.8, 23.7, -4388.8, 29.8, -4392.8, 25.9, -4386.1, 20.7], 2.6), // north-west, and its north-eastern end
    tiles([-4387.4, 28.6, -4374.4, 43.9, -4379.7, 48.4, -4392.8, 33.1], 2.6), // north-east
    tiles([-4390.9, 65, -4376.4, 52.4, -4381, 47.1, -4395.5, 59.7], 2.6), tiles([-4398.6, 55.9, -4388.1, 46.8, -4385, 50.5, -4395.5, 59.7], 2.6), // south: both slopes
    tiles([-4370.8, 48.1, -4374.4, 43.9, -4379.7, 48.4, -4376.2, 52.6], 2.6), tiles([-4378, 58.8, -4370.4, 52.8, -4373.4, 49, -4381, 55], 1.6, 0.5), // the eastern corner, and what stands out there
  ]],
  [-4328.7, -2.9, [lowRidge([-4336.9, 8.2, -4336.6, -11.8, -4320.5, -11.7, -4320.8, 8.1])]],
  [-4325.9, 24.3, [lowRidge([-4332.2, 33.9, -4332, 8.5, -4318.2, 8.4, -4315.7, 36.9])]],
];

export const { LOOKS, named: HOUSES } = nameLooks('biskop', [
  // Länsmansgården and Svartedalen, 1953 to 1960: slabs of three floors with a low roof, in yellow or red brick or cream plaster; the solar cells of the first six are in solar-west.js
  ...of(lansman([0.09, 0.19, 0.34, 0.43, 0.58, 0.68, 0.83, 0.92]), [[-4388.9, -3077.2], [-4287.6, -3143.9], [-4309.8, -3068.4], [-4341.6, -3002]]),
  ...of(lansman([0.04, 0.23, 0.26, 0.48, 0.53, 0.72, 0.78, 0.96]), [[-4399.8, -3146.9], [-4421.4, -3015.1]]),
  [-4486.1, -2767.7, slab(WINE, SAGE, { brick: 1, to: SOUTH })],
  ...of(slab(WINE, SAGE, { brick: 1 }), [[-4450.5, -2678.6], [-4433.8, -2779.9], [-4406.4, -2707.7], [-4491.1, -2660.3]]),
  [-4366.4, -2744.1, slab(WINE, SAGE, { brick: 1, tiles: 1, court: 1 })],
  ...of(slab(PEACH, RUST), [[-4302.2, -1174.5], [-4264.1, -1254.8], [-4232.6, -1139.3], [-4464.4, -953.2], [-4458.9, -878.5], [-4418, -880.2], [-4402.6, -939.6], [-4266.1, -1081.2], [-4205.1, -994.4], [-4451, -796.5], [-4414.1, -757.4], [-4377.6, -711.5], [-4376, -792.8]]),
  ...of(slab(CREAM, DARK, { to: WEST }), [[-4495.4, -361.8], [-4455.6, -441.4], [-4461.2, -336.6], [-4415.8, -429.8]]),
  ...of(slab(BROWN, '#7d625a', { brick: 1, to: EAST }), [[-3754.8, -2756.9], [-3748, -2717.1], [-3752, -2679.3]]),
  ...of(tiled(WHITE, '#ab7c69', { roof: 'gabled', to: WEST }), [[-4326.9, -2123.4], [-4326.6, -2192.2], [-4310.6, -2259.5]]),
  ...of(tiled(WHITE, '#ab7c69', { roof: 'gabled', to: SOUTH }), [[-4196.6, -2395.9], [-4267.6, -2183.8], [-4252.8, -2269.1], [-4276.6, -2106.9]]),
  ...of(hipped(WHITE, '#625c5b'), [[-4499, -2876.7], [-4477.2, -2949.7], [-4480.8, -3049.4]]),
  ...of(hipped(WHITE, '#555d63'), [[-3991.1, -1940.4], [-3982, -1891.2], [-3980, -1841.3]]),
  ...of(point, [[-4451, -391.4], [-4420.3, -479.7]]),
  // Long houses round their yards
  [-4485.1, -3158.9, ring(CREAM, '#666160')],
  ...of(ring(BLUSH, '#545d5d'), [[-4482.4, -1644.7], [-4458.2, -1750.1]]),
  ...of(tiled(PINK, '#d9803f'), [[-4102, -3093.6], [-4002.6, -3113.1], [-3984.2, -3150.4], [-4104.6, -3031.2], [-4102.9, -2962.1], [-4001.6, -3073.1]]),
  // Cream under orange tiles, with a shop round its southern end
  [-4080.7, -3160.7, tiled(CREAM, '#cf7a50')], ...of(tiled(CREAM, '#cf7a50', { roof: 'gabled' }), [[-4082.3, -3146.8], [-4069.2, -3158]]), [-4084.3, -3137.8, low(CREAM, '#a4504a')],
  [-4300.6, -1931.8, tiled(YELLOW, '#cf7748', { brick: 1, roof: 'gabled', court: 1 })],
  [-4248.5, -1489.1, tiled(WHITE, '#cf7748', { roof: 'gabled', to: EAST })],
  [-4272.4, -1988.6, high(CREAM, '#5b666f', { to: SOUTH })],
  [-3839.5, -2593.5, slab(WHITE, '#7f8a8a', { tiles: 1, to: WEST })],
  [-3859, -2633.7, low(WHITE, '#d5dadb', 'hipped')], // its hall
  // High slabs of seven to nine floors
  ...of(slab(CREAM, '#c17f84', { to: EAST }), [[-4066, -3074.2], [-4062, -2984.8]]),
  ...of(slab(CREAM, RUST, { to: EAST }), [[-4058.5, -2896.8], [-4086.2, -2806.4]]),
  ...of(slab(CREAM, '#cbb083', { to: WEST, ...vents({ at: [0.14, 0.385, 0.615, 0.86], off: 0.13, size: [0.8, 0.5], up: 0.9, col: '#4c4e4d' }) }), [[-4217.7, -2145.8], [-4176, -2330.5], [-4197.6, -2240.4]]),
  sunlit(lifted(-4152.8, -2514.9, WHITE, '#6d7577', [-0.19, 0.98], 3, 23)),
  sunlit(lifted(-4130.6, -2608.2, WHITE, '#6d7577', [-0.19, 0.98], 3, 23)),
  sunlit(lifted(-4140.4, -2434.1, WHITE, '#6d7577', [-0.21, 0.98], 3, 23)),
  lifted(-4108, -2185.2, PEACH, '#6f796f', [-0.21, 0.98], 4, 26, WEST),
  lifted(-4057.2, -2285.2, PEACH, '#6f796f', [-0.2, 0.98], 3, 22, WEST),
  lifted(-4171.7, -2077.2, PEACH, '#6f796f', [-0.07, 1], 2, 24, WEST),
  // Friskväderstorget: pale panels and pale roofs, the northern one blue up to the second floor, the southern one with red window frames in its end; its lift houses are wide and as pale as the roof
  [-4450.9, -2005.9, high(['#dfe3e5'], '#d3d6d0', { to: WEST, foot: [5.9, '#3f6194'], works: lifts(-4450.9, -2005.9, [-0.16, 0.99], 3, 22, 'white') })],
  sunlit([-4414, -1904.3, high([PANEL], '#d6d8cd', { gable: PANEL, to: WEST, works: lifts(-4414.4, -1902.8, [0.033, 1], 7, 22, 'white', [6.1, 5.5]), art: [redFrames] })]),
  // Väderbodarna: yellow, but stacks of glazed balconies cover nearly all of the west front
  [-4229.6, -1793.9, high(['#d2bd8e'], '#67706f', { plain: 1, balcony: undefined, gable: '#d9c79a', strip: { from: 0.4, to: 0.6, col: '#e6d9c2' }, works: lifts(-4227.4, -1793.6, [0.041, 1], 7, 19.85, 'dark', [3.2, 7.3]), art: [bodar([18.6, 38.3, 58.1, 77.8, 97.5, 117.4], 13.6), bodar([3.1], 5), bodar([134.5], 8.8)] })],
  lifted(-4195.6, -1642.2, WHITE, '#5f686f', [-0.06, 1], 3, 38, WEST),
  lifted(-4265.3, -1563.5, WHITE, '#727b7c', [-0.99, 0.15], 3, 19, SOUTH),
  lifted(-4184, -1543.7, WHITE, '#5b656c', [-0.06, 1], 3, 19, WEST),
  lifted(-4169.4, -1465.2, WHITE, '#59626a', [-0.07, 1], 4, 20, WEST),
  lifted(-4353.6, -532.5, WHITE, '#66717a', [-0.31, 0.95], 5, 13, EAST),
  lifted(-4356.1, -459.2, WHITE, '#66717a', [-0.32, 0.95], 5, 13, EAST),
  lifted(-4295.6, -565.7, WHITE, '#66717a', [0.95, 0.3], 5, 14, SOUTH),
  lifted(-4260.5, -508.8, WHITE, '#66717a', [-0.36, 0.93], 4, 17, WEST),
  lifted(-4348.1, -378.2, WHITE, '#66717a', [-0.32, 0.95], 3, 18, WEST),
  lifted(-4306.7, -438.8, WHITE, '#66717a', [-0.31, 0.95], 4, 17, WEST),
  // Biskopsgården, about 1960: towers of eight to eleven floors, one lift house in the middle
  ...towers(OCHRE, [[-4399.9, -1299], [-4447.3, -1139.8], [-4438.8, -1183.9], [-4404.9, -1213.5], [-4401.6, -1256.5], [-4463.6, -1050.5], [-4450.5, -1093.2]]),
  ...towers(PALE, [[-4348.9, -924.8], [-4303.4, -956.5, 1], [-4260.1, -939.6, 1], [-4233.3, -901.4, 1], [-4290, -826.4], [-4246.4, -853.6]]),
  lifted(-4274.8, -1660.2, WHITE, '#727b7c', [-0.99, 0.16], 3, 19, SOUTH), [-4305.5, -1622.9, tiled(WHITE, '#cf7748', { roof: 'gabled', to: WEST })],
  // Since 2015: white houses, rows and wings under pale or dark sheet
  ...of(modern(WHITE, '#565d61', { to: SOUTH }), [[-4036.1, -3183], [-4033.5, -3153.7]]), [-4089.1, -3182.1, modern(WHITE, '#565d61', { to: EAST, works: BENT })],
  [-4067.3, -3182.8, low(WHITE, '#7a5646')], // the small house in its yard
  sunlit([-2730.6, -2738, modern(WHITE, '#d5dadb')]), sunlit([-2772.9, -2706.7, modern(WHITE, '#d5dadb', { plain: 1 })]), // a school and its hall
  ...of(row, [[-4020.6, -1775.2], [-4019.7, -1742.8], [-4071, -1638.8], [-4005.6, -1586.1], [-4009.6, -1667.8], [-3987.9, -1639.5]]),
  ...of(slab(WHITE, '#6d7f8d', { fresh: 1, tiles: 1, to: SOUTH }), [[-4016.4, -14.8], [-3977.8, -22.8]]),
  [-4034.1, -1619.4, low(WHITE, '#53616c', 'hipped')],
  [-4021.5, 559.4, low(WHITE, '#b9bfc0', 'gabled')],
  // An old institution in the south: cream walls, tiles; two houses of three homes beside it; a care home under low roofs
  ...of(old('#a9614a'), [[-4406.2, 53.1], [-4350.6, 17.4], [-4363.8, -9.6], [-4343.1, 50.8]]),
  [-4247.4, 50.8, old('#cf7748')],
  ...of(old('#c0583f'), [[-4364.8, 247.8], [-4339.3, 268.1]]),
  ...INSTITUTION.map(([x, z, works]) => [x, z, low(CREAM, '#d9dbd8', 'flat', { noPlant: 1, works })]),
  ...of(low(CREAM, '#5f656a', 'gabled'), [[-4139.7, 27.4], [-4094, -3.6], [-4071.8, 3.1]]),
  [-4113, 28.4, low(CREAM, '#625c5b', 'gabled')],
  // Terraces
  // Homes of two floors in the north-east, each a step from the next: cream walls, a flat dark roof
  ...of(low(CREAM, '#5d666b'), [[-2927.2, -2903.1], [-2933.1, -2901.4], [-2939.4, -2900.3], [-2945.8, -2899.1], [-2952.2, -2897.8], [-2958.8, -2896.7], [-3012.2, -2890.8], [-2968.8, -2890.8], [-3007.8, -2885.8], [-3003.2, -2881.1], [-2998.7, -2876.2], [-2906.6, -2873.8], [-2912.9, -2872.2], [-2994.2, -2871.2], [-2919.3, -2870.6], [-2925.6, -2869.1], [-2932.1, -2867.8], [-2989.7, -2866.3], [-2942.5, -2862.3], [-2985.2, -2861.7], [-2980.7, -2857.1], [-2841.7, -2854.4], [-2848.5, -2853.2], [-2976.3, -2852.4], [-2854.8, -2851.6], [-2861.1, -2850.2], [-2867.4, -2848.8], [-2971.8, -2847.7], [-2873.6, -2847.1], [-2880.0, -2845.5], [-2886.4, -2844.2], [-2967.3, -2842.9], [-2892.7, -2842.7], [-2898.9, -2841.2], [-2905.2, -2839.8], [-2962.8, -2837.9], [-2915.8, -2834.6], [-2958.3, -2833.1], [-2953.9, -2828.2], [-2936.9, -2810.8], [-2932.6, -2805.7], [-2928.4, -2800.6], [-2923.2, -2795.8], [-2919.4, -2790.7], [-2914.9, -2785.8], [-2910.4, -2781.1], [-2905.5, -2776.3], [-2901.1, -2771.3], [-2896.7, -2766.6], [-2892.3, -2761.6], [-2887.8, -2756.9], [-2883.2, -2752.2]]),
  ...of(tiled(WHITE, '#cf7748', { roof: 'gabled', plain: 1 }), [[-2963.2, -2581.2], [-2943.4, -2601.2], [-2930.7, -2556.8], [-2921.7, -2620.9]]),
  ...of(low(WHITE, '#5b6469', 'gabled'), [[-2891, -2576.9], [-2870.2, -2554.6]]),
  ...of(low(['#7c6a5b', '#8a7768'], '#4f5558', 'gabled'), [[-4039.8, -1453.3], [-4039, -1488.3], [-4001.3, -1435.9], [-3998.8, -1467]]),
  // Schools, nurseries and squares: one or two floors
  ...of(low(PEACH, '#c4714f', 'hipped', { tiles: 1 }), [[-2709.7, -2786], [-4001, -3004]]),
  ...of(low(CREAM, '#b9694c', 'gabled'), [[-4378.1, -1388.2], [-4428.8, -990.3], [-4208, 604.6]]),
  [-3001.5, -2930.3, low(WHITE, '#75682f')],
  ...of(low(WHITE, '#75682f', 'flat', { planted: 1 }), [[-4281.9, -1965], [-4494.7, -1688.7]]), // a nursery and an annexe under sedum
  ...PARKING_HALLS,
  ...of(low(WHITE, '#5f676a'), [[-4378.2, -2509.4], [-3326.1, -2692.3], [-2829.4, -2572.3], [-4398.5, -2864], [-3995.7, -283.1]]),
  [-4376.8, -2920.2, low(WHITE, '#d9dcda', 'flat', { noPlant: 1, works: SHOPS, solar: { at: SHOP_CELLS } })],
  ...of(low(['#d3cbb9'], '#74777a'), [[-4465.6, -2158.6], [-4462.4, -2096.1]]), // the school by Svarte mosse (T59)
  [-4406.4, -2096.2, low(['#d3cbb9'], '#5b666f')], // its hall
  ...of(low(['#d3cbb9'], '#8d9599'), [[-4081.8, -178.2], [-4150.9, -147.3], [-4487, -1545.4], [-4282.6, -2983.8], [-4266.5, -1815.6], [-4341.7, -1073.2], [-4311.2, -1081.5]]),
  ...of(low(WHITE, '#e0e2df'), [[-4312.2, -707], [-4317.7, -706.5]]),
  [-4451.4, -1875.6, low(WHITE, '#7d8a8a', 'hipped')],
  [-2837.7, -2586.2, low(WHITE, '#7d8a8a')],
  [-2861.7, -2782.6, low(WHITE, '#a9cdb9', 'hipped')],
  ...of(low(['#c9b594'], '#8d9599', 'flat', { cap: COPPER }), [[-4475.4, -692.1]]),
  ...VARVADERSTORGET,
  [-4209.6, -2193.7, low(WHITE, '#8fb59b')],
  // Each part of these two houses has one slope: the middle falls the other way than the eastern one, the halves away from each other
  [-4297.9, -2915.7, slope(BROWN, '#94766f', 0.43, EAST)], [-4305.3, -2915.2, slope(BROWN, '#7a6159', 0.27, WEST)], [-4311.8, -2915.7, slope(BROWN, '#80675d', 0.2, WEST)],
  [-4148.8, 52.6, slope(CREAM, '#626e76', 0.18, WEST)], [-4142.8, 48.3, slope(CREAM, '#535f5f', 0.2, EAST)],
  // A school of five wings; on the gym in the north-west moss lies on one slope
  ...[[-2801.6, -2772.2, '#a9705c'], [-2765.9, -2782.8, '#ab735c'], [-2824.5, -2741, '#b8764f'], [-2805.4, -2722.5, '#b06a4d']].map(([x, z, felt]) => [x, z, low(PEACH, felt, 'gabled', { tiles: 1 })]),
  [-2814.8, -2803.8, low(PEACH, '#a9623f', 'gabled', { tiles: 1, cells: [{ at: [[-2825, -2828.9], [-2790.2, -2791.7], [-2797, -2785.4], [-2831.8, -2822.6]], rows: 1, cols: 1, fill: [1, 1], col: '#6c5f3e' }] })],
  // A villa by the school
  [-2722.4, -2873.1, low(WHITE, '#a4503e', 'half_hipped', { tiles: 1, solar: { parts: [[0, -1, 0.15, 0.9, 0.15, 0.75]] } })],
  [-4268.4, -1745.7, low(WHITE, '#7f8a84')],
  // Shops, halls and garages
  ...of(hall('#c4c8c6', '#c9cdcc'), [[-4175.6, -2868.6], [-4398.2, -1917.2], [-4185.9, -1714.5], [-4143.1, -732.3]]),
  [-4145.6, -716.4, hall('#c4c8c6', '#4c555b')],
  [-4114.5, -845.5, hall('#c3ccce', '#a9bcc2')],
  [-4248.1, 632.2, hall('#b5b3aa', '#545c61', 'gabled')],
  [-4142.2, -778.4, hall('#8d5a4b', '#4d5458', 'gabled')],
  [-4215, -1345.1, hall('#a08372', '#7f888b')],
  [-4401.1, -1702.8, garages('#7c6a4e')],
  [-3169.1, -3186.2, hall('#8a4b3c', '#4d5458', 'gabled')],
  // Parking decks: open sides, asphalt on top
  ...of(deck, [[-4263.5, -3087], [-4356.4, -2614.3], [-4447.4, -2879.8], [-4438.1, -2934]]),
  [-4359.3, -918.5, low(['#b9b6ac'], '#7d8588')],
]);

// for biskopsgarden-west.js, the ground west of this
export { slab, hipped, tiled, box, high, low, hall, garages, of };

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const look = LOOKS[b.look];
    if (!look) continue;
    b.rs = look.roof; // read off the photo; the map has flat roofs on hipped houses
    if (look.hatched) b.tops = hatches(b.r[0]);
    if (look.deck) b.rc = undefined; // as in parking-west.js
    const floor = (look.deck || look.art) && houseAt(look.deck ? FLOORS : VARVADER_FLOORS, b.r[0]);
    if (floor) Object.assign(b, { floor: floor[2], exact: 1, unplanted: !look.deck });
  }
  return found;
}
