// The asphalt between the houses of Östra sjukhuset that far-yards-plan.js has not: outlines and the holes in them, the walks (how wide, and the middle; most in the garden south of the children's hospital),
// and rows of bays as in ROWS there; metres, x east and z south. Traced on the city's aerial photo of 2025 (CC0). A guess, as the shadow of a house hides it: the edges of the lane at z -1583 and of the forecourt at 5030,-1340.
const circle = (x, z, far, n) => Array.from({ length: n }, (_, i) => [x + far * Math.cos((i * 2 * Math.PI) / n), z + far * Math.sin((i * 2 * Math.PI) / n)]);

export const GROUNDS = [
  // The lane between the wards and the psychiatric clinic, and the one north of that, to the yard beside the ward in the east
  [[[5141.5, -1498], [5163, -1498], [5163, -1500.5], [5157, -1502.5], [5153, -1505.5], [5151, -1509], [5150.7, -1519], [5156, -1519], [5156, -1552], [5152, -1553], [5152, -1576.5], [5250, -1575.5], [5250, -1580], [5243.5, -1580], [5243.5, -1590], [5216, -1590.5], [5216, -1586.5], [5182, -1586.5], [5182, -1591], [5168, -1591], [5150, -1588], [5144, -1580], [5141.5, -1574]]],
  // Lane and bays between the white wards and the car deck, and the place north of the deck round its lawn
  [[[5144.8, -1498], [5153, -1498], [5152.5, -1470.5], [5160.5, -1470], [5160.3, -1447.7], [5152.8, -1447.7], [5152.8, -1438.2], [5160.2, -1438.2], [5160, -1408], [5147, -1408], [5147, -1438], [5144.8, -1444]]],
  [[[5174, -1497], [5184, -1497], [5186, -1484], [5194, -1479], [5210.5, -1469], [5210.5, -1452], [5174, -1452]], [[5185, -1470], [5189, -1473], [5195, -1468], [5197.5, -1463], [5192, -1460], [5187, -1460.5]]],
  // South of the children's hospital: the way in from the south with the yard behind the old wards, and the forecourt
  [[[5054, -1380], [5082.5, -1380], [5082.5, -1364.5], [5063, -1364], [5063, -1290], [5058.5, -1290], [5058.5, -1331], [5055, -1338], [5053, -1345]]],
  [[[5003, -1349.5], [5010.5, -1349.5], [5008, -1342], [5002.5, -1342]]],
  [[[5019, -1346], [5053, -1345], [5055, -1338], [5058.5, -1331], [5040, -1331], [5034, -1328.5], [5034, -1334], [5032.5, -1337], [5027, -1339], [5019, -1342]]],
  // The garden's round walk and the place in its middle
  [circle(4989, -1345, 11, 24), circle(4989, -1345, 8.7, 20)], [circle(4989, -1345, 3, 14)],
];

/** The court between the wings of the house at 5080,-1330: pale slabs in the north, reddish ones along the southern wing, whose shadow hides most of them. */
export const COURT = [
  ['#b8a983', [[5064.3, -1341], [5086.8, -1341], [5086.8, -1335], [5064.3, -1335]]],
  ['#a08c80', [[5064.3, -1335], [5086.8, -1335], [5086.8, -1327.6], [5063, -1327.6], [5063, -1335]]],
];

export const WALKS = [
  [2.2, [[4999, -1347.5], [5004, -1346]]],
  [1.8, [[4989, -1354.5], [4989, -1347]]],
  [1.8, [[4979.5, -1350], [4972, -1355], [4967, -1352], [4965, -1340], [4966.5, -1331], [4971, -1326], [4977, -1325.5], [4981, -1328.5], [4982.5, -1336.5]]],
  [2.2, [[5004, -1343], [5003.5, -1341], [5001, -1332], [5001.5, -1322], [5008, -1308], [5018, -1300]]],
  // From the lane past the round car park to the clinics' forecourt; the photo shows broad steps in it
  [3, [[5149, -1585], [5146, -1593.5], [5143, -1601], [5142, -1608], [5142.5, -1616], [5145, -1625]]],
  // Along the car deck, and on to the car park in the south
  [2.6, [[5168, -1497], [5168, -1480], [5169.3, -1450], [5169.3, -1350], [5169, -1333], [5169.8, -1310], [5170.5, -1297.5], [5173, -1284], [5177, -1268.5], [5183, -1252], [5183, -1243], [5181, -1234]]],
];

export const BAYS = [[5156.6, -1467.5, 5156.6, -1449.3, 8, 0, 50], [5156.6, -1436.7, 5156.6, -1418.5, 8, 0, 50], [5176.8, -1480, 5176.8, -1454, 11, 0, 73], [5153, -1545.5, 5153, -1522, 10, 0, 60]];
