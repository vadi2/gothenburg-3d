// The north of Slätta Damm, beyond the edge of the map (pipeline/beyond_edge.py): the slabs, the square houses and the estate north of Scholandersgatan, the school,
// and the flat-roofed rows west of Björlandavägen. The point houses and the first zigzag block: bjurslatt.js; what stands west of x -2600: biskopsgarden.js. The terraced homes: gulmarevagen.js.
// Roofs, chimneys, solar panels and where the balconies are: the city's aerial photo of 2025. Heights: measured. The red brick, the tiles and the lantern of the
// pensioners' house: Göteborgs stadsmuseum's conservation programme, part 1, page 352. Assumed, since no photo from the street was found: all other walls.
import { LAMELLA } from '../styles.js';
import { all, houseAt, keepDecks, settleHouses } from './settle.js';

const PLINTH = [0.7, '#a39e92'], PALE = '#c4c5bb', RED = '#a8553f', SMOKE = '#5b5450', WHITE = '#dcdbd4';
const SOUTH = [-0.12, -0.99], WEST = [-0.99, 0.1], EAST = [0.99, -0.1];
const house = (wall, roof, more) => ({ style: LAMELLA, plain: 1, stack: 0, lights: 0, walls: [wall], roof, ...more });
const slab = (wall, felt, more) => house(wall, 'gabled', { tiles: 1, pitch: 0.45, felt, foot: PLINTH, ...more });
const sides = (to, every = 3) => ({ cols: ['#dfdfda'], every, from: 0, to });
/** Flat roofs under dark sheet: homes of about 2000. */
const modern = (deck, more) => house(WHITE, 'flat', { fresh: 1, noPlant: 1, cap: '#5a646b', deck: [deck], ...more });

export const LOOKS = {
  northOrange: slab('#ddd4bc', '#e0905f', { balcony: sides(SOUTH) }),
  northPink: slab('#d8cda9', '#d99a78', { balcony: sides(SOUTH) }),
  northCopper: slab('#ddd4bc', '#d2794a', { balcony: sides(WEST) }), // the two that stand across the street
  northStep: slab('#e0dbcb', '#de9065', { balcony: sides(SOUTH, 4) }), // half of a slab of two parts, one stepped back
  northStepAcross: slab('#e0dbcb', '#dd8450', { balcony: sides(EAST, 4) }),
  northHips: house('#d8cda9', 'hipped', { tiles: 1, pitch: 0.5, felt: '#a98a78', foot: PLINTH, balcony: sides(WEST) }),
  northSquare: house('#dfdacb', 'hipped', { tiles: 1, pitch: 0.5, felt: '#dd9066', foot: PLINTH, balcony: sides(SOUTH, 2) }),
  northPyramid: house('#dfdacb', 'hipped', { tiles: 1, pitch: 0.45, felt: '#c09a8c', foot: PLINTH, balcony: sides(SOUTH, 2) }),
  northPension: house('#8f4f40', 'hipped', { brick: 1, tiles: 1, pitch: 0.55, felt: '#d9824f' }),
  estate: modern('#55626b', { balcony: sides([-0.3, -0.95], 2) }),
  estateSide: modern('#55626b', { balcony: sides([0.99, 0.05], 2) }),
  estateRow: modern('#55626b', { balcony: sides([-0.83, 0.55], 1) }), // a balcony before every flat on the side away from the road
  estatePale: modern('#8b919e', { balcony: sides([0.95, 0.3], 3) }),
  northChain: modern('#68757d'), // two floors
  northLong: modern('#66727b'), northLink: modern('#66727b', { shut: 1 }), // the narrow parts between the houses of a row
  northSchool: house('#d9d6cc', 'flat', { hall: 1, noPlant: 1, cap: '#d2d4d2', deck: ['#c9ccca'] }),
  northShed: house('#8b7a68', 'flat', { cap: '#5a646b', deck: ['#66727b'] }),
  // Two long houses of two floors just beyond that part, with a shed each: brown-pink tiles, each house in two steps.
  northLane: slab('#d8cda9', '#b08f82'),
  northLaneShed: house('#d8cda9', 'gabled', { tiles: 1, pitch: 0.4, felt: '#a88c7e', shut: 1 }),
  northHut: house('#8d4f42', 'gabled', { pitch: 0.4, felt: '#c98363' }), // sheds and bicycle stores under tiles
};

