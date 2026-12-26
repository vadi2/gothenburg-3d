// What lies in the two courtyards of the blocks round -2180,-2450 and -2105,-2440 in Slätta Damm (T73), in the play yard at -1605,-2670, behind the villa at -1943,-2393, and the cars before the terrace and the slabs on Nansensgatan:
// off the city's aerial photo of 2025, to about half a metre; a few cars stand up to 1 m further from the street than there, off the pavement of the game. Where things are is seen; which sort a thing in the sand is, is from above a guess.

/** The sand under the swings. */
const round = (x, z, r) => Array.from({ length: 24 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 12), z + r * Math.sin((k * Math.PI) / 12)]);

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const SLAB_GROUND = [
  // the western courtyard: a place with seats, sand, swings, more sand, gravel between them (yards/doors.js puts the place with a table south of the swings)
  ['greygravel', [[-2209, -2454.5], [-2206, -2454.5], [-2205.9, -2461.8], [-2200.3, -2461.4], [-2199.8, -2458.3], [-2198.7, -2456.3], [-2197, -2454.8], [-2200, -2453.9], [-2209, -2454.1]]],
  ['sand', [[-2188.1, -2461.6], [-2184.4, -2461.6], [-2183.9, -2459.6], [-2179.4, -2459.6], [-2179.4, -2456.2], [-2183, -2456.2], [-2183, -2455], [-2188.1, -2455]]],
  ['sand', round(-2166.8, -2451.7, 4.8)],
  ['sand', [[-2158.8, -2458.4], [-2153.9, -2458.4], [-2153.7, -2450.8], [-2159, -2451]]],
  ['greygravel', [[-2172, -2461], [-2168, -2460.3], [-2162.6, -2459.9], [-2162.6, -2455.6], [-2166.4, -2456.8], [-2170, -2457.2]]],
  // the eastern one, the same
  ['greygravel', [[-2126.2, -2446.3], [-2126.2, -2448.8], [-2123.8, -2449.7], [-2122.7, -2455], [-2119.4, -2454.7], [-2116.7, -2449.7], [-2117.2, -2447.9], [-2118.9, -2446.3]]],
  ['sand', round(-2109, -2429.1, 5.1)],
  ['sand', [[-2094.6, -2451.9], [-2090.6, -2453], [-2087, -2444.6], [-2090.4, -2442.3], [-2093, -2444.8], [-2094.6, -2448.8]]],
  ['sand', [[-2082.8, -2440.1], [-2077.1, -2435.3], [-2079.7, -2432.6], [-2085.6, -2437.5]]],
  ['greygravel', [[-2103.7, -2428.8], [-2099, -2428], [-2093.2, -2428.8], [-2089.5, -2433.3], [-2089.9, -2422.6], [-2105.6, -2424.2], [-2104.1, -2426.8]]],
  // the play yard between the gardens
  ['sand', [[-1610.2, -2673.8], [-1605.6, -2673.4], [-1605.6, -2669.8], [-1610.2, -2670.2]]],
  ['greygravel', [[-1604.3, -2668.9], [-1598.6, -2668.9], [-1598.6, -2662], [-1600, -2661.6], [-1602.5, -2664.5]]],
  // behind the villa at -1943,-2393, between it and its sheds
  ['greygravel', [[-1965.0, -2400.5], [-1959.0, -2411.2], [-1950.8, -2407.2], [-1947.8, -2412.5], [-1942.5, -2412.2], [-1939.8, -2410.5], [-1933.0, -2408.0], [-1935.0, -2402.0], [-1935.8, -2398.0], [-1944.2, -2401.7], [-1950.5, -2390.2], [-1951.5, -2389.5], [-1956.0, -2391.5], [-1956.0, -2395.5], [-1960.1, -2397.9], [-1963.0, -2398.0]]],
];

/** Each yard as [x, z, how far its things reach, [sort, x, z, rot, luck, paint] ...], see play-models.js. */
export const SLAB_YARDS = [
  [-2172, -2454.5, 18, [['swings', -2166.8, -2451.2, 0.5, 0.5, 1], ['sandpit', -2185.7, -2458, 0, 0.5, 3], ['rocker', -2181, -2457.8, 0.4, 0.3, 2], ['rocker', -2156.8, -2456, 0.2, 0.3, 1], ['rocker', -2155.4, -2453.4, 1.1, 0.7, 0]]],
  [-2095, -2440, 20, [['swings', -2109, -2429, 0.5, 0.5, 2], ['rocker', -2092.6, -2450.4, 0.4, 0.3, 1], ['rocker', -2089.6, -2446, 1.2, 0.7, 0], ['rocker', -2082.6, -2437.6, 0.5, 0.3, 2], ['rocker', -2079.8, -2435.4, 1, 0.7, 1]]],
  [-1611, -2671, 7, [['sandpit', -1607.9, -2671.8, 0, 0.5, 3], ['rocker', -1614.9, -2670.4, 1.3, 0.7, 1]]],
];

/** Cars on the asphalt, without painted bays, as in slatta-damm-works-yard.js. */
export const CARS = [
  // on the drives of the terrace
  ...[[-1721.3, -2326.7], [-1712.4, -2325.9], [-1704.9, -2324.9], [-1698.1, -2324.5], [-1684.2, -2323.6], [-1680.8, -2323.2], [-1666.5, -2321.5], [-1658.2, -2320.9], [-1652.3, -2320.6], [-1648.9, -2320],
    [-1634.4, -2318.6], [-1626.4, -2317.8], [-1612.8, -2316.5]].map(([x, z]) => [x, z, 85, 4.7, 2.3]),
  // north of the western slab, beside it and along the lawns behind both; those north of the next one are in bays.json
  [-1590, -2314.9, 85, 4.3, 2.3], [-1577, -2313.8, 85, 4.7, 2.3], [-1564, -2312.8, 85, 4.4, 2.3], [-1603.4, -2308.8, 88, 4.7, 2.3],
  [-1551.2, -2290.9, 175, 4.7, 2.3], [-1523.9, -2288.4, 175, 4.7, 2.3],
];
