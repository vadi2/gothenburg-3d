// Biskopsgården, Länsmansgården and Svartedalen beyond the edge of the map, x -4500 to -2600, z -3200 to 700: every big house there. The villas between them take the look of their size and the colour of their roof.
// Outlines and heights come from pipeline/beyond_edge.py. Roofs, their colours, balconies and the sides they are on, lift houses and solar cells are read off the city's aerial photo of 2025 (CC0), and so are
// walls that catch the sun in it; the walls on a side that shows in no photo have the same colour, and that brick is brick is a guess by its colour. docs/reference/biskopsgarden.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { LOOKS as DECKS } from './parking-west.js';
import { nameLooks, settleHouses } from './settle.js';

const EAST = [1, 0], WEST = [-1, 0], SOUTH = [0, -1];
const CREAM = ['#e6d5a6', '#e0cd9b'], PEACH = ['#e2c3a0', '#dfc7a6'], WHITE = ['#e4e2da', '#dedbd1'], BRICK = ['#b98f7c', '#b38873'], PINK = ['#d2b49e'], BROWN = ['#84553f'], OCHRE = '#cda863', PALE = '#e9e2cd';
const DARK = '#5a6167', RUST = '#9a6158', SAGE = '#7f8a82', COPPER = '#8fb0a0';
const rails = ({ to, court, min = 14 }) => ({ cols: ['#e6e6e2'], every: 4, from: 1, min, ...(to && { to }), ...(court && { court }) });
const home = (walls, { to, court, min, ...more }) => ({ style: LAMELLA, walls, balcony: rails({ to, court, min }), ...more });
/** A long house under a low roof of sheet; balconies on both sides, or only where they face `to`, [east, north]. */
const slab = (walls, sheet, more) => home(walls, { roof: 'gabled', sheet, pitch: 0.2, ...more });
const hipped = (walls, sheet, more) => slab(walls, sheet, { roof: 'hipped', tiles: 1, pitch: 0.32, ...more });
const ring = (walls, sheet) => hipped(walls, sheet, { court: 1 });
const tiled = (walls, felt, more) => home(walls, { roof: 'hipped', tiles: 1, pitch: 0.42, felt, ...more });
const box = (x, z, [ux, uz], l, w, h, skin) => ({ at: [[-l, -w], [l, -w], [l, w], [-l, w]].flatMap(([a, b]) => [x + (a * ux - b * uz) / 2, z + (a * uz + b * ux) / 2].map((v) => Math.round(v * 10) / 10)), skin, walls: h });
/** `n` lift houses in a row, `step` metres apart, on the middle of a roof that runs along `way`, [east, south]. */
const lifts = (x, z, way, n, step, skin = 'dark') => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step).map((s) => box(x + s * way[0], z + s * way[1], way, 5, 4, 2.4, skin));
const high = (walls, felt, more) => home(walls, { roof: 'flat', felt, noPlant: 1, ...more });
/** A tower: plastered fronts with two upright bands of narrow windows, and a long lift house; `sun`: solar cells on both sides of it. */
const tower = (wall, x, z, sun) => ({ style: LAMELLA, walls: [wall], plain: 1, tight: 1, roof: 'flat', felt: '#5b666a', cap: '#dfe2e0', noPlant: 1, works: [box(x, z, [-0.4, 0.92], 12, 5, 2.6, 'dark')],
  ...(sun && { solar: { at: [-7, 7].map((a) => [x + a * 0.92 + 3, z + a * 0.4 - 7, x + a * 0.92 - 3, z + a * 0.4 + 7, 5].map(Math.round)) } }) });
