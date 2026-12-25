// The yards of Skårsskolan and of the two nurseries beside it (T54), after the city's aerial photo of 2025, to about half a metre: rubber, artificial grass, gravel and sand, and what stands on them.
// Where each thing stands is seen; from above it is often a guess which sort it is. See docs/reference/skar.md.

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SKAR_GROUND = [
  ['rubber', [[2353.9, 1874.3], [2370.3, 1860.3], [2375.3, 1860.8], [2382.7, 1870.9], [2366.4, 1883.6], [2362.1, 1883.9]]], // by the crossing
  ['rubber', [[2406.4, 1841], [2417.5, 1835.8], [2418.9, 1840.1], [2418.1, 1841.6], [2410.5, 1845.4]]], // under the trees
  ['rubber', [[2395.9, 1870.2], [2396.5, 1868.8], [2400, 1866.7], [2402.9, 1867.3], [2405.6, 1872.5], [2405, 1874.4], [2400.9, 1877.2], [2399.8, 1876.8]]], // two in the middle of the asphalt
  ['rubber', [[2407.5, 1883.9], [2410.3, 1880.6], [2413.1, 1883], [2414.2, 1887.7], [2413.1, 1888.8], [2410.5, 1887.9], [2407.9, 1886]]],
  ['turf', [[2434.4, 1843.3], [2440.8, 1836.3], [2444.9, 1839.8], [2451.3, 1853], [2441.4, 1850.6], [2435, 1845.1]]], // behind the northern wing
  ['turf', [[2443.2, 1853.5], [2448.1, 1854.1], [2450.2, 1857.1], [2448.4, 1860.3]]],
  ['turf', [[2448.8, 1860.8], [2451.9, 1857.6], [2458.1, 1866.9], [2455.8, 1869.6]]],
  ['rubber', [[2455.8, 1869.9], [2458.3, 1867.3], [2463.9, 1873.9], [2457.2, 1878.9], [2455.5, 1877.8]]],
  ['gravel', [[2497.3, 1793.1], [2506.1, 1814.2], [2504.2, 1815], [2500.9, 1805.1], [2492.8, 1806.3], [2491.9, 1804.9], [2490.6, 1803], [2490.8, 1797.9]]], // the nursery west of Förtroligheten: gravel, and three pits of sand
  ['gravel', [[2490.6, 1803], [2491.9, 1804.9], [2485.1, 1806.8], [2485, 1809.4], [2485.5, 1812.4], [2488.3, 1816.3], [2490.8, 1815], [2492.2, 1821], [2495.2, 1822.1], [2491.5, 1833.8], [2485.9, 1836], [2485.5, 1832.1], [2489.8, 1828.1], [2490, 1825.1], [2485.5, 1819.9], [2481.4, 1819.7], [2478.8, 1822.5], [2474.2, 1821], [2478.8, 1819.5], [2478.8, 1810.5], [2482.5, 1804.9]]],
  ['gravel', [[2504.2, 1815], [2506.1, 1814.2], [2518.7, 1848.4], [2515.1, 1846.5], [2512.5, 1844.2], [2511.2, 1851.8], [2509.1, 1851.8], [2508.8, 1844.2], [2503.9, 1839.8], [2496.2, 1841.2], [2494.7, 1837.1], [2499, 1837.5], [2504.2, 1836.4], [2509.9, 1832.2]]],
  ['sand', [[2485, 1809.4], [2490.4, 1810.1], [2490.4, 1813.1], [2488.3, 1816.3], [2485.5, 1812.4]]],
  ['sand', [[2478.8, 1822.5], [2481.4, 1819.7], [2485.5, 1819.9], [2490, 1825.1], [2489.8, 1828.1], [2485.5, 1832.1], [2483.2, 1832.1], [2478.8, 1826.2]]],
  ['sand', [[2496.2, 1845], [2501.1, 1841.6], [2506, 1847.6], [2506, 1852.1], [2499.6, 1853.2], [2496.6, 1848.8]]],
  ['sand', [[2510.8, 1858.5], [2514.2, 1857.8], [2516.8, 1864.5], [2509.7, 1867.5], [2506.3, 1863]]],
  ['sand', [[2544.8, 1746.8], [2548.5, 1748.8], [2548.5, 1759.8], [2546.2, 1760.5], [2541.8, 1760], [2540, 1757], [2536.2, 1758.2], [2534.8, 1756.5]]], // the nursery east of it: sand before the house, gravel, a pit
  ['gravel', [[2534.8, 1756.5], [2536.2, 1758.2], [2540, 1757], [2541.8, 1760], [2541.5, 1764.5], [2537, 1767], [2534, 1771], [2527, 1771.8], [2525, 1770], [2525, 1766], [2528, 1761]]],
  ['sand', [[2545.5, 1779], [2551.2, 1777.2], [2553.3, 1784.2], [2547.8, 1786.2]]],
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. PLACES: middle, how far they reach, their things. */
const PLACES = [[2408, 1862, 62, [
  ['tower', 2361.5, 1873.7, 0.75, 0.6, 1], ['swings', 2368.6, 1866.1, 0.745, 0.2, 2], ['swings', 2372.3, 1862.7, 0.745, 0.7, 2],
  ['swings', 2411.1, 1843, 0.56, 0.3, 2], ['swings', 2415, 1839.4, 0.56, 0.8, 2],
  ['pyramid', 2400.6, 1871.5, 0.3, 0.1, 2], ['logs', 2410.7, 1885, 1.1, 0.5, 3],
  ['rocker', 2438.2, 1842.2, 0.4, 0.3, 0], ['rocker', 2437.6, 1844.8, 1.3, 0.8, 1], ['nest', 2453.6, 1863.7, -0.98, 0.4, 3], ['nest', 2459.3, 1873.4, -0.98, 0.7, 3],
]], [2545, 1765, 26, [
  ['sandpit', 2544.4, 1756.3, 0.5, 0.5, 3], ['logs', 2545, 1770.4, 0, 0.4, 3], ['nest', 2549.4, 1781.8, 1.3, 0.2, 3],
]]];

const NURSERY = [
  ['rocker', 2487.4, 1812.7, 0.3, 0.4, 0], ['tower', 2484.4, 1827.6, 0.4, 0.3, 0], ['rocker', 2482.8, 1823.4, 1.2, 0.7, 1], ['nest', 2491.4, 1784.3, 1.4, 0.5, 3], ['swings', 2511.6, 1863, -0.6, 0.6, 2],
];

export const onGround = (ctx, things) => things.map(([sort, x, z, rot, luck, paint]) => ({ sort, x, z, y: ctx.heightAt(x, z), rot, luck, paint }));

/** These things if the first of them is in the yard, else null. inside(x, z): is that in the yard? */
export const thingsIn = (ctx, inside, things) => (inside(things[0][1], things[0][2]) ? onGround(ctx, things) : null);

/** Playgrounds the map does not have, from a list like PLACES. */
export const placesOf = (ctx, list) => list.map(([x, z, r, things]) => ({ x, z, r, edge: [], things: onGround(ctx, things) }));
export const skarPlay = (ctx) => placesOf(ctx, PLACES);

/** What stands in the nursery the map has west of Förtroligheten, or null in another yard. inside(x, z): is that in the yard? */
export const nurseryThings = (ctx, inside) => thingsIn(ctx, inside, NURSERY);
