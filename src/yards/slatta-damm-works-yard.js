// What stands in the yard of the works at -1250,-2449 in Slätta Damm (T73): read off the city's aerial photo of 2025, to about half a metre. Metres, x east and z south.
// Where things stand and how long they are is seen. What lies in the heaps along the western fence is a guess.

/** Inside this box features/terrain-yards.js invents nothing: x0, z0, x1, z1. */
export const SEEN = [-1306, -2502, -1224, -2425];

/** For features/terrain-yards.js: kind, x, z, which way its long side points in radians from south to east, and its paint in linear colours. */
export const GOODS = [
  ['container', -1290.9, -2459.3, 2.07, [0.5, 0.48, 0.36]], ['container', -1285.5, -2462.3, 2.07, [0.52, 0.5, 0.38]], // one long pale thing in the photo
  ['container', -1281.4, -2457.4, 3.08, [0.6, 0.6, 0.58]],
  ['skip', -1296.3, -2463.6, 0.3, [0.22, 0.13, 0.045]], ['skip', -1236.6, -2466.4, 1.3, [0.26, 0.16, 0.04]],
  ['pallets', -1298.6, -2460.6, 0.2], ['pallets', -1298.8, -2462.2, 0.1], ['pallets', -1300.2, -2466.4, 0.3], ['pallets', -1300.3, -2468, 0.2],
  ['pipes', -1299, -2487.4, 0.8], ['pipes', -1301.2, -2485.2, 0.8], ['pallets', -1296.6, -2492.8, 0.6],
];

/** Cars on the bare ground, without painted bays: x, z of the middle, the way they point in degrees from east to north, and the room each has: long and wide. */
export const CARS = [
  [-1293.4, -2449.4, 170, 5, 2.4], [-1292, -2446.8, 175, 5, 2.4], [-1291.5, -2440, 178, 5, 2.4], [-1290.5, -2436.8, 178, 5.2, 2.5], [-1290, -2432.6, 178, 5.6, 2.6], [-1289.5, -2429.5, 178, 5.6, 2.6], // along the fence
  [-1277.8, -2439.4, 178, 4.7, 2.3], [-1277.9, -2437.1, 178, 4.7, 2.3], [-1277.9, -2434.9, 178, 4.7, 2.2], [-1272.8, -2437.1, 178, 4.7, 2.3], [-1272.8, -2434.8, 178, 4.7, 2.2], // the block in the middle
  [-1289, -2455.8, 87, 5.6, 2.6], [-1285.8, -2456.6, 87, 5, 2.4], [-1284.4, -2424.6, 88, 5, 2.4], [-1281, -2424.6, 88, 5, 2.4], [-1268.4, -2426.4, 86, 5, 2.3], [-1265.8, -2425.2, 86, 5, 2.3],
  [-1241.6, -2435.7, 88, 4.7, 2.3], [-1239.2, -2435.8, 88, 4.7, 2.3], [-1236.4, -2435.4, 98, 4.7, 2.3], [-1239.2, -2431.7, 178, 4.8, 2.3], [-1235, -2430.3, 105, 4.8, 2.2], [-1244.6, -2431, 160, 4.8, 2.4], // in the angle south of the hall, some 2 m further out than on the photo: the wall of the game is there
];
