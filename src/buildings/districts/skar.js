// Skår and the south of Bö: Skårsgatan with its white villas of 1938 to 1945, the terraces on Sankt Sigfridsgatan and Gulsparvsgatan, the villas up to the woods, Skårsskolan and Skårs gård.
// After the city museum's book and the city's aerial photo of 2025, where a strip of wall shows beside most roofs; see docs/reference/skar.md, also for what is a guess.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// Smooth light render: no wall of boards or in red or strong yellow shows anywhere on the photo. Colours of tiled roofs are the map's or the photo's, not set here.
const LIGHT = ['#e3e2dc', '#dfdcd1', '#e2dccb', '#d9dad7'];
const villa = (walls, more) => ({ style: LAMELLA, walls, tiles: 1, plain: 1, roof: 'gabled', pitch: 0.36, ...more });
const SHEET = ['#666c71', '#5b6066', '#7b8084'];

export const LOOKS = {
  // Skårsgatan: two floors of light render, a tent roof that is almost flat, balconies at the corner whose fronts go on from the wall.
  skarFunkis: villa(['#e6e5e0', '#e2e0d8'], { roof: 'hipped', pitch: 0.24, tiles: undefined, sheet: SHEET, balcony: { cols: ['#e6e5e0'], from: 0, every: 9, min: 11, wide: 1 } }),
  skarFunkisFlat: { style: LAMELLA, walls: ['#e6e5e0'], roof: 'flat', cap: '#e6e5e0', plain: 1 },
  skarGreyHipped: villa(LIGHT, { roof: 'hipped', tiles: undefined, sheet: SHEET }),
  skarVilla: villa(LIGHT),
  // The photo leans the other way in this corner, and the colour measured for these roofs is that of the wall below.
  skarDarkTiles: villa(LIGHT, { felt: '#4b4d52' }),
  skarBrownTiles: villa(LIGHT, { felt: '#83705f' }),
  skarOrangeTiles: villa(LIGHT, { felt: '#d08a5e' }),
  skarPaleSheet: villa(LIGHT, { tiles: undefined, sheet: '#b4b7b8' }),
  skarHipped: villa(LIGHT, { roof: 'hipped', pitch: 0.5 }),
  skarCream: villa(['#d8cba0', '#dcd2ae']),
  skarFlat: { style: LAMELLA, walls: LIGHT, roof: 'flat', cap: '#d6d4cd', plain: 1 },
  // Terraces of the middle of the 1940s: one light render from end to end.
  skarTerrace: villa(['#e0ddd3']),
  skarSparrow: villa(['#dedacb']), // Gulsparvsgatan, 1944 to 1946
  skarBlock: villa(['#ddd6c4'], { pitch: 0.42 }),
  // The new gym: one white slope, higher in the east, with rows of panels on its lower half.
  skarHall: { style: LAMELLA, walls: ['#c9c6bd'], roof: 'skillion', pitch: 0.32, falls: [2400, -1920], sheet: '#e2e2da', plain: 1, hall: 1, stack: 0,
    solar: { parts: [-0.05, 0.07, 0.19, 0.31, 0.58, 0.69, 0.8, 0.91].map((v, i) => [-0.8, -0.6, i < 4 ? 0.24 : 0.21, i < 4 ? 0.84 : i < 6 ? 0.6 : 0.74, v, v + 0.075]) } }, // eight single rows
  skarPorch: { style: LAMELLA, walls: ['#c9c6bd'], roof: 'flat', cap: '#dcdad4', felt: '#e2e2da', plain: 1, hall: 1 },
  // Skårs gård, probably of the 18th century: a manor of light boards on two floors under a steep tiled roof.
  skarManor: { style: WOOD, walls: ['#d9d2bb'], roof: 'gabled', pitch: 0.95 },
};