// The middle of each house, x east and z south in metres.
const HOUSES = [
  ...all('northOrange', [[-2238.5, -2588.4]]),
  ...all('northPink', [[-2171.6, -2575.8]]),
  ...all('northCopper', [[-2187.3, -2625.3]]),
  ...all('northStepAcross', [[-2230.3, -2650.6], [-2225.2, -2680.6]]),
  ...all('northStep', [[-2065.1, -2555.3], [-2106.8, -2562.9], [-2005.8, -2682.9], [-1972.7, -2675.3], [-1994.3, -2636.9], [-2027.8, -2644.6], [-2013.9, -2598.8], [-2048.9, -2606.6]]),
  ...all('northHips', [[-2275.1, -2674.8], [-2283.7, -2614]]),
  ...all('northSquare', [[-1932.5, -2649.6], [-1954.8, -2611.2], [-1977, -2572.8]]),
  ...all('northPyramid', [[-2488.7, -2706.4], [-2452.8, -2697.6]]),
  ...all('northPension', [[-1908.5, -2687.7]]),
  ...all('estate', [[-1853.6, -2620.4], [-1836.3, -2587.2], [-1835.8, -2549.3]]),
  ...all('estateSide', [[-1826.2, -2676.9]]),
  ...all('estateRow', [[-1779.8, -2622.1]]),
  ...all('estatePale', [[-1788, -2685.6], [-1755.1, -2704.9]]),
  ...all('northSchool', [[-1691.7, -2607.4], [-1708, -2572.6]]),
  ...all('northLong', [[-1405.7, -2590.9], [-1383.6, -2514], [-1465.2, -2709.8], [-1446.3, -2697], [-1433.4, -2678.4], [-1423.8, -2657.9], [-1667.8, -2657.3], [-1388.4, -2540.1]]),
  ...all('northChain', [
    [-1578.2, -2690.1], [-1579.2, -2678.2], [-1580, -2666.6], [-1581, -2654.9], [-1581.7, -2643.1], [-1505, -2686.3], [-1501.5, -2662.3], [-1505.7, -2711.7],
    [-1454.3, -2644.9], [-1474.7, -2640.8], [-1495.7, -2639.6], [-1649, -2710.2], [-1653.5, -2699.2], [-1658.2, -2688.3], [-1663.3, -2677.3],
  ]),
  ...all('northLink', [[-1456.3, -2702.6], [-1438.9, -2689.1], [-1429.8, -2668.4]]),
  ...all('northShed', [[-1816.8, -2633.9], [-1815.7, -2622.1], [-1820.8, -2561.2], [-1769.6, -2667.5], [-1726.3, -2588.7], [-2345.8, -2556.4]]),
  ...all('northHut', [[-1964.2, -2662.7], [-1988.2, -2624.4], [-2006, -2584.2], [-1995.6, -2554.8], [-2271.4, -2607.4], [-1936.3, -2664.8], [-1959.3, -2627.8], [-1980.8, -2590.1]]),
  ...all('northLane', [[-1942.5, -2764.7], [-1942.8, -2740.5], [-1986.3, -2721.5], [-1950, -2714.4]]),
  ...all('northLaneShed', [[-1962.5, -2731.8], [-1931, -2727.9]]),
];

