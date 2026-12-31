// The walls round the front gardens of Linnégatan 40 to 46: where they stand (x and z in metres), from the city's survey. features/landmarks/linnegatan-gardens.js draws them, with the houses, so surveyed-edges.js leaves them out.
/** Lines of wall, from north to south, the pavement on the right hand of whoever walks along them; `post`: the points of a line at which a pillar stands, `iron`: the points between which it carries a fence. */
export const STONE_WALLS = [
  { line: [[-859.9, 1361.9], [-862.9, 1362.4], [-864.3, 1363.1], [-865.6, 1364.6], [-866.2, 1366.5], [-863.96, 1378], [-860.8, 1377.4]], post: [5], iron: [0, 5] },
  { line: [[-860.7, 1379.9], [-863.44, 1380.5], [-862.16, 1387], [-861.5, 1387.1]], post: [1, 2], iron: [1, 2] },
  { line: [[-861.2, 1388.8], [-861.64, 1388.9], [-861.2, 1391.2], [-853.5, 1389.5]], post: [1], iron: [1, 2] },
];
export const BRICK_WALLS = [
  { line: [[-854, 1392.4], [-860.54, 1393.8], [-859.46, 1398.5], [-858.4, 1398.6]], post: [1, 2] },
  { line: [[-858.4, 1400.7], [-859.34, 1400.8], [-858.55, 1404.6], [-857.36, 1410.4], [-852.2, 1409.4]], post: [1, 2, 3] },
  { line: [[-851.8, 1412], [-856.94, 1413.1], [-855.86, 1418.2], [-847.4, 1416.2]], post: [1, 2] },
  { line: [[-848, 1423.5], [-854.44, 1424.9], [-853.56, 1430], [-852.8, 1429.9]], post: [1, 2] },
  { line: [[-852.7, 1432], [-853.14, 1432.1], [-852.16, 1437.1], [-851, 1436.9]], post: [1, 2] },
];
/** The two gates of no. 40, each from the pillar in the north to the one in the south. */
export const GATES = [[[-863.96, 1378], [-863.44, 1380.5]], [[-862.16, 1387], [-861.64, 1388.9]]];
/** [x0, z0, x1, z1]: walls of the survey wholly inside are not drawn. */
export const WALLED = [[-867, 1361, -852, 1392], [-862, 1392, -847, 1438]];
