// Where cars and lorries wait for the ferry in Majorna (T39): one field of asphalt with the lanes 1 to 8 painted on it twice, slanting bays beside them, and the tractor units that stand there without a trailer.
// Traced on the city's aerial photo of 2025 (CC0): places and colours are its own, on that day.
const WHITE = '#e2e3e1', BLUE = '#2456a0', GREEN = '#1f8f78', ORANGE = '#d98a2b', DARK = '#3a3d40', TRAILER_GREEN = '#3f7a66';
const OVER_ROAD = 1.6, SAME_TILE = [-3063.5, 1240.5]; // dm, and the point that decides the tile: both as the freight quay beside it, majorna-freight.js
const LINE = 0.15; // m wide

/** A painted line of even width along points x, z. */
const stripe = (points, wide = LINE) => {
  const side = (s) => points.map(([x, z], i) => {
    const [ax, az] = points[Math.max(0, i - 1)], [bx, bz] = points[Math.min(points.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az);
    return [x - (((bz - az) / l) * s * wide) / 2, z + (((bx - ax) / l) * s * wide) / 2];
  });
  return [...side(1), ...side(-1).reverse()];
};
/** Where a line along points is at a given z; they go from north to south. */
const atZ = (points, z) => {
  const i = Math.max(1, points.findIndex((p) => p[1] >= z)), [a, b] = [points[i - 1], points[i]];
  return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
};

// Between the terminal and the gangway, from the stop lines in the north to the south. Lane 1 lies between the first two.
const LANES = [
  [[-3100.9, 1269.3], [-3095.5, 1278.8], [-3089.1, 1293.4], [-3083.2, 1304.7], [-3078.6, 1313.8], [-3076.4, 1320.2], [-3075.6, 1325.6], [-3075.9, 1332], [-3077.1, 1341.1], [-3080, 1359.5]],
  [[-3080.2, 1305.6], [-3075, 1314.7], [-3072.7, 1320.2], [-3072.1, 1324.7], [-3072.5, 1331], [-3075, 1345], [-3078.4, 1367]],
  [[-3082.5, 1291], [-3079.1, 1298.4], [-3075, 1306.5], [-3070.9, 1313.8], [-3068.9, 1320.2], [-3068.5, 1325.6], [-3069.4, 1332.9], [-3071.4, 1345], [-3076, 1369]],
  [[-3079.7, 1289.7], [-3075.9, 1296.5], [-3071.4, 1303.8], [-3067.3, 1311.1], [-3065.2, 1317.5], [-3064.5, 1324.7], [-3065.5, 1332.9], [-3068, 1345], [-3073, 1369]],
  [[-3076.8, 1287.9], [-3071.8, 1295.6], [-3067.3, 1302.9], [-3062.7, 1310.2], [-3060.6, 1317.5], [-3060.4, 1324.7], [-3061.4, 1332.9], [-3063.2, 1345], [-3068, 1369]],
  [[-3074.5, 1285.5], [-3070, 1293.8], [-3064.5, 1301.1], [-3060, 1306.5], [-3057.3, 1313.8], [-3056.5, 1319.3], [-3057, 1324.7], [-3058.5, 1333.8], [-3061, 1345], [-3065.8, 1370]],
  [[-3071.4, 1283.4], [-3066.4, 1291.1], [-3060.9, 1298.4], [-3055.9, 1305.6], [-3053.5, 1312.9], [-3052.9, 1319.3], [-3054.3, 1325.6], [-3055.9, 1334.7], [-3058.2, 1345], [-3062.6, 1370]],
  [[-3068, 1281.1], [-3062.7, 1288.8], [-3056.4, 1297.5], [-3051.8, 1304.7], [-3048.9, 1312], [-3048.9, 1318.4], [-3050.5, 1326.1], [-3052.3, 1335.6], [-3054.1, 1345], [-3058.6, 1371]],
  [[-3064.7, 1278.4], [-3059.1, 1287], [-3051.8, 1297.5], [-3045.9, 1304.7], [-3042.9, 1310.2], [-3042.7, 1316.5], [-3045.3, 1323.8], [-3047.3, 1332.9], [-3050, 1345], [-3055, 1370], [-3056, 1379.5], [-3055.5, 1417]],
];
const FULL = [0, 1, 5, 8]; // the others are dashed in the northern half
// South of the gangway: from and to
const SOUTH = [
  [[-3090.5, 1379.5], [-3089.5, 1386.8], [-3085.5, 1398.6], [-3080, 1416.8]], [[-3087.3, 1379.5], [-3086, 1387], [-3082, 1399], [-3076.8, 1416.8]], [[-3083.6, 1379.5], [-3082, 1387.7], [-3078, 1400.5], [-3073.4, 1416.8]],
  ...[[-3077.7, -3073.6], [-3075, -3071], [-3071.6, -3068.6], [-3069.1, -3066.4], [-3065.7, -3064.5], [-3063, -3062.7], [-3059.3, -3060]].map(([a, b]) => [[a, 1380], [b, 1416.8]]),
];
const EAST = [[-3030, 1320.2], [-3035, 1341], [-3042.3, 1376.8], [-3044, 1393], [-3043, 1417]]; // where the slanting bays end
const STOPS = [[[-3083.2, 1290.9], [-3060.3, 1275.2]], [[-3083.2, 1303.5], [-3078, 1301.1]]];
// Round the tractor units, and the way out beside them
const ROUND = [[-3050, 1267.6], [-3044.5, 1268.4], [-3039, 1274.7], [-3032.7, 1283], [-3028.2, 1291], [-3026.8, 1298.4], [-3027.3, 1307.5], [-3030, 1320.2]];
const SLANT = [0.55, 0.835], BAY = 5; // m from line to line along the lanes

/** Every bay's line from the last lane to EAST. */
const BAYS = Array.from({ length: 16 }, (_, i) => 1325 + BAY * i).map((z) => {
  const from = [atZ(LANES[8], z), z];
  let l = 2;
  while (l < 24 && z + SLANT[1] * l < 1417 && from[0] + SLANT[0] * l < atZ(EAST, Math.max(1320.3, z + SLANT[1] * l))) l += 0.25;
  return [from, [from[0] + SLANT[0] * l, z + SLANT[1] * l]];
});
/** Dashes of 3 m with 5 m between them. */
const dashes = (points, until) => {
  const out = [];
  for (let z = points[0][1] + 1; z + 3 < until; z += 7) out.push([[atZ(points, z), z], [atZ(points, z + 3), z + 3]]);
  return out;
};
const half = (points) => [[atZ(points, 1323), 1323], ...points.filter((p) => p[1] > 1323.5)];

// The numbers of the lanes: strokes in a box 1 wide and 2 high, from its middle, y down
const DIGITS = {
  1: [[[-0.3, -0.7], [0.1, -1], [0.1, 1]]], 2: [[[-0.5, -0.6], [-0.2, -1], [0.3, -1], [0.5, -0.5], [-0.5, 1], [0.5, 1]]], 3: [[[-0.5, -1], [0.5, -1], [0, -0.2], [0.5, 0.2], [0.4, 0.9], [-0.1, 1], [-0.5, 0.8]]],
  4: [[[0.2, 1], [0.2, -1], [-0.5, 0.4], [0.5, 0.4]]], 5: [[[0.5, -1], [-0.4, -1], [-0.45, -0.1], [0.2, -0.2], [0.5, 0.3], [0.2, 0.95], [-0.5, 0.9]]], 6: [[[0.4, -1], [-0.3, -0.3], [-0.5, 0.4], [-0.2, 1], [0.3, 1], [0.5, 0.4], [0.2, 0], [-0.4, 0.2]]],
  7: [[[-0.5, -1], [0.5, -1], [-0.1, 1]]], 8: [[[0, -0.1], [-0.4, -0.5], [0, -1], [0.4, -0.5], [0, -0.1], [0.5, 0.5], [0, 1], [-0.5, 0.5], [0, -0.1]]],
};
/** Each stroke piece by piece: their outline as a whole would cross itself. */
const digit = (n, x, z, turn = 0) => DIGITS[n].flatMap((stroke) => stroke.slice(1).map((b, i) => stripe([stroke[i], b].map(([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]), 0.2)));
const UP = -0.55; // rad: the northern numbers lie across their lanes
const NUMBERS = [
  ...[[-3078, 1304.3], [-3079, 1295], [-3076, 1293], [-3073, 1291], [-3069.7, 1288.5], [-3066.9, 1286.4], [-3063.2, 1284.2]].flatMap(([x, z], i) => digit(i + 2, x, z, UP)),
  ...[-3074.3, -3070.5, -3066.8, -3062.5, -3059.3, -3056.2, -3052.7, -3049].flatMap((x, i) => digit(i + 1, x, 1325.2 + i * 0.45)),
  ...[-3089, -3085.5, -3076.3, -3073.4, -3070].flatMap((x, i) => digit(i + 1, x, 1378.6)), ...[-3064.8, -3061.6, -3057.9].flatMap((x, i) => digit(i + 6, x, 1388)),
];

const FIELD = [[-3104, 1264], [-3085, 1256], [-3066, 1247], [-3055, 1239.5], [-3036, 1263], [-3022, 1285], [-3010, 1295], [-3004.5, 1307], [-3010.5, 1322], [-3016.5, 1335], [-3020.5, 1347], [-3023.5, 1360], [-3025.2, 1375], [-3026, 1392], [-3025, 1408], [-3022.5, 1420], [-3079, 1420], [-3084, 1405],
  [-3091, 1388], [-3092, 1380], [-3087, 1372], [-3083.6, 1360], [-3083.6, 1338], [-3089, 1322], [-3096, 1310], [-3099, 1290]];

/** For BESIDE in features/pitches.js: surface, outline, dm above the ground, tile. */
export const FERRY_GROUND = [
  ['asphalt', FIELD],
  ...[...LANES.flatMap((lane, i) => (FULL.includes(i) ? [lane] : [...dashes(lane, 1322), half(lane)])), ...SOUTH, ...BAYS, EAST, ROUND].map((line) => ['painted', stripe(line)]),
  ...STOPS.map((line) => ['painted', stripe(line, 0.35)]), ...NUMBERS.map((ring) => ['painted', ring]),
].map(([surface, ring]) => [surface, ring, undefined, OVER_ROAD, SAME_TILE]);

/** The cabs of the tractor units, x, z, colour; all face the ferry. */
const CABS = [
  [-3050, 1269.1, WHITE], [-3052.3, 1271.5, WHITE], [-3055.5, 1273.8, WHITE], [-3058.2, 1275.6, BLUE], [-3045, 1275.8, WHITE], [-3046.4, 1279.9, WHITE], [-3050.9, 1279.3, WHITE], [-3054.4, 1282.2, BLUE], [-3047.5, 1284.5, WHITE],
  [-3050, 1287.5, WHITE], [-3038.2, 1284.7, GREEN], [-3040.5, 1287.9, WHITE], [-3034.1, 1290.4, WHITE], [-3040.9, 1293.8, WHITE], [-3045, 1293.8, DARK], [-3033.6, 1297.5, ORANGE], [-3036.8, 1299.3, WHITE], [-3032.3, 1305.6, WHITE],
  [-3046.4, 1346.8, WHITE], [-3043.4, 1358.8, WHITE], [-3045.5, 1367.7, GREEN],
];
const LONG = 5; // m
/** x, z of the rear end and of the front, colour; TRACTORS stand without a trailer. */
export const FERRY_TRACTORS = CABS.map(([x, z, colour]) => [x + SLANT[0] * LONG, z + SLANT[1] * LONG, x, z, colour]);
export const FERRY_LORRIES = [[-3024.1, 1304.7, -3026.8, 1321, WHITE, TRAILER_GREEN]];

/** Containers beside the way out, and by the terminal; as GOODS in majorna-freight.js. */
export const FERRY_GOODS = [
  ['container', 1.55, ['rust'], 1, null, [-3015.6, 1313.4], [-3017, 1317.4]], ['container', -0.32, ['white'], 1, null, [-3041.4, 1345.4]],
  ['container', 1.95, ['pale'], 1, [1, 1, 1.4], [-3080.8, 1329]], ['container', 1.95, ['pale'], 1, [1, 1, 0.75], [-3082, 1335.6]],
];
/** Where terrain-yards.js makes nothing up, x, z. */
export const FERRY_WORKS = FIELD.flat();
