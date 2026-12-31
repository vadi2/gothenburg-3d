// Ringön: workshops, stores and yards of 1946 to 1971 between the railway and the river. Low halls with flat or nearly flat grey roofs.
// Walls, age and type of the houses with an address: "Hamn- och industrimiljöer i Göteborg: Ringön" (Dicksson and Knutson Udd for the city
// museum, 2020), its text and photos. Roofs: the city's aerial photo of 2025. Heights: the city's base map.
// The boat club's blue hall (588, 1589) and the green house in front of a hall (475, 1595) are models: src/features/landmarks/ringon-quay-park.js.
// The walls of all others (`ringFlat`, `ringRidge`) are a guess within what the report says is common here: plastered lightweight
// concrete, and corrugated sheet in many colours.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { TOPS, WORKS } from './ringon-roofs.js';
import { DEPOT_WALLS } from './rail-halls.js';

const FELT = ['#53585b', '#5f6568', '#484c4f'], SHEET = ['#5f676b', '#6d757a', '#555c60'];
const PALE = '#cbc8bc', MIX = [PALE, '#d6d3c8', '#a9aeae', '#bfc3c2', '#8f999d', '#c9b98d', '#56707f', '#7a4a40', '#66786a'];
const flat = (walls, more) => ({ style: INDUSTRY, hall: 1, walls, roof: 'flat', cap: '#44484a', board: 0.35, deck: FELT, ...more });
const ridge = (walls, more) => ({ style: INDUSTRY, hall: 1, walls, roof: 'gabled', pitch: 0.16, sheet: SHEET, ...more });

