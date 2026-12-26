// Yards at Björkekärr (T68), traced on the city's aerial photo of 2025 (CC0), metres, x east and z south: the nursery by the allotments, and the drives before the three long rows north of the football ground.
// What stands on them, and what of the nursery's ground is sand and what gravel, was told from the photo's colours and shadows: a guess. See ../far.js.

/** The drives between the garages of the rows, one for each home: west, east and south of their yard. */
export const YARDS = [
  [[[4791, -712], [4802, -716], [4812, -690], [4822, -664], [4831, -638], [4840, -614], [4842, -604], [4833, -604], [4830, -612], [4812, -660], [4797, -698]]],
  [[[4902, -719], [4913, -722], [4945, -647], [4941, -641], [4932, -641], [4925, -660], [4912, -691]]],
  [[[4842, -604], [4858, -611], [4900, -621], [4935, -630], [4944, -628], [4942, -619], [4900, -606], [4845, -593]]],
  // The nursery: along its northern side, and the path down to the western door
  [[[4666.4, -1493.6], [4667.9, -1495.7], [4675, -1496.8], [4676.4, -1499.6], [4685.7, -1498.6], [4692.9, -1499.6], [4696.1, -1495.7], [4697.1, -1490.7], [4701.4, -1487.5], [4712.1, -1480], [4710.4, -1478.2], [4704.3, -1482.9], [4691.4, -1485], [4680, -1490.7], [4671.4, -1493.6], [4670.9, -1490], [4672.5, -1480], [4675, -1470.4], [4672.5, -1471.4], [4670, -1480], [4668.2, -1490.7]]],
];

/** Its grounds of sand: in the north with the swings, by the western doors, and round the hut in the north-east. */
export const COURTS = [
  ['#b09a88', [[4667.9, -1509.6], [4680, -1509.4], [4685.7, -1508.2], [4690, -1507], [4693.2, -1504.3], [4692.9, -1500], [4685.7, -1498.9], [4676.4, -1500], [4669.3, -1500], [4668.2, -1505.7]]],
  ['#b09a88', [[4662.9, -1468.2], [4670, -1472.1], [4675, -1469.6], [4686.4, -1460.7], [4678.6, -1448.6], [4675, -1446.8], [4665, -1453.2], [4664.6, -1458.9], [4657.9, -1461.4]]],
  ['#b09a88', [[4698.9, -1493.2], [4701.4, -1494.3], [4706.1, -1492.9], [4708.2, -1487.1], [4706.8, -1484.9], [4702.9, -1486.1], [4699.3, -1489.6]]],
];

/** What the children play on: sort, x, z, turn, luck and paint, see play-models.js. */
export const PLAY = [
  ['swings', 4689.1, -1503.2, 0.2, 0.5, 1],
  ['sandpit', 4674.8, -1503.9, 0.1, 0.5, 0],
  ['sandpit', 4664.6, -1465.4, 0.6, 0.5, 2],
];
