// Eklandagatan and the slope east of Övre Johanneberg, 1934 to 1960. Materials and floors after the city museum's book on the modern city
// and photos of the street; see docs/reference/eklandagatan.md, also for what is a guess.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#cd8672'; // tiles as an air photo shows them: the map's colours are darkened in the game
const BLOCK = { style: LAMELLA, walls: ['#85523f', '#7d4d3e'], brick: 1, roof: 'gabled', tiles: 1, balcony: { cols: ['#857d70'], every: 4, min: 9 } };

// The hall of the school's gym rises out of the low rooms round it: how far, from the length of its shadow in the aerial photo of 2025. A box of walls, and one just inside it for the roof.
const hall = (d, walls, skin) => ({ at: [1076.2 + d, 1818.95 + d / 3, 1084.75 - d / 3, 1814.15 + d, 1093.3 - d, 1826.7 - d / 3, 1084.5 + d / 3, 1831.9 - d], walls, skin });
const HALL = [hall(0, 2.8, 'straw'), hall(0.12, 2.9, 'steel')];

// Nos. 33 to 35: a thin pale band at every floor over the first, broken off where the windows of the two stairs stand half a floor lower.
const FRONT = [0.95, 0.31], COURSE = { kind: 'course', hex: '#b1b1ad', out: 0.05, at: [2, 3, 4, 5, 6].map((k) => [3 * k - 0.1, 0.14]) };

// The hotel tower's roof, by the aerial photo of 2025: a dark well with a white fan at the northern end, small plant along the middle. The photo sees the tower at a slant, so a place can be a metre or two off; heights are a guess.
const alongTower = (x, z, w, l, walls, skin) => { // a box round (x, z): w across the tower, l along it
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => [x + 0.478 * i * w - 0.147 * k * l, z + 0.147 * i * w + 0.478 * k * l]);
  return { at: c, walls, skin };
};
const framed = (x, z, w, l, h, rim, inside) => [alongTower(x, z, w, l, h, rim), alongTower(x, z, w - 0.5, l - 0.5, h + 0.02, inside)];
const TOWER_PLANT = [
  ...framed(1234.9, 1951.2, 4.6, 5, 1.4, 'steel', 'dark'), alongTower(1235.1, 1950.9, 2.4, 2.4, 1.8, 'white'), alongTower(1239.9, 1952.7, 4.2, 4.6, 0.3, 'dark'),
  ...framed(1230.3, 1969.3, 1.9, 1.9, 1, 'cream', 'dark'), ...framed(1229.5, 1972, 1.9, 1.9, 1, 'cream', 'dark'),
  ...[[1231.8, 1957, 1.3], [1237.8, 1957.3, 0.9], [1231.8, 1964.6, 1], [1233.3, 1966, 1.3], [1233.2, 1969.7, 1], [1229.7, 1977.3, 1], [1223.8, 1983, 1.4], [1229.1, 1986.5, 0.9]].map(([x, z, w]) => alongTower(x, z, w, w, w, 'pale')),
  alongTower(1232.7, 1968, 0.3, 22, 0.12, 'pale'), // a cable tray
];
// The hall at the tower's northern end lies under one smooth blue surface, sheet or glass; over the pale strip along the street two stretches of glass stand in narrow bars.
const HALL_BLUE = [{ at: [1236.4, 1928.9, 1246.9, 1932.1, 1242.6, 1946.3, 1232.1, 1943.1], walls: 0.3, skin: 'johannebergBlue' }, alongTower(1245.9, 1945, 3, 2.2, 0.9, 'glass')];
const STREET_GLASS = [{ ...alongTower(1250.5, 1948, 2.8, 6, 0.5, 'glass'), rows: 8, fill: 0.75 }, { ...alongTower(1241.1, 1980.5, 2.8, 14, 0.5, 'glass'), rows: 18, fill: 0.75 }];