// Middle of each house on the map (x east, z south, metres), by look.
const HOUSES = {
  skarFunkis: [
    [2449, 1561], [2439, 1523], [2497, 1554], [2499, 1573], [2507, 1531], [2532, 1520], [2539, 1559], [2420, 1766], [2455, 1773], [2464, 1755], [2473, 1736], [2440, 1728], [2429, 1746], [2449, 1711],
    [2456, 1690], [2470, 1604], [2470, 1626], [2466, 1646], [2462, 1668], [2496, 1673], [2499, 1653], [2502, 1632], [2502, 1613], [2489, 1697], [2482, 1717], [2411, 1786], [2561, 1618], [2590, 1646],
  ],
  skarFunkisFlat: [
    [2731, 1646], [2587, 1652], [2469, 1582], [2502, 1593], [2586, 1621], [2730, 1639],
  ],
  skarGreyHipped: [
    [2651, 1790], [2663, 1623], [2649, 1583], [2694, 1852],
  ],
  skarVilla: [
    [2645, 1869], [2797, 2308],
    [2269, 1606], [2262, 1585], [2301, 1596], [2302, 1621], [2301, 1640], [2299, 1662], [2326, 1653], [2328, 1631], [2328, 1608], [2328, 1586], [2364, 1599], [2393, 1601], [2362, 1620], [2581, 1597],
    [2594, 1670], [2618, 1723], [2605, 1698], [2628, 1745], [2639, 1768], [2642, 1845], [2559, 1857], [2431, 1971], [2474, 1930], [2463, 1956], [2491, 1951], [2548, 1951], [2546, 1928], [2507, 1907],
    [2532, 1880], [2539, 1904], [2573, 1907], [2566, 1882], [2581, 1932], [2578, 2003], [2579, 1979], [2548, 1976], [2527, 1993], [2509, 1972], [2480, 1976], [2498, 1997], [2543, 2014], [2544, 2037],
    [2488, 2036], [2506, 2058], [2548, 2060], [2579, 2051], [2576, 2027], [2582, 2075], [2592, 2146], [2534, 2127], [2558, 2133], [2543, 2102], [2454, 2041], [2439, 2019], [2470, 2014], [2449, 1992],
    [2425, 1996], [2596, 2170], [2765, 2313], [2795, 2303], [2790, 2284], [2758, 2288], [2714, 2297], [2753, 2215], [2764, 2178], [2778, 2201], [2803, 2207], [2749, 2244], [2756, 2266], [2783, 2260],
    [2819, 2256], [2861, 2258], [2844, 2220], [2836, 2199], [2825, 2179], [2874, 2284], [2825, 2304], [2774, 2079], [2751, 2090], [2780, 2101], [2786, 2121], [2790, 2143], [2802, 2162], [2760, 2156],
    [2755, 2135], [2702, 2152], [2746, 2069], [2738, 2048], [2772, 2057], [2769, 2032], [2752, 2010], [2796, 2009], [2785, 1989], [2743, 1990], [2700, 2009], [2682, 1967], [2726, 1950], [2717, 1929],
    [2672, 1943], [2664, 1891], [2699, 1882], [2713, 1899], [2750, 1910], [2762, 1881], [2787, 1885], [2759, 1929], [2768, 1949], [2735, 1970], [2778, 1969], [2737, 1793], [2733, 1809], [2783, 1859],
    [2760, 1855], [2727, 1826], [2702, 1830], [2726, 1846], [2654, 1869], [2706, 1810], [2707, 1791], [2717, 1752], [2713, 1772], [2740, 1773], [2744, 1753], [2698, 1696], [2665, 1693], [2656, 1672],
    [2702, 1650], [2696, 1627], [2687, 1585], [2714, 1582], [2720, 1602], [2691, 1607], [2724, 1620], [2112, 1502], [2121, 1520], [2103, 1541], [2130, 1535], [2151, 1526], [2144, 1507], [2188, 1511],
    [2190, 1518], [2210, 1510], [2207, 1503], [2245, 1524], [2257, 1565], [2250, 1545], [2284, 1535], [2289, 1555], [2295, 1576], [2322, 1565], [2361, 1573], [2355, 1555], [2349, 1535], [2316, 1544],
    [2310, 1524], [2342, 1515], [2305, 1505], [2278, 1514], [2434, 1503], [2370, 1505], [2377, 1526], [2383, 1548], [2390, 1570], [2496, 1510], [2566, 1506], [2571, 1532], [2638, 1553], [2682, 1563],
    [2656, 1509], [2693, 1505], [2698, 1524], [2704, 1544], [2709, 1562],
  ],
  skarHipped: [
    [2442, 1542], [2554, 1578], [2557, 1598], [2564, 1637], [2566, 1657], [2570, 1678], [2528, 1691], [2516, 1716], [2537, 1539], [2576, 1566], [2665, 1539], [2674, 1654], [2711, 2074], [2801, 2031],
    [2673, 1913],
  ],
  skarDarkTiles: [
    [2514, 2106], [2523, 2080], [2492, 2084],
  ],
  skarBrownTiles: [
    [2586, 2099], [2750, 2113],
  ],
  skarOrangeTiles: [
    [2589, 2122],
  ],
  skarPaleSheet: [
    [2739, 1877],
  ],
  skarFlat: [
    [2255, 1549], [2653, 1797], [2757, 2177], [2711, 2182],
    [2707, 2261], [2763, 2308], [2656, 1606],
  ],
  skarCream: [
    [2513, 1936], [2582, 1955], [2517, 2018], [2470, 2063], [2853, 2237], [2822, 2281],
  ],
  skarTerrace: [
    [2329, 1895], [2334, 1906], [2331, 1900], [2342, 1921], [2339, 1916], [2336, 1911], [2344, 1926], [2347, 1932], [2362, 1944], [2366, 1951], [2369, 1958], [2372, 1965], [2379, 1979], [2376, 1972],
    [2383, 1986], [2386, 1993], [2389, 2000], [2393, 2007], [2396, 2014], [2405, 2031], [2408, 2037], [2411, 2044], [2414, 2050], [2417, 2056], [2420, 2063], [2424, 2069], [2427, 2076], [2430, 2082],
    [2433, 2089], [2436, 2095], [2439, 2102], [2463, 2113], [2467, 2126], [2465, 2119], [2469, 2133], [2471, 2140], [2473, 2146], [2475, 2153], [2540, 2164], [2542, 2173], [2544, 2182], [2546, 2191],
    [2548, 2200], [2550, 2209], [2583, 2216], [2578, 2194], [2581, 2205], [2586, 2226], [2588, 2237], [2498, 2133], [2500, 2140], [2502, 2146], [2504, 2153], [2508, 2167], [2506, 2160], [2511, 2174],
    [2513, 2181],
  ],
  skarSparrow: [
    [2402, 1471], [2405, 1483], [2408, 1495], [2410, 1507], [2413, 1519], [2416, 1531], [2424, 1567], [2421, 1555], [2418, 1543],
  ],
  skarBlock: [
    [2293, 1804], [2282, 1774], [2264, 1712], [2273, 1743],
  ],
  skarHall: [
    [2483, 1866],
  ],
  skarPorch: [
    [2471, 1854],
  ],
  skarManor: [
    [2584, 1795],
  ],
};

const ALL = Object.entries(HOUSES).flatMap(([look, at]) => at.map(([x, z]) => [x, z, look]));

export const settle = (buildings) => settleHouses(buildings, ALL, LOOKS);
