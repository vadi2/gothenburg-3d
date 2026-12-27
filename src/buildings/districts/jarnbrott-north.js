// Järnbrott north of the villas, x -2720 to -2000, z 5178 to 5765: the "house of the future" quarter of 1950 to 1953 by Televisionsgatan, Rundradiogatan, Antenngatan, Bildradiogatan and Flygradiogatan, Radiotorget with its shops, and the
// quarter by Transistorgatan and Frekvensvägen that came between the ice hall and the park later. Outlines and heights: the city's survey (pipeline/far/jarnbrott-north.json). What the walls are made of: the city's survey of the district's heritage
// (Kulturmiljöunderlag Frölunda) and the south walls that show in its aerial photo of 2025; roofs, balconies and solar cells: that photo. Guesses: the walls of works, garages and the care homes' yards. docs/reference/jarnbrott.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';

const CREAM = '#e4d8b4', WHITE = '#e6e3da', YELLOW = '#e3cd92', PALE = '#dcdad2', BROWN = '#8b6254', PINK = '#9a6c60', ORANGE = '#bb6a45';
export const rails = (col, more) => ({ cols: [col], every: 3, from: 1, min: 14, ...more });
export const home = (walls, felt, more) => ({ style: LAMELLA, walls: [].concat(walls), grounded: 1, sober: 1, roof: 'gabled', tiles: 1, pitch: 0.4, felt, ...more });
const bent = (walls, felt, more) => home(walls, felt, { roof: 'hipped', bend: 1, ...more });
export const flat = (walls, felt, more) => ({ style: LAMELLA, walls: [].concat(walls), grounded: 1, sober: 1, roof: 'flat', felt, cap: '#d9dad6', stack: 0, ...more });
const SOUTH = [0, 1], WEST = [-1, 0], EAST = [1, 0];
/** Seven floors in sheet since 1982, white and yellow; the balconies stand in a bay on the south. */
const tower = (walls, felt) => flat(walls, felt, { noPlant: 1, foot: [3, '#a9a59a'], balcony: rails('#e8e6de', { every: 2, min: 9, to: [0, -1] }) });
/** Four of 1952 by Bildradiogatan: the front changes its colour every 12 m or so, and an entrance of its own. */
const painted = (more) => bent([CREAM, '#d9b98f', '#c7cfc2', '#e6dfcf', '#d8a98c', '#c3cdd2', '#e0cf9a'], BROWN, { pitch: 0.38, hues: { cols: ['#e4d8b4', '#d3a88a', '#c5cebf', '#e8e3d6', '#d9bd86', '#bfc9ce', '#d8b6a4'], every: 12 }, ...more });
/** Nine point houses of 1952: pale roughcast over a storey with garages, in two or three parts that each have a gable. */
const point = home(WHITE, '#c26f40', { pitch: 0.34, foot: [2.6, '#a7a298'], balcony: rails('#d8d6cd', { every: 2, min: 7 }) });
const slab = (wall, felt, more) => home(wall, felt, { brick: 1, balcony: rails('#e6e4dc', { to: [0.35, -1] }), ...more });
/** The two bent lines of Flygradiogatan: brick on a high cellar, green balconies to the south-east. */
const radio = (wall) => home(wall, ORANGE, { brick: 1, loft: 1.2, balcony: rails('#6f8a72', { to: [0.5, -1] }) });
/** Rows of the 1990s: pale render under black roofs, a pale dormer over every window. */
const black = home(['#e0cf9f', '#dccb9c'], '#3b3f45', { tiles: 0, pasted: 1, pitch: 0.55, steep: 1, boxes: { sill: 0.5, bay: 6.4, wide: 1, col: '#d5d6d2', lid: '#d9dbd7' } });
/** Their neighbours, four to seven floors high under pale sheet, with stripes of coloured panels between the windows. */
const pale = (stripe, more) => ({ style: LAMELLA, walls: [WHITE], grounded: 1, sober: 1, roof: 'hipped', pitch: 0.24, sheet: '#c3cbd0', stack: 0, balcony: rails('#d5d8d8', { every: 4 }), ...(stripe && { fields: { col: stripe, at: [[0.08, 0.16], [0.28, 0.36], [0.48, 0.56], [0.68, 0.76]] } }), ...more });
const pastel = (wall) => home(wall, '#a8705f', { pitch: 0.36, balcony: undefined, plain: 1 });
/** Link houses of 1951: one floor and an attic under a steep roof, with a strong chimney of yellow brick. */
export const link = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, grounded: 1, sober: 1, roof: 'gabled', tiles: 1, pitch: 0.75, steep: 1, stack: 0, chimneys: [{ at: [0.3], off: 0.15, size: [0.45, 0.4], up: 1, col: '#c5a467', brick: 1 }], dormers: 'gables', ...more });
export const works = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1, ...more });
export const garages = (wall, felt) => works(wall, felt, { board: 0.25 });
const shops = (wall, felt, more) => flat(wall, felt, { plain: 1, foot: [3.2, '#5b6266'], ...more });
/** Shop windows under a canopy towards the square, [east, north]. */
const toSquare = (...to) => ({ shop: { to, h: 2.8, canopy: '#8b8f8c', portal: WHITE, every: 11, min: 9 } });
const red = { roof: 'gabled', pitch: 0.12, sheet: '#b2433f' };
const shed = { style: PLAIN, walls: ['#7a6552'], roof: 'flat', felt: '#5b6266', cap: '#4a4f50', board: 0.2, noPlant: 1 };

