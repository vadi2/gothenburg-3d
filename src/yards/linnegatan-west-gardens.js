// The front gardens on Linnégatan's west side, from the church to Majorsgatan's crossing: where the lawns lie is seen on the city's aerial photo of 2025 (CC0), the paved ways to the doors run between them.
// The lawns: pipeline/front_lawns.py, the low walls: public/data/plot-edges.json. Here their plants, a hedge or bushes along a side; how high they are is a guess. x east, z south, metres.
export const GARDENS = [ // the hedge along the street, from north to south, then the one along the northern end, from the street to the house
  { street: [[-895, 1376.8], [-894.6, 1378.7]] }, { street: [[-893.7, 1381.2], [-893, 1385.4]] },
  { street: [[-891.9, 1389], [-891.2, 1394]], north: [[-892.4, 1389], [-896.8, 1389.6]], high: 1.2 }, { street: [[-891.2, 1395.4], [-890.5, 1398]] },
  { street: [[-887.1, 1413.3], [-886.2, 1419.3]], north: [[-887.7, 1413.5], [-890.6, 1414.5]] }, { street: [[-885, 1424.3], [-884.3, 1429]], north: [[-885.6, 1424.4], [-888.6, 1424.8]] }, { street: [[-883.7, 1432.8], [-883.2, 1434.6]] },
  { street: [[-881.2, 1442], [-879.7, 1451.4]], north: [[-881.8, 1442.3], [-885, 1443.1]] }, { street: [[-878.5, 1460.6], [-877.6, 1466.9]], kind: 'shrubs' }, { street: [[-876.9, 1471.9], [-876.4, 1475.4]], kind: 'shrubs' }, // between them a work of art
];
/** A row of plants from one point to another, as in the `hedges` of a landmark. */
export const row = ([x0, z0], [x1, z1], { kind = 'hedge', h, wide = 0.7, luck = 0.3 }) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(x1 - x0, z1 - z0), len: Math.hypot(x1 - x0, z1 - z0), kind, luck, h, wide });
/** All of GARDENS, measured from the origin of the landmark that hands them over. */
export const gardenRows = ([ox, oz]) => GARDENS.flatMap(({ street, north, kind, high = 0.9 }, i) => [street, north].filter(Boolean).map((line) => row(...line.map(([x, z]) => [x - ox, z - oz]), { kind, h: high, luck: (i * 0.37) % 1 })));
