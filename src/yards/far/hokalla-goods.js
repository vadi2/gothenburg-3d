// What stands in the yards of the works by the golf course on Hisingen, and the garden by the works' offices, x -1565 to -1275, z -4176 to -3770 (T65); the rest of that ground is in ./hokalla.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre. Heights are guesses, and which goods lie in the piles.
const BLUE = '#3f74a0', SEA = '#5f93ab', WHITE = '#d9dad5', RED = '#9c5145', RUST = '#7b453c', GREY = '#8a8d8c', ORANGE = '#b0763a', WOOD = '#6b5644', GREEN = '#3f6a56';

/** Places round x, z in a thing turned by `turn` degrees: u m along it and v m across. */
const around = (x, z, turn) => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180);
  return (u, v) => [x + u * c + v * s, z - u * s + v * c];
};

/** A small machine that one walks behind, such as a plate compactor, as BLOCKS: its plate, its engine and the handle. */
const machine = (x, z, turn, colour) => {
  const at = around(x, z, turn);
  return [
    [...at(0, 0), 0.9, 0.55, 0.2, turn, '#3a3c3e', 0], [...at(0.1, 0), 0.6, 0.45, 0.45, turn, colour, 0.2], [...at(0.05, 0), 0.3, 0.3, 0.2, turn, '#3a3c3e', 0.65],
    ...[-0.2, 0.2].map((v) => [...at(-0.5, v), 0.04, 0.04, 0.8, turn, '#3a3c3e', 0.2]), [...at(-0.5, 0), 0.04, 0.5, 0.04, turn, '#3a3c3e', 1],
  ];
};

/** Posts and rails of a fence along a line, as BLOCKS. */
const fence = (colour, high, ...line) => line.slice(1).flatMap(([x1, z1], i) => {
  const [x0, z0] = line[i], long = Math.hypot(x1 - x0, z1 - z0), turn = (-Math.atan2(z1 - z0, x1 - x0) * 180) / Math.PI, n = Math.round(long / 2.6);
  const posts = Array.from({ length: n + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n, 0.08, 0.08, high, 0, colour]).slice(i ? 1 : 0); // at a bend one post for both legs
  return [...posts, ...[0.15, high / 2, high - 0.06].map((lift) => [(x0 + x1) / 2, (z0 + z1) / 2, long, 0.05, 0.05, turn, colour, lift])];
});

// The garden: its beds [x, z, long, wide, does it have bushes], all turned as the garden is
const TURN = 12;
const BEDS = [
  [-1343.5, -4155, 4, 1.8], [-1337.8, -4156.3, 4, 1.8, true], [-1347.5, -4149, 1.6, 7.6], [-1343, -4150, 4.2, 4.6], [-1336.8, -4152, 4, 4, true],
  [-1341.7, -4142.2, 4.4, 4], [-1335, -4144, 3.6, 4.4, true], [-1340, -4138.4, 3.8, 1.6, true], [-1334.4, -4139.3, 3.8, 1.6, true],
];
/** The place u m along and v m across a thing in the garden that has its middle at x, z. */
const beside = (x, z, u, v) => around(x, z, TURN)(u, v);
const rims = BEDS.flatMap(([x, z, long, wide]) => [-1, 1].flatMap((k) => [
  [...beside(x, z, 0, (k * wide) / 2), long + 0.12, 0.12, 0.47, TURN, WOOD, -0.15], [...beside(x, z, (k * long) / 2, 0), 0.12, wide - 0.12, 0.47, TURN, WOOD, -0.15],
]));
/** The pergola along the garden's eastern side: two rows of posts, a beam on each, and rafters across. */
const pergola = (x, z, long, wide, high, bays) => {
  const at = around(x, z, TURN), steps = Array.from({ length: bays + 1 }, (_, i) => (i / bays - 0.5) * long);
  return [
    ...[-wide / 2, wide / 2].flatMap((u) => [[...at(u, 0), 0.1, long + 0.4, 0.16, TURN, WOOD, high], ...steps.map((v) => [...at(u, v), 0.12, 0.12, high, TURN, WOOD])]),
    ...steps.map((v) => [...at(0, v), wide + 0.5, 0.08, 0.14, TURN, WOOD, high + 0.16]),
  ];
};