const { LOOKS, named } = nameLooks('jarnbrottNorth', [
  // Akustikvägen: the long line that steps along the edge of the hill, three floors under orange tiles
  ...floors(3, [...all(home(CREAM, '#c07050', { balcony: rails(PALE, { to: [-1, -0.2] }) }), [[-2591.4, 5326.9], [-2609.7, 5399.9], [-2631.4, 5440.3], [-2631.1, 5476.4]]), ...all(home('#e8dfc6', '#c4754f', { balcony: rails(PALE, { to: [-1, -0.8] }) }), [[-2625.7, 5507.9], [-2614.1, 5537.4], [-2596.7, 5563.9], [-2574.1, 5586.3], [-2544.7, 5607.3], [-2524.2, 5646.3]])]),
  // Round the green of 1952: yellow render, brown tiles, the garages between them
  ...floors(3, [...all(home(YELLOW, BROWN, { balcony: rails('#dfe0da', { to: [-1, 0] }) }), [[-2556.8, 5348.1], [-2524.3, 5379.4], [-2493.8, 5426.1]]), ...all(home(YELLOW, BROWN, { balcony: rails('#7f95a8', { to: [0, -1] }) }), [[-2485.4, 5326.4]]),
    ...all(home('#c98a62', '#9b6d5e', { balcony: rails('#e6e4dc', { to: [0, -1] }) }), [[-2259.2, 5331.7]]), ...all(home('#a9583f', '#8a5d4c', { brick: 1, balcony: rails(PALE, { to: [-1, -0.4] }) }), [[-2151.8, 5337.6]])]),
  // Relägatan: a zigzag, with entrances and balconies on the south
  ...floors(3, all(home('#e2c096', PINK, { balcony: rails('#eceae2', { to: [0, -1] }) }), [[-2244.2, 5361.8], [-2220.8, 5394.6], [-2197.3, 5427.4], [-2159.9, 5464.2]])),
  // The point houses in the wood between, and the two groups of seven floors
  ...floors(4, all(point, [[-2263.8, 5402.8], [-2246, 5441.2], [-2223.3, 5479.7], [-2184.8, 5501.6], [-2138.6, 5509.6], [-2177.8, 5601.9], [-2168.2, 5607.7], [-2257.4, 5668.4], [-2213.6, 5639.9], [-2204.1, 5645.9], [-2308, 5675.8], [-2298.4, 5681.8], [-2247.9, 5674.5]])),
  ...floors(7, [...all(tower([CREAM, '#e6dcae'], '#d3d8d6'), [[-2561.4, 5420.6], [-2566.8, 5473.8], [-2563.8, 5528.4], [-2530.9, 5569.9]]), ...all(tower([WHITE, '#e9e2c4'], '#54585e'), [[-2050.4, 5400.9], [-2051.7, 5452.9], [-2052.7, 5504.9]])]),
  // Experimenthuset, 1953: six floors, a trial of flats that can be rearranged, in three materials
  ...floors(6, all(flat(['#d9dad4'], '#4d5157', { noPlant: 1, stretch: [{ to: EAST, from: 0, upto: 0.34, col: '#b9bfc0' }, { to: EAST, from: 0.66, upto: 1, col: '#e6e2d4' }, { to: WEST, from: 0, upto: 0.34, col: '#e6e2d4' }, { to: WEST, from: 0.66, upto: 1, col: '#b9bfc0' }] }), [[-2437.4, 5405.8]])),
  // What fills the bends of the two lines: narrow stairs under low lids
  ...floors(3, [...all(flat(CREAM, '#b07a58', { noPlant: 1, plain: 1, cap: '#b07a58' }), [[-2631.3, 5460.4], [-2629.3, 5492.9], [-2620.9, 5523.4], [-2606.4, 5551.6], [-2586.4, 5576.1], [-2561.6, 5595.9]]),
    ...all(flat('#a45a40', '#b4bcbc', { noPlant: 1, plain: 1, brick: 1 }), [[-2138.4, 5628.9], [-2162.3, 5658.9]]), ...all(flat('#cfae6e', '#c0c6c2', { noPlant: 1, plain: 1, brick: 1 }), [[-2259.4, 5753.2], [-2234.8, 5740], [-2287, 5759.1]])]),
  // Bildradiogatan
  ...floors(3, all(painted(), [[-2452.8, 5472.2], [-2394.6, 5554.6], [-2326.4, 5613.2], [-2235.8, 5575.6]])),
  // Rundradiogatan: four slabs in steps, the second under a white roof with a glasshouse along its south side
  ...floors(3, [...all(slab('#cdb27e', PINK), [[-2440.4, 5616.6], [-2437.4, 5699.9], [-2438.1, 5740.4]]), ...all(slab('#cdb27e', undefined, { tiles: 0, sheet: '#e4e5e0' }), [[-2441.3, 5657.3]]), ...all(home(WHITE, PINK, { balcony: rails(PALE, { to: [0.6, -1] }) }), [[-2183.6, 5547.8], [-2359.2, 5673.1], [-2333.8, 5712.4]])]),
  // Flygradiogatan
  ...floors(3, [...all(radio('#a45a40'), [[-2132.1, 5614.6], [-2151.1, 5643.2], [-2181.8, 5682.6]]), ...all(radio('#cfae6e'), [[-2247.8, 5745.8], [-2223.6, 5729.8], [-2310.7, 5758.4], [-2274, 5755.6]])]),
  // Radiotorget, 1952: shops below, homes and offices over them, red roofs
  ...floors(5, all(home('#bb6844', '#8d5449', { brick: 1, tiles: 0, foot: [3.4, '#6b5a50'], balcony: rails('#e2ddd0', { to: [1, -0.5] }) }), [[-2114.6, 5571.4]])), ...floors(6, all(flat(WHITE, undefined, { ...red, foot: [3, '#a59c8f'], balcony: rails('#9ea5a6', { to: [-0.6, -1] }) }), [[-2090.5, 5601.4]])),
  ...all(shops(WHITE, undefined, { ...red, ...toSquare([1, 0]) }), [[-2065.2, 5560.4]]), ...all(shops(WHITE, undefined, { ...red, sheet: '#b8583f', ...toSquare([1, 0], [0, 1]) }), [[-2044.2, 5596.3]]), ...all(shops('#d9d8d0', '#b9bab0'), [[-2072.2, 5592.2]]),
  ...all(shops('#e2e1da', '#4a4f56', { noPlant: 1, solar: { at: [[-2016.6, 5509, -2020.4, 5527, 7], [-2021.6, 5534, -2023.4, 5550, 8]] } }), [[-2020.2, 5529.8]]),
  // The quarter of the 1990s
  ...floors(2, all(black, [[-2656.9, 5543.6], [-2644.9, 5567.4], [-2632.6, 5590.4], [-2605.2, 5622.8], [-2585.9, 5640.2], [-2578.1, 5660.1], [-2558.9, 5682.4]])), ...floors(4, all(pale(), [[-2667.4, 5624.7], [-2632.7, 5665.1]])), ...floors(5, all(pale(), [[-2599.4, 5706.7]])), ...floors(6, all(pale('#b5523c'), [[-2719.9, 5652.6], [-2678.2, 5677.9]])), ...floors(7, all(pale('#d9b45a'), [[-2640.2, 5715.1]])),
  ...floors(4, all({ style: LAMELLA, walls: ['#d9d7cd'], grounded: 1, sober: 1, roof: 'gabled', pitch: 0.4, sheet: '#8797a2', stack: 0, boxes: { sill: 0.6, bay: 14, wide: 2, col: '#9aa6ad' }, balcony: rails('#c9ced0', { to: [1, -0.6] }) }, [[-2546.2, 5731.4]])),
  // Antenngatan, 1952: two floors in pastel since the 1980s; the link houses south of it, each roof as it is today
  ...all(pastel('#e6dcc0'), [[-2060.3, 5647.9], [-2081.2, 5707.7]]), ...all(pastel('#e0c3a8'), [[-2092.2, 5670.6], [-2119.2, 5751.8]]), ...all(pastel('#d9dccb'), [[-2043, 5686.6], [-2077.5, 5746.8]]),
  ...[[-2003.7, 5662.7, '#485860'], [-2017.8, 5693.7, '#b07060'], [-2007.9, 5694.9, '#b88868'], [-2031.8, 5724.5, '#d08848'], [-2022, 5725.8, '#986858'], [-2012, 5727.1, '#a87060'], [-2002.2, 5728.4, '#586060'], [-2050.8, 5757, '#b88868'], [-2040.9, 5758.2, '#686870'], [-2007.2, 5764, '#e0b098']].map(([x, z, k], i) => [x, z, link(i % 3 === 1 ? '#d9cda6' : '#cdb070', { felt: k })]),
  // Järnbrottshus, Björkås, the preschools, the school by Nymilsgatan
  ...all(home('#cf9c74', '#c97a48', { brick: 1, wings: 1, pitch: 0.34, balcony: undefined, plain: 1 }), [[-2134.2, 5405.6]]), ...all(home('#dccfae', '#a3705d', { wings: 1, pitch: 0.4, plain: 1 }), [[-2125.7, 5718.7], [-2168.8, 5755.4]]),
  ...all(flat('#c9ccc8', '#6b7780', { plain: 1, fresh: 1, noPlant: 1, solar: { at: [[-2684, 5459, -2664, 5461, 8]] } }), [[-2675.7, 5467.8]]), ...all(home('#e2dccb', '#56616a', { tiles: 0, roof: 'hipped', pitch: 0.25, plain: 1 }), [[-2523.9, 5492.5], [-2516.1, 5507.5]]),
  ...floors(2, [...all(flat('#ddd5c3', '#41464b', { plain: 1 }), [[-2559.1, 5197.4], [-2565.7, 5232.6]]), ...all(home('#ddd5c3', '#bd7a5e', { balcony: undefined, plain: 1, pitch: 0.36 }), [[-2573.4, 5214.2], [-2553.3, 5215.9]])]),
  // Offices, works and what one parks in
  ...all(works('#c9c6bb', '#7e8b93'), [[-2133.9, 5315.9], [-2120.7, 5313.9], [-2121.2, 5336.4]]), ...all(flat('#d8d2c2', '#5d6b74', { plain: 1 }), [[-2106.8, 5335.8]]), ...all(works('#dcdad3', '#a5acb2'), [[-2023.5, 5331.4]]), ...all(works('#c4c6c4', '#66737b'), [[-2018.5, 5349.4]]), ...all(works('#b98c6c', '#c0917f'), [[-2187.6, 5380.1]]),
  ...all(works('#a9adaf', '#7a868e'), [[-2719.1, 5551.8]]), ...all({ ...works('#b5b4ae', '#93938f'), paved: 1, deck: ['#8f8d89'] }, [[-2675.7, 5219.1], [-2112.7, 5249.2], [-2092.4, 5537.6], [-2687.6, 5602.9]]),
  ...all(garages('#c9c2b2', '#6b787c'), [[-2538.3, 5363.4], [-2506.6, 5395.2], [-2233.3, 5378.9], [-2209.8, 5411.6], [-2186.4, 5444.4], [-2179.9, 5334.8], [-2038.1, 5658.5]]), ...all(garages('#a5503f', '#96574b'), [[-2468.1, 5587.8]]),
  ...all(shed, [[-2587.4, 5300.4], [-2559.2, 5318.9], [-2406.2, 5322.6], [-2515.5, 5420.3], [-2578.6, 5445.6], [-2659.9, 5439.1], [-2618.2, 5420.9], [-2697.9, 5626.9], [-2535, 5629.2], [-2488, 5614.2], [-2471.1, 5638.1], [-2163.4, 5734.5], [-2063.4, 5726.4], [-2492, 5753.9], [-2681, 5636.5], [-2666.8, 5652.8], [-2646.5, 5676.8], [-2629.9, 5691.3], [-2620.4, 5730.3], [-2611.4, 5717.3], [-2465.8, 5681.4]]),
  // Stairs and lifts that stand against the houses of the 1990s
  ...all({ style: PLAIN, walls: ['#dcdcd6'], blind: 1, gable: '#dcdcd6', roof: 'flat', felt: '#b9c0c2', cap: '#c9ced0', noPlant: 1, shut: 1 }, [[-2646.8, 5706.4], [-2633.8, 5709.4], [-2606.2, 5700.4], [-2599.7, 5694.7], [-2591.9, 5712.5], [-2590.1, 5698.6], [-2632.4, 5722.8]]),
]);
export { LOOKS };

/** Looks and roofs for the north of Järnbrott. */
export function settle(buildings) {
  const names = new Set(Object.keys(LOOKS)), found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (names.has(b.look) && (b.words === 'V' || b.words === 'W')) b.gables = b.words; // a ridge the short way, or one for each wing
  return found;
}