export const LOOKS = {
  ringFlat: flat(MIX), ringRidge: ridge(MIX),
  ringTent: ridge(['#dfe0db'], { pitch: 0.3, sheet: '#e2e3df' }), // white store tents
  ringGarage: { ...flat(['#6d5a48']), roof: 'flat' }, // rows of garages in boards, 1963
  // Yellow brick: the city's workshop of 1960, the inventory store of 1953, the steel mills' hardening shop of 1959.
  ringYellow: flat(['#b3935a'], { brick: 1 }), ringYellowRidge: ridge(['#b3935a'], { brick: 1, pitch: 0.3 }),
  ringYellow2: { style: LAMELLA, plain: 1, walls: ['#b3935a'], brick: 1, roof: 'flat', cap: '#44484a', board: 0.35, deck: FELT },
  ringBrick: flat(['#8a5140'], { brick: 1 }), // the hauliers' terminal of 1955: one floor of red brick, green gates
  ringCream: ridge(['#d9d2b8'], { pitch: 0.36 }), // the port's first store, 1947: pale boards
  ringBoards: ridge(['#cfa850'], { pitch: 0.3 }), // yellow boards
  ringWood: { style: WOOD, brick: 1, walls: ['#c29a4b'], roof: 'gabled', pitch: 0.5, sheet: SHEET }, // the "temporary" workshop of 1949
  ringRed: ridge(['#7d3a32'], { pitch: 0.3 }), // red corrugated sheet
  ringPlaster: ridge(['#d8cda4'], { pitch: 0.28 }), // Roos & Hagström's yard, 1957: yellow plaster
  ringSolar: { ...flat(['#3f5a73'], { cap: '#a7adb0', board: 1.1, deck: ['#66747c'] }), works: WORKS.ringSolar }, // Ringögatan 31, 1971: blue below a row of windows, silver above
  ringGreen: flat(['#5d8259']), // Gotenius' plate shop
  ringYellowSheet: flat(['#d0a944']), // Kalkbruksgatan 7
  ringConcrete: flat(['#b9b8b0']), // bare lightweight concrete
  ringPale: ridge(['#d9d6cb'], { pitch: 0.3 }), // the small workshops of 1953 to 1955 with their gables to Smidesgatan
  ringBrown: flat(['#5b5048']), // Tackjärnsgatan 1, nut-brown and grey sheet of 1974
  ringArches: ridge(['#d8d9d6'], { roof: 'round', sheet: '#5f666b' }), // Smidesgatan 4, 1963: arched roofs on glued beams
  ringRedRoof: ridge(['#cfc9b8'], { sheet: '#a35747' }), // Järnmalmsgatan 6, 1952
  ringSheds: ridge(['#8a4a40'], { sheet: '#94594b' }),
  ringMossSheds: ridge(['#8a4a40'], { sheet: '#94594b', sheetBy: { col: '#7d683f', at: [[-1075, -5245]] } }), // three in a row; moss on the slopes to the north-west, where the point far away lies
  ringYellowRed: { style: LAMELLA, plain: 1, walls: ['#b3935a'], brick: 1, roof: 'gabled', pitch: 0.4, sheet: '#a8483e' }, // its wing, under red sheet
  ringYellowTiled: { style: LAMELLA, plain: 1, walls: ['#b3935a'], brick: 1, roof: 'hipped', pitch: 0.5, tiles: 1 }, // the house on Smidesgatan
  // Halls of several gables side by side: one colour for all of them. `ringNave` is the bare lightweight concrete of `ringConcrete`.
  ringNave: ridge(['#b9b8b0']), ringNaveGrey: ridge(['#8f999d']), ringNaveBuff: ridge(['#c9b98d']),
  ringCreamRoof: ridge(['#c9b98d'], { sheet: '#cbc9ad' }),
  ringPyramid: ridge([PALE], { skirt: [18, 4.5], sheet: '#a4a89c', pyramid: { at: [198.6, -1694], way: [0.93, 0.37], half: 4.8, rise: 2.6 } }), // four low slopes
  ringHip: ridge([PALE], { roof: 'hipped', sheet: '#b4b5ac' }),
  ringTall: { style: LAMELLA, plain: 1, walls: [PALE], roof: 'flat', cap: '#a7adb0', board: 0.4, deck: ['#a3b0b0'] },
  ringDark: flat(['#3b3f41']),
  ringSilo: flat(['#dcddd8'], { cap: '#c9cac5', deck: ['#d5d6d1'] }), // the concrete works' row of silos
  // By the Tingstad tunnel, off the aerial photo of 2025; walls as guessed as the rest.
  ringRoundSilo: flat(['#c4c4be'], { blind: 1, gable: '#c4c4be', cap: '#a9a9a4', deck: ['#a8a8a2'] }), // the round silo, 35 m
  ringTwoTone: ridge(['#7d3a32'], { sheet: '#6b4c42', sheetBy: { col: '#a34a3f', at: [[1365, -1650]] } }), // red sheet to the south-west, brown to the north-east
  ringTunnel: flat(['#8f9290'], { blind: 1, gable: '#8f9290', cap: '#6d7478', deck: ['#6f777b'] }), // the tunnel's southern building
  // Halls whose ridges, stair heads and rooflights are in ringon-roofs.js; walls guessed.
  ringWest: { ...flat([PALE]), works: WORKS.ringWest }, ringWest2: { ...flat(['#a9aeae']), works: WORKS.ringWest2 }, ringFeltHalls: { ...flat(['#b9b8b0']), works: WORKS.ringFeltHalls },
  ringEastHalls: { ...flat(['#8f999d']), works: WORKS.ringEastHalls }, ringMiddle: { ...flat(['#a9aeae']), works: WORKS.ringMiddle }, ringSouthWest: { ...flat(['#bfc3c2']), works: WORKS.ringSouthWest },
  ringBlueHall: ridge(['#7f9aa6'], { pitch: 0.1, sheet: '#8fa6b0' }), ringRedLean: ridge(['#7d3a32'], { pitch: 0.2, sheet: '#a84f49' }), ringBlack: ridge(['#8f999d'], { pitch: 0.08, sheet: '#3b434a' }),
  ringPairs: { ...flat(['#a9aeae']), works: WORKS.ringPairs }, ringThree: { ...flat(['#bfc3c2']), works: WORKS.ringThree }, ringTwoSheets: { ...flat(['#8f999d']), works: WORKS.ringTwoSheets }, ringSmall: { ...flat([PALE]), works: WORKS.ringSmall },
  ringStore: { ...flat(['#c9c8c2'], { deck: ['#8d9395'] }), ...DEPOT_WALLS, works: WORKS.ringStore }, // the tram depot: where trams stand and are cleaned
  ringPark: { ...flat(['#c9c8c2'], { deck: ['#8d9395'] }), ...DEPOT_WALLS }, // its workshop
};

