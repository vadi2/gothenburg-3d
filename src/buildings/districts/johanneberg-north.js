// Nedre Johanneberg, 1924 to 1938: whole blocks of five to seven floors in dark red-brown hand-made brick on a foot of granite, under tiles. And the slabs in
// pale render of 1937 to 1939 east of them, and those of 1942 to 1944 between Engdahlsgatan and Eklandagatan. From the city museum's book, photos and the
// city's aerial picture of 2025, see docs/reference/johanneberg.md, which also says what is a guess.
import { INDUSTRY, LAMELLA, MODERN, STONE } from '../styles.js';
import { TOPS } from './johanneberg-tops.js';
import { COPPER_TOP, LONG_WING, NORTH_WING, TOWER } from './chalmers-roofs.js';
import { houseAt, settleHouses } from './settle.js';

// Smooth fronts without frames round the windows. Terrassgatan and Kjellbergsgatan, 1924 to 1928, have small dormers of red sheet as well.
const plain = { style: LAMELLA, brick: 1, tiles: 1, roof: 'gabled', walls: ['#71503f', '#785543', '#7e5946', '#6b4b3e'], foot: [1, '#8b8782'] };
const iron = (every, min) => ({ cols: ['#4a4340'], every, min });
/** Slabs of pale render. */
const slab = (wall, balcony, more) => ({ style: LAMELLA, walls: [wall], balcony: { cols: [balcony], every: 3, min: 9 }, ...more });
const COPPER = '#9fb9ab';
const flat = { roof: 'flat', attic: 1 };

// The black house at Chalmers' southern gate: white ventilation ducts along its roof, coolers of four pipes on both sides of them. Places read off the aerial photo of 2025, with its lean of 8 m
// taken off; heights are a guess. [x, z of the middle, metres along the house, across it, height, pipes]
const DUCTS = [
  [750.3, 1960.7, 15.2, 0.8, 1.3], [769.3, 1951.1, 14.4, 0.8, 1.3], // along the house
  [755, 1961.6, 0.8, 4.5, 1], [757.7, 1962.9, 3.2, 0.8, 1], [767.3, 1955.4, 0.8, 4.4, 1], [766.5, 1958.7, 3.2, 0.8, 1], [774.9, 1952.5, 0.8, 5, 1], [776.7, 1955, 2.6, 0.8, 1],
  ...[[749.7, 1964.2], [756.9, 1960.2], [765.3, 1955.8], [771.9, 1953], [743.9, 1961.8], [748.1, 1959.7], [755.3, 1956], [763.3, 1952], [769.8, 1949]].map(([x, z]) => [x, z, 3, 2.6, 0.9, 4]),
  [773.8, 1946.2, 1.6, 1.6, 0.8], [775.8, 1950.6, 1.6, 1.6, 0.8],
].map(([x, z, along, across, walls, rows = 1]) => {
  const at = (u, v) => [x + 0.904 * u * along + 0.428 * v * across, z - 0.428 * u * along + 0.904 * v * across];
  return { at: [...at(-0.5, -0.5), ...at(-0.5, 0.5), ...at(0.5, 0.5), ...at(0.5, -0.5)], skin: rows > 1 ? 'pale' : 'white', walls, rows, fill: rows > 1 ? 0.45 : 1 };
});

const BRICKS = {
  njOld: { ...plain, dormers: 1, balcony: iron(6, 16) },
  njPlain: { ...plain, plain: 1 }, njTops: { ...plain, plain: 1, lights: 0 }, // njTops: what is on the roof stands in johanneberg-tops.js
  // Round Terrassgatan, 1924 to 1928: orange tiles, no balconies towards the streets, dormers in the east and south only.
  njTerrace: { ...plain, plain: 1 }, njTerraceDormers: { ...plain, dormers: 1 },
  njBays: { ...plain, balcony: iron(5, 12) }, njBaysTops: { ...plain, balcony: iron(5, 12), lights: 0 },
  // Kvarteret Entitan, 1935 to 1938: functionalist, wide windows and balconies.
  njEntitan: { ...plain, walls: ['#785543', '#805b48'], balcony: iron(4, 12) },
  njEntitanTops: { ...plain, walls: ['#785543', '#805b48'], balcony: iron(4, 12), lights: 0 },
};
const CORNER = 'Corner';