export const LOOKS = {
  // Nos. 23 to 25, 1934: pale render over a grey floor of shops, black balconies.
  eklaPlaster: { style: LAMELLA, walls: ['#d6d6c3'], roof: 'flat', cap: '#45403d', board: 0.3, foot: [3.7, '#8b8e8c'], balcony: { cols: ['#303234'], every: 3, min: 9 } },
  // No. 29, 1935: red brick, the windows close together in long bands.
  eklaBands: { style: LAMELLA, walls: ['#7c4c3e'], brick: 1, roof: 'hipped', tight: 1, balcony: { cols: ['#c9c2b4'], every: 4, min: 9 } },
  // Nos. 33 to 35, 1934: brown-red brick with thin pale bands at every floor, over a white floor of shops. The street climbs a whole floor along the front, so that floor ends in the south.
  eklaBrick: { style: LAMELLA, walls: ['#8f7168'], brick: 1, roof: 'hipped', street: 1, foot: [3, '#d9d8d3'], art: [{ ...COURSE, skip: FRONT }, ...[[0, 4 / 14], [5 / 14, 11 / 14], [12 / 14, 1]].map((part) => ({ ...COURSE, to: FRONT, part }))], balcony: { cols: ['#5c4a42'], every: 4, min: 9 } },
  // No. 45: white, with dark window frames.
  eklaWhite: { style: LAMELLA, walls: ['#dfded8'], roof: 'hipped', balcony: { cols: ['#39413c'], every: 3, min: 9 } },
  // The two blocks round large courtyards, 1934 to 1946: six floors of red brick under tiles of
  // another colour on every house (public/data/roofs.json), balconies out over the street. Some have rows of dormers.
  eklaBlock: BLOCK,
  eklaDormers: { ...BLOCK, dormers: 1 },
  // The block between Eklandagatan and Skånegatan: render, each house in its own colour (which one is a guess), under rows of dormers.
  eklaRender: { ...BLOCK, walls: ['#d9d5c8', '#d8c8a2', '#dcdcd6', '#cdb79c'], brick: 0, dormers: 1, cheeks: '#a3604f' },
  // Nos. 52 to 72, 1938 to 1939: slabs of pale render under red tiles.
  eklaSlab: { style: LAMELLA, felt: RED, walls: ['#cdb79c'], roof: 'gabled', balcony: { cols: ['#d8cebd'], every: 3, min: 9 } },
  eklaSlabPale: { style: LAMELLA, felt: RED, walls: ['#ded3bd'], roof: 'gabled', balcony: { cols: ['#ddd6c8'], every: 3, min: 9 } },
  // The student homes Volrat Tham, 1960: black enamelled sheet between white windows, end walls of pale concrete, roofs of green copper and one of grey sheet.
  volratSlab: { style: LAMELLA, walls: ['#303437'], tight: 1, plain: 1, roof: 'gabled', pitch: 0.12, sheet: '#7fa396', trim: 1, gable: '#b8b2a7' },
  volratSlabGrey: { style: LAMELLA, walls: ['#303437'], tight: 1, plain: 1, roof: 'gabled', pitch: 0.12, sheet: '#8f919a', trim: 1, gable: '#b8b2a7' },
  // The tower, a hotel now: white rows of windows between dark bands, white ends with a column of green panels.
  volratTower: { style: LAMELLA, walls: ['#dcdcd5'], tight: 1, plain: 1, roof: 'flat', cap: '#4f463f', board: 0.9, bands: { col: '#373f48', from: 0, to: 0.36, fronts: 1 }, gable: '#ecece6', ends: 0.4, strip: { from: 0.4, to: 0.6, col: '#5d8a72' }, stairs: { from: 0, to: 0.02, under: 7, col: '#ecece6' }, felt: '#868a8a', stacks: {}, works: TOWER_PLANT },
  volratLow: { style: MODERN, walls: ['#c9cbc6'], seed: 60, roof: 'flat', cap: '#d3d5d0', board: 0.4, felt: '#d2cdbf', stacks: {}, works: STREET_GLASS }, // the low parts at its foot: a guess
  volratRock: { style: MODERN, walls: ['#c9cbc6'], seed: 60, roof: 'flat', cap: '#d3d5d0', board: 0.4, shut: 1, stacks: {}, works: HALL_BLUE }, // its northern end stands against the rock; the hotel's doors are on the street
  // Olof Rudbecksgatan, 1942 to 1944: pale render under saddle roofs.
  rudbeck: { style: LAMELLA, felt: RED, lights: 0, walls: ['#d9d0b8'], roof: 'gabled', balcony: { cols: ['#d8d1be'], every: 3, min: 9 } },
  // Homes for pensioners, 1949: yellow brick under hipped tiles.
  brodhen: { style: LAMELLA, felt: '#93807a', walls: ['#ab9a76'], brick: 1, roof: 'hipped', plain: 1 },
  // Johannebergsskolan, 1950.
  johaGym: { style: LAMELLA, walls: ['#b59a6d'], brick: 1, roof: 'flat', cap: '#4b5054', deck: ['#7b8084'], plain: 1, noPlant: 1, works: HALL }, // the school's gym
  johaSchool: { style: LAMELLA, walls: ['#b59a6d'], brick: 1, roof: 'gabled', plain: 1 },
  johaSchoolCorner: { style: LAMELLA, walls: ['#b59a6d'], brick: 1, roof: 'gabled', bend: 1, plain: 1 },
  // Student homes in a ring round the water tower: brown-red brick under dark grey sheet.
  towerRing: { style: LAMELLA, walls: ['#623f35'], brick: 1, roof: 'gabled', sheet: '#5b6264', plain: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // Eklandagatan 23 to 45, west side.
  [1183, 1622, 'eklaPlaster'], [1204, 1684, 'eklaBands'], [1223, 1746, 'eklaBrick', 210, 1, 0, 7], [1254, 1872, 'eklaWhite'],
  // Eklandagatan 40 to 50 and Kristinehöjdsgatan: two whole blocks, house by house (pipeline/blocks/krokslatt.py).
  [1316, 1779, 'eklaDormers'], [1329, 1891, 'eklaDormers'], [1357, 1890, 'eklaDormers'], [1278, 1770, 'eklaBlock'], [1307, 1848, 'eklaBlock'], [1314, 1869, 'eklaBlock'], [1285, 1791, 'eklaBlock'], [1300, 1829, 'eklaBlock'],
  [1292, 1810, 'eklaBlock'], [1331, 1810, 'eklaDormers'], [1354, 1871, 'eklaDormers'], [1342, 1841, 'eklaDormers'], [1348, 1856, 'eklaBlock'], [1337, 1826, 'eklaDormers'], [1290, 1763, 'eklaDormers'], [1405, 1760, 'eklaDormers'],
  [1394, 1817, 'eklaBlock'], [1360, 1788, 'eklaBlock'], [1353, 1765, 'eklaBlock'], [1442, 1836, 'eklaBlock'], [1385, 1794, 'eklaBlock'], [1388, 1864, 'eklaDormers'], [1422, 1781, 'eklaBlock'], [1406, 1857, 'eklaDormers'],
  [1375, 1757, 'eklaBlock'], [1424, 1848, 'eklaDormers'], [1379, 1843, 'eklaBlock'], [1431, 1800, 'eklaBlock'], [1438, 1817, 'eklaDormers'], [1382, 1829, 'eklaBlock'],
  // The two blocks nearest the city (pipeline/blocks/eklandagatan_north.py): brick in the west, render in the east, dormers on nearly every house.
  [1160, 1367, 'eklaDormers'], [1197, 1379, 'eklaDormers'], [1201, 1460, 'eklaDormers'], [1199, 1419, 'eklaDormers'], [1200, 1440, 'eklaDormers'], [1159, 1388, 'eklaDormers'], [1198, 1399, 'eklaDormers'], [1161, 1406, 'eklaDormers'],
  [1164, 1440, 'eklaDormers'], [1167, 1473, 'eklaDormers'], [1162, 1423, 'eklaDormers'], [1165, 1457, 'eklaDormers'], [1198, 1359, 'eklaDormers'], [1181, 1361, 'eklaBlock'],
  [1285, 1406, 'eklaRender'], [1308, 1447, 'eklaRender'], [1263, 1456, 'eklaRender'], [1261, 1418, 'eklaRender'], [1262, 1358, 'eklaRender'], [1274, 1383, 'eklaRender'], [1238, 1393, 'eklaRender'], [1240, 1436, 'eklaRender'], [1241, 1457, 'eklaRender'],
  [1239, 1414, 'eklaRender'], [1238, 1371, 'eklaRender'], [1242, 1479, 'eklaRender'], [1287, 1453, 'eklaRender'],
  // Eklandagatan 52 to 72.
  [1314, 1923, 'eklaSlab'], [1304, 1956, 'eklaSlabPale'], [1293, 1990, 'eklaSlab'], [1282, 2023, 'eklaSlabPale'], [1271, 2056, 'eklaSlab'], [1238, 2092, 'eklaSlabPale'], [1220, 2148, 'eklaSlab'], [1199, 2215, 'eklaSlabPale'],
  // Volrat Thamsgatan.
  [1165, 1720, 'volratSlab'], [1172, 1739, 'volratSlab'], [1180, 1758, 'volratSlab'], [1191, 1807, 'volratSlab'], [1201, 1826, 'volratSlab'], [1203, 1849, 'volratSlabGrey'], [1209, 1870, 'volratSlab'], [1206, 1892, 'volratSlab'], [1233.4, 1972, 'volratTower'], [1241.2, 1938.4, 'volratRock'], [1242.6, 1972.7, 'volratLow'],
  // Olof Rudbecksgatan.
  [1086, 1685, 'rudbeck', 0, 0, '#b48f7a'], [1106, 1720, 'rudbeck', 0, 0, '#b8957f'], [1122, 1747, 'rudbeck', 0, 0, '#b48f7a'], [1145, 1820, 'rudbeck'],
  // Brodhéns minne, the pump station, the school, the student house round the water tower.
  [873, 1645, 'brodhen'], [900, 1686, 'brodhen'], [1045, 1812, 'johaSchool', 0, 0, '#dc9463'], [1012, 1830, 'johaSchool', 0, 0, '#dc9463'], [998, 1842, 'johaSchoolCorner', 0, 0, '#dc9463'], [1013, 1870, 'johaSchool', 0, 0, '#a9806e'], [1083, 1865, 'johaSchool', 0, 0, '#dc9463'], [1081, 1825, 'johaGym'], [1018, 1753, 'towerRing'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'eklaBrick') b.e = b.h; // its new height is a measured one, up to the eaves
  return found;
}