const point = { style: LAMELLA, walls: WHITE, roof: 'hipped', sheet: '#a9b4b0', pitch: 0.3, balcony: rails({}) };
const modern = (walls, felt, more) => high(walls, felt, { fresh: 1, ...more });
const row = { style: LAMELLA, walls: WHITE, roof: 'gabled', sheet: '#aab0b0', pitch: 0.22, fresh: 1, plain: 1 };
const low = (walls, felt, roof = 'flat', more = {}) => ({ style: LAMELLA, walls, roof, plain: 1, ...(roof === 'flat' || more.tiles ? { felt } : { sheet: felt, pitch: 0.3 }), ...more });
const old = (felt) => ({ style: LAMELLA, walls: CREAM, roof: 'gabled', tiles: 1, pitch: 0.6, felt, plain: 1 });
const hall = (wall, felt, roof = 'flat') => ({ style: INDUSTRY, walls: [wall], roof, ...(roof === 'flat' ? { felt } : { sheet: felt, pitch: 0.2, span: 24 }) });
const garages = (felt) => ({ style: INDUSTRY, walls: ['#a9a69d'], roof: 'flat', felt, noPlant: 1 });
const deck = DECKS.parkSmall;
/** One look for several houses. */
const of = (look, places) => places.map(([x, z]) => [x, z, look]);