const pair = { style: LAMELLA, walls: ['#d9d2c0'], roof: 'flat', cap: '#64727a', deck: ['#64727a'], noPlant: 1 };

export const LOOKS = {
  ...BRICKS, ...Object.fromEntries(Object.entries(BRICKS).map(([name, look]) => [name + CORNER, { ...look, bend: 1 }])),
  njCream: slab('#d9d0b8', '#d8d1be', flat), njWhite: slab('#dcd8cc', '#d8d3c5', flat), njSand: slab('#cdbfa0', '#d2c8ae', flat),
  njSaddle: slab('#dbd6c8', '#d8d3c5', { roof: 'gabled', tiles: 1 }), njSaddleWarm: slab('#d8cdb2', '#d8d1be', { roof: 'gabled', tiles: 1 }),
  // In the middle of the western slope a wide dormer under bright red sheet.
  njDormerWest: slab('#d8cdb2', '#d8d1be', { roof: 'gabled', tiles: 1, tower: { ring: [871.9, -2253.8, 877.8, -2267.5, 882.6, -2265.4, 876.7, -2251.8], h: 13.4, wall: '#d8cdb2', cap: '#b5655a', top: '#b5655a' } }),
  njDormerEast: slab('#dbd6c8', '#d8d3c5', { roof: 'gabled', tiles: 1, tower: { ring: [906.8, -2239.3, 913.5, -2253.1, 918.1, -2250.8, 911.5, -2237.0], h: 15.4, wall: '#dbd6c8', cap: '#b5655a', top: '#b5655a' } }),
  // The three by Eklandagatan have a low roof of dark felt.
  njLow: slab('#d6d2c7', '#cfcbc0', { roof: 'gabled', pitch: 0.12, sheet: '#45494a' }),
  njPlate: { style: LAMELLA, walls: ['#cfcfca'], roof: 'flat', cap: '#8d9192', plain: 1 },
  // The workhouse of 1888, later Vasa hospital: smooth pale render under green copper, and the yard between two of its houses under glass.
  njWard: { style: STONE, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.45, sheet: COPPER, plain: 1 }, njWardLink: { style: STONE, walls: ['#d9d3c2'], roof: 'gabled', pitch: 0.45, sheet: COPPER, plain: 1 },
  // Gibraltargatan 1 C: yellow brick, a floor of copper set back on top.
  njCopperTop: { style: MODERN, walls: ['#a98d63'], brick: 1, seed: 140, roof: 'flat', cap: COPPER, deck: [COPPER], works: COPPER_TOP },
  // A hut south of the old workhouse with sedum on its roof, as in the aerial photo of 2025. Its walls are a guess.
  njHut: { style: INDUSTRY, plain: 1, walls: ['#7d6a55'], roof: 'flat', deck: ['#6f6d45'], planted: 1 },
  // Student housing of 2004 by Kemivägen: grey-green slabs with a white line under each floor.
  njSlate: { style: LAMELLA, fresh: 1, walls: ['#5f6966'], roof: 'flat', cap: '#d9dcd8', deck: ['#5c6066'], bands: { col: '#d9dcd8', from: 0, to: 0.1, smooth: 1 }, plain: 1 },
  // The guest house of the university at Gibraltargatan, black from top to bottom, and the white living lab of 2016, whose rooms can be exchanged.
  njBlack: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#34383a'], roof: 'flat', cap: '#2e3133', deck: ['#45494c'], works: DUCTS, front: { to: [0.9, 0.43], deep: 0.7, wall: '#b4c1c0', cap: '#34383a', seed: 60 } },
  njLab: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#dfe2e1'], roof: 'flat', cap: '#3e4346', deck: ['#565b5f'] },
  // The water tower of 1924 by E Thorburn: render on a foot of rough grey stone, homes for students since 1995.
  njWater: { style: STONE, plain: 1, walls: ['#d6ccb6'], foot: [4.5, '#87847e'], roof: 'flat', cap: '#9aa7ad', deck: ['#a9b5ba'] },
  // The parish house beside Johannebergskyrkan, brick under orange tiles, and the link to the church under copper.
  njParish: { ...plain, roof: 'gabled', plain: 1 }, njParishLink: { style: MODERN, walls: ['#785543'], brick: 1, seed: 60, roof: 'flat', cap: '#6fb0a0', deck: ['#6fb0a0'] },
  // The student home Viktor Rydberg, 1952.
  njStudents: { style: LAMELLA, brick: 1, tiles: 1, roof: 'gabled', walls: ['#a98c63'], plain: 1, lights: 0 },
  // Volrat Thamsgatan 2, 2019: flat roofs of grey sheet with solar panels, off the aerial photo of 2025; the pale walls after the sketch in the plan of 2015
  njPairWest: { ...pair, solar: { at: [[1136.7, 1648.1, 1140.8, 1663, 3.2], [1141.1, 1646.7, 1146.1, 1661.4, 4.4]] } }, njPairEast: { ...pair, solar: { at: [[1153.6, 1639.1, 1158.4, 1654.7, 3.9]] } }, njPairLink: { ...pair, style: MODERN, walls: ['#6d7679'] },
};
for (const [name, works] of [['njSlateLow', NORTH_WING], ['njSlateLong', LONG_WING], ['njSlateTower', TOWER]]) LOOKS[name] = { ...LOOKS.njSlate, works };
delete LOOKS.njSlate;

