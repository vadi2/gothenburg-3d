// Olskroken round Redbergsparken, and the margarine works at Svangatan: docs/reference/olskroken.md. Heights are in the map, measured, but for the middle of Redbergsskolan and Olskroksgatan 28: those are counted on photos.
import { LAMELLA, LANDSHOVDING, MODERN, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// Upright boards on a ground floor of brick (`seed` under 153) or stone, under tiles.
const boards = (walls, seed) => ({ style: LANDSHOVDING, walls: [walls], seed, roof: 'gabled', tiles: 1 });
const slab = (walls) => ({ style: LAMELLA, walls, brick: 1, roof: 'hipped', tiles: 1 });

const PINK = { style: LAMELLA, plain: 1, walls: ['#c78a68'], brick: 1, foot: [3, '#cdaa6c', 1], roof: 'gabled', pitch: 0.55, tiles: 1 };

/** Seed 222: a ground floor in plaster, in the colour under `foot` a little darker. */
const anas = { ...boards('#b39a68', 222), sheet: '#44484b', foot: [3.6, '#c9a07c'], soffit: '#a08a58' };
const every = (first, step, n) => Array.from({ length: n }, (_, i) => first + i * step);
const works = { style: LAMELLA, plain: 1, walls: ['#96543f'], brick: 1, hall: 3 };
/** The four gables towards the motorway, north to south: windows and doors as parts of the width of each. `drop` brings all to one level, 2.45 m above the sea: the pavement in front. */
const PITCH = 0.95, FRONTS = [
  { drop: 1.59, near: [2151.9, 1472.3], upper: [0.22, 0.5, 0.78], ground: [0.3, 0.7], cellar: [0.3, 0.7] },
  { drop: 1.1, near: [2150.7, 1465.7], upper: [0.3, 0.7], ground: [0.76], door: 0.3, steps: 'along', pipe: 1 },
  { drop: 1.05, near: [2149.4, 1459.1], upper: [0.3, 0.7], ground: [0.2, 0.5, 0.8], cellar: [0.5], pipe: 1 },
  { drop: 1.24, near: [2148.2, 1452.4], upper: [0.3, 0.7], ground: [], door: 0.5, steps: 'out', pipe: 1 },
].map((f) => ({ kind: 'margarine', wall: '#96543f', pitch: PITCH, ...f }));

const RED = '#7f4a3c', SKOL = { style: LAMELLA, plain: 1, walls: [RED], brick: 1, roof: 'gabled', sheet: '#5b6166', shut: 1, stack: 0, lights: 0, eaves: 0.35 };
/** Redbergsskolan: sills and tops of its windows, floor by floor, in metres. */
const TALL = [[1.1, 3.6], [5.6, 8.3], [9.9, 12.5], [14.1, 16]], THREE = [[1.1, 3.6], [5.2, 7.6], [9, 10.9]], SKOL_PITCH = 0.7;
const redberg = (o) => ({ kind: 'redberg', wall: RED, ...o });
const RAIL = '#84503f', RAIL_SHEET = '#66737a', railGable = (at) => ({ at, bays: 2, gable: [[1, 0], [0, 4.6]], deep: 6, edge: '#5d3228', sheet: RAIL_SHEET, lights: [[-1, 0.5, 0.75, 1.5], [0, 0.5, 0.75, 2.1], [1, 0.5, 0.75, 1.5]] });

const RED_SHEET = '#9a5a50', redBoards = (walls, seed) => ({ ...boards(walls, seed), sheet: RED_SHEET });
export const LOOKS = {
  // Kvarteret Dromedaren, 1910 to 1930: towards Svangatan yellow boards on red brick, and at the corner one building of 1980 to 1981 in pink brick over yellow, two outlines in the map.
  dromYellow: boards('#cdb26c', 124),
  svanGable: { ...boards('#cdb26c', 124), art: [{ kind: 'gablePilasters', near: [2251.7, 1412.2], m: 19.85, half: 2.48 }] },
  svanNarrow: boards('#cdb26c', 124),
  svanBay: { ...boards('#cdb26c', 124), art: [{ kind: 'whiteBay', near: [2281, 1407], m: 13.6, w: 3.4, out: 0.6 }] },
  dromSand: boards('#cbbd98', 76), dromGrey: boards('#b9bab2', 124), dromPale: boards('#dcd6c4', 76),
  drom1981: PINK,
  svan1981: { ...PINK, turn: [[2200.6, 1397.7], [2203.4, 1414.3], [2216.4, 1411.9], 6.6], art: [{ kind: 'brickGable', near: [2207.8, 1420.2], m: 3.2, half: 1.9, hex: '#c78a68', roof: '#a4543f' }] },
  // Kvarteret Renen at Redbergsplatsen, 1890 to 1925: every house another, all but the corner and no. 12 under red sheet.
  renenSand: boards('#cfc09a', 205), renenGreen: redBoards('#aeb6a0', 76), renenWhite: redBoards('#dedace', 205), renenOchre: redBoards('#bf9f66', 124),
  renen6: { ...redBoards('#cfc09a', 205), frontons: [{ at: [2215, 1005.5], bays: 3, gable: [[1, 0], [0, 2.6]], low: 1, deep: 5, sheet: RED_SHEET, lights: [[0, 0.5, 0.8, 1.2]] }] },
  renen8: { ...redBoards('#dedace', 205), art: [{ kind: 'carved', spots: [[2218.4, 1015.9], [2220.4, 1022.1]], wall: '#dedace', sheet: RED_SHEET }, { kind: 'pediments', to: [0.95, -0.31], at: [1, 3, 5, 6, 7], k: 1, y: 2.5 }] },
  renen1947: { style: LAMELLA, plain: 1, walls: ['#d6d0bf'], roof: 'gabled', tiles: 1, // no. 12, brick, plastered in the 1980s, with a large window in the roof
    frontons: [{ at: [2230.4, 1052.5], bays: 1, gable: [[1, 0], [1, 0.9], [0, 2.3]], deep: 4, sheet: '#8f4f41', lights: [[0, 0.1, 2.5, 1.15]] }] },
  renen14: { ...redBoards('#d8d2bd', 76), frontons: [{ at: [2233.7, 1062.5], bays: 2, gable: [[1, 0], [0.92, 0.75], [0.72, 1.35], [0.4, 1.85], [0, 2.1]], low: 1, deep: 5, sheet: RED_SHEET, lights: [[-0.3, 0.6, 0.35, 0.5], [0.3, 0.6, 0.35, 0.5]] }],
    art: [{ kind: 'gatewayBalconies', spots: [[2233.7, 1062.5]], wall: '#d8d2bd' }] },
  renen16: { ...redBoards('#dad8cb', 124), frontons: [{ at: [2237.8, 1076.5], bays: 3, gable: [[1, 0], [0, 2.8]], low: 1, deep: 5, sheet: RED_SHEET }],
    art: [{ kind: 'bays', spots: [[2237.8, 1076.5]], w: 2.1, hex: '#dad8cb', roof: RED_SHEET }, { kind: 'archedDoor', spots: [[2237.8, 1076.5]] }] },
  // Övre Olskroksgatan, 1928 to 1945: slabs of dark red or yellow brick under hipped tile roofs.
  upperRed: slab(['#6f4438', '#774a3c']), upperYellow: slab(['#b2966a', '#a98c60']),
  killingen: { ...slab(['#96553f']), rail: '#b7c3ac' },                      // orange-red, pale green balconies
  // The city's own houses.
  anasSchool: { style: STONE, walls: ['#bd9f69'], brick: 1, roof: 'hipped', sheet: '#a5605c', hall: 4, // 1902: four tall floors
    art: [{ kind: 'schoolTower', near: [2164.05, 1308.3], wall: '#bd9f69', m: 29.2, half: 4.6, out: 0.8, back: 6.5, top: 4, rows: [[7.8, 9.8], [11.7, 14], [16.1, 18]], sheet: '#a5605c', green: '#6c8f84' }] },
  anasGym: { style: LAMELLA, plain: 1, walls: ['#bd9f69'], brick: 1, roof: 'hipped', tiles: 1 },
  caretaker: { style: WOOD, walls: ['#6b4f3a'], roof: 'hipped', sheet: '#a5605c', eaves: 0.9 },
  redbergGym: { style: STONE, walls: [RED], brick: 1, roof: 'gabled', tiles: 1, hall: 4 },
  // Redbergsskolan, 1879, a floor higher since 1893: two wings under steep gables and a lower part between them.
  redbergWing: { ...SKOL, pitch: SKOL_PITCH, steep: 1, art: [redberg({ to: [0.95, -0.3], rows: TALL, every: 4.1, gable: SKOL_PITCH }), redberg({ to: [-0.95, 0.3], rows: TALL, every: 4.1, gable: SKOL_PITCH }),
    redberg({ to: [0.3, 0.95], rows: TALL, every: 3.6 }), redberg({ to: [-0.3, -0.95], rows: TALL, every: 3.6 })] },
  redbergMiddle: { ...SKOL, pitch: 0.4, art: [redberg({ to: [0.95, -0.3], rows: THREE, every: 3.2, door: 0.5 }), redberg({ to: [-0.95, 0.3], rows: THREE, every: 3.2 })] },
  millClerks: { style: STONE, walls: [RAIL], brick: 1, foot: [2.6, '#8d8a84'], roof: 'gabled', sheet: '#a5605c', hall: 3 }, // Olskroksgatan 23, 1897: flats for the clerks of the mill in Gamlestaden
  // Olskroksgatan 28, 1899, built for the railway's fund for widows and orphans; the offices behind it are younger.
  railwayHouse: { ...SKOL, walls: [RAIL], sheet: RAIL_SHEET, turn: [[1963.4, 1182.9], [1989.8, 1158.2], [1996.6, 1194.2], 6.55], pitch: 0.75, steep: 1, eaves: 0.4,
    frontons: [railGable([1986, 1152.8]), railGable([1996.3, 1157.2])],
    art: [{ kind: 'railway', wall: RAIL, to: [-0.68, -0.73], free: 1.4, end: 1 }, { kind: 'railway', wall: RAIL, to: [0.98, -0.18], free: 1.4 },
      ...[[0.68, 0.73], [-0.98, 0.18], [-0.73, 0.68], [0.18, 0.98]].map((to) => ({ kind: 'railway', wall: RAIL, yard: 1, to })),
      { kind: 'railwayTower', wall: RAIL, near: [1992.3, 1151.5], r: 3.7, back: 1.2, up: 0.6, sheet: RAIL_SHEET }] },
  railwayOffice: { style: MODERN, walls: ['#b5a48e'], roof: 'hipped', sheet: '#cf9a86' },
  falken: { style: LAMELLA, plain: 1, walls: ['#b89a66'], brick: 1, roof: 'flat', cap: '#6f8078' }, // police house, 1932
  anasPlaster: { style: LAMELLA, walls: ['#d9d2bd', '#cfc6ac'], roof: 'hipped', tiles: 1 }, // 1938 and 1947
  // Pellerin's margarine works, 1895 on: red brick, two floors and an attic under four roofs of orange tiles side by side, red sheet farther east.
  margarine: { ...works, roof: 'gabled', tiles: 1, pitch: PITCH, art: FRONTS },
  margarineNorth: { ...works, roof: 'gabled', tiles: 1, pitch: PITCH, wings: 1, art: FRONTS }, // with a gable towards the yard
  margarineSheet: { ...works, roof: 'gabled', sheet: '#a5605c', lights: 1 },
  margarineFlat: { ...works, roof: 'flat' },
  margarineLow: { ...works, hall: 2, roof: 'flat' },
  // The block of 1987 round its yard: smoother, more orange brick on a foot of concrete, and at Ånäsvägen a tower with a clock beside stairs behind glass.
  margarine1987: { ...works, walls: ['#8d4a2e'], hall: 0, fresh: 1, foot: [0.9, '#9b978d'], roof: 'gabled', sheet: '#a5605c', soffit: '#6e2f2b', eaves: 0.7,
    art: [{ kind: 'glassStrip', near: [2301, 1437], part: [0.92, 1], frame: '#5f7466' }] },
  margarineClock: { ...works, walls: ['#8d4a2e'], hall: 0, fresh: 1, foot: [0.9, '#9b978d'], roof: 'gabled', sheet: '#a5605c', soffit: '#6e2f2b', eaves: 0.3, pitch: 0.75, art: [{ kind: 'tileClock', to: [1, 0], y: 12.1, r: 0.85 }] },
  margarineYard: { ...works, hall: 2, walls: ['#a8603c'], roof: 'gabled', sheet: '#3f4041', lights: 1 }, // workshops of 1.5 floors in brighter brick
  // Ejdergatan and Ånäsvägen north of the works.
  ejderBlue: boards('#a9bcc4', 205), ejderRed: boards('#8f3f36', 76),
  // 1905: ochre boards and dark windows over an ochre ground floor, grey sheet, paler on the corner house (aerial photo of 2025). The corner house also has its carved fronts of level boards, a bay on each street, and on the corner a bay with a blunt grey spire, under a steep roof that swells out over them.
  anas1905: { ...anas, sheet: '#6c747b' },
  anasCorner: { ...anas, sheet: '#99a0a3', art: [
    { kind: 'carvedFront', near: [2286.8, 1501.9], end: 1, at: [5.8, 7.25, ...every(9.4, 2.3, 16)] }, { kind: 'carvedFront', near: [2316, 1512.8], at: every(7.05, 2.36, 8) },
    { kind: 'bulgingRoof', near: [2311.7, 1498.9], ring: [[2264, 1506.2], [2309.6, 1497.5], [2313.7, 1500.3], [2318.3, 1525.3]], corner: [1.75, 1.2, 0.9], spire: [2, 0.7, 2.7],
      strips: [[0, 7.9], [0, 24.9], [2, 8.6]] },
    { kind: 'streetBay', near: [2286.8, 1501.9], end: 1, from: 0.9, to: 5.1, at: [2.1, 3.95], out: 0.8 }, { kind: 'streetBay', near: [2316, 1512.8], from: 0.8, to: 5.7, at: [2.2, 4.4], out: 0.8 }] },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2206, -1409, 'svan1981'], [2222, -1411, 'drom1981', 0, 0, '#c08888'], [2232, -1411, 'svanNarrow', 0, 0, '#c8a088'], [2251, -1401, 'svanGable'], [2280, -1392, 'svanBay'], // along Svangatan
  [2281, -1360, 'dromSand'], [2275, -1325, 'dromGrey'], [2271, -1299, 'dromPale'], [2260, -1274, 'dromSand'],      // along Ånäsvägen
  [2233, -1275, 'dromGrey'], [2235, -1296, 'dromYellow'], [2234, -1324, 'dromPale'], [2219, -1347, 'dromSand'],    // along Sparvgatan
  [2217, -1362, 'dromGrey'], [2203, -1383, 'dromPale'], [2239, -1376, 'dromSand'],
  [2187, -967, 'renenSand'], [2200, -983, 'renenWhite'], [2204, -994, 'renenGreen'], [2209, -1007.6, 'renen6'], [2215, -1023.8, 'renen8'], // Ånäsvägen 4 to 16
  [2220, -1040, 'renenOchre'], [2224, -1053, 'renen1947'], [2229, -1066, 'renen14'], [2222, -1080, 'renen16'], [2197, -1024, 'renenWhite'],
  [2102, -1361, 'upperRed'], [2081, -1320, 'upperRed'], [2073, -1273, 'upperRed'], [2052, -1229, 'upperRed'], [2141, -1405, 'killingen'],
  [2104, -1258, 'upperYellow'], [2090, -1216, 'upperYellow'], [2073, -1173, 'upperYellow'], [2039, -1137, 'upperYellow'],
  [2168, -1324, 'anasSchool'], [2118, -1304, 'anasGym'], [2199, -1281, 'caretaker'],
  [2128.2, -953.2, 'redbergWing'], [2136.5, -979.9, 'redbergWing'], [2130.3, -967.3, 'redbergMiddle'], [2168, -1016, 'redbergGym'],
  [2033, -1181, 'millClerks'], [1981, -1172.7, 'railwayHouse'], [1978.9, -1210.6, 'railwayOffice'],
  [2242, -1237, 'falken'], [2224, -1233, 'falken'], [2249, -1196, 'anasPlaster'], [2245, -1160, 'anasPlaster'],
  [2183, -1446, 'margarine'], [2174, -1454, 'margarine'], [2176, -1461, 'margarine'], [2198, -1465, 'margarineNorth'],
  [2230, -1444, 'margarineSheet'], [2210, -1451, 'margarineFlat'], [2232, -1467, 'margarineLow'],
  [2250, -1440, 'margarine1987'], [2273, -1432, 'margarine1987'], [2296, -1438, 'margarine1987'], [2278, -1458, 'margarine1987'], [2299, -1457, 'margarineClock'],
  [2266, -1483, 'margarineYard'],
  [2231, -1543, 'ejderBlue'], [2249, -1531, 'ejderRed'], [2291, -1516, 'anasCorner'], [2297, -1545, 'anas1905'],
];