// Middle of each house (x east, z south, metres) and its look.
export const { LOOKS, named: HOUSES } = nameLooks('biskop', [
  // Länsmansgården and Svartedalen, 1953 to 1960: slabs of three floors with a low roof, most of them in cream plaster
  ...of(slab(CREAM, DARK, { solar: { to: WEST } }), [[-4399.8, -3146.9], [-4388.9, -3077.2], [-4287.6, -3143.9], [-4309.8, -3068.4], [-4421.4, -3015.1], [-4341.6, -3002]]),
  [-4486.1, -2767.7, slab(BRICK, SAGE, { brick: 1, to: SOUTH })],
  ...of(slab(BRICK, SAGE, { brick: 1 }), [[-4450.5, -2678.6], [-4433.8, -2779.9], [-4406.4, -2707.7], [-4491.1, -2660.3]]),
  [-4366.4, -2744.1, slab(BRICK, SAGE, { brick: 1, court: 1 })],
  ...of(slab(PEACH, RUST), [[-4302.2, -1174.5], [-4264.1, -1254.8], [-4232.6, -1139.3], [-4464.4, -953.2], [-4458.9, -878.5], [-4418, -880.2], [-4402.6, -939.6], [-4266.1, -1081.2], [-4205.1, -994.4], [-4451, -796.5], [-4414.1, -757.4], [-4377.6, -711.5]]),
  [-4376, -792.8, slab(PEACH, RUST)],
  ...of(slab(CREAM, DARK, { to: WEST }), [[-4495.4, -361.8], [-4455.6, -441.4], [-4461.2, -336.6], [-4415.8, -429.8]]),
  ...of(slab(BROWN, '#7d625a', { brick: 1, to: EAST }), [[-3754.8, -2756.9], [-3748, -2717.1], [-3752, -2679.3]]),
  ...of(tiled(WHITE, '#9d6450', { roof: 'gabled', to: WEST }), [[-4326.9, -2123.4], [-4326.6, -2192.2], [-4310.6, -2259.5]]),
  ...of(tiled(WHITE, '#9d6450', { roof: 'gabled', to: SOUTH }), [[-4196.6, -2395.9], [-4267.6, -2183.8], [-4252.8, -2269.1], [-4276.6, -2106.9]]),
  ...of(hipped(WHITE, '#625c5b'), [[-4499, -2876.7], [-4477.2, -2949.7], [-4480.8, -3049.4]]),
  ...of(hipped(WHITE, '#555d63'), [[-3991.1, -1940.4], [-3982, -1891.2], [-3980, -1841.3]]),
  ...of(hipped(BRICK, '#a57e76', { brick: 1, to: SOUTH }), [[-2639.7, -2812.2], [-2606.2, -2789.7]]),
  ...of(hipped(BRICK, '#a57e76', { brick: 1, to: SOUTH, min: 9 }), [[-2636.1, -2753.3], [-2600.2, -2744.8]]),
  ...of(point, [[-4451, -391.4], [-4420.3, -479.7]]),
  // Long houses round their yards
  [-4485.1, -3158.9, ring(CREAM, '#666160')],
  [-4471.7, -1685.2, ring(WHITE, '#59645f')],
  ...of(tiled(BRICK, '#b8694f', { brick: 1 }), [[-2704.9, -2697.9], [-2668.7, -2645.4], [-2610.8, -2595.4]]),
  ...of(tiled(BRICK, '#c97a58', { brick: 1, roof: 'gabled', to: SOUTH }), [[-2723.8, -2598.2], [-2681.6, -2560.9]]),
  ...of(tiled(PINK, '#d9803f'), [[-4102, -3093.6], [-4077.8, -3148.8], [-4002.6, -3113.1], [-3984.2, -3150.4], [-4104.6, -3031.2], [-4102.9, -2962.1], [-4001.6, -3073.1]]),
  [-4300.6, -1931.8, tiled(WHITE, '#cf7748', { roof: 'gabled', court: 1 })],
  [-4248.5, -1489.1, tiled(WHITE, '#cf7748', { roof: 'gabled', to: EAST })],
  [-4272.4, -1988.6, high(CREAM, '#5b666f', { to: SOUTH })],
  [-3850.4, -2594.3, slab(WHITE, SAGE, { to: WEST })],
  // High slabs of seven to nine floors
  ...of(slab(CREAM, '#c17f84', { to: EAST }), [[-4066, -3074.2], [-4062, -2984.8]]),
  ...of(slab(CREAM, RUST, { to: EAST }), [[-4058.5, -2896.8], [-4086.2, -2806.4]]),
  ...of(slab(CREAM, '#cfc9b6', { to: WEST }), [[-4217.7, -2145.8], [-4176, -2330.5], [-4197.6, -2240.4]]),
  [-4152.8, -2514.9, high(WHITE, '#6d7577', { works: lifts(-4152.8, -2514.9, [-0.19, 0.98], 3, 20) })],
  [-4130.6, -2608.2, high(WHITE, '#6d7577', { works: lifts(-4130.6, -2608.2, [-0.19, 0.98], 3, 20) })],
  [-4140.4, -2434.1, high(WHITE, '#6d7577', { works: lifts(-4140.4, -2434.1, [-0.21, 0.98], 3, 20) })],
  [-4108, -2185.2, high(PEACH, '#6f796f', { to: WEST, works: lifts(-4108, -2185.2, [-0.21, 0.98], 4, 26) })],
  [-4057.2, -2285.2, high(PEACH, '#6f796f', { to: WEST, works: lifts(-4057.2, -2285.2, [-0.2, 0.98], 3, 22) })],
  [-4173.4, -2074.2, high(PEACH, '#6f796f', { to: WEST, works: lifts(-4173.4, -2074.2, [-0.07, 1], 2, 24) })],
  [-4450.9, -2005.9, high(WHITE, '#5f686c', { to: WEST, works: lifts(-4450.9, -2005.9, [-0.16, 0.99], 3, 22) })],
  [-4414, -1904.3, high(WHITE, '#59646c', { to: WEST, works: lifts(-4414, -1904.3, [0.03, 1], 6, 25) })],
  [-4229.6, -1793.9, high(WHITE, '#67706f', { to: WEST, works: lifts(-4229.6, -1793.9, [-0.04, 1], 7, 19) })],
  [-4195.6, -1642.2, high(WHITE, '#6b6866', { to: WEST, works: lifts(-4195.6, -1642.2, [-0.06, 1], 3, 38) })],
  [-4264.9, -1561.5, high(WHITE, '#727b7c', { to: SOUTH, works: lifts(-4264.9, -1561.5, [-0.99, 0.15], 3, 19) })],
  [-4183.4, -1541.7, high(WHITE, '#5b656c', { to: WEST, works: lifts(-4183.4, -1541.7, [-0.06, 1], 3, 19) })],
  [-4169.4, -1465.2, high(WHITE, '#59626a', { to: WEST, works: lifts(-4169.4, -1465.2, [-0.07, 1], 4, 20) })],
  [-4353.6, -532.5, high(WHITE, '#66717a', { to: EAST, works: lifts(-4353.6, -532.5, [-0.31, 0.95], 5, 13) })],
  [-4356.1, -459.2, high(WHITE, '#66717a', { to: EAST, works: lifts(-4356.1, -459.2, [-0.32, 0.95], 5, 13) })],
  [-4295.6, -565.7, high(WHITE, '#66717a', { to: SOUTH, works: lifts(-4295.6, -565.7, [0.95, 0.3], 5, 14) })],
  [-4260.5, -508.8, high(WHITE, '#66717a', { to: WEST, works: lifts(-4260.5, -508.8, [-0.36, 0.93], 4, 17) })],
  [-4348.1, -378.2, high(WHITE, '#66717a', { to: WEST, works: lifts(-4348.1, -378.2, [-0.32, 0.95], 3, 18) })],
  [-4306.7, -438.8, high(WHITE, '#66717a', { to: WEST, works: lifts(-4306.7, -438.8, [-0.31, 0.95], 4, 17) })],
  // Biskopsgården, about 1960: towers of eight to eleven floors, one lift house in the middle
  [-4399.9, -1299, tower(OCHRE, -4399.9, -1299)],
  [-4447.3, -1139.8, tower(OCHRE, -4447.3, -1139.8)],
  [-4438.8, -1183.9, tower(OCHRE, -4438.8, -1183.9)],
  [-4404.9, -1213.5, tower(OCHRE, -4404.9, -1213.5)],
  [-4401.6, -1256.5, tower(OCHRE, -4401.6, -1256.5)],
  [-4463.6, -1050.5, tower(OCHRE, -4463.6, -1050.5)],
  [-4450.5, -1093.2, tower(OCHRE, -4450.5, -1093.2)],
  [-4348.9, -924.8, tower(PALE, -4348.9, -924.8)],
  [-4303.4, -956.5, tower(PALE, -4303.4, -956.5, 1)],
  [-4260.1, -939.6, tower(PALE, -4260.1, -939.6, 1)],
  [-4233.3, -901.4, tower(PALE, -4233.3, -901.4, 1)],
  [-4290, -826.4, tower(PALE, -4290, -826.4)],
  [-4246.4, -853.6, tower(PALE, -4246.4, -853.6)],
  [-4274.8, -1660.2, high(WHITE, '#727b7c', { to: SOUTH, works: lifts(-4274.8, -1660.2, [-0.99, 0.16], 3, 19) })], [-4305.5, -1622.9, tiled(WHITE, '#cf7748', { roof: 'gabled', to: WEST })],
  // Since 2015: white houses, rows and wings under pale or dark sheet
  ...of(modern(WHITE, '#565d61', { to: SOUTH }), [[-4089.1, -3182.1], [-4036.1, -3183], [-4033.5, -3153.7]]),
  [-2748.3, -2723.7, modern(WHITE, '#d5dadb')],
  ...of(row, [[-4019.8, -1770.7], [-4019.7, -1742.8], [-4069, -1636.4], [-4005.1, -1584.8], [-4009.6, -1667.8], [-3987.6, -1637.3]]),
  ...of(slab(WHITE, '#6d7f8d', { fresh: 1, to: SOUTH }), [[-4016.4, -14.8], [-3977.8, -22.8]]),
  [-4034.1, -1619.4, low(WHITE, '#53616c', 'hipped')],
  [-4021.5, 559.4, low(WHITE, '#b9bfc0', 'gabled')],
  // An old institution in the south: cream walls, tiles; two houses of three homes beside it; a care home under low roofs
  ...of(old('#a9614a'), [[-4406.2, 53.1], [-4350.6, 17.4], [-4363.8, -9.6], [-4343.1, 50.8]]),
  [-4247.4, 50.8, old('#cf7748')],
  ...of(old('#c0583f'), [[-4364.8, 247.8], [-4339.3, 268.1]]),
  ...of(low(CREAM, '#d9dbd8'), [[-4393.8, 40.1], [-4328.7, -2.9], [-4325.9, 24.3]]),
  ...of(low(CREAM, '#5f656a', 'gabled'), [[-4147.4, 51.3], [-4139.7, 27.4], [-4094, -3.6], [-4071.8, 3.1]]),
  [-4113, 28.4, low(CREAM, '#7a6257', 'gabled')],
  // Terraces
  ...of(tiled(WHITE, '#cf7748', { roof: 'gabled', plain: 1 }), [[-2963.2, -2581.2], [-2943.4, -2601.2], [-2930.7, -2556.8], [-2921.7, -2620.9]]),
  ...of(low(WHITE, '#5b6469', 'gabled'), [[-2891, -2576.9], [-2870.2, -2554.6]]),
  [-2968.8, -2890.8, low(WHITE, '#8b9294', 'gabled')],
  ...of(low(['#7c6a5b', '#8a7768'], '#4f5558', 'gabled'), [[-4039.8, -1453.3], [-4039, -1488.3], [-4001.3, -1435.9], [-3998.8, -1467]]),
  // Schools, nurseries and squares: one or two floors
  ...of(low(PEACH, '#c4714f', 'hipped', { tiles: 1 }), [[-2798.8, -2769.8], [-2709.7, -2786], [-4001, -3004]]),
  ...of(low(CREAM, '#b9694c', 'gabled'), [[-4378.1, -1388.2], [-4428.8, -990.3], [-4208, 604.6]]),
  ...of(low(WHITE, '#75682f'), [[-3001.5, -2930.3], [-3964.6, -2748.8], [-4079.9, -2425.9], [-4281.9, -1965]]),
  ...of(low(WHITE, '#5f676a'), [[-4378.2, -2509.4], [-3326.1, -2692.3], [-2830.5, -2575], [-4398.5, -2864], [-3995.7, -283.1]]),
  [-4376.8, -2920.2, low(WHITE, '#d9dcda')],
  ...of(low(['#d3cbb9'], '#8d9599'), [[-4465.6, -2158.6], [-4406.4, -2096.2], [-4462.4, -2096.1], [-4081.8, -178.2], [-4150.9, -147.3], [-4487, -1545.4], [-4282.6, -2983.8], [-4266.5, -1815.6], [-4341.7, -1073.2], [-4311.2, -1081.5]]),
  [-4317.7, -706.5, low(WHITE, '#e0e2df')],
  [-4451.4, -1875.6, low(WHITE, '#7d8a80', 'hipped')],
  [-2861.7, -2782.6, low(WHITE, '#a9cdb9', 'hipped')],
  ...of(low(['#c9b594'], '#8d9599', 'flat', { cap: COPPER }), [[-4475.4, -692.1], [-4459.3, -586.3], [-4428.4, -528], [-4418.2, -597.8]]),
  [-4209.6, -2193.7, low(WHITE, '#8fb59b')],
  [-4303.9, -2915.7, low(BROWN, '#7d625a')],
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
  ...of(deck, [[-4263.5, -3087], [-4356.4, -2614.3], [-4186.6, -1383.6], [-4447.4, -2879.8], [-4438.1, -2934]]),
  [-4359.3, -918.5, low(['#b9b6ac'], '#7d8588')],
]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const look = b.look?.startsWith('biskop') && LOOKS[b.look];
    if (!look) continue;
    b.rs = look.roof; // read off the photo; the map has flat roofs on hipped houses
    if (look.deck) b.rc = undefined; // as in parking-west.js
  }
  return found;
}