const stack = (col, w, d, up, at) => ({ kind: 'stack', w, d, up, col, at });
const tall = (...at) => stack(PALE, 0.9, 0.9, 1.7, at), red = (...at) => stack(RED, 1.3, 1.3, 1.1, at), small = (...at) => stack(SMOKE, 0.5, 0.5, 0.7, at), vents = (...at) => stack('#6b4a42', 0.6, 0.6, 0.7, at);
const panes = (...at) => ({ kind: 'pane', w: 0.9, d: 1, at }), panels = (w, d, ...at) => ({ kind: 'solar', w, d, at });
// The middle of the house, then what stands on its roof: `b.tops`, see slope-works.js. How far the chimneys rise is a guess from their shadows.
const TOPS = [
  [-2238.5, -2588.4, [tall(-2250, -2589.3, -2228, -2586.5), panes(-2260.5, -2587.3, -2256, -2586.5, -2253.7, -2586.4, -2241.7, -2586.2, -2232, -2585, -2223.8, -2582.3, -2221.4, -2581.8, -2216.8, -2581.3)]],
  [-2171.6, -2575.8, [tall(-2188, -2578, -2180, -2577.2, -2176, -2577.2, -2169.5, -2575.8, -2165.2, -2575.8, -2160.2, -2574.5, -2152.5, -2573.5), small(-2191.3, -2574.2, -2175.3, -2572.7, -2164.3, -2571.2, -2154.8, -2570)]],
  [-2187.3, -2625.3, [tall(-2187.8, -2644, -2186.5, -2640.5, -2184.5, -2638, -2186, -2633.5, -2187.7, -2626.2, -2186.8, -2619, -2189, -2612.2, -2186.5, -2609.5), small(-2183.5, -2628, -2190.2, -2608.5)]],
  [-2225.2, -2680.6, [tall(-2224.3, -2685.5, -2225, -2674.7)]],
  [-2230.3, -2650.6, [tall(-2228.5, -2671, -2229.2, -2659.7, -2229.5, -2655.3, -2230.5, -2649.7, -2230.2, -2644.7, -2230.5, -2640.5, -2231.2, -2629.5)]],
  [-2106.8, -2562.9, [tall(-2126.5, -2566.5, -2118.5, -2565.6, -2110, -2564.6, -2101, -2563.4, -2092, -2562.2, -2084, -2561.2)]],
  [-2065.1, -2555.3, [tall(-2071.5, -2557, -2063.5, -2556, -2057, -2555.2, -2050.5, -2554.4)]],
  [-2005.8, -2682.9, [red(-2014, -2686, -1996.5, -2683.8), small(-2001, -2684)]],
  [-1972.7, -2675.3, [red(-1979.6, -2678.5, -1962.8, -2675.9)]],
  [-2027.8, -2644.6, [red(-2035.6, -2647.5, -2018.8, -2645.3), small(-2023.4, -2645.6), panels(33, 3.4, -2028.8, -2641.8)]],
  [-1994.3, -2636.9, [red(-2001.5, -2639.8, -1984.6, -2637.5), panels(31, 3.4, -1994.6, -2634.2)]],
  [-2048.9, -2606.6, [red(-2057.3, -2608.8, -2042.5, -2606.9), small(-2054, -2608)]],
  [-2013.9, -2598.8, [red(-2014.4, -2600.3)]],
  [-2275.1, -2674.8, [tall(-2274, -2686.5, -2275.5, -2679.5, -2274.5, -2674.5, -2276, -2665.5), small(-2273.7, -2697.2, -2276.7, -2653.5)]],
  [-2283.7, -2614, [small(-2284, -2626, -2284, -2621.8, -2285, -2609, -2285.5, -2604)]],
  [-1932.5, -2649.6, [red(-1935.9, -2650.4, -1928, -2649.4)]],
  [-1954.8, -2611.2, [red(-1958, -2611.5, -1950, -2611)]],
  [-1977, -2572.8, [red(-1980, -2573, -1972, -2572.7)]],
  [-1942.5, -2764.7, [vents(-1943.6, -2769.4, -1943.7, -2762.9, -1944.7, -2758.9)]],
  [-1942.8, -2740.5, [vents(-1943.5, -2748.0, -1943.9, -2741.5, -1945.2, -2737.5)]],
  [-1986.3, -2721.5, [vents(-2000.0, -2726.3, -1996.2, -2725.0, -1989.5, -2725.2, -1981.9, -2724.0, -1978.2, -2722.8, -1971.4, -2722.8)]],
  [-1950, -2714.4, [vents(-1963.9, -2719.3, -1960.3, -2718.0, -1953.6, -2718.0, -1945.8, -2717.0, -1942.0, -2715.8, -1935.4, -2715.7)]],
  [-1908.5, -2687.7, [stack('#a9bcc2', 3.8, 3.8, 0.9, [-1908.4, -2687.8]), stack('#7fae9b', 1, 1, 1.1, [-1912.7, -2688.4, -1907.7, -2692.2, -1904, -2687, -1908.8, -2683.4])]], // the lantern and chimneys clad in copper
];

export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    b.rs = LOOKS[b.look].roof; // the map calls many of the gabled ones hipped, and the other way round
    b.tops = houseAt(TOPS, b.r[0])?.[2];
  }
  keepDecks(buildings, LOOKS);
  return placed;
}