const BLOCKS = [
  [560, 1440, 672, 1590, 'njOld'], [640, 1500, 762, 1702, 'njPlain'], [700, 1690, 806, 1768, 'njPlain'], [806, 1645, 898, 1760, 'njEntitan'],
]; // [x0, z0, x1, z1, look]: every block of flats whose middle lies there

// The middles of the houses where a block turns: in the aerial photo the ridge turns with them, with a hip on the outside.
const CORNERS = [
  [661, 1536], [734, 1465], [571, 1469], [621, 1577], [660, 1486], [730, 1522], [673, 1443], [690, 1467], [792, 1716], [632, 1455], [644, 1621],
  [812, 1669], [776, 1694], [609, 1468], [681, 1417], [835, 1652], [590, 1453], [752, 1657], [708, 1730], [684, 1691], [603, 1543], [722, 1763],
];

const HOUSES = [
  [437.6, 1565.7, 'njWard', 0, 0, undefined, 3], [471.1, 1549.8, 'njWard', 0, 0, undefined, 3], [504.8, 1534.4, 'njWard', 0, 0, undefined, 3], [454.6, 1558.3, 'njWardLink'], [479.6, 1624.6, 'njHut'],
  [542.2, 1702.9, 'njSlateLow', 0, 0, undefined, 5], [576.3, 1709.2, 'njSlateLong', 0, 0, undefined, 8], [586.6, 1748, 'njSlateTower', 0, 0, undefined, 12], [626.5, 1709.3, 'njCopperTop'],
  [760, 1956.9, 'njBlack'], [758.9, 2248.6, 'njLab'], [1032.6, 1776.1, 'njWater'],
  [1142, 1654, 'njPairWest', 0, 0, undefined, 2], [1154.9, 1647, 'njPairEast', 0, 0, undefined, 4], [1149.2, 1651.6, 'njPairLink'],
  [788.7, 1763.4, 'njParish', 0, 0, '#cf7c4a'], [791, 1783, 'njParishLink'],
  [643.9, 1621.3, 'njPlain', 0, 0, '#c98a5f'], [653.5, 1641.3, 'njPlain', 0, 0, '#cf8d5e'], [662.6, 1656.8, 'njPlain', 0, 0, '#c98a5f'], [671.5, 1671.7, 'njPlain', 0, 0, '#b05550'],
  [690.1, 1467.4, 'njTerrace', 0, 0, '#d08c5c'], [720.4, 1475.5, 'njTerraceDormers', 0, 0, '#d08c5c'], [685, 1455.5, 'njTerrace', 0, 0, '#d08c5c'], [673.2, 1443.3, 'njTerrace', 0, 0, '#d08c5c'], [681.2, 1417.2, 'njTerrace', 0, 0, '#d08c5c'], [689.9, 1398.5, 'njTerrace', 0, 0, '#d08c5c'],
  [695.4, 1378.2, 'njTerrace', 0, 0, '#d08c5c'], [719.6, 1384.7, 'njTerrace', 0, 0, '#d08c5c'], [733.8, 1404.8, 'njTerrace', 0, 0, '#d08c5c'], [738.2, 1435, 'njTerraceDormers', 0, 0, '#d08c5c'], [734.3, 1465.2, 'njTerraceDormers', 0, 0, '#d08c5c'],
  [803, 1530, 'njCream', 0, 0, '#b97d78'], [832, 1557, 'njWhite', 0, 0, '#ba6458'], [862, 1584, 'njCream', 0, 0, '#cab3a8'], [830, 1604, 'njWhite', 0, 0, '#ac625b'],
  [770, 1551, 'njWhite', 0, 0, '#d2c0af'], [800, 1578, 'njSand', 0, 0, '#b78370'], [768, 1599, 'njCream', 0, 0, '#968980'], [796, 1625, 'njWhite', 0, 0, '#6e8488'],
  [781, 2304, 'njSaddle', 0, 0, '#ba937b'], [813, 2291, 'njSaddleWarm', 0, 0, '#ca9673'], [849, 2277, 'njSaddle', 0, 0, '#c18a68'], [801, 2367, 'njSaddleWarm', 0, 0, '#c19b85'], [838, 2358, 'njSaddle', 0, 0, '#bd8c70'],
  [883, 2263, 'njDormerWest', 0, 0, '#a6846c'], [918, 2249, 'njDormerEast', 0, 0, '#a5846e'], [878, 2348, 'njLow'], [917, 2339, 'njLow'], [957, 2329, 'njLow'],
  [1186, 1920, 'njPlate', 0, 0, '#c2c5c6'], [961, 1874, 'njStudents', 0, 0, '#b78262'], [963, 1843, 'njStudents', 0, 0, '#bd7d62'], [955, 1819, 'njStudents', 0, 0, '#b87a60'],
];