export const PAVED = [['#9a877c', [[-1349, -4159.5], [-1329, -4165], [-1327, -4140], [-1345, -4135], [-1350.5, -4147.5]]]];
/** The soil in the beds: as what is painted on courts, for it lies on the paving. */
export const LINES = BEDS.map(([x, z, long, wide]) => ['#5b4a3c', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => beside(x, z, (i * long) / 2, (j * wide) / 2))]);
/** The bushes in the beds, and the scrap between the machines by the bus depot. */
export const HEAPS = [
  ...BEDS.filter((bed) => bed[4]).flatMap(([x, z, , wide]) => (wide < 2 ? [-1.2, 0, 1.2].map((u) => [u, 0]) : [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]])
    .map(([u, v], i) => [...beside(x, z, u, v), 0.55, 0.55, 0.6 + 0.12 * (i % 3), 40 * i, i % 3 ? '#4c5a3a' : '#5d6640', 0])),
  [-1303, -3851, 5.2, 2.2, 1.1, -14, ['#6f6d68', '#625e57', '#7d7a74', '#66564a']], [-1326, -3848.2, 5, 1.7, 0.9, 6, ['#73767a', '#7c807d', '#676a6c']], [-1331, -3842, 3.6, 2.4, 1.2, 0, ['#6e756c', '#74766f', '#625f58']],
  [-1338.6, -3841, 2.6, 1.6, 1.1, 30, ['#6f6d68', '#8a7a48', '#625f58']], [-1345.8, -3841.4, 2.2, 1.5, 0.9, 10, ['#66564a', '#6f6d68', '#625e57']],
];

export const BLOCKS = [
  ...rims, ...pergola(-1332.2, -4150.8, 24, 2.4, 2.4, 7),
  ...[[-1562.4, -4146.4], [-1561.8, -4148.2], [-1560.4, -4147.4], [-1559, -4149.4], [-1557.2, -4149.2], [-1555.4, -4149.4], [-1550.8, -4150], [-1549.4, -4150.4], [-1548, -4150.8], [-1546.6, -4151], [-1545.2, -4151.2], [-1543.8, -4151.4], [-1552, -4147.2]]
    .flatMap(([x, z], i) => machine(x, z, 80 + 12 * (i % 3), i % 4 ? '#c0703c' : '#b5483c')), // the hire firm's, in rows before the tents
  [-1539.1, -4159.1, 2.44, 6.1, 2.6, 0, BLUE], [-1536.5, -4159.1, 2.44, 6.1, 2.6, 0, BLUE],
  ...[[-1516.8, -4137.2, 2.4], [-1514.3, -4136.2, 2.1], [-1511.8, -4136.2, 2], [-1509.8, -4136.4, 1.7], [-1507.3, -4136.2, 1.8]]
    .flatMap(([x, z, long]) => [[x, z, 1.3, long, 1.1, 0, WHITE, 0.42], [x, z, 1.5, 0.55, 0.55, 0, '#2c2d2e', 0]]), // small covered trailers along the fence, on their wheels
  ...fence('#4f8a78', 2.2, [-1561.5, -4128], [-1541, -4134.6], [-1505.5, -4135]), // between the yards of the hire firm and the builders
  ...fence('#55585a', 2.4, [-1461, -3812.2], [-1450, -3814.8], [-1442.5, -3800.6]), // round the corner with the orange trailer
  // The containers by the bus depot: one beside the other along the hedge, and along the depot's fence
  ...[[-3877, SEA], [-3874.1, RUST], [-3871.4, SEA], [-3864.6, BLUE], [-3862, '#5a3b34'], [-3857.6, '#5c6165']].map(([z, colour]) => [-1281.2, z, 6.1, 2.44, 2.6, 3, colour]),
  ...['#7f98a5', GREY, RED, '#b0766a', '#7d8a7c', '#a8583f', '#6f8a66', '#a35a45'].map((colour, i) => [-1321.2 + 2.46 * i, -3839.7 - 0.32 * i, 2.44, 6.1, 2.6, 8, colour]),
  [-1280.3, -3887.4, 2.44, 5.4, 2.6, 5, '#7a6558'], [-1283.8, -3842, 2.44, 6.1, 2.6, 25, WHITE],
];