const HOUSES = [
  [1336, 1639, 'ringRoundSilo'], [1384, 1682, 'ringTwoTone'], [1379, 1656, 'ringDark'], [1332, 1477, 'ringTunnel'], [1334, 1473, 'ringTunnel'], [1325, 1465, 'ringTunnel'],
  // The report shows these, or the aerial photo does.
  [594, 1986, 'ringTent'], [653, 1964, 'ringConcrete', 7.3, 2], [555, 1958, 'ringTent'], [516, 1943, 'ringTent'], [662, 1935, 'ringTent', 3.5, 1],
  [388, 1918, 'ringPark'], [29, 1778, 'ringStore'], [912, 1736, 'ringSolar'],
  [668, 1707, 'ringTent'], [153, 1678, 'ringPale'], [714, 1659, 'ringMossSheds'], [728, 1637, 'ringMossSheds'], [742, 1615, 'ringMossSheds'], [722, 1649, 'ringPale'], [736, 1626, 'ringPale'], [734, 1655, 'ringPale'], [748, 1633, 'ringDark'],
  [-189, 1614, 'ringPale'], [-230, 1589, 'ringArches'], 
  [395, 1561, 'ringRedRoof'], [656, 1550, 'ringPlaster'], [349, 1534, 'ringBrick'], [615, 1532, 'ringPlaster'],
  [-54, 1472, 'ringBrown'], [503, 1390, 'ringGreen'], [92, 1345, 'ringGarage'], [-62, 1333, 'ringRed'],
  [-124, 1329, 'ringBoards'], [56, 1321, 'ringGarage'], [-29, 1289, 'ringRed'], [-53, 1268, 'ringYellowRidge'], [177, 1255, 'ringTent'], [144, 1311, 'ringTent'], [1016, 1713, 'ringTent'],
  [1250, 1859, 'ringTent'], [-104, 1236, 'ringCream'], [253, 1193, 'ringTent'], [-12, 1157, 'ringYellow'], [61, 1130, 'ringWood'],
  // The halls cut apart in pipeline/blocks/ringon.py, block by block as there, and the houses added to them. Roofs from the aerial photo; the walls
  // of ringFlat, ringRidge, ringNave…, ringCreamRoof, ringPyramid, ringTall, ringSilo and ringDark are guesses.
  [770, 1564, 'ringNave'], [767, 1596, 'ringNave'], [796, 1580, 'ringFlat'], [371, 1589, 'ringNave'], [362, 1603, 'ringNave'],
  [403, 1606, 'ringFlat'], [439, 1594, 'ringFlat'], [439, 1573, 'ringSheds'], [357, 1429, 'ringBlack'], [383, 1445, 'ringBlack'],
  [367, 1472, 'ringFlat'], [399, 1464, 'ringFlat'], [461, 1447, 'ringGreen'], [461, 1473, 'ringGreen'], [534, 1419, 'ringGreen'],
  [270, 1229, 'ringFlat'], [298, 1223, 'ringFlat'], [283, 1232, 'ringFlat'], [295, 1243, 'ringFlat'], [280, 1202, 'ringDark'],
  [146, 1579, 'ringRidge'], [180, 1592, 'ringFlat'], [41, 1541, 'ringRidge'], [60, 1524, 'ringFlat'], [-192, 1546, 'ringYellowTiled'], [-193, 1562, 'ringYellowRed'],
  [-169, 1562, 'ringYellow'], [-172, 1619, 'ringFlat'], [-170, 1649, 'ringPale'], [-188, 1635, 'ringPale'], [117, 1752, 'ringYellow2'], [77, 1742, 'ringFlat'],
  [-74, 1578, 'ringCreamRoof'], [-77, 1590, 'ringNaveBuff'], [-81, 1603, 'ringCreamRoof'], [-94, 1620, 'ringFlat'], [-46, 1600, 'ringNave'],
  [-26, 1606, 'ringNave'], [-29, 1631, 'ringFlat'], [-99, 1648, 'ringFlat'], [-50, 1654, 'ringFlat'], [13, 1636, 'ringFlat'],
  [42, 1667, 'ringFlat'], [-13, 1676, 'ringFlat'], [111, 1651, 'ringFlat'], [107, 1701, 'ringFlat'], [129, 1721, 'ringFlat'],
  [81, 1696, 'ringFlat'], [199, 1686, 'ringPyramid'], [199, 1728, 'ringFlat'], [480, 1603, 'ringNave'],
  [475, 1622, 'ringNave'], [466, 1634, 'ringNave'], [457, 1648, 'ringNave'], [449, 1662, 'ringNave'], [420, 1678, 'ringTent'],
  [448, 1689, 'ringFlat'], [526, 1686, 'ringNaveGrey'], [541, 1694, 'ringNaveGrey'], [554, 1705, 'ringNaveGrey'], [482, 1708, 'ringTall'],
  [457, 1774, 'ringNaveBuff'], [451, 1790, 'ringNaveBuff'], [445, 1806, 'ringNaveBuff'], [439, 1821, 'ringNaveBuff'], [492, 1809, 'ringFlat'],
  [766, 1929, 'ringFlat'], [787, 1952, 'ringFlat'], [557, 1891, 'ringFlat'], [579, 1933, 'ringFlat'], [605, 1889, 'ringFlat'],
  [666, 1765, 'ringFlat'], [622, 1782, 'ringFlat'], [574, 1747, 'ringTent'], [830, 1716, 'ringRidge'], [738, 1715, 'ringRidge'],
  [649, 1738, 'ringFlat'], [47, 1238, 'ringGarage', 2.5, 2], [81, 1243, 'ringGarage', 2.5, 2], [704, 1606, 'ringTent'],
  [425, 1865, 'ringYellowSheet'], [401, 1856, 'ringFlat'], [444, 1867, 'ringTent'], [450, 1845, 'ringTent'], [454, 1868, 'ringTent'],
  [384, 1853, 'ringSilo'], [328, 1822, 'ringTent'], [469, 1875, 'ringFlat'],
  // The two blocks cut into halls on 30 December
  [148, 1490, 'ringWest'], [176, 1495, 'ringWest2'], [213, 1510, 'ringFeltHalls'], [235, 1468, 'ringEastHalls'], [191, 1445, 'ringMiddle'], [161, 1455, 'ringBlueHall'], [172, 1430, 'ringSouthWest'], [273, 1465, 'ringFlat'],
  [152.5, 1434, 'ringRedLean'], [156, 1423, 'ringFlat'], [165, 1545, 'ringRidge'], [184, 1547, 'ringBlack'], [208, 1557, 'ringBlack'], [245, 1705, 'ringPairs'], [225, 1742, 'ringThree'], [212, 1780, 'ringTwoSheets'], [181, 1765, 'ringSmall'],
  // Walls guessed.
  [390, 1375, 'ringFlat'], [580, 1846, 'ringFlat'], [531, 1470, 'ringFlat'], [47, 1530, 'ringFlat'], [-69, 1629, 'ringFlat'], [441, 1671, 'ringFlat'],
  [650, 2017, 'ringFlat'], [541, 2005, 'ringRidge'], [612, 1995, 'ringRidge'], [557, 1982, 'ringRidge'], [513, 1979, 'ringRidge'],
  [487, 1975, 'ringRidge'], [693, 1926, 'ringRidge'], [509, 1911, 'ringRidge'],
  [624, 1859, 'ringRidge'], [715, 1850, 'ringRidge'], [700, 1826, 'ringFlat', 7.3, 2], [548, 1819, 'ringFlat'],
  [871, 1800, 'ringFlat'], [768, 1790, 'ringFlat'], [341, 1773, 'ringFlat'], [152, 1748, 'ringRidge'],
  [756, 1741, 'ringRidge'], [709, 1733, 'ringRidge', 4, 1], [170, 1720, 'ringRidge'], [613, 1692, 'ringRidge'],
  [-53, 1685, 'ringRidge'], [-101, 1664, 'ringRidge'], [507, 1656, 'ringFlat'],
  [330, 1653, 'ringRidge'], [-145, 1646, 'ringFlat'], [367, 1643, 'ringFlat'], [-34, 1641, 'ringRidge'],
  [407, 1631, 'ringRidge'], [814, 1618, 'ringRidge'], [239, 1615, 'ringRidge'], [-151, 1598, 'ringRidge'],
  [670, 1597, 'ringRidge'], [308, 1587, 'ringFlat'], [626, 1577, 'ringRidge'],
  [-121, 1571, 'ringRidge', 5.6, 2], [590, 1556, 'ringRidge'], [803, 1538, 'ringRidge', 7.7, 2], [135, 1527, 'ringRidge'],
  [683, 1510, 'ringRidge'], [636, 1508, 'ringRidge'], [72, 1506, 'ringFlat'], [686, 1493, 'ringRidge'],
  [-123, 1489, 'ringRidge'], [641, 1470, 'ringFlat'], [-233, 1466, 'ringRidge'], [664, 1462, 'ringRidge'], [53, 1456, 'ringFlat'],
  [485, 1441, 'ringRidge'], [48, 1428, 'ringRidge'], [13, 1418, 'ringRidge'],
  [-145, 1415, 'ringHip', 3.5, 2], [-206, 1407, 'ringRidge'], [-37, 1406, 'ringRidge'], [415, 1401, 'ringFlat'], [76, 1394, 'ringFlat'],
  [495, 1356, 'ringRidge'], [433, 1354, 'ringFlat'], [226, 1346, 'ringFlat'], [-16, 1331, 'ringFlat'], [304, 1294, 'ringFlat'],
  [245, 1282, 'ringRidge'], [5, 1277, 'ringFlat'], [86, 1273, 'ringFlat'], [3, 1271, 'ringRidge'], [311, 1268, 'ringFlat'],
  [263, 1267, 'ringFlat'], [334, 1263, 'ringRidge'], [36, 1260, 'ringRidge'], [338, 1246, 'ringRidge'],
  [340, 1224, 'ringRidge'], [268, 1172, 'ringRidge', 5.3, 2], [62, 1172, 'ringRidge', 3, 1], [197, 1127, 'ringRidge'],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]) { b.e = b.h; b.tops ??= TOPS[b.look]; } // nearly all measured at the eaves: a pitched roof starts there, see isMeasured()
  return found;
}
