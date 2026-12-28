// Two yards of asphalt with vans in rows (T73): beside the workshop by the main road at -1350,-2270 in Slätta Damm, and behind the long house at -3818,-2575. Off the city's aerial photo of 2025, to about half a metre. Metres, x east and z south.

/** Yards in which features/terrain-yards.js invents nothing and traffic/parked.js draws no bays of its own; the bays with lines at the second yard are in bays.json. */
export const WORKS = [
  [-1383, -2257, -1382, -2278, -1371, -2281, -1357, -2288, -1337, -2290, -1336.6, -2284.9, -1339.6, -2254],
  [-3833, -2549, -3829, -2606, -3795, -2606, -3795, -2576, -3803, -2570, -3803, -2549],
];

/** Planks by the long house. */
export const GOODS = [
  ['timber', Math.PI / 2, ['wood', 'fresh'], 1, null, [-3825.6, -2566.7], [-3829, -2564.3], [-3829, -2563]],
];

const row = (turn, long, wide) => (...at) => at.map(([x, z]) => [x, z, turn, long, wide]); // the first number: degrees from east to north

/** The white vans of the workshop. */
export const VANS = [
  ...row(177, 6, 2.5)([-1361, -2280], [-1361, -2277.4], [-1361, -2274.8], [-1361, -2272.4], [-1360.6, -2267.2], [-1360.6, -2264.2], [-1361, -2261.4], [-1361, -2258.8]),
  ...row(87, 5.8, 2.5)([-1354.7, -2257.7], [-1351.8, -2257.7], [-1349.3, -2257.7], [-1346.8, -2257.7], [-1342.8, -2257.7]),
  ...row(85, 5.8, 2.5)([-1350.9, -2283.4], [-1348, -2284.3], [-1345.5, -2285.4], [-1343, -2285.4], [-1340.5, -2285.4]),
  ...row(177, 5.6, 2.5)([-1342, -2275.5], [-1341.8, -2263.2]),
];

/** The cars between them and in the lot west of them, those before the new house, and two by the long one. */
export const CARS = [
  ...row(177, 4.9, 2.4)([-1361, -2270], [-1341.3, -2280.5], [-1341.4, -2272.9], [-1341.4, -2270.5], [-1341.4, -2268.1], [-1341.6, -2265.7]),
  ...row(87, 4.9, 2.4)([-1340.3, -2257.6], [-1353.8, -2290.3]),
  ...row(175, 4.8, 2.4)([-1378.9, -2275.7], [-1378.9, -2273], [-1379.4, -2265.1], [-1379.4, -2262.3], [-1379.8, -2259.6], [-1368.7, -2272.4], [-1368.2, -2263.5], [-1368.2, -2261]),
  ...row(90, 4.9, 2.4)([-1328.9, -2260.8], [-1326.4, -2260.8]),
  ...row(177, 4.9, 2.4)([-3818.3, -2596.4], [-3829.6, -2556.3], [-3829.8, -2553.7]),
];
