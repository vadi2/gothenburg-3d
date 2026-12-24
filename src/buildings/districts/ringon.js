// Ringön: workshops, stores and yards of 1946 to 1971 between the railway and the river. Low halls with flat or nearly flat grey roofs.
// Walls, age and type of the houses with an address: "Hamn- och industrimiljöer i Göteborg: Ringön" (Dicksson and Knutson Udd for the city
// museum, 2020), its text and photos. Roofs: the city's aerial photo of 2025. Heights: eaves in the city's base map.
// The walls of all others (`ringFlat`, `ringRidge`) are a guess within what the report says is common here: plastered lightweight
// concrete, and corrugated sheet in many colours.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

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
  ringBlue: flat(['#34586f']), // blue corrugated sheet
  ringBlueSilver: flat(['#3f5a73'], { cap: '#a7adb0', board: 1.1 }), // Ringögatan 31, 1971: blue below a row of windows, silver above
  ringGreen: flat(['#5d8259']), // Gotenius' plate shop
  ringYellowSheet: flat(['#d0a944']), // Kalkbruksgatan 7
  ringConcrete: flat(['#b9b8b0']), // bare lightweight concrete
  ringPale: ridge(['#d9d6cb'], { pitch: 0.3 }), // the small workshops of 1953 to 1955 with their gables to Smidesgatan
  ringBrown: flat(['#5b5048']), // Tackjärnsgatan 1, nut-brown and grey sheet of 1974
  ringArches: ridge(['#d8d9d6'], { roof: 'round', sheet: '#5f666b' }), // Smidesgatan 4, 1963: arched roofs on glued beams
  ringRedRoof: ridge(['#cfc9b8'], { sheet: '#a35747' }), // Järnmalmsgatan 6, 1952
  ringSheds: ridge(['#8a4a40'], { sheet: '#94594b' }),
  ringPark: flat(['#a9aca9'], { deck: ['#8d9395'] }), // the rail and tram depots
};