/** Chimneys under black sheet on the house of 1905, off the city's aerial photo of 2025; the tall one stands behind the spire. */
const STACKS = [[2302.4, -1505.2, 2, 1.6, 1.4], [2293.6, -1506.7, 1.7, 1.6, 1.1], [2285, -1508.4, 1.7, 1.6, 1.1], [2311.5, -1511.3, 1.3, 1.2, 1.1], [2312.6, -1519.7, 1.3, 1.2, 1.1], [2308.4, -1501.2, 1.3, 1.3, 1.9]]
  .map(([x, z, w, d, up]) => ({ kind: 'stack', col: '#2f3031', at: [x, z], w, d, up }));

/** The ridges on Svangatan, as in `b.gables`: the wide gable, and two houses deeper than they are wide whose ridge still follows the street. */
const RIDGES = { svanGable: 'W U@-4.8:7', drom1981: 'V', svanNarrow: 'V' };

const row = (x, z, dx, dz, n) => Array.from({ length: n }, (_, i) => [x + dx * i, z + dz * i]).flat();
/** What stands on some roofs, x and z: rows of small pointed dormers towards both streets of the railway's house and wide ones towards its yard; skylights in fours on Ånässkolan, chimneys. */
const TOPS = {
  anasCorner: STACKS,
  railwayHouse: [
    { kind: 'gable', at: [...row(1980, -1160.8, -3, -2.8, 7), ...row(1996.4, -1167.3, 0.76, -4.03, 7)], w: 1.8, d: 1.9, col: RAIL_SHEET, wall: '#7f9299' },
    { kind: 'box', at: [...row(1979.3, -1173.1, -4.4, -4.05, 3), ...row(1989.7, -1177.6, 1.1, -5.9, 3)], w: 2.8, d: 2.6, col: RAIL_SHEET },
    { kind: 'stack', at: [1981.2, -1166.3, 1970.6, -1176.2, 1991.6, -1167.5, 1994.2, -1181.5], w: 0.9, d: 0.7 }],
  anasSchool: [{ kind: 'pane', at: [...row(2142.6, -1315.7, 1.1, 0.2, 4), ...row(2153.4, -1313.7, 1.1, 0.2, 4), ...row(2170.6, -1310.6, 1.1, 0.2, 4), ...row(2178.4, -1309.1, 1.1, 0.2, 4)], w: 0.85, d: 1.5 }],
  redbergMiddle: [{ kind: 'stack', at: [2130.3, -960.6], w: 1, d: 1, up: 2 }],
};

/** Sets the look of the houses above and their ridges on Svangatan, placed by the city's aerial photo of 2025. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (RIDGES[b.look]) b.gables = RIDGES[b.look];
    if (TOPS[b.look]) { b.tops = TOPS[b.look]; b.panes = ''; } // no roof windows by lot
  }
  return found;
}