/** Dormers on the southern house of the student homes in Gibraltargatan, three to a side; they are pointed in the photo. See ../slope-works.js. */
const DORMERS = [{ kind: 'box', w: 2.2, d: 3.4, col: '#b0604f', at: [955, 1871.5, 955, 1877, 955, 1883.5, 965.6, 1871.5, 965.6, 1877, 965.6, 1883.5] }];

const TOPPED = { njPlain: 'njTops', njBays: 'njBaysTops', njEntitan: 'njEntitanTops' };

export function settle(buildings, chance) {
  let n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.look === 'njStudents' && houseAt([[961, 1874]], b.r[0])) b.tops = DORMERS;
    if (b.look || b.mh || b.c !== 'apartments') continue;
    const r = b.r[0], xs = r.filter((_, i) => !(i % 2)), ys = r.filter((_, i) => i % 2);
    const x = (Math.min(...xs) + Math.max(...xs)) / 20, z = -(Math.min(...ys) + Math.max(...ys)) / 20, block = BLOCKS.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    if (!block) continue;
    b.look = block[4] === 'njPlain' && (chance(b) * 173) % 1 < 0.35 ? 'njBays' : block[4];
    n++;
  }
  for (const b of buildings) {
    const own = TOPPED[b.look] && houseAt(TOPS, b.r[0]);
    if (own) { b.tops = own[3]; b.rc = own[2] ?? b.rc; b.look = TOPPED[b.look]; }
  }
  for (const b of buildings) if (BRICKS[b.look] && houseAt(CORNERS, b.r[0])) b.look += CORNER;
  return n;
}