const HOUSES = [
  // The report shows these, or the aerial photo does.
  [594, 1986, 'ringTent'], [653, 1964, 'ringConcrete'], [555, 1958, 'ringTent'], [516, 1943, 'ringTent'], [662, 1935, 'ringTent', 3.5, 1],
  [388, 1918, 'ringPark'], [423, 1861, 'ringYellowSheet'], [29, 1778, 'ringPark'], [79, 1742, 'ringYellow2'], [912, 1736, 'ringBlueSilver'],
  [668, 1707, 'ringTent'], [153, 1678, 'ringPale'], [-169, 1657, 'ringPale'], [455, 1651, 'ringConcrete'], [726, 1637, 'ringSheds'],
  [-189, 1614, 'ringPale'], [710, 1598, 'ringTent'], [378, 1596, 'ringConcrete'], [-230, 1589, 'ringArches'], [575, 1582, 'ringBlue'],
  [395, 1561, 'ringRedRoof'], [-174, 1560, 'ringYellow'], [656, 1550, 'ringPlaster'], [349, 1534, 'ringBrick'], [615, 1532, 'ringPlaster'],
  [-54, 1472, 'ringBrown'], [519, 1437, 'ringGreen'], [503, 1390, 'ringGreen'], [92, 1345, 'ringGarage'], [-62, 1333, 'ringRed'],
  [-124, 1329, 'ringBoards'], [56, 1321, 'ringGarage'], [-29, 1289, 'ringRed'], [-53, 1268, 'ringYellowRidge'], [177, 1255, 'ringTent'],
  [453, 1868, 'ringTent'], [450, 1845, 'ringConcrete'], [1250, 1859, 'ringTent'],
  [66, 1246, 'ringGarage', 2.9, 1], [-104, 1236, 'ringCream'], [253, 1193, 'ringTent'], [-12, 1157, 'ringYellow'], [61, 1130, 'ringWood'],
  // Walls guessed.
  [469, 1875, 'ringFlat'], [736, 1715, 'ringFlat'], [830, 1716, 'ringFlat'], [328, 1822, 'ringConcrete'], [390, 1375, 'ringFlat'],
  [650, 2017, 'ringFlat'], [541, 2005, 'ringRidge'], [612, 1995, 'ringRidge'], [557, 1982, 'ringRidge'], [513, 1979, 'ringRidge'],
  [487, 1975, 'ringRidge'], [784, 1941, 'ringFlat'], [693, 1926, 'ringRidge'], [509, 1911, 'ringRidge'], [588, 1888, 'ringFlat'],
  [624, 1859, 'ringRidge'], [715, 1850, 'ringRidge'], [700, 1826, 'ringFlat'], [548, 1819, 'ringFlat'], [466, 1803, 'ringFlat'],
  [871, 1800, 'ringFlat'], [768, 1790, 'ringFlat'], [649, 1780, 'ringFlat'], [341, 1773, 'ringFlat'], [152, 1748, 'ringRidge'],
  [756, 1741, 'ringRidge'], [709, 1733, 'ringRidge', 4, 1], [219, 1731, 'ringFlat'], [170, 1720, 'ringRidge'], [613, 1692, 'ringRidge'],
  [-53, 1685, 'ringRidge'], [548, 1682, 'ringFlat'], [109, 1679, 'ringFlat'], [-101, 1664, 'ringRidge'], [507, 1656, 'ringFlat'],
  [330, 1653, 'ringRidge'], [-145, 1646, 'ringFlat'], [367, 1643, 'ringFlat'], [18, 1641, 'ringFlat'], [-34, 1641, 'ringRidge'],
  [407, 1631, 'ringRidge'], [814, 1618, 'ringRidge'], [239, 1615, 'ringRidge'], [-62, 1614, 'ringFlat'], [-151, 1598, 'ringRidge'],
  [670, 1597, 'ringRidge'], [308, 1587, 'ringFlat'], [162, 1585, 'ringRidge'], [775, 1582, 'ringFlat'], [626, 1577, 'ringRidge'],
  [-121, 1571, 'ringFlat'], [590, 1556, 'ringRidge'], [803, 1538, 'ringRidge'], [58, 1529, 'ringFlat'], [135, 1527, 'ringRidge'],
  [683, 1510, 'ringRidge'], [636, 1508, 'ringRidge'], [72, 1506, 'ringFlat'], [686, 1493, 'ringRidge'], [198, 1490, 'ringFlat'],
  [-123, 1489, 'ringRidge'], [641, 1470, 'ringFlat'], [-233, 1466, 'ringRidge'], [664, 1462, 'ringRidge'], [53, 1456, 'ringFlat'],
  [402, 1455, 'ringFlat'], [371, 1447, 'ringFlat'], [485, 1441, 'ringRidge'], [48, 1428, 'ringRidge'], [13, 1418, 'ringRidge'],
  [-145, 1415, 'ringFlat'], [-206, 1407, 'ringRidge'], [-37, 1406, 'ringRidge'], [415, 1401, 'ringFlat'], [76, 1394, 'ringFlat'],
  [495, 1356, 'ringRidge'], [433, 1354, 'ringFlat'], [226, 1346, 'ringFlat'], [-16, 1331, 'ringFlat'], [304, 1294, 'ringFlat'],
  [245, 1282, 'ringRidge'], [5, 1277, 'ringFlat'], [86, 1273, 'ringFlat'], [3, 1271, 'ringRidge'], [311, 1268, 'ringFlat'],
  [263, 1267, 'ringFlat'], [334, 1263, 'ringRidge'], [36, 1260, 'ringRidge'], [338, 1246, 'ringRidge'], [275, 1228, 'ringFlat'],
  [340, 1224, 'ringRidge'], [273, 1196, 'ringFlat'], [268, 1172, 'ringRidge'], [62, 1172, 'ringRidge', 3, 1], [197, 1127, 'ringRidge'],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
