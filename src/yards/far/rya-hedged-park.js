// The car park with hedges at the car terminal of Rya's port, x -6553 to -6511, z 1267 to 1400 (T61). Its asphalt is in rya-port-ground.js.
// Traced on the city's aerial photo of 2023 (CC0), as the goods of the port, metres, x east and z south; format as in ../far.js.
export const HEDGES = [[-6550, -6512, 1267.5], [-6550, -6512, 1285.5], [-6550, -6518, 1293], [-6553, -6514, 1311], [-6553, -6531, 1325], [-6539, -6518, 1333], [-6552, -6512, 1346.5], [-6552, -6512, 1364.5], [-6552, -6512, 1382.5]].map(([x0, x1, z]) => [[x0, z], [x1, z]]);
/** Rows along the hedges: the z of their middle, how many of a hundred bays are taken. */
export const ROWS = [[1270.7, 20], [1282, 15], [1296.3, 45], [1307.8, 45], [1314.5, 95], [1342.8, 20], [1350, 55], [1361, 55], [1367.8, 15], [1378.8, 30], [1386, 55], [1397, 40]].map(([z, full]) => [-6551, z, -6514, z, 15, 90, full]);
