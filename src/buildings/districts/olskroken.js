// Olskroken round Redbergsparken, and the margarine works at Svangatan: docs/reference/olskroken.md. Heights are in the map, measured.
import { LAMELLA, LANDSHOVDING, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

// Upright boards on a ground floor of brick (`seed` under 153) or stone, under tiles.
const boards = (walls, seed) => ({ style: LANDSHOVDING, walls: [walls], seed, roof: 'gabled', tiles: 1 });
const slab = (walls) => ({ style: LAMELLA, walls, brick: 1, roof: 'hipped', tiles: 1 });

const PINK = { style: LAMELLA, plain: 1, walls: ['#c78a68'], brick: 1, foot: [3, '#cdaa6c', 1], roof: 'gabled', pitch: 0.55, tiles: 1 };

/** Seed 222: a ground floor in plaster, in the colour under `foot` a little darker. */
const anas = { ...boards('#b39a68', 222), sheet: '#3d3d3c', foot: [3.6, '#c99a63'] };
const works = { style: LAMELLA, plain: 1, walls: ['#96543f'], brick: 1, hall: 3 };
/** The four gables towards the motorway, north to south: windows and doors as parts of the width of each. `drop` brings all to one level, 2.45 m above the sea: the pavement in front. */
const PITCH = 0.95, FRONTS = [
  { drop: 1.59, near: [2151.9, 1472.3], upper: [0.22, 0.5, 0.78], ground: [0.3, 0.7], cellar: [0.3, 0.7] },
  { drop: 1.1, near: [2150.7, 1465.7], upper: [0.3, 0.7], ground: [0.76], door: 0.3, steps: 'along', pipe: 1 },
  { drop: 1.05, near: [2149.4, 1459.1], upper: [0.3, 0.7], ground: [0.2, 0.5, 0.8], cellar: [0.5], pipe: 1 },
  { drop: 1.24, near: [2148.2, 1452.4], upper: [0.3, 0.7], ground: [], door: 0.5, steps: 'out', pipe: 1 },
].map((f) => ({ kind: 'margarine', wall: '#96543f', pitch: PITCH, ...f }));

export const LOOKS = {
  // Kvarteret Dromedaren, 1910 to 1930: towards Svangatan yellow boards on red brick, and at the corner one building of 1980 to 1981 in pink brick over yellow, two outlines in the map.
  dromYellow: boards('#cdb26c', 124),
  svanGable: { ...boards('#cdb26c', 124), art: [{ kind: 'gablePilasters', near: [2251.7, 1412.2], m: 19.85, half: 2.48 }] },
  svanNarrow: boards('#cdb26c', 124),
  svanBay: { ...boards('#cdb26c', 124), art: [{ kind: 'whiteBay', near: [2281, 1407], m: 13.6, w: 3.4, out: 0.6 }] },
  dromSand: boards('#cbbd98', 76), dromGrey: boards('#b9bab2', 124), dromPale: boards('#dcd6c4', 76),
  drom1981: PINK,
  svan1981: { ...PINK, turn: [[2200.6, 1397.7], [2203.4, 1414.3], [2216.4, 1411.9], 6.6], art: [{ kind: 'brickGable', near: [2207.8, 1420.2], m: 3.2, half: 1.9, hex: '#c78a68', roof: '#a4543f' }] },
  // Kvarteret Renen at Redbergsplatsen, 1890 to 1925: every house another.
  renenSand: boards('#cfc09a', 205), renenGreen: boards('#aeb6a0', 76), renenWhite: boards('#dedace', 205), renenOchre: boards('#bf9f66', 124),
  renen1947: { style: LAMELLA, plain: 1, walls: ['#d6d0bf'], roof: 'gabled', tiles: 1 }, // brick, plastered in the 1980s
  // Övre Olskroksgatan, 1928 to 1945: slabs of dark red or yellow brick under hipped tile roofs.
  upperRed: slab(['#6f4438', '#774a3c']), upperYellow: slab(['#b2966a', '#a98c60']),
  killingen: { ...slab(['#96553f']), rail: '#b7c3ac' },                      // orange-red, pale green balconies
  // The city's own houses.
  anasSchool: { style: STONE, walls: ['#bd9f69'], brick: 1, roof: 'hipped', tiles: 1, hall: 4 }, // 1902: four tall floors
  anasGym: { style: LAMELLA, plain: 1, walls: ['#bd9f69'], brick: 1, roof: 'hipped', tiles: 1 },
  caretaker: { style: WOOD, walls: ['#7a5a40'], roof: 'hipped', sheet: '#7d4a40' },
  redbergSchool: { style: STONE, walls: ['#86493a'], brick: 1, roof: 'gabled', tiles: 1, hall: 4 }, // 1879
  railwayHouse: { style: STONE, walls: ['#8f4f3c'], brick: 1, foot: [2.6, '#8d8a84'], roof: 'gabled', sheet: '#7d4a40' }, // 1899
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
  // 1905: ochre boards and dark windows over an ochre ground floor, black sheet. The corner house also has its carved fronts of level boards and the bay with a blunt grey spire.
  anas1905: anas,
  anasCorner: { ...anas, art: [
    { kind: 'carvedFront', near: [2286.8, 1501.9], corner: [2311.7, 1498.9], clear: 7.6, every: 2.3 }, { kind: 'carvedFront', near: [2316, 1512.8], corner: [2311.7, 1498.9], clear: 7.2, every: 2 },
    { kind: 'cornerBay', near: [2311.7, 1498.9], spire: [3.8, 1, 4.3], plan: [[2305.5, 1498.3], [2305.7, 1497.4], [2309.8, 1496.6], [2314.5, 1499.8], [2315.2, 1503.9], [2314.5, 1504.4]],
      inner: [[2305.8, 1499.8], [2306.1, 1499.7], [2309.3, 1499.1], [2312.3, 1501.2], [2312.9, 1504.3], [2313.0, 1504.7]] }] },
};

// The middle of the box round each house (metres east and south) and its look.
const HOUSES = [
  [2206, -1409, 'svan1981'], [2222, -1411, 'drom1981', 0, 0, '#c08888'], [2232, -1411, 'svanNarrow', 0, 0, '#c8a088'], [2251, -1401, 'svanGable'], [2280, -1392, 'svanBay'], // along Svangatan
  [2281, -1360, 'dromSand'], [2275, -1325, 'dromGrey'], [2271, -1299, 'dromPale'], [2260, -1274, 'dromSand'],      // along Ånäsvägen
  [2233, -1275, 'dromGrey'], [2235, -1296, 'dromYellow'], [2234, -1324, 'dromPale'], [2219, -1347, 'dromSand'],    // along Sparvgatan
  [2217, -1362, 'dromGrey'], [2203, -1383, 'dromPale'], [2239, -1376, 'dromSand'],
  [2187, -967, 'renenSand'], [2207, -1000, 'renenGreen'], [2211, -1012, 'renenWhite'], [2217, -1029, 'renen1947'], // Ånäsvägen 4 to 16
  [2221, -1043, 'renenOchre'], [2224, -1053, 'renenWhite'], [2228, -1063, 'renenGreen'], [2222, -1080, 'renenSand'], [2197, -1021, 'renenWhite'],
  [2102, -1361, 'upperRed'], [2081, -1320, 'upperRed'], [2073, -1273, 'upperRed'], [2052, -1229, 'upperRed'], [2141, -1405, 'killingen'],
  [2104, -1258, 'upperYellow'], [2090, -1216, 'upperYellow'], [2073, -1173, 'upperYellow'], [2039, -1137, 'upperYellow'],
  [2168, -1324, 'anasSchool'], [2118, -1304, 'anasGym'], [2199, -1281, 'caretaker'],
  [2132, -966, 'redbergSchool'], [2168, -1016, 'redbergSchool'], [2033, -1181, 'railwayHouse'],
  [2242, -1237, 'falken'], [2224, -1233, 'falken'], [2249, -1196, 'anasPlaster'], [2245, -1160, 'anasPlaster'],
  [2183, -1446, 'margarine'], [2174, -1454, 'margarine'], [2176, -1461, 'margarine'], [2198, -1465, 'margarineNorth'],
  [2230, -1444, 'margarineSheet'], [2210, -1451, 'margarineFlat'], [2232, -1467, 'margarineLow'],
  [2250, -1440, 'margarine1987'], [2273, -1432, 'margarine1987'], [2296, -1438, 'margarine1987'], [2278, -1458, 'margarine1987'], [2299, -1457, 'margarineClock'],
  [2266, -1483, 'margarineYard'],
  [2231, -1543, 'ejderBlue'], [2249, -1531, 'ejderRed'], [2291, -1516, 'anasCorner'], [2297, -1545, 'anas1905'],
];

/** The ridges on Svangatan, as in `b.gables`: the wide gable, and two houses deeper than they are wide whose ridge still follows the street. */
const RIDGES = { svanGable: 'W U@-4.8:7', drom1981: 'V ~0.55', svanNarrow: 'V' };

/** Sets the look of the houses above and their ridges on Svangatan, placed by the city's aerial photo of 2025. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (RIDGES[b.look]) b.gables = RIDGES[b.look];
  return found;
}
