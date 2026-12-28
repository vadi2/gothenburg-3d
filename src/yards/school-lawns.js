// The lawns round the school west of Östra sjukhuset at (5140, -1290), and the bare ground where they play north of it (T67), traced on the city's aerial photo of 2025 (CC0), metres, x east and z south.
// The game's own ground is wild gravel there. The drive and the bays: far/eastern-grounds.js.
const LAWNS = [ // north of it, along the eastern side up to the walk, the strip before the southern one, in its court, and one with trees by the drive
  [[5106, -1335], [5167.5, -1335], [5168.5, -1304], [5155.5, -1304], [5155.5, -1311], [5111, -1311], [5106, -1312]],
  [[5155.5, -1304], [5168.5, -1304], [5170, -1294], [5172.5, -1282], [5175, -1274], [5178, -1264], [5174.5, -1257], [5170.2, -1257], [5168, -1261.5], [5160.5, -1269], [5155.3, -1269]],
  [[5122, -1269.6], [5143.4, -1269.6], [5143.4, -1267.2], [5122, -1267.2]],
  [[5130.2, -1299], [5143.6, -1299], [5143.6, -1281.6], [5130.2, -1281.6]],
  [[5097, -1290], [5106.8, -1290], [5106.5, -1282], [5100, -1275.5], [5094.5, -1281.5]],
];
/** For BESIDE in features/pitches.js: surface and outline. What comes later lies on top. */
export const SCHOOL_LAWNS = [
  ...LAWNS.map((ring) => ['grass', ring]),
  ['gravel', [[5113, -1327.5], [5122, -1325.5], [5140, -1326], [5153, -1328.5], [5154, -1321], [5140, -1320.5], [5120, -1321.5]]],
];