/** Boards and formwork: in the racks along the fence, by the tent, and in the corner with the trailer. */
export const TIMBER = [
  ...Array.from({ length: 13 }, (_, i) => [-1539.4 + 2.55 * i, -4131.6 + 0.3 * (i % 2), 2.3, 3.6, [1.9, 1.2, 2.1, 1.6][i % 4], 0]),
  [-1543.4, -4131.2, 2.3, 3.2, 1.7, 18], [-1547.6, -4129.8, 2.3, 3, 1.1, 18], [-1551.4, -4128.6, 2.3, 3, 1.8, 18],
  [-1558.6, -4124.5, 2.3, 3, 1.4, 5], [-1557.6, -4121, 2.3, 2.6, 1, 5], [-1459, -3808.6, 2.3, 3.2, 1.2, 8],
];

export const GOODS = [
  // The small containers by the bus depot, in two rows, and those by its fence
  ...[BLUE, BLUE, SEA, WHITE, BLUE].map((colour, i) => ['container', -1294.2 + 2.5 * i, -3881.6 - 0.5 * i, 102, colour, 2.9, 2.4]), ...[SEA, BLUE, SEA].map((colour, i) => ['container', -1292.4 + 2.6 * i, -3878.4 - 0.5 * i, 102, colour, 2.9, 2.4]),
  ['container', -1284.4, -3880.6, 98, WHITE, 2.9, 2.4], ['container', -1281.4, -3881.2, 98, WHITE, 2.9, 2.4], ['container', -1290, -3848.2, 92, BLUE, 2.9, 2.4], ['container', -1288.6, -3838.6, 92, BLUE, 2.9, 2.4],
  // Open skips: green and rust-brown there, one by the workshop, the trailer in the corner, and the blue ones of the builders
  ['skip', -1281.2, -3867.6, 3, GREEN, 5.8, 2.3], ['skip', -1286.4, -3863.6, 92, ORANGE, 5, 2.1], ['skip', -1286, -3858, 92, ORANGE, 5, 2.1], ['skip', -1291.4, -3866, 90, ORANGE, 3.2, 1.7], ['skip', -1354.4, -3771.6, 2, '#3b7a63', 6.4, 2.3],
  ['skip', -1447.9, -3807.25, -65, ORANGE, 7.6, 2.4], ...[[-1526, 6], [-1522.6, 4], [-1519.2, 0], [-1511.6, 95]].map(([x, turn]) => ['skip', x, -4104.6, turn, BLUE, 3, 1.7]), ['skip', -1511.6, -4100.8, 92, BLUE, 3, 1.7],
  // What the hire firm has standing on pallets
  ...[[-1556.4, -4145.4], [-1554.2, -4144.6], [-1552.6, -4145.8], [-1558.4, -4143.4], [-1541.4, -4148.4], [-1539.6, -4149.6], [-1537.4, -4149.4], [-1535.4, -4148.2], [-1562.6, -4136.4], [-1561, -4138.4], [-1559.2, -4139], [-1556, -4137.2]].map(([x, z], i) => ['pallets', x, z, 95 + 10 * (i % 3), i % 3 ? '#e2e2dc' : '#b9b9b2']),
  ...[[-1501.6, -4173.6], [-1499, -4173.8], [-1495, -4174], [-1492.4, -4174], [-1488.6, -4173.6], [-1486, -4172.6]].map(([x, z], i) => [i % 2 ? 'pallets' : 'drum', x, z, 90, i % 2 ? '#d0cfc8' : '#b8744c']),
  ...[[-1456, -3809.6], [-1454, -3810.2], [-1452.4, -3808.2]].map(([x, z]) => ['pallets', x, z, 20, '#c9c4b6']),
  // Pipes and pallets between the yellow machines by the depot
  ['pipes', -1296.4, -3853.4, 80, '#8a8d8c'], ['pipes', -1297, -3849.4, 80, '#9aa09c'], ['pallets', -1294.4, -3855.4, 10, '#d9dad5'], ['pallets', -1292.8, -3852.6, 10, '#d9dad5'], ['drum', -1310.4, -3853.6, 90, '#c49a3a'], ['drum', -1306.8, -3854.4, 90, '#c49a3a'], ['drum', -1303.6, -3855.4, 90, '#c49a3a'],
  ['pallets', -1337.6, -3847.2, 90, '#b9b9b2'], ['pallets', -1334.6, -3847.4, 90, '#8f948e'],
  ['pipes', -1282.4, -3851.6, 80, '#8f5a48'], ['pallets', -1281, -3847.4, 0, '#b9b9b2'], ['pallets', -1279.8, -3844.6, 0, '#b9b9b2'],
];
