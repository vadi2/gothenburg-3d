// Running tracks, and the ground round them, which the map has only as an outline or not at all. World metres, x east and z south.
// The ovals are fitted to the outlines of the map (landuse.json, "track"), the rest is read off the aerial photo of 2025.
export const LANE = 1.22; // m, by the rules
export const GRAVEL_TRACK = 5.1; // m wide, the one at Mossen

// Middle, how far the long axis is turned from east to south (degrees), half the straight, radius of the inner edge, lanes.
const SLOTTSSKOGSVALLEN = { x: -1620.8, z: 3278.1, turn: 89.15, straight: 41.4, radius: 36.7, lanes: 8 };
const VALHALLA = { x: 1364.4, z: 399.7, turn: 81.54, straight: 33.6, radius: 28.6, lanes: 4 };
const MOSSEN = { x: 768.6, z: 2529.7, turn: 54.86, straight: 39.4, radius: 33.8, lanes: 0 }; // fine gravel without lines
export const OVALS = [SLOTTSSKOGSVALLEN, VALHALLA, MOSSEN];

/** The outline of an oval, `wide` metres outside its inner edge. */
function round({ x, z, turn, straight, radius }, wide) {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), r = radius + wide, ring = [];
  for (const end of [1, -1]) for (let k = -12; k <= 12; k++) {
    const t = (k * Math.PI) / 24, u = end * (straight + r * Math.cos(t)), v = end * r * Math.sin(t);
    ring.push([x + u * c - v * s, z + u * s + v * c]);
  }
  return ring;
}

/** A strip w metres wide from a to b. */
function strip([ax, az], [bx, bz], w) {
  const l = Math.hypot(bx - ax, bz - az), nx = (-(bz - az) / l) * (w / 2), nz = ((bx - ax) / l) * (w / 2);
  return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]];
}

/** [surface, outline, the oval whose lanes are painted on it], what lies on top last. The pitches of the map come on top of all of them. */
export const TRACKS = [
  // Slottsskogsvallen: red all over, wider than the lanes on both long sides, with blue run-ups for the jumps.
  ['red', [[-1669.4, 3207], [-1658.4, 3207], [-1666.4, 3332], [-1671, 3318], [-1676, 3296], [-1677.6, 3268], [-1675, 3244], [-1669.4, 3229]]],
  ['red', [[-1575, 3216], [-1573, 3230], [-1567, 3244], [-1562, 3264], [-1562, 3284], [-1566, 3306], [-1573.4, 3322], [-1574, 3347], [-1582, 3347]]],
  ['red', round(SLOTTSSKOGSVALLEN, 8 * LANE), SLOTTSSKOGSVALLEN],
  ...[[[-1672.2, 3265], [-1671.4, 3312]], [[-1655.2, 3242], [-1654.2, 3308]], [[-1651.6, 3235], [-1650.8, 3302]], [[-1648, 3230], [-1647.6, 3282]], [[-1569.4, 3255], [-1568.8, 3300]]].map(([a, b]) => ['blue', strip(a, b, 1.2)]),
  ['blue', strip([-1613.4, 3201], [-1614.8, 3222], 4)],
  // The asphalt oval by Mölndalsån, north of Valhalla IP, with a faded red straight for sprints along its west side.
  ['asphalt', [[1402.5, 433], [1409, 462], [1380, 464.5], [1390, 459]]],
  ['asphalt', round(VALHALLA, 4 * LANE), VALHALLA],
  ['faded', [[1322.6, 353.1], [1328.4, 352.4], [1344.7, 462.3], [1338.7, 463.1]], VALHALLA],
  // Mossen: a gravel track round the grass, and four tennis courts on one strip of clay.
  ['gravel', round(MOSSEN, GRAVEL_TRACK)], ['grass', round(MOSSEN, 0)],
  ['clay', [[684, 2513.4], [699.4, 2503], [773, 2621.2], [757.4, 2631]]],
];
